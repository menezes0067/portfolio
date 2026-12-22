import { Cell, CELL_HEIGHT, type Grid } from './grid';
import { type ShapeName, shapes, surface } from './shapes';

const { abs, cos, hypot, max, min, sin, trunc } = Math;

type Vector = [number, number, number];

export interface PlacedShape {
  name: ShapeName;
  /** Centro no documento e tamanho de uma unidade do objeto, em px. */
  centerX: number;
  centerY: number;
  scale: number;
}

const MAX_STEPS = 30;
const HIT = 0.012;
const NORMAL_EPSILON = 0.02;

/** Desenha um objeto 3D na grade, lançando um raio por célula. */
export function drawShape(grid: Grid, placed: PlacedShape, time: number) {
  const { cols, rows, rowOffset, cellWidth, occupancy, body, glow } = grid;
  const { name, centerX, centerY, scale } = placed;
  const { distance, ramp, tilt, turn } = shapes[name];

  const yaw = sin(time * 0.55) * 0.55 + turn;
  const [cosTilt, sinTilt, cosYaw, sinYaw] = [cos(tilt), sin(tilt), cos(yaw), sin(yaw)];
  const rotate = (x: number, y: number, z: number): Vector => {
    const y2 = y * cosTilt - z * sinTilt;
    const z2 = y * sinTilt + z * cosTilt;
    return [x * cosYaw + z2 * sinYaw, y2, -x * sinYaw + z2 * cosYaw];
  };
  const field = (x: number, y: number, z: number) => distance(x, y, z, time * 0.35);

  const ray = rotate(0, 0, 1);
  const light = rotate(-0.52, 0.62, -0.59);
  const reach = 1.5 * scale;

  const firstRow = max(0, trunc((centerY - reach * 1.05) / CELL_HEIGHT) - rowOffset);
  const lastRow = min(rows, (centerY + reach) / CELL_HEIGHT - rowOffset);
  const firstCol = max(0, trunc((centerX - reach) / cellWidth));
  const lastCol = min(cols, (centerX + reach) / cellWidth);

  for (let r = firstRow; r < lastRow; r++) {
    const v = (centerY - (r + rowOffset + 0.5) * CELL_HEIGHT) / scale;
    for (let c = firstCol; c < lastCol; c++) {
      const i = r * cols + c;
      if (occupancy[i]) continue;
      const u = ((c + 0.5) * cellWidth - centerX) / scale;

      if (u * u + v * v < 2.1) {
        const origin = rotate(u, v, -2);
        let travelled = 0;
        let hit = false;
        for (let n = 0; n < MAX_STEPS && travelled < 4; n++) {
          const d = field(
            origin[0] + ray[0] * travelled,
            origin[1] + ray[1] * travelled,
            origin[2] + ray[2] * travelled,
          );
          if (d < HIT) {
            hit = true;
            break;
          }
          travelled += d;
        }
        if (hit) {
          const x = origin[0] + ray[0] * travelled;
          const y = origin[1] + ray[1] * travelled;
          const z = origin[2] + ray[2] * travelled;
          const here = field(x, y, z);
          const isAccent = surface.accent;
          const nx = field(x + NORMAL_EPSILON, y, z) - here;
          const ny = field(x, y + NORMAL_EPSILON, z) - here;
          const nz = field(x, y, z + NORMAL_EPSILON) - here;
          const facing = (nx * light[0] + ny * light[1] + nz * light[2]) / (hypot(nx, ny, nz) || 1);
          const brightness = max(0, facing) * 0.88 + 0.1;
          if (isAccent) glow[i] = ramp[min(13, trunc(8 + brightness * 6))];
          else body[i] = ramp[min(13, trunc(brightness * 14))];
          occupancy[i] = Cell.shape;
          continue;
        }
      }

      if (name === 'cup' && v > 0.72 && v < 1.5 && isSteam(u, v, time)) {
        glow[i] = v > 1.2 ? ':' : v > 0.98 ? '(' : 'S';
        occupancy[i] = Cell.steam;
      }
    }
  }
}

/** Três fios de vapor que ondulam e se interrompem. */
function isSteam(u: number, v: number, time: number): boolean {
  const sway = sin(v * 7 - time * 2.2) * 0.09;
  const nearest = min(abs(u + 0.45 - sway), abs(u + 0.12 + sway), abs(u - 0.2 - sway));
  return nearest < 0.045 && sin(v * 11 - time * 3 + u * 4) > -0.55;
}
