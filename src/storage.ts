import { ACTION_ORDER } from './constants';
import type {
  KeyBindings,
  MatchSnapshot,
  MatchState,
  Pair,
  PlayerId,
  PointsPerSet,
  Settings,
  SetsToWin,
} from './types';

/** Nur an der JSON-Grenze: vor der Prüfung ist die Form unbekannt. */
type Unvalidated = { readonly [key: string]: unknown };

export const isObject = (value: unknown): value is Unvalidated =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isString = (value: unknown): value is string => typeof value === 'string';

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

const isPlayerId = (value: unknown): value is PlayerId => value === 0 || value === 1;

const isOneOf = <T>(allowed: readonly T[], value: unknown): value is T =>
  allowed.some((entry) => entry === value);

const isPairOf = <T>(value: unknown, isItem: (entry: unknown) => entry is T): value is Pair<T> =>
  Array.isArray(value) && value.length === 2 && value.every(isItem);

const POINTS_PER_SET: readonly PointsPerSet[] = [11, 21];
const SETS_TO_WIN: readonly SetsToWin[] = [2, 3, 4];

const isSnapshot = (value: unknown): value is MatchSnapshot =>
  isObject(value) &&
  isPairOf(value.points, isCount) &&
  isPairOf(value.sets, isCount) &&
  isPlayerId(value.firstServer);

export const isMatchState = (value: unknown): value is MatchState =>
  isObject(value) &&
  isSnapshot(value) &&
  isPairOf(value.names, isString) &&
  Array.isArray(value.history) &&
  value.history.every(isSnapshot);

export const isSettings = (value: unknown): value is Settings =>
  isObject(value) &&
  isOneOf(POINTS_PER_SET, value.pointsPerSet) &&
  isOneOf(SETS_TO_WIN, value.setsToWin) &&
  typeof value.autoSets === 'boolean' &&
  typeof value.keepAwake === 'boolean';

export const isKeyBindings = (value: unknown): value is KeyBindings =>
  isObject(value) &&
  Object.entries(value).every(([action, code]) => isOneOf(ACTION_ORDER, action) && isString(code));
