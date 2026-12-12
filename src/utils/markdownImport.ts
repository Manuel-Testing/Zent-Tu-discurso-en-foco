import { ComparisonRow, PresentationTone, SlideData } from '../types';
import { SLIDE_STRUCTURE_META } from '../data/slideStructure';
import { ImportedPresentation } from './importValidation';

const TONES: PresentationTone[] = ['conversacional', 'formal', 'técnico'];

function splitCells(row: string): string[] {
  return row
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.length > 0 && cells.every((c) => /^-{2,}$/.test(c) || c === '');
}

function parseMetaLine(line: string): {
  product: string;
  audience: string;
  tone: PresentationTone;
  estimated_duration_min: number;
} {
  // Formato: "Producto: X | Audiencia: Y | Tono: Z | Duración estimada: N min"
  const segments = line.split('|').map((s) => s.trim());
  let product = '';
  let audience = '';
  let tone: PresentationTone = 'conversacional';
  let duration = 15;
  for (const seg of segments) {
    const idx = seg.indexOf(':');
    if (idx === -1) continue;
    const label = seg.slice(0, idx).trim().toLowerCase();
    const value = seg.slice(idx + 1).trim();
    if (label === 'producto') product = value;
    else if (label === 'audiencia') audience = value;
    else if (label === 'tono') {
      const normalized = value.toLowerCase() as PresentationTone;
      if (TONES.includes(normalized)) tone = normalized;
    } else if (label.startsWith('duración estimada') || label.startsWith('duracion estimada')) {
      const n = parseInt(value, 10);
      if (!Number.isNaN(n) && n > 0) duration = n;
    }
  }
  return { product, audience, tone, estimated_duration_min: duration };
}

function slideTypeForOrder(order: number): SlideData['type'] {
  const idx = Math.min(Math.max(order, 1), SLIDE_STRUCTURE_META.length) - 1;
  return SLIDE_STRUCTURE_META[idx].type;
}

function parseSlideSection(section: string, index: number): SlideData {
  const lines = section.split('\n');
  const head = lines[0] ?? '';
  const match = head.match(/^(?:Slide\s+)?(\d+)\s*:\s*(.*)$/i);
  const order = match ? parseInt(match[1], 10) : index + 1;
  const title = (match ? match[2] : head).trim() || `Slide ${order}`;

  const slide: SlideData = {
    order,
    type: slideTypeForOrder(order),
    title,
    subtitle: '',
    bullets: [],
    presenter_notes: '',
    visual_hint: '',
  };
  const comparisonRows: ComparisonRow[] = [];

  for (const raw of lines.slice(1)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('**Subtítulo:**')) {
      slide.subtitle = line.slice('**Subtítulo:**'.length).trim();
    } else if (line.startsWith('**Notas del presentador:**')) {
      slide.presenter_notes = line.slice('**Notas del presentador:**'.length).trim();
    } else if (line.startsWith('**Referencia visual:**')) {
      slide.visual_hint = line.slice('**Referencia visual:**'.length).trim();
    } else if (line.startsWith('- ')) {
      slide.bullets.push(line.slice(2).trim());
    } else if (line.startsWith('|')) {
      const cells = splitCells(line);
      if (cells.length < 4 || isSeparatorRow(cells)) continue;
      if (cells[0].toLowerCase() === 'criterio') continue;
      comparisonRows.push({
        criteria: cells[0],
        today: cells[1],
        others: cells[2],
        product: cells[3],
      });
    }
  }

  if (comparisonRows.length > 0) slide.comparison_rows = comparisonRows;
  return slide;
}

/**
 * Convierte un Guion Markdown (el formato que exporta Zent con
 * `toMarkdownScript`) de vuelta a una presentación editable. Permite subir un
 * archivo .md y editarlo visualmente sin copiar y pegar.
 * Lanza Error con mensaje en español si el archivo no sirve.
 */
export function parseMarkdownScript(text: string): ImportedPresentation {
  const lines = text.split('\n');
  const titleLine = lines.find((l) => l.startsWith('# '));
  const metaLine = lines.find((l) => l.trim().startsWith('Producto:'));
  if (!titleLine) {
    throw new Error('el archivo Markdown no tiene un título con el formato «# Título».');
  }
  if (!metaLine) {
    throw new Error(
      'el archivo Markdown no tiene la línea «Producto: … | Audiencia: … | Tono: … | Duración estimada: …».'
    );
  }

  const meta = parseMetaLine(metaLine.trim());
  if (!meta.product) {
    throw new Error('falta el nombre del producto en la línea «Producto: …».');
  }

  // Divide en secciones "## Slide N: …"
  const slideSections: string[] = [];
  let current: string[] | null = null;
  for (const line of lines) {
    if (line.startsWith('## Slide ')) {
      if (current) slideSections.push(current.join('\n'));
      current = [line.slice('## '.length).trim()];
    } else if (current) {
      current.push(line);
    }
  }
  if (current) slideSections.push(current.join('\n'));

  if (slideSections.length === 0) {
    throw new Error('el archivo Markdown no tiene slides con el formato «## Slide 1: …».');
  }

  const slides = slideSections.map((section, i) => parseSlideSection(section, i));

  return {
    deck: {
      presentation: {
        title: titleLine.slice(2).trim() || meta.product,
        product: meta.product,
        audience: meta.audience,
        tone: meta.tone,
        total_slides: slides.length,
        estimated_duration_min: meta.estimated_duration_min,
      },
      slides,
    },
    brief: null,
  };
}
