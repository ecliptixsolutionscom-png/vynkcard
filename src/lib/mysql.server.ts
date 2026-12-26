import { connect } from "cloudflare:sockets";

type RuntimeEnv = Record<string, string | undefined>;

type MysqlConfig = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
};

const CLIENT_LONG_PASSWORD = 0x00000001;
const CLIENT_CONNECT_WITH_DB = 0x00000008;
const CLIENT_PROTOCOL_41 = 0x00000200;
const CLIENT_SECURE_CONNECTION = 0x00008000;
const CLIENT_MULTI_RESULTS = 0x00020000;
const CLIENT_PLUGIN_AUTH = 0x00080000;

function getRuntimeEnv(): RuntimeEnv {
  const cloudflareEnv = (globalThis as { __env__?: RuntimeEnv }).__env__;
  return cloudflareEnv ?? process.env;
}

function getConfig(): MysqlConfig {
  const env = getRuntimeEnv();
  const host = env["MYSQL_HOST"];
  const user = env["MYSQL_USER"];
  const password = env["MYSQL_PASSWORD"];
  const database = env["MYSQL_DATABASE"];
  const port = Number(env["MYSQL_PORT"] ?? 3306);

  if (!host || !user || !password || !database) {
    throw new Error("Missing MySQL environment variables.");
  }

  return { host, port, user, password, database };
}

export function sql(value: unknown): string {
  if (value == null) return "null";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "null";
  if (typeof value === "boolean") return value ? "1" : "0";

  return `'${String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\0/g, "\\0")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\x1a/g, "\\Z")
    .replace(/'/g, "\\'")}'`;
}

export async function executeMysql(statement: string) {
  const connection = new MysqlConnection(getConfig());
  await connection.connect();

  try {
    await connection.query(statement);
  } finally {
    await connection.close();
  }
}

export async function queryMysql<T extends Record<string, unknown> = Record<string, unknown>>(
  statement: string,
): Promise<T[]> {
  const connection = new MysqlConnection(getConfig());
  await connection.connect();

  try {
    return await connection.select<T>(statement);
  } finally {
    await connection.close();
  }
}

class MysqlConnection {
  private buffer = new Uint8Array(0);
  private reader?: ReadableStreamDefaultReader<Uint8Array>;
  private writer?: WritableStreamDefaultWriter<Uint8Array>;
  private sequence = 0;
  private readonly encoder = new TextEncoder();
  private readonly decoder = new TextDecoder();

  constructor(private readonly config: MysqlConfig) {}

  async connect() {
    const socket = connect({ hostname: this.config.host, port: this.config.port });
    this.reader = socket.readable.getReader();
    this.writer = socket.writable.getWriter();

    const handshake = await this.readPacket();
    const auth = parseHandshake(handshake);
    this.sequence = 1;
    await this.writePacket(await this.createHandshakeResponse(auth));

    const response = await this.readPacket();
    if (response[0] === 0xfe) {
      const next = parseAuthSwitch(response);
      this.sequence += 1;
      await this.writePacket(await this.createAuthToken(next.plugin, next.salt));
      this.assertOk(await this.readPacket());
      return;
    }

    this.assertOk(response);
  }

  async query(statement: string) {
    this.sequence = 0;
    await this.writePacket(concat(new Uint8Array([0x03]), this.encoder.encode(statement)));
    this.assertOk(await this.readPacket());
  }

  async select<T extends Record<string, unknown>>(statement: string): Promise<T[]> {
    this.sequence = 0;
    await this.writePacket(concat(new Uint8Array([0x03]), this.encoder.encode(statement)));

    const first = await this.readPacket();
    if (first[0] === 0x00) return [];
    if (first[0] === 0xff) this.assertOk(first);

    const columnCount = readLengthEncodedInteger(first).value;
    const columns: string[] = [];
    for (let i = 0; i < columnCount; i += 1) {
      columns.push(parseColumnName(await this.readPacket(), this.decoder));
    }

    await this.readPacket(); // EOF / OK after fields

    const rows: T[] = [];
    while (true) {
      const packet = await this.readPacket();
      if (packet[0] === 0xfe && packet.length < 9) break;
      rows.push(parseRow(packet, columns, this.decoder) as T);
    }
    return rows;
  }

  async close() {
    if (!this.writer) return;
    try {
      this.sequence = 0;
      await this.writePacket(new Uint8Array([0x01]));
    } catch {
      /* already closed */
    }
    await this.writer.close().catch(() => undefined);
    this.reader?.releaseLock();
  }

  private async createHandshakeResponse(handshake: Handshake) {
    const flags =
      CLIENT_LONG_PASSWORD |
      CLIENT_CONNECT_WITH_DB |
      CLIENT_PROTOCOL_41 |
      CLIENT_SECURE_CONNECTION |
      CLIENT_MULTI_RESULTS |
      CLIENT_PLUGIN_AUTH;
    const header = new Uint8Array(4 + 4 + 1 + 23);
    const view = new DataView(header.buffer);
    view.setUint32(0, flags, true);
    view.setUint32(4, 16 * 1024 * 1024, true);
    header[8] = 45;

    const authToken = await this.createAuthToken(handshake.plugin, handshake.salt);

    return concat(
      header,
      this.nullTerminated(this.config.user),
      new Uint8Array([authToken.length]),
      authToken,
      this.nullTerminated(this.config.database),
      this.nullTerminated(handshake.plugin),
    );
  }

  private async createAuthToken(plugin: string, salt: Uint8Array) {
    if (plugin === "caching_sha2_password") {
      const stage1 = await digest("SHA-256", this.encoder.encode(this.config.password));
      const stage2 = await digest("SHA-256", stage1);
      const stage3 = await digest("SHA-256", concat(stage2, salt));
      return xor(stage1, stage3);
    }

    const stage1 = await digest("SHA-1", this.encoder.encode(this.config.password));
    const stage2 = await digest("SHA-1", stage1);
    const stage3 = await digest("SHA-1", concat(salt, stage2));
    return xor(stage1, stage3);
  }

  private assertOk(packet: Uint8Array) {
    if (packet[0] === 0xff) {
      const errno = packet[1] | (packet[2] << 8);
      throw new Error(`MySQL error ${errno}: ${this.decoder.decode(packet.slice(3))}`);
    }
    if (packet[0] !== 0x00) {
      throw new Error(`Unexpected MySQL response: 0x${packet[0]?.toString(16)}`);
    }
  }

  private nullTerminated(value: string) {
    return concat(this.encoder.encode(value), new Uint8Array([0]));
  }

  private async readPacket() {
    while (this.buffer.length < 4) await this.readMore();

    const length = this.buffer[0] | (this.buffer[1] << 8) | (this.buffer[2] << 16);
    while (this.buffer.length < length + 4) await this.readMore();

    const packet = this.buffer.slice(4, length + 4);
    this.buffer = this.buffer.slice(length + 4);
    this.sequence = this.buffer[3] ?? 0;
    return packet;
  }

  private async readMore() {
    if (!this.reader) throw new Error("MySQL socket is not connected.");
    const chunk = await this.reader.read();
    if (chunk.done || !chunk.value) throw new Error("MySQL socket closed.");
    this.buffer = concat(this.buffer, chunk.value);
  }

  private async writePacket(payload: Uint8Array) {
    if (!this.writer) throw new Error("MySQL socket is not connected.");

    const packet = new Uint8Array(payload.length + 4);
    packet[0] = payload.length & 0xff;
    packet[1] = (payload.length >> 8) & 0xff;
    packet[2] = (payload.length >> 16) & 0xff;
    packet[3] = this.sequence & 0xff;
    packet.set(payload, 4);
    this.sequence += 1;
    await this.writer.write(packet);
  }
}

type Handshake = {
  salt: Uint8Array;
  plugin: string;
};

function parseHandshake(packet: Uint8Array): Handshake {
  let offset = 1;
  while (packet[offset] !== 0) offset += 1;
  offset += 1 + 4;
  const salt1 = packet.slice(offset, offset + 8);
  offset += 8 + 1;
  offset += 2 + 1 + 2;
  const capabilitiesHigh = packet[offset] | (packet[offset + 1] << 8);
  offset += 2;
  const authLength = packet[offset] || 21;
  // The auth-plugin data starts immediately after the 10 reserved bytes.
  // Do not skip its first salt byte; doing so breaks password authentication.
  offset += 10;
  const salt2Length = Math.max(13, authLength - 8);
  const salt2 = packet.slice(offset, offset + salt2Length).filter((byte) => byte !== 0);
  offset += salt2Length;
  let plugin = "mysql_native_password";
  if (capabilitiesHigh & (CLIENT_PLUGIN_AUTH >> 16)) {
    const end = packet.indexOf(0, offset);
    if (end > offset) plugin = new TextDecoder().decode(packet.slice(offset, end));
  }
  return { salt: concat(salt1, salt2), plugin };
}

function parseAuthSwitch(packet: Uint8Array): Handshake {
  let offset = 1;
  const pluginEnd = packet.indexOf(0, offset);
  const plugin = new TextDecoder().decode(packet.slice(offset, pluginEnd));
  offset = pluginEnd + 1;
  return { plugin, salt: packet.slice(offset).filter((byte) => byte !== 0) };
}

function parseColumnName(packet: Uint8Array, decoder: TextDecoder) {
  let offset = 0;
  for (let i = 0; i < 4; i += 1) {
    offset = readLengthEncodedString(packet, offset, decoder).nextOffset;
  }
  return readLengthEncodedString(packet, offset, decoder).value;
}

function parseRow(packet: Uint8Array, columns: string[], decoder: TextDecoder) {
  let offset = 0;
  const row: Record<string, unknown> = {};
  for (const column of columns) {
    if (packet[offset] === 0xfb) {
      row[column] = null;
      offset += 1;
      continue;
    }
    const parsed = readLengthEncodedString(packet, offset, decoder);
    row[column] = parsed.value;
    offset = parsed.nextOffset;
  }
  return row;
}

function readLengthEncodedString(packet: Uint8Array, offset: number, decoder: TextDecoder) {
  const length = readLengthEncodedInteger(packet, offset);
  const start = length.nextOffset;
  const end = start + length.value;
  return { value: decoder.decode(packet.slice(start, end)), nextOffset: end };
}

function readLengthEncodedInteger(packet: Uint8Array, offset = 0) {
  const first = packet[offset];
  if (first === undefined) return { value: 0, nextOffset: offset };
  if (first < 0xfb) return { value: first, nextOffset: offset + 1 };
  if (first === 0xfc) {
    return { value: packet[offset + 1] | (packet[offset + 2] << 8), nextOffset: offset + 3 };
  }
  if (first === 0xfd) {
    return {
      value: packet[offset + 1] | (packet[offset + 2] << 8) | (packet[offset + 3] << 16),
      nextOffset: offset + 4,
    };
  }
  let value = 0;
  for (let i = 0; i < 8; i += 1) value += (packet[offset + 1 + i] ?? 0) * 256 ** i;
  return { value, nextOffset: offset + 9 };
}

async function digest(algorithm: AlgorithmIdentifier, data: Uint8Array) {
  return new Uint8Array(await crypto.subtle.digest(algorithm, data));
}

function xor(left: Uint8Array, right: Uint8Array) {
  return left.map((byte, index) => byte ^ right[index]);
}

function concat(...chunks: Uint8Array[]) {
  const length = chunks.reduce((total, chunk) => total + chunk.length, 0);
  const result = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}
