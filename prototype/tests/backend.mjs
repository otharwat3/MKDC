import { PGlite } from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
await db.exec(`
create role anon; create role authenticated;
create schema auth; create schema storage;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text);
alter table storage.objects enable row level security;
create function storage.foldername(text) returns text[] language sql immutable as $$select string_to_array($1,'/')$$;
grant usage on schema public,storage to authenticated,anon;
grant select,insert,delete on storage.objects to authenticated;
`)
await db.exec(fs.readFileSync('supabase/migrations/001_clinic.sql','utf8'))
// A rerun should be safe after a successful setup.
await db.exec(fs.readFileSync('supabase/migrations/001_clinic.sql','utf8'))
const owner='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222'
await db.query('insert into auth.users values($1),($2)',[owner,other])
const asUser=async id=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);await db.exec('set role authenticated')}
const save=async(state,revision)=>Number((await db.query('select public.clinic_save($1::jsonb,$2::bigint) revision',[JSON.stringify(state),revision])).rows[0].revision)
const load=async()=> (await db.query('select public.clinic_load() data')).rows[0].data
const fail=async(fn,match)=>{await assert.rejects(fn,match)}
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
const state={patients:[{id:1,name:'Test patient',age:30,phone:'01000000000',email:'',initials:'TP',color:'bg-blue-100',note:'',upload:''}],treatmentRecords:[{id:101,patientId:1,type:'Checkup',category:'Checkup & prevention',status:'Planned',cost:1000,priceKnown:true,expectedSessions:1,date:today,description:''}],extraTreatments:[],appointments:[{id:201,patientId:1,treatmentId:101,date:today,time:'10:00 AM',duration:'',status:'',reason:'Follow-up',note:'Session note',services:[{treatmentId:101,type:'Checkup',category:'Checkup & prevention',cost:1000,priceKnown:true,delivered:true}]}],rawPlans:[{id:301,treatmentId:101,mode:'cash',pricePending:false,installments:[{id:'one',due:'',amount:1000,paid:1000}]}],receipts:[],expenses:[],notes:{1:['Private note']},uploads:{}}
await asUser(owner)
assert.equal((await load()).state.patients.length,0)
assert.equal(await save(state,0),1)
let loaded=await load();assert.equal(loaded.revision,1);assert.equal(loaded.state.patients[0].name,'Test patient');assert.equal(loaded.state.rawPlans[0].installments[0].paid,0,'Client paid value must not create money');assert.equal(loaded.state.notes[1][0],'Private note')
await fail(()=>save(state,0),/CLINIC_CONFLICT/)
await fail(()=>db.exec("insert into public.clinic_patients(owner_id,id,data) values(auth.uid(),9,'{}')"),/permission denied/)
await asUser(other)
assert.equal((await load()).state.patients.length,0,'Other accounts cannot read records')
assert.equal((await db.query('select * from public.clinic_patients')).rows.length,0)
await asUser(owner)
const paid=structuredClone(state);paid.receipts=[{id:'receipt',treatmentId:101,installmentId:'one',appointmentId:201,date:today,amount:400,method:'Cash'}]
assert.equal(await save(paid,1),2)
const invalid=structuredClone(paid);invalid.receipts[0].amount=1001
await fail(()=>save(invalid,2),/cannot be less|exceed/)
assert.equal((await load()).revision,2,'Failed transaction must not change revision')
const badLink=structuredClone(paid);badLink.patients.push({...state.patients[0],id:2,name:'Other patient'});badLink.treatmentRecords[0].patientId=2
await fail(()=>save(badLink,2),/same patient/)
const mismatch=structuredClone(paid);mismatch.rawPlans[0].installments[0].amount=1100
await fail(()=>save(mismatch,2),/match the treatment/)
const installments=structuredClone(paid);installments.rawPlans[0].mode='dated';installments.rawPlans[0].installments=[{id:'one',due:today,amount:500,paid:0},{id:'two',due:today,amount:500,paid:0}]
assert.equal(await save(installments,2),3)
const removeVisit=structuredClone(installments);removeVisit.appointments=[];delete removeVisit.receipts[0].appointmentId
assert.equal(await save(removeVisit,3),4)
assert.equal((await load()).state.receipts[0].amount,400,'Deleting visit preserves cash receipt')
const path=`${owner}/1/test.pdf`
await db.query("insert into public.clinic_files(owner_id,patient_id,path,name,content_type,size) values($1,1,$2,'test.pdf','application/pdf',100)",[owner,path])
await db.query("insert into storage.objects(bucket_id,name) values('clinic-files',$1)",[path])
assert.equal((await db.query('select * from storage.objects')).rows.length,1)
await asUser(other)
assert.equal((await db.query('select * from public.clinic_files')).rows.length,0)
assert.equal((await db.query('select * from storage.objects')).rows.length,0)
await fail(()=>db.query("insert into public.clinic_files(owner_id,patient_id,path,name,content_type,size) values($1,1,$2,'stolen.pdf','application/pdf',100)",[owner,`${owner}/1/stolen.pdf`]),/row-level security/)
await asUser(owner)
await db.exec('delete from storage.objects;delete from public.clinic_files')
const empty={patients:[],treatmentRecords:[],extraTreatments:[],appointments:[],rawPlans:[],receipts:[],expenses:[],notes:{},uploads:{}}
assert.equal(await save(empty,4),5)
assert.equal((await load()).state.patients.length,0)
const auto=structuredClone(state);auto.rawPlans=[];
assert.equal(await save(auto,5),6);
const generated=await load();assert.equal(generated.state.rawPlans.length,1);assert.equal(generated.state.rawPlans[0].mode,'cash');assert.equal(generated.state.rawPlans[0].installments[0].amount,1000);
const pending=structuredClone(generated.state);pending.treatmentRecords[0].cost=0;pending.treatmentRecords[0].priceKnown=false;pending.rawPlans[0].pricePending=true;pending.rawPlans[0].installments[0].amount=0;
assert.equal(await save(pending,6),7);assert.equal((await load()).state.rawPlans[0].pricePending,true);
await db.exec('reset role;set role anon')
await fail(()=>load(),/permission denied/)
await db.close()
console.log('Backend checks passed: migration rerun, persistence, RLS isolation, private files, no direct writes, transactional rollback, revision conflicts, cross-patient links, cash and installment totals, and deletion.')
