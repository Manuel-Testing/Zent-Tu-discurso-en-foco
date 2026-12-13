// Pruebas de respaldo (backup) y HTML de solo lectura. Ejecutar: bun run backup-share.ts
import {
  buildWorkspaceBackup,
  mergeWorkspaceBackup,
  parseWorkspaceBackup,
} from '../../src/utils/backup';
import { buildShareHtml } from '../../src/utils/shareHtml';
import { DeckCheckpoint, SavedDeckRecord } from '../../src/types';

let failures = 0;
function assert(cond: boolean, label: string) {
  if (cond) console.log(`  ✅ ${label}`);
  else {
    failures++;
    console.error(`  ❌ ${label}`);
  }
}

const record = (id: string, product: string, title: string): SavedDeckRecord => ({
  id,
  createdAt: '2026-12-01T12:00:00.000Z',
  updatedAt: '2026-12-02T12:00:00.000Z',
  brief: {
    productName: product,
    description: 'Desc',
    targetAudience: 'Empresas',
    tone: 'formal',
    painPoints: ['Dolor <b>con HTML</b> & \"comillas\"'],
    features: ['F1'],
    pricing: '20',
    objections: ['Obj'],
    differentiators: ['Dif'],
    cta: 'Agenda',
    hasLiveDemo: false,
    hasRealScreenshots: false,
    screenshotsDescription: '',
    allowTechnicalJargon: false,
  },
  deck: {
    presentation: {
      title,
      product,
      audience: 'Empresas',
      tone: 'formal',
      total_slides: 2,
      estimated_duration_min: 15,
    },
    slides: [
      {
        order: 1,
        type: 'portada',
        title: 'Portada <script>alert(1)</script>',
        subtitle: 'Sub & "test"',
        bullets: ['Uno', 'Dos'],
        presenter_notes: 'NOTA PRIVADA DEL PRESENTADOR',
        visual_hint: 'HINT PRIVADO',
      },
      {
        order: 2,
        type: 'competencia',
        title: 'Comparativa',
        subtitle: '',
        bullets: [],
        presenter_notes: 'otra nota privada',
        visual_hint: 'otro hint',
        comparison_rows: [{ criteria: 'Precio', today: 'Alto', others: 'Medio', product: 'Justo' }],
      },
    ],
  },
});

const checkpoint: DeckCheckpoint = {
  id: 'chk-1',
  label: 'Reunión del jueves',
  createdAt: '2026-12-03T09:00:00.000Z',
  brief: record('x', 'X', 'X').brief,
  deck: record('x', 'X', 'X').deck,
};

console.log('1) Round-trip de respaldo:');
const backup = buildWorkspaceBackup({
  theme: 'dark',
  records: [record('demo-1', 'Producto X', 'Deck X')],
  checkpoints: { 'demo-1': [checkpoint] },
  guide: {
    brief: {
      productName: 'Producto X',
      shortDescription: 'Desc',
      role1Name: 'Admin',
      role1Tasks: ['t1', 't2'],
      role2Name: 'Op',
      role2Tasks: ['t3', 't4'],
      frictionPoints: ['f1', 'f2'],
      systemTerms: ['s1', 's2'],
      supportChannel: 'correo',
      supportResponseTime: '24h',
    },
    markdown: '# Guía de Producto X',
  },
});
const text = JSON.stringify(backup, null, 2);
const parsed = parseWorkspaceBackup(text);
assert(parsed.format === 'zent-backup' && parsed.version === 1, 'marca y versión correctas');
assert(parsed.decks.length === 1 && parsed.decks[0].id === 'demo-1', 'deck preservado');
assert(parsed.decks[0].deck.slides.length === 2, 'slides preservadas');
assert(parsed.decks[0].deck.slides[0].title.includes('<script>'), 'título con HTML preservado tal cual');
assert(parsed.checkpoints['demo-1']?.length === 1 && parsed.checkpoints['demo-1'][0].label === 'Reunión del jueves', 'punto de control preservado');
assert(parsed.guide?.markdown === '# Guía de Producto X', 'guía preservada');
assert(parsed.theme === 'dark', 'tema preservado');

console.log('2) Errores en español:');
const expectError = (t: string, frag: string) => {
  try {
    parseWorkspaceBackup(t);
    assert(false, `debe lanzar error (${frag})`);
  } catch (e) {
    assert(e instanceof Error && e.message.includes(frag), `error contiene "${frag}"`);
  }
};
expectError('no json', 'JSON válido');
expectError('{}', 'zent-backup');
expectError('{"format":"zent-backup","version":99,"decks":[]}', 'no es compatible');
expectError('{"format":"zent-backup","version":1}', 'lista de presentaciones');
expectError('{"format":"zent-backup","version":1,"decks":[{"id":"x"}]}', 'estructura de presentación');

console.log('3) Fusión sin perder trabajo:');
const merged = mergeWorkspaceBackup(
  {
    theme: 'light',
    records: [record('demo-1', 'Producto X viejo', 'Deck viejo'), record('demo-2', 'Solo local', 'Deck local')],
    checkpoints: {},
    guide: null,
  },
  parsed
);
assert(merged.records.length === 2, 'decks consolidados por id (2)');
assert(merged.records.find((r) => r.id === 'demo-1')?.deck.presentation.product === 'Producto X', 'deck del respaldo actualiza al existente');
assert(merged.records.some((r) => r.id === 'demo-2'), 'deck solo local se conserva');
assert(merged.updatedDecks === 1 && merged.addedDecks === 0, 'conteos correctos');
assert(merged.addedCheckpoints === 1, 'puntos de control agregados');
assert(merged.guide?.markdown === '# Guía de Producto X', 'guía del respaldo aplicada');

const merged2 = mergeWorkspaceBackup(
  { theme: 'light', records: [], checkpoints: {}, guide: null },
  { ...parsed, guide: null }
);
assert(merged2.guide === null, 'sin guía en el respaldo no se toca la guía actual');

console.log('4) HTML de solo lectura:');
const html = buildShareHtml(record('demo-1', 'Producto X', 'Deck X').deck);
assert(html.startsWith('<!doctype html>'), 'documento HTML completo');
assert(html.includes('Deck X') && html.includes('Comparativa'), 'slides renderizadas');
assert(!html.includes('<script>') && html.includes('&lt;script&gt;'), 'HTML del usuario escapado (sin inyección)');
const withImage = buildShareHtml({
  presentation: record('d', 'P', 'T').deck.presentation,
  slides: [{ ...record('d', 'P', 'T').deck.slides[0], image: 'data:image/png;base64,AAAA' }],
});
assert(withImage.includes('src="data:image/png;base64,AAAA"'), 'imagen real incluida en el HTML');
assert(!html.includes('NOTA PRIVADA DEL PRESENTADOR') && !html.includes('otra nota privada'), 'notas del presentador NUNCA incluidas');
assert(!html.includes('HINT PRIVADO') && !html.includes('Referencia visual'), 'referencias visuales privadas NUNCA incluidas');
assert(html.includes('Justo') && html.includes('Criterio'), 'tabla comparativa renderizada');
assert(!html.includes('https://fonts') && !html.includes('http://'), 'sin recursos externos (portable)');

console.log(failures === 0 ? '\nTODO OK ✅' : `\n${failures} FALLOS ❌`);
process.exit(failures === 0 ? 0 : 1);
