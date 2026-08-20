import { useCallback, useReducer, useState } from 'react';

import styles from './App.module.css';
import { ControlBar } from './components/ControlBar';
import { PlayerPanel } from './components/PlayerPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { DEFAULT_BINDINGS, DEFAULT_SETTINGS, INITIAL_MATCH, STORAGE_KEYS } from './constants';
import { currentServer, matchReducer, matchWinner } from './game/matchReducer';
import { useFullscreen } from './hooks/useFullscreen';
import { useKeyControl } from './hooks/useKeyControl';
import { read, useLocalStorage, usePersist } from './hooks/useLocalStorage';
import { useWakeLock } from './hooks/useWakeLock';
import { isKeyBindings, isMatchState, isSettings } from './storage';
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

  usePersist(STORAGE_KEYS.match, match);
  useWakeLock(settings.keepAwake);
  const fullscreen = useFullscreen();

  const runAction = useCallback(
    (action: ActionId) => {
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
    [settings],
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
  const winner = matchWinner(match, settings);

  const renderPanel = (player: PlayerId) => (
    <PlayerPanel
      player={player}
      name={match.names[player]}
      points={match.points[player]}
      sets={match.sets[player]}
      setsToWin={settings.setsToWin}
      isServing={server === player && winner === null}
      hasWon={winner === player}
      onPoint={() => dispatch({ type: 'point', player, delta: 1, rules: settings })}
      onDecrement={() => dispatch({ type: 'point', player, delta: -1, rules: settings })}
      onRename={(name) => dispatch({ type: 'rename', player, name })}
    />
  );

  return (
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
            dispatch({ type: 'newMatch' });
            setIsSettingsOpen(false);
          }}
          onClose={() => {
            setCapturing(null);
            setIsSettingsOpen(false);
          }}
        />
      )}
    </div>
  );
}
