import type { Language } from './texts';

export type PlayerId = 0 | 1;

export type Pair<T> = readonly [T, T];
export type PointsPerSet = 11 | 21;
export type SetsToWin = 2 | 3 | 4;
export type WinBy = 1 | 2;
export type ServeEvery = 1 | 2 | 5;
/** Punktestand, bei dem ein Satz vorzeitig endet, solange der Gegner bei 0 steht. 0 schaltet es ab. */
export type SkunkAt = 0 | 7;

/** Alles, was der Reducer zum Rechnen braucht – ohne Anzeige-Kram. */
export interface RuleSet {
  pointsPerSet: PointsPerSet;
  setsToWin: SetsToWin;
  winBy: WinBy;
  serveEvery: ServeEvery;
  skunkAt: SkunkAt;
  autoSets: boolean;
}

export interface Settings extends RuleSet {
  keepAwake: boolean;
  sound: boolean;
  language: Language;
}

export type ActionId = 'p1Up' | 'p1Down' | 'p2Up' | 'p2Down' | 'undo' | 'newSet';

/** Zuordnung Aktion -> `KeyboardEvent.code` einer angelernten Fernbedienungstaste. */
export type KeyBindings = Partial<Record<ActionId, string>>;

export interface MatchSnapshot {
  points: Pair<number>;
  sets: Pair<number>;
  firstServer: PlayerId;
}

export interface MatchState extends MatchSnapshot {
  names: Pair<string>;
  history: MatchSnapshot[];
}
