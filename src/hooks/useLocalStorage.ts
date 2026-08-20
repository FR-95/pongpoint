import { useEffect, useState } from 'react';

export function read<T>(key: string, fallback: T): T {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? ({ ...fallback, ...JSON.parse(stored) } as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Privater Modus o. ä.: Persistenz ist optional.
  }
}

/** State im localStorage spiegeln, damit ein Reload den Spielstand nicht verliert. */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => read(key, initialValue));

  useEffect(() => write(key, value), [key, value]);

  return [value, setValue] as const;
}

export function usePersist(key: string, value: unknown) {
  useEffect(() => write(key, value), [key, value]);
}
