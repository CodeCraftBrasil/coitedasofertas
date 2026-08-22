import { randomBytes, scryptSync } from "crypto";
import { readFileSync, writeFileSync } from "fs";

const password = process.env.NEW_ADMIN_PASSWORD;
if (!password) process.exit(1);

const path = new URL("../.env.local", import.meta.url);
let env = "";
try {
  env = readFileSync(path, "utf8");
} catch {
  env = "ADMIN_USER=coite\n";
}

const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");
const line = `ADMIN_PASSWORD_HASH=${salt}:${hash}`;

if (/^ADMIN_PASSWORD_HASH=/m.test(env)) {
  env = env.replace(/^ADMIN_PASSWORD_HASH=.*$/m, line);
} else {
  env += `\n${line}\n`;
}

env = env.replace(/^ADMIN_PASSWORD=.*$/m, "");
writeFileSync(path, env);
