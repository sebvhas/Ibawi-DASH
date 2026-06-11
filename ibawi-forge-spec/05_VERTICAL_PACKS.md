# 05 — Vertical Packs (motor de entrega)

Un **Vertical Pack** es el ADN de un giro de negocio empaquetado y reinstalable. Instalarlo en un tenant configura: dashboard, bot, flujo n8n, datos semilla y textos comerciales. Esto es lo que baja la entrega de semanas a horas.

## Formato del Pack (JSON, guardado en `vertical_packs.spec`)

```json
{
  "key": "restaurant.v1",
  "vertical": "restaurant",
  "name": "Restaurante / Comida a domicilio",
  "version": "1.0",
  "dashboard": {
    "order_type": "order",
    "kanban_columns": ["pending","confirmed","done"],
    "detail_fields": ["address","payment_method","items","raw_ticket"],
    "kpis": ["orders","revenue","avg_ticket"],
    "emoji": "🍣"
  },
  "bot": {
    "persona_template": "Eres {bot_name}, el asistente de {business_name}, un restaurante. Tono cálido, eficiente, mexicano. Tu trabajo: tomar pedidos, sugerir, confirmar dirección y método de pago, y NUNCA inventar precios — usa solo el catálogo. Regla de oro: ningún precio en el prompt, todos vienen del catálogo.",
    "capabilities": ["tomar_pedido","sugerir_productos","calcular_total","confirmar_direccion"],
    "guardrails": ["no inventar precios","detectar fin de semana para tiempos de entrega","stripping de sufijo de proteína en rolls de precio fijo"]
  },
  "n8n_template": {
    "description": "Flujo base: trigger WhatsApp → agente IA → guardar ticket → notificar cocina (Telegram) → webhook Ibawi Forge.",
    "nodes_summary": ["WhatsApp Trigger","AI Agent (GPT-4.1)","Simplificar ticket","Guardar datos (PG)","Telegram Cocina","Mapear para Ibawi Hub (Set)","Enviar a Ibawi Hub (HTTP)"],
    "hub_mapping": {
      "external_id": "={{ $('Guardar datos').item.json.ticket_id }}",
      "customer_name": "={{ $json.cliente_nombre }}",
      "customer_phone": "={{ $json.telefono }}",
      "type": "order",
      "amount": "={{ $json.total }}",
      "detail.address": "={{ $json.direccion_entrega }}",
      "detail.payment_method": "={{ $json.metodo_pago }}",
      "detail.items": "={{ $json.items }}"
    }
  },
  "seed": {
    "catalog": [
      {"category":"Rolls","name":"Roll California","price":120},
      {"category":"Rolls","name":"Roll Empanizado","price":135},
      {"category":"Entradas","name":"Edamame","price":55},
      {"category":"Bebidas","name":"Té helado","price":35}
    ],
    "sample_orders": 6
  },
  "copywriting": {
    "tagline": "Tu sushi, pedido por WhatsApp, listo en tu tablero.",
    "demo_pitch": "Mira los pedidos llegar en vivo a tu pantalla, con dirección y total ya calculados."
  }
}
```

## Cómo el Pack Provisioner instala (algoritmo, lo implementa Fable)

```
install_pack(tenant_id, pack_key, config):
  1. cargar pack de vertical_packs por key
  2. tenant.vertical = pack.vertical; aplicar dashboard config (detail_fields, kanban, kpis, emoji)
  3. seed catalog_items desde pack.seed.catalog (merge con config overrides)
  4. generar sample_orders (solo en trial/demo) para que el dashboard no esté vacío
  5. construir el prompt del bot: persona_template con {business_name},{bot_name} resueltos
  6. generar el JSON del flujo n8n a partir de n8n_template + hub_mapping,
     inyectando <TENANT_ID> y <WEBHOOK_SECRET> como placeholders a configurar
  7. registrar en tenant_packs (status=active)
  8. devolver: { bot_prompt, n8n_flow_json, dashboard_config, checklist_manual }
```

> El paso 6 reutiliza la lógica de la **skill `n8n-ibawi-hub-integrator`** ya existente (mapper Set + HTTP Request, `continueOnFail:true`, placeholders TENANT_ID/SECRET/CALLBACK_URL). Fable debe portar esa lógica al backend como servicio reutilizable.

## Packs que deben venir de fábrica (mínimo 3 para el MVP)

### 1. `restaurant.v1` (ejemplo completo arriba) — base: Lucky Sushi/Suki
- `type: order`, detalle con address/payment_method/items.

### 2. `barbershop.v1` — citas
```json
{
  "key":"barbershop.v1","vertical":"barbershop","name":"Barbería / Estética",
  "dashboard":{"order_type":"appointment","kanban_columns":["pending","confirmed","done"],
    "detail_fields":["datetime","service","staff"],"kpis":["appointments","revenue"],"emoji":"💈"},
  "bot":{"persona_template":"Eres {bot_name} de {business_name}. Agendas citas: pides servicio, día/hora y barbero preferido. Detectas horario laboral y evitas domingos si está cerrado.",
    "capabilities":["agendar_cita","elegir_servicio","elegir_staff"]},
  "n8n_template":{"hub_mapping":{"type":"appointment","detail.datetime":"={{ $json.fecha_hora }}","detail.service":"={{ $json.servicio }}","detail.staff":"={{ $json.barbero }}","amount":"={{ $json.precio }}"}},
  "seed":{"catalog":[{"category":"Servicios","name":"Corte","price":120},{"category":"Servicios","name":"Corte + barba","price":180},{"category":"Servicios","name":"Afeitado clásico","price":100}],"sample_orders":4},
  "copywriting":{"tagline":"Citas por WhatsApp, agenda en vivo.","demo_pitch":"Tus citas aparecen en el tablero con servicio, barbero y hora."}
}
```

### 3. `clinic.v1` — citas médicas (base: experiencia Olyra/Hospital)
```json
{
  "key":"clinic.v1","vertical":"clinic","name":"Clínica / Consultorio",
  "dashboard":{"order_type":"appointment","kanban_columns":["pending","confirmed","done"],
    "detail_fields":["datetime","service","patient_notes"],"kpis":["appointments","conversations"],"emoji":"🩺"},
  "bot":{"persona_template":"Eres {bot_name}, recepción virtual de {business_name}. Agendas consultas, pides motivo general (sin diagnosticar) y confirmas datos. NUNCA das consejo médico ni diagnóstico; ante urgencias, indicas llamar a emergencias.",
    "capabilities":["agendar_consulta","confirmar_datos"],
    "guardrails":["no diagnosticar","no recomendar medicación","derivar urgencias","aviso de responsabilidad médica"]},
  "n8n_template":{"hub_mapping":{"type":"appointment","detail.datetime":"={{ $json.fecha_cita }}","detail.service":"={{ $json.tipo_consulta }}","amount":0}},
  "seed":{"catalog":[{"category":"Consultas","name":"Consulta general","price":600},{"category":"Consultas","name":"Seguimiento","price":400}],"sample_orders":3},
  "copywriting":{"tagline":"Agenda de pacientes por WhatsApp.","demo_pitch":"Las citas llegan al tablero con fecha y motivo, sin saturar el teléfono."}
}
```

> Packs futuros (la librería que crea el foso): `school.v1` (base Magnus/Colegio Alejandro Magno — citas + entrega de PDF), `services.v1` (cotizaciones genéricas, `type: quote`), `callcenter.v1` (base Mexline). Cada cliente entregado debe destilarse en un pack reusable.
