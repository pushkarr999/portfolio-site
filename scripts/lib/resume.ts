import { marked } from 'marked';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Fills the contact placeholders in a career resume and refuses anything left unfilled. */
export function prepareResume(md: string, opts: { email: string }): string {
  const out = md
    .replace(/ · \[PHONE\]|\[PHONE\] · |\[PHONE\]/g, '')
    .replaceAll('[EMAIL]', `[${opts.email}](mailto:${opts.email})`);
  const left = out.match(/\[(PHONE|EMAIL|FILL)[^\]]*\]/);
  if (left) throw new Error(`Unfilled placeholder: ${left[0]}`);
  return out;
}

function fontUrl(pkg: string, file: string): string {
  const require = createRequire(import.meta.url);
  const dir = dirname(require.resolve(`${pkg}/package.json`));
  return pathToFileURL(join(dir, 'files', file)).href;
}

/** A print-ready A4 HTML page for one resume. */
export function resumeHtml(md: string): string {
  const body = marked.parse(md, { async: false });
  const sans = (w: number) => fontUrl('@fontsource/ibm-plex-sans', `ibm-plex-sans-latin-${w}-normal.woff2`);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Resume</title>
<style>
@font-face { font-family: 'Plex'; font-weight: 400; src: url('${sans(400)}') format('woff2'); }
@font-face { font-family: 'Plex'; font-weight: 600; src: url('${sans(600)}') format('woff2'); }
@page { size: A4; margin: 11mm 13mm; }
* { box-sizing: border-box; }
body { font-family: 'Plex', sans-serif; font-size: 9.6pt; line-height: 1.34; color: #111827; margin: 0; }
h1 { font-size: 19pt; margin: 0 0 1pt; letter-spacing: -0.01em; }
h1 + p { margin: 0 0 2pt; font-size: 10.5pt; }
h2 { font-size: 10.5pt; margin: 9pt 0 3pt; padding-bottom: 2pt; border-bottom: 1px solid #d1d5db; color: #0b1020; }
h3 { font-size: 10pt; margin: 6pt 0 1pt; }
p { margin: 2pt 0; }
ul { margin: 2pt 0; padding-left: 13pt; }
li { margin: 1.2pt 0; }
a { color: #0b4f8a; text-decoration: none; }
strong { font-weight: 600; }
em { font-style: normal; font-weight: 600; color: #374151; }
code { font-family: inherit; }
</style></head><body>${body}</body></html>`;
}
