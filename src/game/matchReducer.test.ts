import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS, INITIAL_MATCH } from '../constants';
import type { MatchState, RuleSet } from '../types';
import { currentServer, isMatchPoint, isSetPoint, matchReducer, matchWinner } from './matchReducer';

const rules: RuleSet = { ...DEFAULT_SETTINGS };

const score = (state: MatchState, player: 0 | 1, times: number, delta: 1 | -1 = 1) =>
  Array.from({ length: times }).reduce<MatchState>(
    (acc) => matchReducer(acc, { type: 'point', player, delta, rules }),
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
    const manual: RuleSet = { ...rules, autoSets: false };
    const state = Array.from({ length: 12 }).reduce<MatchState>(
      (acc) => matchReducer(acc, { type: 'point', player: 0, delta: 1, rules: manual }),
      INITIAL_MATCH,
    );

    expect(state.points).toEqual([12, 0]);
    expect(state.sets).toEqual([0, 0]);
  });

  it('vergibt den Satz ohne Vorsprung, wenn winBy auf 1 steht', () => {
    const suddenDeath: RuleSet = { ...rules, winBy: 1 };
    let state = score(INITIAL_MATCH, 0, 10);
    state = score(state, 1, 10);
    state = matchReducer(state, { type: 'point', player: 0, delta: 1, rules: suddenDeath });

    expect(state.sets).toEqual([1, 0]);
    expect(state.points).toEqual([0, 0]);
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
    state = matchReducer(score(state, 0, 5), { type: 'newMatch', resetNames: false });

    expect(state.names).toEqual(['Anna', INITIAL_MATCH.names[1]]);
    expect(state.sets).toEqual([0, 0]);
  });

  it('setzt die Namen zurück, wenn resetNames gesetzt ist', () => {
    let state = matchReducer(INITIAL_MATCH, { type: 'rename', player: 0, name: 'Anna' });
    state = matchReducer(state, { type: 'newMatch', resetNames: true });

    expect(state.names).toEqual(INITIAL_MATCH.names);
  });

  it('beendet den Satz bei 7:0, wenn skunkAt aktiv ist', () => {
    const skunk: RuleSet = { ...rules, skunkAt: 7 };
    const state = Array.from({ length: 7 }).reduce<MatchState>(
      (acc) => matchReducer(acc, { type: 'point', player: 0, delta: 1, rules: skunk }),
      INITIAL_MATCH,
    );

    expect(state.sets).toEqual([1, 0]);
    expect(state.points).toEqual([0, 0]);
  });

  it('greift die 7:0-Regel nicht, sobald der Gegner punktet', () => {
    const skunk: RuleSet = { ...rules, skunkAt: 7 };
    let state = matchReducer(INITIAL_MATCH, { type: 'point', player: 1, delta: 1, rules: skunk });
    state = Array.from({ length: 7 }).reduce<MatchState>(
      (acc) => matchReducer(acc, { type: 'point', player: 0, delta: 1, rules: skunk }),
      state,
    );

    expect(state.sets).toEqual([0, 0]);
    expect(state.points).toEqual([7, 1]);
  });

  it('lässt 7:0 normal weiterlaufen, wenn skunkAt aus ist', () => {
    const state = score(INITIAL_MATCH, 0, 7);

    expect(state.sets).toEqual([0, 0]);
    expect(state.points).toEqual([7, 0]);
  });
});

describe('matchWinner', () => {
  it('erkennt den Sieger nach der eingestellten Satzanzahl', () => {
    const state: MatchState = { ...INITIAL_MATCH, sets: [3, 1] };
    expect(matchWinner(state, rules)).toBe(0);
    expect(matchWinner(INITIAL_MATCH, rules)).toBeNull();
  });
});

describe('currentServer', () => {
  it('wechselt alle fünf Punkte', () => {
    expect(currentServer([0, 0], 0, rules)).toBe(0);
    expect(currentServer([4, 0], 0, rules)).toBe(0);
    expect(currentServer([3, 2], 0, rules)).toBe(1);
    expect(currentServer([5, 5], 0, rules)).toBe(0);
  });

  it('folgt einem abweichenden serveEvery', () => {
    const everyTwo: RuleSet = { ...rules, serveEvery: 2 };
    expect(currentServer([1, 0], 0, everyTwo)).toBe(0);
    expect(currentServer([1, 1], 0, everyTwo)).toBe(1);
    expect(currentServer([2, 2], 0, everyTwo)).toBe(0);
  });

  it('wechselt ab 10:10 nach jedem Punkt', () => {
    expect(currentServer([10, 10], 0, rules)).toBe(0);
    expect(currentServer([11, 10], 0, rules)).toBe(1);
    expect(currentServer([11, 11], 0, rules)).toBe(0);
  });
});

describe('isSetPoint', () => {
  it('braucht den eingestellten Vorsprung', () => {
    expect(isSetPoint({ ...INITIAL_MATCH, points: [10, 5] }, rules, 0)).toBe(true);
    expect(isSetPoint({ ...INITIAL_MATCH, points: [9, 5] }, rules, 0)).toBe(false);
    expect(isSetPoint({ ...INITIAL_MATCH, points: [10, 10] }, rules, 0)).toBe(false);
    expect(isSetPoint({ ...INITIAL_MATCH, points: [11, 10] }, rules, 0)).toBe(true);
  });

  it('folgt der 7:0-Regel', () => {
    const skunk: RuleSet = { ...rules, skunkAt: 7 };
    expect(isSetPoint({ ...INITIAL_MATCH, points: [6, 0] }, skunk, 0)).toBe(true);
    expect(isSetPoint({ ...INITIAL_MATCH, points: [6, 1] }, skunk, 0)).toBe(false);
  });
});

describe('isMatchPoint', () => {
  it('gilt nur im entscheidenden Satz', () => {
    const state: MatchState = { ...INITIAL_MATCH, points: [10, 5], sets: [2, 0] };
    expect(isMatchPoint(state, rules, 0)).toBe(true);
    expect(isMatchPoint({ ...state, sets: [1, 0] }, rules, 0)).toBe(false);
    expect(isMatchPoint(state, rules, 1)).toBe(false);
  });
});
