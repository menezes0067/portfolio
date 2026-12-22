# Portfólio de Deivid Menezes

Página única com estética de terminal e objetos 3D desenhados em ASCII. HTML, CSS e JavaScript puros, sem build e sem dependências em produção.

## Abrir

Abra o `index.html` no navegador. A fonte JetBrains Mono vem do Google Fonts; sem internet, a página usa a fonte monoespaçada do sistema.

## Editar o conteúdo

Tudo fica no `index.html`:

| O quê | Onde |
|---|---|
| Nome e frase do topo | `<section id="inicio">` |
| Projetos | `const P` |
| Stack e `perfil.ts` | `const S` e `const COD` |
| Trajetória | `const T` |
| E-mail e links | `<section id="contato">` |

## Falta preencher

- Link do LinkedIn, em `<section id="contato">`
- Currículo em PDF, no comando `curriculo`

## Testes

```bash
pnpm install
pnpm exec playwright install chromium
pnpm test
```

Os testes abrem a página em quatro larguras e conferem rolagem lateral, projetos, terminal, o efeito do mouse e o modo de movimento reduzido. As telas ficam em `tests/telas/`.
