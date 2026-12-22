// Abre a página de verdade no Chromium e confere o que já quebrou ou pode quebrar.
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { chromium } from 'playwright';

const URL_PAGINA = pathToFileURL(join(import.meta.dirname, '..', 'index.html')).href;
const TELAS = join(import.meta.dirname, 'telas');
mkdirSync(TELAS, { recursive: true });
setTimeout(() => { console.error('Tempo esgotado'); process.exit(1); }, 50_000).unref();

let falhas = 0;
const confere = (nome, ok, detalhe = '') => {
  if (!ok) falhas++;
  console.log(`${ok ? 'ok   ' : 'FALHA'} ${nome}${ok ? '' : ` ${detalhe}`}`);
};

const navegador = await chromium.launch();
const abrir = async (width, reducedMotion = 'no-preference') => {
  const p = await navegador.newPage({ viewport: { width, height: 800 }, reducedMotion });
  p.on('pageerror', (e) => confere(`sem erro de JavaScript (${width}px)`, false, e.message));
  await p.goto(URL_PAGINA);
  await p.waitForTimeout(800);
  return p;
};
const irPara = (p, id) =>
  p.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);

const layout = async (largura) => {
  const p = await abrir(largura, 'reduce');
  const sobra = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  confere(`${largura}px sem rolagem lateral`, (await sobra()) <= 0);
  for (const id of await p.$$eval('[data-p]', (b) => b.map((x) => x.dataset.p))) {
    await p.click(`[data-p="${id}"]`);
    const d = await p.evaluate(() => {
      const g = document.getElementById('diag');
      return { corte: g.scrollWidth - g.clientWidth, titulo: document.getElementById('pn').textContent, links: document.querySelectorAll('#pa a').length };
    });
    confere(`${largura}px projeto ${id}`, d.titulo === id && d.corte <= 0 && d.links > 0 && (await sobra()) <= 0, JSON.stringify(d));
  }
  for (const id of ['inicio', 'sobre', 'projetos', 'stack', 'trajetoria', 'contato']) {
    await irPara(p, id);
    await p.waitForTimeout(200);
    await p.screenshot({ path: join(TELAS, `${largura}-${id}.png`) });
  }
};

const terminal = async () => {
  const p = await abrir(1280);
  const roda = async (c) => { await p.fill('#cmd', c); await p.press('#cmd', 'Enter'); return p.innerText('#out'); };
  confere('terminal: ls lista os projetos', (await roda('ls')).includes('migguard/'));
  await roda('abrir letraria');
  confere('terminal: abrir troca o projeto', (await p.innerText('#pn')) === 'letraria');
  await roda('inverter');
  confere('terminal: inverter troca as cores', await p.evaluate(() => document.documentElement.hasAttribute('data-inv')));
  confere('terminal: comando desconhecido avisa', (await roda('xyz')).includes('não encontrado'));
};

// Mede só os caracteres embaixo do cursor: a contagem geral varia quando o objeto gira sozinho.
const mouse = async (id) => {
  const p = await abrir(1280);
  await irPara(p, id);
  await p.waitForTimeout(300);
  const cheio = (alvo) => p.evaluate(({ id, alvo }) => {
    const cena = document.getElementById('cena').getBoundingClientRect();
    const [b, l] = ['cb', 'cl'].map((x) => document.getElementById(x).textContent.split('\n'));
    const cw = document.getElementById('cb').getBoundingClientRect().width / b[0].length, ch = cena.height / (b.length - 1);
    const conta = (x, y) => {
      let n = 0, total = 0;
      for (let r = Math.floor((y - 40 - cena.top) / ch); r <= (y + 40 - cena.top) / ch; r++)
        for (let c = Math.floor((x - 40) / cw); c <= (x + 40) / cw; c++) { total++; if ((b[r]?.[c] ?? ' ') !== ' ' || (l[r]?.[c] ?? ' ') !== ' ') n++; }
      return n / total;
    };
    if (alvo) return { ...alvo, v: conta(alvo.x, alvo.y) };
    const s = document.querySelector(`#${id} .slot`).getBoundingClientRect();
    let melhor = { v: -1 };
    for (let x = s.left + 60; x < s.right - 60; x += 20) for (let y = Math.max(s.top + 60, 120); y < Math.min(s.bottom - 60, 680); y += 20) { const v = conta(x, y); if (v > melhor.v) melhor = { x, y, v }; }
    return melhor;
  }, { id, alvo });
  const alvo = await cheio();
  await p.mouse.move(alvo.x - 60, alvo.y, { steps: 3 });
  await p.mouse.move(alvo.x, alvo.y, { steps: 5 });
  await p.waitForTimeout(500);
  const durante = (await cheio(alvo)).v;
  await p.screenshot({ path: join(TELAS, `mouse-${id}.png`) });
  await p.mouse.move(20, 700);
  await p.waitForTimeout(2100);
  const depois = (await cheio(alvo)).v;
  const pct = [alvo.v, durante, depois].map((v) => `${Math.round(v * 100)}%`).join(' -> ');
  confere(`mouse desmonta e remonta: ${id} (${pct})`, durante < alvo.v * 0.5 && depois > alvo.v * 0.6);
};

const parado = async () => {
  const p = await abrir(1280, 'reduce');
  const quadro = () => p.evaluate(() => document.getElementById('cb').textContent);
  const a = await quadro();
  await p.mouse.move(930, 400);
  await p.waitForTimeout(400);
  confere('movimento reduzido: objeto visível e parado', a.trim().length > 0 && a === (await quadro()));
};

await Promise.all([320, 375, 720, 1280].map(layout));
await Promise.all([terminal(), parado(), ...['inicio', 'stack', 'trajetoria', 'contato'].map(mouse)]);
await navegador.close();
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
process.exit(falhas ? 1 : 0);
