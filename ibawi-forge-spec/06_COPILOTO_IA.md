# 06 — Copiloto de Operaciones IA

Un agente dentro del Hub con el que el dueño habla en español natural y que **opera sobre los datos del tenant** mediante herramientas seguras (no SQL libre). Es el diferenciador de retención y ticket alto (plan Pro+).

## Modelo y modo

- **Anthropic API** server-side (FastAPI). Modelo: `claude-sonnet-4` (o el vigente para tool-use con buena relación costo/latencia).
- **Tool-use (function calling)**: el modelo NUNCA toca la DB directo. Solo invoca herramientas allow-listed. El backend ejecuta la herramienta **forzando `tenant_id`** del JWT, no del argumento del modelo.
- Streaming al frontend vía SSE o evento WS `copilot:token`.

## System prompt (base — Fable lo parametriza por tenant)

```
Eres el Copiloto de Operaciones de {business_name} dentro de Ibawi Forge.
Ayudas al dueño/operador a entender y mover su negocio con lenguaje natural,
en español de México, claro y breve. SIEMPRE usas las herramientas para obtener
datos reales; nunca inventas cifras. Si una acción modifica algo o envía mensajes
a clientes, primero RESUMES lo que harás y pides confirmación explícita.
Solo operas sobre el negocio actual; no tienes acceso a otros negocios.
Si te piden algo fuera de tus herramientas, lo dices con honestidad.
Hoy es {today}. Moneda MXN. Zona horaria America/Mexico_City.
```

## Herramientas (definición — Fable las implementa en backend)

| Tool | Tipo | Args (validados) | Acción del backend |
|------|------|------------------|--------------------|
| `get_sales_summary` | lectura | `range` (today/7d/30d/custom), `from?`, `to?` | Agrega `orders` del tenant → totales, ticket promedio, conteo. |
| `top_items` | lectura | `range`, `limit` | Ranking de `catalog_items` por ventas. |
| `list_orders` | lectura | `status?`, `range?`, `q?`, `limit` | Devuelve pedidos (resumen). |
| `export_orders` | lectura→archivo | `range`, `format=xlsx\|csv` | Genera archivo y devuelve link de descarga. |
| `find_inactive_contacts` | lectura | `inactive_days` | Contactos sin pedido en N días. |
| `update_order_status` | **escritura** | `order_id`, `status` | Cambia estado (confirm/reject/done). **Requiere confirmación.** |
| `send_reminder` | **escritura/externa** | `segment` (inactive\|all\|tag), `message_template` | Encola mensajes vía n8n callback/WhatsApp. **Requiere confirmación + límite de volumen.** |
| `create_promo_broadcast` | **escritura/externa** | `audience`, `message`, `schedule?` | Igual que arriba, broadcast. **Requiere confirmación.** |

## Guardrails (no negociables)

1. **Scope de tenant a nivel de herramienta.** El `tenant_id` se inyecta del JWT en cada ejecución; cualquier `tenant_id` en los args del modelo se **ignora**. Imposible consultar otro negocio aunque el prompt lo pida.
2. **Confirmación humana para toda acción no-lectura.** Flujo: el modelo llama la tool de escritura → backend NO ejecuta; crea registro en `copilot_actions` (pending) → emite `copilot:action_pending` con resumen → el usuario confirma en UI → `POST /copilot/actions/{id}/confirm` ejecuta.
3. **Límites de volumen** en `send_reminder`/broadcast (ej. tope diario por plan) para no quemar la cuenta de WhatsApp ni spamear.
4. **Sin SQL arbitrario.** Solo herramientas parametrizadas; queries con parámetros, nunca string interpolation.
5. **Auditoría total.** Toda acción no-lectura queda en `copilot_actions` con args, resultado y `confirmed_by`.
6. **Sin consejo regulado.** En vertical `clinic`, el Copiloto no interpreta datos clínicos ni da consejo médico.
7. **Rate limiting** por usuario/tenant en `/copilot/*`.

## Lazo de ejecución (pseudocódigo backend)

```
def copilot_turn(tenant_id, user, thread_id, user_msg):
    history = load_messages(thread_id)
    set_db_scope(tenant_id)                      # SET app.tenant_id
    resp = anthropic.messages.create(
        model="claude-sonnet-4", system=build_system(tenant), 
        messages=history+[user_msg], tools=TOOL_SCHEMAS, stream=True)
    for block in resp:
        if block.type == "text": stream_to_ws(tenant_id, thread_id, block.delta)
        if block.type == "tool_use":
            if is_write(block.name):
                action = persist_pending_action(tenant_id, user, block)  # NO ejecuta
                emit("copilot:action_pending", summary(action)); pause_until_confirm()
            else:
                result = run_readonly_tool(block.name, sanitize(block.input), tenant_id)
                feed_tool_result(result)         # continúa el lazo con tool_result
    save_messages(thread_id)
```

## Ejemplos de uso (criterios de aceptación)

- "¿Cuánto vendí esta semana?" → `get_sales_summary(7d)` → "Vendiste $X en N pedidos, ticket promedio $Y."
- "Exporta los pedidos de hoy a Excel" → `export_orders(today, xlsx)` → link de descarga.
- "¿Qué se vende más este mes?" → `top_items(30d)`.
- "Manda recordatorio a quien no pide hace 30 días" → `find_inactive_contacts(30)` + `send_reminder(...)` → **pide confirmación** mostrando cuántos contactos y el texto, luego encola.
- "Marca el pedido TICKET-123 como entregado" → `update_order_status` → **confirma** → actualiza + WS `order:update`.
