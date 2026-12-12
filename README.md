# Zent — Tu discurso, en foco (`v1.0.0`)

Plataforma web interactiva diseñada para crear, editar, proyectar y exportar **presentaciones comerciales B2B de 12 slides** y **guías de capacitación paso a paso** pensadas para clientes y equipos operativos en Latinoamérica.

Funciona **100% de forma local en el navegador** (sin requerir APIs externas ni claves de pago) y guarda automáticamente los cambios y documentos en el almacenamiento local (`localStorage`).

> **Documentación relacionada:**  
> - Hoja de ruta de próximas versiones: [`ROADMAP.md`](./ROADMAP.md)  
> - Guía de continuidad técnica y reglas para agentes de IA: [`AGENTS.md`](./AGENTS.md)

---

## 1. ¿Qué resuelve este sistema?

1. **Estandariza el discurso de ventas B2B (12 Slides obligatorias):**
   Transforma un *brief* comercial en una presentación estructurada de 15 minutos con:
   - Portada, El Problema, La Solución, Cómo Se Ve (Demo), Roles, Características Clave, Comparativa vs. Competencia (tabla de 3 columnas), Prueba Social, Inversión/Precio, Objeciones (formato pregunta → respuesta), Seguridad y Cierre/CTA.
   - Reglas automáticas de calidad: no inventa datos (marca lo faltante como `[PENDIENTE]`), evita jerga técnica innecesaria y valida la longitud de los títulos.
2. **Genera manuales de usuario sin tecnicismos (Guías de Capacitación):**
   Convierte el *brief* operativo de un producto en una guía clara y empática para cualquier persona de 20 a 70 años, dividida por roles (Sección A y Sección B), con pasos físicos exactos (`🎯 Objetivo`, `📋 Pasos`, `💡 Consejo`, `⚠️ Importante`, `✅ Confirmación`), preguntas frecuentes en acordeón, glosario simple y soporte.

---

## 2. Funcionalidades principales (`v1.0.0`)

- **Imágenes reales en las slides:** sube, cambia o quita tu logotipo y capturas del producto desde el editor de cada slide (se comprimen automáticamente) y se ven en el editor y en modo Presentar.
- **Exportar a PDF apaisado:** vista de impresión dedicada con cada slide en su página 16:9 exacta, opcionalmente con páginas de notas del presentador («Guardar como PDF» desde el navegador).
- **Barra lateral colapsable y buscador global:** Navegación rápida desde la pantalla de Inicio (dashboard) entre presentaciones guardadas, creación de nuevos briefs, salida JSON, guía de capacitación y biblioteca de documentos. Incluye duplicar presentaciones, **importar presentaciones `.json`**, toasts de confirmación y atajos de teclado (`←` `→` en el editor).
- **Visor de Presentaciones:**
  - Selector desplegable para saltar a cualquier slide (`01` a `12`) y controles `Anterior / Siguiente`.
  - **Edición en línea** directa sobre cada slide (título, subtítulo, puntos clave, notas del presentador y referencia visual).
  - **Panel expandible** con guion conversacional del presentador y auditoría de reglas en tiempo real.
  - **Modo Presentar (Pantalla Completa)** estilo proyector: la lámina 16:9 se escala para llenar toda la pantalla con tipografía grande y pantalla completa nativa del navegador. Navegación por teclado (`←`, `→`, `Espacio`, `Inicio`/`Fin`), clic y swipe; controles auto-ocultables, notas del presentador en cajón inferior (`N`), vista general de slides (`G`), cronómetro de reunión y barra de progreso.
- **Editor de Brief (Presentaciones y Guías):**
  - Modo **Formulario guiado** o **Documento** (subir `.md`/`.txt` o pegar texto desde WhatsApp/correo/documento).
  - **Traductor local documento → brief:** lee README/Project Brief/notas, traduce jerga técnica a lenguaje comercial (sin API keys) y completa el formulario para revisión.
  - Botón para **limpiar el formulario** y empezar de cero con un cliente nuevo.
- **Salida JSON y Guion Markdown:**
  - Vista de **JSON estricto** lista para copiar o descargar como archivo `.json`.
  - **Editor directo de JSON** con validación de sintaxis para aplicar cambios al instante.
  - Exportación a **Guion Markdown** y panel de auditoría de reglas.
- **Visor de Guías de Capacitación:**
  - Índice lateral fijo único que acompaña la lectura sin duplicar contenidos.
  - Cajas diferenciadas para Consejos (`💡`), Advertencias (`⚠️`) y Confirmaciones (`✅`).
  - **Acordeones interactivos** para Preguntas Frecuentes (FAQ) y Glosario Simple.
  - Edición directa en Markdown y botones para copiar, descargar `.md` o **Exportar a PDF** (listo para imprimir limpio).
- **Ayuda integrada y Modo Claro/Oscuro:**
  - **Botón flotante `?` minimalista** en la esquina inferior derecha que abre una guía práctica rápida sobre cómo usar **Zent** paso a paso.
  - Interruptor único de **Tema Claro/Oscuro** en la barra superior con persistencia automática.
- **Identidad visual «Cristal Aurora»:** fondos con degradados de aurora, paneles de vidrio esmerilado, acentos en degradado violeta-cian, tipografía Space Grotesk en títulos y micro-animaciones suaves, pulida para los temas claro y oscuro — incluyendo editor de slides, guía de entrenamiento y vista JSON, sin afectar la fidelidad de impresión.
- **Eliminación de presentaciones y guías:**
  - Botones de eliminar con **confirmación** en la Biblioteca de presentaciones y en la barra de herramientas de la Guía de Capacitación.
  - La biblioteca puede quedar **vacía** (sin restaurar nada automáticamente), con opción para crear una nueva presentación.
- **Productividad comercial:**
  - **Personalización rápida por prospecto:** crea en segundos una copia del deck para un prospecto: reemplaza los marcadores `[EMPRESA]`, `[PRECIO]` y `[OBJECION]` en el brief y las slides, y renombra el título con la empresa.
  - **Importar archivos externos:** sube un `.json` de presentación o un Guion Markdown `.md` y edítalo visualmente, sin copiar y pegar.
  - **Plantillas de Brief por industria LATAM:** puntos de partida editables para Inmobiliaria/PropTech, Salud/Clínicas, Logística/Distribución y Servicios B2B (contenido genérico con marcadores, sin datos de clientes).
  - La guía eliminada deja un **estado vacío** desde donde puedes crear una nueva desde brief.

---

## 3. Arquitectura y archivos clave

```text
├── package.json                      # Versión v1.0.0 y scripts de ejecución
├── vite.config.ts                    # Configuración Vite con base '/zent/' en build y fallback 404.html
├── .github/workflows/deploy.yml      # Flujo automático de despliegue a GitHub Pages
├── server.ts                         # Servidor Express + Vite (puerto 3000)
├── index.html                        # Documento base, metadatos y tipografías
├── README.md                         # Visión general del sistema (este archivo)
├── AGENTS.md                         # Guía técnica de continuidad e invariantes para IA
├── ROADMAP.md                        # Hoja de ruta versionada (v1.0.0 → v1.5.0)
└── src/
    ├── App.tsx                       # Shell principal (Sidebar, Topbar, Buscador, Vistas, botón '?')
    ├── index.css                     # Estilos Tailwind v4, modo oscuro y estilos de impresión PDF
    ├── types.ts                      # Contratos de datos para Briefs, Slides y Guías
    ├── data/
    │   ├── slideStructure.ts         # Estructura fija de las 12 slides (SLIDE_STRUCTURE_META)
    │   └── defaults.ts               # Plantillas vacías: brief comercial, guía y deck
    ├── utils/
    │   ├── localGenerators.ts        # Generadores locales de presentaciones (12 slides) y guías (Markdown)
    │   └── deckValidation.ts         # Auditoría de reglas ([PENDIENTE], jerga, palabras) y exportadores
    └── components/
        ├── Sidebar.tsx               # Menú lateral colapsable con grupos desplegables
        ├── DropdownMenu.tsx          # Selector desplegable reutilizable
        ├── SlideCanvas.tsx           # Lienzo 16:9 de cada slide y editor en línea
        ├── SlideVisualMockup.tsx     # Esquemas visuales adaptados a cada tipo de slide
        ├── PresentationSlide.tsx     # Lámina de proyección 1280×720 (tipografía grande)
        ├── PresentationMode.tsx      # Proyector a pantalla completa con notas
        ├── BriefEditor.tsx           # Formulario y parser de brief comercial B2B
        ├── JsonExportView.tsx        # Visor/editor de JSON estricto, Markdown y auditoría
        ├── TrainingGuideView.tsx     # Lector web de guías, acordeones FAQ/Glosario y exportador PDF
        ├── SavedDecksView.tsx        # Biblioteca de presentaciones guardadas en el navegador
        └── SystemHelpModal.tsx       # Modal de guía práctica del sistema (botón '?')
```

---

## 4. Cómo ejecutar el proyecto localmente

Requisitos previos: **Node.js 20+** (probado en Node v22).

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar en modo desarrollo (http://localhost:3000)
npm run dev

# 3. Verificar tipos de TypeScript y compilar para producción
npm run lint
npm run build

# 4. Ejecutar versión compilada en producción
NODE_ENV=production npm start
```

---

## 5. Despliegue en GitHub Pages

El proyecto ya está listo para publicarse en **GitHub Pages** sin configuración adicional:

1. **`vite.config.ts`** usa `base: '/zent/'` automáticamente al compilar (`npm run build`) y genera `dist/404.html` como respaldo SPA.
   - Si tu repositorio tiene otro nombre, cambia `'/zent/'` en `vite.config.ts` o usa la variable `VITE_BASE_PATH`.
   - En desarrollo (`npm run dev`), mantiene `'/'` para no afectar la vista previa local.
2. **Despliegue automático incluido (`.github/workflows/deploy.yml`):**
   - Sube el proyecto a GitHub en la rama `main`.
   - En tu repositorio ve a **Settings → Pages → Build and deployment → Source** y selecciona **GitHub Actions**.
   - El flujo compilará el sitio detectando el nombre del repositorio automáticamente y lo publicará.

---

## 6. Limpieza de interfaz y control de calidad

Se unificaron los controles de navegación para evitar botones repetidos en pantalla:
- Se dejó un único botón **Presentar** en la barra superior (eliminando el botón flotante duplicado de pantalla completa).
- Se dejó un único selector de **Tema Claro/Oscuro** en la barra superior (eliminando el duplicado en la barra lateral).
- Se concentraron las subvistas del manual (**Manual Web**, **Editar Markdown**, **Crear desde Brief**) en la barra de la guía para evitar duplicar pestañas con el menú lateral.
- Se dejó un único **Índice de la Guía** en la columna izquierda de lectura.
