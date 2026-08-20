import { useState } from 'react';

import type { PlayerId } from '../types';
import styles from './PlayerPanel.module.css';

interface Props {
  player: PlayerId;
  name: string;
  points: number;
  sets: number;
  setsToWin: number;
  isServing: boolean;
  hasWon: boolean;
  onPoint: () => void;
  onDecrement: () => void;
  onRename: (name: string) => void;
}

export function PlayerPanel({
  player,
  name,
  points,
  sets,
  setsToWin,
  isServing,
  hasWon,
  onPoint,
  onDecrement,
  onRename,
}: Props) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft !== null) onRename(draft);
    setDraft(null);
  };

  return (
    <div
      className={styles.panel}
      role="button"
      tabIndex={0}
      aria-label={`Punkt für ${name}`}
      onClick={onPoint}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onPoint();
        }
      }}
    >
      {draft === null ? (
        <button
          type="button"
          className={`${styles.name} ${isServing ? styles.serving : ''}`}
          onClick={(event) => {
            event.stopPropagation();
            setDraft(name);
          }}
        >
          {name}
        </button>
      ) : (
        <input
          className={styles.nameInput}
          value={draft}
          autoFocus
          maxLength={16}
          aria-label={`Name Spieler ${player + 1}`}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === 'Enter') commit();
            if (event.key === 'Escape') setDraft(null);
          }}
        />
      )}

      <div className={styles.score} aria-live="polite">
        {points}
      </div>

      <div className={styles.sets}>
        <span>Sätze</span>
        {Array.from({ length: setsToWin }, (_, index) => (
          <span
            key={index}
            className={`${styles.pip} ${index < sets ? styles.pipFilled : ''}`}
            aria-hidden
          />
        ))}
        <span className="sr-only">{`${sets} von ${setsToWin}`}</span>
      </div>

      {hasWon && <div className={styles.winner}>Spiel gewonnen</div>}

      <button
        type="button"
        className={`${styles.decrement} ${player === 1 ? styles.decrementRight : ''}`}
        aria-label={`Punkt abziehen für ${name}`}
        onClick={(event) => {
          event.stopPropagation();
          onDecrement();
        }}
      >
        −
      </button>
    </div>
  );
}
