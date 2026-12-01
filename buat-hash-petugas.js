
import bcrypt from "bcryptjs";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

async function main() {
  const rl = readline.createInterface({
    input: stdin,
    output: stdout,
  });

  const password = await rl.question(
    "Masukkan password Petugas: "
  );

  rl.close();

  if (!password || password.length < 8) {
    console.log("Password minimal 8 karakter.");
    return;
  }

  const hash = await bcrypt.hash(password, 10);

  console.log("\nHash password:");
  console.log(hash);
}

main().catch(console.error);
