import "server-only";
import postgres, { type Sql } from "postgres";

declare global {
  // eslint-disable-next-line no-var
  var vedoySql: Sql | undefined;
}

function databaseUrl() {
  if (process.env.DATABASE_PROVIDER === "neon") return process.env.NEON_BACKUP_DATABASE_URL;
  return process.env.SUPABASE_DATABASE_URL || process.env.DATABASE_URL;
}

export function databaseConfigured() {
  return Boolean(databaseUrl());
}

export function db(): Sql {
  const connectionString = databaseUrl();
  if (!connectionString) throw new Error("The selected PostgreSQL connection is not configured");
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
