import { useTexts } from '../hooks/useTexts';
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
  const texts = useTexts();

  return (
    <nav className={styles.bar}>
      <button type="button" className={styles.button} onClick={onUndo} disabled={!canUndo}>
        {texts.controls.undo}
      </button>
      <button type="button" className={styles.button} onClick={onNewSet}>
        {texts.controls.newSet}
      </button>
      <button type="button" className={styles.button} onClick={onToggleFullscreen}>
        {texts.controls.fullscreen}
      </button>
      <button type="button" className={styles.button} onClick={onOpenSettings}>
        {texts.controls.settings}
      </button>
    </nav>
  );
}
