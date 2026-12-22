import { Cell, CELL_HEIGHT, cellRandom, type Grid, smoothstep } from './grid';

const { atan2, cos, hypot, max, min, sin, trunc } = Math;

const RADIUS = 105;
const RISE = 0.22;
const FALL = 1.5;
const MAX_TRAIL = 40;

/** Ponto do documento por onde o cursor passou, com a hora em que chegou e saiu (em segundos). */
interface TrailPoint {
  x: number;
  y: number;
  enteredAt: number;
  leftAt: number | null;
}

/** Desmonta os objetos onde o cursor passa e os remonta quando ele sai. */
export function createScatter() {
  let trail: TrailPoint[] = [];
  let pointer: { x: number; y: number } | null = null;
  const now = () => performance.now() / 1000;

  /** Recebe a posição na janela. */
  function touch(x: number, y: number) {
    pointer = { x, y };
    const pageY = y + scrollY;
    const last = trail.at(-1);
    const isHeld = last?.leftAt === null;
    if (last && isHeld && hypot(last.x - x, last.y - pageY) < 14) return;
    const time = now();
    if (last && isHeld) last.leftAt = time;
    trail.push({ x, y: pageY, enteredAt: time, leftAt: null });
    if (trail.length > MAX_TRAIL) trail.shift();
  }

  function release() {
    pointer = null;
    const last = trail.at(-1);
    if (last?.leftAt === null) last.leftAt = now();
  }

  /** Ao rolar, o cursor fica parado na janela, mas muda de lugar no documento. */
  function followScroll() {
    if (pointer) touch(pointer.x, pointer.y);
  }

  function apply(grid: Grid, time: number) {
    trail = trail.filter(({ leftAt }) => leftAt === null || time - leftAt < FALL);
    const forces = trail
      .map(({ x, y, enteredAt, leftAt }) => ({
        x,
        y,
        strength:
          smoothstep((time - enteredAt) / RISE) *
          (leftAt === null ? 1 : 1 - smoothstep((time - leftAt) / FALL)),
      }))
      .filter(({ strength }) => strength > 0.01);
    if (!forces.length) return;

    const { cols, rows, rowOffset, cellWidth, occupancy, dust, body, glow } = grid;
    const flying: { layer: string[]; char: string; x: number; y: number }[] = [];

    const xs = forces.map(({ x }) => x);
    const ys = forces.map(({ y }) => y);
    const firstRow = max(0, trunc((min(...ys) - RADIUS) / CELL_HEIGHT) - rowOffset);
    const lastRow = min(rows, (max(...ys) + RADIUS) / CELL_HEIGHT - rowOffset);
    const firstCol = max(0, trunc((min(...xs) - RADIUS) / cellWidth));
    const lastCol = min(cols, (max(...xs) + RADIUS) / cellWidth);

    for (let r = firstRow; r < lastRow; r++) {
      for (let c = firstCol; c < lastCol; c++) {
        const i = r * cols + c;
        if (occupancy[i] < Cell.shape) continue;
        const x = (c + 0.5) * cellWidth;
        const y = (r + rowOffset + 0.5) * CELL_HEIGHT;

        let pushX = 0;
        let pushY = 0;
        let strongest = 0;
        for (const force of forces) {
          const dx = x - force.x;
          const dy = y - force.y;
          const d = hypot(dx, dy);
          if (d >= RADIUS) continue;
          const weight = (1 - d / RADIUS) * force.strength;
          pushX += (dx / (d || 1)) * weight;
          pushY += (dy / (d || 1)) * weight;
          strongest = max(strongest, weight);
        }

        // Cada caractere se solta num momento, voa para longe do cursor e volta pelo mesmo caminho.
        const docRow = r + rowOffset;
        const looseness = smoothstep((strongest - cellRandom(c, docRow) * 0.38) * 2.6);
        if (looseness < 0.02) continue;
        const spread = cellRandom(c + 977, docRow) - 0.5;
        const throwing = cellRandom(c + 331, docRow + 577);
        const angle = atan2(pushY, pushX) + spread * 2.2;
        const length = looseness * (12 + 190 * throwing * throwing);

        const source = glow[i] !== ' ' ? glow : body;
        flying.push({
          layer: length > CELL_HEIGHT ? glow : source,
          char: source[i],
          x: x + cos(angle) * length,
          y: y + sin(angle) * length,
        });
        source[i] = ' ';
      }
    }

    for (const { layer, char, x, y } of flying) {
      const c = trunc(x / cellWidth);
      const r = trunc(y / CELL_HEIGHT) - rowOffset;
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      const i = r * cols + c;
      if (occupancy[i] === Cell.text || glow[i] !== ' ') continue;
      layer[i] = char;
      dust[i] = ' ';
      if (layer === glow) body[i] = ' ';
    }
  }

  return { touch, release, followScroll, apply };
}
