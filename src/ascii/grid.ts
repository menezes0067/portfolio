/** Altura da linha dos <pre> da cena, em px. Precisa bater com `leading` em AsciiScene. */
export const CELL_HEIGHT = 13;

export const Cell = { empty: 0, text: 1, shape: 2, steam: 3 } as const;

/** Recorte do documento dividido em células de um caractere. */
export interface Grid {
  cols: number;
  rows: number;
  /** Linha do documento em que o recorte começa. */
  rowOffset: number;
  cellWidth: number;
  occupancy: Uint8Array;
  /** Três camadas de texto, da mais apagada à mais clara. */
  dust: string[];
  body: string[];
  glow: string[];
}

export function createGrid(cols: number, rows: number, rowOffset: number, cellWidth: number): Grid {
  const size = cols * rows;
  const blank = () => new Array<string>(size).fill(' ');
  return {
    cols,
    rows,
    rowOffset,
    cellWidth,
    occupancy: new Uint8Array(size),
    dust: blank(),
    body: blank(),
    glow: blank(),
  };
}

export function layerToText(layer: string[], { cols, rows }: Grid): string {
  let text = '';
  for (let r = 0; r < rows; r++) text += `${layer.slice(r * cols, (r + 1) * cols).join('')}\n`;
  return text;
}

/** Sorteio fixo por célula do documento: o mesmo lugar dá sempre o mesmo número, mesmo ao rolar. */
export function cellRandom(col: number, row: number): number {
  let h = Math.imul(col + 1, 374761393) ^ Math.imul(row + 1, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function smoothstep(value: number): number {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
}

/** Distância em px de cada célula até a mais próxima do tipo pedido, em duas varreduras. */
export function distanceTo(target: number, { cols, rows, cellWidth, occupancy }: Grid): Float32Array {
  const size = cols * rows;
  const sourceCol = new Float32Array(size);
  const sourceRow = new Float32Array(size);
  const distance = new Float32Array(size).fill(1e9);
  const width2 = cellWidth * cellWidth;
  const height2 = CELL_HEIGHT * CELL_HEIGHT;

  for (let r = 0, i = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++, i++) {
      if (occupancy[i] !== target) continue;
      sourceCol[i] = c;
      sourceRow[i] = r;
      distance[i] = 0;
    }
  }

  const relax = (i: number, neighbor: number, c: number, r: number) => {
    if (distance[neighbor] > 9e8) return;
    const dx = c - sourceCol[neighbor];
    const dy = r - sourceRow[neighbor];
    const squared = dx * dx * width2 + dy * dy * height2;
    if (squared >= distance[i]) return;
    distance[i] = squared;
    sourceCol[i] = sourceCol[neighbor];
    sourceRow[i] = sourceRow[neighbor];
  };

  const sweepRow = (r: number, step: -1 | 1) => {
    const start = r * cols;
    const hasNeighborRow = r + step >= 0 && r + step < rows;
    for (let c = 0; c < cols; c++) {
      const i = start + c;
      if (!distance[i]) continue;
      if (c) relax(i, i - 1, c, r);
      if (!hasNeighborRow) continue;
      const k = i + step * cols;
      relax(i, k, c, r);
      if (c) relax(i, k - 1, c, r);
      if (c < cols - 1) relax(i, k + 1, c, r);
    }
    for (let c = cols - 2; c >= 0; c--) {
      if (distance[start + c]) relax(start + c, start + c + 1, c, r);
    }
  };

  for (let r = 0; r < rows; r++) sweepRow(r, -1);
  for (let r = rows - 1; r >= 0; r--) sweepRow(r, 1);
  for (let i = 0; i < size; i++) distance[i] = Math.sqrt(distance[i]);
  return distance;
}
