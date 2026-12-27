# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and ship Pushkar Sutar's static portfolio site (home, 7 case studies, about, projects, resume, 404) on Cloudflare Pages.

**Architecture:** Astro static site, zero client JS. All numbers live in one metrics registry (`src/data/metrics.ts`), which pages and MDX case studies reference by key, so a changed number is edited in one place. Resume PDFs and OG images are generated locally by Node scripts using Playwright's Chromium and committed to `public/`, because the Cloudflare build can't see `~/projects/career`. Guard tests encode the spec's anti-goals: no private material, no invented numbers, no links to private repos.

**Tech Stack:** Astro 7, `@astrojs/mdx`, `@astrojs/sitemap`, TypeScript (strict), plain CSS with custom properties, `@fontsource/ibm-plex-sans` + `@fontsource/ibm-plex-mono`, `marked` (resume Markdown), Vitest, `@playwright/test` + `@axe-core/playwright`, Cloudflare Pages.

**Spec:** `docs/superpowers/specs/2026-12-15-portfolio-design.md`

## Global Constraints

- Facts come only from `~/projects/career/notes/` and `~/projects/career/resume/`. Never invent or inflate a number. If a fact isn't there, leave it out.
- Public email: `pushkarsutar1@gmail.com`. No phone number anywhere.
- Links: GitHub `https://github.com/pushkarr999`, LinkedIn `https://in.linkedin.com/in/pushkar-sutar`, Broke Prod `https://brokeprod.pages.dev`. Location: Mumbai, India.
- Never link a private repo (Switchboard, Onshoku repos, beyond-localhost, claude-dash, career). Switchboard says "Code walkthrough on request".
- Never publish: tailnet IPs or hostnames, `*.ts.net`, server IPs, tokens, any email other than the public one, `docs/ops.md` content, BMAT (not Pushkar's work).
- Wording rules: JLPT is "co-built" (2-person team with their brother); patent is "published application", never "granted"; paper is "co-authored"; no "fine-tuned"/"trained" claims (they only ran a self-hosted model); IBEX: don't claim they trained the models.
- Career timeline: Junior Software Developer Jul 2023 → Senior Software Developer Aug 2024 → Team Lead, Frontend Aug 2025 (3 reports) → AI Division Lead Aug 2026 (2 reports). Interviews: 30+. Real numbers only (team 3, not 4; 30+, not 50+).
- Visual: dark near-black-blue background, light text, one green accent for healthy metrics, IBM Plex Mono for labels/metric keys/small UI, IBM Plex Sans for headings and body; generous spacing; body line length ≤ 70ch. WCAG AA contrast. Respect `prefers-reduced-motion`. No client JS in v1 (the optional count-up animation is left out).
- Quality: Lighthouse mobile ≥ 95 in all four categories; works without JavaScript; per-page title, description, canonical, Open Graph; sitemap, robots.txt, favicon.
- Repo is public: commits as `Pushkar Sutar <pushkarsutar1@gmail.com>`, **no `Co-Authored-By` lines, ever**.
- Site URL: `process.env.SITE_URL ?? 'https://pushkarsutar.in'` (originally `pushkarsutar.pages.dev`; the owner's domain arrived 2026-12-28).

## Review Focus

1. **Narrow phones (360 px wide) with long metric values** like `5.8 → 2.3 GB` or long stack lists: content wraps; the page never scrolls sideways. → Task 9 `no horizontal overflow at 360px` on every route.
2. **A number goes stale** (MCP customers grows daily): it must be editable in one place. A copy hard-coded in a page drifts. → Task 2 `metric values appear only in metrics.ts`.
3. **A visitor taps a GitHub link that 404s** because the repo is private. → Task 9 `every github.com/pushkarr999/<repo> link is in PUBLIC_REPOS`.
4. **The headshot isn't there yet** (owner still has to send it): no broken image, the monogram placeholder shows at the same size. → Task 6 `about page shows headshot or monogram, no broken images`.
5. **Shared link previews** (LinkedIn, WhatsApp) need an absolute `og:image` URL that exists. → Task 8 `og:image is absolute and the file exists in dist`.

---

## File Structure

```
astro.config.mjs            site URL, mdx, sitemap
package.json                scripts: dev, build, preview, test, test:e2e, check, resumes, og
tsconfig.json               extends astro/tsconfigs/strict
vitest.config.ts            tests/unit/**
playwright.config.ts        tests/e2e/**, webServer = build + preview on :4321
public/                     favicon.svg, robots.txt, resume/*.pdf, og/*.png (generated, committed)
scripts/resumes.ts          career resume .md → public/resume/*.pdf
scripts/og.ts               OG PNGs for home + each case study
scripts/lib/browser.ts      launches Playwright Chromium (shared by both scripts)
scripts/lib/resume.ts       prepareResume() (pure, unit-tested)
scripts/lib/og-template.ts  ogHtml() (pure, unit-tested)
src/styles/global.css       tokens, reset, typography, layout primitives
src/data/site.ts            identity, links, nav
src/data/metrics.ts         the metrics registry (single source for every number shown in tiles)
src/data/career.ts          timeline, internships, education, leadership
src/data/projects.ts        side projects, archive, PUBLIC_REPOS
src/data/recognition.ts     award, patent, paper, hackathons
src/content.config.ts       `work` collection schema
src/content/work/*.mdx      7 case studies
src/layouts/Base.astro      <head> meta/OG, skip link, header, footer
src/components/             Header, Footer, Prompt, MetricTile, MetricGrid, WorkCard, Timeline, ProjectCard, Headshot
src/pages/                  index, work/index, work/[slug], about, projects, resume, 404
src/assets/                 headshot.* (owner supplies; absent at first)
tests/unit/                 data, resume, og, guards
tests/e2e/                  routes.ts, pages.spec.ts, quality.spec.ts
```

---

### Task 1: Scaffold, design tokens and base layout

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `src/styles/global.css`, `src/data/site.ts`, `src/layouts/Base.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/pages/index.astro` (stub), `public/favicon.svg`, `tests/e2e/routes.ts`, `tests/e2e/pages.spec.ts`

**Interfaces:**
- Produces:
  - `site` from `src/data/site.ts`: `{ name: 'Pushkar Sutar'; role: string; tagline: string; location: 'Mumbai, India'; email: 'pushkarsutar1@gmail.com'; github: string; linkedin: string; nav: { href: string; label: string }[] }`. `role` = `'AI Division Lead · MCP · Node.js · Performance'`, `tagline` = `'I build AI and backend systems that real customers use.'`. Nav: Work `/work/`, Projects `/projects/`, About `/about/`, Resume `/resume/`.
  - `Base.astro` props: `{ title: string; description: string; ogImage?: string /* path under /og/, default '/og/default.png' */ }`. Renders `<title>` as `` `${title} · Pushkar Sutar` `` except home (just the name + role), skip link to `#main`, Header, `<main id="main">`, Footer.
  - `ROUTES: string[]` in `tests/e2e/routes.ts` (starts as `['/']`; each later task appends its routes).
  - CSS tokens in `global.css`: `--bg #0b1020`, `--surface #121a2e`, `--border #1f2a44`, `--text #e6eaf2`, `--muted #9aa4b8`, `--accent #4ade80`, `--link #7dd3fc`, `--font-sans`, `--font-mono`, spacing scale `--s-1..--s-8`, `--measure 70ch`. `color-scheme: dark`.

- [ ] **Step 1:** `npm create astro@latest` equivalent by hand (minimal template, no git init), add deps: `astro @astrojs/mdx @astrojs/sitemap @fontsource/ibm-plex-sans @fontsource/ibm-plex-mono`; dev: `typescript @astrojs/check vitest @playwright/test @axe-core/playwright playwright marked tsx`. Scripts: `dev`, `build` (`astro build`), `preview`, `check` (`astro check`), `test` (`vitest run`), `test:e2e` (`playwright test`), `resumes` (`tsx scripts/resumes.ts`), `og` (`tsx scripts/og.ts`). `"engines": {"node": ">=22"}`. Set `git config user.email pushkarsutar1@gmail.com` is already done locally.
- [ ] **Step 2:** `astro.config.mjs`: `site` from Global Constraints, `integrations: [mdx(), sitemap()]`, `build.format: 'directory'`. Playwright config: `webServer: { command: 'npm run build && npm run preview -- --port 4321', port: 4321, reuseExistingServer: true }`, one project "mobile" (`devices['Pixel 7']`) and one "desktop". If `npx playwright install chromium` is needed, run it.
- [ ] **Step 3: Write the failing e2e test** in `pages.spec.ts`:

```ts
for (const route of ROUTES) {
  test(`${route} renders with one h1 and a title`, async ({ page }) => {
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/Pushkar Sutar/);
    await expect(page.locator('a[href="#main"]')).toHaveCount(1);
  });
}
```

- [ ] **Step 4:** Run `npx playwright test` → FAIL (no site yet).
- [ ] **Step 5:** Implement `global.css` (tokens above, fonts imported from `@fontsource/ibm-plex-sans/{400,600}.css` and `@fontsource/ibm-plex-mono/{400,500}.css`, `font-display: swap`), `Base.astro`, `Header.astro` (name as home link + nav; on narrow screens nav wraps under the name, no hamburger, no JS), `Footer.astro` (email, GitHub, LinkedIn, "Built with Astro", year), `favicon.svg` (`ps` in mono on `--bg`, accent caret), stub `index.astro` with an `h1` of the name.
- [ ] **Step 6:** Run `npx playwright test` → PASS. Run `npm run check` → 0 errors.
- [ ] **Step 7: Commit** `chore: scaffold Astro site with base layout and design tokens`

---

### Task 2: Data layer and the metrics registry

**Files:**
- Create: `src/data/metrics.ts`, `src/data/career.ts`, `src/data/projects.ts`, `src/data/recognition.ts`, `src/content.config.ts`, `tests/unit/data.test.ts`, `tests/unit/guards.test.ts` (first guard only)

**Interfaces:**
- Produces:
  - `type Metric = { key: string; label: string; before?: string; after: string; trend?: 'up' | 'down'; context: string }` — `key` is the mono name shown on the tile, `label` the plain-English line under it.
  - `metrics: Record<string, Metric>` and `getMetric(key: string): Metric` (throws `Unknown metric: <key>` for a missing key).
  - `HERO_METRICS: string[]` = `['mcp.customers', 'dcl.ram', 'dcl.cpu', 'rules.errors']`.
  - `career.ts`: `roles: { title: string; start: string; end: string | null; reports?: number; summary: string }[]` (newest first), `earlier: { org: string; title: string; period: string; summary: string }[]` (JPMorgan SDE Intern Jan–Jun 2023; BARC Research Intern Jan–Jun 2022), `education` (B.Tech, Sardar Patel Institute of Technology, Mumbai, 2019–2023, CGPA 9.61 / 10), `leadership: string[]`.
  - `projects.ts`: `type Project = { name: string; blurb: string; stack: string[]; href?: string; status: 'live' | 'private' | 'local' | 'public' }`, `sideProjects: Project[]`, `archive: Project[]`, `PUBLIC_REPOS: string[]` (repo names verified public via `https://api.github.com/users/pushkarr999/repos?per_page=100`).
  - `recognition.ts`: `recognition: { title: string; detail: string; href?: string }[]`.
  - `work` collection (glob `src/content/work/*.mdx`), schema: `{ title: string; summary: string /* ≤ 160 chars */; order: number; featured: boolean; period: string; role: string; stack: string[]; metrics: string[] /* keys, refined against metrics registry */; links: {label: string; href: string}[] (default []); note?: string }`.

Registry entries (values verbatim from the notes):

| key | before | after | trend | context |
|---|---|---|---|---|
| mcp.customers | | 106+ | up | customer companies using the MCP server (Dec 2026) |
| mcp.tools | | 28 | | read-only tools |
| rules.backlog | 410K | cleared in minutes | down | queued rule-engine messages |
| rules.errors | 412/min | 0 | down | expression errors |
| rules.script_time | | −42% | down | average script run time |
| rules.heaviest | | 4–7× | up | faster heaviest rules |
| dcl.ram | 5.8 GB | 2.3 GB | down | device communication layer memory |
| dcl.cpu | 41% | 6% | down | main-process CPU |
| dcl.reads | | −66% | down | MongoDB reads |
| dcl.rechecks | 583 | 4 | down | commands rechecked every 5 s |
| fe.data | 14.7 MB | 4.4 MB | down | data downloaded, 12-step journey |
| fe.first_paint | 3.03 s | 1.48 s | down | first paint |
| fe.map_calls | 18 | 3 | down | map-view calls |
| jlpt.terms | | 4 | | exam terms, Pune + Mumbai |
| jlpt.first_term | | 5,500 | | registrations in the first term (8,000+ users) |
| sb.tests | | ~275 | | test cases |
| ai.chart_types | | 7 | | chart recipes in the service-team Claude skill |
| career.promotions | | 3 | up | promotions in ~3 years |

- [ ] **Step 1: Write the failing tests** in `data.test.ts`: `getMetric('dcl.ram')` returns `{ before: '5.8 GB', after: '2.3 GB' }`; `getMetric('nope')` throws `Unknown metric: nope`; every `HERO_METRICS` key exists; every `metric.key` equals its record key; `roles[0].title === 'AI Division Lead'` and `roles.map(r => r.start)` equals `['Aug 2026','Aug 2025','Aug 2024','Jul 2023']`; no project has `href` containing a repo name missing from `PUBLIC_REPOS`.
- [ ] **Step 2: Write the failing guard** in `guards.test.ts`: `metric values appear only in metrics.ts` — read every file under `src/` except `src/data/metrics.ts`; for each of `'106+'`, `'5.8 GB'`, `'2.3 GB'`, `'412/min'`, `'14.7 MB'`, `'3.03 s'` assert no file contains it. (MDX prose may say "over a hundred companies"; exact values come through `<Metric>`/tiles.)
- [ ] **Step 3:** `npx vitest run` → FAIL.
- [ ] **Step 4:** Implement the five data files and `content.config.ts` (zod `metrics` array refined with `k in metrics`). Side projects: Switchboard (private, first), Broke Prod (live, `https://brokeprod.pages.dev`), Beyond Localhost (private, no link: "Not public yet"), Tuya-to-MQTT bridge (no link unless the API listing shows a public repo). Archive: up to 6 older public repos from the API listing (e.g. Contact-Manager, ShotSpot, Speech-Emotion-Recognition, SudokuSolver, LeakDetect, MIDIInput); exclude valentine, Birthday and anything empty. Recognition: Technical Excellence Award (UtopiaTech); Indian Patent Application No. 202421008736 "Wearable Musical Gloves for Neurorehabilitation" (published); co-author, "Development of Data Analysis Software to Identify Leakage from Radiotracer Data", IJARSCT Vol. 2 Issue 8, May 2022; Global rank 14 of 5,000+ MSCI Developer Challenge; Winner, ATM Hackathon and Odoo Developer Challenge; Runner-up, Dolat Hackathon.
- [ ] **Step 5:** `npx vitest run` → PASS.
- [ ] **Step 6: Commit** `feat: content data and metrics registry`

---

### Task 3: Metric tiles and shared components

**Files:**
- Create: `src/components/Prompt.astro`, `MetricTile.astro`, `MetricGrid.astro`, `WorkCard.astro`, `Timeline.astro`, `ProjectCard.astro` (tested through Task 4's home page)

**Interfaces:**
- Consumes: `Metric`, `getMetric`, `roles`, `Project` (Task 2).
- Produces:
  - `<Prompt cmd="whoami" />` → `<p class="prompt"><span aria-hidden="true">~/pushkar $ </span><span>whoami</span></p>`.
  - `<MetricTile k="dcl.ram" />` → `<div class="tile">` with `<dt>` mono key, `<dd>` value: `before → after` (arrow `→` wrapped in `<span aria-label="to">`), trend glyph `▲`/`▼` `aria-hidden`, green when the change is an improvement (every registry entry is), and a muted context line. Values wrap; tile min-width 0.
  - `<MetricGrid keys={string[]} />` → `<dl class="metric-grid">` auto-fit grid, `minmax(min(100%, 15rem), 1fr)`.
  - `<WorkCard entry={CollectionEntry<'work'>} />` → card linking to `/work/<id>/`, title, summary, first two metric tiles.
  - `<Timeline items={roles} />` → `<ol>` with dates in mono, current role marked "now".
  - `<ProjectCard project={Project} />` → name, blurb, stack chips, link if `href`, otherwise status text ("Code walkthrough on request" for Switchboard via `note`, "Not public yet" for private).

- [ ] **Step 1:** Implement the components (they get their tests through the home page in Task 4; a component-only test harness isn't worth it here).
- [ ] **Step 2:** `npm run check` → 0 errors.
- [ ] **Step 3: Commit** `feat: metric tiles and shared components`

---

### Task 4: Home page

**Files:**
- Modify: `src/pages/index.astro`, `tests/e2e/routes.ts`
- Create: `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `site`, `HERO_METRICS`, `roles`, `sideProjects`, `recognition`, `getCollection('work')`, components from Task 3.

Sections in order: hero (`Prompt whoami`, `h1` name, role, tagline, `MetricGrid HERO_METRICS`, actions: "Resume (PDF)" → `/resume/pushkar-sutar-ai-engineer.pdf`, "Email" → `mailto:pushkarsutar1@gmail.com`, GitHub, LinkedIn); "Selected work" (featured entries sorted by `order`, `WorkCard`, link "All case studies" → `/work/`); "Career" (`Timeline` + one line: 3 promotions in about 3 years, link to `/about/`); "Also building" (first 3 `sideProjects`); "Recognition"; "Onshoku AI" strip (one paragraph: co-founded with their brother; builds websites, web apps and AI automations; JLPT case study link; no external link until the owner gives the URL); "Contact" (email, LinkedIn, GitHub).

- [ ] **Step 1: Write the failing test** `home.spec.ts`: h1 is `Pushkar Sutar`; `.metric-grid .tile` count is 4 in the hero; first tile text contains `mcp.customers` and `106+`; `a[href="mailto:pushkarsutar1@gmail.com"]` exists; resume link href ends `.pdf`; every featured card link matches `/^\/work\/[a-z0-9-]+\/$/`; page contains no `[PHONE]`.
- [ ] **Step 2:** Run `npx playwright test home` → FAIL.
- [ ] **Step 3:** Implement `index.astro` (needs at least one `work` entry: create Task 5's `eazyiot-mcp-server.mdx` frontmatter-only stub if Task 5 isn't done).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `feat: home page`

---

### Task 5: Case studies

**Files:**
- Create: `src/content/work/{eazyiot-mcp-server,switchboard,backend-performance,ai-dashboards,frontend-performance,jlpt-registration,ibex-atm-monitoring}.mdx`, `src/components/Metric.astro` (inline value for prose), `src/pages/work/index.astro`, `src/pages/work/[slug].astro`, `tests/e2e/work.spec.ts`
- Modify: `tests/e2e/routes.ts`

**Interfaces:**
- Consumes: `work` collection, `MetricGrid`, `getMetric`.
- Produces: routes `/work/` and `/work/<id>/` for the 7 ids above. `<Metric k="mcp.customers" />` renders the `after` value (or `before → after`) inline.

Page layout: kicker (period · role), h1 title, summary, results `MetricGrid` (frontmatter `metrics`), then MDX body with `h2`s **Problem**, **What I built**, **How it works**, **Results**, **Stack**, **My role** (IBEX: only Problem/What it does/My role, ≤ 120 words), `links`, `note`, and "Next case study" link (by `order`). `/work/` lists all entries with `WorkCard`.

Content per entry (all from the named note; `order`/`featured`):
1. `eazyiot-mcp-server` (1, featured) — `eazyiot-mcp-server.md`. mcp.eazyiot.com in text only (no link needed). Metrics: mcp.customers, mcp.tools.
2. `switchboard` (2, featured) — `switchboard.md`. No repo link; `note: 'Private repo. Code walkthrough on request.'` Only claim features stated in the note; before writing "fresh Face ID for sensitive actions", grep `~/switchboard` for it and drop the claim if absent. Metrics: sb.tests.
3. `backend-performance` (3, featured) — `eazyiot-backend-perf.md`. Metrics: rules.backlog, rules.errors, rules.heaviest, dcl.ram, dcl.cpu, dcl.reads, dcl.rechecks.
4. `ai-dashboards` (4, featured) — `eazyiot-frontend-work.md` + `private-repos.md` (claude-dash: Gemini proof of concept; they ran a self-hosted model; no training claims; the pilot led to the AI division). Metrics: ai.chart_types.
5. `frontend-performance` (5, featured) — `eazyiot-frontend-work.md` + `eazyiot-sde-2023-24.md` (Magic Mode). Metrics: fe.data, fe.first_paint, fe.map_calls.
6. `jlpt-registration` (6, featured) — `jaltap-freelance.md` + `private-repos.md`. Say "co-built with my brother"; list only their own contributions; exam-day outage story (fixed by 10:05 IST, 6,516 registrations covered). Metrics: jlpt.terms, jlpt.first_term.
7. `ibex-atm-monitoring` (7, not featured) — one paragraph from `eazyiot-mcp-server.md`: AI models running on EazyIoT detect overcrowding, overstaying and covered faces at ATM kiosks; describe the platform side only. Metrics: [].

- [ ] **Step 1: Write the failing test** `work.spec.ts`: for each id, page has h1, at least one `.tile` unless id is `ibex-atm-monitoring`, and h2s include `Problem`, `My role`; `/work/switchboard/` contains `walkthrough on request` and no `a[href*="github.com/pushkarr999/switchboard"]`; `/work/jlpt-registration/` contains `co-built`; `/work/` has 7 card links.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement pages and write the seven MDX files. Write in plain first person, short sentences, numbers through `<Metric>`.
- [ ] **Step 4:** Run e2e + `npx vitest run` (the Task 2 guard must still pass) → PASS.
- [ ] **Step 5: Commit** `feat: case studies`

---

### Task 6: About and Projects pages, headshot

**Files:**
- Create: `src/components/Headshot.astro`, `src/pages/about.astro`, `src/pages/projects.astro`, `tests/e2e/about-projects.spec.ts`
- Modify: `tests/e2e/routes.ts`

**Interfaces:**
- Consumes: `roles`, `earlier`, `education`, `leadership`, `sideProjects`, `archive`, `ProjectCard`, `Timeline`.
- Produces: `<Headshot size={number} />`: `import.meta.glob('../assets/headshot.{jpg,jpeg,png,webp}', { eager: true })`; if found, `<Picture formats={['avif','webp']} widths={[size, size*2]} alt="Pushkar Sutar" />`; else a `role="img" aria-label="Pushkar Sutar"` square with `PS` in mono, same size.

About: Headshot, short intro (Mumbai, ~3.5 years, AI Engineer focus), Timeline with each role's summary, earlier roles, education, leadership (team of 3 then 2, 30+ interviews, architecture documents and developer guides, 14 patent candidates scouted / 3 filings planned), recognition. Projects: `sideProjects` then "Archive" (`archive`).

- [ ] **Step 1: Write the failing test**: `/about/` contains `AI Division Lead`, `Aug 2024`, `9.61`, `30+`; `about page shows headshot or monogram, no broken images` — either `img[alt="Pushkar Sutar"]` or `[role=img][aria-label="Pushkar Sutar"]` is visible, and for every `img` on the page `naturalWidth > 0`; `/projects/` has `a[href="https://brokeprod.pages.dev"]` and contains `Not public yet`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `feat: about and projects pages`

---

### Task 7: Resume PDFs and page

**Files:**
- Create: `scripts/lib/browser.ts`, `scripts/lib/resume.ts`, `scripts/resumes.ts`, `src/pages/resume.astro`, `tests/unit/resume.test.ts`, `public/resume/*.pdf` (generated)
- Modify: `tests/e2e/routes.ts`

**Interfaces:**
- Produces:
  - `launchBrowser(): Promise<Browser>` (Playwright chromium, headless).
  - `prepareResume(md: string, opts: { email: string }): string` — removes `[PHONE]` together with one adjacent ` · ` separator, replaces `[EMAIL]` with `[<email>](mailto:<email>)`, then throws `Unfilled placeholder: <match>` if `/\[(PHONE|EMAIL|FILL)[^\]]*\]/` still matches.
  - `resumeHtml(md: string): string` — `marked` output inside a print stylesheet (A4, IBM Plex Sans from `node_modules/@fontsource` via `file://`, 10.5pt, 14 mm margins).
  - Outputs: `public/resume/pushkar-sutar-ai-engineer.pdf` (from `resume-ai-engineer-1page.md`), `pushkar-sutar-ai-engineer-detailed.pdf` (`-2page`), `pushkar-sutar-software-engineer.pdf` (`resume-sde-1page.md`), `pushkar-sutar-software-engineer-detailed.pdf` (`resume-sde-2page.md`). Source dir: `process.env.CAREER_DIR ?? ~/projects/career` + `/resume`.

- [ ] **Step 1: Write the failing tests**: `prepareResume('Mumbai · [PHONE] · [EMAIL] · x', {email:'a@b.c'})` → `'Mumbai · [a@b.c](mailto:a@b.c) · x'`; `prepareResume('[FILL: city]', …)` throws `Unfilled placeholder: [FILL: city]`; `resumeHtml('# A')` contains `<h1>A</h1>` and `@page`.
- [ ] **Step 2:** `npx vitest run resume` → FAIL.
- [ ] **Step 3:** Implement the libs and `scripts/resumes.ts` (`page.pdf({ format: 'A4', printBackground: true })`). The 1-page files must come out as 1 page: log page count (`pdf` bytes `/Type /Page[^s]` count) and fail the script if a "1page" source yields more than 1.
- [ ] **Step 4:** `npx vitest run` → PASS. `npm run resumes` → 4 PDFs written, 1-page ones report 1 page. Open one PDF as an image check (render page 1 to PNG with Playwright or read the PDF) to confirm layout.
- [ ] **Step 5:** `resume.astro`: two groups (AI Engineer — default, Software Engineer), each with "1 page" and "Detailed (2 pages)" links plus file size; a line saying the AI Engineer version is the default. e2e: each PDF link returns 200 with `content-type` `application/pdf`. Add `/resume/` to ROUTES; run → PASS.
- [ ] **Step 6: Commit** `feat: resume PDFs and resume page`

---

### Task 8: SEO, Open Graph images, 404

**Files:**
- Create: `scripts/lib/og-template.ts`, `scripts/og.ts`, `public/og/*.png` (generated), `public/robots.txt`, `src/pages/404.astro`, `tests/unit/og.test.ts`, `tests/e2e/meta.spec.ts`
- Modify: `src/layouts/Base.astro`, `src/pages/work/[slug].astro` (pass `ogImage: /og/<id>.png`)

**Interfaces:**
- Produces: `ogHtml(opts: { kicker: string; title: string; metrics: Metric[] /* ≤ 3 */ }): string` — 1200×630 page in the site's style. `scripts/og.ts` writes `public/og/default.png` (kicker `~/pushkar $ whoami`, title name + role, HERO_METRICS first 3) and `public/og/<id>.png` per case study (frontmatter: take the leading `---` block of each MDX file and parse it with the `yaml` dev dependency).
- Base.astro head: `<meta name="description">`, `<link rel="canonical" href={new URL(Astro.url.pathname, Astro.site)}>`, `og:title`, `og:description`, `og:type`, `og:url`, `og:image` = absolute URL, `twitter:card=summary_large_image`, `theme-color #0b1020`, sitemap link.
- `robots.txt`: allow all, `Sitemap: <site>/sitemap-index.xml`.

- [ ] **Step 1: Write the failing tests**: unit — `ogHtml({kicker:'k', title:'T', metrics:[getMetric('dcl.ram')]})` contains `T`, `dcl.ram`, `5.8 GB`, `width: 1200px`. e2e — for every route: description length 50–160, canonical absolute, `og:image is absolute and the file exists in dist` (`/^https:\/\//` and `request.get(new URL(og).pathname)` is 200 `image/png`); `/this-does-not-exist/` shows the 404 page h1 (`404`) and links home.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement; `404.astro` uses `<Prompt cmd="cd /this-page" />` then "No such file or directory", links to home and `/work/`. Run `npm run og`.
- [ ] **Step 4:** Run unit + e2e → PASS. Check `dist/sitemap-index.xml` exists and lists `/work/switchboard/`; the 404 page isn't in it.
- [ ] **Step 5: Commit** `feat: meta tags, OG images, robots and 404`

---

### Task 9: Quality gates

**Files:**
- Create: `tests/e2e/quality.spec.ts`
- Modify: `tests/unit/guards.test.ts`

**Interfaces:**
- Consumes: `ROUTES`, `PUBLIC_REPOS`.

- [ ] **Step 1: Write the failing/new tests.**
  - e2e, every route: `no horizontal overflow at 360px` (viewport 360×740: `document.documentElement.scrollWidth <= 360`); axe scan (`wcag2a, wcag2aa, wcag21aa`) has 0 violations; with `javaScriptEnabled: false` the h1 and nav still render; every internal `a[href^="/"]` on the page returns 200 (crawl, de-duplicated); every external link has `rel` including `noopener` if `target=_blank`.
  - unit guards (run after `npm run build`; skip with a message if `dist/` is missing), over all text files in `dist/`, `src/`, `public/robots.txt`:
    - no match for `/\b100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b/`, `/\.ts\.net\b/`, `/\[(PHONE|EMAIL|FILL)/`, `/\bBMAT\b/`, `/fine-?tun/i`, `/\bgranted\b/i`, `/\+91[\s-]?\d/`; and no email address other than `site.email`;
    - `every github.com/pushkarr999/<repo> link is in PUBLIC_REPOS`;
    - `numbers come from the career notes`: when `CAREER_DIR` (default `~/projects/career`) exists, every number token `/\d[\d,.]*/` (commas stripped) in `src/content/**` and `src/data/**` appears in the concatenated text of `notes/*.md` + `resume/*.md` (commas stripped); skip otherwise. Allowlist only what can't be in the notes: `1200`, `630` (OG size) if they occur.
- [ ] **Step 2:** Run `npm run build && npx vitest run && npx playwright test` → fix every failure in the code, not the tests (unless a test is wrong, in which case say why in the commit).
- [ ] **Step 3: Lighthouse.** `npx lighthouse http://localhost:4321/<route> --preset=perf --form-factor=mobile` is not enough; run the default (all categories, mobile) with `CHROME_PATH` set to Playwright's Chromium, for `/`, `/work/eazyiot-mcp-server/`, `/about/`. Expected: performance, accessibility, best-practices, SEO each ≥ 95. Fix and rerun until they are.
- [ ] **Step 4: Commit** `test: privacy, link, accessibility and layout guards`

---

### Task 10: Ship

**Files:**
- Create: `README.md` (what it is, stack, how to update a number, regenerate PDFs/OG, deploy), `.nvmrc` (`22`)
- Modify: `CLAUDE.md` (status)

- [ ] **Step 1:** README; `npm run build && npx vitest run && npx playwright test` all green.
- [ ] **Step 2:** Read `git log -p` once for anything private (Global Constraints list). Commit `docs: README`.
- [ ] **Step 3:** Ask the owner before creating anything outside this laptop: create public GitHub repo `pushkarr999/portfolio` (owner does it on github.com/new, or Claude uses the stored GitHub credential via the REST API if the owner says so) and push `main`.
- [ ] **Step 4:** Owner connects the repo in Cloudflare Pages (dashboard → Workers & Pages → Create → Pages → Connect to Git): project name `pushkarsutar`, framework Astro, build `npm run build`, output `dist`, env `NODE_VERSION=22`. Each push then gets a preview URL the owner can open on their phone.
- [ ] **Step 5:** Open the production URL with Playwright on a mobile viewport, screenshot `/` and one case study, check against the spec's hero sketch. Update `CLAUDE.md` status and project memory.

---

## Deliberately left out (v1)

Count-up animation (spec says optional; no JS keeps the Lighthouse and no-JS goals trivially safe), blog, contact form, analytics, light theme, custom domain (owner shares it later: then update `SITE_URL` and add it in Cloudflare).
