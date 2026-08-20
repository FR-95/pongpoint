import { describe, expect, it } from 'vitest';

import { DEFAULT_BINDINGS, DEFAULT_SETTINGS, INITIAL_MATCH, STORAGE_KEYS } from './constants';
import { read } from './hooks/useLocalStorage';
import { isKeyBindings, isMatchState, isSettings } from './storage';

describe('read', () => {
  it('nimmt gültige Daten unverändert an', () => {
    const stored = { ...DEFAULT_SETTINGS, pointsPerSet: 21 } as const;
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(stored));

    expect(read(STORAGE_KEYS.settings, DEFAULT_SETTINGS, isSettings)).toEqual(stored);
  });

  it('füllt fehlende Felder aus den Defaults auf', () => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify({ pointsPerSet: 21 }));

    expect(read(STORAGE_KEYS.settings, DEFAULT_SETTINGS, isSettings)).toEqual({
      ...DEFAULT_SETTINGS,
      pointsPerSet: 21,
    });
  });

  it('fällt bei kaputtem JSON auf die Defaults zurück', () => {
    localStorage.setItem(STORAGE_KEYS.settings, '{nicht:json');

    expect(read(STORAGE_KEYS.settings, DEFAULT_SETTINGS, isSettings)).toBe(DEFAULT_SETTINGS);
  });

  it('fällt bei Werten zurück, die kein Objekt sind', () => {
    for (const raw of ['null', '"text"', '[1,2]', '42']) {
      localStorage.setItem(STORAGE_KEYS.settings, raw);
      expect(read(STORAGE_KEYS.settings, DEFAULT_SETTINGS, isSettings)).toBe(DEFAULT_SETTINGS);
    }
  });

  it('fällt bei unbekanntem Spielstand-Format zurück', () => {
    localStorage.setItem(STORAGE_KEYS.match, JSON.stringify({ history: 'kaputt' }));

    expect(read(STORAGE_KEYS.match, INITIAL_MATCH, isMatchState)).toBe(INITIAL_MATCH);
  });
});

describe('isSettings', () => {
  it('lehnt Werte außerhalb der erlaubten Auswahl ab', () => {
    expect(isSettings({ ...DEFAULT_SETTINGS, pointsPerSet: 7 })).toBe(false);
    expect(isSettings({ ...DEFAULT_SETTINGS, setsToWin: 9 })).toBe(false);
    expect(isSettings({ ...DEFAULT_SETTINGS, winBy: 0 })).toBe(false);
    expect(isSettings({ ...DEFAULT_SETTINGS, serveEvery: 3 })).toBe(false);
    expect(isSettings({ ...DEFAULT_SETTINGS, skunkAt: 5 })).toBe(false);
    expect(isSettings({ ...DEFAULT_SETTINGS, autoSets: 'ja' })).toBe(false);
    expect(isSettings(DEFAULT_SETTINGS)).toBe(true);
  });
});

describe('isMatchState', () => {
  it('prüft Paare, Namen und jeden Eintrag der Historie', () => {
    expect(isMatchState(INITIAL_MATCH)).toBe(true);
    expect(isMatchState({ ...INITIAL_MATCH, points: [1, 2, 3] })).toBe(false);
    expect(isMatchState({ ...INITIAL_MATCH, points: [1, -1] })).toBe(false);
    expect(isMatchState({ ...INITIAL_MATCH, firstServer: 2 })).toBe(false);
    expect(isMatchState({ ...INITIAL_MATCH, names: ['nur einer'] })).toBe(false);
    expect(isMatchState({ ...INITIAL_MATCH, history: [{ points: [0, 0] }] })).toBe(false);
  });
});

describe('isKeyBindings', () => {
  it('lässt nur bekannte Aktionen mit Tastencodes zu', () => {
    expect(isKeyBindings(DEFAULT_BINDINGS)).toBe(true);
    expect(isKeyBindings({ p1Up: 'KeyA' })).toBe(true);
    expect(isKeyBindings({ unbekannt: 'KeyA' })).toBe(false);
    expect(isKeyBindings({ p1Up: 42 })).toBe(false);
  });
});
