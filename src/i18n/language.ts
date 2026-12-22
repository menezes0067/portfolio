export const LANGUAGES = ['pt', 'en'] as const;

export type Language = (typeof LANGUAGES)[number];

/** Um valor com uma versão para cada idioma. */
export type Localized<T = string> = Record<Language, T>;

const STORAGE_KEY = 'language';

/** O idioma escolhido antes ou, na primeira visita, o do navegador. */
export function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'pt' || saved === 'en') return saved;
  } catch {
    // Sem acesso ao armazenamento, segue pelo navegador.
  }
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export function saveLanguage(language: Language) {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // A escolha vale só até a página ser fechada.
  }
}
