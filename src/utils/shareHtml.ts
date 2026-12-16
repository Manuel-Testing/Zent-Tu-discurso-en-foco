import { ComparisonRow, PresentationDeck, SlideData } from '../types';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderTable(rows: ComparisonRow[], productName: string): string {
  const head = `<tr><th>Criterio</th><th>Lo que haces hoy</th><th>Otras opciones</th><th>${escapeHtml(productName)}</th></tr>`;
  const body = rows
    .map(
      (r) =>
        `<tr><td>${escapeHtml(r.criteria)}</td><td>${escapeHtml(r.today)}</td><td>${escapeHtml(r.others)}</td><td class="hl">${escapeHtml(r.product)}</td></tr>`
    )
    .join('');
  return `<table>${head}${body}</table>`;
}

function renderSlide(slide: SlideData, productName: string, index: number): string {
  const bullets =
    slide.bullets.length > 0
      ? `<ul>${slide.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
      : '';
  const table =
    slide.comparison_rows && slide.comparison_rows.length > 0
      ? renderTable(slide.comparison_rows, productName)
      : '';
  const image = slide.image
    ? `<img class="shot" src="${escapeHtml(slide.image)}" alt="Imagen del producto" />`
    : '';
  const subtitle = slide.subtitle ? `<p class="sub">${escapeHtml(slide.subtitle)}</p>` : '';
  return `
  <section class="slide${index === 0 ? ' cover' : ''}">
    <div class="badge">${String(slide.order).padStart(2, '0')}</div>
    <h2>${escapeHtml(slide.title)}</h2>
    ${subtitle}
    ${image}
    ${bullets}
    ${table}
  </section>`;
}

/**
 * Genera un archivo HTML portable, autocontenido (sin JS ni recursos externos)
 * con las slides de la presentación en modo solo lectura, pensado para enviar
 * a prospectos. No incluye notas del presentador ni referencias visuales.
 */
export function buildShareHtml(deck: PresentationDeck): string {
  const { presentation, slides } = deck;
  const slidesHtml = slides.map((s, i) => renderSlide(s, presentation.product, i)).join('\n');
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(presentation.title)}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    background: #070b18;
    background-image:
      radial-gradient(60rem 40rem at 85% -10%, rgba(112, 86, 220, 0.30), transparent 60%),
      radial-gradient(50rem 36rem at -10% 110%, rgba(34, 211, 238, 0.14), transparent 60%);
    background-attachment: fixed;
    color: #e8ecfa;
    padding: 32px 16px 48px;
  }
  header { max-width: 960px; margin: 0 auto 28px; text-align: center; }
  header h1 {
    font-size: clamp(22px, 4vw, 34px);
    background: linear-gradient(120deg, #a89cf5, #c9c2ff 45%, #67e8f9);
    -webkit-background-clip: text; background-clip: text; color: transparent;
    letter-spacing: -0.01em;
  }
  header p { margin-top: 8px; color: #aebbe0; font-size: 14px; }
  main { max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
  .slide {
    position: relative;
    aspect-ratio: 16 / 9;
    background: linear-gradient(150deg, #141a33 0%, #1b1540 55%, #241a52 100%);
    border: 1px solid rgba(168, 156, 245, 0.28);
    border-radius: 18px;
    padding: clamp(20px, 4.2%, 44px);
    overflow: hidden;
    box-shadow: 0 24px 60px -28px rgba(0, 0, 0, 0.65);
    display: flex; flex-direction: column; justify-content: center; gap: 2.2%;
  }
  .slide.cover { background: linear-gradient(150deg, #1b1540 0%, #2b2166 55%, #134a5e 100%); }
  .badge {
    position: absolute; top: 18px; right: 22px;
    font-size: 12px; letter-spacing: 0.14em; color: #8b7ce8; font-weight: 600;
  }
  .slide h2 { font-size: clamp(18px, 3.4vw, 30px); line-height: 1.14; letter-spacing: -0.01em; color: #ffffff; }
  .slide .sub { font-size: clamp(13px, 2vw, 18px); color: #c9c2ff; }
  .slide ul { list-style: none; display: flex; flex-direction: column; gap: 2.4%; }
  .slide li {
    font-size: clamp(12px, 1.9vw, 17px); line-height: 1.45; color: #e8ecfa;
    padding-left: 22px; position: relative;
  }
  .slide li::before {
    content: ""; position: absolute; left: 0; top: 0.52em;
    width: 9px; height: 9px; border-radius: 999px;
    background: linear-gradient(135deg, #7c5ce0, #22b8d4);
  }
  .slide .shot {
    max-width: 46%; max-height: 42%; object-fit: cover; align-self: flex-end;
    border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.18);
  }
  .slide table { width: 100%; border-collapse: collapse; font-size: clamp(10px, 1.55vw, 14px); }
  .slide th, .slide td {
    border: 1px solid rgba(168, 156, 245, 0.3); padding: 1% 1.6%;
    text-align: left; color: #e8ecfa;
  }
  .slide th { background: rgba(124, 92, 224, 0.24); color: #ffffff; }
  .slide td.hl { background: rgba(34, 211, 238, 0.14); font-weight: 600; }
  footer { max-width: 960px; margin: 26px auto 0; text-align: center; color: #8494c2; font-size: 12px; }
  @media (max-width: 560px) {
    .slide { aspect-ratio: auto; min-height: 220px; }
    .slide .shot { max-width: 100%; align-self: stretch; }
  }
  @media print {
    body { background: #ffffff; padding: 0; }
    .slide { break-after: page; border-radius: 0; box-shadow: none; }
  }
</style>
</head>
<body>
  <header>
    <h1>${escapeHtml(presentation.title)}</h1>
    <p>${escapeHtml(presentation.product)}${presentation.audience ? ' · ' + escapeHtml(presentation.audience) : ''}</p>
  </header>
  <main>
${slidesHtml}
  </main>
  <footer>Presentación compartida en modo lectura · ${escapeHtml(presentation.product)}</footer>
</body>
</html>`;
}
