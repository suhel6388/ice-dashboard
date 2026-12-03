import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";

try {
  process.loadEnvFile();
} catch {
  // Ignore if .env is absent or already loaded by Next.js / container runtime
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: Pool | undefined;
};

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://admin:123@localhost:5432/ice_dashboard?schema=public";

const isLocalDatabase =
  connectionString.includes("localhost") ||
  connectionString.includes("127.0.0.1") ||
  connectionString.includes("@postgres:");

const pool =
  globalForPrisma.pgPool ??
  new Pool({
    connectionString,
    ...(!isLocalDatabase ? { ssl: { rejectUnauthorized: false } } : {}),
  });

const adapter = new PrismaPg(pool);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.pgPool = pool;
  globalForPrisma.prisma = prisma;
}
