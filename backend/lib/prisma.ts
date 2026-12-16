import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not defined");
}

const url = new URL(databaseUrl);

const adapter = new PrismaMariaDb({
  host: url.hostname,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: decodeURIComponent(url.pathname.replace(/^\//, "")),
  port: Number(url.port || 4000),
  ssl: {
    minVersion: "TLSv1.2",
  },
  connectionLimit: 5,
  connectTimeout: 15_000,
  acquireTimeout: 20_000,
});

export const prisma = new PrismaClient({
  adapter,
});
