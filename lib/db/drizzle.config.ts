import { defineConfig } from "drizzle-kit";
import path from "path";

const preferManagedPostgres = process.env.DB_PROVIDER?.toLowerCase() === "replit";
const databaseUrl = preferManagedPostgres
  ? process.env.DATABASE_URL
  : process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("SUPABASE_DB_URL or DATABASE_URL must be set");
}

export default defineConfig({
  schema: path.join(__dirname, "./src/schema/index.ts"),
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
});
