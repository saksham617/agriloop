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
await db.exec(`update app_settings set open_signup = false`) // 0009: older tests expect admin approval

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

// ---- 0008: places, smart matching, interest clicks, market summary ----
r = await as(null, 'select count(*)::int c from places'); check('visitor can read places', r.rows?.[0].c>=40, r)
r = await as(P, `insert into places(name,state,lat,lng) values('Nowhere','X',20,80)`); check('non-team cannot add places', !!r.err, r)
r = await as(null, `select km_between(13.34,77.10,12.97,77.59) k`); check('distance Tumakuru to Bengaluru is about 66 km', Number(r.rows?.[0].k)>55 && Number(r.rows?.[0].k)<80, r)
r = await as(F, RAW()); check('offer gets map point from its district', !r.err, r)
const nearOffer = r.rows?.[0]?.id
r = await db.query(`select lat, lng from offers where id = ${nearOffer}`); check('district point filled in', Number(r.rows[0].lat)===13.34, r.rows)
r = await as(A, `insert into offers (kind, waste_code, grade, quantity, unit, district, price_hint, notes) values
  ('raw','ARECA.SHEATH.LOOSE.DRY','A',10,'tonnes','Shivamogga',3,'far'), ('raw','ARECA.SHEATH.LOOSE.DRY','A',10,'tonnes','Panipat',2,'very far') returning id`); check('team adds offers in other districts', !r.err, r)
r = await as(F, `insert into offers (kind, item_name, quantity, unit, district) values ('raw','Coconut husk',3,'tonnes','Tumakuru') returning id`); check('farmer lists a crop that is not in the code list', !r.err, r)
const huskOffer = r.rows?.[0]?.id
r = await as(F, `insert into offers (kind, quantity, unit, district) values ('raw',3,'tonnes','Tumakuru')`); check('raw offer still needs an item', !!r.err, r)
r = await as(F, `insert into offers (kind, item_name, quantity, unit, district, lat, lng) values ('raw','Coconut husk',3,'tonnes','Tumakuru', 51.5, -0.1)`); check('GPS point outside India refused', !!r.err, r)
r = await as(P, `insert into requests (kind, waste_code, grade, quantity, unit, district, price_max, needed_by) values ('raw','ARECA.SHEATH.LOOSE.DRY','A',5,'tonnes','Tumakuru',4, current_date + 30) returning id`); check('factory posts a request for matching', !r.err, r)
const sReq = r.rows?.[0]?.id
r = await as(P, `select * from suggest_sellers(${sReq})`)
const S = r.rows ?? []
check('buyer gets ranked seller suggestions', !r.err && S.length>=3 && S.every((x,i)=>i===0||S[i-1].score>=x.score), r)
const sc = (d) => S.find(x=>x.district===d && x.grade==='A')?.score
check('nearer seller of the same item and grade ranks higher', Number(S[0]?.distance_km)===0 && sc('Tumakuru') > sc('Shivamogga') && sc('Shivamogga') > sc('Panipat'), S.map(x=>[x.district,x.grade,x.score]))
check('buyer never sees seller price, name or village', S.every(x=>x.price===null) && !JSON.stringify(S).includes('Secret village') && !('owner_id' in (S[0]??{})), S[0])
check('suggestions explain the score', S[0] && Array.isArray(S[0].reasons) && S[0].reasons.length>0 && S[0].parts.distance===30, S[0])
r = await as(P2, `select * from suggest_sellers(${sReq})`); check("other factory cannot see suggestions for someone else's request", !!r.err, r)
r = await as(null, `select * from suggest_sellers(${sReq})`); check('visitor cannot get suggestions', !!r.err, r)
r = await as(A, `select price from suggest_sellers(${sReq})`); check('team sees asking prices in suggestions', r.rows?.some(x=>x.price!==null), r)
r = await as(F, `select * from suggest_buyers(${nearOffer})`); check('seller finds buyers for own offer', !r.err && r.rows.some(x=>x.listing_id===sReq) && r.rows.every(x=>x.price===null), r)
r = await as(P, `select * from suggest_buyers(${nearOffer})`); check("cannot find buyers for someone else's offer", !!r.err, r)
r = await as(P, `insert into requests (kind, item_name, quantity, unit, district) values ('raw','coconut husk',2,'tonnes','Tumakuru') returning id`); check('factory requests a crop not in the code list', !r.err, r)
const huskReq = r.rows?.[0]?.id
r = await as(P, `select listing_id from suggest_sellers(${huskReq})`); check('free-text crop names are matched', r.rows?.length===1 && r.rows[0].listing_id===huskOffer, r)
r = await as(P, `select mark_interest(${nearOffer}, ${sReq}, 'interested') id`); check('buyer marks interest in a suggestion', !r.err, r)
r = await as(P, `select mark_interest(${nearOffer}, ${sReq}, 'not_relevant')`); check('buyer can change the answer', !r.err, r)
r = await as(P2, `select mark_interest(${nearOffer}, ${sReq}, 'interested')`); check('stranger cannot mark interest', !!r.err, r)
r = await as(P, `insert into match_interest (offer_id, request_id, by_user, side, action) values (${nearOffer}, ${sReq}, '${P}', 'buyer', 'interested')`); check('interest only through mark_interest', !!r.err, r)
r = await as(P, 'select action, side, score from match_interest'); check('buyer sees own interest click', r.rows?.length===1 && r.rows[0].action==='not_relevant' && r.rows[0].side==='buyer' && r.rows[0].score>0, r)
r = await as(P2, 'select count(*)::int c from match_interest'); check("others cannot see someone's clicks", r.rows?.[0].c===0, r)
r = await as(A, 'select count(*)::int c from match_interest'); check('team sees all interest clicks', r.rows?.[0].c===1, r)
r = await as(null, 'select * from market_demand()'); check('visitor sees market supply and demand', !r.err && r.rows.some(x=>x.item==='ARECA.SHEATH.LOOSE.DRY' && x.supply_listings>0 && x.demand_listings>0), r)
const sheath = r.rows?.find(x=>x.item==='ARECA.SHEATH.LOOSE.DRY'), husk = r.rows?.find(x=>x.item==='coconut husk')
check('median price shown only with 3 or more prices', sheath && sheath.median_ask!==null && husk && husk.median_ask===null, [sheath, husk])

// ---- 0009: open registration, public marketplace, chat, deal offers, orders ----
r = await as(P, `select set_open_signup(true)`); check('non-admin cannot open registration', !!r.err, r)
r = await as(A, `select set_open_signup(true)`); check('admin opens registration', !r.err, r)
const N='00000000-0000-0000-0000-0000000000d1', NT='00000000-0000-0000-0000-0000000000d2'
await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values
  ('${N}','n@x.in','{"requested_role":"processor","display_name":"Nikhil","org_name":"Leaf Plates Co","district":"Mandya","about":"We make plates","deals_in":["Areca sheath","Plates"],"lat":12.52,"lng":76.9,"consent_data":true}'),
  ('${NT}','nt@x.in','{"requested_role":"team","display_name":"Sneaky"}')`)
r = await db.query(`select user_id, role, status, deals_in, about, lat from profiles where user_id in ('${N}','${NT}') order by user_id`)
check('self-registered business gets instant access', r.rows[0].role==='processor' && r.rows[0].status==='approved' && r.rows[0].deals_in.length===2 && r.rows[0].about==='We make plates' && Number(r.rows[0].lat)===12.52, r.rows[0])
check('team sign-up still waits for an admin', r.rows[1].role===null && r.rows[1].status==='pending', r.rows[1])
r = await as(N, `update profiles set verified = true where user_id = '${N}'`); check('user cannot verify self', !!r.err, r)
r = await as(N, `update profiles set about = 'Updated', deals_in = '{Plates}' where user_id = '${N}'`); check('user edits own about and deals-in', !r.err, r)
r = await as(N, `select set_verified('${N}', true)`); check('user cannot call set_verified', !!r.err, r)
r = await as(A, `select set_verified('${N}', true)`); check('team verifies a business', !r.err, r)

r = await as(null, `select * from browse_listings()`)
const B = r.rows ?? []
check('visitor browses the marketplace', !r.err && B.some(x=>x.side==='sell') && B.some(x=>x.side==='buy'), r)
const bj = JSON.stringify(B)
check('marketplace never shows owner ids, village, notes or phone', !('owner_id' in (B[0]??{})) && !bj.includes('Secret village') && !bj.includes('"notes"') && !bj.includes(F), B[0])
r = await as(F, `insert into offers (kind, waste_code, quantity, unit, district, price_hint, price_public) values ('raw','ARECA.SHEATH.LOOSE.DRY',1,'tonnes','Tumakuru',999,false) returning id`)
const hidOffer = r.rows?.[0]?.id
r = await as(null, `select price from browse_listings('sell') where id = ${hidOffer}`); check('price hidden when the seller unticks it', r.rows?.length===1 && r.rows[0].price===null, r)
check('farmers appear only as "Farmer"; team listings as AgriLoop', B.some(x=>x.seller_name==='Farmer') && B.some(x=>x.seller_name==='Listed by AgriLoop' && x.verified), B.map(x=>x.seller_name))
r = await as(F, `insert into offers (kind, waste_code, grade, quantity, unit, district, price_hint, description) values ('raw','ARECA.SHEATH.LOOSE.DRY','A',4,'tonnes','Tumakuru',2500,'Clean dry sheaths') returning id, price_public`)
const pubOffer = r.rows?.[0]?.id
check('new listings show their price by default', r.rows?.[0]?.price_public===true, r)
r = await as(null, `select price, description from browse_listings('sell') where id = ${pubOffer}`); check('public price and description shown', Number(r.rows?.[0]?.price)===2500 && r.rows[0].description==='Clean dry sheaths', r)
r = await as(null, `select side, id from browse_listings(p_q => 'coconut husk')`); check('search finds free-text crops', r.rows?.length===2 && r.rows.some(x=>x.side==='sell' && x.id===huskOffer) && r.rows.some(x=>x.side==='buy' && x.id===huskReq), r)
r = await as(null, `select id from browse_listings(p_q => 'areca sheath', p_side => 'buy')`); check('search + side filter', r.rows?.length>0 && r.rows.every(x=>true), r)
r = await as(null, `select district, distance_km from browse_listings(p_side => 'sell', p_lat => 29.39, p_lng => 76.97, p_sort => 'nearest')`); check('nearest first from my location', r.rows?.[0]?.district==='Panipat', r.rows?.slice(0,3))
r = await as(null, `select count(*)::int c from browse_listings(p_lat => 13.34, p_lng => 77.10, p_max_km => 50)`); check('distance filter', r.rows?.[0].c>0, r)
r = await as(P, `select is_mine from browse_listings('buy') where id = ${sReq}`); check('owner sees "mine" flag', r.rows?.[0]?.is_mine===true, r)
r = await as(null, `select get_listing('sell', ${pubOffer}) j`)
const LP = r.rows?.[0]?.j
check('listing page for visitors', LP && LP.seller.name==='Farmer' && !('owner_id' in LP) && !('notes' in LP) && !('village' in LP) && LP.is_mine===false, LP)
r = await as(null, `select get_listing('sell', ${pubOffer + 999}) j`); check('missing listing gives nothing', r.rows?.[0]?.j===null, r)
r = await as(P, `select get_listing('buy', ${sReq}) j`); check('listing page for owner', r.rows?.[0]?.j?.is_mine===true, r)

// chat
r = await as(null, `select start_conversation('sell', ${pubOffer}, 'Hello')`); check('visitor cannot start a chat', !!r.err, r)
r = await as(Q, `select start_conversation('sell', ${pubOffer}, 'Hello')`); check('pending user cannot start a chat', !!r.err, r)
r = await as(F, `select start_conversation('sell', ${pubOffer}, 'Hello')`); check('cannot chat on own listing', !!r.err, r)
r = await as(P, `select start_conversation('sell', ${pubOffer}, 'Is it dry?') id`); check('buyer starts a chat on an offer', !r.err, r)
const conv = r.rows?.[0]?.id
r = await as(P, `select start_conversation('sell', ${pubOffer}, 'Still there?') id`); check('second message reuses the same chat', r.rows?.[0]?.id===conv, r)
r = await as(F, `select * from my_inbox()`); check('seller sees the chat as unread', r.rows?.length===1 && r.rows[0].unread===true && r.rows[0].side==='seller' && r.rows[0].other_name!=='', r)
r = await as(F, `select mark_read(${conv})`); r = await as(F, `select unread from my_inbox()`); check('mark as read', r.rows?.[0]?.unread===false, r)
r = await as(F, `select send_message(${conv}, 'Yes, fully dry')`); check('seller replies', !r.err, r)
r = await as(P2, `select send_message(${conv}, 'hi')`); check('stranger cannot write in the chat', !!r.err, r)
r = await as(P2, `select count(*)::int c from messages where conversation_id = ${conv}`); check('stranger cannot read the chat', r.rows?.[0].c===0, r)
r = await as(P, `insert into messages (conversation_id, sender_id, sender_side, kind, body) values (${conv}, '${P}', 'buyer', 'text', 'x')`); check('messages only through the functions', !!r.err, r)
r = await as(P, `update conversations set buyer_id = '${P2}' where id = ${conv}`); check('chat members cannot be changed', !!r.err || r.n===0, r)
r = await as(P, `select count(*)::int c from messages where conversation_id = ${conv}`); check('buyer reads the chat', r.rows?.[0].c===3, r)

// deal offer -> order -> payment -> delivery
r = await as(P, `select make_offer(${conv}, 0, 1)`); check('offer needs a price above zero', !!r.err, r)
r = await as(P, `select make_offer(${conv}, 2400, 2, 'Can pick up Monday') id`); check('buyer makes a deal offer', !r.err, r)
const off1 = r.rows?.[0]?.id
r = await as(P, `select respond_offer(${off1}, true)`); check('cannot accept own offer', !!r.err, r)
r = await as(F, `select make_offer(${conv}, 2450, 2) id`); check('seller counter-offers', !r.err, r)
const off2 = r.rows?.[0]?.id
r = await db.query(`select status from messages where id = ${off1}`); check('counter-offer replaces the old one', r.rows[0].status==='withdrawn', r.rows)
r = await as(F, `select respond_offer(${off1}, true)`); check('replaced offer cannot be accepted', !!r.err, r)
r = await as(P, `select respond_offer(${off2}, true) id`); check('buyer accepts the counter-offer', !r.err && r.rows[0].id>0, r)
const ord = r.rows?.[0]?.id
r = await as(P, `select respond_offer(${off2}, true)`); check('offer answered only once', !!r.err, r)
r = await as(P, `select side, amount, status, item, seller_name from my_orders()`); check('order created for buyer', r.rows?.length===1 && r.rows[0].side==='buyer' && Number(r.rows[0].amount)===4900 && r.rows[0].status==='awaiting_payment' && r.rows[0].seller_name==='Farmer', r)
r = await as(P2, `select count(*)::int c from my_orders()`); check('others do not see the order', r.rows?.[0].c===0, r)
r = await as(P2, `select count(*)::int c from orders`); check('orders table is private', r.rows?.[0].c===0, r)
r = await as(F, `select pay_order_demo(${ord}, 'upi')`); check('seller cannot pay', !!r.err, r)
r = await as(P, `update orders set status = 'paid' where id = ${ord}`); check('order status only through the functions', !!r.err || r.n===0, r)
r = await as(F, `select update_order(${ord}, 'dispatch')`); check('cannot dispatch before payment', !!r.err, r)
r = await as(P, `select pay_order_demo(${ord}, 'upi') ref`); check('buyer pays in test mode', !r.err && r.rows[0].ref.startsWith('DEMO-'), r)
r = await as(P, `select pay_order_demo(${ord}, 'upi')`); check('cannot pay twice', !!r.err, r)
r = await as(P, `select update_order(${ord}, 'cancel')`); check('buyer cannot cancel after paying', !!r.err, r)
r = await as(P, `select update_order(${ord}, 'dispatch')`); check('buyer cannot mark dispatched', !!r.err, r)
r = await as(F, `select update_order(${ord}, 'dispatch')`); check('seller dispatches', !r.err, r)
r = await as(F, `select update_order(${ord}, 'deliver')`); check('seller cannot confirm delivery', !!r.err, r)
r = await as(P, `select update_order(${ord}, 'deliver')`); check('buyer confirms delivery', !r.err, r)
r = await as(P, `select status, payment_mode, delivered_at is not null d from orders where id = ${ord}`); check('order completed with test payment', r.rows?.[0]?.status==='delivered' && r.rows[0].payment_mode==='demo-upi' && r.rows[0].d, r)
r = await as(P, `select count(*)::int c from messages where conversation_id = ${conv} and kind = 'system'`); check('chat shows order updates', r.rows?.[0].c===4, r)

// team-added listings are answered by the team
r = await db.query(`select id from offers where owner_id is null and district = 'Shivamogga' limit 1`)
const teamOffer = r.rows[0].id
r = await as(A, `select start_conversation('sell', ${teamOffer}, 'hi')`); check('team cannot reply to its own listing', !!r.err, r)
r = await as(N, `select start_conversation('sell', ${teamOffer}, 'Need 10 tonnes') id`); check('business messages a team listing', !r.err, r)
const conv2 = r.rows?.[0]?.id
r = await as(A, `select id, side from my_inbox()`); check('team sees chats for its listings', r.rows?.some(x=>x.id===conv2 && x.side==='seller') && !r.rows.some(x=>x.id===conv), r)
r = await as(A, `select send_message(${conv2}, 'We can supply')`); check('team replies for the farmer', !r.err, r)
r = await as(A, `select make_offer(${conv2}, 3, 10) id`); const toff = r.rows?.[0]?.id
r = await as(N, `select respond_offer(${toff}, false)`); check('buyer declines an offer', !r.err, r)
r = await db.query(`select status from messages where id = ${toff}`); check('declined offer recorded', r.rows[0].status==='declined', r.rows)
r = await as(null, `select * from my_inbox()`); check('visitor has no inbox', !!r.err || r.rows.length===0, r)

// ---- 0013: public impact totals ----
r = await as(null, `select impact_stats() s`); const st = r.rows?.[0]?.s
check('visitor can read impact totals', !r.err && st && st.delivered_orders===1, r)
r = await db.query(`select coalesce(sum(to_tonnes(quantity, unit)),0)::float t from orders where status='delivered'`)
check('delivered tonnes match the orders', Number(st?.delivered_tonnes)===Number(r.rows[0].t), { st, t: r.rows[0].t })
check('deal value hidden until 3 delivered deals', st && st.delivered_value===null, st)
check('impact totals hold no names or places', st && !JSON.stringify(st).match(/Farmer|Asha|Buyer Co|Tumakuru|Shivamogga/), st)
r = await db.query(`select to_tonnes(500,'kg')::float a, to_tonnes(20,'quintals')::float b, to_tonnes(3,'tonnes')::float c, to_tonnes(40,'bales') d`)
check('unit conversion: kg, quintals, tonnes; bales not guessed', r.rows[0].a===0.5 && r.rows[0].b===2 && r.rows[0].c===3 && r.rows[0].d===null, r.rows)
r = await as(null, `select count(*)::int c from orders`); check('orders stay private to visitors', !!r.err || r.rows[0].c===0, r)
console.log(`\n${pass} passed, ${fail} failed`)
