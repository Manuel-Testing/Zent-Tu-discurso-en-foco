# ROADMAP — Zent — Tu discurso, en foco

Este documento define la evolución planificada del sistema a partir de la versión estable actual (`v1.6.8`).  
Convención de versionado: **Semantic Versioning (`MAJOR.MINOR.PATCH`)** sincronizada entre `package.json`, `README.md`, `AGENTS.md` y este archivo.

---

## v1.0.0 — Base Local Autónoma *(Fundación)*

Plataforma completa lista para operar sin conexión a APIs externas ni claves de pago:
- Identidad y sistema **Zent — Tu discurso, en foco** con interfaz minimalista estilo LMS/Notion.
- **Módulo de Presentaciones B2B (12 Slides):** visor 16:9, editor en línea, modo pantalla completa (`←`, `→`, `Esc`), notas del presentador expandibles y selector rápido de slides.
- **Generadores locales sin API:** creación de presentaciones y guías a partir de formularios guiados o pegado de texto libre.
- **Auditoría y JSON editable:** validación automática de `[PENDIENTE]`, límite de palabras y jerga técnica; editor directo de JSON estricto y exportador a Guion Markdown.
- **Módulo de Guías de Capacitación:** lector limpio para edades 20–70, índice lateral único, cajas de alerta (`💡`, `⚠️`, `✅`, `🎯`), acordeones interactivos para FAQ/Glosario, editor Markdown y exportación a PDF lista para imprimir.
- **Biblioteca y UX:** guardado automático en `localStorage`, buscador global, modo claro/oscuro, limpieza de botones duplicados y botón flotante `?` con guía práctica del sistema.

---

## v1.1.0 — Creación Simple e Interfaz Mejorada *(Completado)*

Objetivo: "de la idea a la presentación en 2 minutos", sin fricción y sin jerga.
- **Traductor local documento → brief comercial:** lee README/Project Brief/notas (`.md`/`.txt`), detecta secciones en español e inglés, traduce jerga técnica a lenguaje de negocio y marca lo ausente como `[PENDIENTE]` sin inventar datos. Compatible con el formato etiquetado `Campo: valor`.
- **Wizard de creación en 3 pasos:** 1) Origen (Subir documento / Formulario / Duplicar una guardada), 2) Revisar brief autocompletado con chips de campos faltantes, 3) Crear las 12 slides.
- **Pantalla de Inicio (dashboard):** accesos rápidos a Nueva presentación / Nueva guía y documentos recientes.
- **Duplicar presentación:** copia exacta (brief + deck) desde la biblioteca o partida de un brief existente desde el wizard.
- **Toasts de confirmación y atajos de teclado:** `←` `→` cambian de slide en el editor, `Home`/`End` al inicio/fin (el modo Presentar ya usaba `←`, `→`, `Esc`).
- **Traductores para guías:** el mismo documento alimenta el brief de la guía (roles, tareas, términos del sistema).

---

## v1.2.0 — Identidad Visual y Exportación de Láminas *(Completado)*

Objetivo: fortalecer la entrega visual al cliente final con activos propios y exportación directa del deck.
- **Activos visuales propios por cliente *(disponible)*:** subir, cambiar y quitar imágenes reales (logotipo, capturas del producto) desde el editor de cada slide; se comprimen localmente y sustituyen al mockup en el editor y en modo Presentar. La imagen viaja con el deck al duplicar, exportar/importar JSON.
- **Exportar Presentación (12 Slides) a PDF apaisado *(disponible)*:** vista de impresión dedicada donde cada slide ocupa exactamente una página horizontal 16:9 (13.33in × 7.5in, salida vectorial), con opción de intercalar páginas de notas del presentador. El PDF se guarda desde el diálogo del navegador con el nombre del producto.

---

## v1.3.0 — Interfaz Amigable y Futurista *(Completado)*

Objetivo: renovar la identidad visual de toda la aplicación para que se vea moderna, cercana y futurista, sin sacrificar claridad ni operación local.
- **Nuevo sistema de diseño «Cristal Aurora» *(disponible)*:** paleta fría de aurora (hielo + violeta + cian), superficies de vidrio esmerilado, degradados en botones y marcas, tipografía Space Grotesk en títulos y micro-animaciones suaves; aplicado a barra lateral, barra superior, tarjetas, buscador, wizard, modales, editor de slides, editor de brief, modo presentación, guía de entrenamiento y vista JSON. Los slides exportados y las impresiones conservan su fidelidad (superficies sólidas y degradados legibles al imprimir).
- **Estados vacíos y detalles con personalidad *(disponible)*:** iconos con degradado, fundidos de entrada, brillo de foco y barra de desplazamiento con degradado, en ambos temas (claro y oscuro).

---

## v1.4.0 — Productividad Comercial e Intercambio *(Completado)*

Objetivo: acelerar la preparación de reuniones repetitivas y el intercambio de archivos entre socios.
- **Personalización rápida por prospecto *(disponible)*:** crea una copia del deck en segundos para un prospecto: reemplaza los marcadores `[EMPRESA]`, `[PRECIO]` y `[OBJECION]` en el brief y las slides, y renombra el título con la empresa.
- **Importar archivos externos (`.json` y `.md`) *(disponible)*:** subir un archivo JSON de presentación o un Guion Markdown exportado por Zent y editarlo visualmente sin copiar y pegar (round-trip completo).
- **Plantillas de Brief por industria LATAM *(disponible)*:** presets editables para Inmobiliaria/PropTech, Salud/Clínicas, Logística/Distribución y Servicios B2B, con marcadores por completar (contenido genérico, sin datos de clientes).

---

## v1.5.0 — Colaboración y Respaldo *(Completado)*

Objetivo: compartir material con prospectos y proteger el trabajo propio, acorde a la naturaleza del producto (herramienta personal, no SaaS; sin servicios de nube obligatorios).
- **Vista de solo lectura para prospectos *(disponible)*:** descarga un archivo HTML portable y autocontenido (sin internet) con las slides en modo lectura — nunca incluye notas del presentador — listo para enviar por WhatsApp o correo.
- **Historial de versiones por deck *(disponible)*:** puntos de control con nombre (máx. 5 por deck) desde la Biblioteca; al restaurar, el estado actual se guarda automáticamente como respaldo.
- **Respaldo manual a archivo *(disponible)*:** exporta todo el trabajo (decks, historial y guía) en un `.json` con marca `zent-backup` y restáuralo combinando sin perder el trabajo actual.

---

## v1.6.0 — Offline e Instalable (PWA) + Pulido de Interfaz *(Completado)*

Objetivo: que la app funcione sin conexión después de la primera visita, se pueda instalar como programa nativo y luzca cuidada en cada detalle.
- **Uso offline e instalable (PWA) *(disponible)*:** Service Worker propio (`public/sw.js`) que cachea el shell, los assets y las fuentes (caché primero, red primero en navegación con respaldo offline); manifest con iconos 192/512 para instalar Zent en PC o móvil como app nativa. Los datos siguen en `localStorage` (100% locales).
- **Pulido de interfaz *(disponible)*:** micro-detalles del sistema «Cristal Aurora» — avisos con fundido, diálogos de confirmación con vidrio, tarjetas con elevación al pasar el cursor y botón de ayuda con brillo.

---

## v1.6.1 — Contenido completo en proyección y PDF *(Completado)*

Objetivo: que ninguna información se corte al proyectar ni al exportar.
- **Auto-ajuste de láminas *(disponible)*:** si el contenido de una slide excede el lienzo 16:9 (títulos largos, subtítulos extensos, muchas objeciones), la escala de la lámina se reduce automáticamente hasta que todo quepa completo — en Presentar, en la vista general y en el PDF exportado se ve exactamente lo mismo, sin cortes.

---

## v1.6.2 — Corrección del auto-ajuste *(Completado)*

- **Escala exacta sin desbordes *(disponible)*:** el auto-ajuste de las láminas usa `transform: scale()` con compensación exacta de ancho/altura — el contenido encoge uniforme, sigue llenando la lámina y no se desborda por los bordes (corrección de la primera implementación con `zoom` CSS).

---

## v1.6.3 — Extracción fiable de briefs en prosa *(Completado)*

- **Briefs narrativos bien extraídos *(disponible)*:** el traductor documento → brief ahora entiende briefs en prosa con secciones numeradas (Tesis, Problema, Solución ofrecida, Diferenciación comercial, Limitaciones, Prioridades, Mensaje final). Corrige la pérdida de viñetas cortas (confundidas con encabezados), el falso positivo de «tesis de inversión» como precio y el título «Brief comercial — X» (el nombre queda «X»). El precio solo se toma del documento si realmente habla de precios: jamás se inventa.

---

## v1.6.4 — Slides de comparación limpias *(Completado)*

- **Tabla y frases de comparación impecables *(disponible)*:** las celdas de la slide «vs la Competencia» se acotan con cortes inteligentes (sin palabras colgantes), las etiquetas cortas («Marca propia: …») se priorizan sobre la prosa narrativa larga y el punto «Frente a soluciones genéricas» compone frases naturales (sin verbos pegados). Regla editorial de listas: con viñetas presentes, la prosa solo aporta etiquetas cortas.

---

## v1.6.5 — El brief basta *(Completado)*

Objetivo: generar → subir capturas → presentar. Sin rellenar lo que el brief ya confirma.
- **El generador agota el documento *(disponible)*:** regla de producto — `[PENDIENTE]` solo para datos que el documento realmente NO trae (precio exacto, clientes/métricas reales) y acciones del usuario (capturas, política de salida de datos). Las exclusiones declaradas («lo que NO incluye») ahora viajan en el brief (`notIncluded`) y alimentan las slides de inversión y comparación; la slide de respaldo se compone con piloto y onboarding del propio modelo de negocio. Con un brief completo, el deck queda con ~5 «por confirmar» y todos son tuyos por naturaleza.

---

## v1.6.6 — Briefs comerciales con encabezados en negrita *(Completado)*

- **Briefs comerciales reales bien extraídos *(disponible)*:** el documento comercial clásico —encabezados en negrita (`**Título**`), subtítulos «huérfanos» que titulan la sección anterior (p. ej. «Fichas comerciales» dentro de «Catálogo»), viñetas de beneficios sin sección propia— ahora se interpreta en vez de colapsar al preámbulo (antes: 42 «por confirmar»; ahora: ~9, y solo por datos ausentes del documento). Las secciones meta («Un producto con potencial comercial») se descartan, las características más descriptivas encabezan la lista y la descripción sale de la prosa inicial real.

---

## v1.6.7 — Menos ruido *(Completado)*

Deuda técnica pagada para que el deck no grite «pendiente» más de la cuenta:
- **Cada dato ausente se marca UNA sola vez *(disponible)*:** el precio ya no se marca en la tabla y en la slide de inversión (solo en la inversión); sin objeciones, el FAQ se resume en un marcador en vez de tres; precio y exclusiones comparten marcador cuando ambos faltan. Un brief sin esos datos deja 5 marcadores (antes 9): capturas, testimonios, condiciones comerciales, FAQ y política de datos. El cierre incluye un checklist único de huecos en texto plano.
- **Pruebas como gate de CI *(disponible)*:** `test:unit` + `test:smoke` + verificación del service worker ahora corren en el deploy y en un check de PR (`ci.yml`) — antes ningún deploy se validaba con pruebas.
- **CACHE_VERSION automática *(disponible)*:** el service worker se estampa con la versión de `package.json` en cada build (antes congelada en v1.5.0).
- **Script de release *(disponible)*:** `npm run release -- X.Y.Z` sincroniza los 6 sitios que mencionan la versión con patrones anclados (sin `sed` ciegos) y recuerda el contenido manual.

---

## v1.6.8 — Bordes limpios *(Completado — versión actual)*

Auditoría completa de la app (suites, baterías de casos límite, revisión estática y runtime) con 8 bugs eliminados:
- **Título desde encabezados *(disponible)*:** los documentos que empiezan con `# Nombre` o `🔥 Nombre` ya detectan el producto (antes quedaba `[PENDIENTE: Nombre]` fantasma). Un encabezado que clasifica como sección («💡 Problema») nunca se traga como título.
- **Auto-ajuste al redimensionar *(disponible)*:** la escala de la slide se re-mide al cambiar el tamaño de la ventana (con throttle de frame).
- **Total de slides dinámico *(disponible)*:** la cabecera ya no dice «/ 12» fijo en decks importados con otra cantidad.
- **JSON blindado *(disponible)*:** «Aplicar JSON» usa el mismo validador de la importación (imágenes solo `data:image/`, tipos normalizados), el HTML de compartir escapa el atributo de imagen y `cta_label` sobrevive al roundtrip export→import.
- **Celdas acotadas *(disponible)*:** el precio largo ya no desborda la tabla de la slide 7 y las features del brief manual se limitan a 22 palabras.
- **Locales unificados *(disponible)*:** fechas en `es-VE` en todas las vistas.

