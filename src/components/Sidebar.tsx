import {
  BookOpen,
  ChevronDown,
  FileCode2,
  FileText,
  FolderOpen,
  Home,
  Library,
  PanelLeftClose,
  Plus,
  Presentation,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { SavedDeckRecord } from '../types';

// Mantener sincronizado con package.json (ver AGENTS.md → "versiones sincronizadas").
const APP_VERSION = 'v1.6.4';

export type WorkspaceTab = 'inicio' | 'presentacion' | 'guia' | 'brief' | 'json' | 'guardadas';
export type GuideSubView = 'reader' | 'edit' | 'brief';

interface SidebarProps {
  isOpen: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleCollapse: () => void;
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onSelectGuideSubView: (sub: GuideSubView) => void;
  onCreateGuide: () => void;
  records: SavedDeckRecord[];
  activeDeckId: string;
  onSelectDeck: (rec: SavedDeckRecord) => void;
  guideProductName?: string;
}

export function Sidebar({
  isOpen,
  mobileOpen,
  onCloseMobile,
  onToggleCollapse,
  activeTab,
  onSelectTab,
  onSelectGuideSubView,
  onCreateGuide,
  records,
  activeDeckId,
  onSelectDeck,
  guideProductName,
}: SidebarProps) {
  const [openGroups, setOpenGroups] = useState<{
    presentaciones: boolean;
    guias: boolean;
    config: boolean;
  }>({
    presentaciones: true,
    guias: true,
    config: true,
  });

  const toggleGroup = (key: keyof typeof openGroups) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Clases compartidas de la navegación (identidad «Cristal Aurora»).
  const itemBase =
    'relative w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors';
  const itemActive =
    'bg-violet-50/80 dark:bg-violet-950/50 font-semibold text-violet-800 dark:text-violet-200';
  const itemIdle =
    'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-200';
  const itemIdleDoc =
    'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70';
  const groupHeader =
    'w-full flex items-center justify-between rounded-lg px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors';

  // Indicador de sección activa: barra vertical con degradado aurora.
  const ActiveBar = () => (
    <span
      aria-hidden="true"
      className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-violet-500 to-cyan-400"
    />
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between zent-panel border-r border-slate-200 dark:border-slate-800">
      <div>
        {/* Brand Row con resplandor aurora sutil */}
        <div className="relative flex items-center justify-between overflow-hidden border-b border-slate-200 dark:border-slate-800 px-4 py-3.5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-violet-500/10 via-cyan-400/8 to-transparent"
          />
          <button
            type="button"
            onClick={() => {
              onSelectTab('inicio');
              onCloseMobile();
            }}
            className="relative font-display text-base font-extrabold tracking-tight zent-gradient-text whitespace-nowrap"
          >
            Zent
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Colapsar menú lateral"
            className="relative hidden lg:inline-flex rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú"
            className="relative lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navegación en grupos */}
        <div className="p-3 space-y-5 overflow-y-auto max-h-[calc(100vh-130px)]">
          {/* Inicio */}
          <button
            type="button"
            onClick={() => {
              onSelectTab('inicio');
              onCloseMobile();
            }}
            className={`${itemBase} ${activeTab === 'inicio' ? itemActive : itemIdle}`}
          >
            {activeTab === 'inicio' && <ActiveBar />}
            <Home className="h-3.5 w-3.5 shrink-0" />
            <span>Inicio</span>
          </button>

          {/* Group 1: Presentaciones */}
          <div>
            <button
              type="button"
              onClick={() => toggleGroup('presentaciones')}
              className={groupHeader}
            >
              <span className="flex items-center gap-2">
                <Presentation className="h-3 w-3" />
                Presentaciones
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  openGroups.presentaciones ? 'rotate-0' : '-rotate-90'
                }`}
              />
            </button>

            {openGroups.presentaciones && (
              <div className="mt-1.5 space-y-0.5">
                {records.map((rec) => {
                  const isCurrent = activeTab === 'presentacion' && rec.id === activeDeckId;
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => {
                        onSelectDeck(rec);
                        onCloseMobile();
                      }}
                      className={`${itemBase} ${isCurrent ? itemActive : itemIdleDoc}`}
                    >
                      {isCurrent && <ActiveBar />}
                      <FileText className="h-3.5 w-3.5 shrink-0 opacity-70" />
                      <span className="min-w-0 flex-1 truncate">
                        {rec.deck.presentation.product}
                      </span>
                    </button>
                  );
                })}

                <div
                  aria-hidden="true"
                  className="mx-2 my-1.5 border-t border-slate-200/70 dark:border-slate-800/70"
                />

                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('brief');
                    onCloseMobile();
                  }}
                  className={`${itemBase} ${activeTab === 'brief' ? itemActive : itemIdle}`}
                >
                  {activeTab === 'brief' && <ActiveBar />}
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span>Nueva presentación</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('json');
                    onCloseMobile();
                  }}
                  className={`${itemBase} ${activeTab === 'json' ? itemActive : itemIdle}`}
                >
                  {activeTab === 'json' && <ActiveBar />}
                  <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Salida JSON</span>
                </button>
              </div>
            )}
          </div>

          {/* Group 2: Guías de Capacitación */}
          <div>
            <button type="button" onClick={() => toggleGroup('guias')} className={groupHeader}>
              <span className="flex items-center gap-2">
                <BookOpen className="h-3 w-3" />
                Guías
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  openGroups.guias ? 'rotate-0' : '-rotate-90'
                }`}
              />
            </button>

            {openGroups.guias && (
              <div className="mt-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('guia');
                    onSelectGuideSubView('reader');
                    onCloseMobile();
                  }}
                  className={`${itemBase} ${activeTab === 'guia' ? itemActive : itemIdleDoc}`}
                >
                  {activeTab === 'guia' && <ActiveBar />}
                  <FileText className="h-3.5 w-3.5 shrink-0 opacity-70" />
                  <span className="min-w-0 flex-1 truncate">
                    {guideProductName ? `Guía de Uso · ${guideProductName}` : 'Guía de Uso'}
                  </span>
                </button>

                <div
                  aria-hidden="true"
                  className="mx-2 my-1.5 border-t border-slate-200/70 dark:border-slate-800/70"
                />

                <button
                  type="button"
                  onClick={() => {
                    onCreateGuide();
                    onCloseMobile();
                  }}
                  className={`${itemBase} ${itemIdle}`}
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span>Nueva guía de Capacitación</span>
                </button>
              </div>
            )}
          </div>

          {/* Group 3: Biblioteca */}
          <div>
            <button type="button" onClick={() => toggleGroup('config')} className={groupHeader}>
              <span className="flex items-center gap-2">
                <Library className="h-3 w-3" />
                Biblioteca
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  openGroups.config ? 'rotate-0' : '-rotate-90'
                }`}
              />
            </button>

            {openGroups.config && (
              <div className="mt-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('guardadas');
                    onCloseMobile();
                  }}
                  className={`${itemBase} ${activeTab === 'guardadas' ? itemActive : itemIdleDoc}`}
                >
                  {activeTab === 'guardadas' && <ActiveBar />}
                  <FolderOpen className="h-3.5 w-3.5 shrink-0 opacity-70" />
                  <span>Documentos guardados</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 px-4 py-3 text-[11px] text-slate-500 dark:text-slate-400">
        <span>Zent · Tu discurso, en foco</span>
        <span className="rounded-full border border-slate-200 dark:border-slate-800 px-1.5 py-0.5 text-[9px] font-semibold text-slate-400 dark:text-slate-500">
          {APP_VERSION}
        </span>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`no-print hidden lg:block shrink-0 transition-all duration-200 ease-in-out overflow-hidden ${
          isOpen ? 'w-64' : 'w-0'
        }`}
      >
        <div className="w-64 h-screen sticky top-0">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
