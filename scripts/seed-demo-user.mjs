import bcrypt from "bcryptjs";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { PrismaClient } = require("../src/generated/prisma/index.js");

const prisma = new PrismaClient();

async function main() {
  const email = "demo@sheield.ai";
  const password = "Password123!";
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      password_hash: passwordHash,
      role: "ADMIN",
      membership: "Premium User",
      emergency_contact_name: "Mom",
      emergency_contact_number: "+91 98765 43210",
      safety_score: 95,
    },
    create: {
      email,
      full_name: "Ananya Sharma",
      password_hash: passwordHash,
      role: "ADMIN",
      membership: "Premium User",
      phone: "+91 98765 12345",
      safety_score: 95,
      emergency_contact_name: "Mom",
      emergency_contact_number: "+91 98765 43210",
    },
  });

  console.log("Demo user ready:");
  console.log("Email:", email);
  console.log("Password:", password);
  console.log("Role:", user.role);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

