import { ProductBrief, TrainingGuideBrief } from '../types';
import { parseRawBriefText, parseRawGuideBriefText } from './localGenerators';
import { truncateWords as truncateWordsShared } from './text';

/**
 * Traductor local de documentos (README.md, Project Brief, notas) → ProductBrief.
 *
 * Diseño: determinista y 100% local. Detecta encabezados de sección (markdown,
 * numerados o con emoji) en español e inglés, extrae viñetas/prosa hacia los
 * campos del brief y traduce jerga técnica a lenguaje comercial. Lo que el
 * documento no trae queda marcado como faltante (el usuario lo completa en el
 * paso de revisión; el generador lo marcará [PENDIENTE]).
 */

export interface BriefExtraction {
  brief: ProductBrief;
  /** Resumen legible de lo detectado, para mostrar en la interfaz. */
  notes: string[];
  /** Campos que no aparecen en el documento y requieren revisión manual. */
  missingFields: string[];
}

/* ------------------------------ utilidades ------------------------------ */

function stripAccents(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function normalizeHeading(text: string): string {
  return stripAccents(
    text
      .replace(/^#{1,6}\s*/, '')
      .replace(/^\d+[.)]\s+/, '')
      .replace(/^[^\w\s]+\s*/, '') // emojis y símbolos iniciales
  )
    .toLowerCase()
    .replace(/[:.*`_~()[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__|~~|`)/g, '')
    .replace(/^\s*>\s?/, '')
    .replace(/[^\w\sáéíóúüñÁÉÍÓÚÜÑ.,;:¡!¿?()%$/&+-]/g, ' ') // emojis y símbolos sueltos
    .replace(/\s+/g, ' ')
    .trim();
}

/** Diccionario técnico → comercial. La jerga nunca debe llegar al discurso. */
const JARGON_REPLACE: Array<[RegExp, string]> = [
  [/aes-?256(-gcm)?/gi, 'cifrado robusto'],
  [/sha-?256/gi, 'sellos de verificación'],
  [/hashes?/gi, 'sellos de verificación'],
  [/white-?label/gi, 'marca blanca'],
  [/multi-?tenant/gi, 'con datos separados por agencia'],
  [/tenantid/gi, 'permisos por agencia'],
  [/service[_ ]role|rls/gi, 'permisos estrictos'],
  [/scrypt|hmac/gi, 'protección de credenciales'],
  [/backups?/gi, 'copias de seguridad'],
  [/smoke tests?/gi, 'pruebas de humo'],
  [/ci\/cd/gi, 'calidad automatizada'],
  [/branding/gi, 'imagen de marca'],
  [/base de datos/gi, 'información'],
  [/json/gi, 'formato estándar'],
  [/pdf a4/gi, 'PDF'],
  [/offline/gi, 'sin conexión'],
  [/pwa/gi, 'aplicación'],
];

/** Nombres de stack y términos que se eliminan (no aportan al discurso comercial). */
const JARGON_DROP =
  /\b(react|vite|tailwind|express|typescript|bun|npm|node\.?js|supabase|postgresql|playwright|render|dns|api|backend|frontend|saas|webhook|endpoints?|microservicios?|sql|cloud|jwt|sdk|tokens?|ios|android|liveness|readiness|full-?stack|write-ahead log|append-only)\b/gi;

function toCommercialText(text: string): string {
  let out = stripInlineMarkdown(text);
  for (const [re, repl] of JARGON_REPLACE) out = out.replace(re, repl);
  out = out.replace(JARGON_DROP, ' ');
  out = out
    .replace(/_/g, ' ') // identificadores tipo snake_case
    .replace(/\(\s*\)/g, ' ') // paréntesis vacíos tras quitar jerga
    .replace(/\(\s*[/,;.\-–—|]*\s*\)/g, ' ') // paréntesis solo con puntuación
    .replace(/\s+\)/g, ')')
    .replace(/\(\s+/g, '(')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
    .trim();
  return out;
}

/** Trunca por oraciones completas respetando un máximo de palabras. */
function truncateAtSentence(text: string, maxWords: number): string {
  const sentences = toSentences(text);
  const out: string[] = [];
  let count = 0;
  for (const sentence of sentences) {
    const words = sentence.split(/\s+/).length;
    if (count + words > maxWords && out.length) break;
    out.push(sentence);
    count += words;
  }
  return out.join(' ');
}

// Comportamiento del traductor: los cortes de prosa se marcan con «…».
function truncateWords(text: string, maxWords: number): string {
  return truncateWordsShared(text, maxWords, true);
}

function cleanItem(text: string): string {
  const t = toCommercialText(text.replace(/^\s*[-•*+]\s+/, '').replace(/^\d+[.)]\s+/, ''));
  if (t.length < 4) return '';
  if (t.endsWith(':')) return ''; // líneas introductorias ("La agencia obtiene…:"), no ítems
  return truncateWords(t, 22).replace(/[\s.;]+$/, '');
}

function toSentences(paragraph: string): string[] {
  return paragraph
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Divide por comas de primer nivel (ignora las que están dentro de paréntesis). */
function splitTopLevelCommas(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of text) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current);
  return parts.map((p) => p.trim()).filter(Boolean);
}

/* --------------------------- segmentación --------------------------- */

interface DocSection {
  title: string;
  norm: string;
  level: number;
  lines: string[];
}

function isNumberedHeading(line: string): boolean {
  const m = line.match(/^\d+[.)]\s+(.*)$/);
  if (!m) return false;
  const inner = m[1].trim();
  return inner.length >= 3 && inner.length <= 70 && !/[:.?]/.test(inner) && !/[;,]$/.test(inner);
}

function isEmojiHeading(line: string): boolean {
  // Las viñetas (-, •, *, +) NO son encabezados: si el texto no termina en
  // puntuación, un guion podría confundirse con un "emoji" inicial y el
  // contenido (el propio título) se perdería al fusionar sub-secciones.
  if (/^[-•*+]\s/.test(line)) return false;
  const m = line.match(/^[^\w\sáéíóúüñ]{1,4}\s+(.*)$/i);
  if (!m) return false;
  const inner = m[1].trim();
  return inner.length >= 3 && inner.length <= 60 && !/[:.?]/.test(inner);
}

/** Encabezado en negrita aislado: «**Título**» o «__Título__» en su propia línea. */
function boldHeading(line: string): string | null {
  const m = line.match(/^\*\*([^*]{2,70})\*\*$|^__([^_]{2,70})__$/);
  if (!m) return null;
  const inner = (m[1] ?? m[2]).trim();
  return inner.length >= 2 ? inner : null;
}

function buildSections(raw: string): { title: string; sections: DocSection[] } {
  const lines = raw.split('\n');
  const sections: DocSection[] = [];
  let title = '';
  let current: DocSection | null = null;
  let preambleDone = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const mdHeading = line.match(/^(#{1,6})\s+(.*)$/);
    const bold = boldHeading(line);
    const numbered = isNumberedHeading(line);
    const emoji = isEmojiHeading(line);

    // El primer «**Título**» aislado es el nombre del producto/documento.
    if (!preambleDone && !title && bold) {
      title = stripInlineMarkdown(bold);
      continue;
    }

    if (mdHeading || bold || numbered || emoji) {
      const text = mdHeading ? mdHeading[2] : bold ? bold : numbered ? line.replace(/^\d+[.)]\s+/, '') : line.replace(/^[^\w\sáéíóúüñ]{1,4}\s+/i, '');
      // Un PRIMER encabezado que no corresponde a ninguna sección conocida es
      // el título del documento («# Mi Producto», «🔥 Mi Producto»). Si clasifica
      // como sección («💡 Problema»), se queda como sección.
      if (!title && !preambleDone && classifySection(normalizeHeading(text)) === 'skip') {
        title = stripInlineMarkdown(text);
        continue;
      }
      preambleDone = true;
      current = {
        title: text,
        norm: normalizeHeading(text),
        level: mdHeading ? mdHeading[1].length : bold ? 2 : numbered ? 1 : 2,
        lines: [],
      };
      sections.push(current);
      continue;
    }

    if (!preambleDone) {
      // Título del documento: patrón "Project Brief: X" o primera línea corta.
      const briefTitle = line.match(
        /^(?:project\s+brief|brief|producto|proyecto)(?:\s+[a-záéíóúüñ]+){0,2}\s*[:\-–—]\s*(.+)$/i
      );
      if (!title && briefTitle) {
        title = stripInlineMarkdown(briefTitle[1]);
        continue;
      }
      if (!title && line.length <= 90 && !line.startsWith('-') && !line.startsWith('*')) {
        const cleaned = stripInlineMarkdown(line);
        if (cleaned) title = cleaned;
        continue;
      }
      // Párrafos previos a la primera sección (subtítulo/descripción inicial).
      if (!current) {
        current = { title: '(preámbulo)', norm: '(preámbulo)', level: 1, lines: [] };
        sections.push(current);
      }
    }

    if (!current) {
      current = { title: '(preámbulo)', norm: '(preámbulo)', level: 1, lines: [] };
      sections.push(current);
    }
    current.lines.push(line);
  }

  return { title, sections };
}

/** Fusiona sub-secciones no mapeadas y secciones huérfanas (encabezados sin
 *  clasificar) dentro de su sección padre; los huérfanos sin padre alimentan
 *  el preámbulo. Las secciones omitidas a propósito (tecnología, roadmap…)
 *  se descartan, nunca se fusionan. */
function mergeSubSections(sections: DocSection[]): DocSection[] {
  const intentionalSkip = (norm: string): boolean => {
    const rule = SECTION_RULES.find((r) => r.kind === 'skip');
    return Boolean(rule && rule.keys.some((k) => norm.includes(k)));
  };
  // El preámbulo se construye aparte y se antepone al final: dentro de
  // `merged` el rule de niveles (level > last.level) lo tomaría como destino
  // y se comería todas las secciones posteriores.
  let pre: DocSection | null = null;
  const merged: DocSection[] = [];
  for (const section of sections) {
    const last = merged[merged.length - 1];
    const kind = classifySection(section.norm);
    const isOrphan =
      kind === 'skip' &&
      !intentionalSkip(section.norm) &&
      section.title.length <= 80;
    if (last && (section.level > last.level || (isOrphan && classifySection(last.norm) !== 'skip'))) {
      if (isOrphan) last.lines.push(`- ${section.title}`);
      last.lines.push(...section.lines);
    } else if (isOrphan && !last) {
      // Subtítulo huérfano al inicio: su título y líneas son preámbulo.
      // La prosa va primero (sectionParagraph se detiene en la 1ª viñeta).
      if (!pre) pre = { title: '(preámbulo)', norm: '(preámbulo)', level: 1, lines: [] };
      pre.lines.push(...section.lines);
      pre.lines.push(`- ${section.title}`);
    } else {
      merged.push({ ...section, lines: [...section.lines] });
    }
  }
  return pre ? [pre, ...merged] : merged;
}

/* -------------------------- mapeo de campos -------------------------- */

type FieldKey =
  | 'description'
  | 'targetAudience'
  | 'painPoints'
  | 'features'
  | 'pricing'
  | 'objections'
  | 'differentiators'
  | 'cta';

type SectionKind = FieldKey | 'limitations' | 'scope' | 'skip';

const SECTION_RULES: Array<{ kind: SectionKind; keys: string[] }> = [
  // Primero: «Propuesta de valor» es el cierre (CTA), no una descripción.
  { kind: 'cta', keys: ['propuesta de valor', 'cierre', 'llamado final'] },
  { kind: 'limitations', keys: ['limitaciones', 'limitations', 'gestion de expectativas', 'expectativas', 'que no hace', 'fuera de alcance'] },
  { kind: 'scope', keys: ['alcance', 'scope'] },
  { kind: 'description', keys: ['resumen ejecutivo', 'resumen', 'descripcion', 'description', 'overview', 'acerca de', 'about', 'introduccion', 'intro', 'que es', 'summary', 'propuesta'] },
  { kind: 'targetAudience', keys: ['audiencia', 'audience', 'target', 'publico objetivo', 'para quien', 'ideal para', 'pensado para', 'usuarios', 'users', 'clientes objetivo', 'mercado'] },
  { kind: 'painPoints', keys: ['problema', 'problemas', 'reto', 'retos', 'pain', 'dolores', 'challenges', 'que resuelve', 'necesidades', 'necesidad', 'friccion'] },
  { kind: 'features', keys: ['caracteristicas', 'features', 'funcionalidades', 'funciones', 'capacidades', 'solucion', 'solucion que ofrece', 'que ofrecemos', 'nuestra solucion', 'propuesta de solucion', 'catalogo', 'ficha', 'fichas', 'gestion', 'captacion', 'captaciones', 'asesor', 'asesores'] },
  // Reglas tempranas: «tesis de inversión» y «mensaje para inversionistas»
  // contienen la palabra «inversión» y NO deben clasificarse como precio.
  { kind: 'differentiators', keys: ['tesis', 'por que invertir', 'por que nosotros'] },
  { kind: 'cta', keys: ['mensaje para inversionistas', 'inversionistas', 'proximas prioridades', 'proximo paso', 'proximos pasos'] },
  { kind: 'pricing', keys: ['precio', 'precios', 'pricing', 'inversion', 'costos', 'costo', 'planes', 'tarifas', 'licenciamiento'] },
  { kind: 'objections', keys: ['objeciones', 'objections', 'faq', 'preguntas frecuentes', 'frequently asked', 'dudas frecuentes', 'preguntas y respuestas', 'q&a'] },
  { kind: 'differentiators', keys: ['diferenciador', 'diferenciadores', 'diferenciacion', 'diferencias', 'ventajas', 'ventaja', 'ventaja competitiva', 'why us', 'por que elegirnos', 'competencia', 'competidores', 'seguridad', 'backups', 'confianza', 'marca blanca', 'beneficio', 'beneficios', 'control de informacion'] },
  { kind: 'cta', keys: ['llamado a la accion', 'cta', 'siguiente paso', 'siguientes pasos', 'contacto', 'contactanos', 'como empezar', 'empezar', 'comenzar', 'agenda', 'next steps', 'get started'] },
  {
    kind: 'skip',
    keys: [
      'arquitectura', 'stack', 'tecnolog', 'api', 'endpoints', 'persistencia',
      'degradacion', 'despliegue', 'deployment', 'infraestructura', 'instalacion',
      'desarrollo', 'development', 'contributing', 'contribuciones', 'changelog',
      'historial de cambios', 'licencia', 'documentacion de referencia', 'roadmap',
      'notas de version', 'pruebas unitarias', 'potencial comercial',
    ],
  },
];

function classifySection(norm: string): SectionKind {
  for (const rule of SECTION_RULES) {
    if (rule.keys.some((k) => norm.includes(k))) return rule.kind;
  }
  return 'skip';
}

/* ---------------------- extracción de contenido ---------------------- */

function sectionParagraph(lines: string[]): string {
  const prose: string[] = [];
  for (const line of lines) {
    const cleaned = toCommercialText(line);
    if (!cleaned) continue;
    if (/^[-•*+]\s/.test(line) || /^\d+[.)]\s/.test(line)) break;
    prose.push(cleaned);
    if (prose.join(' ').length > 360) break;
  }
  return truncateAtSentence(prose.join(' '), 60);
}

function sectionBullets(lines: string[]): string[] {
  const direct: string[] = [];
  const proseItems: string[] = [];
  for (const line of lines) {
    const isBullet = /^[-•*+]\s/.test(line) || /^\d+[.)]\s/.test(line);
    const isLabel = /^[^:]{2,40}:\s+\S/.test(stripInlineMarkdown(line));
    if (isBullet || isLabel) {
      const item = cleanItem(line);
      if (item) direct.push(item);
    } else {
      // Prosa: convertir oraciones en elementos de lista.
      for (const sentence of toSentences(stripInlineMarkdown(line))) {
        const item = cleanItem(sentence);
        if (item) proseItems.push(item);
      }
    }
  }
  // Con viñetas presentes, la prosa solo aporta etiquetas cortas (p. ej.
  // «Catálogo inmobiliario público»); las oraciones largas son marco
  // narrativo y ensucian las listas. Sin viñetas, la prosa es la fuente.
  const shortProse = proseItems.filter((i) => i.split(/\s+/).length <= 8);
  return dedupe(direct.length ? [...direct, ...shortProse] : proseItems);
}

function dedupe(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const key = stripAccents(item.toLowerCase()).slice(0, 60);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}

/** FAQ → pares "Pregunta → Respuesta". */
function extractQa(lines: string[]): string[] {
  const pairs: string[] = [];
  let question = '';
  let answer: string[] = [];

  const flush = () => {
    if (!question) return;
    const a = toCommercialText(answer.join(' '));
    pairs.push(a ? `${question} → ${truncateWords(a, 30)}` : question);
    question = '';
    answer = [];
  };

  for (const line of lines) {
    const cleaned = stripInlineMarkdown(line.replace(/^\s*[-•*+]\s+/, ''));
    if (!cleaned) continue;
    if (cleaned.endsWith('?')) {
      flush();
      question = truncateWords(cleaned, 18);
    } else if (question) {
      answer.push(cleaned);
    } else {
      question = truncateWords(cleaned.endsWith('.') ? `${cleaned.slice(0, -1)}?` : `${cleaned}?`, 18);
    }
  }
  flush();
  return pairs.slice(0, 4);
}

/** Limitaciones conocidas → objeciones honestas tipo "Pregunta → Respuesta". */
function limitationToQa(rawItem: string): string | null {
  const t = toCommercialText(rawItem);
  if (!t) return null;
  if (/100%\s*online|sin conexi[oó]n|modo sin conexi[oó]n|no tiene modo|offline/i.test(t)) {
    return '¿Funciona sin conexión a internet? → No: es una aplicación 100% online, siempre actualizada.';
  }
  if (/responsabilidad/i.test(t)) {
    return '¿Garantizan la exactitud de los datos? → La exactitud de la información registrada es responsabilidad de la agencia.';
  }
  if (/solo escritor|un solo escritor/i.test(t)) {
    return '¿Pueden operar varias sedes a la vez? → Está diseñado para un solo equipo por instancia, con despliegue dedicado por agencia.';
  }
  const m = t.match(/^sin\s+(.+?)[.]?$/i);
  if (m) {
    const x = m[1].trim();
    return `¿Incluye ${x.replace(/\s+ni\s+/g, ' o ')}? → No, y lo decimos de frente: esta versión no incluye ${x}.`;
  }
  return null;
}

function inferAudience(texts: string[]): string {
  const re =
    /((?:agencias?|empresas?|negocios?|inmobiliarias?|cl[ií]nicas?|hospitales?|distribuidores?|profesionales?|equipos?|cooperativas?|fundaciones?)\s+(?:[a-záéíóúüñ]+\s+){0,3}en\s+[A-ZÁÉÍÓÚÑ][\wáéíóúüñ]+)/;
  for (const text of texts) {
    const m = text.match(re);
    if (m) return truncateWords(m[1], 10);
  }
  return '';
}

/* ------------------------------ orquestador ------------------------------ */

const FIELD_LABELS: Record<keyof ProductBrief, string> = {
  productName: 'Nombre del producto',
  description: 'Descripción',
  targetAudience: 'Audiencia objetivo',
  tone: 'Tono',
  painPoints: 'Problemas que resuelve',
  features: 'Características principales',
  pricing: 'Precio / Inversión',
  objections: 'Objeciones',
  differentiators: 'Diferenciadores',
  cta: 'Llamado a la acción',
  notIncluded: 'Lo que NO incluye',
  hasLiveDemo: 'Demo en vivo',
  hasRealScreenshots: 'Capturas reales',
  screenshotsDescription: 'Descripción de capturas',
  allowTechnicalJargon: 'Jerga técnica',
};

export function parseDocumentToBrief(raw: string): BriefExtraction {
  // 1) Formato etiquetado clásico (100% compatible con versiones anteriores).
  const labeled = parseRawBriefText(raw);

  // 2) Extracción por estructura de documento.
  const { title, sections } = buildSections(raw);
  const merged = mergeSubSections(sections);

  const brief: ProductBrief = {
    productName: '',
    description: '',
    targetAudience: '',
    tone: 'conversacional',
    painPoints: [],
    features: [],
    pricing: '',
    objections: [],
    differentiators: [],
    cta: '',
    hasLiveDemo: false,
    hasRealScreenshots: false,
    screenshotsDescription: '',
    allowTechnicalJargon: false,
  };

  const notes: string[] = [];
  const filledFromDoc: string[] = [];
  const scopeFeatures: string[] = [];

  if (title) {
    brief.productName = truncateWords(title.replace(/^(?:project\s+brief|brief)\s*[:\-–—]\s*/i, ''), 8);
    filledFromDoc.push(FIELD_LABELS.productName);
    notes.push(`Nombre detectado del título: «${brief.productName}»`);
  }

  const preamble = merged.find((s) => s.norm === '(preámbulo)');
  for (const section of merged) {
    if (section.norm === '(preámbulo)') continue;
    const kind = classifySection(section.norm);
    if (kind === 'skip') continue;

    if (kind === 'description') {
      if (!brief.description) {
        const paragraph = sectionParagraph(section.lines);
        if (paragraph) {
          brief.description = paragraph;
          filledFromDoc.push(FIELD_LABELS.description);
        }
      }
      continue;
    }

    if (kind === 'targetAudience') {
      if (!brief.targetAudience) {
        const bullets = sectionBullets(section.lines);
        const paragraph = bullets.length
          ? truncateWords(bullets.join(', '), 16)
          : sectionParagraph(section.lines);
        if (paragraph) {
          brief.targetAudience = truncateWords(paragraph, 16);
          filledFromDoc.push(FIELD_LABELS.targetAudience);
        }
      }
      continue;
    }

    if (kind === 'pricing' || kind === 'cta') {
      const paragraph = sectionParagraph(section.lines) || sectionBullets(section.lines).join('; ');
      if (paragraph && !brief[kind]) {
        // El precio solo se acepta si realmente habla de precios: evita que
        // secciones tipo «tesis de inversión» contaminen el campo de precio.
        const looksLikePricing =
          kind !== 'pricing' ||
          /\d|precio|costo|inversi[oó]n|d[oó]lar|bol[ií]var|usd|mes|a[ñn]o|licencia|suscripci[oó]n|plan|convenir|consultar|cotizaci[oó]n|gratuit/i.test(
            paragraph
          );
        if (looksLikePricing) {
          brief[kind] = truncateWords(paragraph, 24);
          filledFromDoc.push(FIELD_LABELS[kind]);
        }
      }
      continue;
    }

    if (kind === 'painPoints' || kind === 'features' || kind === 'differentiators') {
      if (kind === 'differentiators' && /seguridad|backups|confianza/.test(section.norm)) {
        // Sección operativa/de seguridad: resumir en pilares de confianza en
        // lugar de copiar comandos y configuraciones internas.
        const trust = [
          'Copias de seguridad cifradas y verificables de toda tu información',
          'Restauración controlada ante cualquier incidente',
          'Procesos de calidad automatizados en cada actualización',
        ];
        brief.differentiators = dedupe([...brief.differentiators, ...trust]).slice(0, 6);
        filledFromDoc.push(FIELD_LABELS.differentiators);
        continue;
      }
      let items = sectionBullets(section.lines);
      if (kind === 'features') {
        // Notas de estado inicial o soporte van al final: lo comercial primero.
        items = [
          ...items.filter((i) => !/^(inicia|soporte para|incluye soporte)/i.test(i)),
          ...items.filter((i) => /^(inicia|soporte para|incluye soporte)/i.test(i)),
        ];
        // Las características más descriptivas primero (los fragmentos
        // cortos tipo «su logotipo;» no deben tapar capacidades reales) y el
        // corte va DESPUÉS de ordenar, o los ítems largos se pierden en
        // listas de más de 8 viñetas (p. ej. «calculadora de precio…»).
        items = [...items]
          .sort((a, b) => b.split(/\s+/).length - a.split(/\s+/).length)
          .slice(0, 8);
      } else {
        items = items.slice(0, 8);
      }
      if (items.length) {
        brief[kind] =
          kind === 'features'
            ? dedupe([...brief.features, ...items])
                .sort((a, b) => b.split(/\s+/).length - a.split(/\s+/).length)
                .slice(0, 8)
            : dedupe([...brief[kind], ...items]).slice(0, 8);
        filledFromDoc.push(FIELD_LABELS[kind]);
      }
      continue;
    }

    if (kind === 'objections') {
      const pairs = extractQa(section.lines);
      if (pairs.length) {
        brief.objections = dedupe([...brief.objections, ...pairs]).slice(0, 4);
        filledFromDoc.push(FIELD_LABELS.objections);
      }
      continue;
    }

    if (kind === 'limitations') {
      const items = sectionBullets(section.lines);
      // Las limitaciones también alimentan «lo que NO incluye» del brief.
      if (items.length && !(brief.notIncluded && brief.notIncluded.length)) {
        brief.notIncluded = items.slice(0, 8);
        filledFromDoc.push(FIELD_LABELS.notIncluded);
      }
      const pairs = items
        .map((item) => limitationToQa(item))
        .filter((q): q is string => Boolean(q));
      if (pairs.length) {
        brief.objections = dedupe([...brief.objections, ...pairs]).slice(0, 4);
        filledFromDoc.push(FIELD_LABELS.objections);
      }
      continue;
    }

    if (kind === 'scope') {
      for (const line of section.lines) {
        const cleaned = stripInlineMarkdown(line.replace(/^\s*[-•*+]\s+/, ''));
        const incluye = cleaned.match(/^incluye(?:[^:]*)?:\s*(.+)$/i);
        const excluye = cleaned.match(/^excluye(?:[^:]*)?:\s*(.+)$/i);
        if (incluye) {
          const items = splitTopLevelCommas(incluye[1])
            .map((p) => cleanItem(p))
            .filter(Boolean);
          // Los resúmenes "Incluye:" van al final: las viñetas descriptivas primero.
          scopeFeatures.push(...items);
          filledFromDoc.push(FIELD_LABELS.features);
        } else if (excluye) {
          const items = splitTopLevelCommas(excluye[1])
            .map((p) => cleanItem(p))
            .filter(Boolean);
          if (items.length) {
            brief.notIncluded = dedupe([...(brief.notIncluded ?? []), ...items]).slice(0, 8);
            filledFromDoc.push(FIELD_LABELS.notIncluded);
            brief.differentiators = dedupe([
              ...brief.differentiators,
              `Alcance claro y honesto: definimos desde el inicio lo que no incluye (${truncateWords(items.join(', '), 12)}), sin sorpresas`,
            ]).slice(0, 6);
            filledFromDoc.push(FIELD_LABELS.differentiators);
          }
        }
      }
    }
  }

  // 3) Inferencias para huecos comunes.
  if (scopeFeatures.length) {
    brief.features = dedupe([...brief.features, ...scopeFeatures]).slice(0, 8);
  }
  if (!brief.description && preamble) {
    // El subtítulo/párrafo inicial sirve como descripción de respaldo.
    const paragraph = sectionParagraph(preamble.lines);
    if (paragraph) {
      brief.description = paragraph;
      filledFromDoc.push(FIELD_LABELS.description);
    }
  }
  if (!brief.targetAudience) {
    brief.targetAudience = inferAudience([
      brief.description,
      raw.slice(0, 1200),
    ]);
    if (brief.targetAudience) filledFromDoc.push(FIELD_LABELS.targetAudience);
  }

  if (!brief.description && brief.productName) {
    brief.description = `${brief.productName}: solución diseñada para ${brief.targetAudience || 'equipos que buscan ordenar su operación'}.`;
  }

  // 4) Fusión con el formato etiquetado (lo etiquetado tiene prioridad campo
  //    a campo; los valores por defecto del parser etiquetado no pisan al doc).
  {
    const merge = (value: string, fallback: string) => (value.trim() ? value.trim() : fallback);
    brief.productName = merge(labeled.productName === 'Producto B2B' ? '' : labeled.productName, brief.productName);
    brief.description = merge(labeled.description, brief.description);
    brief.targetAudience = merge(labeled.targetAudience, brief.targetAudience);
    brief.pricing = merge(labeled.pricing, brief.pricing);
    brief.cta = merge(labeled.cta, brief.cta);
    if (labeled.tone) brief.tone = labeled.tone;
    brief.painPoints = labeled.painPoints.length ? labeled.painPoints : brief.painPoints;
    brief.features = labeled.features.length ? labeled.features : brief.features;
    brief.objections = labeled.objections.length ? labeled.objections : brief.objections;
    brief.differentiators = labeled.differentiators.length ? labeled.differentiators : brief.differentiators;
    brief.hasLiveDemo = labeled.hasLiveDemo;
    brief.hasRealScreenshots = labeled.hasRealScreenshots;
    brief.screenshotsDescription = merge(labeled.screenshotsDescription, brief.screenshotsDescription);
    brief.allowTechnicalJargon = labeled.allowTechnicalJargon;
  }

  // 5) Resumen y campos faltantes para la revisión.
  const missingFields: string[] = [];
  if (!brief.description) missingFields.push(FIELD_LABELS.description);
  if (!brief.targetAudience) missingFields.push(FIELD_LABELS.targetAudience);
  if (!brief.painPoints.length) missingFields.push(FIELD_LABELS.painPoints);
  if (!brief.features.length) missingFields.push(FIELD_LABELS.features);
  if (!brief.pricing) missingFields.push(FIELD_LABELS.pricing);
  if (!brief.objections.length) missingFields.push(FIELD_LABELS.objections);
  if (!brief.differentiators.length) missingFields.push(FIELD_LABELS.differentiators);
  if (!brief.notIncluded?.length) missingFields.push(FIELD_LABELS.notIncluded);
  if (!brief.cta) missingFields.push(FIELD_LABELS.cta);

  if (filledFromDoc.length) {
    notes.push(`Detectamos ${dedupe(filledFromDoc).length} campos del documento: ${dedupe(filledFromDoc).join(', ')}.`);
  }
  if (missingFields.length) {
    notes.push(`No aparecen en el documento: ${missingFields.join(', ')}.`);
  } else {
    notes.push('El documento cubre todos los campos del brief.');
  }

  return { brief, notes, missingFields };
}

/* --------------------- traductor documento → guía --------------------- */

export interface GuideExtraction {
  brief: TrainingGuideBrief;
  notes: string[];
  missingFields: string[];
}

const GUIDE_FIELD_LABELS: Record<keyof TrainingGuideBrief, string> = {
  productName: 'Nombre del producto',
  shortDescription: 'Descripción breve',
  role1Name: 'Nombre del Rol 1',
  role1Tasks: 'Tareas del Rol 1',
  role2Name: 'Nombre del Rol 2',
  role2Tasks: 'Tareas del Rol 2',
  frictionPoints: 'Puntos de fricción comunes',
  systemTerms: 'Términos del sistema',
  supportChannel: 'Canal de soporte',
  supportResponseTime: 'Tiempo de respuesta de soporte',
};

const ROLE_LABEL_BLOCKLIST = new Set(
  [
    'roles', 'rol', 'tareas', 'permisos', 'flujo', 'flujo de captacion', 'bodega', 'boveda',
    'sello', 'auditoria', 'restauracion', 'incluye', 'excluye', 'privacidad', 'exportacion',
    'busqueda', 'ficha', 'migracion', 'copias', 'calidad', 'notas', 'observaciones',
  ].map((s) => stripAccents(s))
);

function extractRoles(sections: DocSection[]): Array<{ name: string; tasks: string[] }> {
  const roles: Array<{ name: string; tasks: string[] }> = [];
  const seen = new Set<string>();
  for (const section of sections) {
    if (!/equipo|roles?\b|team|usuarios|perfiles/.test(section.norm)) continue;
    // Nombres de roles citados en el propio encabezado: "(Broker y Asesor)".
    const paren = section.title.match(/\(([^)]+)\)/);
    if (paren) {
      for (const name of paren[1].split(/\s+y\s+|,/)) {
        const cleanName = name.trim().replace(/^\p{Lu}/u, (c) => c.toUpperCase());
        const key = stripAccents(cleanName.toLowerCase());
        if (cleanName.length >= 3 && cleanName.length <= 24 && !ROLE_LABEL_BLOCKLIST.has(key) && !seen.has(key)) {
          seen.add(key);
          roles.push({ name: cleanName, tasks: [] });
        }
      }
    }
    for (const line of section.lines) {
      const cleaned = stripInlineMarkdown(line.replace(/^\s*[-•*+]\s+/, ''));
      const m = cleaned.match(/^([A-ZÁÉÍÓÚÑ][\wáéíóúñ]{1,20}(?: [A-ZÁÉÍÓÚÑ][\wáéíóúñ]{1,20})?):\s+(.{6,})$/);
      if (!m) continue;
      const label = m[1];
      const key = stripAccents(label.toLowerCase());
      const wordBlocked = label
        .toLowerCase()
        .split(/\s+/)
        .some((w) => ROLE_LABEL_BLOCKLIST.has(stripAccents(w)));
      if (wordBlocked) continue;
      const tasks = toSentences(m[2].replace(/\.$/, ''))
        .map((t) => truncateWords(stripInlineMarkdown(t), 14))
        .filter(Boolean)
        .slice(0, 5);
      const existing = roles.find((r) => stripAccents(r.name.toLowerCase()) === key);
      if (existing) {
        // Viñeta del rol citado en el encabezado: aporta sus tareas.
        if (!existing.tasks.length) existing.tasks = tasks;
      } else if (roles.length < 2) {
        seen.add(key);
        roles.push({ name: label, tasks });
      }
    }
    if (roles.length >= 2) return roles;
  }
  return roles;
}

function extractSystemTerms(commercial: ProductBrief): string[] {
  const terms: string[] = [commercial.productName];
  for (const feature of commercial.features) {
    const label = feature.split(':')[0]?.trim() ?? '';
    const words = label.split(/\s+/).length;
    if (label && words <= 4 && label.length <= 30) terms.push(label);
  }
  return dedupe(terms.filter(Boolean)).slice(0, 8);
}

/** Convierte un documento (README, Project Brief) en un brief de guía operativa. */
export function parseDocumentToGuideBrief(raw: string): GuideExtraction {
  const labeled = parseRawGuideBriefText(raw);
  const commercial = parseDocumentToBrief(raw);
  const { title, sections } = buildSections(raw);

  const brief: TrainingGuideBrief = {
    productName: '',
    shortDescription: '',
    role1Name: '',
    role1Tasks: [],
    role2Name: '',
    role2Tasks: [],
    frictionPoints: [],
    systemTerms: [],
    supportChannel: '',
    supportResponseTime: '',
  };

  const notes: string[] = [];
  const filled: string[] = [];

  if (title) {
    brief.productName = truncateWords(title.replace(/^(?:project\s+brief|brief)\s*[:\-–—]\s*/i, ''), 8);
    filled.push(GUIDE_FIELD_LABELS.productName);
    notes.push(`Nombre detectado del título: «${brief.productName}»`);
  }
  if (commercial.brief.description) {
    brief.shortDescription = truncateWords(commercial.brief.description, 32);
    filled.push(GUIDE_FIELD_LABELS.shortDescription);
  }

  const roles = extractRoles(sections);
  if (roles[0]) {
    brief.role1Name = roles[0].name;
    brief.role1Tasks = roles[0].tasks;
    filled.push(GUIDE_FIELD_LABELS.role1Name);
  }
  if (roles[1]) {
    brief.role2Name = roles[1].name;
    brief.role2Tasks = roles[1].tasks;
    filled.push(GUIDE_FIELD_LABELS.role2Name);
  }

  if (commercial.brief.painPoints.length) {
    brief.frictionPoints = commercial.brief.painPoints.slice(0, 4);
    filled.push(GUIDE_FIELD_LABELS.frictionPoints);
  }

  const terms = extractSystemTerms(commercial.brief);
  if (terms.length > 1) {
    brief.systemTerms = terms;
    filled.push(GUIDE_FIELD_LABELS.systemTerms);
  }

  // Compatibilidad con el formato etiquetado (tiene prioridad si trae datos).
  const mergeText = (value: string, fallback: string) => (value.trim() ? value.trim() : fallback);
  brief.productName = mergeText(labeled.productName === 'Tu Plataforma' ? '' : labeled.productName, brief.productName);
  brief.shortDescription = mergeText(labeled.shortDescription, brief.shortDescription);
  brief.role1Name = mergeText(labeled.role1Name === 'Rol 1' ? '' : labeled.role1Name, brief.role1Name);
  brief.role2Name = mergeText(labeled.role2Name === 'Rol 2' ? '' : labeled.role2Name, brief.role2Name);
  brief.role1Tasks = labeled.role1Tasks.length ? labeled.role1Tasks : brief.role1Tasks;
  brief.role2Tasks = labeled.role2Tasks.length ? labeled.role2Tasks : brief.role2Tasks;
  brief.frictionPoints = labeled.frictionPoints.length ? labeled.frictionPoints : brief.frictionPoints;
  brief.systemTerms = labeled.systemTerms.length ? labeled.systemTerms : brief.systemTerms;
  brief.supportChannel = mergeText(labeled.supportChannel, brief.supportChannel);
  brief.supportResponseTime = mergeText(labeled.supportResponseTime, brief.supportResponseTime);

  const missingFields: string[] = [];
  if (!brief.shortDescription) missingFields.push(GUIDE_FIELD_LABELS.shortDescription);
  if (!brief.role1Name) missingFields.push(GUIDE_FIELD_LABELS.role1Name);
  if (!brief.role1Tasks.length) missingFields.push(GUIDE_FIELD_LABELS.role1Tasks);
  if (!brief.frictionPoints.length) missingFields.push(GUIDE_FIELD_LABELS.frictionPoints);
  if (!brief.systemTerms.length) missingFields.push(GUIDE_FIELD_LABELS.systemTerms);
  if (!brief.supportChannel) missingFields.push(GUIDE_FIELD_LABELS.supportChannel);
  if (!brief.supportResponseTime) missingFields.push(GUIDE_FIELD_LABELS.supportResponseTime);

  if (filled.length) {
    notes.push(`Detectamos ${dedupe(filled).length} campos del documento: ${dedupe(filled).join(', ')}.`);
  }
  if (missingFields.length) {
    notes.push(`No aparecen en el documento: ${missingFields.join(', ')}.`);
  } else {
    notes.push('El documento cubre todos los campos de la guía.');
  }

  return { brief, notes, missingFields };
}
