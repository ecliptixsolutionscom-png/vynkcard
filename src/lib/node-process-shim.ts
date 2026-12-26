type HrTime = ((time?: [number, number]) => [number, number]) & {
  bigint: () => bigint;
};

const startedAt = Date.now();

const hrtime = ((time?: [number, number]) => {
  const elapsed = Date.now() - startedAt;
  const seconds = Math.floor(elapsed / 1000);
  const nanoseconds = (elapsed % 1000) * 1_000_000;
  const current: [number, number] = [seconds, nanoseconds];

  if (!time) return current;
  return [current[0] - time[0], current[1] - time[1]];
}) as HrTime;

hrtime.bigint = () => BigInt(Date.now() - startedAt) * 1_000_000n;

const processShim = {
  env: {},
  hrtime,
  nextTick: (callback: () => void) => queueMicrotask(callback),
  version: "",
  versions: {},
};

export const env = processShim.env;
export const nextTick = processShim.nextTick;
export const version = processShim.version;
export const versions = processShim.versions;
export { hrtime };
export default processShim;
