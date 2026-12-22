const { hypot, abs, max, min } = Math;

export type ShapeName = 'cup' | 'layers' | 'branch' | 'envelope';

/** Distância até a superfície. Também avisa, em `surface`, se o ponto é de um detalhe claro. */
type DistanceField = (x: number, y: number, z: number, time: number) => number;

interface Shape {
  distance: DistanceField;
  /** 14 caracteres, do mais claro ao mais denso. */
  ramp: string;
  /** Inclinação para a câmera, em radianos. */
  tilt: number;
  /** Giro inicial, em radianos. */
  turn: number;
  /** Até onde a poeira chega, em px. */
  dustReach: number;
}

/** Resultado extra da última distância calculada. Mutável para não alocar a cada ponto. */
export const surface = { accent: false };

const box = (x: number, y: number, z: number, w: number, h: number, d: number) => {
  const dx = abs(x) - w;
  const dy = abs(y) - h;
  const dz = abs(z) - d;
  return hypot(max(dx, 0), max(dy, 0), max(dz, 0)) + min(max(dx, dy, dz), 0);
};

const cylinder = (x: number, y: number, z: number, radius: number, h: number) => {
  const a = hypot(x, z) - radius;
  const b = abs(y) - h;
  return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0);
};

const capsule = (
  x: number, y: number, z: number,
  ax: number, ay: number, bx: number, by: number, radius: number,
) => {
  const dx = bx - ax;
  const dy = by - ay;
  const h = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return hypot(x - ax - dx * h, y - ay - dy * h, z) - radius;
};

const cup: DistanceField = (x, y, z) => {
  const outside = cylinder(x + 0.15, y, z, 0.8, 0.72);
  const inside = cylinder(x + 0.15, y - 0.2, z, 0.66, 0.72);
  const handle = hypot(hypot(x - 0.72, y - 0.02) - 0.36, z) - 0.11;
  const body = min(max(outside, -inside), max(handle, -(x - 0.6)));
  const coffee = cylinder(x + 0.15, y - 0.3, z, 0.67, 0.04);
  const saucer = cylinder(x + 0.15, y + 0.84, z, 1.15, 0.06);
  surface.accent = coffee < body && coffee < saucer;
  return min(body, coffee, saucer);
};

const layers: DistanceField = (x, y, z, time) => {
  const active = 3 - (Math.trunc(time * 2.2) % 4);
  let nearest = 9;
  for (let i = 0; i < 4; i++) {
    const d = box(x, y - (i - 1.5) * 0.66, z, 0.78, 0.05, 0.78) - 0.04;
    if (d >= nearest) continue;
    nearest = d;
    surface.accent = i === active;
  }
  return nearest;
};

const COMMITS = [[-0.45, -1.1], [-0.45, -0.3], [-0.45, 0.85], [0.5, -0.22], [0.5, 0.35]] as const;

const branch: DistanceField = (x, y, z) => {
  const lines = min(
    capsule(x, y, z, -0.45, -1.2, -0.45, 1.2, 0.075),
    capsule(x, y, z, -0.45, -0.75, 0.5, -0.25, 0.075),
    capsule(x, y, z, 0.5, -0.25, 0.5, 0.35, 0.075),
    capsule(x, y, z, 0.5, 0.35, -0.45, 0.85, 0.075),
  );
  let commits = 9;
  for (const [cx, cy] of COMMITS) commits = min(commits, hypot(x - cx, y - cy, z) - 0.21);
  surface.accent = commits < lines;
  return min(lines, commits);
};

const envelope: DistanceField = (x, y, z) => {
  const paper = box(x, y, z, 1.1, 0.72, 0.07) - 0.03;
  const front = z + 0.11;
  const flap = min(
    capsule(x, y, front, -1.08, 0.7, 0, -0.08, 0.05),
    capsule(x, y, front, 1.08, 0.7, 0, -0.08, 0.05),
  );
  surface.accent = flap < paper;
  return min(paper, flap);
};

const SOFT_RAMP = '.,:;-=+*oa#%&@';

export const shapes: Record<ShapeName, Shape> = {
  cup: { distance: cup, ramp: '.,:;=+cvoaJA&@', tilt: 0.5, turn: 0, dustReach: 640 },
  layers: { distance: layers, ramp: SOFT_RAMP, tilt: 0.36, turn: 0.75, dustReach: 460 },
  branch: { distance: branch, ramp: SOFT_RAMP, tilt: 0.1, turn: 0, dustReach: 460 },
  envelope: { distance: envelope, ramp: SOFT_RAMP, tilt: 0.25, turn: 0, dustReach: 640 },
};
