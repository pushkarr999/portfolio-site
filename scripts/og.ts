/**
 * Renders Open Graph images to public/og: default.png plus one per case study.
 * Run locally (npm run og) after changing a case study's title or metrics; the PNGs are committed.
 */
import { readdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { launchBrowser } from './lib/browser';
import { ogHtml } from './lib/og-template';
import { getMetric, HERO_METRICS, type Metric } from '../src/data/metrics';
import { site } from '../src/data/site';

const root = join(import.meta.dirname, '..');
const outDir = join(root, 'public', 'og');
const workDir = join(root, 'src', 'content', 'work');
mkdirSync(outDir, { recursive: true });

type Card = { file: string; kicker: string; title: string; metrics: Metric[] };
const cards: Card[] = [
  { file: 'default.png', kicker: '~/pushkar $ whoami', title: site.name, metrics: HERO_METRICS.slice(0, 3).map(getMetric) },
];
for (const name of readdirSync(workDir).filter((f) => f.endsWith('.mdx'))) {
  const fm = parse(readFileSync(join(workDir, name), 'utf8').split(/^---$/m)[1]) as { title: string; metrics: string[] };
  cards.push({ file: `${basename(name, '.mdx')}.png`, kicker: '~/pushkar/work', title: fm.title, metrics: fm.metrics.map(getMetric) });
}

const tmp = mkdtempSync(join(tmpdir(), 'og-'));
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const card of cards) {
    const htmlPath = join(tmp, `${card.file}.html`);
    writeFileSync(htmlPath, ogHtml(card));
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
    writeFileSync(join(outDir, card.file), await page.screenshot({ type: 'png' }));
    console.log(`ok   og/${card.file}`);
  }
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
