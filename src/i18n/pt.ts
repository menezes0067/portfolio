/** Textos da interface. O `slug` de cada seção é a âncora na URL e o comando no terminal. */
export const pt = {
  htmlLang: 'pt-BR',
  header: {
    sections: 'Seções',
    language: 'Idioma',
  },
  sections: {
    home: { slug: 'inicio' },
    profile: { slug: 'sobre', command: 'cat perfil.ts', title: 'Perfil' },
    projects: { slug: 'projetos', command: 'ls projetos/', title: 'Projetos' },
    stack: { slug: 'tecnologias', command: 'tree tecnologias/', title: 'Tecnologias' },
    timeline: { slug: 'trajetoria', command: 'git log --graph', title: 'Trajetória' },
    contact: { slug: 'contato', command: 'mail deivid', title: 'Contato' },
  },
  shapes: {
    cup: 'Xícara de café em ASCII',
    layers: 'Camadas empilhadas em ASCII',
    branch: 'Ramificação de commits em ASCII',
    envelope: 'Envelope em ASCII',
  },
  hero: { seeProjects: 'Ver projetos' },
  profile: { file: 'perfil.ts', typeAgain: 'Digitar de novo' },
  projects: {
    choose: 'Escolher projeto',
    stack: 'Tecnologias do projeto',
    code: 'Ver código',
    site: 'Abrir o site',
    diagram: (first: string, second: string, third: string, uses: string) =>
      `Arquitetura: ${first} envia para ${second}, que envia para ${third} e usa ${uses}`,
  },
  contact: {
    invitation: 'Tem uma vaga? Vamos conversar.',
    copy: { idle: 'Copiar e-mail', copied: 'Copiado', failed: 'Selecione o e-mail acima' },
  },
  terminal: {
    user: 'visitante',
    placeholder: 'digite help',
    output: 'Saída do terminal',
    close: 'Fechar',
    commands: { open: 'abrir', invert: 'inverter' },
    help: `ls               lista os projetos
abrir <projeto>  mostra um projeto
sobre, tecnologias, trajetoria, contato
neofetch         resumo do perfil
inverter         troca preto e branco
clear            limpa a tela`,
    opening: (project: string) => `abrindo ${project}/`,
    projectNotFound: (options: string) => `abrir: projeto não encontrado. Tente: ${options}`,
    goingTo: (section: string) => `indo para ${section}/`,
    inverted: 'branco no preto',
    normal: 'preto no branco',
    sudo: 'visitante não está no arquivo sudoers. Este incidente será relatado.',
    commandNotFound: (command: string) => `${command}: comando não encontrado. Digite help.`,
  },
};

export type Dictionary = typeof pt;
