import { PrismaClient } from "../generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Prisma 7 resolves file: paths relative to prisma.config.ts (apps/api/),
// but the libsql adapter runs from src/lib/ at runtime.
// This re-anchors relative paths to the app root so both resolve to the same dev.db.
function resolveDbUrl(url: string): string {
  if (!url.startsWith("file:")) return url;
  const dbPath = url.slice(5);
  if (path.isAbsolute(dbPath)) return url;
  const thisDir = path.dirname(fileURLToPath(import.meta.url));
  const appRoot = path.resolve(thisDir, "../..");
  return "file:" + path.resolve(appRoot, dbPath);
}

const adapter = new PrismaLibSql({
  url: resolveDbUrl(process.env.DATABASE_URL!),
});
export const prisma = new PrismaClient({ adapter });
