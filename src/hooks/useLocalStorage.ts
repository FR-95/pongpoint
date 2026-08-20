import { useEffect, useState } from 'react';

import { isObject } from '../storage';

export type Validator<T> = (value: unknown) => value is T;

export function read<T>(key: string, fallback: T, isValid: Validator<T>): T {
  try {
    const stored = window.localStorage.getItem(key);
    if (!stored) return fallback;

    const parsed: unknown = JSON.parse(stored);
    if (!isObject(parsed)) return fallback;

    // Fehlende Felder aus den Defaults auffüllen, damit neue Optionen alte Stände nicht verwerfen.
    const merged = { ...fallback, ...parsed };
    return isValid(merged) ? merged : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Privater Modus o. ä.: Persistenz ist optional.
  }
}

/** State im localStorage spiegeln, damit ein Reload den Spielstand nicht verliert. */
export function useLocalStorage<T>(key: string, initialValue: T, isValid: Validator<T>) {
  const [value, setValue] = useState<T>(() => read(key, initialValue, isValid));

  useEffect(() => write(key, value), [key, value]);

  return [value, setValue] as const;
}

export function usePersist<T>(key: string, value: T) {
  useEffect(() => write(key, value), [key, value]);
}
