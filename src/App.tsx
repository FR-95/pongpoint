import { useCallback, useEffect, useReducer, useRef, useState } from 'react';

import styles from './App.module.css';
import { ControlBar } from './components/ControlBar';
import { PlayerPanel } from './components/PlayerPanel';
import { ResultOverlay } from './components/ResultOverlay';
import { SettingsPanel } from './components/SettingsPanel';
import { DEFAULT_BINDINGS, DEFAULT_SETTINGS, INITIAL_MATCH, STORAGE_KEYS } from './constants';
import {
  currentServer,
  isMatchPoint,
  isSetPoint,
  matchReducer,
  matchWinner,
} from './game/matchReducer';
import { useFullscreen } from './hooks/useFullscreen';
import { useKeyControl } from './hooks/useKeyControl';
import { read, useLocalStorage, usePersist } from './hooks/useLocalStorage';
import { useMatchSounds } from './hooks/useMatchSounds';
import { TextsContext } from './hooks/useTexts';
import { useWakeLock } from './hooks/useWakeLock';
import { isKeyBindings, isMatchState, isSettings } from './storage';
import { TEXTS } from './texts';
import type { ActionId, KeyBindings, PlayerId, Settings } from './types';

export default function App() {
  const [settings, setSettings] = useLocalStorage<Settings>(
    STORAGE_KEYS.settings,
    DEFAULT_SETTINGS,
    isSettings,
  );
  const [bindings, setBindings] = useLocalStorage<KeyBindings>(
    STORAGE_KEYS.bindings,
    DEFAULT_BINDINGS,
    isKeyBindings,
  );
  const [match, dispatch] = useReducer(matchReducer, INITIAL_MATCH, (fallback) =>
    read(STORAGE_KEYS.match, fallback, isMatchState),
  );

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [capturing, setCapturing] = useState<ActionId | null>(null);
  const [celebrating, setCelebrating] = useState<PlayerId | null>(null);

  usePersist(STORAGE_KEYS.match, match);
  useWakeLock(settings.keepAwake);
  useMatchSounds(match, settings, settings.sound);
  const fullscreen = useFullscreen();

  const winner = matchWinner(match, settings);

  useEffect(() => {
    document.documentElement.lang = settings.language;
  }, [settings.language]);

  const previousSets = useRef(match.sets);

  useEffect(() => {
    const before = previousSets.current;
    previousSets.current = match.sets;

    // Nur ein Zuwachs ist ein Satzgewinn – Undo verringert den Stand ebenfalls.
    let scorer: PlayerId | null = null;
    if (match.sets[0] > before[0]) scorer = 0;
    else if (match.sets[1] > before[1]) scorer = 1;
    if (scorer === null) {
      setCelebrating(null);
      return;
    }

    setCelebrating(scorer);
    const timer = setTimeout(() => setCelebrating(null), 1400);
    return () => clearTimeout(timer);
  }, [match.sets]);

  const runAction = useCallback(
    (action: ActionId) => {
      if (winner !== null && action !== 'undo') return;

      switch (action) {
        case 'p1Up':
          return dispatch({ type: 'point', player: 0, delta: 1, rules: settings });
        case 'p1Down':
          return dispatch({ type: 'point', player: 0, delta: -1, rules: settings });
        case 'p2Up':
          return dispatch({ type: 'point', player: 1, delta: 1, rules: settings });
        case 'p2Down':
          return dispatch({ type: 'point', player: 1, delta: -1, rules: settings });
        case 'undo':
          return dispatch({ type: 'undo' });
        case 'newSet':
          return dispatch({ type: 'newSet' });
      }
    },
    [settings, winner],
  );

  const { lastKey } = useKeyControl({
    bindings,
    onAction: runAction,
    enabled: !isSettingsOpen,
    onCapture: capturing
      ? ({ code }) => {
          setBindings((current) => ({ ...current, [capturing]: code }));
          setCapturing(null);
        }
      : null,
  });

  const server = currentServer(match.points, match.firstServer, settings);

  const renderPanel = (player: PlayerId) => (
    <PlayerPanel
      player={player}
      name={match.names[player]}
      points={match.points[player]}
      sets={match.sets[player]}
      setsToWin={settings.setsToWin}
      isServing={server === player && winner === null}
      hasWon={winner === player}
      setPoint={winner === null && isSetPoint(match, settings, player)}
      matchPoint={winner === null && isMatchPoint(match, settings, player)}
      celebrating={celebrating === player}
      locked={winner !== null}
      onPoint={() => dispatch({ type: 'point', player, delta: 1, rules: settings })}
      onDecrement={() => dispatch({ type: 'point', player, delta: -1, rules: settings })}
      onRename={(name) => dispatch({ type: 'rename', player, name })}
    />
  );

  return (
    <TextsContext value={TEXTS[settings.language]}>
      <div className={styles.app}>
        <main className={styles.board}>
          {renderPanel(0)}
          <span className={styles.divider} />
          {renderPanel(1)}
        </main>

        <ControlBar
          canUndo={match.history.length > 0}
          onUndo={() => dispatch({ type: 'undo' })}
          onNewSet={() => dispatch({ type: 'newSet' })}
          onToggleFullscreen={fullscreen.toggle}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        {isSettingsOpen && (
          <SettingsPanel
            settings={settings}
            bindings={bindings}
            capturing={capturing}
            lastKey={lastKey}
            onSettingsChange={(patch) => setSettings((current) => ({ ...current, ...patch }))}
            onCaptureStart={setCapturing}
            onResetBindings={() => setBindings({})}
            onNewMatch={() => {
              dispatch({ type: 'newMatch', resetNames: false });
              setIsSettingsOpen(false);
            }}
            onClose={() => {
              setCapturing(null);
              setIsSettingsOpen(false);
            }}
          />
        )}

        {winner !== null && !isSettingsOpen && (
          <ResultOverlay
            winnerName={match.names[winner]}
            sets={match.sets}
            onRematch={() => dispatch({ type: 'newMatch', resetNames: false })}
            onNewMatch={() => dispatch({ type: 'newMatch', resetNames: true })}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        )}
      </div>
    </TextsContext>
  );
}
