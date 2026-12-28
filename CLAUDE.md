# Portfolio website

Pushkar Sutar's personal portfolio site. The design is in `docs/superpowers/specs/2026-12-15-portfolio-design.md`. Read it first.

## Context
- The owner talks to Claude from their iPhone through **Switchboard** (their self-hosted Claude Code remote). localhost links don't work for them, and Switchboard's Preview tab currently can't show servers on this laptop (see design §10).
- Career facts live in **`~/projects/career/notes/`** (start with `MEMORY.md`), and the resumes in `~/projects/career/resume/`. Use only facts from there. Never invent or inflate numbers.
- The design was worked out in the **career** project chat on 2026-12-15.

## Status
v1 built on 2026-12-16 (plan: `docs/superpowers/plans/2026-12-15-portfolio-site.md`): all pages, 7 case studies (Hanaso, Fretwise, SiteBridge and Gitsong added 2026-12-28, now 11), resume PDFs, OG images, guards; 16 unit + 126 e2e tests green, Lighthouse mobile 100s. Code is public at https://github.com/pushkarr999/portfolio-site (pushed 2026-12-17; the old `pushkarr999/portfolio` repo is unrelated). Deployed as a Cloudflare **Worker** (Workers Builds, not Pages) using `wrangler.jsonc` (static assets from `dist/`). Nothing in `src/` may read the filesystem (a guard enforces it): Cloudflare may add its Astro adapter, which prerenders without the repo's files. Domain: **pushkarsutar.in** (registered at Hostinger, expires 2027-02-03, no email on it); it's the `site` default in `astro.config.mjs`. Live at https://pushkarsutar.in since 2026-12-28: DNS on Cloudflare (zone added by the owner, Hostinger nameservers switched), apex + www attached as Worker custom domains and declared in `wrangler.jsonc`. Headshot pending: drop it in `src/assets/headshot.jpg`.

Rules: the repo is public, so never commit IPs, tailnet names or other private material. The guards in `tests/unit/guards.test.ts` enforce this and check that every number appears in the career notes. Commit as `Pushkar Sutar <pushkarsutar1@gmail.com>`, with no Co-Authored-By lines.
