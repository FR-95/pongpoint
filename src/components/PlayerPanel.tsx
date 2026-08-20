import { useState } from 'react';

import { useTexts } from '../hooks/useTexts';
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
  setPoint: boolean;
  matchPoint: boolean;
  celebrating: boolean;
  locked: boolean;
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
  setPoint,
  matchPoint,
  celebrating,
  locked,
  onPoint,
  onDecrement,
  onRename,
}: Props) {
  const texts = useTexts();
  const [draft, setDraft] = useState<string | null>(null);

  // Matchball schlägt Satzball – beide gleichzeitig anzuzeigen wäre nur Rauschen.
  const cue = matchPoint ? texts.panel.matchPoint : setPoint ? texts.panel.setPoint : null;

  const commit = () => {
    if (draft !== null) onRename(draft);
    setDraft(null);
  };

  return (
    <div className={`${styles.panel} ${celebrating ? styles.celebrating : ''}`}>
      <button
        type="button"
        className={styles.pointButton}
        aria-label={texts.panel.pointFor(name)}
        disabled={locked}
        onClick={onPoint}
      />

      {cue && (
        <div
          className={`${styles.cue} ${matchPoint ? styles.cueMatch : ''}`}
          role="status"
          key={cue}
        >
          {cue}
        </div>
      )}

      {celebrating && <div className={styles.setWon}>{texts.panel.setWon}</div>}
      {draft === null ? (
        <button
          type="button"
          className={`${styles.name} ${isServing ? styles.serving : ''}`}
          onClick={() => setDraft(name)}
        >
          {name}
        </button>
      ) : (
        <input
          className={styles.nameInput}
          value={draft}
          autoFocus
          maxLength={16}
          aria-label={texts.panel.nameInput(player + 1)}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') commit();
            if (event.key === 'Escape') setDraft(null);
          }}
        />
      )}

      <div className={styles.score} aria-hidden>
        {points}
      </div>
      <span className="sr-only" role="status" aria-label={texts.panel.score(name)}>
        {points}
      </span>

      <div className={styles.sets}>
        <span>{texts.panel.sets}</span>
        <span className={styles.setCount} aria-hidden>
          {sets}
        </span>
        {Array.from({ length: setsToWin }, (_, index) => (
          <span
            key={index}
            className={`${styles.pip} ${index < sets ? styles.pipFilled : ''}`}
            aria-hidden
          />
        ))}
        <span className="sr-only">{texts.panel.setsProgress(sets, setsToWin)}</span>
      </div>

      {hasWon && <div className={styles.winner}>{texts.panel.matchWon}</div>}

      <button
        type="button"
        className={`${styles.decrement} ${player === 1 ? styles.decrementRight : ''}`}
        aria-label={texts.panel.decrementFor(name)}
        disabled={locked}
        onClick={onDecrement}
      >
        −
      </button>
    </div>
  );
}
