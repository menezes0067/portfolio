import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useLanguage } from '../i18n/useLanguage';
import { buildDiagram, type DiagramNodes } from '../lib/diagram';

const STEP_INTERVAL = 110;

/** Arquitetura do projeto em ASCII, com um sinal andando pelas setas. */
export function Diagram({ nodes }: { nodes: DiagramNodes }) {
  const { t } = useLanguage();
  const { text, track } = useMemo(() => buildDiagram(nodes), [nodes]);
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setInterval(() => setStep((current) => current + 1), STEP_INTERVAL);
    return () => clearInterval(timer);
  }, [reducedMotion]);

  const signal = track[step % track.length];
  const drawing = reducedMotion ? text : `${text.slice(0, signal)}o${text.slice(signal + 1)}`;

  return (
    <pre role="img" aria-label={t.projects.diagram(...nodes.flow, nodes.uses)} className="text-[clamp(12px,1.5vw,17px)]/[1.3]">
      {drawing}
    </pre>
  );
}
