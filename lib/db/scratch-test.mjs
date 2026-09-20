import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const pool = new pg.Pool({
  connectionString: process.env.SUPABASE_DATABASE_URL,
});

async function main() {
  const client = await pool.connect();
  const res = await client.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public';
  `);
  console.log('TABLES CREATED ON SUPABASE:', res.rows.map(r => r.table_name));
  client.release();
  await pool.end();
}

main();
