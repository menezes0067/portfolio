import { useEffect, useState } from 'react';
import { Button, ButtonLink } from '../components/Button';
import { SectionHeading, SplitSection } from '../components/Section';
import { profile } from '../data/profile';
import { useLanguage } from '../i18n/useLanguage';
import type { Dictionary } from '../i18n/pt';

export function Contact() {
  const { t } = useLanguage();
  const [copy, setCopy] = useState<keyof Dictionary['contact']['copy']>('idle');

  useEffect(() => {
    if (copy === 'idle') return;
    const timer = setTimeout(() => setCopy('idle'), 2000);
    return () => clearTimeout(timer);
  }, [copy]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopy('copied');
    } catch {
      setCopy('failed');
    }
  }

  return (
    <SplitSection id={t.sections.contact.slug} shape="envelope">
      <div className="grid gap-5">
        <SectionHeading {...t.sections.contact} />
        <p data-solid className="text-soft">
          {t.contact.invitation}
        </p>
        <p
          data-solid
          className="text-[clamp(19px,3vw,32px)] font-extrabold tracking-[-0.03em]"
        >
          {profile.email}
        </p>
        <div data-solid className="flex flex-wrap gap-3">
          <Button primary onClick={copyEmail}>
            {t.contact.copy[copy]}
          </Button>
          <ButtonLink href={profile.github}>GitHub</ButtonLink>
          <ButtonLink href={profile.linkedin}>LinkedIn</ButtonLink>
        </div>
      </div>
    </SplitSection>
  );
}
