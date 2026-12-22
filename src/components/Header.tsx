import logo from '../assets/logo.svg';
import { LANGUAGES } from '../i18n/language';
import { useLanguage } from '../i18n/useLanguage';

/** Em telas menores são duas linhas: ao rolar, só a de navegação continua presa no topo. */
export function Header() {
  const { t } = useLanguage();
  const { home, projects, stack, timeline, contact } = t.sections;

  return (
    <header className="gutter sticky top-0 z-5 flex flex-wrap items-center gap-x-6 border-b border-line bg-paper transition-colors duration-500 max-md:-top-11">
      <a
        href={`#${home.slug}`}
        className="mr-auto inline-flex min-h-11 items-center gap-2.5 text-[15px] font-extrabold md:min-h-13"
      >
        <img src={logo} alt="" className="size-8" />
        ~/deivid
      </a>
      <nav
        aria-label={t.header.sections}
        className="flex gap-1.5 max-md:order-last max-md:w-full max-md:justify-between md:gap-6"
      >
        {[projects, stack, timeline, contact].map(({ slug, title }) => (
          <a
            key={slug}
            href={`#${slug}`}
            className="inline-flex min-h-13 items-center text-[clamp(12px,3.6vw,14px)] underline-offset-5 hover:underline sm:text-[15px]"
          >
            {title.toLowerCase()}
          </a>
        ))}
      </nav>
      <LanguageSwitch />
    </header>
  );
}

function LanguageSwitch() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div role="group" aria-label={t.header.language} className="-mr-2.5 flex">
      {LANGUAGES.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === language}
          onClick={() => setLanguage(option)}
          className="min-h-11 min-w-10 text-[15px] text-soft underline-offset-5 hover:underline aria-pressed:font-extrabold aria-pressed:text-ink"
        >
          {option}
        </button>
      ))}
    </div>
  );
}
