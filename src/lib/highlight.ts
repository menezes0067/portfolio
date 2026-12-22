export type TokenKind = 'plain' | 'string' | 'keyword' | 'property';

export interface Token {
  kind: TokenKind;
  text: string;
}

const PATTERN = /("[^"]*")|\b(const)\b|\b(\w+)(?=:)/g;

/** Separa o suficiente de TypeScript para colorir o perfil.ts. */
export function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  let end = 0;
  for (const match of code.matchAll(PATTERN)) {
    if (match.index > end) tokens.push({ kind: 'plain', text: code.slice(end, match.index) });
    tokens.push({ kind: match[1] ? 'string' : match[2] ? 'keyword' : 'property', text: match[0] });
    end = match.index + match[0].length;
  }
  if (end < code.length) tokens.push({ kind: 'plain', text: code.slice(end) });
  return tokens;
}
