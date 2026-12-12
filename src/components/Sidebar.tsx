import {
  BookOpen,
  ChevronDown,
  FileCode2,
  FolderOpen,
  Home,
  PanelLeftClose,
  Plus,
  Presentation,
  Settings,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { SavedDeckRecord } from '../types';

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

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div>
        {/* Brand Row */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 py-3.5">
          <button
            type="button"
            onClick={() => {
              onSelectTab('inicio');
              onCloseMobile();
            }}
            className="font-display text-base font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap"
          >
            Zent
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Colapsar menú lateral"
            className="hidden lg:inline-flex rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú"
            className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Collapsible Dropdown Navigation Groups */}
        <div className="p-3 space-y-4 overflow-y-auto max-h-[calc(100vh-130px)]">
          {/* Inicio */}
          <button
            type="button"
            onClick={() => {
              onSelectTab('inicio');
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
              activeTab === 'inicio'
                ? 'bg-blue-50 dark:bg-blue-950/60 font-semibold text-blue-800 dark:text-blue-200'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Home className="h-3.5 w-3.5 shrink-0" />
            <span>Inicio</span>
          </button>

          {/* Group 1: Presentaciones */}
          <div>
            <button
              type="button"
              onClick={() => toggleGroup('presentaciones')}
              className="w-full flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Presentation className="h-3.5 w-3.5" />
                Presentaciones
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  openGroups.presentaciones ? 'rotate-0' : '-rotate-90'
                }`}
              />
            </button>

            {openGroups.presentaciones && (
              <div className="mt-1 space-y-1">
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
                      className={`w-full rounded-lg px-3 py-2 text-left text-xs transition-colors truncate ${
                        isCurrent
                          ? 'bg-blue-50 dark:bg-blue-950/60 font-semibold text-blue-800 dark:text-blue-200'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {rec.deck.presentation.product}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('brief');
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    activeTab === 'brief'
                      ? 'bg-blue-50 dark:bg-blue-950/60 font-semibold text-blue-800 dark:text-blue-200'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span>Nueva presentación</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('json');
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    activeTab === 'json'
                      ? 'bg-blue-50 dark:bg-blue-950/60 font-semibold text-blue-800 dark:text-blue-200'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Salida JSON</span>
                </button>
              </div>
            )}
          </div>

          {/* Group 2: Guías de Capacitación */}
          <div>
            <button
              type="button"
              onClick={() => toggleGroup('guias')}
              className="w-full flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="h-3.5 w-3.5" />
                Guías
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  openGroups.guias ? 'rotate-0' : '-rotate-90'
                }`}
              />
            </button>

            {openGroups.guias && (
              <div className="mt-1 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('guia');
                    onSelectGuideSubView('reader');
                    onCloseMobile();
                  }}
                  className={`w-full rounded-lg px-3 py-2 text-left text-xs transition-colors truncate ${
                    activeTab === 'guia'
                      ? 'bg-blue-50 dark:bg-blue-950/60 font-semibold text-blue-800 dark:text-blue-200'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {guideProductName ? `Guía de Uso · ${guideProductName}` : 'Guía de Uso'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onCreateGuide();
                    onCloseMobile();
                  }}
                  className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span>Nueva guía de Capacitación</span>
                </button>
              </div>
            )}
          </div>

          {/* Group 3: Archivo */}
          <div>
            <button
              type="button"
              onClick={() => toggleGroup('config')}
              className="w-full flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Settings className="h-3.5 w-3.5" />
                Biblioteca
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  openGroups.config ? 'rotate-0' : '-rotate-90'
                }`}
              />
            </button>

            {openGroups.config && (
              <div className="mt-1 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('guardadas');
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    activeTab === 'guardadas'
                      ? 'bg-blue-50 dark:bg-blue-950/60 font-semibold text-blue-800 dark:text-blue-200'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <FolderOpen className="h-3.5 w-3.5 shrink-0" />
                  <span>Documentos guardados</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 px-4 py-3 text-[11px] text-slate-500 dark:text-slate-400">
        Zent · Tu discurso, en foco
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
