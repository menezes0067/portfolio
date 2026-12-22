import type { ReactNode } from 'react';
import { AsciiSlot } from '../ascii/AsciiSlot';
import type { ShapeName } from '../ascii/shapes';

interface SectionProps {
  id: string;
  className?: string;
  children: ReactNode;
}

export function Section({ id, className = '', children }: SectionProps) {
  return (
    <section id={id} className={`gutter py-[clamp(48px,7vw,96px)] ${className}`}>
      {children}
    </section>
  );
}

interface SplitSectionProps extends SectionProps {
  shape: ShapeName;
}

/** Conteúdo de um lado, objeto em ASCII do outro. No celular, o objeto vai para baixo. */
export function SplitSection({ id, shape, children }: SplitSectionProps) {
  return (
    <Section
      id={id}
      className="grid items-center gap-[clamp(24px,4vw,56px)] md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]"
    >
      <div>{children}</div>
      <AsciiSlot shape={shape} />
    </Section>
  );
}

interface SectionHeadingProps {
  command: string;
  title: string;
}

export function SectionHeading({ command, title }: SectionHeadingProps) {
  return (
    <div>
      <p data-solid className="mb-2.5 text-[15px] [font-variant-ligatures:none]">
        $ {command}
      </p>
      <h2 data-solid className="w-fit max-w-full text-title">
        {title}
      </h2>
    </div>
  );
}
