import { PresentationDeck, SlideData } from '../types';

const FORBIDDEN_JARGON = [
  'api',
  'backend',
  'frontend',
  'multi-tenant',
  'multitenant',
  'saas',
  'webhook',
  'microservicio',
  'microservicios',
  'endpoint',
  'graphql',
  'kubernetes',
  'docker',
  'serverless',
  'deploy',
];

export interface SlideAudit {
  order: number;
  titleWordCount: number;
  titleTooLong: boolean;
  pendingCount: number;
  jargonFound: string[];
}

export interface DeckAuditSummary {
  totalSlides: number;
  totalPending: number;
  titleWarnings: number;
  jargonWarnings: number;
  slides: SlideAudit[];
}

export function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function auditDeck(deck: PresentationDeck, allowJargon = false): DeckAuditSummary {
  const slides: SlideAudit[] = deck.slides.map((slide) => {
    const titleWords = countWords(slide.title);
    const maxWords = slide.order === 12 ? 5 : 8;
    const combinedText = [
      slide.title,
      slide.subtitle,
      ...slide.bullets,
      slide.presenter_notes,
      slide.visual_hint,
      ...(slide.comparison_rows?.flatMap((r) => [r.criteria, r.today, r.others, r.product]) || []),
    ].join(' ');

    const pendingMatches = combinedText.match(/\[PENDIENTE[^\]]*\]/gi) || [];

    const jargonFound: string[] = [];
    if (!allowJargon) {
      const lower = combinedText.toLowerCase();
      for (const term of FORBIDDEN_JARGON) {
        const regex = new RegExp(`\\b${term}\\b`, 'i');
        if (regex.test(lower)) {
          jargonFound.push(term.toUpperCase());
        }
      }
    }

    return {
      order: slide.order,
      titleWordCount: titleWords,
      titleTooLong: titleWords > maxWords,
      pendingCount: pendingMatches.length,
      jargonFound,
    };
  });

  return {
    totalSlides: deck.slides.length,
    totalPending: slides.reduce((acc, s) => acc + s.pendingCount, 0),
    titleWarnings: slides.filter((s) => s.titleTooLong).length,
    jargonWarnings: slides.filter((s) => s.jargonFound.length > 0).length,
    slides,
  };
}

export function toStrictOutputJson(deck: PresentationDeck): string {
  const cleanSlides = deck.slides.map((s: SlideData) => {
    const base: Record<string, unknown> = {
      order: s.order,
      type: s.type,
      title: s.title,
      subtitle: s.subtitle,
      bullets: s.bullets,
      presenter_notes: s.presenter_notes,
      visual_hint: s.visual_hint,
    };
    if (s.comparison_rows && s.comparison_rows.length > 0) {
      base.comparison_rows = s.comparison_rows;
    }
    if (s.cta_label) {
      base.cta_label = s.cta_label;
    }
    if (s.image) {
      base.image = s.image;
    }
    return base;
  });

  return JSON.stringify(
    {
      presentation: deck.presentation,
      slides: cleanSlides,
    },
    null,
    2
  );
}

export function toMarkdownScript(deck: PresentationDeck): string {
  const header = [
    `# ${deck.presentation.title}`,
    `Producto: ${deck.presentation.product} | Audiencia: ${deck.presentation.audience} | Tono: ${deck.presentation.tone} | Duración estimada: ${deck.presentation.estimated_duration_min} min`,
    '',
  ];

  const slideBlocks = deck.slides.map((s) => {
    const lines = [
      `## Slide ${s.order}: ${s.title}`,
      `**Subtítulo:** ${s.subtitle}`,
      '',
      ...s.bullets.map((b) => `- ${b}`),
    ];

    if (s.comparison_rows && s.comparison_rows.length > 0) {
      lines.push('');
      lines.push('| Criterio | Lo que haces hoy | Otras opciones | ' + deck.presentation.product + ' |');
      lines.push('| --- | --- | --- | --- |');
      for (const row of s.comparison_rows) {
        lines.push(`| ${row.criteria} | ${row.today} | ${row.others} | ${row.product} |`);
      }
    }

    lines.push('');
    lines.push(`**Notas del presentador:** ${s.presenter_notes}`);
    lines.push(`**Referencia visual:** ${s.visual_hint}`);
    lines.push('');
    return lines.join('\n');
  });

  return [...header, ...slideBlocks].join('\n');
}
