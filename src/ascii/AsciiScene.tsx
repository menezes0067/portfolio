import { useEffect, useRef } from 'react';
import { createScene } from './scene';

const LAYER = 'absolute left-0 top-0 overflow-visible text-[12px]/[13px] font-semibold';

/**
 * Camada única com todos os objetos da página. O motor escreve direto nos <pre>:
 * são cerca de 20 quadros por segundo, que não precisam passar pelo React.
 */
export function AsciiScene() {
  const scene = useRef<HTMLDivElement>(null);
  const dust = useRef<HTMLPreElement>(null);
  const body = useRef<HTMLPreElement>(null);
  const glow = useRef<HTMLPreElement>(null);

  useEffect(() => {
    if (!scene.current || !dust.current || !body.current || !glow.current) return;
    return createScene({
      scene: scene.current,
      dust: dust.current,
      body: body.current,
      glow: glow.current,
    });
  }, []);

  return (
    <div
      ref={scene}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 w-full overflow-hidden contain-strict"
    >
      <pre ref={dust} data-layer="dust" className={`${LAYER} text-dim`} />
      <pre ref={body} data-layer="body" className={`${LAYER} text-object`} />
      <pre ref={glow} data-layer="glow" className={`${LAYER} text-ink`} />
    </div>
  );
}
