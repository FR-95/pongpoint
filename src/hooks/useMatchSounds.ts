import { useEffect, useRef } from 'react';

import { isMatchPoint, isSetPoint, matchWinner } from '../game/matchReducer';
import type { MatchState, RuleSet } from '../types';

/** Ein Ton: feste Höhe, oder Gleitton wenn `to` gesetzt ist. */
interface Step {
  from: number;
  to?: number;
  duration: number;
}

interface Sound {
  steps: readonly Step[];
  gain: number;
  /** Ausklingen des letzten Tons – macht den Unterschied zwischen Bestätigung und Arcade. */
  release: number;
}

// exponentialRampToValueAtTime darf nicht auf 0 rampen, sonst wirft es.
const SILENCE = 0.0001;

const SOUNDS = {
  point: { gain: 0.06, release: 0.03, steps: [{ from: 880, to: 1047, duration: 0.07 }] },
  undo: { gain: 0.06, release: 0.04, steps: [{ from: 660, to: 440, duration: 0.09 }] },
  setPoint: {
    gain: 0.12,
    release: 0.08,
    steps: [
      { from: 740, duration: 0.11 },
      { from: 988, duration: 0.11 },
    ],
  },
  setPointAgain: { gain: 0.1, release: 0.08, steps: [{ from: 988, duration: 0.11 }] },
  matchPoint: {
    gain: 0.15,
    release: 0.12,
    steps: [
      { from: 659, duration: 0.1 },
      { from: 880, duration: 0.1 },
      { from: 1175, duration: 0.18 },
    ],
  },
  matchPointAgain: { gain: 0.13, release: 0.12, steps: [{ from: 1175, duration: 0.14 }] },
  setWon: {
    gain: 0.2,
    release: 0.25,
    steps: [
      { from: 784, duration: 0.12 },
      { from: 988, duration: 0.12 },
      { from: 1319, duration: 0.26 },
    ],
  },
  matchWon: {
    gain: 0.25,
    release: 0.6,
    steps: [
      { from: 523, duration: 0.12 },
      { from: 659, duration: 0.12 },
      { from: 784, duration: 0.16 },
      { from: 1047, duration: 0.42 },
    ],
  },
} as const satisfies Record<string, Sound>;

type SoundName = keyof typeof SOUNDS;

type Cue = 'point' | 'undo' | 'setPoint' | 'matchPoint' | 'setWon' | 'matchWon';

const cueFor = (before: MatchState, after: MatchState, rules: RuleSet): Cue | null => {
  if (matchWinner(after, rules) !== null && matchWinner(before, rules) === null) return 'matchWon';
  if (after.sets[0] > before.sets[0] || after.sets[1] > before.sets[1]) return 'setWon';
  if (after.history.length < before.history.length) return 'undo';

  const scored = after.points[0] + after.points[1] > before.points[0] + before.points[1];
  if (!scored) return null;

  for (const player of [0, 1] as const) {
    if (isMatchPoint(after, rules, player) && !isMatchPoint(before, rules, player)) {
      return 'matchPoint';
    }
  }
  for (const player of [0, 1] as const) {
    if (isSetPoint(after, rules, player) && !isSetPoint(before, rules, player)) return 'setPoint';
  }
  return 'point';
};

const play = (context: AudioContext, name: SoundName) => {
  const sound: Sound = SOUNDS[name];
  const last = sound.steps.length - 1;
  let at = context.currentTime + 0.01;

  sound.steps.forEach((step, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const release = index === last ? sound.release : 0.02;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(step.from, at);
    if (step.to !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(step.to, at + step.duration);
    }

    gain.gain.setValueAtTime(SILENCE, at);
    gain.gain.exponentialRampToValueAtTime(sound.gain, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(SILENCE, at + step.duration + release);

    oscillator.connect(gain).connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + step.duration + release + 0.02);
    at += step.duration;
  });
};

/** Spielereignisse hörbar machen. Töne werden synthetisiert, damit nichts nachgeladen werden muss. */
export function useMatchSounds(match: MatchState, rules: RuleSet, enabled: boolean) {
  const contextRef = useRef<AudioContext | null>(null);
  const previous = useRef(match);
  const announced = useRef(new Set<Cue>());
  const latest = useRef({ rules, enabled });

  useEffect(() => {
    latest.current = { rules, enabled };
  });

  useEffect(() => {
    const before = previous.current;
    previous.current = match;
    if (before === match) return;

    // Zu Satzbeginn darf der volle Cue wieder kommen.
    if (match.points[0] === 0 && match.points[1] === 0) announced.current.clear();

    const { rules: current, enabled: on } = latest.current;
    if (!on || !window.AudioContext) return;

    const cue = cueFor(before, match, current);
    if (!cue) return;

    // In der Verlängerung wiederholt sich der Satz- bzw. Matchball ständig – dann nur kurz.
    let name: SoundName = cue;
    if (cue === 'setPoint' || cue === 'matchPoint') {
      if (announced.current.has(cue))
        name = cue === 'setPoint' ? 'setPointAgain' : 'matchPointAgain';
      announced.current.add(cue);
    }

    // Läuft noch im Aktivierungsfenster des Klicks bzw. Tastendrucks, sonst bliebe es stumm.
    contextRef.current ??= new AudioContext();
    void contextRef.current.resume();
    play(contextRef.current, name);
  }, [match]);

  useEffect(() => () => void contextRef.current?.close(), []);
}
