-- AgriLoop demo: SAMPLE listings so the matching and Market page have something to show.
-- Run in the Supabase SQL editor AFTER migration 0008. Every row is marked "SAMPLE" in its notes.
-- Prices are research-level examples (₹ per sheath, ₹ per tonne), not real deals.
-- To remove them later, run the two DELETE lines at the bottom.

-- The SQL editor is not a team login, so pause the per-user guards while adding team rows.
alter table offers disable trigger offers_guard;
alter table requests disable trigger requests_guard;

insert into offers (kind, waste_code, item_name, product, grade, quantity, unit, district, taluk, ready_from, price_hint, notes) values
  ('raw','ARECA.SHEATH.LOOSE.DRY',null,null,'A',20000,'pieces','Tumakuru','Gubbi',current_date + 3,1.5,'SAMPLE listing for the demo'),
  ('raw','ARECA.SHEATH.LOOSE.DRY',null,null,'A',15000,'pieces','Tumakuru','Tiptur',current_date + 7,1.8,'SAMPLE listing for the demo'),
  ('raw','ARECA.SHEATH.LOOSE.DRY',null,null,'B',30000,'pieces','Shivamogga','Bhadravati',current_date + 5,1.2,'SAMPLE listing for the demo'),
  ('raw','ARECA.SHEATH.LOOSE.DRY',null,null,'A',25000,'pieces','Dakshina Kannada','Puttur',current_date + 10,1.6,'SAMPLE listing for the demo'),
  ('raw','ARECA.SHEATH.BUNDLED.DRY',null,null,'A',10000,'pieces','Chikkamagaluru',null,current_date + 4,2.0,'SAMPLE listing for the demo'),
  ('raw','COCONUT.HUSK.LOOSE.DRY',null,null,null,8,'tonnes','Tumakuru','Tiptur',current_date + 2,null,'SAMPLE listing for the demo'),
  ('raw','COCONUT.HUSK.LOOSE.DRY',null,null,null,5,'tonnes','Hassan','Arsikere',current_date + 6,null,'SAMPLE listing for the demo'),
  ('raw','SUGARCANE.TRASH.LOOSE.DRY',null,null,null,12,'tonnes','Mandya','Maddur',current_date + 8,null,'SAMPLE listing for the demo'),
  ('raw',null,'Maize cobs',null,null,6,'tonnes','Davanagere',null,current_date + 5,null,'SAMPLE listing for the demo'),
  ('raw','PADDY.STRAW.BALED.DRY',null,null,null,120,'tonnes','Panipat','Israna',current_date + 2,1700,'SAMPLE listing for the demo'),
  ('raw','PADDY.STRAW.BALED.DRY',null,null,null,200,'tonnes','Karnal','Gharaunda',current_date + 4,1750,'SAMPLE listing for the demo'),
  ('raw','PADDY.STRAW.BALED.DRY',null,null,null,150,'tonnes','Kurukshetra','Pehowa',current_date + 6,1650,'SAMPLE listing for the demo'),
  ('raw','PADDY.STRAW.BALED.DRY',null,null,null,300,'tonnes','Sangrur',null,current_date + 9,1600,'SAMPLE listing for the demo'),
  ('product',null,null,'Areca leaf plates 10 inch',null,50000,'pieces','Tumakuru','Gubbi',current_date + 3,null,'SAMPLE listing for the demo'),
  ('product',null,null,'Areca leaf plates 10 inch',null,30000,'pieces','Shivamogga',null,current_date + 6,null,'SAMPLE listing for the demo'),
  ('product',null,null,'Areca leaf bowls 6 inch',null,20000,'pieces','Dakshina Kannada',null,current_date + 5,null,'SAMPLE listing for the demo');

insert into requests (kind, waste_code, item_name, product, grade, quantity, unit, frequency, district, taluk, needed_by, price_max, notes) values
  ('raw','ARECA.SHEATH.LOOSE.DRY',null,null,'A',40000,'pieces','monthly','Bengaluru Rural',null,current_date + 14,2.0,'SAMPLE listing for the demo'),
  ('raw','ARECA.SHEATH.LOOSE.DRY',null,null,'A',20000,'pieces','weekly','Tumakuru','Kunigal',current_date + 10,1.7,'SAMPLE listing for the demo'),
  ('raw','COCONUT.HUSK.LOOSE.DRY',null,null,null,10,'tonnes','monthly','Tumakuru','Tiptur',current_date + 20,null,'SAMPLE listing for the demo'),
  ('raw',null,'maize cobs',null,null,4,'tonnes','once','Chitradurga',null,current_date + 15,null,'SAMPLE listing for the demo'),
  ('raw','PADDY.STRAW.BALED.DRY',null,null,null,500,'tonnes','monthly','Panipat',null,current_date + 30,1800,'SAMPLE listing for the demo'),
  ('raw','PADDY.STRAW.BALED.DRY',null,null,null,100,'tonnes','once','Ludhiana',null,current_date + 20,1750,'SAMPLE listing for the demo'),
  ('product',null,null,'Areca leaf plates',null,10000,'pieces','monthly','Bengaluru Urban',null,current_date + 12,null,'SAMPLE listing for the demo'),
  ('product',null,null,'Areca leaf bowls',null,5000,'pieces','once','Mysuru',null,current_date + 18,null,'SAMPLE listing for the demo');

alter table offers enable trigger offers_guard;
alter table requests enable trigger requests_guard;

-- To remove the samples (only works while no match uses them):
-- delete from match_interest where offer_id in (select id from offers where notes like 'SAMPLE%') or request_id in (select id from requests where notes like 'SAMPLE%');
-- delete from offers where notes like 'SAMPLE%';  delete from requests where notes like 'SAMPLE%';
