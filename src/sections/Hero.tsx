import { AsciiSlot } from '../ascii/AsciiSlot';
import { ButtonLink } from '../components/Button';
import { profile } from '../data/profile';
import { useLanguage } from '../i18n/useLanguage';

export function Hero() {
  const { language, t } = useLanguage();
  return (
    <section
      id={t.sections.home.slug}
      className="gutter relative grid min-h-[min(780px,calc(100svh-112px))] gap-2 overflow-hidden pt-7 pb-8 max-md:content-start md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:items-center md:gap-8 md:pt-8"
    >
      <div className="grid gap-5.5">
        <h1 data-solid className="w-fit max-w-full text-display text-balance">
          {profile.name}
        </h1>
        <p
          data-solid
          className="text-[clamp(20px,2.1vw,26px)]/[1.35] font-semibold tracking-[-0.02em]"
        >
          {profile.role}
        </p>
        <p data-solid className="text-soft">
          {profile.tagline[language]}
        </p>
        <div data-solid className="w-fit">
          <ButtonLink primary href={`#${t.sections.projects.slug}`}>
            {t.hero.seeProjects}
          </ButtonLink>
        </div>
      </div>
      <AsciiSlot
        shape="cup"
        className="min-h-85 md:min-h-[min(520px,60svh)]"
      />
    </section>
  );
}
