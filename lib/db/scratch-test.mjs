import pg from 'pg';

const regions = [
  'aws-0-eu-central-1.pooler.supabase.com',
  'aws-0-us-east-1.pooler.supabase.com',
  'aws-0-eu-west-1.pooler.supabase.com',
  'aws-0-me-central-1.pooler.supabase.com',
  'aws-0-ap-southeast-1.pooler.supabase.com',
];

const pass = 'Is255205%40ok%20';
const projectRef = 'rquzxtaykomroieiitcb';

async function testRegion(region) {
  const url = `postgresql://postgres.${projectRef}:${pass}@${region}:6543/postgres`;
  console.log(`Testing ${region}...`);
  const pool = new pg.Pool({ connectionString: url, connectionTimeoutMillis: 4000 });
  try {
    const client = await pool.connect();
    const res = await client.query('SELECT NOW()');
    console.log(` SUCCESS! Connected via ${region}!`, res.rows[0]);
    client.release();
    await pool.end();
    return url;
  } catch (err) {
    console.log(` Failed ${region}:`, err.message);
    await pool.end();
    return null;
  }
}

async function run() {
  for (const reg of regions) {
    const successUrl = await testRegion(reg);
    if (successUrl) {
      console.log('\nFOUND WORKING CONNECTION URL:\n', successUrl);
      process.exit(0);
    }
  }
  console.log('\nNone of the common pooler regions connected. Please check Supabase dashboard Pooler URI.');
  process.exit(1);
}

run();
