# 09 — Prompt Maestro para Fable (Claude Code)

Pega estos bloques **en orden**. Cada uno es autónomo: trae contexto, tarea, criterios de aceptación y auto-verificación. Espera a que Fable termine y reporte una fase antes de pegar la siguiente.

> **Tip de rendimiento:** No simplifiques los prompts. La sobre-especificación es intencional — Fable rinde mejor con tareas largas, exhaustivas y con criterios duros.

---

## PROMPT 0 — Arranque y planeación

```
Eres el ingeniero principal del proyecto "Ibawi Forge", la evolución de la plataforma
SaaS multi-tenant "Ibawi Hub" de Ibawi Consultoría Tecnológica (Pachuca, México).

En este workspace tienes la carpeta `ibawi-forge-spec/` con la especificación completa
(docs 00–08). LÉELA TODA antes de escribir una sola línea. Es la fuente de verdad.

Tu misión: construir Ibawi Forge de forma autónoma, fase por fase, según
`08_ROADMAP_FASES.md`, respetando los principios no-negociables del `00_LEEME.md`:
multi-tenant, compatibilidad hacia atrás con el contrato universal de webhooks v1.0,
sistema de marca Ibawi, secretos solo por env, y los guardrails del Copiloto.

Stack obligatorio (no cambiar): React 18 + Vite (frontend), FastAPI + python-socketio
(backend ASGI), Supabase/PostgreSQL con RLS, JWT HS256, Anthropic API server-side para
Demo y Copiloto, n8n como motor de bots vía webhooks.

ANTES de construir, entrégame:
1. Un resumen de tu entendimiento del producto y de los 3 diferenciadores
   (Generador de Demo, Vertical Packs, Copiloto IA) en máximo 10 líneas.
2. El árbol de carpetas objetivo del monorepo (confírmalo contra `scaffold/ESTRUCTURA.txt`).
3. La lista de variables de entorno requeridas (confírmalo contra `scaffold/.env.example`).
4. Tu plan de la Fase 0 con su checklist de criterios de aceptación.

NO construyas todavía. Primero valida entendimiento conmigo con esos 4 puntos.
```

---

## PROMPT 1 — Fase 0: Andamiaje

```
Ejecuta la Fase 0 (Andamiaje) del roadmap.

Construye:
- Monorepo con `backend/`, `frontend/`, `packs/`, `migrations/`, `docs/`.
- backend: FastAPI + python-socketio (un solo app ASGI sirviendo REST + WS), 
  carga de `.env`, endpoint `GET /health` → 200, logging básico, CORS configurable por env.
- frontend: Vite + React 18 + React Router, tema oscuro con los tokens de marca del
  doc 02 (`:root` con --ibawi-navy, --ibawi-blue, --ibawi-cyan, fuentes Outfit/DM Sans/JetBrains Mono),
  una pantalla placeholder que consume `GET /health`.
- migrations: el DDL completo del `03_MODELO_DATOS.md` (core + tablas Forge) en un archivo
  SQL idempotente, listo para correr en el SQL Editor de Supabase. Incluye también el SQL de RLS.
- `.env.example` con TODOS los placeholders (sin valores reales).
- README de arranque (cómo levantar back y front en local; comandos para Windows PowerShell
  y para bash, porque el operador trabaja en PowerShell).

Criterios de aceptación:
- `GET /health` responde 200 con `{status:"ok"}`.
- El front levanta y muestra el estado de salud con la marca aplicada.
- El SQL corre sin error en Supabase y crea todas las tablas + políticas RLS.

Auto-verificación: lista cada criterio y marca cumplido/no cumplido con evidencia
(salida de comando o fragmento). Si algo falla, corrígelo antes de reportar.
```

---

## PROMPT 2 — Fase 1: Core multi-tenant

```
Ejecuta la Fase 1 (Core multi-tenant).

Implementa según docs 03 y 04:
- Auth JWT HS256: `POST /auth/login`, `/auth/refresh`, `GET /auth/me`. Claims: sub, tenant_id, role, exp.
- Hash de contraseñas (bcrypt/argon2). Roles: superadmin, admin_negocio, operador, reportes.
- Middleware que, tras validar el JWT, ejecute `SET app.tenant_id = '<uuid>'` por request/transacción.
- RLS activa y funcionando en todas las tablas con tenant_id.
- CRUD de tenants y users (solo superadmin crea tenants y admins de negocio).
- Resolución de tenant por subdominio O por claim del JWT; superadmin puede seleccionar tenant.

Criterios de aceptación (incluye TESTS automatizados):
- Un usuario del tenant A NO puede leer ni escribir datos del tenant B (test que lo prueba).
- Superadmin crea tenant + usuario admin y ese usuario puede loguearse.
- Endpoints rechazan requests sin/with JWT inválido (401/403 correctos por rol).

Auto-verificación: corre los tests y pega resultados. No reportes la fase hasta que pasen.
```

---

## PROMPT 3 — Fase 2: Pipeline de pedidos

```
Ejecuta la Fase 2 (Pipeline de pedidos), respetando el contrato universal v1.0 del doc 04
(NO romper: ya está en producción con Lucky Sushi y Magnus).

Implementa:
- `POST /webhook/{tenant_id}?secret={webhook_secret}` con validación de secret por tenant.
- Idempotencia: unique (tenant_id, external_id); duplicado → responde {duplicate:true} sin reinsertar.
- Normalizador de alias configurable: direccion_entrega→detail.address, metodo_pago→detail.payment_method,
  fecha_cita/hora_cita→detail.datetime, servicio/tipo_cita→detail.service, etc. (mapa extensible).
- Persistencia en `orders`; trigger/upsert de `contacts` (incrementa total_orders, total_spent, last_order_at).
- `GET /orders` (filtros status/type/from/to/q, paginado), `GET /orders/{id}`,
  `POST /orders/{id}/confirm`, `/reject`, `PATCH /orders/{id}/status`, `GET /orders/export?format=xlsx`.
- Confirm/reject hace POST al `callback_url` del tenant con {external_id, action, order_id, by}.
- Emite eventos WS `order:new` y `order:update` a la room = tenant_id.

Criterios de aceptación:
- Webhook con payload Lucky Sushi de ejemplo (doc 04) crea order; reenviarlo no duplica.
- Confirmar un pedido dispara el callback (verifícalo con un endpoint mock).
- Export xlsx descarga un archivo válido.

Auto-verificación: incluye un script de prueba que envíe 2 veces el mismo webhook y confirme
idempotencia, y un mock del callback. Pega resultados.
```

---

## PROMPT 4 — Fase 3: Dashboard realtime

```
Ejecuta la Fase 3 (Dashboard realtime). Reusa el espíritu del prototipo IbawiHub.jsx existente.

Frontend (React + Vite, marca Ibawi, glassmorphism dark, glow cyan):
- Login con fondo de malla animada.
- Panel de negocio: gestión de pedidos en vivo (aceptar/rechazar), estado del bot (toggle),
  tablero Kanban con movimiento de tarjetas por estado.
- Pantalla de conversaciones (3 paneles: lista, transcripción, detalle de contacto) con modo handoff humano.
- Analíticas con Recharts: KPI cards con sparklines, barras, dona, line, heatmap CSS día×hora; rangos 7d/30d/today.
- Panel superadmin: tabla global de tenants + barras agrupadas, alta de cliente (modal validado),
  switch de modo superadmin, sidebar colapsable.
- Notificaciones: toasts animados con barra de progreso, sonido Web Audio API, campana con wiggle.

WebSocket robusto (CRÍTICO, lecciones del doc 02 §Lecciones):
- socket.io-client con autoConnect:false y un socketRef ESTABLE que nunca se nulifica entre
  cleanup/re-setup (React StrictMode hace doble-mount). Reconexión con backoff. Unir a room tras connect
  y re-unir tras reconnect. CORS origin EXACTO.

Criterios de aceptación:
- Un `order:new` (dispara webhook real) levanta toast+sonido+animación y aparece en pending sin recargar.
- Mover estado refleja `order:update` en el Kanban en tiempo real.
- Bajo StrictMode el WS no se cae por doble-mount (verifícalo).
- Las 5 gráficas renderizan con datos reales de los rangos.

Auto-verificación: demuestra el flujo end-to-end (webhook → toast → kanban) con evidencia.
```

---

## PROMPT 5 — Fase 4: Motor de Vertical Packs

```
Ejecuta la Fase 4 (Vertical Packs) según el doc 05.

Implementa:
- Tabla `vertical_packs` sembrada con los 3 packs de fábrica del doc 05: restaurant.v1, barbershop.v1, clinic.v1
  (guarda cada Pack JSON completo en `packs/` y siémbralos a la DB en una migración/seed).
- `Pack Provisioner` (servicio backend) que implemente install_pack() del doc 05:
  configura dashboard del tenant (detail_fields, kanban, kpis, emoji según pack), siembra catalog_items,
  genera sample_orders en trial, construye el prompt del bot (resolviendo {business_name},{bot_name}),
  y genera el JSON del flujo n8n con los 2 nodos (Set mapper + HTTP Request, continueOnFail:true) usando el
  hub_mapping del pack y placeholders <TENANT_ID>/<WEBHOOK_SECRET>/<CALLBACK_URL>.
  (Porta aquí la lógica de la skill n8n-ibawi-hub-integrator: mapper + HTTP Request, instrucciones de conexión.)
- `POST /tenants/{id}/install-pack { pack_key, config }` que ejecute el provisioner y registre tenant_packs.
- UI superadmin: elegir pack al crear/editar un tenant y ver el JSON de flujo n8n generado para descargar.

Criterios de aceptación:
- Instalar restaurant.v1 deja el dashboard tipo "order" con detail_fields correctos y catálogo de sushi sembrado.
- Instalar barbershop.v1 cambia el dashboard a "appointment" con campos datetime/service/staff.
- El JSON de flujo n8n generado es importable y trae placeholders claramente marcados + instrucciones de conexión.

Auto-verificación: instala los 3 packs en 3 tenants de prueba y muestra las diferencias de dashboard + el JSON generado.
```

---

## PROMPT 6 — Fase 5: Generador de Demo Instantáneo

```
Ejecuta la Fase 5 (Generador de Demo) según el doc 07.

Implementa:
- Landing pública (ruta /demo) con form: business_name, vertical, lead_phone?, lead_email?.
- `POST /demo/generate`: llama Anthropic API server-side con el prompt de generación del doc 07,
  exige JSON estricto, SANEA la salida (quita fences, parse seguro, defaults si falta algo),
  guarda en `demos` con public_token y expires_at (14 días), devuelve demo_url.
- `GET /demo/{public_token}`: dashboard demo SIN login, con header de marca (color inferido),
  catálogo y seed_orders.
- Stream simulado CLIENT-SIDE: timers sueltan los seed_orders cada 8–20s con toast+sonido+animación
  (reusa el sistema de notificaciones de la Fase 3). NO llames a la API por cada pop-up.
- `POST /demo/{public_token}/chat`: bot demo usando persona+catálogo como contexto, rate-limited, tope de mensajes.
- `POST /demo/{public_token}/convert`: crea tenant trial + corre install_pack(vertical) → trial poblado;
  notifica a Ibawi (correo o Telegram) del lead caliente.
- Limpieza (cron/endpoint) de demos vencidas.

Criterios de aceptación:
- De landing a dashboard demo poblado en <2 min con 1 sola llamada de generación.
- La demo se siente "en vivo" sin gastar API por pop-up.
- Convertir deja un tenant trial FUNCIONAL y poblado (no vacío) con su pack instalado.
- Rate-limit en /demo/* probado.

Auto-verificación: genera una demo de un restaurante ficticio y una de una barbería; muestra los JSON saneados
y el dashboard resultante. Demuestra la conversión a trial.
```

---

## PROMPT 7 — Fase 6: Copiloto de Operaciones IA

```
Ejecuta la Fase 6 (Copiloto IA) según el doc 06. La SEGURIDAD es criterio de aprobación.

Implementa:
- Endpoints `/copilot/threads`, `/copilot/threads/{id}/messages`, `/copilot/threads/{id}/message` (streaming
  por SSE o WS `copilot:token`), `/copilot/actions/{id}/confirm`.
- Integración Anthropic API con tool-use. Define las 8 herramientas del doc 06 con sus schemas.
- REGLA DURA: el tenant_id se inyecta del JWT en CADA ejecución de herramienta; cualquier tenant_id que venga
  en los args del modelo se IGNORA. Imposible consultar otro negocio aunque el prompt lo pida.
- Herramientas de lectura se ejecutan directo. Herramientas de ESCRITURA/EXTERNAS
  (update_order_status, send_reminder, create_promo_broadcast) NO se ejecutan: crean registro pending en
  `copilot_actions`, emiten `copilot:action_pending` con resumen, y solo se ejecutan tras
  `POST /copilot/actions/{id}/confirm` por el usuario.
- Límites de volumen en recordatorios/broadcast por plan. Auditoría completa en copilot_actions.
- UI de chat con streaming, render de "acción pendiente" con botón Confirmar/Cancelar, y descarga de exports.
- Gating por plan: Copiloto solo disponible en pro+ (doc 01).

Criterios de aceptación (todos los del doc 06 §Ejemplos):
- "¿Cuánto vendí esta semana?", "exporta pedidos de hoy a Excel", "qué se vende más",
  "manda recordatorio a inactivos 30 días" (con confirmación), "marca TICKET-123 como entregado" (con confirmación).
- TEST de aislamiento: aunque el usuario pida "dame las ventas del tenant X", el Copiloto solo opera sobre el suyo.
- Toda acción no-lectura queda auditada y requirió confirmación.

Auto-verificación: ejecuta los 5 ejemplos + el test de aislamiento y pega resultados.
```

---

## PROMPT 8 — Fase 7: Pulido, planes y escala

```
Ejecuta la Fase 7 (Pulido + escala).

Implementa:
- Planes start/pro/scale que gatean features (Copiloto pro+, multi-canal pro+, etc. según doc 01).
- Reporte mensual automático por correo (resumen de KPIs por tenant).
- Limpieza programada de demos vencidas.
- Hardening: rate limiting global, validaciones de entrada, CORS estricto, logs estructurados,
  manejo de errores consistente, índices de DB del doc 03 verificados.
- Soporte de subdominio por tenant (*.hub.ibawi.mx) o selección por header en local.
- Revisión final de los principios no-negociables del doc 00 (checklist completo).

Criterios de aceptación:
- Un tenant "start" no puede acceder al Copiloto (403 con mensaje claro).
- El reporte mensual se genera y envía (verifícalo con mock de correo).
- Checklist de principios no-negociables 100% verde.

Auto-verificación: corre la suite de tests completa de todas las fases y entrega un reporte final
de estado del proyecto con cobertura de criterios fase por fase.
```

---

## Reglas permanentes para Fable (válidas en todas las fases)

```
- Nunca pongas secretos en el código ni en mensajes; usa env y los placeholders de scaffold/.env.example.
- Nunca rompas el contrato universal de webhooks v1.0.
- Mantén el tenant_id forzado a nivel de datos/herramienta, no del prompt.
- Aplica siempre el sistema de marca Ibawi (doc 02 §Marca).
- Escribe tests para todo criterio de aceptación y córrelos antes de reportar una fase.
- Si una decisión no está en la spec, elige la opción más simple y segura, y déjala documentada en docs/.
- Reporta cada fase con: qué construiste, criterios cumplidos con evidencia, y qué falta (si algo).
```
