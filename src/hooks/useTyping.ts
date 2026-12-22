import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

const TICK = 50;
const CHARS_PER_SECOND = 110;

/** Digita o texto aos poucos enquanto `active`. Com movimento reduzido, mostra tudo de uma vez. */
export function useTyping(text: string, active: boolean) {
  const reducedMotion = useReducedMotion();
  const [length, setLength] = useState(0);
  const done = reducedMotion || length >= text.length;

  useEffect(() => {
    if (!active || done) return;
    const timer = setInterval(() => {
      // Ritmo irregular, como o de uma pessoa.
      const typed = Math.round((TICK / 1000) * CHARS_PER_SECOND * (0.4 + Math.random() * 1.2));
      setLength((current) => {
        let next = Math.min(text.length, current + Math.max(1, typed));
        // A indentação entra de uma vez, como num editor.
        while (text[next] === ' ') next++;
        return next;
      });
    }, TICK);
    return () => clearInterval(timer);
  }, [active, done, text]);

  const restart = useCallback(() => setLength(0), []);
  return { typed: done ? text : text.slice(0, length), done, restart };
}
