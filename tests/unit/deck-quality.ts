// Prueba unitaria: calidad de las slides generadas — celdas de comparación
// acotadas y frases con gramática correcta. Contenido 100% sintético.
// Correr con: bun tests/unit/deck-quality.ts  (o tsx)
import { generateLocalPresentationDeck } from '../../src/utils/localGenerators';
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
  painPoints: ['Historias dispersas entre papel y hojas de cálculo.'],
  features: ['búsqueda por paciente y fecha.'],
  pricing: '',
  objections: [],
  differentiators: [
    // Prosa narrativa larga (como en briefs reales) + etiquetas cortas.
    'DocSafe propone una solución vertical para un problema concreto: las clínicas necesitan ordenar su información sensible sin procesos manuales que consuman tiempo del equipo.',
    'Marca propia: cada clínica opera con su nombre, colores e identidad.',
    'Operación especializada: el flujo está diseñado para recepción y médicos.',
    'Despliegue dedicado: cada cliente dispone de una instancia separada.',
  ],
  cta: 'Agenda una demo con el equipo.',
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
    'el precio pendiente conserva su marca [PENDIENTE',
    /\[PENDIENTE/.test(s7.comparison_rows[3].product)
  );
  const bullet2 = s7.bullets[1] ?? '';
  check('punto 2 arranca con el patrón de comparación', bullet2.startsWith('Frente a soluciones genéricas:'));
  check('punto 2 SIN verbo pegado («obtienes [frase con verbo]»)', !/obtienes\s+\S+\s+(propone|ofrece|tiene|está)\b/i.test(bullet2));
  check('punto 2 sin doble puntuación final («….» / «…」.)', !/\.\.$|…\.$/.test(bullet2));
  check('punto 2 termina en punto', bullet2.endsWith('.'));
}

if (failed) {
  console.error(`\n${failed} comprobación(es) fallaron ❌`);
  process.exit(1);
}
console.log('\nTODO OK ✅');
