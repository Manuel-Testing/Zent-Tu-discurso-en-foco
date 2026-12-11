import { SlideType } from '../types';

/**
 * Estructura fija de las 12 slides de una presentación comercial B2B.
 * Fuente única de verdad para etiquetas y propósito de cada lámina.
 */
export const SLIDE_STRUCTURE_META: Array<{
  order: number;
  type: SlideType;
  label: string;
  purpose: string;
}> = [
  { order: 1, type: 'portada', label: 'Portada', purpose: 'Título de impacto, promesa y 3 pilares de valor' },
  { order: 2, type: 'problema', label: 'El Problema', purpose: 'Dolor cotidiano real del cliente objetivo' },
  { order: 3, type: 'solucion', label: 'La Solución', purpose: 'Qué es, para quién y qué cambia desde el día 1' },
  { order: 4, type: 'demo', label: 'Cómo Se Ve (Demo)', purpose: 'Experiencia real del usuario paso a paso' },
  { order: 5, type: 'roles', label: 'Roles y Usuarios', purpose: 'Qué hace cada perfil y qué beneficio obtiene' },
  { order: 6, type: 'caracteristicas', label: 'Características Clave', purpose: 'Diferenciadores traducidos a resultados comerciales' },
  { order: 7, type: 'competencia', label: 'vs la Competencia', purpose: 'Comparativa honesta frente al proceso actual y otros' },
  { order: 8, type: 'prueba_social', label: 'Prueba Social / Demo', purpose: 'Evidencia tangible, demo en vivo o casos' },
  { order: 9, type: 'inversion', label: 'Inversión / Precio', purpose: 'Transparencia total: qué incluye, qué no y retorno' },
  { order: 10, type: 'objeciones', label: 'Objeciones', purpose: 'Preguntas reales del cliente respondidas directo' },
  { order: 11, type: 'seguridad', label: 'Seguridad y Confianza', purpose: 'Protección de datos y libertad de salida sin candados' },
  { order: 12, type: 'cierre', label: 'Cierre y CTA', purpose: 'Promesa final, riesgo cero y llamado a la acción' },
];
