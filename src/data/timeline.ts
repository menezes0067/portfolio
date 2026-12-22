import type { Localized } from '../i18n/language';

export interface TimelineEntry {
  id: string;
  period: Localized;
  title: Localized;
  place: Localized;
  description: Localized;
}

export const timeline: TimelineEntry[] = [
  {
    id: 'umc',
    period: { pt: '2024–hoje', en: '2024–now' },
    title: { pt: 'Engenharia de Software', en: 'Software Engineering' },
    place: {
      pt: 'Universidade de Mogi das Cruzes, conclusão em 2028',
      en: 'Universidade de Mogi das Cruzes, graduating in 2028',
    },
    description: {
      pt: 'Indo além do código que funciona: arquitetura, testes e decisões que mantêm um sistema de pé.',
      en: 'Going beyond code that works: architecture, testing and the decisions that keep a system standing.',
    },
  },
  {
    id: 'etec',
    period: { pt: '2021–2023', en: '2021–2023' },
    title: {
      pt: 'Técnico em Desenvolvimento de Sistemas',
      en: 'Technical Diploma in Systems Development',
    },
    place: { pt: 'Etec de Guaianazes', en: 'Etec de Guaianazes' },
    description: {
      pt: 'Onde tudo começou. Saí com a base em lógica, banco de dados e desenvolvimento, e com vontade de ir mais fundo.',
      en: 'Where it all started. I left with a foundation in logic, databases and development, and the drive to go deeper.',
    },
  },
];
