import { SectionHeading, SplitSection } from '../components/Section';
import { timeline } from '../data/timeline';
import { useLanguage } from '../i18n/useLanguage';

export function Timeline() {
  const { language, t } = useLanguage();
  return (
    <SplitSection id={t.sections.timeline.slug} shape="branch">
      <SectionHeading {...t.sections.timeline} />
      <ol className="mt-8">
        {timeline.map(({ id, period, title, place, description }) => (
          <li
            key={id}
            data-solid
            className="group relative grid grid-cols-[22px_minmax(0,1fr)] gap-x-4 gap-y-1 pb-8.5 sm:grid-cols-[28px_110px_minmax(0,1fr)]"
          >
            <span aria-hidden="true" className="text-[24px]/[28px] font-extrabold">
              *
            </span>
            <span
              aria-hidden="true"
              className="absolute top-7.5 bottom-1 left-1.75 border-l border-dim group-last:hidden"
            />
            <time>{period[language]}</time>
            <div className="max-sm:col-start-2">
              <h3 className="text-heading">{title[language]}</h3>
              <p className="pt-0.5 pb-1.5">{place[language]}</p>
              <p className="text-soft">{description[language]}</p>
            </div>
          </li>
        ))}
      </ol>
    </SplitSection>
  );
}
