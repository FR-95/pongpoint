import type { ActionId, KeyBindings, MatchState, Settings } from './types';

export const STORAGE_KEYS = {
  match: 'tt.match.v1',
  settings: 'tt.settings.v1',
  bindings: 'tt.bindings.v1',
} as const;

export const DEFAULT_SETTINGS: Settings = {
  pointsPerSet: 11,
  setsToWin: 3,
  autoSets: true,
  keepAwake: true,
};

export const INITIAL_MATCH: MatchState = {
  names: ['Spieler 1', 'Spieler 2'],
  points: [0, 0],
  sets: [0, 0],
  firstServer: 0,
  history: [],
};

export const DEFAULT_BINDINGS: KeyBindings = {};

/** Immer aktive Standardtasten – decken gängige Presenter (Bild auf/ab, Pfeile, b/./F5) mit ab. */
export const FALLBACK_KEYS: Record<ActionId, readonly string[]> = {
  p1Up: ['ArrowLeft', 'KeyA', 'PageUp', 'Numpad1'],
  p1Down: ['KeyQ', 'Numpad4'],
  p2Up: ['ArrowRight', 'KeyL', 'PageDown', 'Numpad3'],
  p2Down: ['KeyP', 'Numpad6'],
  undo: ['Backspace', 'ArrowDown'],
  newSet: ['KeyN', 'ArrowUp'],
};

export const ACTION_LABELS: Record<ActionId, string> = {
  p1Up: 'Punkt Spieler 1',
  p1Down: 'Abzug Spieler 1',
  p2Up: 'Punkt Spieler 2',
  p2Down: 'Abzug Spieler 2',
  undo: 'Rückgängig',
  newSet: 'Satz neu',
};

export const ACTION_ORDER: readonly ActionId[] = [
  'p1Up',
  'p1Down',
  'p2Up',
  'p2Down',
  'undo',
  'newSet',
];
