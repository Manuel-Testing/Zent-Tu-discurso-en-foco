// Prueba unitaria: calidad de las slides generadas — celdas de comparación
// acotadas, frases con gramática correcta y [PENDIENTE] solo para datos que
// el documento realmente NO trae. Contenido 100% sintético.
// Correr con: bun tests/unit/deck-quality.ts  (o tsx)
import { generateLocalPresentationDeck } from '../../src/utils/localGenerators';
import { auditDeck, toStrictOutputJson } from '../../src/utils/deckValidation';
import { parseImportedDeck } from '../../src/utils/importValidation';
import { ProductBrief } from '../../src/types';

let failed = 0;
function check(label: string, cond: boolean) {
  if (cond) console.log(`  ✅ ${label}`);
  else {
    failed++;
    console.error(`  ✗ FALLÓ: ${label}`);
  }
}

const brief: ProductBrief = {
  productName: 'DocSafe',
  description: 'Plataforma de gestión documental para clínicas.',
  targetAudience: 'clínicas privadas en Colombia',
  tone: 'conversacional',
  // Brief COMPLETO (como los briefs narrativos reales): solo faltan precio,
  // clientes reales y capturas — los datos que únicamente el usuario aporta.
  painPoints: [
    'Historias dispersas entre papel y hojas de cálculo.',
    'Difícil control sobre documentos privados.',
    'Procesos manuales para generar recetas y materiales.',
  ],
  features: [
    'búsqueda por paciente, fecha y especialidad.',
    'recetas y órdenes en PDF con identidad propia.',
    'bóveda privada de documentos con permisos por perfil.',
    'fichas del paciente con hasta 12 imágenes.',
  ],
  pricing: '',
  objections: ['¿Funciona sin conexión a internet? → No: es 100% online, siempre actualizada.'],
  differentiators: [
    // Prosa narrativa larga (como en briefs reales) + etiquetas cortas.
    'DocSafe propone una solución vertical para un problema concreto: las clínicas necesitan ordenar su información sensible sin procesos manuales que consuman tiempo del equipo.',
    'Marca propia: cada clínica opera con su nombre, colores e identidad.',
    'Operación especializada: el flujo está diseñado para recepción y médicos.',
    'Despliegue dedicado: cada cliente dispone de una instancia separada.',
  ],
  cta: 'Agenda una demo con el equipo.',
  notIncluded: ['el producto es online y no tiene modo offline.', 'no incluye IA generativa.'],
  hasLiveDemo: false,
  hasRealScreenshots: false,
  screenshotsDescription: '',
  allowTechnicalJargon: false,
};

const deck = generateLocalPresentationDeck(brief);
const s7 = deck.slides.find((s) => s.order === 7);

console.log('PRUEBA: calidad del deck generado (deck-quality)');
check('slide 7 existe con comparison_rows', Boolean(s7 && s7.comparison_rows && s7.comparison_rows.length >= 3));
if (s7 && s7.comparison_rows) {
  for (const row of s7.comparison_rows) {
    for (const cell of [row.criteria, row.today, row.others, row.product]) {
      const words = cell.replace(/…/g, '').split(/\s+/).filter(Boolean).length;
      check(`celda acotada (≤ 12 palabras): «${cell.slice(0, 36)}…»`, words <= 12);
    }
  }
  check(
    'la celda de producto usa la etiqueta («Marca propia…») y no la prosa larga',
    /^Marca propia/.test(s7.comparison_rows[1].product)
  );
  check(
    'la fila de Inversión NO lleva marcador (el precio se marca solo en la slide 9)',
    !/\[PENDIENTE/.test(s7.comparison_rows[3].product)
  );
  const bullet2 = s7.bullets[1] ?? '';
  check('punto 2 arranca con el patrón de comparación', bullet2.startsWith('Frente a soluciones genéricas:'));
  check('punto 2 SIN verbo pegado («obtienes [frase con verbo]»)', !/obtienes\s+\S+\s+(propone|ofrece|tiene|está)\b/i.test(bullet2));
  check('punto 2 sin doble puntuación final («….» / «…」.)', !/\.\.$|…\.$/.test(bullet2));
  check('punto 2 termina en punto', bullet2.endsWith('.'));
}

// Regla de producto: el generador debe agotar el brief antes de pedir datos.
// Solo deben quedar [PENDIENTE] para lo que el documento NO trae (precio,
// clientes reales) o para acciones del usuario (capturas, política de salida).
const s8 = deck.slides.find((s) => s.order === 8);
const s9 = deck.slides.find((s) => s.order === 9);
check('slide 9 «Qué NO incluye» se llena desde el documento', !(s9?.bullets[1] ?? '').includes('[PENDIENTE'));
check(
  'slide 9 no repite el marcador de precio en notas ni guía visual',
  !(s9?.presenter_notes ?? '').includes('[PENDIENTE') && !(s9?.visual_hint ?? '').includes('[PENDIENTE')
);
check(
  'slide 8 solo pide testimonios reales (1 marcador)',
  (s8?.bullets.filter((b) => b.includes('[PENDIENTE')) ?? []).length === 1
);
const audit = auditDeck(deck, false);
const allText = deck.slides
  .map((s) => [s.title, s.subtitle, ...s.bullets, s.presenter_notes, s.visual_hint].join(' '))
  .join(' ');
const priceMarkers = (allText.match(/\[PENDIENTE: Precio \/ Inversión\]/g) || []).length;
check(
  'el precio pendiente se marca UNA sola vez en todo el deck',
  priceMarkers === 1
);
check(
  `el deck completo deja ≤ 4 pendientes (solo datos ausentes del documento) — hoy: ${audit.totalPending}`,
  audit.totalPending <= 4
);

// Regla v1.6.7 (deuda de presentación): un dato ausente = UN marcador, sin
// importar cuántas slides lo mencionen.
const poorBrief: ProductBrief = {
  ...brief,
  pricing: '',
  objections: [],
  notIncluded: undefined,
};
const poorDeck = generateLocalPresentationDeck(poorBrief);
const poorAudit = auditDeck(poorDeck, false);
const s9p = poorDeck.slides.find((s) => s.order === 9);
const s10p = poorDeck.slides.find((s) => s.order === 10);
check(
  `brief sin precio/objeciones/exclusiones: total 5 marcadores (uno por hueco) — hoy: ${poorAudit.totalPending}`,
  poorAudit.totalPending === 5
);
check(
  'slide 9 combina precio y exclusiones en UN marcador',
  (s9p?.bullets.filter((b) => b.includes('[PENDIENTE')) ?? []).length === 1
);
check(
  'slide 10 consolida el FAQ en UN marcador',
  (s10p?.bullets.filter((b) => b.includes('[PENDIENTE')) ?? []).length === 1
);
const s12p = poorDeck.slides.find((s) => s.order === 12);
check(
  'el cierre lleva el resumen único de huecos (texto plano, sin marcadores)',
  /Checklist antes de presentar:/.test(s12p?.presenter_notes ?? '') &&
    !(s12p?.presenter_notes ?? '').includes('[PENDIENTE')
);

// Regresión v1.6.8: bordes acotados — precio y features largos no desbordan.
const longBrief: ProductBrief = {
  ...brief,
  pricing: 'cinco mil dólares anuales por agencia con hasta quince asesores incluidos y soporte premium',
  features: ['palabra '.repeat(100).trim(), ...brief.features.slice(1)],
};
const longDeck = generateLocalPresentationDeck(longBrief);
const s7l = longDeck.slides.find((s) => s.order === 7)!;
const priceCellWords = s7l.comparison_rows![3].product
  .replace(/…/g, '')
  .split(/\s+/)
  .filter(Boolean).length;
check(`precio largo acotado en la tabla (≤ 12 palabras) — hoy ${priceCellWords}`, priceCellWords <= 12);
check(
  'feature larga acotada en slide 6 (≤ 22 palabras)',
  longDeck.slides[5].bullets[0].split(/\s+/).filter(Boolean).length <= 22
);

// Regresión v1.6.8: cta_label e imagen sobreviven/validan en el JSON.
const rt = parseImportedDeck(toStrictOutputJson(deck));
check(
  'cta_label sobrevive al roundtrip JSON (export → import)',
  Boolean(rt.deck.slides.find((s) => s.order === 12)?.cta_label) &&
    rt.deck.slides.find((s) => s.order === 12)?.cta_label === deck.slides.find((s) => s.order === 12)?.cta_label
);
const evil = JSON.parse(toStrictOutputJson(deck)) as ProductBrief & {
  slides: Array<{ image?: string }>;
};
evil.slides[0].image = 'x" onerror="alert(1)';
const cleaned = parseImportedDeck(JSON.stringify(evil));
check('imagen no embebida (inyectada/externa) se descarta al importar JSON', !cleaned.deck.slides[0].image);

if (failed) {
  console.error(`\n${failed} comprobación(es) fallaron ❌`);
  process.exit(1);
}
console.log('\nTODO OK ✅');
