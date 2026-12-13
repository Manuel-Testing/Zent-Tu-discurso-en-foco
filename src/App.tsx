import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileDown,
  HelpCircle,
  Menu,
  Moon,
  PanelLeftOpen,
  Play,
  Search,
  Share2,
  Sun,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { DropdownMenu } from './components/DropdownMenu';
import { GuideSubView, Sidebar, WorkspaceTab } from './components/Sidebar';
import { SlideCanvas } from './components/SlideCanvas';
import { MAX_CHECKPOINTS } from './components/CheckpointsModal';
import { Toast } from './components/Toast';
import { EMPTY_DECK, EMPTY_GUIDE_BRIEF, EMPTY_PRODUCT_BRIEF } from './data/defaults';
import { SLIDE_STRUCTURE_META } from './data/slideStructure';
import {
  DeckCheckpoint,
  PresentationDeck,
  ProductBrief,
  SavedDeckRecord,
  SlideData,
  TrainingGuideBrief,
} from './types';
import {
  buildWorkspaceBackup,
  mergeWorkspaceBackup,
  parseWorkspaceBackup,
} from './utils/backup';
import { auditDeck } from './utils/deckValidation';
import { parseImportedDeck } from './utils/importValidation';
import { parseMarkdownScript } from './utils/markdownImport';
import { buildProspectoRecord, ProspectoValues } from './utils/prospecto';
import { buildShareHtml } from './utils/shareHtml';

// Vistas cargadas bajo demanda para mantener el bundle principal ligero.
const CreationWizard = lazy(() =>
  import('./components/CreationWizard').then((m) => ({ default: m.CreationWizard }))
);
const HomeView = lazy(() =>
  import('./components/HomeView').then((m) => ({ default: m.HomeView }))
);
const JsonExportView = lazy(() =>
  import('./components/JsonExportView').then((m) => ({ default: m.JsonExportView }))
);
const PdfExportView = lazy(() =>
  import('./components/PdfExportView').then((m) => ({ default: m.PdfExportView }))
);
const PresentationMode = lazy(() =>
  import('./components/PresentationMode').then((m) => ({ default: m.PresentationMode }))
);
const SavedDecksView = lazy(() =>
  import('./components/SavedDecksView').then((m) => ({ default: m.SavedDecksView }))
);
const SystemHelpModal = lazy(() =>
  import('./components/SystemHelpModal').then((m) => ({ default: m.SystemHelpModal }))
);
const TrainingGuideView = lazy(() =>
  import('./components/TrainingGuideView').then((m) => ({ default: m.TrainingGuideView }))
);

function ViewFallback() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700 dark:border-slate-700 dark:border-t-blue-500" />
    </div>
  );
}

const STORAGE_KEY = 'decklatam_saved_decks_v1';
const GUIDE_STORAGE_KEY = 'decklatam_training_guide_v1';
const THEME_STORAGE_KEY = 'decklatam_theme_v1';
const CHECKPOINTS_STORAGE_KEY = 'decklatam_checkpoints_v1';

function loadCheckpoints(): Record<string, DeckCheckpoint[]> {
  try {
    const raw = localStorage.getItem(CHECKPOINTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, DeckCheckpoint[]>;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Sin historial guardado
  }
  return {};
}

interface GuideContent {
  brief: TrainingGuideBrief;
  markdown: string;
}

function loadSavedRecords(): SavedDeckRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedDeckRecord[];
    // Una lista vacía es válida: el usuario eliminó todas sus presentaciones.
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
}

function loadGuideState(): GuideContent | null {
  try {
    const raw = localStorage.getItem(GUIDE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as {
        brief?: TrainingGuideBrief;
        markdown?: string;
        deleted?: boolean;
      } | null;
      if (parsed && parsed.brief && typeof parsed.markdown === 'string') {
        return { brief: parsed.brief, markdown: parsed.markdown };
      }
    }
  } catch {
    // Sin guía guardada
  }
  return null;
}

export default function App() {
  const [records, setRecords] = useState<SavedDeckRecord[]>(loadSavedRecords);
  const [checkpoints, setCheckpoints] = useState<Record<string, DeckCheckpoint[]>>(loadCheckpoints);
  const [activeId, setActiveId] = useState<string>(() => loadSavedRecords()[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('inicio');
  const [guideSubView, setGuideSubView] = useState<GuideSubView>('reader');
  const [currentOrder, setCurrentOrder] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [pdfOpen, setPdfOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(
    null
  );
  const toastTimerRef = useRef<number | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const restoreInputRef = useRef<HTMLInputElement | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [notesExpanded, setNotesExpanded] = useState<boolean>(true);
  const [helpOpen, setHelpOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    } catch {
      // Ignore
    }
    return 'light';
  });

  const [guideState, setGuideState] = useState<GuideContent | null>(loadGuideState);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const activeRecord = useMemo(
    () => records.find((r) => r.id === activeId) || records[0] || null,
    [records, activeId]
  );

  const activeDeck = activeRecord?.deck ?? EMPTY_DECK;
  const activeBrief = activeRecord?.brief ?? EMPTY_PRODUCT_BRIEF;
  const currentSlide =
    activeDeck.slides.find((s) => s.order === currentOrder) || activeDeck.slides[0];

  const audit = useMemo(
    () => auditDeck(activeDeck, activeBrief.allowTechnicalJargon),
    [activeDeck, activeBrief.allowTechnicalJargon]
  );

  const currentSlideAudit = audit.slides.find((s) => s.order === currentSlide.order);

  const slideDropdownOptions = useMemo(
    () =>
      activeDeck.slides.map((s) => {
        const meta = SLIDE_STRUCTURE_META.find((m) => m.order === s.order);
        return {
          id: String(s.order),
          label: `${String(s.order).padStart(2, '0')}. ${meta?.label || s.type}`,
          hint: s.title,
        };
      }),
    [activeDeck.slides]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const slideMatches =
      records.length === 0
        ? []
        : activeDeck.slides
            .filter((s) => {
              const text = `${s.title} ${s.subtitle} ${s.bullets.join(' ')} ${s.presenter_notes}`.toLowerCase();
              return text.includes(q);
            })
            .slice(0, 5)
            .map((s) => ({
              kind: 'slide' as const,
              order: s.order,
              title: `Slide ${String(s.order).padStart(2, '0')}: ${s.title}`,
              subtitle: s.subtitle,
            }));

    const guideLines = guideState
      ? guideState.markdown
          .split('\n')
          .map((l) => l.trim())
          .filter((l) => (l.startsWith('## ') || l.startsWith('### ')) && l.toLowerCase().includes(q))
          .slice(0, 3)
          .map((l) => ({
            kind: 'guide' as const,
            title: l.replace(/^#+\s*/, ''),
            subtitle: `Guía de ${guideState.brief.productName}`,
          }))
      : [];

    return [...slideMatches, ...guideLines];
  }, [searchQuery, activeDeck.slides, guideState, records.length]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore storage quota errors
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKPOINTS_STORAGE_KEY, JSON.stringify(checkpoints));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkpoints]);

  useEffect(() => {
    try {
      // Una guía sin contenido se persiste como eliminada para que el estado
      // vacío sobreviva a recargas del navegador.
      const payload =
        guideState && guideState.markdown.trim() !== ''
          ? guideState
          : { deleted: true };
      localStorage.setItem(GUIDE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [guideState]);

  const showToast = (message: string, variant: 'success' | 'error' = 'success') => {
    setToast({ message, variant });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), variant === 'error' ? 5200 : 3800);
  };

  useEffect(
    () => () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    },
    []
  );

  // Atajos de teclado en el editor de slides (fuera de campos de texto).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isFullscreen) return; // PresentationMode maneja sus propias teclas.
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (activeTab !== 'presentacion' || activeDeck.slides.length === 0) return;
      const last = activeDeck.slides.length;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentOrder((o) => Math.min(last, o + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentOrder((o) => Math.max(1, o - 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setCurrentOrder(1);
      } else if (e.key === 'End') {
        e.preventDefault();
        setCurrentOrder(last);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen, activeTab, activeDeck.slides.length]);

  const handleUpdateSlide = (updatedSlide: SlideData) => {
    if (!activeRecord) return;
    const updatedSlides = activeDeck.slides.map((s) =>
      s.order === updatedSlide.order ? updatedSlide : s
    );
    const updatedDeck: PresentationDeck = {
      ...activeDeck,
      slides: updatedSlides,
    };

    setRecords((prev) =>
      prev.map((rec) =>
        rec.id === activeRecord.id
          ? { ...rec, deck: updatedDeck, updatedAt: new Date().toISOString() }
          : rec
      )
    );
  };

  const handleDeckGenerated = (newDeck: PresentationDeck, newBrief: ProductBrief) => {
    const newRecord: SavedDeckRecord = {
      id: `deck-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      brief: newBrief,
      deck: newDeck,
    };

    setRecords((prev) => [newRecord, ...prev]);
    setActiveId(newRecord.id);
    setCurrentOrder(1);
    setActiveTab('presentacion');
    showToast(`Presentación «${newDeck.presentation.product}» creada. Revisa los [PENDIENTE] antes de presentar.`);
  };

  const handleSelectRecord = (rec: SavedDeckRecord) => {
    setActiveId(rec.id);
    setCurrentOrder(1);
    setActiveTab('presentacion');
  };

  const handleDeleteRecord = (id: string) => {
    const next = records.filter((r) => r.id !== id);
    setRecords(next);
    setCheckpoints((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    if (activeId === id) {
      setActiveId(next[0]?.id ?? '');
      setCurrentOrder(1);
    }
    showToast('Presentación eliminada de la biblioteca.');
  };

  const handleCloneRecord = (id: string) => {
    const source = records.find((r) => r.id === id);
    if (!source) return;
    const now = new Date().toISOString();
    const clone: SavedDeckRecord = {
      id: `deck-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
      brief: JSON.parse(JSON.stringify(source.brief)) as ProductBrief,
      deck: {
        ...JSON.parse(JSON.stringify(source.deck)) as PresentationDeck,
        presentation: {
          ...source.deck.presentation,
          title: `${source.deck.presentation.title} (copia)`,
        },
      },
    };
    setRecords((prev) => [clone, ...prev]);
    showToast(`Copia de «${source.deck.presentation.product}» creada.`);
  };

  /** Crea una copia personalizada para un prospecto (marcadores + renombrado). */
  const handleCustomizeRecord = (id: string, values: ProspectoValues) => {
    const source = records.find((r) => r.id === id);
    if (!source) return;
    const customized = buildProspectoRecord(source, values);
    setRecords((prev) => [customized, ...prev]);
    const nombre = values.empresa.trim() || 'prospecto';
    showToast(`Copia personalizada para ${nombre} creada.`);
  };

  // ---------- Historial de versiones (puntos de control) ----------

  const handleSaveCheckpoint = (recordId: string, label: string) => {
    const record = records.find((r) => r.id === recordId);
    if (!record) return;
    const list = checkpoints[recordId] ?? [];
    if (list.length >= MAX_CHECKPOINTS) {
      showToast(`Ya hay ${MAX_CHECKPOINTS} puntos de control. Elimina uno para guardar otro.`, 'error');
      return;
    }
    const chk: DeckCheckpoint = {
      id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label,
      createdAt: new Date().toISOString(),
      brief: JSON.parse(JSON.stringify(record.brief)) as ProductBrief,
      deck: JSON.parse(JSON.stringify(record.deck)) as PresentationDeck,
    };
    setCheckpoints((prev) => ({ ...prev, [recordId]: [...(prev[recordId] ?? []), chk] }));
    showToast(`Punto de control «${label}» guardado.`);
  };

  const handleRestoreCheckpoint = (recordId: string, checkpointId: string) => {
    const record = records.find((r) => r.id === recordId);
    const list = checkpoints[recordId] ?? [];
    const chk = list.find((c) => c.id === checkpointId);
    if (!record || !chk) return;
    const now = new Date().toISOString();
    // El estado actual se guarda automáticamente antes de restaurar.
    const safety: DeckCheckpoint = {
      id: `chk-${Date.now()}-auto`,
      label: 'Antes de restaurar',
      createdAt: now,
      brief: JSON.parse(JSON.stringify(record.brief)) as ProductBrief,
      deck: JSON.parse(JSON.stringify(record.deck)) as PresentationDeck,
    };
    const merged = [...list, safety]
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .slice(-MAX_CHECKPOINTS);
    const restored: SavedDeckRecord = {
      ...record,
      brief: JSON.parse(JSON.stringify(chk.brief)) as ProductBrief,
      deck: JSON.parse(JSON.stringify(chk.deck)) as PresentationDeck,
      updatedAt: now,
    };
    setCheckpoints((prev) => ({ ...prev, [recordId]: merged }));
    setRecords((prev) => prev.map((r) => (r.id === recordId ? restored : r)));
    showToast(`Versión «${chk.label}» restaurada. Tu estado anterior quedó guardado.`);
  };

  const handleDeleteCheckpoint = (recordId: string, checkpointId: string) => {
    setCheckpoints((prev) => ({
      ...prev,
      [recordId]: (prev[recordId] ?? []).filter((c) => c.id !== checkpointId),
    }));
    showToast('Punto de control eliminado.');
  };

  // ---------- Respaldo manual a archivo ----------

  const handleExportBackup = () => {
    const backup = buildWorkspaceBackup({
      theme,
      records,
      checkpoints,
      guide: guideState && guideState.markdown.trim() !== '' ? guideState : null,
    });
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zent-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Respaldo descargado. Guárdalo en un lugar seguro (USB, Drive, tu nube personal).');
  };

  const handleRestoreBackupFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const backup = parseWorkspaceBackup(text);
        const merged = mergeWorkspaceBackup(
          {
            theme,
            records,
            checkpoints,
            guide: guideState && guideState.markdown.trim() !== '' ? guideState : null,
          },
          backup
        );
        setRecords(merged.records);
        setCheckpoints(merged.checkpoints);
        if (backup.guide) setGuideState(merged.guide);
        showToast(
          `Respaldo restaurado: ${merged.addedDecks} nueva(s), ${merged.updatedDecks} actualizada(s), ${merged.addedCheckpoints} punto(s) de control.`
        );
      } catch (err) {
        showToast(
          `No se pudo restaurar: ${err instanceof Error ? err.message : 'archivo inválido.'}`,
          'error'
        );
      }
    };
    reader.onerror = () => showToast('No se pudo leer el archivo.', 'error');
    reader.readAsText(file);
    e.target.value = '';
  };

  // ---------- Vista solo lectura para prospectos ----------

  const handleShareHtml = () => {
    const html = buildShareHtml(activeDeck);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug =
      activeDeck.presentation.product
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'presentacion';
    a.download = `presentacion-${slug}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('HTML de solo lectura descargado, listo para enviar a tu prospecto.');
  };

  /** Importa un JSON de presentación (Salida JSON o paquete con brief). */
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const name = file.name.toLowerCase();
        const isMarkdown = name.endsWith('.md') || (!name.endsWith('.json') && /^\s*#\s+\S/.test(text));
        const { deck, brief } = isMarkdown
          ? parseMarkdownScript(text)
          : parseImportedDeck(text);
        const now = new Date().toISOString();
        const record: SavedDeckRecord = {
          id: `deck-${Date.now()}`,
          createdAt: now,
          updatedAt: now,
          brief:
            brief ??
            ({
              ...JSON.parse(JSON.stringify(EMPTY_PRODUCT_BRIEF)),
              productName: deck.presentation.product,
              targetAudience: deck.presentation.audience,
              tone: deck.presentation.tone,
            } as ProductBrief),
          deck,
        };
        setRecords((prev) => [record, ...prev]);
        setActiveId(record.id);
        setCurrentOrder(1);
        setActiveTab('presentacion');
        showToast(`Presentación «${deck.presentation.product}» importada.`);
      } catch (err) {
        showToast(
          `No se pudo importar: ${err instanceof Error ? err.message : 'archivo inválido.'}`,
          'error'
        );
      }
    };
    reader.onerror = () => showToast('No se pudo leer el archivo.', 'error');
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDeleteGuide = () => {
    setGuideState(null);
    setGuideSubView('reader');
  };

  const handleCreateGuideFromBrief = () => {
    setGuideState({
      brief: JSON.parse(JSON.stringify(EMPTY_GUIDE_BRIEF)) as TrainingGuideBrief,
      markdown: '',
    });
    setGuideSubView('brief');
  };

  // Con la biblioteca vacía, las vistas que dependen de un deck activo no aplican.
  useEffect(() => {
    if (records.length === 0 && (activeTab === 'presentacion' || activeTab === 'json')) {
      setActiveTab('guardadas');
    }
  }, [records.length, activeTab]);

  const currentSectionTitle =
    activeTab === 'inicio'
      ? 'Inicio'
      : activeTab === 'presentacion'
        ? `${activeDeck.presentation.product} / Presentación`
        : activeTab === 'guia'
          ? guideState
            ? `${guideState.brief.productName} / Guía de Uso`
            : 'Guía de Capacitación'
          : activeTab === 'brief'
            ? 'Nueva presentación'
            : activeTab === 'json'
              ? `${activeDeck.presentation.product} / Salida JSON`
              : 'Documentos Guardados';

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 flex transition-colors duration-200">
      {/* Collapsible Left Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onToggleCollapse={() => setSidebarOpen((v) => !v)}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onSelectGuideSubView={setGuideSubView}
        onCreateGuide={handleCreateGuideFromBrief}
        records={records}
        activeDeckId={activeRecord?.id ?? ''}
        onSelectDeck={handleSelectRecord}
        guideProductName={guideState?.brief.productName}
      />

      {/* Right Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 zent-panel">
          <div className="flex items-center justify-between gap-4 px-5 py-3">
            {/* Zone 1: Sidebar toggle + Context Title */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label="Abrir menú lateral"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-600 dark:text-slate-300"
              >
                <Menu className="h-4 w-4" />
              </button>

              {!sidebarOpen && (
                <button
                  type="button"
                  aria-label="Expandir menú lateral"
                  onClick={() => setSidebarOpen(true)}
                  className="hidden lg:inline-flex rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <PanelLeftOpen className="h-4 w-4" />
                </button>
              )}

              <span className="font-display text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                {currentSectionTitle}
              </span>
            </div>

            {/* Zone 2: Live Search */}
            <div ref={searchRef} className="relative hidden md:block w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Buscar en slides o guía..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Limpiar búsqueda"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {searchOpen && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 shadow-lg z-40">
                  {searchResults.length === 0 ? (
                    <div className="px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                      Sin resultados para "{searchQuery}"
                    </div>
                  ) : (
                    searchResults.map((res, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          if (res.kind === 'slide') {
                            setCurrentOrder(res.order);
                            setActiveTab('presentacion');
                          } else {
                            setActiveTab('guia');
                            setGuideSubView('reader');
                          }
                          setSearchOpen(false);
                        }}
                        className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {res.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {res.subtitle}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Zone 3: Theme Toggle + Primary Action */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                aria-label="Cambiar tema claro u oscuro"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              {records.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={handleShareHtml}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Compartir</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPdfOpen(true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    Exportar PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(true)}
                    className="inline-flex items-center gap-2 rounded-lg zent-btn-primary px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Presentar
                  </button>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-5 sm:px-8 py-6">
          <Suspense fallback={<ViewFallback />}>
          {activeTab === 'presentacion' && (
            <div className="space-y-5">
              {/* Slide Controls + Quick Slide Dropdown */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <DropdownMenu
                    label={`Slide ${String(currentSlide.order).padStart(2, '0')}: ${
                      SLIDE_STRUCTURE_META.find((m) => m.order === currentSlide.order)?.label ||
                      currentSlide.type
                    }`}
                    options={slideDropdownOptions}
                    selectedId={String(currentSlide.order)}
                    onSelect={(id) => setCurrentOrder(Number(id))}
                  />

                  <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{activeDeck.presentation.audience}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">Tono {activeDeck.presentation.tone}</span>
                    {audit.totalPending > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-amber-700 dark:text-amber-400 tabular-nums">
                          {audit.totalPending} por confirmar
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setCurrentOrder((o) => Math.max(1, o - 1))}
                    disabled={currentSlide.order <= 1}
                    aria-label="Slide anterior"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentOrder((o) => Math.min(activeDeck.slides.length, o + 1))
                    }
                    disabled={currentSlide.order >= activeDeck.slides.length}
                    aria-label="Siguiente slide"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
                  >
                    Siguiente
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Animated 16:9 Slide Canvas */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeRecord?.id ?? 'none'}-${currentSlide.order}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  <SlideCanvas
                    slide={currentSlide}
                    productName={activeDeck.presentation.product}
                    onUpdateSlide={handleUpdateSlide}
                  />
                </motion.div>
              </AnimatePresence>

              {/* Expandable Presenter Notes + Visual Hint */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 zent-panel overflow-hidden">
                <button
                  type="button"
                  aria-expanded={notesExpanded}
                  onClick={() => setNotesExpanded((v) => !v)}
                  className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Notas del presentador y guía visual
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      ·
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      Título: {currentSlideAudit?.titleWordCount || 0} palabras
                    </span>
                    {currentSlideAudit &&
                    (currentSlideAudit.titleTooLong ||
                      currentSlideAudit.jargonFound.length > 0) ? (
                      <span className="inline-flex items-center gap-1 font-medium text-red-700 dark:text-red-400">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {currentSlideAudit.jargonFound.length > 0
                          ? `Evitar: ${currentSlideAudit.jargonFound.join(', ')}`
                          : 'Título excede el límite'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Reglas cumplidas
                      </span>
                    )}
                  </div>

                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                      notesExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {notesExpanded && (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-12 border-t border-slate-100 dark:border-slate-800 p-5">
                    <div className="md:col-span-7">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Guion conversacional para la reunión
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {currentSlide.presenter_notes}
                      </p>
                    </div>
                    <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-4 md:pt-0 md:pl-5">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Referencia visual recomendada
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {currentSlide.visual_hint}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'guia' &&
            (guideState ? (
              <TrainingGuideView
                initialBrief={guideState.brief}
                initialMarkdown={guideState.markdown}
                subView={guideSubView}
                onChangeSubView={setGuideSubView}
                onUpdateGuide={(markdown, brief) => setGuideState({ markdown, brief })}
                onDeleteGuide={handleDeleteGuide}
                searchQuery={searchQuery}
              />
            ) : (
              <div className="max-w-3xl mx-auto rounded-xl border border-slate-200 dark:border-slate-800 zent-panel-deep zent-fade-in p-10 text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full zent-gradient-icon">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    No tienes una guía de capacitación
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    Puedes crear una nueva desde un brief operativo en pocos minutos.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleCreateGuideFromBrief}
                    className="inline-flex items-center gap-2 rounded-lg zent-btn-primary px-4 py-2 text-xs font-semibold"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Crear desde Brief
                  </button>
                </div>
              </div>
            ))}

          {activeTab === 'inicio' && (
            <HomeView
              records={records}
              guideProductName={guideState?.brief.productName}
              onCreatePresentation={() => setActiveTab('brief')}
              onCreateGuide={handleCreateGuideFromBrief}
              onImportClick={() => importInputRef.current?.click()}
              onSelectRecord={handleSelectRecord}
              onOpenGuide={() => {
                setActiveTab('guia');
                setGuideSubView('reader');
              }}
              onOpenLibrary={() => setActiveTab('guardadas')}
            />
          )}

          {activeTab === 'brief' && (
            <CreationWizard
              records={records}
              onDeckGenerated={handleDeckGenerated}
            />
          )}

          {activeTab === 'json' && (
            <JsonExportView
              deck={activeDeck}
              allowJargon={activeBrief.allowTechnicalJargon}
              onSelectSlide={(order) => {
                setCurrentOrder(order);
                setActiveTab('presentacion');
              }}
              onUpdateDeck={(updatedDeck) => {
                if (!activeRecord) return;
                setRecords((prev) =>
                  prev.map((rec) =>
                    rec.id === activeRecord.id
                      ? { ...rec, deck: updatedDeck, updatedAt: new Date().toISOString() }
                      : rec
                  )
                );
              }}
            />
          )}

          {activeTab === 'guardadas' && (
            <SavedDecksView
              records={records}
              activeId={activeRecord?.id ?? ''}
              onSelectRecord={handleSelectRecord}
              onDeleteRecord={handleDeleteRecord}
              onCloneRecord={handleCloneRecord}
              onCustomizeRecord={handleCustomizeRecord}
              checkpoints={checkpoints}
              onSaveCheckpoint={handleSaveCheckpoint}
              onRestoreCheckpoint={handleRestoreCheckpoint}
              onDeleteCheckpoint={handleDeleteCheckpoint}
              onExportBackup={handleExportBackup}
              onRestoreBackupClick={() => restoreInputRef.current?.click()}
              onCreateNew={() => setActiveTab('brief')}
              onImportClick={() => importInputRef.current?.click()}
            />
          )}
          </Suspense>
        </main>
      </div>

      {isFullscreen && (
        <Suspense fallback={null}>
          <PresentationMode
            deck={activeDeck}
            initialSlideOrder={currentSlide.order}
            onClose={() => setIsFullscreen(false)}
          />
        </Suspense>
      )}

      {pdfOpen && activeRecord && (
        <Suspense fallback={null}>
          <PdfExportView deck={activeDeck} onClose={() => setPdfOpen(false)} />
        </Suspense>
      )}

      {/* Minimalist floating system info button */}
      {!isFullscreen && !pdfOpen && (
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          aria-label="Guía práctica e información del sistema"
          title="Guía práctica de Zent"
          className="no-print fixed bottom-6 right-6 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 shadow-lg shadow-blue-700/10 dark:shadow-black/40 hover:border-blue-700 hover:text-blue-700 dark:hover:border-blue-500 dark:hover:text-blue-400 zent-hover-lift transition-colors"
        >
          <HelpCircle className="h-5 w-5" />
        </button>
      )}

      <Suspense fallback={null}>
        <SystemHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      </Suspense>

      <input
        ref={importInputRef}
        type="file"
        accept=".json,.md,application/json,text/markdown"
        onChange={handleImportFile}
        className="hidden"
        aria-label="Importar archivo (.json o .md)"
      />

      <input
        ref={restoreInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleRestoreBackupFile}
        className="hidden"
        aria-label="Restaurar respaldo"
      />

      {toast && (
        <Toast message={toast.message} variant={toast.variant} onDismiss={() => setToast(null)} />
      )}
    </div>
  );
}
