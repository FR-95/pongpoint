import { useEffect, useRef } from 'react';

import { useTexts } from '../hooks/useTexts';
import type { Pair } from '../types';
import styles from './ResultOverlay.module.css';

interface Props {
  winnerName: string;
  sets: Pair<number>;
  onRematch: () => void;
  onNewMatch: () => void;
  onOpenSettings: () => void;
}

export function ResultOverlay({ winnerName, sets, onRematch, onNewMatch, onOpenSettings }: Props) {
  const texts = useTexts();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialog.showModal) dialog.showModal();
    else dialog.open = true;
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.overlay}
      aria-label={texts.result.label}
      // Der Endstand ist ein Zustand, kein wegklickbarer Dialog.
      onCancel={(event) => event.preventDefault()}
    >
      <div className={styles.sheet}>
        <h1 className={styles.heading}>{texts.result.heading(winnerName)}</h1>
        <p className={styles.sets}>{texts.result.sets(sets[0], sets[1])}</p>

        <div className={styles.buttons}>
          <button
            type="button"
            className={`${styles.button} ${styles.primary}`}
            onClick={onRematch}
          >
            {texts.result.rematch}
          </button>
          <button type="button" className={styles.button} onClick={onNewMatch}>
            {texts.result.newMatch}
          </button>
          <button type="button" className={styles.button} onClick={onOpenSettings}>
            {texts.controls.settings}
          </button>
        </div>
      </div>
    </dialog>
  );
}
