// Serve o build e confere a página no Chromium: layout, projetos, terminal e efeito do mouse.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const TELAS = join(import.meta.dirname, 'telas');
const IDIOMAS = {
  pt: { locale: 'pt-BR', escolher: 'Escolher projeto', secoes: ['inicio', 'sobre', 'projetos', 'tecnologias', 'trajetoria', 'contato'] },
  en: { locale: 'en-US', escolher: 'Choose a project', secoes: ['home', 'about', 'projects', 'technologies', 'background', 'contact'] },
};
mkdirSync(TELAS, { recursive: true });
setTimeout(() => {
  console.error('Tempo esgotado');
  process.exit(1);
}, 50_000).unref();

let falhas = 0;
const confere = (nome, ok, detalhe = '') => {
  if (!ok) falhas++;
  console.log(`${ok ? 'ok   ' : 'FALHA'} ${nome}${ok ? '' : ` ${detalhe}`}`);
};

const servidor = await preview({ preview: { port: 0 }, logLevel: 'error' });
const endereco = servidor.resolvedUrls.local[0];
const navegador = await chromium.launch();

const abrir = async (width, reducedMotion = 'no-preference', locale = 'pt-BR') => {
  const p = await navegador.newPage({ viewport: { width, height: 800 }, reducedMotion, locale });
  p.on('pageerror', (e) => confere(`sem erro de JavaScript (${width}px)`, false, e.message));
  p.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && confere('console sem erros', false, m.text()));
  await p.goto(endereco);
  await p.waitForSelector('[data-shape]');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  return p;
};
const irPara = (p, id) =>
  p.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);

const layout = async (largura, idioma) => {
  const { locale, escolher, secoes } = IDIOMAS[idioma];
  const onde = `${idioma} ${largura}px`;
  const p = await abrir(largura, 'reduce', locale);
  const sobra = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  confere(`${onde} sem rolagem lateral`, (await sobra()) <= 0);

  const abas = p.getByRole('group', { name: escolher }).getByRole('button');
  for (let i = 0; i < (await abas.count()); i++) {
    const nome = (await abas.nth(i).innerText()).split('/')[0];
    await abas.nth(i).click();
    const d = await p.evaluate((id) => {
      const s = document.getElementById(id);
      const g = s.querySelector('pre');
      return { titulo: s.querySelector('h3').textContent, corte: g.scrollWidth - g.clientWidth, links: s.querySelectorAll('a').length };
    }, secoes[2]);
    confere(`${onde} projeto ${nome}`, d.titulo === nome && d.corte <= 0 && d.links > 0 && (await sobra()) <= 0, JSON.stringify(d));
  }

  // Blocos de conteúdo não podem se cobrir, nem ter texto saindo para fora.
  const problemas = await p.evaluate(() => {
    // No topo, o cabeçalho fixo não está por cima de nenhuma seção.
    scrollTo({ top: 0, behavior: 'instant' });
    const blocos = [...document.querySelectorAll('main [data-solid], header a, header button')];
    const nome = (e) => e.textContent.slice(0, 20);
    const vazou = blocos.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => `vazou: ${nome(e)}`);
    const caixas = blocos.map((e) => [e, e.getBoundingClientRect()]);
    const cobre = caixas.flatMap(([a, x], i) =>
      caixas.slice(i + 1).filter(([b, y]) => !a.contains(b) && !b.contains(a) && x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1).map(([b]) => `${nome(a)} x ${nome(b)}`));
    return [...vazou, ...cobre];
  });
  confere(`${onde} sem blocos sobrepostos ou vazando`, problemas.length === 0, problemas.join('; '));

  await abas.first().click();
  for (const id of secoes) {
    await irPara(p, id);
    await p.waitForTimeout(200);
    await p.screenshot({ path: join(TELAS, `${idioma}-${largura}-${id}.png`) });
  }
};

const terminal = async () => {
  const p = await abrir(1280);
  const campo = p.locator('#command');
  const saida = p.getByRole('log');
  const roda = async (c) => {
    await campo.fill(c);
    await campo.press('Enter');
    return (await saida.count()) ? saida.innerText() : '';
  };
  confere('terminal: ls lista os projetos', (await roda('ls')).includes('migguard/'));
  await roda('abrir letraria');
  confere('terminal: abrir troca o projeto', (await p.locator('#projetos h3').innerText()) === 'letraria');
  confere('logo no cabeçalho e na aba', await p.evaluate(async () => {
    const aba = new Image();
    aba.src = document.querySelector('link[rel=icon]').href;
    await aba.decode();
    return document.querySelector('header img').naturalWidth > 0;
  }));
  const cor = () => p.evaluate(() => getComputedStyle(document.body).color);
  confere('tema claro é o padrão', (await cor()) === 'rgb(10, 10, 10)');
  await roda('inverter');
  await p.waitForTimeout(600);
  confere('terminal: inverter troca as cores', (await cor()) === 'rgb(244, 244, 244)');
  await p.screenshot({ path: join(TELAS, 'invertido.png') });
  confere('terminal: comando desconhecido avisa', (await roda('xyz')).includes('não encontrado'));
  await campo.press('ArrowUp');
  await campo.press('ArrowUp');
  confere('terminal: setas percorrem o histórico', (await campo.inputValue()) === 'inverter');
  await campo.press('ArrowDown');
  await campo.press('ArrowDown');
  confere('terminal: volta à linha vazia', (await campo.inputValue()) === '');
  await campo.fill('abrir mi');
  await campo.press('Tab');
  confere('terminal: Tab completa', (await campo.inputValue()) === 'abrir migguard');
  await campo.fill('');
  confere('terminal: cd leva à seção', (await roda('cd tecnologias/')).endsWith('indo para tecnologias/'));
  confere('terminal: clear limpa', (await roda('clear')).trim() === '');
  await campo.press('Escape');
  confere('terminal: Esc fecha', (await saida.count()) === 0);
  await p.keyboard.press('/');
  confere('terminal: / foca o campo', await campo.evaluate((e) => e === document.activeElement));
};

const idiomas = async () => {
  const p = await abrir(1280, 'reduce', 'en-US');
  const idioma = () => p.evaluate(() => document.documentElement.lang);
  confere('idioma segue o navegador', (await idioma()) === 'en');

  // Tudo que se lê ou se ouve em inglês, em cada projeto e no terminal.
  const textos = async () =>
    p.evaluate(() => document.body.innerText + [...document.querySelectorAll('[aria-label], [placeholder]')].map((e) => `\n${e.ariaLabel ?? ''} ${e.getAttribute('placeholder') ?? ''}`).join(''));
  let lido = await textos();
  for (const aba of await p.getByRole('group', { name: 'Choose a project' }).getByRole('button').all()) {
    await aba.click();
    lido += await textos();
  }
  const campo = p.locator('#command');
  for (const c of ['help', 'open letraria', 'open x', 'cd background', 'invert', 'invert', 'sudo', 'xyz']) {
    await campo.fill(c);
    await campo.press('Enter');
  }
  lido += await textos();
  confere('terminal em inglês: open troca o projeto', (await p.locator('#projects h3').innerText()) === 'letraria');
  confere('terminal em inglês: todos os comandos respondem', lido.includes('going to background/') && lido.includes('white on black') && lido.split('command not found').length === 2);
  const sobrou = lido.match(/[^\s]*[ãõçáéíóúâêô][^\s]*|\b(projetos?|com|para|uma?|sobre|contato|abrir|digite|fechar|visitante)\b/gi);
  confere('nada em português na versão em inglês', !sobrou, sobrou?.join(', '));

  await p.getByRole('button', { name: 'pt', exact: true }).click();
  confere('botão pt troca o idioma', (await idioma()) === 'pt-BR' && (await p.locator('#projetos h2').innerText()) === 'Projetos');
  await p.reload();
  await p.waitForSelector('[data-shape]');
  confere('idioma escolhido fica salvo', (await idioma()) === 'pt-BR');
};

const digitacao = async () => {
  const p = await abrir(1280);
  await irPara(p, 'sobre');
  const digitado = () => p.locator('#sobre pre > [aria-hidden]').innerText();
  await p.waitForTimeout(400);
  const meio = (await digitado()).length;
  await p.waitForTimeout(8500);
  const fim = await digitado();
  confere('perfil.ts se digita até o fim', meio < fim.length && fim.trimEnd().endsWith('};'), `${meio} -> ${fim.length}`);
  await p.getByRole('button', { name: 'Digitar de novo' }).click();
  await p.waitForTimeout(300);
  confere('Digitar de novo recomeça', (await digitado()).length < fim.length / 2);
};

// Mede só os caracteres embaixo do cursor: a contagem geral varia quando o objeto gira sozinho.
const mouse = async (id) => {
  const p = await abrir(1280);
  await irPara(p, id);
  await p.waitForTimeout(300);
  const cheio = (ponto) =>
    p.evaluate(
      ([secao, alvo]) => {
        const camadas = ['body', 'glow'].map((x) => document.querySelector(`[data-layer=${x}]`));
        const [b, l] = camadas.map((x) => x.textContent.split('\n'));
        const topo = camadas[0].getBoundingClientRect().top;
        const cw = camadas[0].getBoundingClientRect().width / b[0].length;
        const conta = (x, y) => {
          let n = 0;
          let total = 0;
          for (let r = Math.floor((y - 40 - topo) / 13); r <= (y + 40 - topo) / 13; r++)
            for (let c = Math.floor((x - 40) / cw); c <= (x + 40) / cw; c++) {
              total++;
              if ((b[r]?.[c] ?? ' ') !== ' ' || (l[r]?.[c] ?? ' ') !== ' ') n++;
            }
          return n / total;
        };
        if (alvo) return { ...alvo, v: conta(alvo.x, alvo.y) };
        const s = document.querySelector(`#${secao} [data-shape]`).getBoundingClientRect();
        let melhor = { v: -1 };
        for (let x = s.left + 60; x < s.right - 60; x += 20)
          for (let y = Math.max(s.top + 60, 120); y < Math.min(s.bottom - 60, 680); y += 20) {
            const v = conta(x, y);
            if (v > melhor.v) melhor = { x, y, v };
          }
        return melhor;
      },
      [id, ponto],
    );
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
  confere(`mouse desmonta e remonta: ${id} (${pct})`, alvo.v > 0.4 && durante < alvo.v * 0.5 && depois > alvo.v * 0.6);
};

const parado = async () => {
  const p = await abrir(1280, 'reduce');
  const quadro = () => p.evaluate(() => document.querySelector('[data-layer=body]').textContent);
  const a = await quadro();
  await p.mouse.move(930, 400);
  await p.waitForTimeout(400);
  confere('movimento reduzido: objeto visível e parado', a.trim().length > 0 && a === (await quadro()));
};

await Promise.all(['pt', 'en'].flatMap((idioma) => [320, 375, 720, 1280].map((largura) => layout(largura, idioma))));
await Promise.all([terminal(), idiomas(), digitacao(), parado(), ...['inicio', 'tecnologias', 'trajetoria', 'contato'].map(mouse)]);
await navegador.close();
await servidor.close();
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
process.exit(falhas ? 1 : 0);
