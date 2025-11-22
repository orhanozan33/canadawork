import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});

export async function connectPrisma() {
  try {
    await prisma.$connect();
    console.info("✅ Connected to PostgreSQL via Prisma");
  } catch (error) {
    console.error("❌ Failed to connect to PostgreSQL", error);
    throw error;
  }
}

