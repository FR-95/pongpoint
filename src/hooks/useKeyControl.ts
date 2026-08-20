import { useEffect, useRef, useState } from 'react';

import { ACTION_ORDER, FALLBACK_KEYS } from '../constants';
import type { ActionId, KeyBindings } from '../types';

export interface PressedKey {
  code: string;
  key: string;
}

/** Tasten, die im Dialog eine eigene Bedeutung haben und deshalb nicht belegbar sind. */
const UNBINDABLE = ['Escape', 'Tab'];

function resolveAction(code: string, bindings: KeyBindings): ActionId | null {
  for (const action of ACTION_ORDER) {
    if (bindings[action] === code) return action;
  }
  for (const action of ACTION_ORDER) {
    if (FALLBACK_KEYS[action].includes(code)) return action;
  }
  return null;
}

function isTextInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

interface Options {
  bindings: KeyBindings;
  onAction: (action: ActionId) => void;
  /** Spielaktionen auslösen. Ist der Dialog offen, wird nur noch die zuletzt gedrückte Taste gemerkt. */
  enabled: boolean;
  /** Ist gesetzt, solange im Einstellungsdialog eine Taste angelernt wird. */
  onCapture?: ((pressed: PressedKey) => void) | null;
}

/** Tastatur- und Presenter-Eingaben auf Spielaktionen abbilden. */
export function useKeyControl({ bindings, onAction, enabled, onCapture }: Options) {
  const [lastKey, setLastKey] = useState<PressedKey | null>(null);
  const latest = useRef({ bindings, onAction, enabled, onCapture });

  useEffect(() => {
    latest.current = { bindings, onAction, enabled, onCapture };
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || isTextInput(event.target)) return;

      const current = latest.current;
      const pressed: PressedKey = { code: event.code, key: event.key };

      if (current.onCapture) {
        if (UNBINDABLE.includes(event.code)) return;
        event.preventDefault();
        setLastKey(pressed);
        current.onCapture(pressed);
        return;
      }

      if (!current.enabled) {
        setLastKey(pressed);
        return;
      }

      const action = resolveAction(event.code, current.bindings);
      if (!action) return;
      event.preventDefault();
      current.onAction(action);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return { lastKey };
}
