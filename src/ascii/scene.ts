import { drawDust } from './drawDust';
import { drawShape, type PlacedShape } from './drawShape';
import { Cell, CELL_HEIGHT, createGrid, distanceTo, type Grid, layerToText } from './grid';
import { createScatter } from './scatter';
import type { ShapeName } from './shapes';

export interface SceneElements {
  scene: HTMLElement;
  dust: HTMLElement;
  body: HTMLElement;
  glow: HTMLElement;
}

const FRAME_INTERVAL = 45;
/** Quadro mostrado a quem pede menos movimento. */
const STILL_TIME = 1.2;
/** Quanto desenhar além da janela, para a rolagem não mostrar bordas vazias. */
const OVERSCAN = 130;

type VisibleShape = PlacedShape & { top: number; bottom: number };

/**
 * Desenha os objetos da página em ASCII, atrás do conteúdo.
 *
 * Os lugares vêm do próprio HTML: `[data-shape]` reserva o espaço de um objeto e
 * `[data-solid]` marca o conteúdo que a poeira deve contornar.
 */
export function createScene(elements: SceneElements): () => void {
  const page = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const scatter = createScatter();
  const abort = new AbortController();
  const listener = { passive: true, signal: abort.signal };

  let cellWidth = 7.2;
  let pageWidth = 0;
  let frame = 0;
  let lastFrame = 0;
  // O texto quase nunca muda de lugar, então a distância até ele é reaproveitada entre quadros.
  let textKey = '';
  let textDistance = new Float32Array();

  function measureCell() {
    const probe = elements.body.cloneNode() as HTMLElement;
    probe.textContent = '0'.repeat(100);
    probe.style.width = 'max-content';
    elements.scene.append(probe);
    cellWidth = probe.getBoundingClientRect().width / 100 || 7.2;
    probe.remove();
  }

  function visibleShapes(): VisibleShape[] {
    return [...document.querySelectorAll<HTMLElement>('[data-shape]')].flatMap((slot) => {
      const section = slot.closest('section')?.getBoundingClientRect();
      if (!section || section.bottom <= -40 || section.top >= innerHeight + 40) return [];
      const box = slot.getBoundingClientRect();
      return {
        name: slot.dataset.shape as ShapeName,
        centerX: box.left + box.width / 2,
        centerY: box.top + scrollY + box.height / 2,
        scale: Math.min(box.width / 2.75, box.height / 2.9, 190),
        top: section.top + scrollY,
        bottom: section.bottom + scrollY,
      };
    });
  }

  /** O recorte inclui os objetos inteiros para o fundo não mudar enquanto a página rola. */
  function frameGrid(visible: VisibleShape[]): Grid | null {
    const top = Math.max(
      0,
      Math.min(scrollY - OVERSCAN, ...visible.map((s) => s.centerY - 1.5 * s.scale)),
    );
    const bottom = Math.min(
      document.body.offsetHeight,
      Math.max(scrollY + innerHeight + OVERSCAN, ...visible.map((s) => s.centerY + 1.5 * s.scale)),
    );
    const rowOffset = Math.trunc(top / CELL_HEIGHT);
    const rows = Math.trunc(bottom / CELL_HEIGHT) - rowOffset;
    if (rows < 1) return null;
    return createGrid(Math.ceil(page.clientWidth / cellWidth), rows, rowOffset, cellWidth);
  }

  /** Marca as células cobertas por conteúdo e devolve uma chave que muda quando ele muda de lugar. */
  function markText({ cols, rows, rowOffset, occupancy }: Grid): string {
    let key = `${cols},${rows},${rowOffset},${cellWidth}`;
    for (const element of document.querySelectorAll('[data-solid]')) {
      const box = element.getBoundingClientRect();
      const firstRow = Math.max(0, Math.trunc((box.top + scrollY) / CELL_HEIGHT) - rowOffset);
      const lastRow = Math.min(rows, Math.ceil((box.bottom + scrollY) / CELL_HEIGHT) - rowOffset);
      const firstCol = Math.max(0, Math.trunc((box.left - 6) / cellWidth));
      const lastCol = Math.min(cols, Math.ceil((box.right + 6) / cellWidth));
      if (lastRow > firstRow) key += `|${firstRow},${lastRow},${firstCol},${lastCol}`;
      for (let r = firstRow; r < lastRow; r++) {
        occupancy.fill(Cell.text, r * cols + firstCol, r * cols + lastCol);
      }
    }
    return key;
  }

  function draw(time: number) {
    const visible = visibleShapes();
    const grid = frameGrid(visible);
    if (!grid) return;

    const key = markText(grid);
    for (const shape of visible) drawShape(grid, shape, time);
    if (visible.length) {
      if (key !== textKey) {
        textKey = key;
        textDistance = distanceTo(Cell.text, grid) as Float32Array<ArrayBuffer>;
      }
      drawDust(grid, visible, distanceTo(Cell.shape, grid), textDistance, time);
    }
    scatter.apply(grid, time);

    elements.scene.style.top = `${grid.rowOffset * CELL_HEIGHT}px`;
    elements.scene.style.height = `${grid.rows * CELL_HEIGHT}px`;
    elements.dust.textContent = layerToText(grid.dust, grid);
    elements.body.textContent = layerToText(grid.body, grid);
    elements.glow.textContent = layerToText(grid.glow, grid);
  }

  const redraw = () => draw(reducedMotion.matches ? STILL_TIME : performance.now() / 1000);

  function loop(timestamp: number) {
    frame = requestAnimationFrame(loop);
    if (reducedMotion.matches || timestamp - lastFrame < FRAME_INTERVAL) return;
    lastFrame = timestamp;
    draw(timestamp / 1000);
  }

  const onPointer = (event: PointerEvent) => {
    if (!reducedMotion.matches) scatter.touch(event.clientX, event.clientY);
  };
  const onPointerEnd = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') scatter.release();
  };
  addEventListener('pointermove', onPointer, listener);
  addEventListener('pointerdown', onPointer, listener);
  addEventListener('pointerup', onPointerEnd, listener);
  addEventListener('pointercancel', onPointerEnd, listener);
  page.addEventListener('pointerleave', scatter.release, listener);
  addEventListener(
    'scroll',
    () => {
      scatter.followScroll();
      if (reducedMotion.matches) requestAnimationFrame(redraw);
    },
    listener,
  );
  reducedMotion.addEventListener('change', redraw, listener);

  const resize = new ResizeObserver(() => {
    if (page.clientWidth !== pageWidth) {
      pageWidth = page.clientWidth;
      measureCell();
    }
    redraw();
  });
  resize.observe(document.body);

  // A largura da letra muda quando a fonte termina de carregar.
  void document.fonts.ready.then(() => {
    if (abort.signal.aborted) return;
    measureCell();
    redraw();
  });

  measureCell();
  frame = requestAnimationFrame(loop);

  return () => {
    abort.abort();
    resize.disconnect();
    cancelAnimationFrame(frame);
  };
}
