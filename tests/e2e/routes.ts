export const WORK_IDS = [
  'eazyiot-mcp-server',
  'switchboard',
  'backend-performance',
  'ai-dashboards',
  'frontend-performance',
  'jlpt-registration',
  'ibex-atm-monitoring',
  'hanaso',
  'fretwise',
  'sitebridge',
  'gitsong',
];

export const ROUTES: string[] = ['/', '/work/', '/about/', '/projects/', '/resume/', ...WORK_IDS.map((id) => `/work/${id}/`)];
