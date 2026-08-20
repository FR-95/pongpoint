import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS, INITIAL_MATCH } from '../constants';
import type { MatchState, Settings } from '../types';
import { currentServer, matchReducer, matchWinner } from './matchReducer';

const settings: Settings = { ...DEFAULT_SETTINGS };

const score = (state: MatchState, player: 0 | 1, times: number, delta: 1 | -1 = 1) =>
  Array.from({ length: times }).reduce<MatchState>(
    (acc) => matchReducer(acc, { type: 'point', player, delta, settings }),
    state,
  );

describe('matchReducer', () => {
  it('zählt Punkte hoch und wieder runter', () => {
    let state = score(INITIAL_MATCH, 0, 3);
    expect(state.points).toEqual([3, 0]);

    state = score(state, 0, 1, -1);
    expect(state.points).toEqual([2, 0]);
  });

  it('geht nicht unter null', () => {
    const state = score(INITIAL_MATCH, 1, 1, -1);
    expect(state.points).toEqual([0, 0]);
    expect(state.history).toHaveLength(0);
  });

  it('vergibt den Satz bei 11 Punkten mit zwei Punkten Vorsprung', () => {
    let state = score(INITIAL_MATCH, 0, 10);
    state = score(state, 1, 5);
    state = score(state, 0, 1);

    expect(state.sets).toEqual([1, 0]);
    expect(state.points).toEqual([0, 0]);
    expect(state.firstServer).toBe(1);
  });

  it('verlängert den Satz bei Gleichstand', () => {
    let state = score(INITIAL_MATCH, 0, 10);
    state = score(state, 1, 10);
    state = score(state, 0, 1);

    expect(state.sets).toEqual([0, 0]);
    expect(state.points).toEqual([11, 10]);
  });

  it('zählt keine Sätze automatisch, wenn deaktiviert', () => {
    const manual: Settings = { ...settings, autoSets: false };
    const state = Array.from({ length: 12 }).reduce<MatchState>(
      (acc) => matchReducer(acc, { type: 'point', player: 0, delta: 1, settings: manual }),
      INITIAL_MATCH,
    );

    expect(state.points).toEqual([12, 0]);
    expect(state.sets).toEqual([0, 0]);
  });

  it('macht den letzten Schritt rückgängig', () => {
    const state = matchReducer(score(INITIAL_MATCH, 0, 2), { type: 'undo' });
    expect(state.points).toEqual([1, 0]);
  });

  it('startet einen neuen Satz ohne Satzstand zu verlieren', () => {
    let state = score(INITIAL_MATCH, 0, 11);
    state = score(state, 1, 4);
    state = matchReducer(state, { type: 'newSet' });

    expect(state.sets).toEqual([1, 0]);
    expect(state.points).toEqual([0, 0]);
  });

  it('behält die Namen bei einem neuen Spiel', () => {
    let state = matchReducer(INITIAL_MATCH, { type: 'rename', player: 0, name: 'Anna' });
    state = matchReducer(score(state, 0, 5), { type: 'newMatch' });

    expect(state.names).toEqual(['Anna', 'Spieler 2']);
    expect(state.sets).toEqual([0, 0]);
  });
});

describe('matchWinner', () => {
  it('erkennt den Sieger nach der eingestellten Satzanzahl', () => {
    const state: MatchState = { ...INITIAL_MATCH, sets: [3, 1] };
    expect(matchWinner(state, settings)).toBe(0);
    expect(matchWinner(INITIAL_MATCH, settings)).toBeNull();
  });
});

describe('currentServer', () => {
  it('wechselt alle zwei Punkte', () => {
    expect(currentServer([0, 0], 0, 11)).toBe(0);
    expect(currentServer([1, 0], 0, 11)).toBe(0);
    expect(currentServer([1, 1], 0, 11)).toBe(1);
    expect(currentServer([2, 2], 0, 11)).toBe(0);
  });

  it('wechselt ab 10:10 nach jedem Punkt', () => {
    expect(currentServer([10, 10], 0, 11)).toBe(0);
    expect(currentServer([11, 10], 0, 11)).toBe(1);
  });
});
