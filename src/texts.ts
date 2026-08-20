import type { ActionId, Pair } from './types';

export const LANGUAGES = ['en', 'de'] as const;

export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'en';

/** Endonyme, damit die Auswahl unabhängig von der aktiven Sprache lesbar bleibt. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  de: 'Deutsch',
};

export interface Texts {
  defaultNames: Pair<string>;
  panel: {
    pointFor: (name: string) => string;
    decrementFor: (name: string) => string;
    nameInput: (player: number) => string;
    score: (name: string) => string;
    sets: string;
    setsProgress: (won: number, total: number) => string;
    setPoint: string;
    setWon: string;
    matchPoint: string;
    matchWon: string;
  };
  controls: {
    undo: string;
    newSet: string;
    fullscreen: string;
    settings: string;
  };
  settings: {
    title: string;
    nameHint: string;
    sectionMode: string;
    pointsPerSet: string;
    setsToWin: string;
    winBy: string;
    serveEvery: string;
    skunkAt: string;
    skunkOff: string;
    skunkOn: (points: number) => string;
    autoSets: string;
    keepAwake: string;
    sound: string;
    language: string;
    on: string;
    off: string;
    sectionRemote: string;
    remoteHint: string;
    lastKey: string;
    noKey: string;
    pressKey: string;
    resetBindings: string;
    sectionMatch: string;
    newMatch: string;
    close: string;
  };
  actions: Record<ActionId, string>;
  result: {
    label: string;
    heading: (name: string) => string;
    sets: (a: number, b: number) => string;
    rematch: string;
    newMatch: string;
  };
}

const en: Texts = {
  defaultNames: ['Player 1', 'Player 2'],
  panel: {
    pointFor: (name) => `Point for ${name}`,
    decrementFor: (name) => `Subtract a point from ${name}`,
    nameInput: (player) => `Name of player ${player}`,
    score: (name) => `Score ${name}`,
    sets: 'Sets',
    setsProgress: (won, total) => `${won} of ${total}`,
    setPoint: 'Set point',
    setWon: 'Set won',
    matchPoint: 'Match point',
    matchWon: 'Match won',
  },
  controls: {
    undo: 'Undo',
    newSet: 'New set',
    fullscreen: 'Fullscreen',
    settings: 'Settings',
  },
  settings: {
    title: 'Settings',
    nameHint: 'Tap a name on the scoreboard to change it.',
    sectionMode: 'Game mode',
    pointsPerSet: 'Points per set',
    setsToWin: 'Sets to win',
    winBy: 'Win by',
    serveEvery: 'Change serve every … points',
    skunkAt: 'End set early',
    skunkOff: 'Off',
    skunkOn: (points) => `${points}:0`,
    autoSets: 'Count sets automatically',
    keepAwake: 'Keep screen awake',
    sound: 'Sound',
    language: 'Language',
    on: 'On',
    off: 'Off',
    sectionRemote: 'Learn remote keys',
    remoteHint:
      'Tap an assignment, then press the key on your presenter, numpad or keyboard. The default keys stay active as well.',
    lastKey: 'Last key received:',
    noKey: '–',
    pressKey: 'Press a key …',
    resetBindings: 'Reset key bindings',
    sectionMatch: 'Match',
    newMatch: 'New match (sets to 0)',
    close: 'Close',
  },
  actions: {
    p1Up: 'Point player 1',
    p1Down: 'Subtract player 1',
    p2Up: 'Point player 2',
    p2Down: 'Subtract player 2',
    undo: 'Undo',
    newSet: 'New set',
  },
  result: {
    label: 'Final score',
    heading: (name) => `${name} wins`,
    sets: (a, b) => `${a} : ${b}`,
    rematch: 'Rematch',
    newMatch: 'New match',
  },
};

const de: Texts = {
  defaultNames: ['Spieler 1', 'Spieler 2'],
  panel: {
    pointFor: (name) => `Punkt für ${name}`,
    decrementFor: (name) => `Punkt abziehen für ${name}`,
    nameInput: (player) => `Name Spieler ${player}`,
    score: (name) => `Punktestand ${name}`,
    sets: 'Sätze',
    setsProgress: (won, total) => `${won} von ${total}`,
    setPoint: 'Satzball',
    setWon: 'Satz gewonnen',
    matchPoint: 'Matchball',
    matchWon: 'Spiel gewonnen',
  },
  controls: {
    undo: 'Rückgängig',
    newSet: 'Satz neu',
    fullscreen: 'Vollbild',
    settings: 'Einstellungen',
  },
  settings: {
    title: 'Einstellungen',
    nameHint: 'Namen lassen sich direkt auf der Anzeige antippen und ändern.',
    sectionMode: 'Spielmodus',
    pointsPerSet: 'Punkte pro Satz',
    setsToWin: 'Sätze zum Sieg',
    winBy: 'Punkte Vorsprung',
    serveEvery: 'Aufschlagwechsel alle … Punkte',
    skunkAt: 'Satz vorzeitig beenden',
    skunkOff: 'Aus',
    skunkOn: (points) => `${points}:0`,
    autoSets: 'Sätze automatisch zählen',
    keepAwake: 'Bildschirm wach halten',
    sound: 'Ton',
    language: 'Sprache',
    on: 'An',
    off: 'Aus',
    sectionRemote: 'Fernbedienung anlernen',
    remoteHint:
      'Taste zuweisen antippen, dann die gewünschte Taste am Presenter, Ziffernblock oder Keyboard drücken. Die Standardtasten bleiben zusätzlich aktiv.',
    lastKey: 'Zuletzt empfangene Taste:',
    noKey: '–',
    pressKey: 'Taste drücken …',
    resetBindings: 'Tastenbelegung zurücksetzen',
    sectionMatch: 'Spiel',
    newMatch: 'Neues Spiel (Sätze auf 0)',
    close: 'Schließen',
  },
  actions: {
    p1Up: 'Punkt Spieler 1',
    p1Down: 'Abzug Spieler 1',
    p2Up: 'Punkt Spieler 2',
    p2Down: 'Abzug Spieler 2',
    undo: 'Rückgängig',
    newSet: 'Satz neu',
  },
  result: {
    label: 'Endstand',
    heading: (name) => `${name} gewinnt`,
    sets: (a, b) => `${a} : ${b}`,
    rematch: 'Revanche',
    newMatch: 'Neues Spiel',
  },
};

export const TEXTS: Record<Language, Texts> = { en, de };
