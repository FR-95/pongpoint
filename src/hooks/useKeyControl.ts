import { useEffect, useRef, useState } from 'react';

import { FALLBACK_KEYS } from '../constants';
import type { ActionId, KeyBindings } from '../types';

export interface PressedKey {
  code: string;
  key: string;
}

function resolveAction(code: string, bindings: KeyBindings): ActionId | null {
  for (const [action, boundCode] of Object.entries(bindings)) {
    if (boundCode === code) return action as ActionId;
  }
  for (const [action, codes] of Object.entries(FALLBACK_KEYS)) {
    if (codes.includes(code)) return action as ActionId;
  }
  return null;
}

function isTextInput(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  if (!element) return false;
  return element.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName);
}

interface Options {
  bindings: KeyBindings;
  onAction: (action: ActionId) => void;
  /** Ist gesetzt, solange im Einstellungsdialog eine Taste angelernt wird. */
  onCapture?: ((pressed: PressedKey) => void) | null;
}

/** Tastatur- und Presenter-Eingaben auf Spielaktionen abbilden. */
export function useKeyControl({ bindings, onAction, onCapture }: Options) {
  const [lastKey, setLastKey] = useState<PressedKey | null>(null);
  const latest = useRef({ bindings, onAction, onCapture });

  useEffect(() => {
    latest.current = { bindings, onAction, onCapture };
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || isTextInput(event.target)) return;

      const pressed: PressedKey = { code: event.code, key: event.key };
      setLastKey(pressed);

      const capture = latest.current.onCapture;
      if (capture) {
        event.preventDefault();
        capture(pressed);
        return;
      }

      const action = resolveAction(event.code, latest.current.bindings);
      if (!action) return;
      event.preventDefault();
      latest.current.onAction(action);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return { lastKey };
}
