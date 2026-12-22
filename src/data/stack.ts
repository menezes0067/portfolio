export interface StackGroup {
  name: string;
  items: string[];
}

export const stack: StackGroup[] = [
  { name: 'languages', items: ['Java', 'TypeScript', 'PHP', 'Python', 'Dart', 'Rust'] },
  { name: 'backend', items: ['Spring', 'Node.js', 'Express', 'Fastify', 'Laravel'] },
  { name: 'frontend', items: ['React'] },
  { name: 'mobile', items: ['Flutter'] },
  { name: 'database', items: ['PostgreSQL'] },
  { name: 'infra', items: ['Docker', 'Linux', 'Nix'] },
];
