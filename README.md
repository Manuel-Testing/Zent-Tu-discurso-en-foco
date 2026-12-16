# Zent — Tu discurso, en foco (`v1.6.8`)

Plataforma web interactiva diseñada para crear, editar, proyectar y exportar **presentaciones comerciales B2B de 12 slides** y **guías de capacitación paso a paso** pensadas para clientes y equipos operativos en Latinoamérica.

Funciona **100% de forma local en el navegador** (sin requerir APIs externas ni claves de pago) y guarda automáticamente los cambios y documentos en el almacenamiento local (`localStorage`).

> **Naturaleza del producto:** Zent es una herramienta **personal de uso comercial interno** — un producto propio para trabajar, no un SaaS ni un sistema que se comercialice. Toda la evolución está pensada para el uso diario de su propietario (crear, presentar y compartir material con prospectos), sin multi-tenant, suscripciones ni servicios de nube obligatorios.

> **Documentación relacionada:**
> - Hoja de ruta versionada: [`ROADMAP.md`](./ROADMAP.md)
> - Guía de continuidad técnica y reglas para agentes de IA: [`AGENTS.md`](./AGENTS.md)

---

## 1. ¿Qué resuelve este sistema?

1. **Estandariza el discurso de ventas B2B (12 Slides obligatorias):**
   Transforma un *brief* comercial en una presentación estructurada de 15 minutos con:
   - Portada, El Problema, La Solución, Cómo Se Ve (Demo), Roles, Características Clave, Comparativa vs. Competencia (tabla de 3 columnas), Prueba Social, Inversión/Precio, Objeciones (formato pregunta → respuesta), Seguridad y Cierre/CTA.
   - Reglas automáticas de calidad: no inventa datos (marca lo faltante como `[PENDIENTE]`), evita jerga técnica innecesaria y valida la longitud de los títulos.
2. **Genera manuales de usuario sin tecnicismos (Guías de Capacitación):**
   Convierte el *brief* operativo de un producto en una guía clara y empática para cualquier persona de 20 a 70 años, dividida por roles (Sección A y Sección B), con pasos físicos exactos (`🎯 Objetivo`, `📋 Pasos`, `💡 Consejo`, `⚠️ Importante`, `✅ Confirmación`), preguntas frecuentes en acordeón, glosario simple y soporte.
3. **Acompaña el ciclo completo de la reunión comercial:**
   Del brief al deck en minutos, personalización por prospecto, proyección estilo sala de juntas y exportación a PDF apaisado para compartir.

---

## 2. Flujo de trabajo típico

1. **Crear:** wizard de 3 pasos (origen → brief → 12 slides) desde un documento, el formulario guiado, una plantilla de industria o duplicando una presentación guardada.
2. **Personalizar:** copia del deck para un prospecto específico (empresa, precio y objeción) en segundos.
3. **Editar:** en línea sobre cada slide, con imágenes reales del producto, auditoría de reglas y edición JSON directa.
4. **Presentar:** modo proyector a pantalla completa con notas del presentador, cronómetro y vista general.
5. **Compartir:** exportar el PDF apaisado (16:9 exacto, con o sin notas) o el HTML de solo lectura, y enviarlo al prospecto tal como se proyectó.
6. **Respaldar:** guardar puntos de control (historial de versiones) y descargar periódicamente un respaldo con todo el trabajo.

---

## 3. Funcionalidades principales

### Crear
- **Wizard de creación en 3 pasos:** 1) Origen (subir documento / formulario / duplicar una guardada), 2) revisar el brief autocompletado con chips de campos faltantes, 3) crear las 12 slides.
- **Traductor local documento → brief:** lee README/Project Brief/notas (`.md`/`.txt`, también pegados desde WhatsApp/correo) — incluidos **briefs en prosa con secciones** (Tesis, Problema, Solución, Diferenciación…) —, traduce jerga técnica a lenguaje comercial (sin API keys) y marca lo ausente como `[PENDIENTE]`, sin inventar datos.
- **Plantillas de Brief por industria LATAM:** puntos de partida editables para Inmobiliaria/PropTech, Salud/Clínicas, Logística/Distribución y Servicios B2B, con marcadores `[NOMBRE DEL PRODUCTO]`, `[EMPRESA]`, `[PRECIO]` y `[OBJECION]` por completar (contenido genérico, sin datos de clientes).
- **Duplicar y personalizar por prospecto:** la Biblioteca crea copias exactas; la **personalización rápida** reemplaza los marcadores `[EMPRESA]`, `[PRECIO]` y `[OBJECION]` en todo el brief y las slides, y renombra el título con la empresa.
- **Importar archivos externos:** subir un `.json` de presentación (Salida JSON o paquete con brief) o un **Guion Markdown `.md`** exportado por Zent, y editarlo visualmente sin copiar y pegar (round-trip completo, con validación estricta).

### Editar
- **Visor/Editor de Presentaciones:** selector de slides (`01`–`12`), edición en línea (título, subtítulo, puntos clave, notas del presentador y referencia visual) y panel expandible con auditoría de reglas en tiempo real (`[PENDIENTE]`, jerga, longitud de títulos).
- **Imágenes reales en las slides:** subir, cambiar o quitar logotipo y capturas del producto desde el editor de cada slide (se comprimen automáticamente a WebP/JPEG) y se ven en el editor y en modo Presentar; la imagen viaja con el deck al duplicar, exportar e importar.
- **Salida JSON y Guion Markdown:** vista de JSON estricto lista para copiar o descargar, editor directo de JSON con validación de sintaxis, exportación a Guion Markdown y panel de auditoría.
- **Atajos de teclado en el editor:** `←` `→` cambian de slide, `Home`/`Fin` van al inicio/fin.

### Presentar
- **Modo Presentar (pantalla completa)** estilo proyector sobre escenario de aurora: la lámina 16:9 se escala a toda la pantalla, con navegación por teclado (`←`, `→`, `Espacio`, `Inicio`/`Fin`), clic y swipe; controles auto-ocultables, notas del presentador en cajón inferior (`N`), vista general de slides (`G`), cronómetro de reunión y barra de progreso.
- **Contenido siempre completo:** cada lámina **auto-ajusta su escala** para que ni un título largo, ni bullets extensos ni muchas objeciones se corten — se ve lo mismo en Presentar, en la vista general y en el PDF exportado.
- **Exportar a PDF apaisado:** vista de impresión dedicada donde cada slide ocupa exactamente una página horizontal 16:9 (13.33in × 7.5in, salida vectorial), con opción de intercalar páginas de notas del presentador. El PDF se guarda desde el diálogo del navegador con el nombre del producto.

### Guías de Capacitación
- **Visor de guías:** índice lateral fijo único, cajas diferenciadas (`🎯`, `📋`, `💡`, `⚠️`, `✅`), acordeones interactivos para FAQ y Glosario, y tipografía pensada para lectores de 20 a 70 años.
- **Edición y exportación:** editor Markdown directo, botones para copiar, descargar `.md` y **Exportar a PDF** listo para imprimir limpio.
- **Traductores para guías:** el mismo documento alimenta el brief operativo de la guía (roles, tareas, términos del sistema).

### Proteger y compartir tu trabajo
- **Historial de versiones:** guarda puntos de control con nombre (ej. «Versión reunión del jueves») desde la Biblioteca y restáuralos cuando quieras; al restaurar, tu estado actual se guarda automáticamente como respaldo.
- **Respaldo manual a archivo:** exporta TODO tu trabajo (presentaciones, historial de versiones y guía) en un solo archivo `.json` que guardas donde quieras (USB, Drive, tu nube personal) y restáuralo en cualquier momento — la restauración combina sin perder tu trabajo actual.
- **HTML de solo lectura para prospectos:** descarga un archivo `.html` portable y autocontenido (sin internet ni instalaciones) con tus slides — sin notas del presentador — listo para enviar por WhatsApp o correo.

### Interfaz y organización
- **Identidad visual «Cristal Aurora»:** fondos con degradados de aurora, paneles de vidrio esmerilado, acentos en degradado violeta-cian, tipografía Space Grotesk en títulos y micro-animaciones suaves, pulida para los temas claro y oscuro — incluyendo editor de slides, guía de entrenamiento y vista JSON, sin afectar la fidelidad de impresión.
- **Pantalla de Inicio (dashboard), barra lateral colapsable y buscador global** entre presentaciones y guías; toasts de confirmación y **botón flotante `?`** con guía práctica del sistema.
- **Modo Claro/Oscuro** con persistencia automática.
- **Uso offline e instalable (PWA):** tras la primera visita, la app funciona **sin conexión** (shell, assets y fuentes cacheados con Service Worker propio) y se **instala como programa nativo** en PC o móvil (icono de escritorio, pantalla completa). Los datos siguen viviendo en tu navegador.
- **Biblioteca local:** abrir, duplicar, personalizar y eliminar presentaciones con confirmación; la biblioteca puede quedar vacía sin restaurar nada automáticamente.

---

## 4. Historial de versiones

| Versión | Hito | Estado |
| --- | --- | --- |
| `v1.0.0` | Base local autónoma: 12 slides, guías de capacitación, auditoría, JSON/Markdown, claro/oscuro | ✅ Fundación |
| `v1.1.0` | Creación simple e interfaz mejorada: traductor documento → brief, wizard de 3 pasos, dashboard, duplicar, atajos y toasts | ✅ Completado |
| `v1.2.0` | Identidad visual y exportación: imágenes reales por slide y PDF apaisado 16:9 con notas opcionales | ✅ Completado |
| `v1.3.0` | Interfaz amigable y futurista: sistema de diseño «Cristal Aurora» | ✅ Completado |
| `v1.4.0` | Productividad comercial: personalización por prospecto, importar `.json`/`.md`, plantillas de industria LATAM | ✅ Completado |
| `v1.5.0` | Colaboración y respaldo de uso personal: historial de versiones, respaldo manual a archivo y HTML de solo lectura para prospectos | ✅ Completado |
| `v1.6.0` | Offline e instalable (PWA con Service Worker) + pulido de interfaz | ✅ Completado |
| `v1.6.1` | Contenido completo en proyección y PDF: auto-ajuste de escala en las láminas (sin cortes) | ✅ Completado |
| `v1.6.2` | Corrección del auto-ajuste: escala exacta (`transform`) sin desbordes horizontales | ✅ Completado |
| `v1.6.3` | Extracción de briefs en prosa fiable: secciones completas, viñetas sin pérdidas y precio nunca inventado | ✅ Completado |
| `v1.6.4` | Slides de comparación limpias: celdas acotadas, etiquetas priorizadas y frases con gramática correcta | ✅ Completado |
| `v1.6.5` | El brief basta: el generador agota el documento antes de pedir datos (solo quedan precio, clientes reales y capturas) | ✅ Completado |
| `v1.6.6` | Briefs comerciales con encabezados en negrita: secciones, subtítulos huérfanos y viñetas de beneficios se interpretan en vez de colapsar (42 → ~9 «por confirmar») | ✅ Completado |
| `v1.6.7` | Menos ruido: cada dato ausente se marca UNA sola vez (9 → 5 marcadores), tests como gate de CI, CACHE_VERSION automática y script de release | ✅ Completado |
| `v1.6.8` | Bordes limpios: 8 bugs de la auditoría eliminados (título desde `#`/emoji, fit al redimensionar, total de slides, JSON validado, cta_label, celdas acotadas, locales) | ✅ Completado |

El detalle de cada hito vive en [`ROADMAP.md`](./ROADMAP.md).

---

## 5. Arquitectura y archivos clave

```text
├── package.json                      # Versión v1.6.8 y scripts de ejecución
├── vite.config.ts                    # Configuración Vite con base '/zent/' en build y fallback 404.html
├── .github/workflows/deploy.yml      # Flujo automático de despliegue a GitHub Pages
├── server.ts                         # Servidor Express + Vite (puerto 3000)
├── index.html                        # Documento base, metadatos y tipografías (Space Grotesk / DM Sans)
├── public/
│   ├── sw.js                         # Service Worker PWA: caché offline (shell, assets, fuentes)
│   ├── manifest.webmanifest          # Manifest de instalación (iconos 192/512, modo standalone)
│   └── icons/                        # Iconos de la app (192, 512 y apple-touch 180)
├── README.md                         # Visión general del sistema (este archivo)
├── AGENTS.md                         # Guía técnica de continuidad e invariantes para IA
├── ROADMAP.md                        # Hoja de ruta versionada (v1.0.0 → v1.6.8)
├── tests/
│   ├── unit/                         # Pruebas unitarias (tsx): round-trip Markdown, respaldo y HTML compartido
│   └── smoke/                        # Suite de humo jsdom: 10 escenarios del flujo completo sobre el build real
└── src/
    ├── main.tsx                      # Punto de entrada de React
    ├── App.tsx                       # Shell principal (Sidebar, Topbar, buscador, vistas lazy, botón '?')
    ├── index.css                     # Sistema «Cristal Aurora» (tokens, vidrio, degradados) + estilos de impresión
    ├── types.ts                      # Contratos de datos para Briefs, Slides y Guías
    ├── data/
    │   ├── slideStructure.ts         # Estructura fija de las 12 slides (SLIDE_STRUCTURE_META)
    │   └── defaults.ts               # Plantillas vacías: brief comercial, guía y deck
    ├── utils/
    │   ├── localGenerators.ts        # Generadores locales deterministas (presentaciones 12 slides + guías MD)
    │   ├── documentTranslator.ts     # Traductor documento → brief (comercial y de guía), sin APIs
    │   ├── deckValidation.ts         # Auditoría de reglas y exportadores (JSON estricto, Guion Markdown)
    │   ├── importValidation.ts       # parseImportedDeck(): validación/normalización de JSON importado
    │   ├── markdownImport.ts         # parseMarkdownScript(): Guion Markdown → deck editable (round-trip .md)
    │   ├── prospecto.ts              # buildProspectoRecord(): copia por prospecto con marcadores
    │   ├── briefTemplates.ts         # Plantillas de Brief por industria LATAM (contenido genérico editable)
    │   ├── backup.ts                 # Respaldo manual: build/parse/merge del trabajo completo (.json)
    │   ├── shareHtml.ts              # HTML portable de solo lectura para prospectos (sin notas privadas)
    │   └── imageCompression.ts       # Compresión local de imágenes de slide (WebP/JPEG, máx. 15 MB)
    └── components/
        ├── Sidebar.tsx               # Menú lateral colapsable con grupos desplegables
        ├── HomeView.tsx              # Pantalla de Inicio (dashboard) con accesos rápidos
        ├── CreationWizard.tsx        # Wizard de creación en 3 pasos (origen → brief → deck)
        ├── BriefEditor.tsx           # Formulario guiado + plantillas de industria + documento → brief
        ├── SavedDecksView.tsx        # Biblioteca de presentaciones (abrir/duplicar/personalizar/versiones/eliminar)
        ├── ProspectoModal.tsx        # Personalización rápida por prospecto (marcadores + renombrado)
        ├── CheckpointsModal.tsx      # Historial de versiones: puntos de control con restaurar/eliminar
        ├── SlideCanvas.tsx           # Lienzo 16:9 de cada slide y editor en línea
        ├── SlideImage.tsx            # Imagen real del producto dentro de una slide
        ├── SlideVisualMockup.tsx     # Esquemas visuales adaptados a cada tipo de slide
        ├── PresentationSlide.tsx     # Lámina de proyección 1280×720 (tipografía grande)
        ├── PresentationMode.tsx      # Proyector a pantalla completa con notas, cronómetro y vista general
        ├── PdfExportView.tsx         # Exportación PDF apaisado: páginas 16:9 exactas ± notas
        ├── JsonExportView.tsx        # Visor/editor de JSON estricto, Guion Markdown y auditoría
        ├── TrainingGuideView.tsx     # Lector web de guías, acordeones FAQ/Glosario y exportador PDF
        ├── SystemHelpModal.tsx       # Modal de guía práctica del sistema (botón '?')
        ├── DropdownMenu.tsx          # Selector desplegable reutilizable
        ├── Toast.tsx                 # Avisos de confirmación
        ├── ConfirmDialog.tsx         # Diálogo de confirmación para acciones destructivas
        └── ErrorBoundary.tsx         # Contención de errores de renderizado
```

---

## 6. Cómo ejecutar el proyecto localmente

Requisitos previos: **Node.js 20+** (probado en Node v22) o **Bun**.

```bash
# 1. Instalar dependencias (bun, recomendado en desarrollo)
bun install
#    Alternativa con npm (las dependencias requieren --legacy-peer-deps):
npm install --legacy-peer-deps

# 2. Iniciar en modo desarrollo (http://localhost:3000)
bun run dev          # o: npm run dev

# 3. Verificar tipos de TypeScript y compilar para producción
bun run lint         # o: npm run lint
bun run build        # o: npm run build

# 4. Ejecutar versión compilada en producción
NODE_ENV=production bun run start   # o: npm start
```

---

## 7. Despliegue en GitHub Pages

El proyecto ya está listo para publicarse en **GitHub Pages** sin configuración adicional:

1. **`vite.config.ts`** usa `base: '/zent/'` automáticamente al compilar (`npm run build`) y genera `dist/404.html` como respaldo SPA.
   - Si tu repositorio tiene otro nombre, cambia `'/zent/'` en `vite.config.ts` o usa la variable `VITE_BASE_PATH`.
   - En desarrollo (`npm run dev`), mantiene `'/'` para no afectar la vista previa local.
2. **Despliegue automático incluido (`.github/workflows/deploy.yml`):**
   - Sube el proyecto a GitHub en la rama `main`.
   - En tu repositorio ve a **Settings → Pages → Build and deployment → Source** y selecciona **GitHub Actions**.
   - El flujo instala con `npm ci --legacy-peer-deps`, corre `npm run lint` y `npm run build`, y publica el sitio detectando el nombre del repositorio automáticamente.

---

## 8. Privacidad, calidad y control de interfaz

- **Datos locales y privacidad:** todo vive en el `localStorage` del navegador. Los datos reales de clientes **nunca** se incorporan al código ni al repositorio (los ejemplos hardcodeados de clientes se eliminaron a petición del propietario).
- **Nunca inventar datos, nunca pedir lo que ya se sabe:** los generadores y traductores agotan el documento antes de marcar `[PENDIENTE]` — con un brief completo solo quedan pendientes los datos que únicamente tú aportas (precio exacto, clientes/métricas reales) y tus acciones (subir capturas). La importación valida y normaliza todo archivo externo (solo imágenes `data:image/*`, JSON estricto, Markdown con estructura conocida).
- **Fidelidad de impresión:** los slides, las páginas del PDF y la guía imprimible conservan superficies sólidas y texto legible; el estilo «Cristal Aurora» (vidrio, degradados) solo se aplica a la interfaz, con reglas de impresión que fuerzan la salida limpia.
- **Higiene de interfaz:** controles unificados para evitar duplicados (un único botón Presentar, un único selector de tema, un único índice de la guía), toasts de confirmación y diálogos de confirmación en acciones destructivas.

---

## 9. Usar offline e instalar la app (PWA)

1. **Primera visita (con internet):** abre la app y queda guardada en caché (aplicación, código, iconos y tipografías).
2. **Después:** funciona **100% sin conexión** — crear, editar, presentar, exportar y respaldar sin internet. Los datos viven en tu navegador (`localStorage`).
3. **Instalar como programa nativo:**
   - **PC (Chrome/Edge):** abre la app y pulsa el ícono de **instalar** en la barra de direcciones (o menú ⋮ → *Instalar Zent*). Queda con icono de escritorio y en ventana propia.
   - **Móvil:** menú del navegador → *Agregar a pantalla de inicio*.
4. **Actualizaciones:** al abrir la app en línea se actualiza sola (red primero en navegaciones); no requiere reinstalar.
5. **Respaldo recomendado:** aunque la app funciona offline, descarga periódicamente un respaldo con **Respaldar todo** y guárdalo fuera del navegador (USB, Drive).
- **Verificación continua:** `tsc --noEmit` (estricto), build de producción y la suite de pruebas incluida en el repositorio:
  - `npm run test:unit` — pruebas unitarias: round-trip del Guion Markdown, respaldo (`zent-backup`) con fusión sin pérdidas y HTML compartido (escaping y privacidad de notas).
  - `npm run test:smoke` (tras `npm run build`) — 10 escenarios de humo jsdom sobre el build real: biblioteca vacía, datos guardados, flujo de creación, imágenes, PDF, importación `.json`/`.md`, personalización por prospecto, plantillas de industria, historial de versiones y respaldo/compartir.
