import type { Metric } from '../../src/data/metrics';
import { fontUrl } from './fonts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A 1200×630 Open Graph card in the site's style. */
export function ogHtml(opts: { kicker: string; title: string; metrics: Metric[] }): string {
  const sans = fontUrl('@fontsource/ibm-plex-sans', 'ibm-plex-sans-latin-600-normal.woff2');
  const mono = fontUrl('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff2');
  const tiles = opts.metrics
    .slice(0, 3)
    .map(
      (m) => `<div class="tile"><div class="key">${esc(m.key)}</div><div class="val">${
        m.before ? `<span class="before">${esc(m.before)}</span> <span class="arrow">→</span> ` : ''
      }<span class="after">${esc(m.after)}</span></div></div>`,
    )
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Sans'; font-weight: 600; src: url('${sans}') format('woff2'); }
@font-face { font-family: 'Mono'; font-weight: 500; src: url('${mono}') format('woff2'); }
html, body { margin: 0; }
.card { width: 1200px; height: 630px; box-sizing: border-box; padding: 64px 72px; background: #0b1020; color: #e6eaf2;
  display: flex; flex-direction: column; justify-content: space-between; font-family: 'Sans', sans-serif; }
.kicker { font-family: 'Mono', monospace; font-size: 28px; color: #4ade80; }
.kicker .cmd { color: #e6eaf2; }
h1 { font-size: 72px; line-height: 1.05; letter-spacing: -0.03em; margin: 20px 0 0; font-weight: 600; max-width: 1000px; }
.sub { font-family: 'Mono', monospace; font-size: 26px; color: #9aa4b8; margin-top: 18px; }
.tiles { display: flex; border: 1px solid #1f2a44; border-radius: 6px; overflow: hidden; }
.tile { flex: 1; background: #121a2e; padding: 22px 26px; border-right: 1px solid #1f2a44; }
.tile:last-child { border-right: 0; }
.key { font-family: 'Mono', monospace; font-size: 20px; color: #9aa4b8; }
.val { font-family: 'Mono', monospace; font-size: 34px; margin-top: 10px; white-space: nowrap; }
.before, .arrow { color: #9aa4b8; }
.after { color: #4ade80; }
.foot { font-family: 'Mono', monospace; font-size: 22px; color: #9aa4b8; }
</style></head><body><div class="card">
<div><div class="kicker">${esc(opts.kicker)}</div><h1>${esc(opts.title)}</h1></div>
${tiles ? `<div class="tiles">${tiles}</div>` : ''}
<div class="foot">Pushkar Sutar · AI and backend engineer</div>
</div></body></html>`;
}
