

node -e "const { Client } = require('pg'); const client = new Client({ host: 'aws-1-ap-south-1.pooler.supabase.com', port: 5432, user: 'postgres.lwmqlvzbujucjimcigft', password: 'YOUR_DB_PASSWORD', database: 'postgres', ssl: { rejectUnauthorized: false } }); client.connect().then(() => client.query(\"select id, email from auth.users where email = 'granadierfc@gmail.com';\")).then(res => { console.log(res.rows); }).finally(() => client.end());"


node -e "const { Client } = require('pg'); const client = new Client({ host: 'aws-1-ap-south-1.pooler.supabase.com', port: 5432, user: 'postgres.lwmqlvzbujucjimcigft', password: '12cc9b14@Pu', database: 'postgres', ssl: { rejectUnauthorized: false } }); client.connect().then(() => client.query(\"insert into public.user_roles (user_id, role) values ('a3f09c69-ea99-4ebe-8087-160b592ecb8c', 'admin') on conflict do nothing;\")).then(() => { console.log('Admin role added'); }).finally(() => client.end());"


node -e "const { Client } = require('pg'); const client = new Client({ host: 'aws-1-ap-south-1.pooler.supabase.com', port: 5432, user: 'postgres.lwmqlvzbujucjimcigft', password: '12cc9b14@Pu', database: 'postgres', ssl: { rejectUnauthorized: false } }); client.connect().then(() => client.query(\"insert into public.user_roles (user_id, role) values ('a3f09c69-ea99-4ebe-8087-160b592ecb8c', 'owner') on conflict do nothing;\")).then(() => console.log('Owner role added')).finally(() => client.end());"