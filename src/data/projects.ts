export type Project = {
  name: string;
  blurb: string;
  stack: string[];
  href?: string;
  /** Case study on this site, if there is one. */
  caseStudy?: string;
  status: 'live' | 'private' | 'local' | 'public';
  note?: string;
};

/** Repos confirmed public on github.com/pushkarr999 (checked 2026-12-16). Only these may be linked. */
export const PUBLIC_REPOS = [
  'brokeprod',
  'neetcode-submissions',
  'Contact-Manager',
  'ShotSpot',
  'Speech-Emotion-Recognition',
  'SudokuSolver',
  'LeakDetect',
  'MIDIInput',
];

export const sideProjects: Project[] = [
  {
    name: 'Switchboard',
    blurb:
      'A self-hosted control plane for Claude Code agents. One iPhone app runs agent chats, terminals and approvals on all my machines.',
    stack: ['TypeScript', 'Fastify', 'WebSockets', 'SQLite', 'React', 'MCP', 'WebAuthn', 'Tailscale'],
    caseStudy: 'switchboard',
    status: 'private',
    note: 'Private repo. Code walkthrough on request.',
  },
  {
    name: 'Hanaso',
    blurb:
      'A Japanese speaking coach. It listens and says exactly what to fix: sounds, pitch accent, fluency and grammar, from N5 to N1, plus free conversation with an AI partner.',
    stack: ['Python', 'FastAPI', 'HuBERT', 'TypeScript', 'Cloudflare Workers'],
    href: 'https://hanaso.pushkarsutar.in',
    caseStudy: 'hanaso',
    status: 'live',
  },
  {
    name: 'Fretwise',
    blurb:
      'A daily guitar trainer: a practice plan, lessons from the fretboard to improvising, mic note checking, backing tracks and streaks. Web and Android.',
    stack: ['TypeScript', 'React', 'Web Audio', 'Fastify', 'SQLite', 'Capacitor'],
    href: 'https://fretwise.pushkarsutar.in',
    caseStudy: 'fretwise',
    status: 'live',
  },
  {
    name: 'SiteBridge',
    blurb:
      'Turns any website into an API for AI agents. Claude learns a task in a real browser once, then it replays as REST or an MCP tool with no LLM, and heals itself when the site changes.',
    stack: ['TypeScript', 'Playwright', 'Claude Agent SDK', 'MCP', 'Fastify', 'SQLite', 'React'],
    caseStudy: 'sitebridge',
    status: 'private',
    note: 'Private repo. Demo and code walkthrough on request.',
  },
  {
    name: 'Gitsong',
    blurb:
      'Paste a GitHub repo and hear its commit history as music. Every commit is a note, with a synced timeline, five styles and a CLI for local repos.',
    stack: ['TypeScript', 'React', 'Web Audio', 'Tone.js', 'Cloudflare Pages Functions'],
    href: 'https://sonify.pushkarsutar.in',
    caseStudy: 'gitsong',
    status: 'live',
  },
  {
    name: 'Broke Prod',
    blurb:
      'Learn from real outages and breaches: 53 incidents from cited postmortems, a step-by-step replay player, a "predict what breaks next" mode and quizzes.',
    stack: ['Astro', 'TypeScript', 'Playwright'],
    href: 'https://brokeprod.pages.dev',
    status: 'live',
  },
  {
    name: 'Beyond Localhost',
    blurb:
      'A gamified system-design learning path: 19 worlds, scenario bosses, and mock interviews run by your own Claude Code through a local bridge.',
    stack: ['Astro', 'TypeScript', 'Cloudflare Pages Functions'],
    status: 'private',
    note: 'Not public yet.',
  },
  {
    name: 'Tuya-to-MQTT bridge',
    blurb: 'Local-only control of Tuya smart devices, with Home Assistant discovery. Runs as a systemd service.',
    stack: ['Python', 'MQTT', 'Home Assistant'],
    status: 'local',
    note: 'Not public yet.',
  },
];

const gh = (repo: string) => `https://github.com/pushkarr999/${repo}`;

export const archive: Project[] = [
  { name: 'Contact Manager', blurb: 'Full-stack contact manager on the MEAN stack.', stack: ['Angular', 'Node.js', 'MongoDB'], href: gh('Contact-Manager'), status: 'public' },
  { name: 'ShotSpot', blurb: 'Frontend for a reverse anime search engine.', stack: ['TypeScript'], href: gh('ShotSpot'), status: 'public' },
  { name: 'LeakDetect', blurb: 'The leak-detection analysis from my BARC research internship.', stack: ['Python'], href: gh('LeakDetect'), status: 'public' },
  { name: 'Speech Emotion Recognition', blurb: 'Speech emotion recognition in Python.', stack: ['Python'], href: gh('Speech-Emotion-Recognition'), status: 'public' },
  { name: 'Sudoku Solver', blurb: 'A sudoku solver built with OpenCV.', stack: ['Python', 'OpenCV'], href: gh('SudokuSolver'), status: 'public' },
  { name: 'MIDIInput', blurb: 'Takes MIDI input from an Arduino into Unity.', stack: ['C#', 'Unity', 'Arduino'], href: gh('MIDIInput'), status: 'public' },
];
