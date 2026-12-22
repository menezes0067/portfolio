export interface DiagramNodes {
  /** Três caixas em sequência, ligadas por setas. */
  flow: [string, string, string];
  /** Caixa ligada embaixo da segunda. */
  uses: string;
}

export interface Diagram {
  text: string;
  /** Posições do texto por onde o sinal anda, da primeira à última caixa. */
  track: number[];
}

const border = (name: string) => `+${'-'.repeat(name.length + 2)}+`;
const middle = (name: string) => `| ${name} |`;

export function buildDiagram({ flow, uses }: DiagramNodes): Diagram {
  const [first, second] = flow;
  const edge = flow.map(border).join('    ');
  const row = flow.map(middle).join('--->');
  const stem = first.length + 8 + Math.floor((second.length + 4) / 2);
  const indent = ' '.repeat(Math.max(0, stem - Math.floor((uses.length + 4) / 2)));

  const text = [
    edge,
    row,
    edge,
    `${' '.repeat(stem)}|`,
    `${' '.repeat(stem)}v`,
    indent + border(uses),
    indent + middle(uses),
    indent + border(uses),
  ].join('\n');

  const rowStart = edge.length + 1;
  const track = [...row].flatMap((char, i) => (char === '-' ? [rowStart + i] : []));

  return { text, track };
}
