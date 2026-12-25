import { CodeLang } from '../types';

export type TokenKind = 'cmt' | 'str' | 'num' | 'kw' | 'fn' | 'flag' | 'plain';

export interface Token {
  text: string;
  kind: TokenKind;
}

const PY = [
  'import', 'from', 'as', 'def', 'return', 'if', 'else', 'elif', 'for', 'in',
  'while', 'class', 'with', 'try', 'except', 'lambda', 'not', 'and', 'or',
  'pass', 'True', 'False', 'None', 'self'
];

const CPP = [
  'include', 'int', 'void', 'auto', 'return', 'if', 'else', 'for', 'while',
  'const', 'static', 'class', 'struct', 'namespace', 'using', 'true', 'false',
  'nullptr'
];

const KOTLIN = [
  'val', 'var', 'fun', 'class', 'import', 'return', 'if', 'else', 'for', 'in',
  'while', 'object', 'private', 'public', 'override', 'suspend', 'it', 'true',
  'false', 'null'
];

const SWIFT = [
  'import', 'let', 'var', 'func', 'class', 'struct', 'enum', 'return', 'if',
  'else', 'for', 'in', 'while', 'try', 'guard', 'self', 'nil', 'true', 'false',
  'init', 'throws', 'Bundle', 'main'
];

const JS = [
  'import', 'from', 'const', 'let', 'var', 'function', 'async', 'await',
  'return', 'if', 'else', 'for', 'new', 'class', 'export', 'default', 'true',
  'false', 'null'
];

const SHELL = [
  'if', 'then', 'fi', 'for', 'in', 'do', 'done', 'echo', 'export', 'cd',
  'source', 'sudo'
];

const KEYWORDS: Record<CodeLang, Set<string>> = {
  python: new Set(PY),
  cpp: new Set(CPP),
  kotlin: new Set(KOTLIN),
  swift: new Set(SWIFT),
  js: new Set(JS),
  shell: new Set(SHELL),
  text: new Set()
};

const CALLS = new Set([
  'print', 'len', 'range', 'write', 'read', 'run', 'create', 'load', 'main',
  'compile', 'quantize', 'convert', 'benchmark', 'path', 'resolve'
]);

const TOKEN_RE =
  /(#[^\n]*|\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d[\d_]*(?:\.\d+)?\b)|(--?[A-Za-z][\w-]*)|([A-Za-z_][\w]*)/g;

/** Lightweight tokenizer: enough structure to read code, no runtime cost. */
export const highlight = (code: string, lang: CodeLang): Token[] => {
  const keywords = KEYWORDS[lang] ?? KEYWORDS.text;
  const tokens: Token[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  TOKEN_RE.lastIndex = 0;
  while ((match = TOKEN_RE.exec(code)) !== null) {
    if (match.index > last) {
      tokens.push({ text: code.slice(last, match.index), kind: 'plain' });
    }
    const [raw, comment, str, num, flag, word] = match;
    let kind: TokenKind = 'plain';
    if (comment) kind = 'cmt';
    else if (str) kind = 'str';
    else if (num) kind = 'num';
    else if (flag) kind = lang === 'shell' ? 'flag' : 'kw';
    else if (word) {
      if (keywords.has(word)) kind = 'kw';
      else if (CALLS.has(word)) kind = 'fn';
    }
    tokens.push({ text: raw, kind });
    last = match.index + raw.length;
  }

  if (last < code.length) {
    tokens.push({ text: code.slice(last), kind: 'plain' });
  }
  return tokens;
};
