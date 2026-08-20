import { createContext, useContext } from 'react';

import { DEFAULT_LANGUAGE, TEXTS, type Texts } from '../texts';

export const TextsContext = createContext<Texts>(TEXTS[DEFAULT_LANGUAGE]);

export const useTexts = (): Texts => useContext(TextsContext);
