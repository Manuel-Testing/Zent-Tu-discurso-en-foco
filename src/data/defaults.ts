import { PresentationDeck, ProductBrief, TrainingGuideBrief } from '../types';
import { SLIDE_STRUCTURE_META } from './slideStructure';

/** Brief vacío reutilizable para crear una guía nueva desde cero. */
export const EMPTY_GUIDE_BRIEF: TrainingGuideBrief = {
  productName: '',
  shortDescription: '',
  role1Name: 'Administrador / Dueño',
  role1Tasks: ['', ''],
  role2Name: 'Operador / Asesor',
  role2Tasks: ['', ''],
  frictionPoints: ['', ''],
  systemTerms: ['', ''],
  supportChannel: '',
  supportResponseTime: '',
};

/** Brief comercial vacío para iniciar el editor con un cliente nuevo. */
export const EMPTY_PRODUCT_BRIEF: ProductBrief = {
  productName: '',
  description: '',
  targetAudience: '',
  tone: 'conversacional',
  painPoints: ['', '', ''],
  features: ['', '', ''],
  pricing: '',
  objections: ['', ''],
  differentiators: ['', ''],
  cta: '',
  hasLiveDemo: true,
  hasRealScreenshots: false,
  screenshotsDescription: '',
  allowTechnicalJargon: false,
};

/**
 * Deck vacío de respaldo (12 láminas en blanco) para mantener la interfaz
 * estable cuando la biblioteca no tiene ninguna presentación. Nunca se guarda
 * en localStorage: solo evita estados nulos en el shell de la aplicación.
 */
export const EMPTY_DECK: PresentationDeck = {
  presentation: {
    title: '',
    product: '',
    audience: '',
    tone: 'conversacional',
    total_slides: 12,
    estimated_duration_min: 15,
  },
  slides: SLIDE_STRUCTURE_META.map((meta) => ({
    order: meta.order,
    type: meta.type,
    title: '',
    subtitle: '',
    bullets: [],
    presenter_notes: '',
    visual_hint: '',
  })),
};
