import { PresentationDeck, ProductBrief, SavedDeckRecord } from '../types';

/** Valores que el usuario define al personalizar un deck para un prospecto. */
export interface ProspectoValues {
  empresa: string;
  precio: string;
  objecion: string;
}

const REPLACEMENTS: Array<[RegExp, keyof ProspectoValues]> = [
  [/\[(?:empresa|prospecto|cliente)\]/gi, 'empresa'],
  [/\[(?:precio|inversi[oó]n|precio\/inversi[oó]n)\]/gi, 'precio'],
  [/\[(?:objecion|objeci[oó]n)\]/gi, 'objecion'],
];

function replaceInString(input: string, values: ProspectoValues): string {
  let out = input;
  for (const [pattern, key] of REPLACEMENTS) {
    const value = values[key].trim();
    if (value) out = out.replace(pattern, () => value);
  }
  return out;
}

function replaceDeep<T>(node: T, values: ProspectoValues): T {
  if (typeof node === 'string') return replaceInString(node, values) as unknown as T;
  if (Array.isArray(node)) return node.map((n) => replaceDeep(n, values)) as unknown as T;
  if (node && typeof node === 'object') {
    return Object.fromEntries(
      Object.entries(node).map(([k, v]) => [k, replaceDeep(v, values)])
    ) as T;
  }
  return node;
}

/**
 * Crea una copia del deck personalizada para un prospecto: reemplaza los
 * marcadores [EMPRESA]/[PROSPECTO], [PRECIO] y [OBJECION] en todo el brief y
 * las slides, y renombra el título con la empresa del prospecto. Nunca inventa
 * datos: solo sustituye marcadores con lo que el usuario escribió.
 */
export function buildProspectoRecord(source: SavedDeckRecord, values: ProspectoValues): SavedDeckRecord {
  const now = new Date().toISOString();
  const deck = replaceDeep(JSON.parse(JSON.stringify(source.deck)) as PresentationDeck, values);
  const brief = replaceDeep(JSON.parse(JSON.stringify(source.brief)) as ProductBrief, values);
  const empresa = values.empresa.trim();
  deck.presentation.title = empresa
    ? `${deck.presentation.title} — ${empresa}`
    : `${deck.presentation.title} (personalizado)`;
  return {
    id: `deck-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: now,
    updatedAt: now,
    brief,
    deck,
  };
}
