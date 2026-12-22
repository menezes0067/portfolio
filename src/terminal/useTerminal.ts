import { useMemo, useState } from 'react';
import { useLanguage } from '../i18n/useLanguage';
import { createCommands, type TerminalActions } from './commands';

export interface TerminalEntry {
  id: number;
  input: string;
  output: string;
}

const goTo = (sectionId: string) => document.getElementById(sectionId)?.scrollIntoView();
const toggleColors = () => document.documentElement.toggleAttribute('data-inverted');

export function useTerminal({ openProject }: Pick<TerminalActions, 'openProject'>) {
  const { t } = useLanguage();
  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const commands = useMemo(
    () => createCommands({ openProject, goTo, toggleColors }, t),
    [openProject, t],
  );

  function run(rawInput: string) {
    const input = rawInput.trim();
    if (!input) return;
    setHistory([...history, input]);
    setIsOpen(true);
    if (input === 'clear') {
      setEntries([]);
      return;
    }
    const output = commands.run(input);
    setEntries((current) => [...current, { id: (current.at(-1)?.id ?? 0) + 1, input, output }]);
  }

  return {
    entries,
    history,
    isOpen,
    run,
    close: () => setIsOpen(false),
    complete: commands.complete,
    suggestions: commands.suggestions,
  };
}
