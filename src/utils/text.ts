/**
 * Utilidades de texto compartidas (v1.6.7): una sola implementación de
 * `truncateWords` para el traductor de documentos y el generador local.
 * Antes cada módulo tenía la suya, con comportamientos distintos.
 */

/**
 * Acorta un texto a un número máximo de palabras.
 * Con `ellipsis`, el corte se marca con «…» (para prosa y descripciones);
 * sin ella, el corte es limpio (títulos, celdas, listas).
 */
export function truncateWords(text: string, maxWords: number, ellipsis = false): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return `${words.slice(0, maxWords).join(' ')}${ellipsis ? '…' : ''}`;
}
