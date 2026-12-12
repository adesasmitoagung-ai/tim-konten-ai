-- Karyawan AI yang direkrut tiap tenant. Definisi karyawan ada di kode (src/lib/workforce/catalog.ts) dan
-- berlaku untuk semua tenant; tabel ini hanya mencatat siapa yang aktif di tenant mana.
--   - Ditulis HANYA oleh platform (migrasi, konsol owner, atau Billing nanti). Anggota tenant hanya membaca,
--     supaya tenant tidak bisa mengaktifkan karyawan yang belum dibayar.
--   - agent_runtime membaca baris tenant yang sedang di-scope; worker menolak job milik karyawan yang tidak aktif.
create table if not exists public.tenant_employees (
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  employee_id text not null check (employee_id ~ '^[a-z][a-z0-9_-]{1,39}$'),
  status text not null default 'active' check (status in ('trial','active','paused','cancelled')),
  source text not null default 'manual' check (source in ('manual','billing','backfill','promo')),
  offer_id text check (offer_id ~ '^[a-z][a-z0-9_-]{1,39}$'),
  quota jsonb not null default '{}',
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (tenant_id, employee_id),
  check (ends_at is null or ends_at > starts_at)
);

alter table public.tenant_employees enable row level security;

create policy tenant_employees_m_sel on public.tenant_employees for select to authenticated
  using (app.is_member(tenant_id));
grant select on public.tenant_employees to authenticated;

grant select on public.tenant_employees to agent_runtime;
create policy tenant_employees_agent on public.tenant_employees for select to agent_runtime
  using (tenant_id = app.current_tenant());

-- Satu sumber logika "sedang aktif": dipakai worker (agent_runtime) dan dashboard.
create or replace function app.employee_active(tid uuid, emp text) returns boolean
  language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.tenant_employees e
    where e.tenant_id = tid and e.employee_id = emp
      and e.status in ('trial','active')
      and e.starts_at <= now() and (e.ends_at is null or e.ends_at > now()));
$$;
grant execute on function app.employee_active(uuid, text) to authenticated, agent_runtime;

-- Tenant yang sudah ada sebelum migrasi ini (Fight For It) tetap bekerja seperti sekarang:
-- semua karyawan yang sudah live direkrut otomatis.
insert into public.tenant_employees (tenant_id, employee_id, status, source)
select t.id, e.emp, 'active', 'backfill'
from public.tenants t
cross join unnest(array['nadia','hazna','aiza','laras','bima','arif','sekar','tari','dimas','nathan','citra','wulan']) as e(emp)
on conflict do nothing;
