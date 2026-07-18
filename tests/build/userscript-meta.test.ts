import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, it, expect } from 'vitest';

// A: ビルド/メタデータ。実ビルドを起動し、単一 .user.js のメタブロックを parse して検証する。
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const DIST = resolve(ROOT, 'dist');

/** userscript メタブロックを key -> 値配列に parse する。 */
function parseUserScriptMeta(source: string): Record<string, string[]> {
  const start = source.indexOf('// ==UserScript==');
  const end = source.indexOf('// ==/UserScript==');
  if (start === -1 || end === -1 || end < start) {
    throw new Error('userscript メタブロック(==UserScript== ... ==/UserScript==)が見つからない');
  }
  const block = source.slice(start, end);
  const meta: Record<string, string[]> = {};
  for (const line of block.split(/\r?\n/)) {
    const m = line.match(/^\s*\/\/\s*@(\S+)(?:\s+(.*))?$/);
    if (!m) continue;
    const key = '@' + m[1];
    (meta[key] ??= []).push((m[2] ?? '').trim());
  }
  return meta;
}

let userJs: string[] = [];
let meta: Record<string, string[]> = {};

beforeAll(() => {
  // A1: pnpm build（= vite build）が成功すること。失敗すれば execSync が throw して赤になる。
  execSync('npm run build --silent', { cwd: ROOT, stdio: 'pipe' });
  if (!existsSync(DIST)) throw new Error('dist/ が生成されていない');
  userJs = readdirSync(DIST).filter((f) => f.endsWith('.user.js'));
  if (userJs.length !== 1) return; // A1 のアサーションで落とす
  meta = parseUserScriptMeta(readFileSync(resolve(DIST, userJs[0]), 'utf8'));
}, 180000);

describe('A1: 単一 .user.js を出力', () => {
  it('dist に .user.js がちょうど1つ', () => {
    expect(userJs).toHaveLength(1);
  });
});

describe('A2: メタブロックの必須キー', () => {
  it('@name / @version / @grant / @run-at(document-idle) が存在', () => {
    expect(meta['@name']?.[0]?.length).toBeGreaterThan(0);
    expect(meta['@version']?.[0]?.length).toBeGreaterThan(0);
    expect((meta['@grant'] ?? []).length).toBeGreaterThan(0);
    expect(meta['@run-at'] ?? []).toContain('document-idle');
  });

  it('@match にジャンル別/テーマ別一覧ページのパターンを含む', () => {
    expect(meta['@match'] ?? []).toContain('https://piccoma.com/web/genre/product/list/*');
    expect(meta['@match'] ?? []).toContain('https://piccoma.com/web/theme/product/list/*');
  });

  it('GreasyFork 掲載用の @namespace / @author / @license MIT が存在', () => {
    expect(meta['@namespace']?.[0]?.length).toBeGreaterThan(0);
    expect(meta['@author']?.[0]?.length).toBeGreaterThan(0);
    expect(meta['@license']).toContain('MIT');
  });
});

describe('A4: GreasyFork のコードルール(難読化/圧縮コード禁止)への配慮', () => {
  it('本文が minify されておらず、自前コードの関数名がそのまま残っている', () => {
    const source = readFileSync(resolve(DIST, userJs[0]), 'utf8');
    const body = source.slice(source.indexOf('// ==/UserScript=='));
    // minify すると関数名は短い識別子に潰れる。可読なビルドでは自前関数名がソースのまま残る。
    for (const fn of ['mountRealGridFiltering', 'ensureClassified', 'applyFilters', 'toggleStar']) {
      expect(body).toContain(fn);
    }
  });
});

describe('A3: @match は 一覧系(genre/theme)の product/list/* に限定', () => {
  it('全ての @match が一覧プレフィックス配下で、広すぎる/ビューアURLに一致しない', () => {
    const matches = meta['@match'] ?? [];
    expect(matches.length).toBeGreaterThan(0);
    const allowedPrefixes = [
      'https://piccoma.com/web/genre/product/list/',
      'https://piccoma.com/web/theme/product/list/',
    ];
    for (const pat of matches) {
      expect(allowedPrefixes.some((prefix) => pat.startsWith(prefix))).toBe(true);
    }
    // 広域・ビューア・他系一覧(ランキング等)パターンを含まない。
    const forbidden = [
      'https://piccoma.com/*',
      'https://piccoma.com/web/*',
      '*://piccoma.com/*',
      'https://piccoma.com/web/product/*',
      'https://piccoma.com/web/viewer/*',
      'https://piccoma.com/web/ranking/*',
    ];
    for (const bad of forbidden) expect(matches).not.toContain(bad);
  });
});
