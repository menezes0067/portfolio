import type { Localized } from '../i18n/language';
import { stack } from './stack';

export const profile = {
  name: 'Deivid Menezes',
  role: 'Software Engineer',
  tagline: {
    pt: 'Tiro ideias do papel e transformo em software.',
    en: 'I turn ideas on paper into working software.',
  } satisfies Localized,
  summary: {
    pt: 'Backend, web e mobile, com PostgreSQL no banco e Docker, Linux e Nix na infraestrutura.',
    en: 'Backend, web and mobile, with PostgreSQL for data and Docker, Linux and Nix for infrastructure.',
  } satisfies Localized,
  email: 'menezezx@proton.me',
  github: 'https://github.com/menezes0067',
  // TODO: trocar pelo link do perfil.
  linkedin: 'https://www.linkedin.com',
};

const list = (items: string[]) => `[${items.map((item) => `"${item}"`).join(', ')}]`;

/** O código da seção de perfil, montado a partir dos mesmos dados das outras seções. */
export const profileCode = `const deivid = {
  name: "${profile.name}",
  role: "${profile.role}",
  stack: {
${stack.map(({ name, items }) => `    ${`${name}:`.padEnd(10)} ${list(items)},`).join('\n')}
  },
  contact: "${profile.email}",
};`;
