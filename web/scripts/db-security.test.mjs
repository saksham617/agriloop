// Security test for migrations 0001 + 0002 on an in-memory Postgres (no Supabase needed).
// Run:  cd web && npm run test:db
import { PGlite } from '@electric-sql/pglite'
import fs from 'fs'
const M = new URL('../../app/supabase/migrations/', import.meta.url).pathname
const db = new PGlite()
// Minimal Supabase look-alike: roles, auth schema, default grants
await db.exec(`
create role anon nologin; create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, created_at timestamptz default now(), last_sign_in_at timestamptz, email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on functions to anon, authenticated;
`)
await db.exec(fs.readFileSync(M + '0001_core_schema.sql', 'utf8'))
await db.exec(`insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000a','old@x.in')`) // a login made before 0002
for (const f of fs.readdirSync(M).filter((f) => f.endsWith('.sql') && f > '0002').sort()) {
  await db.exec(fs.readFileSync(M + f, 'utf8'))
  console.log('ran ' + f)
}

const A='00000000-0000-0000-0000-00000000000a', E='00000000-0000-0000-0000-00000000000e', T='00000000-0000-0000-0000-00000000000f'
await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values ('${E}','e@x.in','{"requested_role":"enterprise","display_name":"Asha","org_name":"Buyer Co","district":"Tumakuru","consent_data":true}'),
                                         ('${T}','t@x.in',null)`)
let pass = 0, fail = 0
async function as(uid, sql) {
  await db.exec('reset role')
  await db.exec(uid ? `set request.jwt.claim.sub = '${uid}'; set role authenticated` : `set request.jwt.claim.sub = ''; set role anon`)
  try { const r = await db.query(sql); return { rows: r.rows, n: r.affectedRows } } catch (e) { return { err: e.message } } finally { await db.exec('reset role') }
}
function check(name, ok, info) { ok ? pass++ : fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  ' + JSON.stringify(info))) }
let r
r = await db.query('select user_id, requested_role, role, status, display_name from profiles order by user_id'); 
check('3 profiles made, all pending, roles from metadata', r.rows.length===3 && r.rows.every(p=>p.status==='pending'&&p.role===null) && r.rows[1].requested_role==='enterprise' && r.rows[1].display_name==='Asha' && r.rows[2].requested_role==='team', r.rows)
// pending user
r = await as(E, `insert into organisations(org_id,name,org_type,district,state,source) values('O1','x','Buyer - other','Tumakuru','KA','test')`); check('pending user cannot add data', !!r.err, r)
r = await as(E, 'select count(*)::int c from farms'); check('pending user sees no farms', r.rows?.[0].c===0, r)
r = await as(E, 'select count(*)::int c from profiles'); check('pending user sees only own profile', r.rows?.[0].c===1, r)
r = await as(E, `update profiles set role='admin', status='approved' where user_id='${E}'`); check('user cannot make self admin', !!r.err, r)
r = await as(E, `select org_name from profiles where user_id='${E}'`); check('organisation name saved at sign-up', r.rows?.[0].org_name==='Buyer Co', r)
r = await as(E, `update profiles set display_name='Asha K', org_name='Buyer Pvt Ltd' where user_id='${E}'`); check('user can edit own name and organisation', !r.err, r)
r = await as(E, `update profiles set display_name='hack' where user_id='${T}'`); check('user cannot edit someone else', r.n===0 || !!r.err, r)
r = await as(E, `insert into profiles(user_id,requested_role) values('${E}','team')`); check('user cannot insert profiles', !!r.err, r)
r = await as(E, `select approve_user('${E}','admin')`); check('non-admin cannot call approve_user', !!r.err, r)
r = await as(E, `select count(*)::int c from lookups`); check('signed-in user can read lookups', r.rows?.[0].c===111, r)
r = await as(E, `delete from lookups`); check('non-admin cannot change lookups', r.n===0 || !!r.err, r)
// visitor
r = await as(null, 'select count(*)::int c from waste_codes'); check('visitor can read waste codes', r.rows?.[0].c===50, r)
r = await as(null, 'select * from farms'); check('visitor blocked from farms', !!r.err || r.rows.length===0, r)
r = await as(null, 'select * from profiles'); check('visitor blocked from profiles', !!r.err, r)
r = await as(null, `select approve_user('${E}','admin')`); check('visitor cannot call approve_user', !!r.err, r)
// bootstrap first admin (what Saksham runs in SQL editor)
await db.exec(`update profiles set role='admin', status='approved', approved_at=now() where user_id=(select id from auth.users where email='old@x.in')`)
r = await as(A, `select approve_user('${E}','enterprise'), approve_user('${T}','team')`); check('admin approves users', !r.err, r)
r = await as(T, `insert into organisations(org_id,name,org_type,district,state,source) values('O1','Plate unit','Buyer - plate unit','Tumakuru','Karnataka','test')`); check('approved team can add data', !r.err, r)
r = await as(T, 'select count(*)::int c from organisations'); check('team can read data', r.rows?.[0].c===1, r)
r = await as(T, 'select count(*)::int c from profiles'); check('team sees all profiles', r.rows?.[0].c===3, r)
r = await as(T, `select approve_user('${T}','admin')`); check('team (not admin) cannot promote self', !!r.err, r)
r = await as(E, 'select count(*)::int c from organisations'); check('approved enterprise sees no internal data', r.rows?.[0].c===0, r)
r = await as(E, `select my_role() r`); check('my_role() says enterprise', r.rows?.[0].r==='enterprise', r)
r = await as(A, `select set_user_status('${T}','blocked')`); check('admin blocks user', !r.err, r)
r = await as(T, 'select count(*)::int c from organisations'); check('blocked team member sees nothing', r.rows?.[0].c===0, r)
r = await as(A, `select set_user_status('${A}','blocked')`); check('admin cannot block self', !!r.err, r)
r = await as(A, 'select count(*)::int c from event_log where table_name=\'profiles\''); check('profile changes are logged', r.rows?.[0].c>0, r)

// ---- 0004: admin user list + hand-picked news ----
r = await as(A, 'select email, status from admin_list_users()'); check('admin lists all users with emails', r.rows?.length===3 && r.rows.some(u=>u.email==='e@x.in'), r)
r = await as(E, 'select * from admin_list_users()'); check('non-admin cannot list users', !!r.err, r)
r = await as(null, 'select * from admin_list_users()'); check('visitor cannot list users', !!r.err, r)
const NEWS = `insert into news_items(title, link, source, topics, why) values ('Areca plate units in Tumakuru', 'https://example.com/a', 'Test source', '{Areca}', 'test')`
r = await as(E, NEWS); check('non-admin cannot add news', !!r.err, r)
r = await as(null, NEWS); check('visitor cannot add news', !!r.err, r)
r = await as(A, NEWS); check('admin adds news', !r.err, r)
r = await as(A, `insert into news_items(title, link, source) values ('Bad link item', 'javascript:alert(1)', 'x source')`); check('news link must start with http', !!r.err, r)
r = await as(null, 'select title from news_items'); check('visitor reads visible news', r.rows?.length===1, r)
r = await as(E, 'update news_items set title=\'hacked title\''); check('non-admin cannot edit news', r.n===0 || !!r.err, r)
r = await as(A, 'update news_items set visible=false'); check('admin hides news', !r.err && r.n===1, r)
r = await as(null, 'select title from news_items'); check('hidden news not shown to visitors', r.rows?.length===0, r)
r = await as(A, 'select title from news_items'); check('admin still sees hidden news', r.rows?.length===1, r)
r = await as(A, 'delete from news_items'); check('admin deletes news', !r.err && r.n===1, r)
console.log(`\n${pass} passed, ${fail} failed`)
