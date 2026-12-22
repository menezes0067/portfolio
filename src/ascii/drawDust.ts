import { CELL_HEIGHT, cellRandom, type Grid } from './grid';
import { type ShapeName, shapes } from './shapes';

export interface DustRegion {
  name: ShapeName;
  /** Limites da seção no documento, em px. */
  top: number;
  bottom: number;
}

const EDGE_FADE = 110;
const TEXT_FADE = 110;

/** Poeira em volta dos objetos: densa perto deles, some com a distância e abre espaço para o texto. */
export function drawDust(
  grid: Grid,
  regions: DustRegion[],
  shapeDistance: Float32Array,
  textDistance: Float32Array,
  time: number,
) {
  const { cols, rows, rowOffset, cellWidth, occupancy, dust } = grid;
  for (let r = 0; r < rows; r++) {
    const y = (r + rowOffset + 0.5) * CELL_HEIGHT;
    const region = regions.find(({ top, bottom }) => y >= top && y < bottom);
    if (!region) continue;

    const { ramp, dustReach } = shapes[region.name];
    // A primeira seção encosta no topo da página e não precisa sumir lá.
    const fadeTop = region.top < 120 ? 1 : (y - region.top) / EDGE_FADE;
    const edge = Math.min(1, fadeTop, (region.bottom - y) / EDGE_FADE);

    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const d = shapeDistance[i];
      if (occupancy[i] || d > dustReach || d < CELL_HEIGHT * 1.3) continue;

      const nearText = Math.min(1, Math.max(0, (textDistance[i] - 12) / TEXT_FADE));
      const strength = (1 - d / dustReach) ** 1.9 * nearText * edge;
      if (strength < 0.012) continue;

      const drift = Math.sin(c * cellWidth * 0.011 + time * 0.22 + Math.sin(y * 0.014 - time * 0.16) * 1.7);
      const density = strength * 0.62 * (0.72 + 0.28 * drift);
      // Cada grão acende e apaga no próprio tempo.
      const phase = cellRandom(c, r + rowOffset) + time * 0.035;
      const threshold = Math.abs(2 * (phase - Math.floor(phase)) - 1);
      if (threshold < density) dust[i] = ramp[Math.min(5, Math.trunc((density - threshold) * 11))];
    }
  }
}
