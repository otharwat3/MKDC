-- MK Dental Clinic: single doctor account, private records and uploads.
-- Paste this whole file into Supabase SQL Editor and Run once.
begin;
create table if not exists public.clinic_workspaces (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 0 check(revision>=0),
  updated_at timestamptz not null default now()
);
create table if not exists public.clinic_patients (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id bigint not null,
  data jsonb not null check(jsonb_typeof(data)='object'),
  primary key(owner_id,id),
  check (data->>'id'=id::text),
  patient_name text generated always as (data->>'name') stored not null,
  check (length(trim(data->>'name')) between 1 and 200),
  check ((data->>'age')::integer between 0 and 130)
);
create table if not exists public.clinic_treatments (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id bigint not null,
  data jsonb not null check(jsonb_typeof(data)='object'),
  primary key(owner_id,id),
  check (data->>'id'=id::text),
  patient_id bigint generated always as ((data->>'patientId')::bigint) stored not null,
  cost numeric(14,2) generated always as ((data->>'cost')::numeric) stored not null,
  check (cost>=0),
  check (length(trim(data->>'type')) between 1 and 200),
  check (data->>'status' in ('Planned','In progress','Completed','Cancelled')),
  check (coalesce((data->>'expectedSessions')::integer,1)>0),
  foreign key(owner_id,patient_id) references public.clinic_patients(owner_id,id) deferrable initially deferred
);
create table if not exists public.clinic_appointments (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id bigint not null,
  data jsonb not null check(jsonb_typeof(data)='object'),
  primary key(owner_id,id),
  check (data->>'id'=id::text),
  patient_id bigint generated always as ((data->>'patientId')::bigint) stored not null,
  treatment_id bigint generated always as ((data->>'treatmentId')::bigint) stored not null,
  check (jsonb_typeof(data->'services')='array' and jsonb_array_length(data->'services')>0),
  foreign key(owner_id,patient_id) references public.clinic_patients(owner_id,id) deferrable initially deferred,
  foreign key(owner_id,treatment_id) references public.clinic_treatments(owner_id,id) deferrable initially deferred
);
create table if not exists public.clinic_payment_plans (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id bigint not null,
  data jsonb not null check(jsonb_typeof(data)='object'),
  primary key(owner_id,id),
  check (data->>'id'=id::text),
  treatment_id bigint generated always as ((data->>'treatmentId')::bigint) stored not null,
  check (coalesce(data->>'mode','dated') in ('cash','dated','per-session','flexible')),
  check (jsonb_typeof(data->'installments')='array' and jsonb_array_length(data->'installments')>0),
  unique(owner_id,treatment_id) deferrable initially deferred,
  foreign key(owner_id,treatment_id) references public.clinic_treatments(owner_id,id) deferrable initially deferred
);
create table if not exists public.clinic_receipts (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null check(jsonb_typeof(data)='object'),
  primary key(owner_id,id),
  check (data->>'id'=id::text),
  treatment_id bigint generated always as ((data->>'treatmentId')::bigint) stored not null,
  appointment_id bigint generated always as (nullif(data->>'appointmentId','')::bigint) stored,
  installment_id text generated always as (nullif(data->>'installmentId','')) stored,
  amount numeric(14,2) generated always as ((data->>'amount')::numeric) stored not null,
  check(amount>0),
  check(length(trim(data->>'method')) between 1 and 100),
  foreign key(owner_id,treatment_id) references public.clinic_treatments(owner_id,id) deferrable initially deferred,
  foreign key(owner_id,appointment_id) references public.clinic_appointments(owner_id,id) deferrable initially deferred
);
create table if not exists public.clinic_expenses (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null check(jsonb_typeof(data)='object'),
  primary key(owner_id,id),
  check (data->>'id'=id::text),
  amount numeric(14,2) generated always as ((data->>'amount')::numeric) stored not null,
  check(amount>0),
  check(length(trim(data->>'category')) between 1 and 100)
);
create table if not exists public.clinic_installments (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  plan_id bigint not null,
  treatment_id bigint not null,
  due date,
  amount numeric(14,2) not null check(amount>=0),
  primary key(owner_id,id),
  foreign key(owner_id,plan_id) references public.clinic_payment_plans(owner_id,id) deferrable initially deferred,
  foreign key(owner_id,treatment_id) references public.clinic_treatments(owner_id,id) deferrable initially deferred
);
create table if not exists public.clinic_appointment_services (
  owner_id uuid not null references auth.users(id) on delete cascade,
  appointment_id bigint not null,
  treatment_id bigint not null,
  delivered boolean not null default false,
  primary key(owner_id,appointment_id,treatment_id),
  foreign key(owner_id,appointment_id) references public.clinic_appointments(owner_id,id) deferrable initially deferred,
  foreign key(owner_id,treatment_id) references public.clinic_treatments(owner_id,id) deferrable initially deferred
);
create table if not exists public.clinic_notes (
  owner_id uuid not null references auth.users(id) on delete cascade,
  patient_id bigint not null,
  position integer not null check(position>=0),
  body text not null,
  primary key(owner_id,patient_id,position),
  foreign key(owner_id,patient_id) references public.clinic_patients(owner_id,id) deferrable initially deferred
);
create table if not exists public.clinic_files (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id uuid not null default gen_random_uuid(),
  patient_id bigint not null,
  path text not null,
  name text not null check(length(trim(name)) between 1 and 255),
  content_type text not null,
  size bigint not null check(size>0 and size<=10485760),
  description text not null default '',
  created_at timestamptz not null default now(),
  primary key(owner_id,id),
  unique(path),
  check(split_part(path,'/',1)=owner_id::text and split_part(path,'/',2)=patient_id::text),
  foreign key(owner_id,patient_id) references public.clinic_patients(owner_id,id)
);
alter table public.clinic_workspaces enable row level security;
revoke all on public.clinic_workspaces from anon, authenticated;
grant select on public.clinic_workspaces to authenticated;
drop policy if exists owner_read on public.clinic_workspaces;
create policy owner_read on public.clinic_workspaces for select to authenticated using(owner_id=(select auth.uid()));
alter table public.clinic_patients enable row level security;
revoke all on public.clinic_patients from anon, authenticated;
grant select on public.clinic_patients to authenticated;
drop policy if exists owner_read on public.clinic_patients;
create policy owner_read on public.clinic_patients for select to authenticated using(owner_id=(select auth.uid()));
alter table public.clinic_treatments enable row level security;
revoke all on public.clinic_treatments from anon, authenticated;
grant select on public.clinic_treatments to authenticated;
drop policy if exists owner_read on public.clinic_treatments;
create policy owner_read on public.clinic_treatments for select to authenticated using(owner_id=(select auth.uid()));
alter table public.clinic_appointments enable row level security;
revoke all on public.clinic_appointments from anon, authenticated;
grant select on public.clinic_appointments to authenticated;
drop policy if exists owner_read on public.clinic_appointments;
create policy owner_read on public.clinic_appointments for select to authenticated using(owner_id=(select auth.uid()));
alter table public.clinic_payment_plans enable row level security;
revoke all on public.clinic_payment_plans from anon, authenticated;
grant select on public.clinic_payment_plans to authenticated;
drop policy if exists owner_read on public.clinic_payment_plans;
create policy owner_read on public.clinic_payment_plans for select to authenticated using(owner_id=(select auth.uid()));
alter table public.clinic_receipts enable row level security;
revoke all on public.clinic_receipts from anon, authenticated;
grant select on public.clinic_receipts to authenticated;
drop policy if exists owner_read on public.clinic_receipts;
create policy owner_read on public.clinic_receipts for select to authenticated using(owner_id=(select auth.uid()));
alter table public.clinic_expenses enable row level security;
revoke all on public.clinic_expenses from anon, authenticated;
grant select on public.clinic_expenses to authenticated;
drop policy if exists owner_read on public.clinic_expenses;
create policy owner_read on public.clinic_expenses for select to authenticated using(owner_id=(select auth.uid()));
alter table public.clinic_installments enable row level security;
revoke all on public.clinic_installments from anon, authenticated;
grant select on public.clinic_installments to authenticated;
drop policy if exists owner_read on public.clinic_installments;
create policy owner_read on public.clinic_installments for select to authenticated using(owner_id=(select auth.uid()));
alter table public.clinic_appointment_services enable row level security;
revoke all on public.clinic_appointment_services from anon, authenticated;
grant select on public.clinic_appointment_services to authenticated;
drop policy if exists owner_read on public.clinic_appointment_services;
create policy owner_read on public.clinic_appointment_services for select to authenticated using(owner_id=(select auth.uid()));
alter table public.clinic_notes enable row level security;
revoke all on public.clinic_notes from anon, authenticated;
grant select on public.clinic_notes to authenticated;
drop policy if exists owner_read on public.clinic_notes;
create policy owner_read on public.clinic_notes for select to authenticated using(owner_id=(select auth.uid()));
alter table public.clinic_files enable row level security;
revoke all on public.clinic_files from anon, authenticated;
grant select on public.clinic_files to authenticated;
drop policy if exists owner_read on public.clinic_files;
create policy owner_read on public.clinic_files for select to authenticated using(owner_id=(select auth.uid()));
grant insert,update,delete on public.clinic_files to authenticated;
drop policy if exists owner_write on public.clinic_files;
create policy owner_write on public.clinic_files for all to authenticated using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));

-- Read only the current account's records. No seed/demo data is uploaded.
create or replace function public.clinic_load() returns jsonb
language plpgsql security invoker set search_path='' as $$
declare uid uuid:=auth.uid(); result jsonb;
begin
 if uid is null then raise exception 'Sign in to access clinic records.'; end if;
 select jsonb_build_object(
  'revision',coalesce((select revision from public.clinic_workspaces where owner_id=uid),0),
  'state',jsonb_build_object(
  'patients',coalesce((select jsonb_agg(data order by id) from public.clinic_patients where owner_id=uid),'[]'::jsonb),
  'treatmentRecords',coalesce((select jsonb_agg(data order by id) from public.clinic_treatments where owner_id=uid),'[]'::jsonb),
  'appointments',coalesce((select jsonb_agg(data order by id) from public.clinic_appointments where owner_id=uid),'[]'::jsonb),
  'rawPlans',coalesce((select jsonb_agg(data order by id) from public.clinic_payment_plans where owner_id=uid),'[]'::jsonb),
  'receipts',coalesce((select jsonb_agg(data order by id) from public.clinic_receipts where owner_id=uid),'[]'::jsonb),
  'expenses',coalesce((select jsonb_agg(data order by id) from public.clinic_expenses where owner_id=uid),'[]'::jsonb),
  'extraTreatments','[]'::jsonb,'uploads','{}'::jsonb,
  'notes',coalesce((select jsonb_object_agg(patient_id,items) from (select patient_id,jsonb_agg(body order by position) items from public.clinic_notes where owner_id=uid group by patient_id) n),'{}'::jsonb)
 )) into result;
 return result;
end; $$;

-- One transaction per save, with a revision lock to reject stale tabs/devices.
-- Table writes are restricted to this function. Owner comes only from auth.uid().
create or replace function public.clinic_save(snapshot jsonb, expected_revision bigint) returns bigint
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); current_revision bigint; k text; new_treatment record; cash_id bigint; cash_installment text; cash_data jsonb; today date:=(now() at time zone 'Africa/Cairo')::date;
begin
 if uid is null then raise exception 'Sign in to save clinic records.'; end if;
 if jsonb_typeof(snapshot) is distinct from 'object' then raise exception 'Invalid clinic data.'; end if;
 foreach k in array array['patients','treatmentRecords','extraTreatments','appointments','rawPlans','receipts','expenses'] loop
  if jsonb_typeof(snapshot->k) is distinct from 'array' then raise exception 'Missing collection: %',k; end if;
 end loop;
 if jsonb_typeof(snapshot->'notes') is distinct from 'object' then raise exception 'Invalid notes.'; end if;
 insert into public.clinic_workspaces(owner_id) values(uid) on conflict do nothing;
 select revision into current_revision from public.clinic_workspaces where owner_id=uid for update;
 if current_revision is distinct from expected_revision then raise exception 'CLINIC_CONFLICT'; end if;
 set constraints all deferred;
 insert into public.clinic_patients(owner_id,id,data)
 select uid,(x->>'id')::bigint,x from jsonb_array_elements(snapshot->'patients') x
 on conflict(owner_id,id) do update set data=excluded.data;
 insert into public.clinic_treatments(owner_id,id,data)
 select uid,(x->>'id')::bigint,x from jsonb_array_elements((snapshot->'treatmentRecords') || (snapshot->'extraTreatments')) x
 on conflict(owner_id,id) do update set data=excluded.data;
 insert into public.clinic_appointments(owner_id,id,data)
 select uid,(x->>'id')::bigint,x from jsonb_array_elements(snapshot->'appointments') x
 on conflict(owner_id,id) do update set data=excluded.data;
 insert into public.clinic_payment_plans(owner_id,id,data)
 select uid,(x->>'id')::bigint,jsonb_set(x,'{installments}',(select jsonb_agg(i || '{"paid":0}'::jsonb) from jsonb_array_elements(x->'installments') i)) from jsonb_array_elements(snapshot->'rawPlans') x
 on conflict(owner_id,id) do update set data=excluded.data;
 insert into public.clinic_receipts(owner_id,id,data)
 select uid,(x->>'id')::text,x from jsonb_array_elements(snapshot->'receipts') x
 on conflict(owner_id,id) do update set data=excluded.data;
 insert into public.clinic_expenses(owner_id,id,data)
 select uid,(x->>'id')::text,x from jsonb_array_elements(snapshot->'expenses') x
 on conflict(owner_id,id) do update set data=excluded.data;
 delete from public.clinic_appointment_services where owner_id=uid;
 insert into public.clinic_appointment_services(owner_id,appointment_id,treatment_id,delivered)
 select uid,(a->>'id')::bigint,(s->>'treatmentId')::bigint,coalesce((s->>'delivered')::boolean,false)
 from jsonb_array_elements(snapshot->'appointments') a cross join lateral jsonb_array_elements(a->'services') s;
 delete from public.clinic_installments where owner_id=uid;
 insert into public.clinic_installments(owner_id,id,plan_id,treatment_id,due,amount)
 select uid,i->>'id',(p->>'id')::bigint,(p->>'treatmentId')::bigint,nullif(i->>'due','')::date,(i->>'amount')::numeric
 from jsonb_array_elements(snapshot->'rawPlans') p cross join lateral jsonb_array_elements(p->'installments') i;
 delete from public.clinic_notes where owner_id=uid;
 insert into public.clinic_notes(owner_id,patient_id,position,body)
 select uid,n.key::bigint,(v.ordinality-1)::integer,v.value #>> '{}'
 from jsonb_each(snapshot->'notes') n cross join lateral jsonb_array_elements(n.value) with ordinality v;
 delete from public.clinic_expenses where owner_id=uid and id::text not in(select x->>'id' from jsonb_array_elements(snapshot->'expenses') x);
 delete from public.clinic_receipts where owner_id=uid and id::text not in(select x->>'id' from jsonb_array_elements(snapshot->'receipts') x);
 delete from public.clinic_payment_plans where owner_id=uid and id::text not in(select x->>'id' from jsonb_array_elements(snapshot->'rawPlans') x);
 delete from public.clinic_appointments where owner_id=uid and id::text not in(select x->>'id' from jsonb_array_elements(snapshot->'appointments') x);
 delete from public.clinic_treatments where owner_id=uid and id::text not in(select x->>'id' from jsonb_array_elements((snapshot->'treatmentRecords') || (snapshot->'extraTreatments')) x);
 delete from public.clinic_patients where owner_id=uid and id::text not in(select x->>'id' from jsonb_array_elements(snapshot->'patients') x);
 -- A missing arrangement becomes cash automatically, including new API-created treatments.
 for new_treatment in select tx.id,tx.cost,tx.data from public.clinic_treatments tx where tx.owner_id=uid and not exists(select 1 from public.clinic_payment_plans p where p.owner_id=uid and p.treatment_id=tx.id) loop
  select coalesce(max(id),303)+1 into cash_id from public.clinic_payment_plans where owner_id=uid;
  cash_installment:=gen_random_uuid()::text;
  cash_data:=jsonb_build_object('id',cash_id,'treatmentId',new_treatment.id,'mode','cash','pricePending',coalesce((new_treatment.data->>'priceKnown')::boolean,true)=false,'installments',jsonb_build_array(jsonb_build_object('id',cash_installment,'due','','amount',new_treatment.cost,'paid',0)));
  insert into public.clinic_payment_plans(owner_id,id,data) values(uid,cash_id,cash_data);
  insert into public.clinic_installments(owner_id,id,plan_id,treatment_id,amount) values(uid,cash_installment,cash_id,new_treatment.id,new_treatment.cost);
  update public.clinic_receipts set data=jsonb_set(data,'{installmentId}',to_jsonb(cash_installment)) where owner_id=uid and treatment_id=new_treatment.id;
 end loop;
 -- Relationships must stay inside the same patient and treatment.
 if exists(select 1 from public.clinic_appointment_services s join public.clinic_appointments a on a.owner_id=s.owner_id and a.id=s.appointment_id join public.clinic_treatments t on t.owner_id=s.owner_id and t.id=s.treatment_id where s.owner_id=uid and a.patient_id<>t.patient_id)
 then raise exception 'Appointment treatments must belong to the same patient.'; end if;
 if exists(select 1 from public.clinic_appointments a where a.owner_id=uid and not exists(select 1 from public.clinic_appointment_services s where s.owner_id=uid and s.appointment_id=a.id and s.treatment_id=a.treatment_id))
 then raise exception 'Appointment must include its primary treatment.'; end if;
 if exists(select 1 from public.clinic_receipts r where r.owner_id=uid and r.installment_id is not null and not exists(select 1 from public.clinic_installments i where i.owner_id=uid and i.id=r.installment_id and i.treatment_id=r.treatment_id))
 then raise exception 'Receipt installment must belong to the same treatment.'; end if;
 if exists(select 1 from public.clinic_receipts r where r.owner_id=uid and r.appointment_id is not null and not exists(select 1 from public.clinic_appointment_services s where s.owner_id=uid and s.appointment_id=r.appointment_id and s.treatment_id=r.treatment_id))
 then raise exception 'Receipt appointment must include the same treatment.'; end if;
 if exists(select 1 from public.clinic_receipts r where r.owner_id=uid and ((r.data->>'date')::date>today or r.data->>'date' is null)) or exists(select 1 from public.clinic_expenses e where e.owner_id=uid and ((e.data->>'date')::date>today or e.data->>'date' is null))
 then raise exception 'Collections and expenses need a date on or before today.'; end if;
 if exists(select 1 from public.clinic_appointments a where a.owner_id=uid and (nullif(a.data->>'date','')::date is null or nullif(a.data->>'time','') is null))
 then raise exception 'Appointments require a date and time.'; end if;
 if exists(select 1 from public.clinic_treatments t join public.clinic_receipts r on r.owner_id=t.owner_id and r.treatment_id=t.id where t.owner_id=uid group by t.id,t.cost,t.data having round(sum(r.amount),2)>t.cost or (t.data->>'priceKnown')::boolean=false)
 then raise exception 'Treatment price cannot be less than received payments or pending after payment.'; end if;
 if exists(select 1 from public.clinic_installments i join public.clinic_receipts r on r.owner_id=i.owner_id and r.installment_id=i.id where i.owner_id=uid group by i.id,i.amount having round(sum(r.amount),2)>i.amount)
 then raise exception 'Received payments exceed an installment amount.'; end if;
 if exists(select 1 from public.clinic_payment_plans p join public.clinic_treatments t on t.owner_id=p.owner_id and t.id=p.treatment_id join public.clinic_installments i on i.owner_id=p.owner_id and i.plan_id=p.id where p.owner_id=uid group by p.id,p.data,t.cost,t.data having round(sum(i.amount),2)<>t.cost or (p.data->>'mode'='cash' and count(*)<>1) or coalesce((p.data->>'pricePending')::boolean,false) <> (coalesce((t.data->>'priceKnown')::boolean,true)=false))
 then raise exception 'Payment plan must match the treatment total; cash uses one payment.'; end if;
 if exists(select 1 from public.clinic_payment_plans p join public.clinic_installments i on i.owner_id=p.owner_id and i.plan_id=p.id where p.owner_id=uid and coalesce(p.data->>'mode','dated')='dated' and i.due is null)
 then raise exception 'Dated installments need due dates.'; end if;
 -- Default cash arrangement is mandatory for every treatment.
 if exists(select 1 from public.clinic_treatments t where t.owner_id=uid and not exists(select 1 from public.clinic_payment_plans p where p.owner_id=uid and p.treatment_id=t.id))
 then raise exception 'Every treatment needs a payment arrangement; default is cash.'; end if;
 update public.clinic_workspaces set revision=current_revision+1,updated_at=now() where owner_id=uid;
 return current_revision+1;
end; $$;
revoke all on function public.clinic_load() from public,anon;
revoke all on function public.clinic_save(jsonb,bigint) from public,anon;
grant execute on function public.clinic_load() to authenticated;
grant execute on function public.clinic_save(jsonb,bigint) to authenticated;

-- Files stay private. Prefix is account UUID/patient ID/random filename.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('clinic-files','clinic-files',false,10485760,array['application/pdf','image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
drop policy if exists clinic_file_read on storage.objects;
create policy clinic_file_read on storage.objects for select to authenticated using(
 bucket_id='clinic-files' and (storage.foldername(name))[1]=(select auth.uid())::text
 and exists(select 1 from public.clinic_files f where f.owner_id=(select auth.uid()) and f.path=storage.objects.name)
);
drop policy if exists clinic_file_insert on storage.objects;
create policy clinic_file_insert on storage.objects for insert to authenticated with check(
 bucket_id='clinic-files' and (storage.foldername(name))[1]=(select auth.uid())::text
 and exists(select 1 from public.clinic_files f where f.owner_id=(select auth.uid()) and f.path=storage.objects.name)
);
drop policy if exists clinic_file_delete on storage.objects;
create policy clinic_file_delete on storage.objects for delete to authenticated using(
 bucket_id='clinic-files' and (storage.foldername(name))[1]=(select auth.uid())::text
);
commit;
