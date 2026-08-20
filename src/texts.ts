import type { ActionId, Pair } from './types';

export interface Texts {
  defaultNames: Pair<string>;
  panel: {
    pointFor: (name: string) => string;
    decrementFor: (name: string) => string;
    nameInput: (player: number) => string;
    score: (name: string) => string;
    sets: string;
    setsProgress: (won: number, total: number) => string;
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

export type Language = 'de';

export const DEFAULT_LANGUAGE: Language = 'de';

const de: Texts = {
  defaultNames: ['Spieler 1', 'Spieler 2'],
  panel: {
    pointFor: (name) => `Punkt für ${name}`,
    decrementFor: (name) => `Punkt abziehen für ${name}`,
    nameInput: (player) => `Name Spieler ${player}`,
    score: (name) => `Punktestand ${name}`,
    sets: 'Sätze',
    setsProgress: (won, total) => `${won} von ${total}`,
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

export const TEXTS: Record<Language, Texts> = { de };

/** Texte der aktiven Sprache. Umschalten kommt, sobald es eine zweite Sprache gibt. */
export const texts = TEXTS[DEFAULT_LANGUAGE];
