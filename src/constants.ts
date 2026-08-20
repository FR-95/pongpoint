import { DEFAULT_LANGUAGE, TEXTS } from './texts';
import type {
  ActionId,
  KeyBindings,
  MatchState,
  PointsPerSet,
  ServeEvery,
  Settings,
  SetsToWin,
  SkunkAt,
  WinBy,
} from './types';

export const STORAGE_KEYS = {
  match: 'tt.match.v1',
  settings: 'tt.settings.v1',
  bindings: 'tt.bindings.v1',
} as const;

/** Einzige Quelle für die wählbaren Regelwerte – Dialog und Validierung lesen hier. */
export const RULE_OPTIONS = {
  pointsPerSet: [11, 21],
  setsToWin: [2, 3, 4],
  winBy: [1, 2],
  serveEvery: [1, 2, 5],
  skunkAt: [0, 7],
} as const satisfies {
  pointsPerSet: readonly PointsPerSet[];
  setsToWin: readonly SetsToWin[];
  winBy: readonly WinBy[];
  serveEvery: readonly ServeEvery[];
  skunkAt: readonly SkunkAt[];
};

export const DEFAULT_SETTINGS: Settings = {
  pointsPerSet: 11,
  setsToWin: 3,
  winBy: 2,
  serveEvery: 5,
  skunkAt: 0,
  autoSets: true,
  keepAwake: true,
  sound: true,
  language: DEFAULT_LANGUAGE,
};

// Der Reducer ist rein, deshalb sind die Default-Namen an die Default-Sprache gebunden.
export const INITIAL_MATCH: MatchState = {
  names: TEXTS[DEFAULT_LANGUAGE].defaultNames,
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

export const ACTION_ORDER: readonly ActionId[] = [
  'p1Up',
  'p1Down',
  'p2Up',
  'p2Down',
  'undo',
  'newSet',
];
