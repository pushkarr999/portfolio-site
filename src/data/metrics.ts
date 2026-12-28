/**
 * Every number shown on the site lives here, once. Pages and case studies
 * refer to metrics by key, so an updated number is a one-line change.
 * Source: ~/projects/career/notes (never invent or round up).
 */
export type Metric = {
  /** Shown in mono on the tile, like a metric name in a dashboard. */
  key: string;
  /** Plain-English description, shown under the value. */
  label: string;
  before?: string;
  after: string;
  trend?: 'up' | 'down';
  context?: string;
};

const list: Metric[] = [
  { key: 'mcp.customers', label: 'customer companies use the MCP server', after: '106+', trend: 'up', context: 'Dec 2026, growing' },
  { key: 'mcp.tools', label: 'read-only tools for Claude and ChatGPT', after: '28' },
  { key: 'rules.backlog', label: 'queued rule-engine messages', before: '410K', after: 'cleared in minutes', trend: 'down' },
  { key: 'rules.errors', label: 'rule expression errors per minute', before: '412/min', after: '0', trend: 'down' },
  { key: 'rules.script_time', label: 'average rule script run time', after: '−42%', trend: 'down' },
  { key: 'rules.heaviest', label: 'faster on the heaviest rules', after: '4–7×', trend: 'up' },
  { key: 'dcl.ram', label: 'device communication layer memory', before: '5.8 GB', after: '2.3 GB', trend: 'down' },
  { key: 'dcl.cpu', label: 'device layer main-process CPU', before: '41%', after: '6%', trend: 'down' },
  { key: 'dcl.reads', label: 'MongoDB reads from the device layer', after: '−66%', trend: 'down' },
  { key: 'dcl.rechecks', label: 'commands rechecked every 5 s', before: '583', after: '4', trend: 'down' },
  { key: 'fe.data', label: 'data downloaded on a 12-step user journey', before: '14.7 MB', after: '4.4 MB', trend: 'down' },
  { key: 'fe.first_paint', label: 'first paint', before: '3.03 s', after: '1.48 s', trend: 'down' },
  { key: 'fe.map_calls', label: 'map-view calls on the same journey', before: '18', after: '3', trend: 'down' },
  { key: 'jlpt.terms', label: 'exam terms run, in Pune and Mumbai', after: '4' },
  { key: 'jlpt.first_term', label: 'registrations in the first term, from 8,000+ users', after: '5,500' },
  { key: 'sb.tests', label: 'automated test cases', after: '~275' },
  { key: 'hanaso.units', label: 'course units from N5 to N1, with 805 speaking tasks', after: '88' },
  { key: 'hanaso.pairs', label: 'minimal-pair sound errors caught (long vowels, っ, ん, glides)', after: '95.8%', context: 'synthetic speech test' },
  { key: 'hanaso.grammar', label: 'spoken grammar errors identified exactly', after: '91.9%', context: 'synthetic speech test' },
  { key: 'fretwise.levels', label: 'levels, from fretboard basics to improvising', after: '7' },
  { key: 'fretwise.pitch', label: 'of 364 test plucks detected as the right note first', after: '100%', context: 'synthetic benchmark' },
  { key: 'gitsong.styles', label: 'music styles, and the same repo always plays the same song', after: '5' },
  { key: 'sitebridge.llm', label: 'LLM calls when a learned skill runs', after: '0', context: '3.4–5.2 s per run in the demo' },
  { key: 'sitebridge.healed', label: 'redesigned demo sites repaired by the self-healer, then replayed with no LLM', after: '3 of 3' },
  { key: 'ai.chart_types', label: 'chart recipes in the service-team Claude skill', after: '7' },
  { key: 'career.promotions', label: 'promotions in about three years', after: '3', trend: 'up' },
];

export const metrics: Record<string, Metric> = Object.fromEntries(list.map((m) => [m.key, m]));

export function getMetric(key: string): Metric {
  const m = metrics[key];
  if (!m) throw new Error(`Unknown metric: ${key}`);
  return m;
}

export const HERO_METRICS = ['mcp.customers', 'dcl.ram', 'dcl.cpu', 'rules.errors'];
