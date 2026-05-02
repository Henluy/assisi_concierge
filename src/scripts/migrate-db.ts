import { Client } from "pg";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

const connectionString =
  process.env.DATABASE_URL || process.env.SUPABASE_DB_URL;

if (!connectionString) {
  console.error("❌ DATABASE_URL (or SUPABASE_DB_URL) is required.");
  console.error(
    "   Format: postgresql://postgres:<password>@db.<ref>.supabase.co:5432/postgres",
  );
  process.exit(1);
}

const migrationFile = process.argv[2];
if (!migrationFile) {
  console.error(
    "❌ Usage: npx tsx src/scripts/migrate-db.ts <migration-file.sql>",
  );
  console.error(
    "   Example: npx tsx src/scripts/migrate-db.ts 20260117_security_hardening_complete.sql",
  );
  process.exit(1);
}

async function runMigration() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  try {
    console.log("🔌 Connecting to Supabase DB...");
    await client.connect();
    console.log("✅ Connected.");

    const sqlPath = path.join(
      process.cwd(),
      "supabase/migrations",
      migrationFile,
    );
    if (!fs.existsSync(sqlPath)) {
      throw new Error(`Migration file not found: ${sqlPath}`);
    }
    const sql = fs.readFileSync(sqlPath, "utf-8");

    console.log(`🚀 Running migration: ${migrationFile}...`);
    await client.query(sql);
    console.log("✅ Migration executed successfully.");
  } catch (err) {
    console.error("❌ Migration failed:", err);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

runMigration();
