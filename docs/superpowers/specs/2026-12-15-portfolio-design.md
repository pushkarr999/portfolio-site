# Portfolio website: design

Date: 2026-12-15 · Status: **open questions answered (section 11); next step is the implementation plan** · Owner: Pushkar Sutar

## 1. Intent

Pushkar is switching jobs, toward **AI Engineer** roles first and **Software Developer / full-stack** roles second (India market, ~3.5 years of experience). They want a personal portfolio website that is **comprehensive and impressive**. Today their work is spread across a resume, GitHub (mostly private repos) and LinkedIn, and none of them show the depth of what they've shipped.

The site should leave a hiring manager thinking: *"this person has shipped real AI and backend systems in production, and can show the numbers."*

## 2. Audience

- **Primary:** hiring managers, recruiters and interviewers at companies hiring AI / full-stack engineers. They arrive from a link on the resume, LinkedIn or GitHub, skim for about a minute on desktop or phone, and then either download the resume, get in touch, or open a case study for depth.
- **Secondary:** potential clients of **Onshoku AI**, the company Pushkar co-founded with their brother Pratik. They should be able to find it, but the site isn't a sales page for it.

(The owner hadn't thought about the audience. This was Claude's proposal and the owner didn't correct it.)

## 3. Goals

1. In the first screen: who Pushkar is, the headline claim, the proof (numbers) and a clear next step (resume, contact).
2. **Case studies** with depth for the strongest work, so an interviewer can prepare questions from them.
3. Show their **career growth**: three promotions in about three years.
4. **Free to host**, fast, and good on a phone (the owner reviews everything on their phone).
5. Easy to update. Numbers change (for example, MCP customers grow daily), so content lives in data files, not scattered through the markup.

## 4. Non-goals (v1)

- **No AI features** (no chat, no MCP endpoint), at least for now (owner's decision).
- No blog or CMS. Writing may come later; the structure shouldn't rule it out.
- No contact form backend. Use links (email, LinkedIn).
- No accounts, comments or tracking cookies.

## 5. Anti-goals (failure even if it works)

- Anything **false or inflated**. Every claim must come from the owner's career notes (section 9). Real numbers only; interviewers probe them.
- Looking like a generic template ("Hi, I'm X, a passionate developer").
- Slow, heavy, or broken on a phone.
- Leaking private material: server IPs, tailnet names, `docs/ops.md` contents from Switchboard, tokens, private repo links that return 404 to visitors.

## 6. Decisions the owner made

- **Show exact UtopiaTech numbers publicly** (e.g. 410K backlog, RAM 5.8 → 2.3 GB, 106+ companies). The owner was told the employer can see them and chose to show them.
- **Onshoku AI and IBEX may appear on the site** (they stay off the resume).
- **Free, simple, no AI.**
- **Visual style: B "Engineer's dashboard"** (dark, monospace accents, results shown like live system metrics), **with A's calmer spacing**. The owner accepted Claude's pick.
- **Domain:** the owner has one and will share it later. Until then, use a free `*.pages.dev` address.

## 7. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **Picked** | **Astro static site on Cloudflare Pages** | Zero JS by default (fast), content collections for case studies, MDX for long-form. Free hosting, with preview URLs on each push. It's the same stack as Broke Prod and Beyond Localhost, so the owner already knows it. |
| | Next.js static export (like the Onshoku site) | Works, but ships React to every page. Heavier for a mostly static site. |
| | Hand-written HTML/CSS | Lightest possible, but repetitive and hard to keep 10+ case studies consistent. |

The owner handed the "how" to Claude, so this was Claude's pick.

## 8. The site

### Visual direction ("B with A's spacing")
- Dark background (near-black blue), light text, one green accent for "healthy metric" states. Monospace for labels, metric names and small UI. A clean sans-serif for headings and body. Generous spacing and comfortable line length.
- **Signature element:** results shown as metric tiles (`mcp.customers 106+ ▲`, `dcl.ram 5.8→2.3 GB`, `rules.errors/min 412→0`) with before → after values. Optional subtle count-up animation that respects reduced motion.
- A small terminal-style touch in the hero (`~/pushkar $ whoami`), used sparingly.
- Must pass WCAG AA contrast. Respect `prefers-reduced-motion`.

Hero sketch:
```
~/pushkar $ whoami
Pushkar Sutar
AI Division Lead · MCP · Node.js · Performance
I build AI and backend systems that real customers use.
┌ mcp.customers 106+ ▲ ┐ ┌ dcl.ram 5.8→2.3 GB ┐
└ dcl.cpu   41%→6%     ┘ └ rules.errors 412→0 ┘
[resume.pdf]  [email]  github · linkedin
```

### Pages
1. **Home:** hero; featured work (4–6 cards linking to case studies); career timeline; "also building" (side projects); recognition; Onshoku AI strip; contact.
2. **Work / case studies** (one page each: problem → what I built → how it works → results with numbers → stack → my role):
   - **EazyIoT MCP server** (lead): 28 read-only tools, 106+ customer companies, Claude and ChatGPT, OAuth 2.0 built on Node `http`/`crypto`, stdio + Streamable HTTP, Zod, ExcelJS, Docker + Caddy.
   - **Switchboard:** self-hosted control plane for Claude Code agents. Covers the MCP permission routing, delegation, passkeys, Tailscale, collaborators with sandboxed Linux users, and ~275 tests. Private repo: describe it and offer "walkthrough on request", no repo link.
   - **Backend performance at EazyIoT:** rule engine (410K backlog, 412/min → 0 errors, 4–7× faster) and device communication layer (RAM 5.8 → 2.3 GB, CPU 41% → 6%, reads −66%), plus Grafana.
   - **AI dashboards:** from Gemini proof of concept to the pilot that started the AI division, plus the Claude skill for the service team.
   - **Frontend performance and Magic Mode:** 14.7 → 4.4 MB, 3.03 → 1.48 s; Magic Mode no-code designer.
   - **JLPT registration platform** (Onshoku AI, co-built with Pushkar's brother): 4 terms, Pune + Mumbai, 5,500 registrations / 8,000+ users in the first term, payments, DigiLocker, the exam-day outage story.
   - **IBEX ATM monitoring** (short): AI models on EazyIoT detecting overcrowding, overstaying and covered faces. Keep it brief. The owner's exact role in the models isn't confirmed, so don't claim they trained them.
3. **About / career:** timeline (Junior SD Jul 2023 → Senior SD Aug 2024 → Team Lead, Frontend Aug 2025 → AI Division Lead Aug 2026), JPMorgan internship, BARC Research Intern, education (SPIT, CGPA 9.61), leadership (team of 3, then 2; 30+ interviews; architecture docs; patent scouting).
4. **Projects:** Broke Prod (live link), Beyond Localhost (not public yet: describe it, no link), Tuya-to-MQTT bridge, and a short archive of older work.
5. **Resume:** download links for the PDFs (AI Engineer version by default, SDE version too). PDFs are generated from the markdown resumes in `~/projects/career/resume/`.
6. **404** page in the same style.

### Quality bar
- Lighthouse 95+ on mobile for performance, accessibility, best practices and SEO.
- Open Graph image and meta per page, sitemap, robots.txt, favicon.
- Works without JavaScript; any JS is enhancement only.

## 9. Source of truth for content

All facts come from **`~/projects/career/notes/`** (a snapshot of Claude's career memory) and the resumes in **`~/projects/career/resume/`**. Never invent. If something isn't in those files, leave it out or ask the owner.

Things to get right:
- JLPT was **co-built** in a 2-person team (with Pushkar's brother). The owner has about a third of the commits.
- The patent is a **published application** (IN 202421008736), not granted. The paper is **co-authored** (IJARSCT, May 2022).
- Fine-tuning wasn't done. The owner only **ran** a self-hosted model.
- BMAT audio fingerprinting is **not** Pushkar's work, even though it's on the Onshoku site.

## 10. Hosting and review

- Static build deployed to **Cloudflare Pages** (free). Custom domain later.
- **Review loop:** the owner reviews on their phone through Switchboard. Switchboard's Preview tab currently **can't show servers on the laptop** (the tailnet policy has no hub → machine grant), The owner chose to fix Switchboard Preview (section 11). Cloudflare Pages preview URLs are the fallback until then.
- When running the dev server for review, bind it so the hub can reach it (for example `astro dev --host`), since the default is localhost only.

## 11. Owner's answers (2026-12-15)

1. **Contact email:** `pushkarsutar1@gmail.com`, shown publicly. Phone number: not shown (Claude's call).
2. **Portfolio repo:** **public**. So nothing private goes in the repo either (section 5 applies to the code and git history, not just the site).
3. **Photo:** **yes**, the owner's LinkedIn photo. LinkedIn blocks automated downloads, so the owner sends the image file (for example as an upload in a Switchboard chat). Until then the layout uses a placeholder of the same size. Ship it resized and compressed (WebP/AVIF), with alt text.
4. **Review path:** **fix Switchboard Preview**. Claude describes the problem and the fix; the owner makes the change and deploys it from the A1 server. Until that's live, review falls back to Cloudflare Pages preview URLs.

## 12. Left to the builder

Exact colours and fonts within the direction above, component structure, the PDF generation tool, animation details, OG image design, and the archive's contents (from the public GitHub repo list).
