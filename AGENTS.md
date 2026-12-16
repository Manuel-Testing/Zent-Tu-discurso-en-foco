# AGENTS.md — Guía de Continuidad para Agentes de IA

**Proyecto:** Zent — Tu discurso, en foco  
**Versión actual:** `v1.6.8`  
**Stack:** React 19 + Vite 8 + Tailwind CSS v4 + TypeScript + Express + Lucide React + Motion

Este documento existe para que cualquier agente de IA o desarrollador que retome el repositorio comprenda de inmediato la arquitectura, las reglas editoriales, las decisiones de diseño ya tomadas y los límites que **no deben romperse**.

**Naturaleza del producto:** herramienta **personal de uso comercial interno** — no es un SaaS ni se comercializa el sistema. Las decisiones de producto deben servir al uso diario de su propietario (crear, presentar y compartir material con prospectos), sin multi-tenant, suscripciones ni servicios de nube obligatorios. El flujo real de trabajo es: crear → personalizar por prospecto → editar → **proyectar en la reunión** → **exportar PDF** para compartir.

---

## 1. Principios Arquitectónicos No Negociables

1. **Operación 100% local (sin claves de API):**
   - El sistema fue diseñado explícitamente para funcionar sin API keys externas ni llamadas a LLMs.
   - Toda generación a partir de *briefs* se realiza de forma determinista en `src/utils/localGenerators.ts`. La lectura de documentos (README/Project Brief/notas → brief comercial u operativo) vive en `src/utils/documentTranslator.ts`, que traduce jerga técnica a lenguaje de negocio y marca lo ausente como `[PENDIENTE]`.
   - **No reintroducir** pantallas de configuración de API keys ni dependencias obligatorias de IA en la nube, salvo que el usuario lo solicite de forma explícita y manteniendo el modo local como predeterminado.

2. **Persistencia en `localStorage` (claves congeladas):**
   Para no romper presentaciones o guías guardadas por el usuario en su navegador, **no renombres** estas claves:
   - `decklatam_saved_decks_v1` → Biblioteca de presentaciones (`SavedDeckRecord[]`). Una lista vacía `[]` es válida (el usuario eliminó todas) y debe persistir así.
   - `decklatam_training_guide_v1` → Guía de capacitación activa (`{ brief, markdown }`). El valor `{ deleted: true }` marca que el usuario eliminó la guía: al recargar debe mostrarse el estado vacío (crear desde brief), **no** restaurar contenido automáticamente.
   - `decklatam_theme_v1` → Preferencia de tema (`"light"` | `"dark"`).
   - `decklatam_checkpoints_v1` → Historial de versiones (`Record<recordId, DeckCheckpoint[]>`, máx. 5 por deck; incluye el punto automático «Antes de restaurar»).

   **Eliminación de documentos:** presentaciones y guías se eliminan desde la Biblioteca (`SavedDecksView`) y la barra de herramientas de la guía (`TrainingGuideView`) respectivamente, siempre tras confirmar con `ConfirmDialog.tsx`. Si se eliminan todas las presentaciones, la app redirige a la Biblioteca y oculta las vistas dependientes del deck (`Presentar`, slides, JSON).

3. **Compatibilidad del servidor (`server.ts`) y GitHub Pages (`vite.config.ts`):**
   - El servidor corre en el puerto `3000` (`PORT` env opcional) montando `vite.middlewares` en desarrollo (`npm run dev`) y sirviendo `dist/` tanto en `/` como en `/zent` en producción (`NODE_ENV=production node server.ts`).
   - En `vite.config.ts`, `base` usa `process.env.VITE_BASE_PATH || (command === 'build' ? '/zent/' : '/')` para que los builds estáticos funcionen en GitHub Pages (`/zent/`) sin romper `npm run dev` en `/`, y copia `dist/index.html` a `dist/404.html`.
   - **Usa sintaxis TypeScript borrable (erasable TS)** en `server.ts` para que Node 22+ pueda ejecutarlo directamente con `node server.ts` sin transpilación previa. No usar `enum`, *parameter properties* ni *namespaces* en `server.ts`.

4. **Tailwind CSS v4 y Modo Oscuro:**
   - `src/index.css` importa Tailwind con `@import "tailwindcss";` e incluye `@custom-variant dark (&:where(.dark, .dark *));`.
   - **No elimines** `@custom-variant dark`; sin esa línea el toggle de tema en `<html>` deja de aplicar clases `dark:*`.
   - La impresión a PDF de guías depende de `.no-print` y `.print-container` definidos en `@media print` dentro de `src/index.css`.

5. **Integridad de plataforma (`metadata.json`):**
   - No modificar ni renombrar `metadata.json` (la marca visible para el usuario **Zent — Tu discurso, en foco** vive en `index.html`, `package.json`, componentes UI y documentación).
   - **Versiones sincronizadas:** al cambiar la versión, actualizar `package.json`, el encabezado de `README.md`, la intro de `ROADMAP.md`, el encabezado de `AGENTS.md`, la fila del historial de `README.md` y la constante `APP_VERSION` del pie de `Sidebar.tsx` (chip visible para el usuario).

6. **Higiene de interfaz (sin controles ni índices duplicados):**
   - Un solo botón **Presentar** en la barra superior (`src/App.tsx`). No volver a agregar botones flotantes duplicados de pantalla completa.
   - Un solo toggle de **Tema Claro/Oscuro** en la barra superior (no duplicar en `Sidebar.tsx`).
   - Un solo enlace a **Guía de Uso** en `Sidebar.tsx`; las subvistas (`Manual Web`, `Editar Markdown`, `Crear desde Brief`) viven dentro de `TrainingGuideView.tsx`.
   - Un solo **Índice lateral** en el lector de guías: `TrainingGuideView.tsx` omite intencionalmente el bloque `## 2. Índice Interactivo` del cuerpo para evitar doble índice a izquierda y derecha.
   - El botón flotante minimalista `?` (`fixed bottom-6 right-6`) en `src/App.tsx` abre `SystemHelpModal.tsx` con la guía práctica del sistema y se oculta en impresión (`.no-print`).
7. **Offline (PWA):**
   - `public/sw.js` cachea el shell, los assets con hash y las fuentes de Google (caché primero; red primero en navegación con respaldo offline). **INVARIANTE:** al cambiar estructuralmente los assets estáticos o el SW, subir `CACHE_VERSION`.
   - El registro (`src/main.tsx`) ocurre **solo en producción** (`import.meta.env.PROD`) y con guarda `'serviceWorker' in navigator`: jamás interferir con el HMR de Vite ni romper entornos sin SW (jsdom).
   - `public/manifest.webmanifest` + `public/icons/` (192/512/apple-touch) habilitan la instalación como app nativa. Los iconos son assets estáticos: no regenerarlos salvo cambio de identidad.

---

## 2. Mapa Completo del Código

```text
├── package.json                      # Versión semántica (1.6.8) y scripts dev/build/lint/start
├── vite.config.ts                    # Base '/zent/' para GitHub Pages en build y copia de 404.html
├── .github/workflows/deploy.yml      # GitHub Actions para compilar y publicar en GitHub Pages
├── server.ts                         # Servidor Express + Vite (puerto 3000, erasable TS)
├── index.html                        # Título "Zent — Tu discurso, en foco", meta tags, manifest PWA y Google Fonts
├── public/
│   ├── sw.js                         # Service Worker PWA: caché offline (shell, assets, fuentes)
│   ├── manifest.webmanifest          # Manifest de instalación (iconos 192/512, standalone)
│   └── icons/                        # Iconos de la app (192, 512 y apple-touch 180)
├── README.md                         # Documentación ejecutiva del sistema
├── AGENTS.md                         # Este documento de continuidad técnica
├── ROADMAP.md                        # Hoja de ruta versionada de mejoras
├── tests/
│   ├── unit/                         # Pruebas unitarias (tsx): round-trip Markdown, respaldo zent-backup, HTML compartido
│   └── smoke/                        # Suite de humo jsdom (run.mjs + smoke.mjs): 10 escenarios sobre dist/
└── src/
    ├── main.tsx                      # Punto de entrada React
    ├── index.css                     # Tailwind v4, sistema «Cristal Aurora» (vidrio/degradados), dark y @media print
    ├── types.ts                      # Contratos TS: ProductBrief, PresentationDeck, SlideData, TrainingGuide*
    ├── App.tsx                       # Shell LMS/Notion: Sidebar, Topbar, buscador global, vistas (lazy/Suspense) y botón '?'
    ├── data/
    │   ├── slideStructure.ts         # SLIDE_STRUCTURE_META: estructura fija de las 12 slides
    │   └── defaults.ts               # Plantillas vacías: EMPTY_GUIDE_BRIEF, EMPTY_PRODUCT_BRIEF y EMPTY_DECK
    ├── utils/
    │   ├── localGenerators.ts        # Parsers y generadores locales deterministas (slides + guías MD)
    │   ├── documentTranslator.ts     # Traductor local documento→brief comercial/operativo (ES/EN, sin jerga)
    │   ├── imageCompression.ts       # compressImageFile(): imágenes del cliente → data URL comprimida (1280px, WebP)
    │   ├── importValidation.ts       # parseImportedDeck(): validación/normalización de JSON importado
    │   ├── markdownImport.ts        # parseMarkdownScript(): Guion Markdown → deck editable (round-trip .md)
    │   ├── prospecto.ts             # buildProspectoRecord(): copia por prospecto con marcadores [EMPRESA]/[PRECIO]/[OBJECION]
    │   ├── briefTemplates.ts        # Plantillas de Brief por industria LATAM (contenido genérico editable)
    │   ├── backup.ts                # Respaldo manual: build/parse/merge del trabajo completo (marca zent-backup)
    │   ├── shareHtml.ts             # HTML portable solo lectura para prospectos (NUNCA incluye notas ni visual_hint)
    │   └── deckValidation.ts         # auditDeck(), toStrictOutputJson() y toMarkdownScript()
    └── components/
        ├── Sidebar.tsx               # Menú lateral colapsable con acordeones (Inicio, Presentaciones, Guías, Biblioteca)
        ├── DropdownMenu.tsx          # Selector desplegable accesible para saltar entre slides 01..12
        ├── SlideCanvas.tsx           # Lienzo 16:9 del editor, tabla comparativa Slide 7, Q&A Slide 10, editor inline
        ├── SlideVisualMockup.tsx     # Esquemas visuales dedicados por número de slide (1..12)
        ├── SlideImage.tsx            # Zona visual con imagen real del cliente (sustituye al mockup)
        ├── PresentationSlide.tsx     # Lámina de proyección 1280×720 con auto-ajuste de escala (nunca corta contenido; Presentar/vista/PDF)
        ├── PresentationMode.tsx      # Modo proyector: slide escalado a pantalla, FS nativa, clic/swipe, notas, vista general, cronómetro
        ├── PdfExportView.tsx         # Exportación PDF apaisado: páginas 16:9 exactas (13.33in × 7.5in) ± páginas de notas
        ├── HomeView.tsx              # Pantalla de Inicio: CTAs de creación y documentos recientes
        ├── CreationWizard.tsx        # Wizard 3 pasos: Origen (documento/formulario/duplicar) → revisar brief → crear
        ├── BriefEditor.tsx           # Formulario guiado + plantillas de industria + subir/pegar documento → documentTranslator → generateLocalPresentationDeck
        ├── Toast.tsx                 # Aviso flotante de confirmación (crear/duplicar/eliminar)
        ├── JsonExportView.tsx        # Visor/Editor JSON estricto, exportador Markdown y auditoría de reglas
        ├── TrainingGuideView.tsx     # Lector web de guías, acordeones FAQ/Glosario, editor MD e impresión PDF
        ├── SavedDecksView.tsx        # Biblioteca local de presentaciones guardadas (abrir/duplicar/personalizar/versiones/eliminar)
        ├── ProspectoModal.tsx        # Personalización rápida por prospecto: marcadores [EMPRESA]/[PRECIO]/[OBJECION] + renombrado
        ├── CheckpointsModal.tsx      # Historial de versiones: puntos de control con restaurar/eliminar
        ├── ConfirmDialog.tsx         # Modal reutilizable de confirmación para acciones destructivas
        ├── ErrorBoundary.tsx         # Red de seguridad global: errores de ejecución → mensaje claro (nunca pantalla en blanco)
        └── SystemHelpModal.tsx       # Modal de guía práctica accionado por el botón flotante '?'
```

---

## 3. Reglas Editoriales y de Negocio

### A. Módulo 1 — Presentaciones Comerciales B2B (12 Slides)
- **Estructura fija obligatoria (1 a 12):**
  1. Portada
  2. El Problema
  3. La Solución
  4. Cómo Se Ve (Demo)
  5. Roles / Usuarios
  6. Características Clave
  7. vs la Competencia (tabla de 3 columnas: *Lo que haces hoy*, *Lo que otros hacen*, *Lo que este producto hace*)
  8. Prueba Social / Demo en Vivo
  9. Inversión / Precio
  10. Objeciones (formato `Pregunta → Respuesta`)
  11. Seguridad y Confianza
  12. Cierre / Siguiente Paso (CTA)
- **Reglas auditadas automáticamente por `auditDeck()` (`src/utils/deckValidation.ts`):**
  - Nunca inventar datos: cualquier campo ausente en el brief debe quedar marcado literalmente como `[PENDIENTE]`.
  - Límite de título: máximo **8 palabras** en slides 1–11 y máximo **5 palabras** en slide 12.
  - Cero jerga técnica no solicitada (`API`, `backend`, `multi-tenant`, `SaaS`, `frontend`, `webhook`, `endpoint`, `microservicios`, `SQL`, `cloud`, `token`, `JWT`, `SDK`).
  - Cada slide requiere `subtitulo`, `bullets` (2–4), `notaPresentador` y `visualHint`.
  - **Regla `[PENDIENTE]` (invariante de producto):** el generador debe agotar el brief antes de marcar datos pendientes. `[PENDIENTE]` solo para lo que el documento realmente NO trae (precio exacto, clientes/métricas reales) y acciones del usuario (subir capturas, política de salida de datos). Nunca repetir el mismo marcador en notas/guía visual; las exclusiones declaradas viajan en `ProductBrief.notIncluded`.
- **Salida JSON estricta:**
  - Generada por `toStrictOutputJson()` y editable manualmente desde la pestaña **Salida JSON** mediante el botón **Editar JSON** con validación de sintaxis en tiempo real.

### B. Módulo 2 — Guías de Capacitación (8 Secciones)
- **Audiencia objetivo:** personas de 20 a 70 años sin perfil técnico.
- **Formato obligatorio:**
  - `#` Título amigable y bienvenida breve.
  - `## 3. Sección de Roles` (división clara entre Rol 1 y Rol 2).
  - `## 4. Sección A: Guía del [Rol 1]` y `## 5. Sección B: Guía del [Rol 2]` con bloques `🎯`, `📋`, `💡`, `⚠️`, `✅`.
  - `## 6. Preguntas Frecuentes (FAQ)` → renderizado automáticamente como **acordeones interactivos**.
  - `## 7. Glosario Simple` → renderizado automáticamente como **acordeones interactivos**.
  - `## 8. Soporte y Contacto`.
- El parser de `TrainingGuideView.tsx` depende de estos encabezados y emojis para aplicar cajas de alerta, pasos numerados y acordeones. Cualquier generador futuro debe respetar exactamente estas convenciones Markdown.

---

## 4. Comandos de Verificación Obligatorios

Antes de cerrar cualquier cambio en el código fuente:

> **Importante:** `tsconfig.json` tiene `"strict": true`. Accesos a valores potencialmente nulos (p. ej. `activeRecord.id` cuando `activeRecord` puede ser `null`) **fallan el lint** — no los elijas con `!` sin verificar; usa optional chaining (`?.`) o guards. La app también está envuelta en `ErrorBoundary` (nunca debe mostrarse una pantalla en blanco).

```bash
npm run lint     # Ejecuta tsc --noEmit (verificación estricta de tipos)
npm run build    # Compila el cliente Vite en dist/
npm run dev      # Levanta Express + Vite en http://localhost:3000
npm run test:unit   # Pruebas unitarias (tsx): round-trip Markdown, respaldo, HTML compartido
npm run test:smoke  # Suite de humo jsdom (requiere build previo): 10 escenarios del flujo completo
```

**Notas de la suite de humo (`tests/smoke/`):** corre el bundle de producción dentro de jsdom (un escenario por proceso, globals `FileReader`/`File`/`Blob` + stubs de `ResizeObserver`, `matchMedia` y `URL.createObjectURL`). Al agregar features con UI, añadir/actualizar escenarios en `tests/smoke/smoke.mjs` y registrar el nombre en `tests/smoke/run.mjs`.
