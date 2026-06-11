# 03 — Modelo de Datos (PostgreSQL / Supabase)

Extiende el esquema actual de Ibawi Hub (tenants, users, orders, etc.). Las tablas **nuevas** de Forge están marcadas con 🆕. Todo `id` es `uuid` (default `gen_random_uuid()`), todo registro operativo lleva `tenant_id`, `created_at timestamptz default now()`.

> Aplicar por el SQL Editor de Supabase (las conexiones directas a Postgres pueden estar bloqueadas). Orden: extensiones → tablas → índices → RLS.

```sql
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────────────────────
-- CORE (ya existente en Hub — incluido para referencia/idempotencia)
-- ─────────────────────────────────────────────────────────────
create table if not exists tenants (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          text unique not null,              -- subdominio: lucky → lucky.hub.ibawi.mx
  vertical      text not null default 'general',   -- restaurant|barbershop|clinic|school|services|general
  brand_color   text default '#0063D3',
  logo_url      text,
  webhook_secret uuid not null default gen_random_uuid(),
  callback_url  text,                              -- n8n callback para confirm/reject
  plan          text not null default 'start',     -- start|pro|scale
  status        text not null default 'active',    -- active|trial|suspended
  created_at    timestamptz default now()
);

create table if not exists users (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid references tenants(id) on delete cascade,  -- null = superadmin global
  email       text unique not null,
  password_hash text not null,
  role        text not null default 'admin_negocio', -- superadmin|admin_negocio|operador|reportes
  name        text,
  created_at  timestamptz default now()
);

-- Pedidos/citas: nace del contrato universal de webhooks v1.0
create table if not exists orders (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references tenants(id) on delete cascade,
  external_id   text not null,                     -- idempotencia por tenant
  customer_name text,
  customer_phone text,
  type          text not null default 'order',     -- order|appointment|quote|support|custom
  amount        numeric(12,2) default 0,
  title         text,
  source        text default 'whatsapp',           -- whatsapp|web|phone|instagram|telegram
  status        text not null default 'pending',   -- pending|confirmed|rejected|done
  detail        jsonb default '{}'::jsonb,          -- payload flexible (address, items, datetime, service…)
  created_at    timestamptz default now(),
  unique (tenant_id, external_id)
);
create index if not exists idx_orders_tenant_created on orders(tenant_id, created_at desc);
create index if not exists idx_orders_tenant_status  on orders(tenant_id, status);

-- ─────────────────────────────────────────────────────────────
-- 🆕 FORGE: Vertical Packs (catálogo de plantillas instalables)
-- ─────────────────────────────────────────────────────────────
create table if not exists vertical_packs (
  id          uuid primary key default gen_random_uuid(),
  key         text unique not null,                -- 'restaurant.v1', 'barbershop.v1'
  vertical    text not null,
  name        text not null,
  version     text not null default '1.0',
  spec        jsonb not null,                      -- el Pack completo (ver doc 05)
  active      boolean default true,
  created_at  timestamptz default now()
);

-- 🆕 Instalación de un pack en un tenant (qué pack corre cada cliente)
create table if not exists tenant_packs (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references tenants(id) on delete cascade,
  pack_id     uuid not null references vertical_packs(id),
  config      jsonb default '{}'::jsonb,           -- overrides del cliente sobre el pack
  installed_at timestamptz default now(),
  status      text default 'active'                -- active|provisioning|error
);

-- 🆕 Catálogo / servicios del tenant (lo que el bot ofrece)
create table if not exists catalog_items (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references tenants(id) on delete cascade,
  category    text,
  name        text not null,
  price       numeric(12,2) default 0,
  meta        jsonb default '{}'::jsonb,           -- duración, ingredientes, staff, etc.
  active      boolean default true
);
create index if not exists idx_catalog_tenant on catalog_items(tenant_id);

-- 🆕 Contactos (para recordatorios/promos del Copiloto)
create table if not exists contacts (
  id           uuid primary key default gen_random_uuid(),
  tenant_id    uuid not null references tenants(id) on delete cascade,
  name         text,
  phone        text,
  last_order_at timestamptz,
  total_orders int default 0,
  total_spent  numeric(12,2) default 0,
  tags         text[] default '{}',
  unique (tenant_id, phone)
);
create index if not exists idx_contacts_tenant on contacts(tenant_id);

-- 🆕 DEMOS efímeras (Generador de Demo Instantáneo — ver doc 07)
create table if not exists demos (
  id            uuid primary key default gen_random_uuid(),
  public_token  text unique not null,              -- va en el link compartible
  business_name text not null,
  vertical      text not null,
  generated     jsonb not null,                    -- persona, catálogo, seed de pedidos
  lead_phone    text,                              -- captura de lead opcional
  lead_email    text,
  converted_tenant_id uuid references tenants(id), -- si la demo se volvió cliente
  expires_at    timestamptz default (now() + interval '14 days'),
  created_at    timestamptz default now()
);

-- 🆕 COPILOTO: hilos y mensajes (memoria de conversación por tenant)
create table if not exists copilot_threads (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references tenants(id) on delete cascade,
  user_id     uuid references users(id),
  title       text,
  created_at  timestamptz default now()
);
create table if not exists copilot_messages (
  id          uuid primary key default gen_random_uuid(),
  thread_id   uuid not null references copilot_threads(id) on delete cascade,
  tenant_id   uuid not null,                       -- denormalizado para RLS/scope
  role        text not null,                       -- user|assistant|tool
  content     jsonb not null,                      -- texto y/o bloques tool_use/tool_result
  created_at  timestamptz default now()
);

-- 🆕 AUDITORÍA de acciones del Copiloto (toda acción no-lectura queda registrada)
create table if not exists copilot_actions (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null,
  user_id     uuid,
  tool        text not null,                       -- send_reminder|export_orders|update_status…
  args        jsonb not null,
  result      jsonb,
  confirmed_by uuid,                               -- user que confirmó si era destructiva
  created_at  timestamptz default now()
);

-- 🆕 Snapshots diarios para analíticas rápidas (ya conceptualizado en Hub)
create table if not exists daily_analytics (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references tenants(id) on delete cascade,
  day           date not null,
  orders_count  int default 0,
  revenue       numeric(12,2) default 0,
  avg_ticket    numeric(12,2) default 0,
  conversations int default 0,
  unique (tenant_id, day)
);
```

## RLS (políticas — patrón a aplicar en cada tabla con `tenant_id`)

```sql
alter table orders enable row level security;

-- El JWT de Supabase/propio expone tenant_id; aquí se asume current_setting inyectado por el backend.
create policy tenant_isolation_select on orders
  for select using (tenant_id = current_setting('app.tenant_id')::uuid);
create policy tenant_isolation_write on orders
  for all using (tenant_id = current_setting('app.tenant_id')::uuid)
         with check (tenant_id = current_setting('app.tenant_id')::uuid);
```

> El backend setea `SET app.tenant_id = '<uuid>'` por transacción tras validar el JWT. El `superadmin` puede usar un rol de servicio que omite RLS (solo en endpoints superadmin). Repetir el patrón en: `catalog_items`, `contacts`, `tenant_packs`, `copilot_threads`, `copilot_messages`, `daily_analytics`. `demos` y `vertical_packs` son globales (sin RLS de tenant), pero `demos` se sirve solo por `public_token`.

## Reglas de integridad clave

- `orders (tenant_id, external_id)` único → **idempotencia de webhooks** (evita duplicados).
- `contacts (tenant_id, phone)` único → upsert al recibir pedidos.
- Trigger sugerido: al insertar `orders`, hacer upsert de `contacts` (incrementa `total_orders`, `total_spent`, set `last_order_at`).
