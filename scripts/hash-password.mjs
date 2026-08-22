import { randomBytes, scryptSync } from "crypto";
import { createInterface } from "readline";

const rl = createInterface({ input: process.stdin, output: process.stdout });
rl.stdoutMuted = true;
rl._writeToOutput = function writeToOutput(stringToWrite) {
  if (rl.stdoutMuted && stringToWrite && !stringToWrite.includes("\n") && stringToWrite !== "\r\n") {
    return;
  }
  rl.output.write(stringToWrite);
};

process.stdout.write("Digite a nova senha (não aparece): ");
rl.question("", (password) => {
  rl.close();
  process.stdout.write("\n");
  if (!password) {
    process.stderr.write("Senha vazia.\n");
    process.exit(1);
  }
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  process.stdout.write(`ADMIN_PASSWORD_HASH=${salt}:${hash}\n`);
});
