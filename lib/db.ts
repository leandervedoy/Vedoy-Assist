import "server-only";
import postgres, { type Sql } from "postgres";

declare global {
  // eslint-disable-next-line no-var
  var vedoySql: Sql | undefined;
}

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function db(): Sql {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured");
  if (!global.vedoySql) {
    global.vedoySql = postgres(connectionString, {
      max: 1,
      prepare: false,
      ssl: "require",
      connect_timeout: 8,
      idle_timeout: 20,
    });
  }
  return global.vedoySql;
}
