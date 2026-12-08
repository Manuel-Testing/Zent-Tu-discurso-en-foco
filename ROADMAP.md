# ROADMAP — Zent — Tu discurso, en foco

Este documento define la evolución planificada del sistema a partir de la versión estable actual (`v1.0.0`).  
Convención de versionado: **Semantic Versioning (`MAJOR.MINOR.PATCH`)** sincronizada entre `package.json`, `README.md`, `AGENTS.md` y este archivo.

---

## v1.0.0 — Base Local Autónoma *(Versión Actual)*

Plataforma completa lista para operar sin conexión a APIs externas ni claves de pago:
- Identidad y sistema **Zent — Tu discurso, en foco** con interfaz minimalista estilo LMS/Notion.
- **Módulo de Presentaciones B2B (12 Slides):** visor 16:9, editor en línea, modo pantalla completa (`←`, `→`, `Esc`), notas del presentador expandibles y selector rápido de slides.
- **Generadores locales sin API:** creación de presentaciones y guías a partir de formularios guiados o pegado de texto libre.
- **Auditoría y JSON editable:** validación automática de `[PENDIENTE]`, límite de palabras y jerga técnica; editor directo de JSON estricto y exportador a Guion Markdown.
- **Módulo de Guías de Capacitación:** lector limpio para edades 20–70, índice lateral único, cajas de alerta (`💡`, `⚠️`, `✅`, `🎯`), acordeones interactivos para FAQ/Glosario, editor Markdown y exportación a PDF lista para imprimir.
- **Biblioteca y UX:** guardado automático en `localStorage`, buscador global, modo claro/oscuro, limpieza de botones duplicados, botón flotante `?` con guía práctica del sistema y caso precargado de **CatastraVE**.

---

## v1.1.0 — Identidad Visual y Exportación de Láminas

Objetivo: fortalecer la entrega visual al cliente final con activos propios y exportación directa del deck.
- **Exportar Presentación (12 Slides) a PDF apaisado:** vista de impresión dedicada donde cada slide ocupa exactamente una página horizontal 16:9 (opcionalmente con o sin notas del presentador).
- **Activos visuales propios por cliente:** carga local de logotipo e imágenes reales (screenshots del producto) para incrustar en Slide 1 (Portada), Slide 4 (Demo) y Slide 8 (Prueba Social).
- **Restaurar datos base:** acción segura en Biblioteca/Guía para restablecer el ejemplo de CatastraVE sin borrar otras presentaciones guardadas.

---

## v1.2.0 — Productividad Comercial e Intercambio

Objetivo: acelerar la preparación de reuniones repetitivas y el intercambio de archivos entre socios.
- **Duplicar / Clonar presentación por prospecto:** crear una copia de un deck existente en un clic para personalizar precio, objeciones y nombre de empresa en segundos.
- **Importar archivos externos (`.json` y `.md`):** subir un archivo JSON de presentación o un manual Markdown generado previamente para editarlo visualmente sin copiar y pegar.
- **Plantillas de Brief por industria LATAM:** presets iniciales para Inmobiliaria/PropTech, Salud/Clínicas, Logística/Distribución y Servicios B2B.

---

## v1.3.0 — Colaboración y Respaldo Opcional en la Nube

Objetivo: permitir que equipos de ventas compartan presentaciones y mantengan sincronización entre dispositivos cuando así lo decidan.
- **Respaldo multi-dispositivo opcional:** sincronización bajo demanda manteniendo la operación local como respaldo inmediato.
- **Enlaces de solo lectura para prospectos:** modo compartir para enviar una presentación o guía de capacitación lista para revisar desde el navegador.
- **Historial de versiones por deck:** guardar puntos de control antes de reuniones importantes.

---

## v1.4.0 — Asistencia Inteligente Opcional

Objetivo: sumar capacidades generativas avanzadas sin comprometer la autonomía sin conexión.
- **Redacción asistida opcional:** mejora de objeciones, adaptación de tono por cargo del decisor (Gerencia vs. Operación) y traducción automática entre español neutro y variantes regionales, siempre manteniendo el motor local `v1.0.0` disponible sin API keys.
