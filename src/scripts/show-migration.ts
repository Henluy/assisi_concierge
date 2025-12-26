import fs from 'fs';
import path from 'path';

const sqlPath = path.join(process.cwd(), 'supabase/migrations/init_analytics.sql');
const sql = fs.readFileSync(sqlPath, 'utf-8');

console.log('\n⚠️  MANUAL MIGRATION REQUIRED (No Docker / No DB Connection String) ⚠️');
console.log('================================================================');
console.log('Since you are not using Docker and we lack a direct DB connection string,');
console.log('you must execute the following SQL in your Supabase Dashboard:');
console.log('👉 https://supabase.com/dashboard/project/_/sql/new');
console.log('================================================================\n');
console.log(sql);
console.log('\n================================================================');
console.log('✅ Copy the block above and run it in the SQL Editor.');
