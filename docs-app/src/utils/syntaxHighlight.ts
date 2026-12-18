export type CodeLanguage = 'tsx' | 'html' | 'css' | 'bash' | 'ts' | 'vue' | 'angular';

export interface HighlightToken {
  type: 'plain' | 'comment' | 'string' | 'keyword' | 'tag' | 'attr' | 'number' | 'punct';
  value: string;
}

const JS_KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'default',
  'const',
  'let',
  'var',
  'function',
  'return',
  'if',
  'else',
  'true',
  'false',
  'null',
  'undefined',
  'new',
  'async',
  'await',
  'type',
  'interface',
  'try',
  'catch',
  'for',
  'of',
  'in',
  'as',
]);

const BASH_KEYWORDS = new Set(['npm', 'pnpm', 'yarn', 'npx', 'install', 'add', 'run', 'build', 'dev']);

const TOKEN_PATTERN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][A-Za-z0-9-]*|\b\d+(?:\.\d+)?(?:px|rem|em|ms|s|%)?\b|\b[A-Za-z_][A-Za-z0-9_-]*\b(?=\s*=)|--[A-Za-z0-9-]+|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

export function tokenizeCode(code: string, lang: CodeLanguage): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  let lastIndex = 0;

  for (const match of code.matchAll(TOKEN_PATTERN)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({ type: 'plain', value: code.slice(lastIndex, idx) });
    }

    const raw = match[0];
    let type: HighlightToken['type'] = 'plain';

    if (raw.startsWith('//') || raw.startsWith('/*') || raw.startsWith('<!--') || (lang === 'bash' && raw.startsWith('#'))) {
      type = 'comment';
    } else if (raw.startsWith('"') || raw.startsWith("'") || raw.startsWith('`')) {
      type = 'string';
    } else if (raw.startsWith('<')) {
      type = 'tag';
    } else if (raw.startsWith('--')) {
      type = 'attr';
    } else if (/^\d/.test(raw)) {
      type = 'number';
    } else if (lang === 'bash' && BASH_KEYWORDS.has(raw)) {
      type = 'keyword';
    } else if (JS_KEYWORDS.has(raw)) {
      type = 'keyword';
    } else if (
      idx + raw.length < code.length &&
      /^\s*=/.test(code.slice(idx + raw.length, idx + raw.length + 4)) &&
      (lang === 'tsx' || lang === 'html' || lang === 'vue' || lang === 'angular')
    ) {
      type = 'attr';
    }

    tokens.push({ type, value: raw });
    lastIndex = idx + raw.length;
  }

  if (lastIndex < code.length) {
    tokens.push({ type: 'plain', value: code.slice(lastIndex) });
  }

  return tokens;
}
