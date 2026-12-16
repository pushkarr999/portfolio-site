export type Role = { title: string; start: string; end: string | null; reports?: number; summary: string };

/** UtopiaTech Pvt. Ltd. (EazyIoT, a no-code / low-code IoT platform), Mumbai. Newest first. */
export const roles: Role[] = [
  {
    title: 'AI Division Lead',
    start: 'Aug 2026',
    end: null,
    reports: 2,
    summary:
      'Leads the AI division, formed after the AI dashboard pilot. Built and runs the production MCP server, and owns backend performance across Node.js, MongoDB and RabbitMQ.',
  },
  {
    title: 'Team Lead, Frontend',
    start: 'Aug 2025',
    end: 'Jul 2026',
    reports: 3,
    summary:
      'Led the Angular team that stabilised the frontend and improved CI/CD. Measured and cut page weight and load time, built support ticketing end to end, and ran hiring.',
  },
  {
    title: 'Senior Software Developer',
    start: 'Aug 2024',
    end: 'Jul 2025',
    summary: 'Promoted for strong frontend performance work. Took on backend work alongside the frontend.',
  },
  {
    title: 'Junior Software Developer',
    start: 'Jul 2023',
    end: 'Jul 2024',
    summary:
      'Built Magic Mode, the drag-and-drop screen designer at the core of the platform, plus internal tools and the Reporting and Dashboard/Alert modules.',
  },
];

export const employer = 'UtopiaTech (EazyIoT)';

export const earlier = [
  {
    org: 'JPMorgan Chase & Co.',
    title: 'SDE Intern, FinTech',
    period: 'Jan 2023 – Jun 2023',
    summary: 'Built Python and Excel-macro pipelines that turn unstructured financial data into dashboard-ready datasets.',
  },
  {
    org: 'Bhabha Atomic Research Centre (BARC)',
    title: 'Research Intern',
    period: 'Jan 2022 – Jun 2022',
    summary:
      'Built Python analytics software that finds leak patterns in heat-exchanger radiotracer data, with a desktop GUI for engineers. Co-authored the resulting paper.',
  },
];

export const education = {
  degree: 'B.Tech',
  school: 'Sardar Patel Institute of Technology, Mumbai',
  period: '2019 – 2023',
  grade: 'CGPA 9.61 / 10',
};

export const leadership = [
  'Led a frontend team of 3, then the AI division with 2 reports.',
  'Conducted 30+ technical interviews; wrote the aptitude tests and an intern interview scorecard.',
  'Wrote the platform and real-time architecture documents and the developer guides.',
  'Identified 14 patent candidates, checked them against prior art and planned 3 filings.',
];
