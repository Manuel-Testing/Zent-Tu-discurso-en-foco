import {
  DeckCheckpoint,
  PresentationDeck,
  ProductBrief,
  SavedDeckRecord,
  SlideData,
  TrainingGuideBrief,
} from '../types';
import { normalizeBrief, normalizeSlide } from './importValidation';

/** Respaldo manual del trabajo completo (decks + historial + guía + tema). */
export interface WorkspaceBackup {
  format: 'zent-backup';
  version: 1;
  exportedAt: string;
  theme: 'light' | 'dark';
  decks: SavedDeckRecord[];
  checkpoints: Record<string, DeckCheckpoint[]>;
  guide: { brief: TrainingGuideBrief; markdown: string } | null;
}

export interface WorkspaceBackupInput {
  theme: 'light' | 'dark';
  records: SavedDeckRecord[];
  checkpoints: Record<string, DeckCheckpoint[]>;
  guide: { brief: TrainingGuideBrief; markdown: string } | null;
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function parseDate(value: unknown): string {
  const s = asString(value);
  return s || new Date().toISOString();
}

function normalizeRecord(raw: Record<string, unknown>): SavedDeckRecord {
  const deckRaw = raw.deck as Record<string, unknown> | undefined;
  const presentationRaw = deckRaw?.presentation as Record<string, unknown> | undefined;
  if (!deckRaw || typeof deckRaw !== 'object' || !presentationRaw || typeof presentationRaw !== 'object') {
    throw new Error('un elemento del respaldo no tiene la estructura de presentación.');
  }
  const product = asString(presentationRaw.product).trim();
  if (!product) {
    throw new Error('una presentación del respaldo no tiene nombre de producto.');
  }
  if (!Array.isArray(deckRaw.slides) || deckRaw.slides.length === 0) {
    throw new Error('una presentación del respaldo no tiene slides.');
  }
  const slides = (deckRaw.slides as Array<Partial<SlideData>>).map((s, i) => {
    if (!s || typeof s !== 'object') {
      throw new Error(`una presentación del respaldo tiene la slide ${i + 1} inválida.`);
    }
    return normalizeSlide(s, i);
  });
  const tone = asString(presentationRaw.tone, 'conversacional') as PresentationDeck['presentation']['tone'];
  const deck: PresentationDeck = {
    presentation: {
      title: asString(presentationRaw.title, product),
      product,
      audience: asString(presentationRaw.audience),
      tone: ['formal', 'conversacional', 'técnico'].includes(tone) ? tone : 'conversacional',
      total_slides:
        typeof presentationRaw.total_slides === 'number' ? presentationRaw.total_slides : slides.length,
      estimated_duration_min:
        typeof presentationRaw.estimated_duration_min === 'number'
          ? presentationRaw.estimated_duration_min
          : 15,
    },
    slides,
  };
  const briefRaw = raw.brief;
  const brief =
    briefRaw && typeof briefRaw === 'object' && !Array.isArray(briefRaw)
      ? normalizeBrief(briefRaw as Record<string, unknown>)
      : null;
  return {
    id: asString(raw.id) || `deck-${Date.now()}`,
    createdAt: parseDate(raw.createdAt),
    updatedAt: parseDate(raw.updatedAt),
    brief: brief ?? ({} as ProductBrief),
    deck,
  };
}

function normalizeCheckpoint(raw: Record<string, unknown>): DeckCheckpoint {
  const record = normalizeRecord(raw);
  return {
    id: asString(raw.id) || `chk-${Date.now()}`,
    label: asString(raw.label, 'Punto de control'),
    createdAt: record.createdAt,
    brief: record.brief,
    deck: record.deck,
  };
}

function normalizeGuide(raw: unknown): WorkspaceBackup['guide'] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const g = raw as Record<string, unknown>;
  const briefRaw = g.brief;
  if (!briefRaw || typeof briefRaw !== 'object' || Array.isArray(briefRaw)) return null;
  return {
    brief: JSON.parse(JSON.stringify(briefRaw)) as TrainingGuideBrief,
    markdown: asString(g.markdown),
  };
}

/** Construye el archivo de respaldo del trabajo completo. */
export function buildWorkspaceBackup(input: WorkspaceBackupInput): WorkspaceBackup {
  return {
    format: 'zent-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    theme: input.theme,
    decks: JSON.parse(JSON.stringify(input.records)) as SavedDeckRecord[],
    checkpoints: JSON.parse(JSON.stringify(input.checkpoints)) as Record<string, DeckCheckpoint[]>,
    guide: input.guide
      ? {
          brief: JSON.parse(JSON.stringify(input.guide.brief)) as TrainingGuideBrief,
          markdown: input.guide.markdown,
        }
      : null,
  };
}

/**
 * Valida y normaliza un archivo de respaldo `.json`. Lanza Error con mensaje
 * en español si el archivo no sirve. Nunca inventa datos: solo conserva lo
 * que contiene el archivo.
 */
export function parseWorkspaceBackup(text: string): WorkspaceBackup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('el archivo no es un JSON válido.');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('el archivo no tiene la estructura de un respaldo de Zent.');
  }
  const raw = data as Record<string, unknown>;
  if (raw.format !== 'zent-backup') {
    throw new Error('el archivo no es un respaldo de Zent (falta la marca "zent-backup").');
  }
  if (raw.version !== 1) {
    throw new Error(`la versión del respaldo (${asString(raw.version, '?')}) no es compatible.`);
  }
  if (!Array.isArray(raw.decks)) {
    throw new Error('el respaldo no contiene la lista de presentaciones.');
  }

  const decks = raw.decks.map((d, i) => {
    if (!d || typeof d !== 'object') {
      throw new Error(`la presentación ${i + 1} del respaldo tiene un formato inválido.`);
    }
    return normalizeRecord(d as Record<string, unknown>);
  });

  const checkpoints: Record<string, DeckCheckpoint[]> = {};
  const rawCheckpoints = raw.checkpoints;
  if (rawCheckpoints && typeof rawCheckpoints === 'object' && !Array.isArray(rawCheckpoints)) {
    for (const [recordId, list] of Object.entries(rawCheckpoints)) {
      if (Array.isArray(list)) {
        checkpoints[recordId] = list
          .filter((c): c is Record<string, unknown> => !!c && typeof c === 'object')
          .map((c) => normalizeCheckpoint(c));
      }
    }
  }

  return {
    format: 'zent-backup',
    version: 1,
    exportedAt: parseDate(raw.exportedAt),
    theme: raw.theme === 'dark' ? 'dark' : 'light',
    decks,
    checkpoints,
    guide: normalizeGuide(raw.guide),
  };
}

export interface BackupMergeResult {
  records: SavedDeckRecord[];
  checkpoints: Record<string, DeckCheckpoint[]>;
  guide: WorkspaceBackup['guide'];
  addedDecks: number;
  updatedDecks: number;
  addedCheckpoints: number;
}

/**
 * Combina un respaldo con el trabajo actual sin perder nada: los decks del
 * respaldo se agregan o actualizan (por id) y los que no vienen se conservan.
 */
export function mergeWorkspaceBackup(
  current: WorkspaceBackupInput,
  backup: WorkspaceBackup
): BackupMergeResult {
  const byId = new Map(current.records.map((r) => [r.id, r]));
  let addedDecks = 0;
  let updatedDecks = 0;
  for (const rec of backup.decks) {
    if (byId.has(rec.id)) updatedDecks++;
    else addedDecks++;
    byId.set(rec.id, rec);
  }

  const checkpoints: Record<string, DeckCheckpoint[]> = JSON.parse(
    JSON.stringify(current.checkpoints)
  ) as Record<string, DeckCheckpoint[]>;
  let addedCheckpoints = 0;
  for (const [recordId, list] of Object.entries(backup.checkpoints)) {
    const existing = checkpoints[recordId] ?? [];
    const existingIds = new Set(existing.map((c) => c.id));
    const merged = [...existing];
    for (const chk of list) {
      if (!existingIds.has(chk.id)) {
        merged.push(chk);
        addedCheckpoints++;
      }
    }
    merged.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    checkpoints[recordId] = merged;
  }

  return {
    records: [...byId.values()],
    checkpoints,
    guide: backup.guide ?? current.guide,
    addedDecks,
    updatedDecks,
    addedCheckpoints,
  };
}
