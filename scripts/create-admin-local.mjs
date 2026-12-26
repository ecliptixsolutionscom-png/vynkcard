// LOCAL DEV ONLY — creates the QA admin user in .local-auth/accounts.json
// Run: node scripts/create-admin-local.mjs
// Delete this file after confirming local admin access works.

import bcrypt from "bcryptjs";
import { readFileSync, writeFileSync } from "node:fs";

const file = ".local-auth/accounts.json";

// Strip UTF-8 BOM if present
let raw = readFileSync(file, "utf8");
if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1);
const store = JSON.parse(raw);

// Remove any stale admin@vynkcard.local entries
store.users = store.users.filter((u) => u.email !== "admin@vynkcard.local");

const hash = bcrypt.hashSync("VynkCardAdmin!2026#QA", 12);
store.users.push({
  id: "local_admin_vc7f3k92",
  email: "admin@vynkcard.local",
  name: "VynkCard Admin",
  password_hash: hash,
  status: "active",
});

writeFileSync(file, JSON.stringify(store, null, 2), "utf8");

const ok = bcrypt.compareSync("VynkCardAdmin!2026#QA", hash);
console.log("Admin user written.");
console.log("  ID:    local_admin_vc7f3k92");
console.log("  Email: admin@vynkcard.local");
console.log("  Password hash valid:", ok);
