import type { Localized } from '../i18n/language';
import type { DiagramNodes } from '../lib/diagram';
import { profile } from './profile';

export interface Project {
  id: string;
  language: string;
  description: Localized;
  stack: string[];
  diagram: Localized<DiagramNodes>;
  /** Site no ar, quando existe. */
  site?: string;
  code: string;
}

const repo = (name: string) => `${profile.github}/${name}`;

export const projects: Project[] = [
  {
    id: 'migguard',
    language: 'Rust',
    description: {
      pt: 'Uma migration pode funcionar em desenvolvimento e travar a produção, onde há dados e acessos reais. O migguard lê o SQL antes disso, explica o risco e sugere um caminho mais seguro, na linha de comando ou no CI. Em desenvolvimento, com foco em PostgreSQL.',
      en: 'A migration can work in development and still lock up production, where the data and traffic are real. migguard reads the SQL first, explains the risk and suggests a safer path, on the command line or in CI. Work in progress, focused on PostgreSQL.',
    },
    stack: ['Rust', 'sqlparser', 'clap', 'anyhow', 'CI/CD'],
    diagram: {
      pt: { flow: ['sql', 'migguard', 'ci'], uses: 'regras' },
      en: { flow: ['sql', 'migguard', 'ci'], uses: 'rules' },
    },
    code: repo('migguard'),
  },
  {
    id: 'letraria',
    language: 'TypeScript',
    description: {
      pt: 'Sistema de biblioteca com API em NestJS e interface em React, do cadastro do acervo à devolução com multa. Projeto acadêmico.',
      en: 'Library system with a NestJS API and a React interface, from cataloging books to returns with late fees. Academic project.',
    },
    stack: ['TypeScript', 'NestJS', 'TypeORM', 'PostgreSQL', 'React', 'Tailwind CSS', 'Vitest', 'Docker'],
    diagram: {
      pt: { flow: ['web', 'api', 'postgres'], uses: 'multas' },
      en: { flow: ['web', 'api', 'postgres'], uses: 'fines' },
    },
    code: repo('Letraria'),
  },
  {
    id: 'clareia',
    language: 'Java + TypeScript',
    description: {
      pt: 'Sistema para clínicas odontológicas, com agenda, pacientes e equipe. MVP criado em trio para uma competição, com API em Java e Spring Boot.',
      en: 'System for dental clinics, covering scheduling, patients and staff. MVP built in a team of three for a competition, with a Java and Spring Boot API.',
    },
    stack: ['Java', 'Spring Boot', 'PostgreSQL', 'Flyway', 'TypeScript', 'React', 'Tailwind CSS', 'Zod', 'Docker'],
    diagram: {
      pt: { flow: ['web', 'spring', 'banco'], uses: 'jwt' },
      en: { flow: ['web', 'spring', 'db'], uses: 'jwt' },
    },
    site: 'https://clareia-dun.vercel.app/',
    code: repo('clareia'),
  },
  {
    id: 'imovelapp',
    language: 'Java',
    description: {
      pt: 'Sistema para cadastrar, consultar, editar e remover imóveis e proprietários, com API REST em Java e telas próprias.',
      en: 'System to add, look up, edit and remove properties and their owners, with a REST API in Java and its own web pages.',
    },
    stack: ['Java', 'Javalin', 'MySQL', 'JDBC', 'Maven', 'JavaScript', 'HTML', 'CSS'],
    diagram: {
      pt: { flow: ['api', 'dao', 'mysql'], uses: 'modelos' },
      en: { flow: ['api', 'dao', 'mysql'], uses: 'models' },
    },
    code: repo('imovelapp_'),
  },
];
