import { Client } from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

// Construct connection string
// Project Ref: meuetfhimvjipipztxez
// Host: db.meuetfhimvjipipztxez.supabase.co
// User: postgres
// Pass: @receptions11.?Re
const password = encodeURIComponent("@receptions11.?Re");
const connectionString = `postgresql://postgres:${password}@db.meuetfhimvjipipztxez.supabase.co:5432/postgres`;

async function runMigration() {
    const client = new Client({
        connectionString,
        ssl: { rejectUnauthorized: false } // Supabase requires SSL, node-pg needs this often
    });

    try {
        console.log('🔌 Connecting to Supabase DB...');
        await client.connect();
        console.log('✅ Connected.');

        const sqlPath = path.join(process.cwd(), 'supabase/migrations/update_monetization.sql');
        const sql = fs.readFileSync(sqlPath, 'utf-8');

        console.log('🚀 Running migration: update_monetization.sql...');
        await client.query(sql);
        console.log('✅ Migration executed successfully.');

    } catch (err) {
        console.error('❌ Migration failed:', err);
    } finally {
        await client.end();
    }
}

runMigration();
