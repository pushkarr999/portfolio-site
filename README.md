# Pushkar Sutar: portfolio

The source of my portfolio site: case studies of the AI and backend systems I've built, with the numbers.

Static [Astro](https://astro.build) site with no client-side JavaScript, hosted on Cloudflare Pages.

## Run it

```sh
npm install
npm run dev          # http://localhost:4321
npm run build        # static site in dist/
npm test             # unit tests and guards (run after a build for the dist/ guards)
npm run test:e2e     # Playwright: pages, meta, accessibility, layout, links
```

Node 22.23.4 or newer (Astro 7).

## Update content

| What | Where |
|---|---|
| Any number shown on the site | `src/data/metrics.ts` (the only place numbers live; pages refer to them by key) |
| Case studies | `src/content/work/*.mdx` |
| Career, projects, recognition | `src/data/*.ts` |
| Headshot | add `src/assets/headshot.jpg` (or `.png`/`.webp`); until then a monogram shows |

After changing a case study's title or metrics, regenerate the Open Graph images with `npm run og`.

Resume PDFs in `public/resume/` are generated from my resume Markdown (kept in a separate private repo) with `npm run resumes`. Both scripts use Playwright's Chromium (`npx playwright install chromium`).

## Guards

`tests/unit/guards.test.ts` fails the build if the site contains private details (internal network addresses, placeholders), links a private repository, or contains a number that isn't in my career notes.

## Deploy

Cloudflare Workers, connected to this repository (Workers Builds). Build command `npm run build`, deploy command `npx wrangler deploy`, environment variable `NODE_VERSION=24`. `wrangler.jsonc` serves `dist/` as static assets with the site's 404 page; its `name` must match the Worker's name in the dashboard.

The site's address defaults to `https://pushkarsutar.pages.dev`; set `SITE_URL` to the real address (for example the custom domain), or link previews and canonical URLs point to the wrong place.
