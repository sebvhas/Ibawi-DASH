# 07 — Generador de Demo Instantáneo (el arma de ventas)

Convierte "no entiendo qué me vendes" en "ya vi mi negocio funcionando". El prospecto escribe nombre + giro → en <2 min tiene un bot con personalidad, un catálogo base y un dashboard con su marca recibiendo pedidos simulados en vivo, todo en un **link compartible**.

## Flujo de extremo a extremo

```
Landing pública (ibawi.mx/demo)
   │  business_name + vertical + (lead_phone/email opcional)
   ▼
POST /demo/generate
   │  1. Anthropic API genera: persona del bot, catálogo verosímil, 6 pedidos semilla
   │  2. guarda en tabla demos con public_token y expires_at (14 días)
   ▼
Redirige a /demo/{public_token}  (dashboard demo, sin login)
   │  - Header con business_name + color de marca inferido
   │  - Stream de pedidos: los seed_orders "llegan" escalonados (timers client-side
   │    + sonido + toast) para simular tiempo real SIN gastar API por pop-up
   │  - Panel de chat: el visitante puede escribir y el bot demo responde
   ▼
CTA "Quiero esto para mi negocio" → captura lead → POST /demo/{token}/convert
   │  crea tenant trial + instala el Vertical Pack del giro (doc 05)
   ▼
Ibawi (sales) recibe el lead y agenda alta real
```

## Generación con Anthropic API (server-side)

**Prompt de generación** (el backend lo arma; salida estricta en JSON, sin markdown):

```
Genera el contenido de una DEMO para "{business_name}", giro "{vertical}", en México.
Responde SOLO JSON válido, sin texto extra, con esta forma:
{
  "persona": { "bot_name": "...", "tone": "...", "greeting": "..." },
  "catalog": [ { "category":"...", "name":"...", "price": <number MXN realista> }, ... 8-12 items ],
  "seed_orders": [ { "customer_name":"...", "customer_phone":"<10 dígitos>",
     "type":"order|appointment", "amount":<number>, "detail": { ... } }, ... 6 items ],
  "tagline": "..."
}
Precios realistas para Pachuca/Hidalgo. Nombres de clientes mexicanos. Sin datos reales de personas.
```

El backend **valida y sanea** el JSON (parse seguro, quita fences ```), aplica defaults si falta algo, y nunca confía ciegamente en la salida.

## Chat demo

`POST /demo/{public_token}/chat` usa la `persona` generada como system prompt + el `catalog` como contexto, responde como el bot del negocio. Stateless por mensaje (se manda el historial corto). Rate-limit estricto y tope de mensajes por demo para controlar costo.

## El "wow" de tiempo real sin quemar API

Los `seed_orders` se entregan al cliente una sola vez (al cargar la demo). El **stream simulado** es client-side: un timer va "soltando" pedidos cada 8–20 s con el mismo toast + sonido + animación del Hub real. Así la demo se siente viva y cuesta ~1 llamada de generación.

## Captura de lead y conversión

- `lead_phone`/`lead_email` opcionales en `/demo/generate`; si no, se piden en el CTA.
- `/demo/{token}/convert` crea `tenants` (status `trial`) + corre `install_pack(vertical)` → el cliente trial ya entra con su dashboard poblado y su flujo n8n generado (placeholders de secret listos para que Ibawi conecte WhatsApp).
- Notifica a Ibawi (correo/Telegram) que hay lead caliente.

## Criterios de aceptación

- De landing a dashboard demo poblado en **< 2 min** y **1 sola** llamada de generación.
- La demo expira a los 14 días (cron/limpieza de `demos` vencidas).
- El link es compartible y no requiere login.
- Convertir una demo deja un tenant trial **funcional y poblado**, no vacío.
- Costo por demo acotado por rate-limit y tope de mensajes de chat.
