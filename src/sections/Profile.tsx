import { useMemo, useRef } from 'react';
import { Section, SectionHeading } from '../components/Section';
import { profile, profileCode } from '../data/profile';
import { useInView } from '../hooks/useInView';
import { useTyping } from '../hooks/useTyping';
import { useLanguage } from '../i18n/useLanguage';
import { type TokenKind, tokenize } from '../lib/highlight';

const TOKEN_STYLE: Record<TokenKind, string | undefined> = {
  plain: undefined,
  property: undefined,
  string: 'text-soft',
  keyword: 'font-extrabold',
};

function Code({ code }: { code: string }) {
  const tokens = useMemo(() => tokenize(code), [code]);
  return tokens.map(({ kind, text }, i) => (
    <span key={i} className={TOKEN_STYLE[kind]}>
      {text}
    </span>
  ));
}

export function Profile() {
  const { language, t } = useLanguage();
  const editor = useRef<HTMLDivElement>(null);
  const { typed, done, restart } = useTyping(profileCode, useInView(editor));

  return (
    <Section
      id={t.sections.profile.slug}
      className="grid items-center gap-[clamp(28px,5vw,72px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)]"
    >
      <div className="grid gap-4">
        <SectionHeading {...t.sections.profile} />
        <p data-solid className="text-soft">
          {profile.summary[language]}
        </p>
      </div>
      <div ref={editor} data-solid className="border border-line bg-paper">
        <div className="flex items-center justify-between gap-3 border-b border-line pl-5 text-[14px] text-soft">
          <span>{t.profile.file}</span>
          <button type="button" onClick={restart} className="min-h-11 px-5 text-ink hover:underline underline-offset-5">
            {t.profile.typeAgain}
          </button>
        </div>
        <pre className="grid p-[clamp(16px,2vw,26px)] text-[clamp(13px,1.05vw,13.6px)]/[1.75] wrap-anywhere whitespace-pre-wrap">
          {/* O texto completo, invisível, reserva a altura e serve a leitores de tela. */}
          <span className="col-start-1 row-start-1 opacity-0">
            <Code code={profileCode} />
          </span>
          <span aria-hidden="true" className="col-start-1 row-start-1">
            <Code code={typed} />
            <span
              className={`-mr-[0.6em] inline-block h-[1.2em] w-[0.6em] bg-ink align-[-0.22em] ${done ? 'animate-blink' : ''}`}
            />
          </span>
        </pre>
      </div>
    </Section>
  );
}
