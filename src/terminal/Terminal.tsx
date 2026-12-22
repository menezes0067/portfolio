import { type KeyboardEvent, type SubmitEvent, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/useLanguage';
import type { useTerminal } from './useTerminal';

type TerminalProps = ReturnType<typeof useTerminal>;

export function Terminal({ entries, history, isOpen, run, close, complete, suggestions }: TerminalProps) {
  const { t } = useLanguage();
  const [value, setValue] = useState('');
  /** Quantos comandos voltar no histórico; 0 é a linha nova. */
  const [stepsBack, setStepsBack] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && entries.length && output.current) {
      output.current.scrollTop = output.current.scrollHeight;
    }
  }, [isOpen, entries]);

  // A tecla / leva ao terminal de qualquer lugar da página.
  useEffect(() => {
    const focusOnSlash = (event: globalThis.KeyboardEvent) => {
      if (event.key !== '/' || document.activeElement instanceof HTMLInputElement) return;
      event.preventDefault();
      input.current?.focus();
    };
    addEventListener('keydown', focusOnSlash);
    return () => removeEventListener('keydown', focusOnSlash);
  }, []);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    run(value);
    setValue('');
    setStepsBack(0);
  }

  function browseHistory(step: -1 | 1) {
    const next = Math.max(0, Math.min(history.length, stepsBack + step));
    setStepsBack(next);
    setValue(next ? (history.at(-next) ?? '') : '');
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      browseHistory(event.key === 'ArrowUp' ? 1 : -1);
    } else if (event.key === 'Escape') {
      close();
      event.currentTarget.blur();
    } else if (event.key === 'Tab' && !event.shiftKey && value) {
      const completed = complete(value);
      if (!completed) return;
      event.preventDefault();
      setValue(completed);
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-9 border-t border-line bg-paper">
      {isOpen && (
        <div className="gutter border-b border-line py-3.5">
          <div
            ref={output}
            role="log"
            tabIndex={0}
            aria-label={t.terminal.output}
            className="max-h-[38svh] overflow-y-auto text-[15px]/[1.6] wrap-anywhere whitespace-pre-wrap"
          >
            {entries.map(({ id, input: command, output: result }) => (
              <div key={id}>
                <b className="mt-2 block font-bold">$ {command}</b>
                <div>{result}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((command) => (
              <button
                key={command}
                type="button"
                onClick={() => run(command)}
                className="min-h-11 border border-soft px-3.5 text-[14px] hover:bg-ink hover:text-paper"
              >
                {command}
              </button>
            ))}
          </div>
        </div>
      )}
      <form
        onSubmit={onSubmit}
        className="gutter flex min-h-14 items-center gap-2.5 focus-within:shadow-[inset_0_3px_var(--color-ink)]"
      >
        <label htmlFor="command" className="font-extrabold whitespace-nowrap">
          <span className="max-sm:hidden">{t.terminal.user}@portfolio:</span>~$
        </label>
        <input
          ref={input}
          id="command"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={t.terminal.placeholder}
          className="min-h-11 flex-1 outline-none placeholder:text-soft"
        />
        {isOpen && (
          <button type="button" onClick={close} className="min-h-11 bg-ink px-3.5 text-paper">
            {t.terminal.close}
          </button>
        )}
      </form>
    </div>
  );
}
