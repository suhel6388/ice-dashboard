import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile();
} catch {
  // .env may already be loaded by the runtime or omitted in CI
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url:
      process.env.DIRECT_URL ??
      process.env.DATABASE_URL ??
      "postgresql://admin:123@localhost:5432/ice_dashboard?schema=public",
  },
});
