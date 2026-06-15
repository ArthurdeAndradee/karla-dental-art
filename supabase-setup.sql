-- Supabase setup for the hidden patient form.
-- Run this file in Supabase SQL Editor after creating the project.

create extension if not exists "pgcrypto";

create table if not exists public.patient_forms (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),

  nome text not null,
  telefone text not null,
  email text not null,
  profissao text not null,
  idade text not null,
  nascimento text not null,
  sexo text not null,

  endereco text not null,
  bairro text not null,
  cep text not null,
  cidade text not null,
  estado text not null,

  motivo text not null,
  indicado_por text,
  historia text not null,
  condicoes text[] not null default '{}',
  dores jsonb not null default '{}'::jsonb,

  consentimento_lgpd boolean not null default false,
  consentimento_lgpd_em timestamptz,
  pdf_path text
);

alter table public.patient_forms enable row level security;

drop policy if exists "Allow anonymous patient form inserts" on public.patient_forms;
create policy "Allow anonymous patient form inserts"
on public.patient_forms
for insert
to anon, authenticated
with check (consentimento_lgpd = true);

drop policy if exists "Allow authenticated admin patient form reads" on public.patient_forms;
create policy "Allow authenticated admin patient form reads"
on public.patient_forms
for select
to authenticated
using (true);

drop policy if exists "Allow authenticated admin patient form deletes" on public.patient_forms;
create policy "Allow authenticated admin patient form deletes"
on public.patient_forms
for delete
to authenticated
using (true);

insert into storage.buckets (id, name, public)
values ('patient-form-pdfs', 'patient-form-pdfs', false)
on conflict (id) do nothing;

drop policy if exists "Allow anonymous patient PDF uploads" on storage.objects;
create policy "Allow anonymous patient PDF uploads"
on storage.objects
for insert
to anon, authenticated
with check (bucket_id = 'patient-form-pdfs');

drop policy if exists "Allow authenticated admin patient PDF reads" on storage.objects;
create policy "Allow authenticated admin patient PDF reads"
on storage.objects
for select
to authenticated
using (bucket_id = 'patient-form-pdfs');

drop policy if exists "Allow authenticated admin patient PDF deletes" on storage.objects;
create policy "Allow authenticated admin patient PDF deletes"
on storage.objects
for delete
to authenticated
using (bucket_id = 'patient-form-pdfs');

-- Admin access:
-- 1. Create the clinic owner user in Supabase Auth.
-- 2. Disable public signups in Auth settings if only the clinic owner should enter.
-- 3. The owner can log into the site at /admin/fichas to search forms and open PDFs.
