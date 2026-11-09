/**
 * Controlled Operator-Run Administrator Provisioning Script
 *
 * Securely creates or updates an administrator account in the SHEield AI database.
 * - Prompts for credentials interactively or reads local server-only environment variables (ADMIN_EMAIL, ADMIN_PASSWORD)
 * - Hashes password using bcrypt (10 rounds)
 * - Refuses to overwrite existing password without explicit --reset flag
 * - Never logs or exposes plaintext password
 * - Never runs automatically on startup or deployment
 */

import { createRequire } from "module";
import readline from "readline";

const require = createRequire(import.meta.url);
const { PrismaClient } = require("../src/generated/prisma/index.js");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

function promptHidden(query) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const stdin = process.stdin;
    const isTTY = stdin.isTTY;

    if (isTTY) {
      process.stdout.write(query);
      stdin.setRawMode(true);
      stdin.resume();

      let input = "";
      const onData = (char) => {
        const c = char.toString("utf-8");
        if (c === "\n" || c === "\r" || c === "\u0004") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener("data", onData);
          process.stdout.write("\n");
          rl.close();
          resolve(input);
        } else if (c === "\u0003") {
          // Ctrl+C
          stdin.setRawMode(false);
          process.stdout.write("\n");
          process.exit(130);
        } else if (c === "\u007f" || c === "\b") {
          // Backspace
          if (input.length > 0) {
            input = input.slice(0, -1);
            process.stdout.write("\b \b");
          }
        } else {
          input += c;
          process.stdout.write("*");
        }
      };

      stdin.on("data", onData);
    } else {
      rl.question(query, (val) => {
        rl.close();
        resolve(val.trim());
      });
    }
  });
}

function promptText(query) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question(query, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  const isReset = args.includes("--reset");

  let email = process.env.ADMIN_EMAIL?.trim();
  let password = process.env.ADMIN_PASSWORD;
  let fullName = process.env.ADMIN_FULL_NAME?.trim();

  console.log("=== SHEield AI - Administrator Provisioning Tool ===");

  if (!email) {
    email = await promptText("Enter Administrator Email Address: ");
  }

  if (!email || !email.includes("@")) {
    console.error("Error: A valid administrator email address is required.");
    process.exit(1);
  }

  email = email.toLowerCase().trim();

  if (!password) {
    password = await promptHidden("Enter Initial Administrator Password: ");
  }

  if (!password || password.length < 8) {
    console.error("Error: Password must be at least 8 characters long.");
    process.exit(1);
  }

  if (!fullName) {
    fullName = await promptText(
      "Enter Administrator Full Name (optional, defaults to 'Platform Administrator'): ",
    );
    if (!fullName) {
      fullName = "Platform Administrator";
    }
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    if (existingUser.password_hash && !isReset) {
      console.warn(
        `\n[Notice] Administrator account '${email}' already exists with an established password.\n` +
          `To safely update or overwrite this administrator's password, re-run with the --reset flag:\n` +
          `  node scripts/provision-admin.mjs --reset\n`,
      );
      process.exit(1);
    }

    const updated = await prisma.user.update({
      where: { email },
      data: {
        password_hash: passwordHash,
        role: "ADMIN",
        last_password_change: new Date(),
        updated_at: new Date(),
      },
    });

    console.log(
      `\n[SUCCESS] Administrator credentials updated successfully for account: ${updated.email}`,
    );
    console.log(`Role: ${updated.role}`);
    console.log(`User ID: ${updated.id}`);
  } else {
    const created = await prisma.user.create({
      data: {
        email,
        full_name: fullName,
        password_hash: passwordHash,
        role: "ADMIN",
        membership: "Platform Administrator",
        safety_score: 100,
      },
    });

    console.log(`\n[SUCCESS] New administrator account provisioned successfully: ${created.email}`);
    console.log(`Role: ${created.role}`);
    console.log(`User ID: ${created.id}`);
  }

  // Clear memory
  password = null;
}

main()
  .catch((err) => {
    console.error("\n[ERROR] Administrator provisioning failed:", err.message || err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
