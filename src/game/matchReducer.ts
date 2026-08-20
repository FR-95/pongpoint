import { INITIAL_MATCH } from '../constants';
import type { MatchSnapshot, MatchState, Pair, PlayerId, RuleSet } from '../types';

export type MatchAction =
  | { type: 'point'; player: PlayerId; delta: 1 | -1; rules: RuleSet }
  | { type: 'undo' }
  | { type: 'newSet' }
  | { type: 'newMatch'; resetNames: boolean }
  | { type: 'rename'; player: PlayerId; name: string };

const MAX_HISTORY = 200;

const other = (player: PlayerId): PlayerId => (player === 0 ? 1 : 0);

const snapshot = ({ points, sets, firstServer }: MatchState): MatchSnapshot => ({
  points,
  sets,
  firstServer,
});

const withHistory = (state: MatchState, next: MatchSnapshot): MatchState => ({
  ...state,
  ...next,
  history: [...state.history, snapshot(state)].slice(-MAX_HISTORY),
});

const setWinner = (points: readonly [number, number], rules: RuleSet): PlayerId | null => {
  const [a, b] = points;
  if (a >= rules.pointsPerSet && a - b >= rules.winBy) return 0;
  if (b >= rules.pointsPerSet && b - a >= rules.winBy) return 1;
  if (rules.skunkAt > 0) {
    if (a >= rules.skunkAt && b === 0) return 0;
    if (b >= rules.skunkAt && a === 0) return 1;
  }
  return null;
};

export const matchWinner = (state: MatchState, rules: RuleSet): PlayerId | null => {
  if (state.sets[0] >= rules.setsToWin) return 0;
  if (state.sets[1] >= rules.setsToWin) return 1;
  return null;
};

const pointsWith = (points: Pair<number>, player: PlayerId): [number, number] => {
  const next: [number, number] = [...points];
  next[player] += 1;
  return next;
};

/** Satzball: ein weiterer Punkt würde den Satz entscheiden – winBy und skunkAt gelten mit. */
export const isSetPoint = (state: MatchState, rules: RuleSet, player: PlayerId): boolean =>
  setWinner(pointsWith(state.points, player), rules) === player;

export const isMatchPoint = (state: MatchState, rules: RuleSet, player: PlayerId): boolean =>
  isSetPoint(state, rules, player) && state.sets[player] + 1 >= rules.setsToWin;

/** Aufschlagrecht ergibt sich aus dem Satzstand: alle `serveEvery` Punkte, ab Deuce jeder Punkt. */
export const currentServer = (
  points: readonly [number, number],
  firstServer: PlayerId,
  rules: RuleSet,
): PlayerId => {
  const deucePoint = rules.pointsPerSet - 1;
  const total = points[0] + points[1];
  const isDeuce = points[0] >= deucePoint && points[1] >= deucePoint;
  const changes = isDeuce
    ? Math.floor((deucePoint * 2) / rules.serveEvery) + (total - deucePoint * 2)
    : Math.floor(total / rules.serveEvery);
  return changes % 2 === 0 ? firstServer : other(firstServer);
};

export const matchReducer = (state: MatchState, action: MatchAction): MatchState => {
  switch (action.type) {
    case 'point': {
      const { player, delta, rules } = action;
      const value = state.points[player] + delta;
      if (value < 0) return state;

      const points: [number, number] = [...state.points];
      points[player] = value;

      if (delta === 1 && rules.autoSets) {
        const winner = setWinner(points, rules);
        if (winner !== null) {
          const sets: [number, number] = [...state.sets];
          sets[winner] += 1;
          return withHistory(state, {
            points: [0, 0],
            sets,
            firstServer: other(state.firstServer),
          });
        }
      }

      return withHistory(state, { points, sets: state.sets, firstServer: state.firstServer });
    }

    case 'undo': {
      const previous = state.history.at(-1);
      if (!previous) return state;
      return { ...state, ...previous, history: state.history.slice(0, -1) };
    }

    case 'newSet':
      return withHistory(state, {
        points: [0, 0],
        sets: state.sets,
        firstServer: other(state.firstServer),
      });

    case 'newMatch':
      return action.resetNames ? INITIAL_MATCH : { ...INITIAL_MATCH, names: state.names };

    case 'rename': {
      const names: [string, string] = [...state.names];
      names[action.player] = action.name.trim() || INITIAL_MATCH.names[action.player];
      return { ...state, names };
    }

    default:
      return state;
  }
};
