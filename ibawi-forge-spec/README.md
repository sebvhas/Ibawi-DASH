# IBAWI FORGE — Paquete de Infraestructura para Construcción Autónoma

**Codename del proyecto:** Ibawi Forge (evolución de Ibawi Hub)
**Destinatario:** Claude Fable 5, ejecutándose en Claude Code
**Autor de la especificación:** Ibawi Consultoría Tecnológica — Pachuca, Hidalgo, México
**Versión del spec:** 1.0

---

## Qué es esto

Este paquete contiene **toda la infraestructura de especificación** necesaria para que un agente de construcción (Fable en Claude Code) levante de cero —o sobre el repo existente de Ibawi Hub— la plataforma **Ibawi Forge** sin intervención manual del operador, salvo la inyección de secretos.

No es código terminado. Es el **plano constructivo completo**: visión de negocio, arquitectura, modelo de datos, contratos de API, especificación de los tres módulos diferenciadores, roadmap por fases y, lo más importante, el **PROMPT MAESTRO** (doc 09) que le dice a Fable exactamente qué construir, en qué orden, con qué criterios de aceptación y cómo auto-verificarse.

---

## Cómo se usa con Fable (orden de ejecución)

1. Sube TODA la carpeta `ibawi-forge-spec/` al workspace de Claude Code.
2. Abre el documento **`09_PROMPT_MAESTRO_FABLE.md`** y pega el bloque "PROMPT 0 — Arranque" como primer mensaje a Fable.
3. Fable leerá los docs 01–08 como contexto, generará el plan y empezará por la **Fase 0**.
4. Avanza fase por fase pegando los prompts `PROMPT 1`, `PROMPT 2`, … de ese mismo documento. Cada uno trae sus criterios de aceptación y su checklist de auto-verificación.

> Regla de oro para Fable: **mientras más tediosa y completa sea la tarea, mejor el resultado.** Por eso cada fase está sobre-especificada a propósito.

---

## Índice de documentos

| # | Documento | Para qué sirve |
|---|-----------|----------------|
| 00 | `00_LEEME.md` | Este índice y guía de uso. |
| 01 | `01_VISION_NEGOCIO.md` | Por qué este producto vende, posicionamiento, monetización, KPIs comerciales. |
| 02 | `02_ARQUITECTURA.md` | Stack, topología, multi-tenancy, seguridad, diagrama de sistema. |
| 03 | `03_MODELO_DATOS.md` | Esquema PostgreSQL/Supabase completo (DDL listo + RLS). |
| 04 | `04_CONTRATOS_API.md` | REST, WebSocket y webhook universal (extiende el contrato v1.0 existente). |
| 05 | `05_VERTICAL_PACKS.md` | Formato del Vertical Pack + 3 packs de ejemplo listos. |
| 06 | `06_COPILOTO_IA.md` | Agente de operaciones con Anthropic API, tool-use seguro y guardrails. |
| 07 | `07_GENERADOR_DEMO.md` | Generador de demo instantáneo (el arma de ventas). |
| 08 | `08_ROADMAP_FASES.md` | Plan de construcción por fases con dependencias. |
| 09 | `09_PROMPT_MAESTRO_FABLE.md` | **Los prompts que se pegan a Fable, fase por fase.** |
| — | `scaffold/` | Estructura de carpetas objetivo y archivos semilla (env, configs). |

---

## Principios no-negociables (Fable debe respetarlos siempre)

1. **Multi-tenant por diseño.** Todo dato vive bajo un `tenant_id`. Cero fugas entre clientes (RLS + filtros de aplicación).
2. **Compatibilidad hacia atrás.** El contrato universal de webhooks v1.0 (`external_id`, `customer_name`, `customer_phone`, `type`, `amount`, `detail`) ya está en producción con clientes reales (Lucky Sushi, Magnus). NO se rompe; solo se extiende.
3. **Sistema de marca Ibawi.** Navy `#050D1A`, azul `#0063D3`→`#0066FF`, cyan/eléctrico `#00D4FF`, tipografías Outfit + DM Sans + JetBrains Mono, tema oscuro con glassmorphism y glow cyan. Ver doc 02 §Marca.
4. **Secretos nunca en el código.** Todo va por variables de entorno. Ver `scaffold/.env.example`.
5. **El Copiloto IA nunca ejecuta acciones destructivas sin confirmación** ni accede a datos fuera del tenant activo. Ver doc 06 §Guardrails.

---

## Nota de seguridad para el operador (Ibawi)

Este paquete usa **placeholders** para todos los secretos (`<TENANT_ID>`, `<WEBHOOK_SECRET>`, `<JWT_SECRET>`, `<ANTHROPIC_API_KEY>`, `<SUPABASE_SERVICE_KEY>`). Inyéctalos solo en tu `.env` local / en el panel de variables del hosting. No los pegues en prompts ni los subas al repo.
