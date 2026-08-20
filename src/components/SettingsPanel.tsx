import { useEffect, useRef } from 'react';

import { ACTION_ORDER, FALLBACK_KEYS, RULE_OPTIONS } from '../constants';
import type { PressedKey } from '../hooks/useKeyControl';
import { texts } from '../texts';
import type { ActionId, KeyBindings, Settings } from '../types';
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
  { value: true, label: texts.settings.on },
  { value: false, label: texts.settings.off },
] as const;

const numeric = <T extends number>(values: readonly T[]) =>
  values.map((value) => ({ value, label: String(value) }));

const SKUNK_OPTIONS = RULE_OPTIONS.skunkAt.map((value) => ({
  value,
  label: value === 0 ? texts.settings.skunkOff : texts.settings.skunkOn(value),
}));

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
      aria-label={texts.settings.title}
      // Escape wird oben selbst behandelt; der native Close würde React aus dem Tritt bringen.
      onCancel={(event) => event.preventDefault()}
    >
      <div className={styles.sheet}>
        <h1 className={styles.title}>{texts.settings.title}</h1>
        <p className={styles.hint}>{texts.settings.nameHint}</p>

        <h2 className={styles.sectionTitle}>{texts.settings.sectionMode}</h2>

        <div className={styles.row}>
          <span className={styles.rowLabel}>{texts.settings.pointsPerSet}</span>
          <SegmentedControl
            label={texts.settings.pointsPerSet}
            value={settings.pointsPerSet}
            options={numeric(RULE_OPTIONS.pointsPerSet)}
            onChange={(pointsPerSet) => onSettingsChange({ pointsPerSet })}
          />
        </div>

        <div className={styles.row}>
          <span className={styles.rowLabel}>{texts.settings.setsToWin}</span>
          <SegmentedControl
            label={texts.settings.setsToWin}
            value={settings.setsToWin}
            options={numeric(RULE_OPTIONS.setsToWin)}
            onChange={(setsToWin) => onSettingsChange({ setsToWin })}
          />
        </div>

        <div className={styles.row}>
          <span className={styles.rowLabel}>{texts.settings.winBy}</span>
          <SegmentedControl
            label={texts.settings.winBy}
            value={settings.winBy}
            options={numeric(RULE_OPTIONS.winBy)}
            onChange={(winBy) => onSettingsChange({ winBy })}
          />
        </div>

        <div className={styles.row}>
          <span className={styles.rowLabel}>{texts.settings.serveEvery}</span>
          <SegmentedControl
            label={texts.settings.serveEvery}
            value={settings.serveEvery}
            options={numeric(RULE_OPTIONS.serveEvery)}
            onChange={(serveEvery) => onSettingsChange({ serveEvery })}
          />
        </div>

        <div className={styles.row}>
          <span className={styles.rowLabel}>{texts.settings.skunkAt}</span>
          <SegmentedControl
            label={texts.settings.skunkAt}
            value={settings.skunkAt}
            options={SKUNK_OPTIONS}
            onChange={(skunkAt) => onSettingsChange({ skunkAt })}
          />
        </div>

        <div className={styles.row}>
          <span className={styles.rowLabel}>{texts.settings.autoSets}</span>
          <SegmentedControl<boolean>
            label={texts.settings.autoSets}
            value={settings.autoSets}
            options={ON_OFF}
            onChange={(autoSets) => onSettingsChange({ autoSets })}
          />
        </div>

        <div className={styles.row}>
          <span className={styles.rowLabel}>{texts.settings.keepAwake}</span>
          <SegmentedControl<boolean>
            label={texts.settings.keepAwake}
            value={settings.keepAwake}
            options={ON_OFF}
            onChange={(keepAwake) => onSettingsChange({ keepAwake })}
          />
        </div>

        <h2 className={styles.sectionTitle}>{texts.settings.sectionRemote}</h2>
        <p className={styles.hint}>{texts.settings.remoteHint}</p>
        <p className={styles.hint}>
          {texts.settings.lastKey}{' '}
          <span className={styles.lastKey}>
            {lastKey ? `${lastKey.key} (${lastKey.code})` : texts.settings.noKey}
          </span>
        </p>

        {ACTION_ORDER.map((action) => (
          <div key={action} className={styles.row}>
            <span className={styles.rowLabel}>{texts.actions[action]}</span>
            <button
              type="button"
              className={`${styles.keyButton} ${capturing === action ? styles.capturing : ''}`}
              onClick={() => onCaptureStart(capturing === action ? null : action)}
            >
              {capturing === action
                ? texts.settings.pressKey
                : (bindings[action] ?? FALLBACK_KEYS[action][0])}
            </button>
          </div>
        ))}

        <button type="button" className={styles.action} onClick={onResetBindings}>
          {texts.settings.resetBindings}
        </button>

        <h2 className={styles.sectionTitle}>{texts.settings.sectionMatch}</h2>
        <button type="button" className={`${styles.action} ${styles.danger}`} onClick={onNewMatch}>
          {texts.settings.newMatch}
        </button>
        <button type="button" className={styles.action} onClick={onClose}>
          {texts.settings.close}
        </button>
      </div>
    </dialog>
  );
}
