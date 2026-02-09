import { PrismaClient } from "../generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient;
};

function getConnectionString(): string {
  // Use MARIADB_URL if set directly, otherwise build from individual params
  if (process.env.MARIADB_URL) {
    return process.env.MARIADB_URL;
  }

  const host = process.env.DB_HOST || "localhost";
  const port = process.env.DB_PORT || "3306";
  const user = process.env.DB_USER || "naturstein";
  const password = process.env.DB_PASSWORD || "naturstein";
  const database = process.env.DB_NAME || "naturstein";

  return `mariadb://${user}:${password}@${host}:${port}/${database}`;
}

const adapter = new PrismaMariaDb(getConnectionString());

export const prisma =
  globalForPrisma.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
