import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

const preferManagedPostgres = process.env.DB_PROVIDER?.toLowerCase() === "replit";
const databaseUrl = preferManagedPostgres
  ? process.env.DATABASE_URL
  : process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "SUPABASE_DB_URL or DATABASE_URL must be set. Did you forget to configure a database?",
  );
}

const usingSupabase = !preferManagedPostgres && Boolean(process.env.SUPABASE_DB_URL);

export const pool = new Pool({
  connectionString: databaseUrl,
  ...(usingSupabase
    ? { ssl: { rejectUnauthorized: false } }
    : {}),
});
export const db = drizzle(pool, { schema });
export const databaseProvider = usingSupabase ? "supabase" : "managed-postgresql";

export * from "./schema";
