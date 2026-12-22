import type { Dictionary } from './pt';

export const en: Dictionary = {
  htmlLang: 'en',
  header: {
    sections: 'Sections',
    language: 'Language',
  },
  sections: {
    home: { slug: 'home' },
    profile: { slug: 'about', command: 'cat profile.ts', title: 'Profile' },
    projects: { slug: 'projects', command: 'ls projects/', title: 'Projects' },
    stack: { slug: 'technologies', command: 'tree technologies/', title: 'Technologies' },
    timeline: { slug: 'background', command: 'git log --graph', title: 'Background' },
    contact: { slug: 'contact', command: 'mail deivid', title: 'Contact' },
  },
  shapes: {
    cup: 'Coffee cup in ASCII',
    layers: 'Stacked layers in ASCII',
    branch: 'Commit branches in ASCII',
    envelope: 'Envelope in ASCII',
  },
  hero: { seeProjects: 'View projects' },
  profile: { file: 'profile.ts', typeAgain: 'Type again' },
  projects: {
    choose: 'Choose a project',
    stack: 'Project technologies',
    code: 'View code',
    site: 'Visit site',
    diagram: (first, second, third, uses) =>
      `Architecture: ${first} sends to ${second}, which sends to ${third} and uses ${uses}`,
  },
  contact: {
    invitation: "Hiring? Let's talk.",
    copy: { idle: 'Copy email', copied: 'Copied', failed: 'Select the email above' },
  },
  terminal: {
    user: 'visitor',
    placeholder: 'type help',
    output: 'Terminal output',
    close: 'Close',
    commands: { open: 'open', invert: 'invert' },
    help: `ls               list projects
open <project>   show a project
about, technologies, background, contact
neofetch         profile summary
invert           swap black and white
clear            clear the screen`,
    opening: (project) => `opening ${project}/`,
    projectNotFound: (options) => `open: project not found. Try: ${options}`,
    goingTo: (section) => `going to ${section}/`,
    inverted: 'white on black',
    normal: 'black on white',
    sudo: 'visitor is not in the sudoers file. This incident will be reported.',
    commandNotFound: (command) => `${command}: command not found. Type help.`,
  },
};
