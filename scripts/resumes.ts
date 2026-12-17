/**
 * Builds the resume PDFs in public/resume from the Markdown resumes in the career repo.
 * Run locally (npm run resumes); the PDFs are committed because the site build can't see the career repo.
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchBrowser } from './lib/browser';
import { prepareResume, resumeHtml } from './lib/resume';
import { site } from '../src/data/site';

const careerDir = process.env.CAREER_DIR ?? join(homedir(), 'projects', 'career');
const outDir = join(import.meta.dirname, '..', 'public', 'resume');
// Sizes for the resume page, which can't read files while rendering on Cloudflare.
const sizesFile = join(import.meta.dirname, '..', 'src', 'data', 'resume-files.json');
const sizes: Record<string, number> = {};

const jobs = [
  { src: 'resume-ai-engineer-1page.md', out: 'pushkar-sutar-ai-engineer.pdf', maxPages: 1 },
  { src: 'resume-ai-engineer-2page.md', out: 'pushkar-sutar-ai-engineer-detailed.pdf', maxPages: 2 },
  { src: 'resume-sde-1page.md', out: 'pushkar-sutar-software-engineer.pdf', maxPages: 1 },
  { src: 'resume-sde-2page.md', out: 'pushkar-sutar-software-engineer-detailed.pdf', maxPages: 2 },
];

const pageCount = (pdf: Buffer) => (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;

const tmp = mkdtempSync(join(tmpdir(), 'resume-'));
const browser = await launchBrowser();
let failed = false;
try {
  const page = await browser.newPage();
  for (const job of jobs) {
    const md = prepareResume(readFileSync(join(careerDir, 'resume', job.src), 'utf8'), { email: site.email });
    const htmlPath = join(tmp, `${job.out}.html`);
    writeFileSync(htmlPath, resumeHtml(md));
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
    const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
    writeFileSync(join(outDir, job.out), pdf);
    sizes[job.out] = Math.round(pdf.length / 1024);
    const pages = pageCount(pdf);
    const ok = pages <= job.maxPages;
    if (!ok) failed = true;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${job.out}: ${pages} page(s), ${(pdf.length / 1024).toFixed(0)} KB`);
  }
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
writeFileSync(sizesFile, JSON.stringify(sizes, null, 2) + '\n');
if (failed) process.exit(1);
