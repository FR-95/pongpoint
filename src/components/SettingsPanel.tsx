import { useEffect, useRef } from 'react';

import { ACTION_LABELS, ACTION_ORDER, FALLBACK_KEYS } from '../constants';
import type { PressedKey } from '../hooks/useKeyControl';
import type { ActionId, KeyBindings, PointsPerSet, Settings, SetsToWin } from '../types';
import { SegmentedControl } from './SegmentedControl';
import styles from './SettingsPanel.module.css';

interface Props {
  settings: Settings;
  bindings: KeyBindings;
  capturing: ActionId | null;
  lastKey: PressedKey | null;
  onSettingsChange: (patch: Partial<Settings>) => void;
  onCaptureStart: (action: ActionId | null) => void;
  onResetBindings: () => void;
  onNewMatch: () => void;
  onClose: () => void;
}

const ON_OFF = [
  { value: true, label: 'An' },
  { value: false, label: 'Aus' },
] as const;

export function SettingsPanel({
  settings,
  bindings,
  capturing,
  lastKey,
  onSettingsChange,
  onCaptureStart,
  onResetBindings,
  onNewMatch,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    // Ältere Safari-Versionen kennen showModal nicht – dort bleibt der Dialog nicht-modal.
    if (dialog.showModal) dialog.showModal();
    else dialog.open = true;
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      if (capturing !== null) onCaptureStart(null);
      else onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [capturing, onCaptureStart, onClose]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.overlay}
      aria-label="Einstellungen"
      // Escape wird oben selbst behandelt; der native Close würde React aus dem Tritt bringen.
      onCancel={(event) => event.preventDefault()}
    >
      <div className={styles.sheet}>
        <h1 className={styles.title}>Einstellungen</h1>
        <p className={styles.hint}>Namen lassen sich direkt auf der Anzeige antippen und ändern.</p>

        <h2 className={styles.sectionTitle}>Spielmodus</h2>

        <div className={styles.row}>
          <span className={styles.rowLabel}>Punkte pro Satz</span>
          <SegmentedControl<PointsPerSet>
            label="Punkte pro Satz"
            value={settings.pointsPerSet}
            options={[
              { value: 11, label: '11' },
              { value: 21, label: '21' },
            ]}
            onChange={(pointsPerSet) => onSettingsChange({ pointsPerSet })}
          />
        </div>

        <div className={styles.row}>
          <span className={styles.rowLabel}>Sätze zum Sieg</span>
          <SegmentedControl<SetsToWin>
            label="Sätze zum Sieg"
            value={settings.setsToWin}
            options={[
              { value: 2, label: '2' },
              { value: 3, label: '3' },
              { value: 4, label: '4' },
            ]}
            onChange={(setsToWin) => onSettingsChange({ setsToWin })}
          />
        </div>

        <div className={styles.row}>
          <span className={styles.rowLabel}>Sätze automatisch zählen</span>
          <SegmentedControl<boolean>
            label="Sätze automatisch zählen"
            value={settings.autoSets}
            options={ON_OFF}
            onChange={(autoSets) => onSettingsChange({ autoSets })}
          />
        </div>

        <div className={styles.row}>
          <span className={styles.rowLabel}>Bildschirm wach halten</span>
          <SegmentedControl<boolean>
            label="Bildschirm wach halten"
            value={settings.keepAwake}
            options={ON_OFF}
            onChange={(keepAwake) => onSettingsChange({ keepAwake })}
          />
        </div>

        <h2 className={styles.sectionTitle}>Fernbedienung anlernen</h2>
        <p className={styles.hint}>
          Taste zuweisen antippen, dann die gewünschte Taste am Presenter, Ziffernblock oder
          Keyboard drücken. Die Standardtasten bleiben zusätzlich aktiv.
        </p>
        <p className={styles.hint}>
          Zuletzt empfangene Taste:{' '}
          <span className={styles.lastKey}>
            {lastKey ? `${lastKey.key} (${lastKey.code})` : '–'}
          </span>
        </p>

        {ACTION_ORDER.map((action) => (
          <div key={action} className={styles.row}>
            <span className={styles.rowLabel}>{ACTION_LABELS[action]}</span>
            <button
              type="button"
              className={`${styles.keyButton} ${capturing === action ? styles.capturing : ''}`}
              onClick={() => onCaptureStart(capturing === action ? null : action)}
            >
              {capturing === action
                ? 'Taste drücken …'
                : (bindings[action] ?? FALLBACK_KEYS[action][0])}
            </button>
          </div>
        ))}

        <button type="button" className={styles.action} onClick={onResetBindings}>
          Tastenbelegung zurücksetzen
        </button>

        <h2 className={styles.sectionTitle}>Spiel</h2>
        <button type="button" className={`${styles.action} ${styles.danger}`} onClick={onNewMatch}>
          Neues Spiel (Sätze auf 0)
        </button>
        <button type="button" className={styles.action} onClick={onClose}>
          Schließen
        </button>
      </div>
    </dialog>
  );
}
