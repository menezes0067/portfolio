import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { en } from './en';
import { initialLanguage, type Language, type Localized, saveLanguage } from './language';
import { type Dictionary, pt } from './pt';
import { LanguageContext } from './useLanguage';

const dictionaries: Localized<Dictionary> = { pt, en };

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(initialLanguage);
  const t = dictionaries[language];

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
  }, [t]);

  const value = useMemo(
    () => ({
      language,
      t,
      setLanguage: (next: Language) => {
        saveLanguage(next);
        setLanguage(next);
      },
    }),
    [language, t],
  );

  return <LanguageContext value={value}>{children}</LanguageContext>;
}
