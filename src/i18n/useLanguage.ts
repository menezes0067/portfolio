import { createContext, useContext } from 'react';
import type { Language } from './language';
import type { Dictionary } from './pt';

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  /** Textos da interface no idioma atual. */
  t: Dictionary;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage(): LanguageContextValue {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage precisa estar dentro de LanguageProvider');
  return value;
}
