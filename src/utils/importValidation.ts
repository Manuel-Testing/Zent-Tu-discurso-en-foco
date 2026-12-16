import { PresentationDeck, PresentationTone, ProductBrief, SlideData } from '../types';
import { EMPTY_PRODUCT_BRIEF } from '../data/defaults';

export interface ImportedPresentation {
  deck: PresentationDeck;
  /** Brief embebido en el archivo (opcional); null si solo venía el deck. */
  brief: ProductBrief | null;
}

const TONES: PresentationTone[] = ['conversacional', 'formal', 'técnico'];

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string') : [];
}

export function normalizeSlide(raw: Partial<SlideData>, index: number): SlideData {
  return {
    order: typeof raw.order === 'number' ? raw.order : index + 1,
    type: asString(raw.type, 'portada') as SlideData['type'],
    title: asString(raw.title, `Slide ${index + 1}`),
    subtitle: asString(raw.subtitle),
    bullets: asStringArray(raw.bullets),
    presenter_notes: asString(raw.presenter_notes),
    visual_hint: asString(raw.visual_hint),
    ...(Array.isArray(raw.comparison_rows) ? { comparison_rows: raw.comparison_rows } : {}),
    ...(typeof raw.cta_label === 'string' && raw.cta_label.trim()
      ? { cta_label: raw.cta_label }
      : {}),
    ...(typeof raw.image === 'string' && raw.image.startsWith('data:image/')
      ? { image: raw.image }
      : {}),
  };
}

export function normalizeBrief(raw: Record<string, unknown>): ProductBrief {
  const base = JSON.parse(JSON.stringify(EMPTY_PRODUCT_BRIEF)) as ProductBrief;
  const tone = asString(raw.tone, base.tone) as PresentationTone;
  return {
    ...base,
    productName: asString(raw.productName, base.productName),
    description: asString(raw.description),
    targetAudience: asString(raw.targetAudience),
    tone: TONES.includes(tone) ? tone : base.tone,
    painPoints: asStringArray(raw.painPoints),
    features: asStringArray(raw.features),
    pricing: asString(raw.pricing),
    objections: asStringArray(raw.objections),
    differentiators: asStringArray(raw.differentiators),
    cta: asString(raw.cta),
    hasLiveDemo: raw.hasLiveDemo === true,
    hasRealScreenshots: raw.hasRealScreenshots === true,
    screenshotsDescription: asString(raw.screenshotsDescription),
    allowTechnicalJargon: raw.allowTechnicalJargon === true,
  };
}

/**
 * Valida y normaliza el JSON de una presentación importada. Acepta el formato
 * de Salida JSON ({ presentation, slides }) y paquetes con brief embebido.
 * Lanza Error con mensaje en español si el archivo no sirve.
 */
export function parseImportedDeck(text: string): ImportedPresentation {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('el archivo no es un JSON válido.');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('el archivo no tiene la estructura de una presentación.');
  }

  const raw = data as Record<string, unknown>;
  const presentation = raw.presentation as Record<string, unknown> | undefined;
  if (!presentation || typeof presentation !== 'object') {
    throw new Error('falta la sección "presentation" con los datos del producto.');
  }
  const product = asString(presentation.product).trim();
  if (!product) {
    throw new Error('falta el nombre del producto (presentation.product).');
  }
  if (!Array.isArray(raw.slides) || raw.slides.length === 0) {
    throw new Error('la presentación no tiene slides.');
  }

  const slides = (raw.slides as Array<Partial<SlideData>>).map((s, i) => {
    if (!s || typeof s !== 'object') {
      throw new Error(`la slide ${i + 1} tiene un formato inválido.`);
    }
    return normalizeSlide(s, i);
  });

  const tone = asString(presentation.tone, 'conversacional') as PresentationTone;
  const deck: PresentationDeck = {
    presentation: {
      title: asString(presentation.title, product),
      product,
      audience: asString(presentation.audience),
      tone: TONES.includes(tone) ? tone : 'conversacional',
      total_slides:
        typeof presentation.total_slides === 'number' ? presentation.total_slides : slides.length,
      estimated_duration_min:
        typeof presentation.estimated_duration_min === 'number'
          ? presentation.estimated_duration_min
          : 15,
    },
    slides,
  };

  const briefRaw = raw.brief;
  const brief =
    briefRaw && typeof briefRaw === 'object' && !Array.isArray(briefRaw)
      ? normalizeBrief(briefRaw as Record<string, unknown>)
      : null;

  return { deck, brief };
}
