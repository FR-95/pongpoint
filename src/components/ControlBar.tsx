import styles from './ControlBar.module.css';

interface Props {
  canUndo: boolean;
  onUndo: () => void;
  onNewSet: () => void;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
}

export function ControlBar({
  canUndo,
  onUndo,
  onNewSet,
  onToggleFullscreen,
  onOpenSettings,
}: Props) {
  return (
    <nav className={styles.bar}>
      <button type="button" className={styles.button} onClick={onUndo} disabled={!canUndo}>
        Rückgängig
      </button>
      <button type="button" className={styles.button} onClick={onNewSet}>
        Satz neu
      </button>
      <button type="button" className={styles.button} onClick={onToggleFullscreen}>
        Vollbild
      </button>
      <button type="button" className={styles.button} onClick={onOpenSettings}>
        Einstellungen
      </button>
    </nav>
  );
}
