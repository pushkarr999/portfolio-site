import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, extname } from 'node:path';
import { PUBLIC_REPOS } from '../../src/data/projects';
import { site } from '../../src/data/site';

const root = join(import.meta.dirname, '../..');
const TEXT = new Set(['.html', '.xml', '.txt', '.astro', '.ts', '.mdx', '.md', '.css', '.svg', '.json', '.js', '.mjs']);

function files(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}
const textFiles = (dir: string) => files(dir).filter((f) => TEXT.has(extname(f)));
const read = (f: string) => readFileSync(f, 'utf8');

describe('single source for numbers', () => {
  it('metric values appear only in metrics.ts', () => {
    const values = ['106+', '5.8 GB', '2.3 GB', '412/min', '14.7 MB', '3.03 s'];
    const offenders = files(join(root, 'src'))
      .filter((f) => !f.endsWith(join('src', 'data', 'metrics.ts')))
      .flatMap((f) => values.filter((v) => read(f).includes(v)).map((v) => `${f}: ${v}`));
    expect(offenders).toEqual([]);
  });
});

describe('nothing private is published', () => {
  const dist = join(root, 'dist');
  const scanned = () => [...textFiles(dist), ...textFiles(join(root, 'src')), ...textFiles(join(root, 'public'))];

  it.skipIf(!existsSync(dist))('built site and sources contain no private material or banned claims', () => {
    const banned: [string, RegExp][] = [
      ['tailnet IP', /\b100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b/],
      ['tailnet hostname', /\.ts\.net\b/],
      ['unfilled placeholder', /\[(PHONE|EMAIL|FILL)/],
      ['BMAT (not their work)', /\bBMAT\b/],
      ['fine-tuning claim', /fine-?tun/i],
      ['"granted" patent', /\bgranted\b/i],
      ['phone number', /\+91[\s-]?\d/],
    ];
    const hits = scanned().flatMap((f) => {
      const text = read(f);
      return banned.filter(([, re]) => re.test(text)).map(([name]) => `${f}: ${name}`);
    });
    expect(hits).toEqual([]);
  });

  it.skipIf(!existsSync(dist))('the only email address published is the public one', () => {
    const allowed = new Set<string>([site.email]);
    const other = scanned().flatMap((f) =>
      [...read(f).matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g)].map((m) => m[0]).filter((e) => !allowed.has(e)).map((e) => `${f}: ${e}`),
    );
    expect(other).toEqual([]);
  });

  it.skipIf(!existsSync(dist))('every github.com/pushkarr999/<repo> link is in PUBLIC_REPOS', () => {
    const bad = textFiles(dist).flatMap((f) =>
      [...read(f).matchAll(/github\.com\/pushkarr999\/([A-Za-z0-9_.-]+)/g)]
        .map((m) => m[1])
        .filter((repo) => !PUBLIC_REPOS.includes(repo))
        .map((repo) => `${f}: ${repo}`),
    );
    expect(bad).toEqual([]);
  });
});

describe('numbers come from the career notes', () => {
  const career = process.env.CAREER_DIR ?? join(homedir(), 'projects', 'career');
  it.skipIf(!existsSync(join(career, 'notes')))('every number in content and data appears in the notes or resumes', () => {
    const strip = (s: string) => s.replace(/(\d),(\d)/g, '$1$2');
    const numbers = (s: string) => [...strip(s).matchAll(/\d+(?:\.\d+)?/g)].map((m) => m[0]);
    const known = new Set(
      [...files(join(career, 'notes')), ...files(join(career, 'resume'))].filter((f) => f.endsWith('.md')).flatMap((f) => numbers(read(f))),
    );
    // resume-files.json holds generated file sizes, not career facts.
    const sources = [...files(join(root, 'src', 'content')), ...files(join(root, 'src', 'data'))].filter((f) => !f.endsWith('resume-files.json'));
    const missing = sources.flatMap((f) =>
      numbers(read(f))
        .filter((n) => !known.has(n))
        .map((n) => `${f}: ${n}`),
    );
    expect([...new Set(missing)]).toEqual([]);
  });
});

describe('pages render anywhere', () => {
  // Cloudflare's Astro adapter prerenders inside workerd, where the repo's files aren't on disk.
  it('nothing under src/ reads the filesystem', () => {
    const offenders = files(join(root, 'src')).filter((f) => /node:fs|process\.cwd\(/.test(read(f)));
    expect(offenders).toEqual([]);
  });

  it('the recorded resume sizes match the PDFs', async () => {
    const recorded = (await import('../../src/data/resume-files.json')).default as Record<string, number>;
    const dir = join(root, 'public', 'resume');
    const actual = Object.fromEntries(
      readdirSync(dir).filter((f) => f.endsWith('.pdf')).map((f) => [f, Math.round(statSync(join(dir, f)).size / 1024)]),
    );
    expect(recorded).toEqual(actual);
  });
});
