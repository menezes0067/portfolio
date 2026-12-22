# Portfólio de Deivid Menezes

Página única com estética de terminal e objetos 3D desenhados em ASCII. React, TypeScript, Tailwind CSS e Vite.

## Rodar

```bash
pnpm install
pnpm dev
```

`pnpm build` gera o site em `dist/`, pronto para qualquer hospedagem de arquivos estáticos.

## Estrutura

| Pasta | O que tem |
|---|---|
| `src/data/` | Todo o conteúdo: perfil, projetos, tecnologias e trajetória |
| `src/sections/` | Uma seção da página por arquivo |
| `src/components/` | Peças usadas pelas seções: botões, títulos, diagrama |
| `src/terminal/` | Terminal do rodapé: comandos, estado e interface |
| `src/ascii/` | Motor que desenha os objetos, a poeira e o efeito do mouse |
| `src/i18n/` | Textos da interface em português (`pt.ts`) e inglês (`en.ts`) |
| `src/hooks/` e `src/lib/` | Digitação, movimento reduzido, diagramas e cores do código |
| `src/assets/logo.svg` | Logo do cabeçalho e da aba do navegador |
| `src/index.css` | Cores, tamanhos de letra e breakpoints do Tailwind |

Para incluir um projeto, adicione um item em `src/data/projects.ts`. Lista, diagrama e terminal usam os mesmos dados.

### Idiomas

A página abre no idioma do navegador (português ou, para os demais, inglês), e a escolha feita no topo fica salva. Em `src/data/`, cada texto tem as versões `pt` e `en` lado a lado; o TypeScript acusa erro se faltar uma tradução.

### Como o ASCII funciona

Uma seção reserva espaço com `<AsciiSlot shape="cup" />`, e a `AsciiScene` desenha todos os objetos em uma camada atrás do conteúdo. Cada objeto é uma função de distância em `shapes.ts`. Os blocos marcados com `data-solid` são contornados pela poeira. O motor escreve direto no DOM, fora do React, porque redesenha a cena cerca de 20 vezes por segundo.

## Falta preencher

- Link do LinkedIn, em `src/data/profile.ts`

## Testes

```bash
pnpm exec playwright install chromium
pnpm lint
pnpm test
```

`pnpm test` gera o build e o abre nos dois idiomas em quatro larguras, conferindo rolagem lateral, blocos sobrepostos, projetos, terminal, digitação, efeito do mouse e movimento reduzido. As telas ficam em `tests/telas/`.
