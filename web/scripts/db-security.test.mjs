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
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, created_at timestamptz default now(), last_sign_in_at timestamptz, email_confirmed_at timestamptz,
  instance_id uuid, aud text, role text, encrypted_password text, raw_app_meta_data jsonb, updated_at timestamptz,
  confirmation_token text, recovery_token text, email_change_token_new text, email_change text,
  email_change_token_current text, phone_change text, phone_change_token text, reauthentication_token text);
create table auth.identities (id uuid primary key default gen_random_uuid(), provider_id text not null, user_id uuid not null references auth.users(id),
  identity_data jsonb not null, provider text not null, last_sign_in_at timestamptz, created_at timestamptz, updated_at timestamptz);
-- stand-ins for pgcrypto (Supabase keeps it in schema "extensions")
create schema extensions;
create function extensions.gen_salt(text) returns text language sql as $$ select '$2a$06$stubsalt' $$;
create function extensions.crypt(pw text, salt text) returns text language sql as $$ select salt || md5(pw) $$;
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

// ---- 0005: offers, requests, matches ----
const F='00000000-0000-0000-0000-0000000000f1', P='00000000-0000-0000-0000-0000000000b1', P2='00000000-0000-0000-0000-0000000000b2', Q='00000000-0000-0000-0000-0000000000c1'
await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values
  ('${F}','farmer@x.in','{"requested_role":"farmer"}'), ('${P}','plate@x.in','{"requested_role":"processor"}'),
  ('${P2}','plate2@x.in','{"requested_role":"processor"}'), ('${Q}','pending@x.in','{"requested_role":"processor"}');
  update profiles set role = requested_role, status = 'approved' where user_id in ('${F}','${P}','${P2}');
  update profiles set status = 'approved' where user_id = '${E}';
  insert into farmers (farmer_id, name, consent_data, consent_photos, consent_date) values ('F001','Test farmer','yes','yes','2026-11-08');`)
const RAW = (extra='') => `insert into offers (kind, waste_code, grade, quantity, unit, district, taluk, village, price_hint${extra ? ', ' + extra.split('=')[0] : ''}) values ('raw','ARECA.SHEATH.LOOSE.DRY','A',2,'tonnes','Tumakuru','Gubbi','Secret village',3${extra ? ', ' + extra.split('=')[1] : ''}) returning id, owner_id, status, farmer_id`
r = await as(F, RAW()); check('farmer offers raw waste', !r.err && r.rows[0].owner_id===F && r.rows[0].status==='open', r)
const fOffer = r.rows?.[0]?.id
r = await as(F, RAW("status='matched'")); check('farmer cannot create an offer as already matched', !r.err && r.rows[0].status==='open', r)
r = await as(F, RAW("farmer_id='F001'")); check('farmer cannot attach an offer to another farmer record', !r.err && r.rows[0].farmer_id===null, r)
r = await as(F, `insert into offers (kind, product, quantity, unit, district) values ('product','Plates',100,'pieces','Tumakuru')`); check('farmer cannot offer products', !!r.err, r)
r = await as(F, `insert into requests (kind, waste_code, quantity, unit, district) values ('raw','ARECA.SHEATH.LOOSE.DRY',1,'tonnes','Tumakuru')`); check('farmer cannot post requests', !!r.err, r)
r = await as(P, `insert into offers (kind, product, quantity, unit, district) values ('product','Areca plates 10 inch',5000,'pieces','Tumakuru')`); check('factory offers products', !r.err, r)
r = await as(P, `insert into requests (kind, waste_code, grade, quantity, unit, frequency, district, price_max) values ('raw','ARECA.SHEATH.LOOSE.DRY','A',5,'tonnes','monthly','Tumakuru',4) returning id`); check('factory requests raw waste', !r.err, r)
const pReq = r.rows?.[0]?.id
r = await as(E, `insert into requests (kind, product, quantity, unit, district) values ('product','Areca plates 10 inch',2000,'pieces','Bengaluru Urban')`); check('company requests products', !r.err, r)
r = await as(E, `insert into requests (kind, waste_code, quantity, unit, district) values ('raw','ARECA.SHEATH.LOOSE.DRY',1,'tonnes','Tumakuru')`); check('company cannot request raw waste', !!r.err, r)
r = await as(E, `insert into offers (kind, product, quantity, unit, district) values ('product','x plates',1,'pieces','Tumakuru')`); check('company cannot post offers', !!r.err, r)
r = await as(Q, RAW()); check('pending user cannot post offers', !!r.err, r)
r = await as(Q, `insert into requests (kind, waste_code, quantity, unit, district) values ('raw','ARECA.SHEATH.LOOSE.DRY',1,'tonnes','Tumakuru')`); check('pending user cannot post requests', !!r.err, r)
r = await as(P, 'select count(*)::int c from offers where kind = \'raw\''); check("factory cannot see farmers' offers", r.rows?.[0].c===0, r)
r = await as(P2, 'select count(*)::int c from requests'); check("factory cannot see another factory's requests", r.rows?.[0].c===0, r)
r = await as(F, 'select count(*)::int c from offers'); check('farmer sees only own offers', r.rows?.[0].c===3, r)
r = await as(null, 'select * from offers'); check('visitor blocked from offers', !!r.err, r)
r = await as(F, `update offers set quantity = 3 where id = ${fOffer}`); check('farmer edits own open offer', !r.err && r.n===1, r)
r = await as(F, `update offers set status = 'matched' where id = ${fOffer}`); check('farmer cannot mark own offer matched', !!r.err, r)
r = await as(P, `update offers set quantity = 1 where id = ${fOffer}`); check("factory cannot edit a farmer's offer", r.n===0 || !!r.err, r)
r = await as(F, `delete from offers where id = ${fOffer}`); check('farmer cannot delete (withdraw instead)', r.n===0 || !!r.err, r)
r = await as(A, 'select count(*)::int c from offers'); check('team sees all offers', r.rows?.[0].c===4, r)
r = await as(A, `insert into matches (offer_id, request_id, quantity, unit, price_to_seller, price_to_buyer, status) values (${fOffer}, ${pReq}, 2, 'tonnes', 2.5, 3.5, 'agreed')`); check('team creates a match', !r.err, r)
r = await as(F, 'select * from my_matches()'); check('farmer sees own match with seller price only', r.rows?.length===1 && r.rows[0].my_side==='seller' && Number(r.rows[0].my_price)===2.5 && r.rows[0].my_request_id===null, r)
r = await as(P, 'select * from my_matches()'); check('factory sees own match with buyer price and taluk only', r.rows?.length===1 && r.rows[0].my_side==='buyer' && Number(r.rows[0].my_price)===3.5 && r.rows[0].from_taluk==='Gubbi' && !JSON.stringify(r.rows[0]).includes('Secret village'), r)
r = await as(P2, 'select * from my_matches()'); check('unrelated factory sees no matches', r.rows?.length===0, r)
r = await as(F, 'select count(*)::int c from matches'); check('non-team cannot read matches table', r.rows?.[0].c===0, r)
r = await as(F, `insert into matches (offer_id, request_id, quantity, unit) values (${fOffer}, ${pReq}, 1, 'tonnes')`); check('non-team cannot create matches', !!r.err, r)
r = await as(F, `update offers set status = 'withdrawn' where id = ${fOffer}`); check('farmer withdraws own offer', !r.err && r.n===1, r)
r = await as(F, `update offers set status = 'open' where id = ${fOffer}`); check('withdrawn offer is locked for the farmer', r.n===0, r)
r = await as(A, `insert into offers (farmer_id, kind, waste_code, grade, quantity, unit, district) values ('F001','raw','ARECA.SHEATH.LOOSE.DRY','B',1,'tonnes','Tumakuru') returning owner_id`); check('team enters an offer for a farmer without login', !r.err && r.rows[0].owner_id===null, r)
r = await as(A, `select link_profile('${F}', 'F001', null)`); check('admin links farmer login to farmer record', !r.err, r)
r = await as(F, 'select count(*)::int c from offers'); check('linked farmer sees team-entered offer too', r.rows?.[0].c===4, r)
r = await as(Q, 'select * from my_matches()'); check('pending user sees no matches', r.rows?.length===0, r)

// ---- 0006: farmer logins (phone + PIN) ----
await db.exec(`insert into farmers (farmer_id, name, phone, language, consent_data, consent_photos, consent_date) values
  ('FMR-001','Ravi','+91 98450 12345','Kannada','Yes','No','2026-11-09'),
  ('FMR-002','No consent','9845000000',null,'No','No','2026-11-09'),
  ('FMR-003','Bad phone','12345',null,'Yes','No','2026-11-09')`)
r = await as(null, `select farmer_login_email('9845012345')`); check('visitor cannot call farmer_login_email', !!r.err, r)
r = await as(A, `select farmer_login_email('+91 98450-12345') e, farmer_login_email('09845012345') e2`); check('phone becomes internal login address', r.rows?.[0].e==='p919845012345@farmer.agriloop.invalid' && r.rows[0].e2===r.rows[0].e, r)
r = await as(P, `select admin_create_farmer_login('FMR-001','482917')`); check('non-admin cannot create farmer login', !!r.err, r)
r = await as(null, `select admin_create_farmer_login('FMR-001','482917')`); check('visitor cannot create farmer login', !!r.err, r)
r = await as(A, `select admin_create_farmer_login('FMR-001','12345')`); check('PIN must be 6 digits', !!r.err && /6 digits/.test(r.err), r)
r = await as(A, `select admin_create_farmer_login('FMR-001','111111')`); check('easy PIN refused', !!r.err && /easy/.test(r.err), r)
r = await as(A, `select admin_create_farmer_login('FMR-002','482917')`); check('no login without data consent', !!r.err && /agreed/.test(r.err), r)
r = await as(A, `select admin_create_farmer_login('FMR-003','482917')`); check('bad phone number refused', !!r.err && /10-digit/.test(r.err), r)
r = await as(A, `select admin_create_farmer_login('FMR-001','482917') uid`); check('admin creates farmer login', !r.err, r)
const FL = r.rows?.[0]?.uid
r = await db.query(`select u.email, u.encrypted_password, u.email_confirmed_at is not null c, u.confirmation_token, p.role, p.status, p.farmer_id, p.display_name, p.language,
  (select count(*)::int from auth.identities i where i.user_id = u.id) ids from auth.users u join profiles p on p.user_id = u.id where u.id = '${FL}'`)
const L = r.rows[0]
check('farmer login is approved, linked and confirmed', L && L.role==='farmer' && L.status==='approved' && L.farmer_id==='FMR-001' && L.c && L.ids===1 && L.display_name==='Ravi' && L.language==='kn' && L.confirmation_token==='', L)
check('PIN is stored only as a hash', L && !L.encrypted_password.includes('482917'), L)
r = await as(A, `select admin_create_farmer_login('FMR-001','582917')`); check('second login for same farmer refused', !!r.err, r)
r = await as(A, `insert into offers (farmer_id, kind, waste_code, quantity, unit, district) values ('FMR-001','raw','ARECA.SHEATH.LOOSE.DRY',1,'tonnes','Tumakuru')`); check('team enters offer for the farmer', !r.err, r)
r = await as(FL, 'select count(*)::int c from offers'); check('farmer login sees the team-entered offer', r.rows?.[0].c===1, r)
r = await as(FL, `select my_role() r`); check('farmer login has role farmer', r.rows?.[0].r==='farmer', r)
r = await as(FL, `select admin_set_farmer_pin('FMR-001','739154')`); check('farmer cannot reset PINs', !!r.err, r)
const before = L?.encrypted_password
r = await as(A, `select admin_set_farmer_pin('FMR-001','739154')`); check('admin resets PIN', !r.err, r)
r = await db.query(`select encrypted_password from auth.users where id = '${FL}'`); check('PIN hash changed', r.rows[0].encrypted_password !== before, r.rows)
r = await as(A, `select admin_set_farmer_pin('FMR-002','739154')`); check('cannot reset PIN for farmer without login', !!r.err, r)

// ---- 0007: short questions ----
const S1='00000000-0000-0000-0000-0000000000d1', S2='00000000-0000-0000-0000-0000000000d2'
await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values
  ('${S1}','s1@x.in','{"requested_role":"farmer","answers":{"crops":["PADDY","WHEAT"],"land":"2to5","waste_now":["burn"],"contact":"whatsapp"}}'),
  ('${S2}','s2@x.in','{"requested_role":"processor","answers":{"crops":["PADDY"],"secret":"my bank PIN"}}')`)
r = await db.query(`select user_id, answers from profiles where user_id in ('${S1}','${S2}') order by user_id`)
check('sign-up answers are saved', r.rows[0]?.answers?.land==='2to5' && r.rows[0].answers.crops.length===2, r.rows)
check('sign-up with an unknown question saves no answers (sign-up still works)', r.rows[1] && r.rows[1].answers===null, r.rows)
r = await as(S2, `update profiles set answers='{"buy_crops":["PADDY","SUGARCANE"],"monthly":"10to50","problem":["transport"]}' where user_id='${S2}'`); check('user answers later', !r.err && r.n===1, r)
r = await as(S2, `update profiles set answers='{}' where user_id='${S2}'`); check('user can skip ({} saved)', !r.err && r.n===1, r)
r = await as(S2, `update profiles set answers='{"land":"a lot"}' where user_id='${S2}'`); check('unknown choice refused', !!r.err, r)
r = await as(S2, `update profiles set answers='{"crops":"PADDY"}' where user_id='${S2}'`); check('multi-choice must be a list', !!r.err, r)
r = await as(S2, `update profiles set answers='{"notes":"free text"}' where user_id='${S2}'`); check('unknown question refused', !!r.err, r)
r = await as(S2, `update profiles set answers='{"crops":["PADDY"]}' where user_id='${S1}'`); check("user cannot change someone else's answers", r.n===0 || !!r.err, r)
r = await as(A, `update farmers set answers='{"crops":["ARECA"],"land":"lt2","waste_now":["leave","own_use"],"contact":"village"}' where farmer_id='FMR-001'`); check('team saves answers for a farmer', !r.err && r.n===1, r)
r = await as(A, `update farmers set answers='{"land":"huge"}' where farmer_id='FMR-001'`); check('farmer answers are checked too', !!r.err, r)
r = await as(S1, `update farmers set answers='{}' where farmer_id='FMR-001'`); check('non-team cannot edit farmer answers', r.n===0 || !!r.err, r)
console.log(`\n${pass} passed, ${fail} failed`)
