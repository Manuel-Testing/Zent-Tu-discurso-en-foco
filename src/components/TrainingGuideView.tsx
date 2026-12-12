import {
  Check,
  ChevronDown,
  Copy,
  Download,
  FileText,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { ReactNode, useMemo, useRef, useState } from 'react';
import { TrainingGuideBrief } from '../types';
import { EMPTY_GUIDE_BRIEF } from '../data/defaults';
import { GuideExtraction, parseDocumentToGuideBrief } from '../utils/documentTranslator';
import {
  generateLocalTrainingGuide,
  parseRawGuideBriefText,
} from '../utils/localGenerators';
import { GuideSubView } from './Sidebar';
import { ConfirmDialog } from './ConfirmDialog';

interface TrainingGuideViewProps {
  initialBrief: TrainingGuideBrief;
  initialMarkdown: string;
  subView?: GuideSubView;
  onChangeSubView?: (sub: GuideSubView) => void;
  onUpdateGuide: (markdown: string, brief: TrainingGuideBrief) => void;
  onDeleteGuide?: () => void;
  searchQuery?: string;
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\[PENDIENTE[^\]]*\])/gi;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[0.9em] text-slate-800 dark:text-slate-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\((#[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          className="font-medium text-blue-700 dark:text-blue-400 underline underline-offset-2 hover:text-blue-800 dark:hover:text-blue-300"
        >
          {linkMatch[1]}
        </a>
      );
    }

    if (/^\[PENDIENTE[^\]]*\]$/i.test(part)) {
      return (
        <span
          key={idx}
          className="inline rounded bg-amber-100 dark:bg-amber-950/70 px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-amber-900 dark:text-amber-200"
        >
          {part}
        </span>
      );
    }

    return <span key={idx}>{part}</span>;
  });
}

function AccordionItem({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 overflow-hidden transition-colors">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 px-4 py-3.5 text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors"
      >
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {renderInlineMarkdown(title)}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && (
        <div className="border-t border-slate-200/80 dark:border-slate-800 px-4 py-3.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900">
          {children}
        </div>
      )}
    </div>
  );
}

function MarkdownReader({
  markdown,
  searchQuery = '',
}: {
  markdown: string;
  searchQuery?: string;
}) {
  const lines = markdown.split('\n');
  const elements: ReactNode[] = [];
  let i = 0;
  let currentSectionMode: 'default' | 'faq' | 'glossary' = 'default';
  const queryLower = searchQuery.trim().toLowerCase();

  while (i < lines.length) {
    const line = lines[i].trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed === '---') {
      elements.push(
        <hr key={`hr-${i}`} className="my-7 border-slate-200 dark:border-slate-800" />
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      currentSectionMode = 'default';
      const text = trimmed.slice(2).trim();
      elements.push(
        <h1
          key={`h1-${i}`}
          id={slugifyHeading(text)}
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-4 mb-3 scroll-mt-24 [text-wrap:balance]"
        >
          {renderInlineMarkdown(text)}
        </h1>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      const text = trimmed.slice(3).trim();
      if (/^2\.\s*índice/i.test(text) || /^índice\s+interactivo/i.test(text)) {
        i++;
        while (i < lines.length) {
          const nextTrimmed = lines[i].trim();
          if (nextTrimmed.startsWith('## ') || nextTrimmed === '---') {
            if (nextTrimmed === '---') i++;
            break;
          }
          i++;
        }
        continue;
      }

      if (/preguntas\s+frecuentes|faq/i.test(text)) {
        currentSectionMode = 'faq';
      } else if (/glosario/i.test(text)) {
        currentSectionMode = 'glossary';
      } else {
        currentSectionMode = 'default';
      }

      elements.push(
        <h2
          key={`h2-${i}`}
          id={slugifyHeading(text)}
          className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white mt-8 mb-4 pb-2 border-b border-slate-200 dark:border-slate-800 scroll-mt-24"
        >
          {renderInlineMarkdown(text)}
        </h2>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      currentSectionMode = 'default';
      const text = trimmed.slice(4).trim();
      elements.push(
        <h3
          key={`h3-${i}`}
          id={slugifyHeading(text)}
          className="font-display text-base sm:text-lg font-bold text-blue-800 dark:text-blue-400 mt-7 mb-3 scroll-mt-24"
        >
          {renderInlineMarkdown(text)}
        </h3>
      );
      i++;
      continue;
    }

    // FAQ Accordion rendering for bold question + answer pairs
    if (currentSectionMode === 'faq' && /^\*\*\d+\./.test(trimmed)) {
      const faqItems: Array<{ question: string; answer: string }> = [];
      while (i < lines.length) {
        const qLine = lines[i].trim();
        if (!qLine) {
          i++;
          continue;
        }
        if (qLine.startsWith('## ') || qLine === '---') break;
        if (/^\*\*\d+\./.test(qLine)) {
          const question = qLine.replace(/^\*\*|\*\*$/g, '');
          i++;
          const answerLines: string[] = [];
          while (
            i < lines.length &&
            lines[i].trim() &&
            !lines[i].trim().startsWith('## ') &&
            lines[i].trim() !== '---' &&
            !/^\*\*\d+\./.test(lines[i].trim())
          ) {
            answerLines.push(lines[i].trim());
            i++;
          }
          faqItems.push({ question, answer: answerLines.join(' ') });
        } else {
          break;
        }
      }

      const filteredFaq = queryLower
        ? faqItems.filter(
            (item) =>
              item.question.toLowerCase().includes(queryLower) ||
              item.answer.toLowerCase().includes(queryLower)
          )
        : faqItems;

      elements.push(
        <div key={`faq-group-${i}`} className="my-4 space-y-2.5">
          {filteredFaq.map((item, idx) => (
            <AccordionItem key={idx} title={item.question} defaultOpen={idx === 0}>
              {renderInlineMarkdown(item.answer)}
            </AccordionItem>
          ))}
        </div>
      );
      continue;
    }

    // Glossary Accordion rendering for "- **Term:** Definition"
    if (currentSectionMode === 'glossary' && /^[-*]\s+\*\*/.test(trimmed)) {
      const glossaryItems: Array<{ term: string; def: string }> = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        const rawItem = lines[i].trim().replace(/^[-*]\s+/, '');
        const match = rawItem.match(/^\*\*([^*]+)\*\*\s*(.*)$/);
        if (match) {
          glossaryItems.push({
            term: match[1].replace(/:$/, ''),
            def: match[2].replace(/^:\s*/, ''),
          });
        } else {
          glossaryItems.push({ term: rawItem, def: '' });
        }
        i++;
      }

      const filteredGlossary = queryLower
        ? glossaryItems.filter(
            (g) =>
              g.term.toLowerCase().includes(queryLower) ||
              g.def.toLowerCase().includes(queryLower)
          )
        : glossaryItems;

      elements.push(
        <div key={`glossary-group-${i}`} className="my-4 space-y-2">
          {filteredGlossary.map((g, idx) => (
            <AccordionItem key={idx} title={g.term} defaultOpen={idx === 0}>
              {renderInlineMarkdown(g.def)}
            </AccordionItem>
          ))}
        </div>
      );
      continue;
    }

    // Styled Callouts for 💡 Consejo, ⚠️ Importante, 🎯 Objetivo, ✅ Confirmación
    if (trimmed.startsWith('💡')) {
      elements.push(
        <div
          key={`tip-${i}`}
          className="my-3.5 rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/30 px-4 py-3.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200"
        >
          {renderInlineMarkdown(trimmed)}
        </div>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('⚠️')) {
      elements.push(
        <div
          key={`warn-${i}`}
          className="my-3.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200"
        >
          {renderInlineMarkdown(trimmed)}
        </div>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('✅')) {
      elements.push(
        <div
          key={`ok-${i}`}
          className="my-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-3.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200"
        >
          {renderInlineMarkdown(trimmed)}
        </div>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('🎯')) {
      elements.push(
        <div
          key={`goal-${i}`}
          className="my-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-4 py-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200"
        >
          {renderInlineMarkdown(trimmed)}
        </div>
      );
      i++;
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      elements.push(
        <ol
          key={`ol-${i}`}
          className="my-3 ml-5 list-decimal space-y-2 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Bullet list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      elements.push(
        <ul
          key={`ul-${i}`}
          className="my-3 ml-5 list-disc space-y-2 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Paragraph
    elements.push(
      <p
        key={`p-${i}`}
        className="my-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300"
      >
        {renderInlineMarkdown(trimmed)}
      </p>
    );
    i++;
  }

  return <div className="max-w-[72ch]">{elements}</div>;
}

export function TrainingGuideView({
  initialBrief,
  initialMarkdown,
  subView: controlledSubView,
  onChangeSubView,
  onUpdateGuide,
  onDeleteGuide,
  searchQuery = '',
}: TrainingGuideViewProps) {
  const [internalSubView, setInternalSubView] = useState<GuideSubView>('reader');
  const subView = controlledSubView ?? internalSubView;
  const setSubView = (next: GuideSubView) => {
    setInternalSubView(next);
    if (onChangeSubView) onChangeSubView(next);
  };

  const [brief, setBrief] = useState<TrainingGuideBrief>(initialBrief);
  const [briefInputMode, setBriefInputMode] = useState<'form' | 'raw'>('form');
  const [rawBriefText, setRawBriefText] = useState('');
  const [guideExtraction, setGuideExtraction] = useState<GuideExtraction | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [markdown, setMarkdown] = useState(initialMarkdown);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const headings = useMemo(() => {
    return markdown
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith('## '))
      .map((l) => l.slice(3).trim())
      .filter((text) => !/^2\.\s*índice/i.test(text) && !/^índice\s+interactivo/i.test(text))
      .map((text) => ({ text, id: slugifyHeading(text) }));
  }, [markdown]);

  const handleCopyMarkdown = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (brief.productName || 'guia-capacitacion')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `${slug}-guia-capacitacion.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    if (subView !== 'reader') {
      setSubView('reader');
      setTimeout(() => window.print(), 100);
    } else {
      window.print();
    }
  };

  const updateListField = (
    field: 'role1Tasks' | 'role2Tasks' | 'frictionPoints' | 'systemTerms',
    index: number,
    value: string
  ) => {
    const next = [...brief[field]];
    next[index] = value;
    setBrief({ ...brief, [field]: next });
  };

  const addListItem = (
    field: 'role1Tasks' | 'role2Tasks' | 'frictionPoints' | 'systemTerms'
  ) => {
    setBrief({ ...brief, [field]: [...brief[field], ''] });
  };

  const removeListItem = (
    field: 'role1Tasks' | 'role2Tasks' | 'frictionPoints' | 'systemTerms',
    index: number
  ) => {
    if (brief[field].length <= 1) return;
    setBrief({ ...brief, [field]: brief[field].filter((_, i) => i !== index) });
  };

  const handleDeleteGuide = () => {
    setConfirmDeleteOpen(false);
    setBrief(JSON.parse(JSON.stringify(EMPTY_GUIDE_BRIEF)) as TrainingGuideBrief);
    setMarkdown('');
    setRawBriefText('');
    setErrorMessage(null);
    setSubView('reader');
    if (onDeleteGuide) onDeleteGuide();
  };

  /** Analiza el documento pegado y rellena el formulario de la guía. */
  const handleAnalyzeGuideDocument = () => {
    setErrorMessage(null);
    if (!rawBriefText.trim()) {
      setErrorMessage('Pega o sube el documento del producto (README, Project Brief o notas) antes de analizar.');
      return;
    }
    const result = parseDocumentToGuideBrief(rawBriefText);
    setBrief(result.brief);
    setGuideExtraction(result);
    setBriefInputMode('form');
  };

  const handleGuideFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setRawBriefText(text);
      setErrorMessage(null);
      const result = parseDocumentToGuideBrief(text);
      setBrief(result.brief);
      setGuideExtraction(result);
      setBriefInputMode('form');
    };
    reader.onerror = () => setErrorMessage('No se pudo leer el archivo. Intenta de nuevo o pega el texto manualmente.');
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleGenerateGuide = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (briefInputMode === 'form' && !brief.productName.trim()) {
      setErrorMessage('Ingresa el nombre del producto o servicio para crear la guía.');
      return;
    }
    if (briefInputMode === 'raw' && !rawBriefText.trim()) {
      setErrorMessage('Pega el texto del brief antes de continuar.');
      return;
    }

    const nextBrief =
      briefInputMode === 'raw' ? parseRawGuideBriefText(rawBriefText) : brief;
    const generatedMarkdown = generateLocalTrainingGuide(nextBrief);

    setMarkdown(generatedMarkdown);
    setBrief(nextBrief);
    onUpdateGuide(generatedMarkdown, nextBrief);
    setSubView('reader');
  };

  return (
    <div className="space-y-6">
      {/* Workspace Toolbar (hidden on print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setSubView('reader')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subView === 'reader'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Manual Web
          </button>
          <button
            type="button"
            onClick={() => setSubView('edit')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subView === 'edit'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Editar Markdown
          </button>
          <button
            type="button"
            onClick={() => setSubView('brief')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subView === 'brief'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Crear desde Brief
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copiar Markdown
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Descargar .md
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            Exportar PDF
          </button>

          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            aria-label="Eliminar guía de capacitación"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-red-600 hover:border-red-200 dark:hover:text-red-400 dark:hover:border-red-900/60 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Eliminar guía
          </button>
        </div>
      </div>

      {subView === 'reader' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Sticky Table of Contents */}
          <aside className="no-print lg:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden lg:sticky lg:top-20">
            <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-3.5">
              <div className="font-display text-xs font-bold text-slate-900 dark:text-white">
                Índice de la Guía
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {brief.productName}
              </div>
            </div>
            <nav className="divide-y divide-slate-100 dark:divide-slate-800">
              {headings.map((h) => (
                <a
                  key={h.id}
                  href={`#${h.id}`}
                  className="block px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                >
                  {h.text}
                </a>
              ))}
            </nav>
          </aside>

          {/* Main Readable Guide */}
          <article className="print-container lg:col-span-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-10">
            <MarkdownReader markdown={markdown} searchQuery={searchQuery} />
          </article>
        </div>
      )}

      {subView === 'edit' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Edición directa del manual en Markdown
            </span>
          </div>
          <textarea
            value={markdown}
            onChange={(e) => {
              const next = e.target.value;
              setMarkdown(next);
              onUpdateGuide(next, brief);
            }}
            spellCheck={false}
            aria-label="Editor Markdown de la guía de capacitación"
            className="w-full min-h-[640px] p-6 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 focus:outline-none resize-y"
          />
        </div>
      )}

      {subView === 'brief' && (
        <form onSubmit={handleGenerateGuide} className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Brief para Guía de Capacitación
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Arma un manual paso a paso sin tecnicismos, pensado para personas de 20 a 70 años.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setBriefInputMode('form')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    briefInputMode === 'form'
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Formulario guiado
                </button>
                <button
                  type="button"
                  onClick={() => setBriefInputMode('raw')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    briefInputMode === 'raw'
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Pegar texto
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setBrief(JSON.parse(JSON.stringify(EMPTY_GUIDE_BRIEF)) as TrainingGuideBrief);
                  setRawBriefText('');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Limpiar
              </button>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-5 py-4 text-sm text-red-800 dark:text-red-200"
            >
              {errorMessage}
            </div>
          )}

          {briefInputMode === 'form' && guideExtraction && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 px-5 py-4 space-y-2">
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                Documento analizado — revisa los campos antes de crear la guía
              </p>
              <ul className="space-y-1 text-xs text-emerald-800 dark:text-emerald-300">
                {guideExtraction.notes.map((note, idx) => (
                  <li key={idx}>• {note}</li>
                ))}
              </ul>
              {guideExtraction.missingFields.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-xs text-amber-800 dark:text-amber-200">Por completar:</span>
                  {guideExtraction.missingFields.map((field) => (
                    <span
                      key={field}
                      className="inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-950/70 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-200"
                    >
                      {field}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {briefInputMode === 'raw' ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                    Pega o sube el documento del producto (README, Project Brief o notas)
                  </label>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    El traductor local detecta roles, tareas y términos del sistema sin enviar el documento a ningún servidor.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/40 px-4 py-2 text-sm font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/70 transition-colors whitespace-nowrap shrink-0"
                >
                  <Upload className="h-4 w-4" />
                  Subir archivo .md o .txt
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".md,.markdown,.txt,text/plain,text/markdown"
                  onChange={handleGuideFileUpload}
                  className="hidden"
                  aria-label="Subir archivo del producto"
                />
              </div>
              <textarea
                rows={12}
                value={rawBriefText}
                onChange={(e) => setRawBriefText(e.target.value)}
                placeholder={'Project Brief: Mi Producto\n\nRoles de usuario: ...\n- Rol 1: tareas...\n\nPuntos de fricción comunes: ...\n...'}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
                  01. Producto y Roles
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Nombre del producto o servicio
                  </label>
                  <input
                    type="text"
                    value={brief.productName}
                    onChange={(e) => setBrief({ ...brief, productName: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Descripción breve (en lenguaje cotidiano)
                  </label>
                  <textarea
                    rows={3}
                    value={brief.shortDescription}
                    onChange={(e) => setBrief({ ...brief, shortDescription: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Rol 1 (Sección A)
                  </label>
                  <input
                    type="text"
                    value={brief.role1Name}
                    onChange={(e) => setBrief({ ...brief, role1Name: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Tareas principales de {brief.role1Name || 'Rol 1'}
                    </label>
                    <button
                      type="button"
                      onClick={() => addListItem('role1Tasks')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Agregar
                    </button>
                  </div>
                  <div className="space-y-2">
                    {brief.role1Tasks.map((task, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={task}
                          onChange={(e) => updateListField('role1Tasks', idx, e.target.value)}
                          className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                        />
                        {brief.role1Tasks.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeListItem('role1Tasks', idx)}
                            className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Canal de soporte
                    </label>
                    <input
                      type="text"
                      value={brief.supportChannel}
                      onChange={(e) => setBrief({ ...brief, supportChannel: e.target.value })}
                      placeholder="Ej. WhatsApp +58..."
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Tiempo de respuesta
                    </label>
                    <input
                      type="text"
                      value={brief.supportResponseTime}
                      onChange={(e) =>
                        setBrief({ ...brief, supportResponseTime: e.target.value })
                      }
                      placeholder="Ej. Menos de 2 horas hábiles"
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
                  02. Rol 2, Fricciones y Glosario
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Rol 2 (Sección B)
                  </label>
                  <input
                    type="text"
                    value={brief.role2Name}
                    onChange={(e) => setBrief({ ...brief, role2Name: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                  />
                </div>

                {(
                  [
                    {
                      key: 'role2Tasks',
                      label: `Tareas principales de ${brief.role2Name || 'Rol 2'}`,
                    },
                    {
                      key: 'frictionPoints',
                      label: 'Puntos de fricción comunes (donde se traban)',
                    },
                    {
                      key: 'systemTerms',
                      label: 'Términos propios del sistema a definir',
                    },
                  ] as const
                ).map((sec) => (
                  <div key={sec.key}>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {sec.label}
                      </label>
                      <button
                        type="button"
                        onClick={() => addListItem(sec.key)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Agregar
                      </button>
                    </div>
                    <div className="space-y-2">
                      {brief[sec.key].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={item}
                            onChange={(e) => updateListField(sec.key, idx, e.target.value)}
                            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                          />
                          {brief[sec.key].length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeListItem(sec.key, idx)}
                              className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-4">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {briefInputMode === 'raw'
                ? 'Analizamos el documento en tu navegador y rellenamos el formulario para que revises.'
                : 'Arma automáticamente el manual completo en Markdown sin requerir claves externas.'}
            </span>
            {briefInputMode === 'raw' ? (
              <button
                type="button"
                onClick={handleAnalyzeGuideDocument}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="h-4 w-4" />
                Analizar documento y revisar
              </button>
            ) : (
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="h-4 w-4" />
                Crear Guía de Capacitación
              </button>
            )}
          </div>
        </form>
      )}

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Eliminar guía de capacitación"
        message={`Se eliminará la guía «${brief.productName || 'sin título'}» y todo su contenido de forma permanente. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDeleteGuide}
      />
    </div>
  );
}
