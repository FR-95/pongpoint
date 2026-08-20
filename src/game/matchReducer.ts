import { INITIAL_MATCH } from '../constants';
import type { MatchSnapshot, MatchState, PlayerId, Settings } from '../types';

export type MatchAction =
  | { type: 'point'; player: PlayerId; delta: 1 | -1; settings: Settings }
  | { type: 'undo' }
  | { type: 'newSet' }
  | { type: 'newMatch' }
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

const setWinner = (points: readonly [number, number], settings: Settings): PlayerId | null => {
  const [a, b] = points;
  if (a >= settings.pointsPerSet && a - b >= 2) return 0;
  if (b >= settings.pointsPerSet && b - a >= 2) return 1;
  return null;
};

export const matchWinner = (state: MatchState, settings: Settings): PlayerId | null => {
  if (state.sets[0] >= settings.setsToWin) return 0;
  if (state.sets[1] >= settings.setsToWin) return 1;
  return null;
};

/** Aufschlagrecht ergibt sich aus dem Satzstand: alle 2 (bzw. 5) Punkte, ab Deuce jeder Punkt. */
export const currentServer = (
  points: readonly [number, number],
  firstServer: PlayerId,
  pointsPerSet: Settings['pointsPerSet'],
): PlayerId => {
  const changeEvery = pointsPerSet === 11 ? 2 : 5;
  const deucePoint = pointsPerSet - 1;
  const total = points[0] + points[1];
  const isDeuce = points[0] >= deucePoint && points[1] >= deucePoint;
  const changes = isDeuce
    ? (deucePoint * 2) / changeEvery + (total - deucePoint * 2)
    : Math.floor(total / changeEvery);
  return ((firstServer + changes) % 2) as PlayerId;
};

export const matchReducer = (state: MatchState, action: MatchAction): MatchState => {
  switch (action.type) {
    case 'point': {
      const { player, delta, settings } = action;
      const value = state.points[player] + delta;
      if (value < 0) return state;

      const points: [number, number] = [...state.points];
      points[player] = value;

      if (delta === 1 && settings.autoSets) {
        const winner = setWinner(points, settings);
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
      return { ...INITIAL_MATCH, names: state.names };

    case 'rename': {
      const names: [string, string] = [...state.names];
      names[action.player] = action.name.trim() || INITIAL_MATCH.names[action.player];
      return { ...state, names };
    }

    default:
      return state;
  }
};
