// Prueba de round-trip: toMarkdownScript → parseMarkdownScript, más
// buildProspectoRecord y briefTemplates. Ejecutar con: bun run roundtrip-md.ts
import { generateLocalPresentationDeck } from '../../src/utils/localGenerators';
import { toMarkdownScript } from '../../src/utils/deckValidation';
import { parseMarkdownScript } from '../../src/utils/markdownImport';
import { buildProspectoRecord } from '../../src/utils/prospecto';
import { BRIEF_TEMPLATES } from '../../src/utils/briefTemplates';
import { EMPTY_PRODUCT_BRIEF } from '../../src/data/defaults';
import { ProductBrief, SavedDeckRecord } from '../../src/types';

let failures = 0;
function assert(cond: boolean, label: string) {
  if (cond) console.log(`  ✅ ${label}`);
  else {
    failures++;
    console.error(`  ❌ ${label}`);
  }
}

const brief: ProductBrief = {
  ...JSON.parse(JSON.stringify(EMPTY_PRODUCT_BRIEF)),
  productName: 'CatastraVE',
  description: 'Plataforma de gestión catastral',
  targetAudience: 'Gestores inmobiliarios',
  tone: 'técnico',
  painPoints: ['Procesos manuales', 'Datos dispersos'],
  features: ['Panel administrativo', 'Publicación de inmuebles'],
  pricing: '29 USD por usuario / mes',
  objections: ['Es caro'],
  differentiators: ['Hecho para LATAM'],
  cta: 'Solicita una demo',
  hasLiveDemo: true,
} as ProductBrief;

console.log('1) Round-trip Markdown:');
const deck = generateLocalPresentationDeck(brief);
const md = toMarkdownScript(deck);
const { deck: parsed, brief: parsedBrief } = parseMarkdownScript(md);

assert(parsed.presentation.product === 'CatastraVE', 'producto preservado');
assert(parsed.presentation.title === deck.presentation.title, 'título preservado');
assert(parsed.presentation.audience === deck.presentation.audience, 'audiencia preservada');
assert(parsed.presentation.tone === 'técnico', 'tono preservado');
assert(parsed.presentation.estimated_duration_min === deck.presentation.estimated_duration_min, 'duración preservada');
assert(parsed.slides.length === deck.slides.length, `slides preservadas (${parsed.slides.length}/${deck.slides.length})`);

let slidesEqual = true;
for (let i = 0; i < deck.slides.length; i++) {
  const a = deck.slides[i];
  const b = parsed.slides[i];
  const fields: Array<[string, unknown, unknown]> = [
    ['order', b.order, a.order],
    ['type', b.type, a.type],
    ['title', b.title, a.title],
    ['subtitle', b.subtitle, a.subtitle],
    ['bullets', JSON.stringify(b.bullets), JSON.stringify(a.bullets)],
    ['presenter_notes', b.presenter_notes, a.presenter_notes],
    ['visual_hint', b.visual_hint, a.visual_hint],
    ['comparison_rows', JSON.stringify(b.comparison_rows ?? []), JSON.stringify(a.comparison_rows ?? [])],
  ];
  for (const [name, got, want] of fields) {
    if (got !== want) {
      slidesEqual = false;
      console.error(`   slide ${i + 1} campo "${name}" difiere:\n     original: ${String(want).slice(0, 120)}\n     parseado: ${String(got).slice(0, 120)}`);
    }
  }
}
assert(slidesEqual, 'todas las slides idénticas (título, subtítulo, bullets, notas, visual, comparativa)');
assert(parsedBrief === null, 'sin brief embebido (como exporta toMarkdownScript)');

console.log('2) Errores en español:');
const expectError = (text: string, fragment: string) => {
  try {
    parseMarkdownScript(text);
    assert(false, `debe lanzar error (${fragment})`);
  } catch (e) {
    assert(e instanceof Error && e.message.includes(fragment), `error contiene "${fragment}"`);
  }
};
expectError('', 'título');
expectError('# Solo título\n', 'Producto:');
expectError('# T\nProducto: X | Audiencia: Y | Tono: formal | Duración estimada: 10 min\n', 'slides');

console.log('3) buildProspectoRecord:');
const record: SavedDeckRecord = {
  id: 'deck-x',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  brief: { ...brief, cta: 'Habla con [EMPRESA]', pricing: '[PRECIO]' },
  deck: {
    presentation: { ...deck.presentation, title: 'Presentación [EMPRESA]' },
    slides: deck.slides.map((s) => ({
      ...s,
      bullets: s.bullets.map((b) => (b.includes('manuales') ? '[OBJECION] y [PRECIO]' : b)),
    })),
  },
};
const customized = buildProspectoRecord(record, {
  empresa: 'Inmobiliaria Horizonte',
  precio: '1.200 USD',
  objecion: 'Ya usamos hojas de cálculo',
});
assert(customized.deck.presentation.title === 'Presentación Inmobiliaria Horizonte — Inmobiliaria Horizonte' || customized.deck.presentation.title.includes('Inmobiliaria Horizonte'), 'título renombrado con la empresa');
assert(customized.brief.cta === 'Habla con Inmobiliaria Horizonte', '[EMPRESA] reemplazado en brief');
assert(customized.brief.pricing === '1.200 USD', '[PRECIO] reemplazado en brief');
const replacedBullets = customized.deck.slides.flatMap((s) => s.bullets).filter((b) => b.includes('Ya usamos hojas'));
assert(replacedBullets.length > 0, '[OBJECION] y [PRECIO] reemplazados en slides');
assert(customized.id !== record.id, 'nuevo id para la copia');

console.log('4) briefTemplates:');
assert(BRIEF_TEMPLATES.length === 4, '4 plantillas de industria');
for (const t of BRIEF_TEMPLATES) {
  const all = JSON.stringify(t.brief);
  assert(
    all.includes('[EMPRESA]') && all.includes('[PRECIO]') && all.includes('[OBJECION]'),
    `«${t.label}» trae los marcadores [EMPRESA], [PRECIO] y [OBJECION]`
  );
}

console.log(failures === 0 ? '\nTODO OK ✅' : `\n${failures} FALLOS ❌`);
process.exit(failures === 0 ? 0 : 1);
