import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres, { type Sql } from "postgres";
import { hostedSsl, withoutSslMode } from "./ssl";

let client: Sql | undefined;
let database: PostgresJsDatabase | undefined;

export function maxConnections(url: string): number {
  try {
    return new URL(url).port === "6543" ? 4 : 1;
  } catch {
    return 1;
  }
}

/** The single postgres.js client of the process, created on first use. */
export function getSqlClient(): Sql {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  client ??= postgres(withoutSslMode(url), {
    max: maxConnections(url),
    prepare: false,
    ssl: hostedSsl(url),
  });
  return client;
}

export function getDb(): PostgresJsDatabase {
  database ??= drizzle(getSqlClient());
  return database;
}
