export type PresentationTone = 'formal' | 'conversacional' | 'técnico';

export type SlideType =
  | 'portada'
  | 'problema'
  | 'solucion'
  | 'demo'
  | 'roles'
  | 'caracteristicas'
  | 'competencia'
  | 'prueba_social'
  | 'inversion'
  | 'objeciones'
  | 'seguridad'
  | 'cierre';

export interface ComparisonRow {
  criteria: string;
  today: string;
  others: string;
  product: string;
}

export interface SlideData {
  order: number;
  type: SlideType;
  title: string;
  subtitle: string;
  bullets: string[];
  presenter_notes: string;
  visual_hint: string;
  comparison_rows?: ComparisonRow[];
  cta_label?: string;
  /** Imagen real del cliente (data URL comprimida) que sustituye el mockup visual. */
  image?: string;
}

export interface PresentationMeta {
  title: string;
  product: string;
  audience: string;
  tone: PresentationTone;
  total_slides: number;
  estimated_duration_min: number;
}

export interface PresentationDeck {
  presentation: PresentationMeta;
  slides: SlideData[];
}

export interface ProductBrief {
  productName: string;
  description: string;
  targetAudience: string;
  tone: PresentationTone;
  painPoints: string[];
  features: string[];
  pricing: string;
  objections: string[];
  differentiators: string[];
  cta: string;
  /** Exclusiones declaradas (lo que NO incluye) — solo si el documento las trae. */
  notIncluded?: string[];
  hasLiveDemo: boolean;
  hasRealScreenshots: boolean;
  screenshotsDescription: string;
  allowTechnicalJargon: boolean;
}

export interface SavedDeckRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  brief: ProductBrief;
  deck: PresentationDeck;
}

/** Punto de control (checkpoint) del historial de versiones de un deck. */
export interface DeckCheckpoint {
  id: string;
  label: string;
  createdAt: string;
  brief: ProductBrief;
  deck: PresentationDeck;
}

export interface TrainingGuideBrief {
  productName: string;
  shortDescription: string;
  role1Name: string;
  role1Tasks: string[];
  role2Name: string;
  role2Tasks: string[];
  frictionPoints: string[];
  systemTerms: string[];
  supportChannel: string;
  supportResponseTime: string;
}

export interface TrainingGuideRecord {
  id: string;
  updatedAt: string;
  brief: TrainingGuideBrief;
  markdown: string;
}
