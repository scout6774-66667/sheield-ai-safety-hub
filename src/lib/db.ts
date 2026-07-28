import { createRequire } from "module";
import type { PrismaClient } from "../generated/prisma";

if (typeof globalThis.require === "undefined") {
  (globalThis as any).require = createRequire(import.meta.url);
}

if (typeof globalThis.exports === "undefined") {
  (globalThis as any).exports = {};
}
if (typeof globalThis.module === "undefined") {
  (globalThis as any).module = { exports: {} };
}

const { PrismaClient: PrismaClientInstance } =
  require("../generated/prisma/index.js") as typeof import("../generated/prisma/index.js");

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getPrismaClient(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClientInstance({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
      log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    });
  }
  return globalForPrisma.prisma;
}

export const db = new Proxy({} as PrismaClient, {
  get(target, prop, receiver) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop, receiver);
    if (typeof value === "function") {
      return value.bind(client);
    }
    return value;
  },
});
