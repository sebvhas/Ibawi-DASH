# 04 — Contratos de API

Base URL (prod): `https://api.hub.ibawi.mx` · Local: `http://localhost:8000`
Auth: `Authorization: Bearer <JWT>` salvo el webhook (usa `?secret=`) y los endpoints públicos de demo.

---

## A. Webhook universal (NO romper — v1.0 en producción)

```
POST /webhook/{tenant_id}?secret={webhook_secret}
Content-Type: application/json
```

Payload (campos requeridos + opcionales). El normalizador de alias mapea claves de cada flujo (`direccion_entrega`→`address`, `metodo_pago`→`payment_method`, `fecha_cita`→`detail.datetime`, etc.).

```json
{
  "external_id": "TICKET-00123",
  "customer_name": "Juan Pérez",
  "customer_phone": "7711234567",
  "type": "order",
  "amount": 285.00,
  "title": "Pedido Lucky Sushi",
  "source": "whatsapp",
  "callback_url": "https://ibawimx.app.n8n.cloud/webhook/confirm-xyz",
  "detail": {
    "address": "Av. Juárez 100",
    "payment_method": "efectivo",
    "items": [{"name":"Roll California","qty":2,"price":120}],
    "raw_ticket": "…texto opcional…"
  }
}
```

Respuesta `200`:
```json
{ "ok": true, "order_id": "uuid", "duplicate": false }
```
Si `external_id` ya existe para el tenant → `duplicate: true`, no se reinserta. Emite evento WS `order:new` (o `order:duplicate` se ignora).

### Callback (Forge → n8n) al confirmar/rechazar
```
POST {tenant.callback_url}
{ "external_id": "...", "action": "confirm" | "reject", "order_id": "uuid", "by": "operador@..." }
```

---

## B. Auth

```
POST /auth/login           { email, password } → { token, user, tenant }
POST /auth/refresh         { } (cookie/refresh) → { token }
GET  /auth/me              → { user, tenant, role }
```

## C. Orders (tenant-scoped)

```
GET    /orders?status=&type=&from=&to=&q=        → lista paginada
GET    /orders/{id}                              → detalle (con detail JSONB)
POST   /orders/{id}/confirm                       → dispara callback n8n + WS order:update
POST   /orders/{id}/reject                         → idem
PATCH  /orders/{id}/status   { status }            → mueve en Kanban
GET    /orders/export?format=xlsx&from=&to=        → archivo (lo usa el Copiloto también)
```

## D. Analytics

```
GET /analytics/summary?range=7d|30d|today  → { orders, revenue, avg_ticket, conversations, sparkline[] }
GET /analytics/top-items?range=             → ranking
GET /analytics/heatmap?range=               → matriz día×hora
```

## E. Catálogo, contactos, packs

```
GET/POST/PATCH/DELETE /catalog                     → catalog_items CRUD
GET /contacts?inactive_days=30                      → segmentación para recordatorios
GET /packs                                          → packs disponibles (superadmin)
POST /tenants/{id}/install-pack { pack_key, config }→ Pack Provisioner (ver doc 05)
```

## F. Generador de Demo (públicos — sin auth)

```
POST /demo/generate   { business_name, vertical, lead_phone?, lead_email? }
                      → { public_token, demo_url }
GET  /demo/{public_token}                           → { business_name, persona, catalog, seed_orders }
POST /demo/{public_token}/chat  { message }          → respuesta del bot demo (Anthropic, efímero)
POST /demo/{public_token}/convert                    → crea tenant trial desde la demo (superadmin/sales)
```
> Rate-limit fuerte en `/demo/*`. El stream de pedidos simulados se genera client-side a partir de `seed_orders` (no consume API por cada pop-up).

## G. Copiloto IA (tenant-scoped) — ver doc 06

```
POST /copilot/threads                               → { thread_id }
GET  /copilot/threads/{id}/messages                 → historial
POST /copilot/threads/{id}/message  { content }      → SSE/stream con texto + tool calls
POST /copilot/actions/{action_id}/confirm            → ejecuta acción destructiva pendiente
```

---

## WebSocket (socket.io)

Namespace por defecto. El cliente se conecta con el JWT; el server une al socket a una **room = `tenant_id`**.

| Evento (server→cliente) | Payload | Cuándo |
|---|---|---|
| `order:new` | order completo | Llega webhook nuevo |
| `order:update` | `{id,status}` | Confirm/reject/cambio de estado |
| `copilot:token` | `{thread_id, delta}` | Streaming de respuesta del Copiloto |
| `copilot:action_pending` | `{action_id, summary}` | El Copiloto requiere confirmación |
| `analytics:tick` | resumen ligero | Refresco periódico de KPIs |

**Reglas de robustez (lecciones del Hub):** `autoConnect:false`, `socketRef` estable que nunca se nulifica, CORS origin exacto, reconexión con backoff, unir a room tras `connect` y re-unir tras reconexión.
