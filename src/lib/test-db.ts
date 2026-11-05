import { db } from "./db";

async function main() {
  try {
    console.log("Querying database...");
    const users = await db.user.findMany({ take: 5 });
    console.log("Success! Users in database:", users);
  } catch (err: any) {
    console.error("Database connection failed:", err.message || err);
  }
}

main();
