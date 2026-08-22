import { randomBytes, scryptSync } from "crypto";
import { readFileSync, writeFileSync } from "fs";

const path = new URL("../.env.local", import.meta.url);
let env = "";
try {
  env = readFileSync(path, "utf8");
} catch {
  process.exit(0);
}

if (env.includes("ADMIN_PASSWORD_HASH=")) process.exit(0);

const match = env.match(/^ADMIN_PASSWORD=(.*)$/m);
const password = match?.[1]?.trim();
if (!password) process.exit(0);

const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");
const next = env
  .replace(/^ADMIN_PASSWORD=.*$/m, `ADMIN_PASSWORD_HASH=${salt}:${hash}`)
  .replace(/\n{3,}/g, "\n\n");

writeFileSync(path, next);
