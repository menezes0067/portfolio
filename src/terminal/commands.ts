import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { stack } from '../data/stack';
import type { Dictionary } from '../i18n/pt';

/** O que os comandos podem fazer na página. */
export interface TerminalActions {
  openProject: (id: string) => void;
  goTo: (sectionId: string) => void;
  /** Troca preto e branco e diz se ficou invertido. */
  toggleColors: () => boolean;
}

export interface TerminalCommands {
  run: (input: string) => string;
  /** Primeira opção que completa o que já foi digitado. */
  complete: (input: string) => string | undefined;
  suggestions: string[];
}

type Command = (argument: string) => string;

export function createCommands(actions: TerminalActions, t: Dictionary): TerminalCommands {
  const text = t.terminal;
  const { open, invert } = text.commands;
  const { home: _, ...visitable } = t.sections;
  const sections = Object.values(visitable).map(({ slug }) => slug);

  const openProject: Command = (argument) => {
    const id = argument.replace(`${t.sections.projects.slug}/`, '').replace(/\/$/, '');
    if (!projects.some((project) => project.id === id)) {
      return text.projectNotFound(projects.map((project) => project.id).join(', '));
    }
    actions.openProject(id);
    actions.goTo(t.sections.projects.slug);
    return text.opening(id);
  };

  const visitSection = (section: string) => {
    actions.goTo(section);
    return text.goingTo(section);
  };

  // `cd contato` leva à seção; com outro nome, tenta abrir um projeto.
  const visit: Command = (argument) => {
    const name = argument.replace(/\/$/, '');
    return sections.includes(name) ? visitSection(name) : openProject(argument);
  };

  const commands = new Map<string, Command>([
    ['help', () => text.help],
    ['ls', () => projects.map(({ id, language }) => `${id}/`.padEnd(12) + language).join('\n')],
    [open, openProject],
    [
      'neofetch',
      () =>
        [
          'deivid@portfolio',
          'role'.padEnd(11) + profile.role,
          ...stack.map(({ name, items }) => name.padEnd(11) + items.join(', ')),
        ].join('\n'),
    ],
    [invert, () => (actions.toggleColors() ? text.inverted : text.normal)],
    ['sudo', () => text.sudo],
    ...sections.map((section): [string, Command] => [section, () => visitSection(section)]),
    ['cd', visit],
    ['cat', visit],
  ]);

  const completions = [...commands.keys(), 'clear', ...projects.map(({ id }) => `${open} ${id}`)];

  return {
    run: (input) => {
      const [name, ...rest] = input.split(/\s+/);
      const command = commands.get(name.toLowerCase());
      return command ? command(rest.join(' ')) : text.commandNotFound(name);
    },
    complete: (input) =>
      completions.find((option) => option.startsWith(input) && option !== input),
    suggestions: ['help', 'ls', invert, 'neofetch', t.sections.contact.slug],
  };
}
