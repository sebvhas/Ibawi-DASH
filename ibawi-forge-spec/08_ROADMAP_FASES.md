# 08 — Roadmap por Fases

Cada fase es **autocontenida y verificable**. Fable construye, prueba y reporta antes de pasar a la siguiente. Las fases 0–3 son el MVP vendible; 4–6 son los diferenciadores; 7 es pulido/escala.

| Fase | Nombre | Entregable | Depende de |
|------|--------|-----------|-----------|
| 0 | Andamiaje | Monorepo, env, CI local, migraciones base aplicadas, healthcheck. | — |
| 1 | Core multi-tenant | Auth JWT + roles, RLS, tenants/users CRUD, scope por tenant. | 0 |
| 2 | Pipeline de pedidos | Webhook universal + idempotencia + normalizador de alias, orders, callback n8n. | 1 |
| 3 | Dashboard realtime | React SPA marca Ibawi, WS robusto, Kanban, notificaciones (toast+sonido), analíticas Recharts. | 2 |
| 4 | Motor de Vertical Packs | `vertical_packs`, Pack Provisioner, 3 packs de fábrica, instalación en tenant. | 3 |
| 5 | Generador de Demo | Landing, `/demo/*`, generación Anthropic, stream simulado, conversión a trial. | 4 |
| 6 | Copiloto IA | Tool-use seguro, confirmación de acciones, auditoría, UI de chat con streaming. | 3 (idealmente 4) |
| 7 | Pulido + escala | Billing/planes, reportes mensuales automáticos, exports, limpieza, hardening, subdominios. | 5,6 |

## Detalle de criterios de aceptación por fase

### Fase 0 — Andamiaje
- `backend/` (FastAPI+socketio) y `frontend/` (Vite) arrancan localmente.
- `.env.example` completo; `.env` cargado por backend.
- Migración inicial aplicada en Supabase (tablas core + 🆕 Forge). `GET /health` → `200`.

### Fase 1 — Core multi-tenant
- Login devuelve JWT con `tenant_id`+`role`. Middleware setea `app.tenant_id`.
- RLS probado: un usuario del tenant A no puede leer datos del tenant B (test automatizado).
- Superadmin puede crear tenant y usuario admin_negocio.

### Fase 2 — Pipeline de pedidos
- `POST /webhook/{tenant_id}?secret=` inserta order; `external_id` duplicado no reinserta.
- Normalizador de alias mapea `direccion_entrega→address`, `metodo_pago→payment_method`, `fecha_cita→detail.datetime`, etc.
- Confirm/reject dispara callback al `callback_url` del tenant.
- Trigger upsert de `contacts`.

### Fase 3 — Dashboard realtime
- SPA con tema Ibawi (tokens del doc 02), login, panel de negocio, Kanban, conversaciones.
- WS: `order:new` levanta toast+sonido+animación; Kanban se mueve en `order:update`.
- Robustez WS verificada bajo StrictMode (sin desconexiones por doble-mount).
- Analíticas: KPI cards con sparklines, barras, dona, heatmap (Recharts), rango 7d/30d/today.
- Superadmin: tabla global de tenants + métricas agregadas.

### Fase 4 — Vertical Packs
- 3 packs de fábrica sembrados (`restaurant.v1`, `barbershop.v1`, `clinic.v1`).
- `install-pack` configura dashboard, siembra catálogo, genera prompt de bot y JSON de flujo n8n con placeholders.
- Instalar pack en tenant nuevo deja el dashboard coherente con el giro.

### Fase 5 — Generador de Demo
- Landing pública genera demo en <2 min, 1 llamada de generación, JSON saneado.
- Dashboard demo sin login con stream simulado client-side (toast+sonido).
- Chat demo responde como el negocio; rate-limited.
- Conversión crea tenant trial poblado con su pack.

### Fase 6 — Copiloto IA
- Tool-use con las 8 herramientas (doc 06); tenant forzado a nivel de tool.
- Acciones de escritura quedan pending y requieren confirmación en UI.
- Auditoría en `copilot_actions`. Streaming de texto al chat.
- Casos de aceptación del doc 06 pasan.

### Fase 7 — Pulido + escala
- Planes (start/pro/scale) gatean features (Copiloto solo pro+).
- Reporte mensual automático por correo. Export xlsx. Limpieza de demos vencidas (cron).
- Hardening: rate limits, CORS, validaciones, logs. Subdominio por tenant.

## Estimación de referencia
MVP vendible (fases 0–3): ~5–7 semanas en solitario. Diferenciadores (4–6): ~4–6 semanas. Con Fable construyendo de forma autónoma y especificación sobrecompleta, los tiempos de implementación se comprimen fuerte; el operador se concentra en revisar criterios de aceptación e inyectar secretos/credenciales.
