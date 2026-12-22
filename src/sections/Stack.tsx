import { SectionHeading, SplitSection } from '../components/Section';
import { stack } from '../data/stack';
import { useLanguage } from '../i18n/useLanguage';

export function Stack() {
  const { t } = useLanguage();
  return (
    <SplitSection id={t.sections.stack.slug} shape="layers">
      <SectionHeading {...t.sections.stack} />
      <div className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4 gap-y-9 sm:grid-cols-2 sm:gap-x-8 md:grid-cols-3">
        {stack.map(({ name, items }) => (
          <div key={name} data-solid>
            <h3 className="pb-2 text-heading">{name}/</h3>
            <ul>
              {items.map((item, i) => (
                <li key={item} className="flex gap-[0.6em] py-1.25 text-soft">
                  <span aria-hidden="true" className="shrink-0 text-ink [font-variant-ligatures:none]">
                    {i === items.length - 1 ? '`--' : '|--'}
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </SplitSection>
  );
}
