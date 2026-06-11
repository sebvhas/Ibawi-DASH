# 02 — Arquitectura Técnica

## Stack (continuidad con Ibawi Hub, sin cambios de base)

| Capa | Tecnología | Notas |
|------|-----------|-------|
| Frontend | React 18 + Vite + React Router | SPA, tema oscuro glassmorphism Ibawi. |
| Estilos | CSS variables (tokens de marca) + utilidades | Sin framework pesado; el sistema de marca ya existe. |
| Charts | Recharts | KPI cards con sparklines, barras, donas, heatmap (ya implementado en Hub). |
| Realtime | socket.io-client | Toasts animados + sonido Web Audio (ya implementado). |
| Backend | FastAPI + python-socketio (ASGI) | Un solo proceso ASGI sirve REST + WS. |
| DB | Supabase (PostgreSQL) | RLS por tenant. |
| Auth | JWT (HS256) | Roles: `superadmin`, `admin_negocio`, `operador`, `reportes`. |
| IA Copiloto | Anthropic API (server-side) | Tool-use con herramientas seguras tenant-scoped. Ver doc 06. |
| Generación demo | Anthropic API (server-side) | Genera persona+catálogo+seed. Ver doc 07. |
| Motor de chatbots | n8n (ibawimx.app.n8n.cloud) | Vía contrato universal de webhooks. No cambia. |
| Mensajería | Evolution API / Meta Direct (WhatsApp) + Telegram Bot API | Orquestado por n8n. |
| Hosting | VPS (Hostinger) o equivalente; subdominio por cliente | `*.hub.ibawi.mx`. |

## Topología de sistema

```
   Canales            Orquestación         Ibawi Forge (este build)        Cliente
 ┌──────────┐        ┌───────────┐        ┌───────────────────────────┐
 │ WhatsApp │──────► │           │ webhook│  FastAPI + socket.io      │   React SPA
 │ Telegram │──────► │   n8n     │───────►│  ├─ REST API              │◄──►  (dashboard,
 │ Web chat │──────► │ (bots IA) │        │  ├─ WS gateway (realtime) │ WS   demo, copiloto)
 └──────────┘        └─────┬─────┘        │  ├─ Forge Engine          │
                           │ callback     │  │   ├─ Demo Generator    │
                           │◄─────────────│  │   ├─ Pack Provisioner  │
                           │              │  │   └─ Copilot Agent     │
                           ▼              │  └─ Supabase (PostgreSQL) │
                     confirm/reject       └───────────┬───────────────┘
                                                      │
                                              ┌───────▼────────┐
                                              │ Anthropic API  │ (demo gen + copiloto)
                                              └────────────────┘
```

## Multi-tenancy

- **Aislamiento por `tenant_id`** en cada tabla operativa. Doble candado:
  1. **RLS de Postgres** (políticas que filtran por `tenant_id` del JWT claim).
  2. **Filtro de aplicación** en cada query del backend (defensa en profundidad).
- **Resolución de tenant**: por subdominio (`lucky.hub.ibawi.mx`) o por claim `tenant_id` del JWT. El `superadmin` puede impersonar/seleccionar tenant.
- El **webhook** resuelve tenant por path `/webhook/{tenant_id}` + `?secret=` (igual que hoy).

## Seguridad

- JWT firmado HS256 con `<JWT_SECRET>`; claims: `sub` (user_id), `tenant_id`, `role`, `exp`.
- Webhook protegido por `webhook_secret` por tenant (rota desde superadmin).
- Rate limiting en `/webhook/*` y en endpoints del Copiloto.
- El Copiloto IA: ver guardrails en doc 06 (acciones allow-listed, confirmación para destructivas, scope de tenant forzado a nivel de herramienta, no del prompt).
- CORS explícito por origen (lección ya aprendida en Hub: mismatch de origin rompe el WS).
- Secrets solo por env. Nunca en repo, nunca en prompts.

## Lecciones del Hub ya en producción (Fable debe preservar)

- **Socket.IO + React StrictMode**: usar `autoConnect:false` con un `socketRef` estable que **nunca** se anula entre cleanup/re-setup (el doble-mount de StrictMode nulificaba `socketRef.current`).
- **CORS origin** del WS debe coincidir exacto con el front.
- **Supabase**: conexiones directas a Postgres pueden estar bloqueadas; correr migraciones por el SQL Editor o por el cliente de Supabase. Soportar `sb_secret_...` (formato nuevo) y la legacy JWT secret.
- **Idempotencia de webhooks**: `external_id` único por tenant evita duplicados (bug histórico de duplicación por case-sensitivity en `estado` — usar comparaciones consistentes).

## Marca (tokens — Fable los aplica en `:root`)

```css
:root{
  --ibawi-navy:#050D1A;
  --ibawi-blue:#0063D3;
  --ibawi-blue-bright:#0066FF;
  --ibawi-cyan:#00D4FF;
  --ibawi-bg:#070C16;
  --ibawi-surface:rgba(255,255,255,.04);
  --ibawi-border:rgba(255,255,255,.08);
  --ibawi-text:#E8EEF6;
  --ibawi-text-dim:#8A97A8;
  --font-display:'Outfit',system-ui,sans-serif;
  --font-body:'DM Sans',system-ui,sans-serif;
  --font-mono:'JetBrains Mono',monospace;
  --glow-cyan:0 0 24px rgba(0,212,255,.25);
}
```
Tema oscuro, glassmorphism (superficies translúcidas con blur), acentos cyan con glow. Consistente con el prototipo IbawiHub.jsx existente.

## Estructura del repositorio (objetivo)

Ver `scaffold/ESTRUCTURA.txt` para el árbol completo. Resumen:

```
ibawi-forge/
├─ backend/        (FastAPI + socketio + Forge Engine)
├─ frontend/       (React + Vite)
├─ packs/          (Vertical Packs en JSON — librería versionada)
├─ migrations/     (SQL de Supabase)
└─ docs/           (este paquete de spec, como referencia viva)
```
