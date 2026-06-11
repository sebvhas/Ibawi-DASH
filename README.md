# Suma — Plataforma de Lealtad para PyMEs

Backend completo de **Suma**: fidelización de clientes para restaurantes, cafeterías y
comercios locales (piloto: **Lucky Sushi**, Pachuca, Hgo.). El cliente acumula puntos por
compra y tiene un QR personal; el negocio escanea el QR y registra el consumo; el operador
de la plataforma administra todo desde el panel (negocios, imágenes, promos, recompensas,
reglas y métricas).

**Stack:** FastAPI · SQLAlchemy 2.0 (async) · PostgreSQL (Supabase) · Alembic ·
python-socketio · JWT (access + refresh) · Supabase Storage.

```
suma/
├── backend/              # ✅ API completa (este entregable)
│   ├── app/
│   │   ├── api/v1/       # routers: auth, customer, staff, admin
│   │   ├── core/         # config, seguridad/JWT/QR, deps RBAC, rate limit, errores
│   │   ├── models/       # SQLAlchemy (14 tablas)
│   │   ├── schemas/      # Pydantic v2
│   │   ├── services/     # puntos, niveles, referidos, regalos, media, métricas, auditoría
│   │   ├── realtime/     # Socket.IO
│   │   └── main.py
│   ├── alembic/          # migraciones
│   ├── seeds/seed.py     # seed Lucky Sushi
│   └── tests/            # puntos, niveles, idempotencia, RBAC (20 tests)
├── design-reference/     # tokens y prototipos de Claude Design
├── apps/                 # ⏭ siguiente fase: mobile-client, mobile-staff (Expo) y platform-admin (React+Vite)
└── docker-compose.yml
```

---

## Arranque rápido

### Con Docker (recomendado)

```bash
cp backend/.env.example backend/.env   # edita los secretos JWT
docker compose up --build
```

Levanta PostgreSQL 16, aplica migraciones, corre el **seed de Lucky Sushi** y sirve la API
en `http://localhost:8000` (docs interactivas en `/docs`, websocket en `/socket.io`).

### Local sin Docker

```bash
cd backend
python3.11 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env                    # con SQLite por default si no tienes Postgres:
                                        # DATABASE_URL=sqlite+aiosqlite:///./suma.db
alembic upgrade head
python -m seeds.seed
uvicorn app.main:asgi --reload --port 8000
```

### Tests

```bash
cd backend && pytest
```

---

## Credenciales del seed (Lucky Sushi)

| Rol | Correo | Contraseña |
|---|---|---|
| platform_admin | `admin@suma.mx` | `SumaAdmin123` |
| staff (cajero, PIN `1234`) | `carlos@luckysushi.mx` | `LuckyStaff123` |
| staff (dueña) | `yolanda@luckysushi.mx` | `LuckyOwner123` |
| cliente (plata, 1,240 pts) | `mariana@example.com` | `Cliente123` |
| cliente | `jose@example.com` / `andrea@example.com` | `Cliente123` |

Incluye 2 sucursales (Centro y Revolución), 6 recompensas, 3 promociones, niveles
configurados (bronce 0 / plata 1,500 / oro 4,000) e historial de transacciones de demo.

---

## Reglas de negocio implementadas (§6 del brief)

1. **Acumular por monto:** `puntos = floor(monto / earn_rate_pesos)` — default `$10 = 1 pt`, configurable por negocio (`PATCH /admin/businesses/{id}/rules`).
2. **Acumular manual:** el staff puede acreditar puntos directos (`source=manual`, auditado en la transacción).
3. **Canje:** `1 pt = point_value_pesos` (default $1).
4. **Saldo nunca negativo** y `balance_after` en cada transacción.
5. **Lifetime y niveles:** los canjes no restan `lifetime_points`; al cruzar umbral se recalcula el tier → notificación + evento `tier:upgraded`.
6. **QR firmado** (JWT con secreto propio + versión): no expone datos; `POST /me/qr/regenerate` rota la versión e invalida el QR anterior.
7. **Redención en dos pasos:** `POST /rewards/{id}/redeem` crea el canje `pending` con `redeem_code` (valida saldo, **no descuenta**); el staff confirma en caja con `POST /staff/redemptions/{code}/validate` → ahí se descuenta y se marca `used`.
8. **Referidos:** registro con `referral_code` crea referido `pending`; la **primera compra** del referido lo completa y ambos reciben puntos (`source=referral`).
9. **Automáticos:** regalo de **bienvenida** al verificar el correo (+200 default) y **cumpleaños** vía job diario (scheduler en el lifespan).
10. **Idempotencia:** `client_request_id` único en acumulaciones — un doble tap devuelve la misma transacción.
11. **Gestión centralizada:** el platform_admin crea/edita promos, recompensas, staff y reglas de cualquier negocio; todo queda en `audit_log`.

### Decisión documentada: mono-negocio (piloto)

El saldo vive en `users` y cada cliente pertenece a un `business_id` (modelo del piloto).
Si Suma se comparte entre varios negocios, migrar a una tabla `memberships`
(`user_id + business_id + points_balance + tier`) — el servicio de puntos ya concentra
toda la mutación de saldo, así que el cambio queda acotado a `services/points.py` y los
lookups de usuario.

---

## API (`/api/v1`) — resumen

**Auth** — `POST /auth/register · /auth/login · /auth/staff/login · /auth/staff/pin · /auth/admin/login · /auth/refresh · /auth/logout · /auth/verify-email · /auth/resend-otp · /auth/forgot-password · /auth/reset-password` · `GET /me`

**Cliente** — `GET/PATCH /me/profile` · `GET /me/qr` · `POST /me/qr/regenerate` · `GET /me/points` · `GET /me/transactions[/{id}]` · `GET /promotions[/{id}]` · `GET /rewards[/{id}]` · `POST /rewards/{id}/redeem` · `GET /me/redemptions` · `GET /me/notifications` · `POST /me/notifications/{id}/read` · `GET /me/referrals` · `POST /me/push-token`

**Staff** — `GET /staff/dashboard` · `POST /staff/scan` (QR o nº de membresía) · `POST /staff/transactions/earn` · `POST /staff/redemptions/{code}/validate` · `GET /staff/transactions`

**Plataforma (`/admin`, solo platform_admin)** — negocios (CRUD + `/rules`), media (upload multipart → Supabase Storage o `./uploads` en dev, galería filtrable), promociones (CRUD), recompensas (CRUD), staff por negocio (CRUD), clientes (búsqueda, detalle, `adjust-points` auditado), `GET /admin/metrics`, `GET /admin/reports/export` (CSV), `GET /admin/audit-log`.

Errores consistentes: `{code, message, details}`. Paginación: `{items, total, page, page_size}`.

## Realtime (Socket.IO en `/socket.io`)

Conexión con `auth: { token: <access_token JWT> }`. Rooms automáticos por rol:
`user:{id}` (cliente) · `business:{id}` (staff) · `platform` (admin).

| Evento | Recibe |
|---|---|
| `points:earned` | cliente (saldo en vivo) + dashboard del negocio + plataforma |
| `tier:upgraded` | cliente + plataforma |
| `reward:redeemed` | cliente + negocio + plataforma |
| `staff:transaction` | dashboard del negocio |
| `admin:activity` | feed global del panel |

## Seguridad

- JWT access (15 min) + refresh (30 días) con secretos separados; bcrypt para contraseñas y PIN.
- **RBAC de tres niveles** verificado por dependencia en cada endpoint; el staff queda acotado a su `business_id` (un staff no puede escanear ni acreditar a clientes de otro negocio).
- Rate limiting en login, scan, earn y uploads (en memoria; para multi-instancia, cambiar a Redis en `core/ratelimit.py`).
- Validación de tipo y tamaño en uploads (5 MB máx; JPG/PNG/WEBP/GIF/SVG).
- En dev, el OTP y el token de reset se imprimen en logs (no hay servicio de correo conectado aún).

---

## Diseño (Claude Design)

La identidad visual vive en [`design-reference/`](design-reference/): tokens (crema
`#FAF7F2`, verde salvia `#5C8A6B`, terracota `#C97B5A`, texto `#2B2925`, Plus Jakarta Sans,
light + dark) y los prototipos HTML/JSX de las apps Cliente y Staff. Las apps Expo y el
panel React+Vite (siguiente fase) deben replicar esas pantallas usando este backend.

## Próximas fases

- **Apps Expo** (`apps/mobile-client`, `apps/mobile-staff`): pantallas del prototipo conectadas a esta API + QR real + push.
- **Panel de Plataforma** (`apps/platform-admin`, React+Vite): onboarding de negocios, drag & drop de imágenes (el endpoint `POST /admin/media` ya acepta multipart), gestión de promos/recompensas y métricas.
- Multi-negocio (`memberships`), multi-sucursal avanzado y reportes ampliados.
