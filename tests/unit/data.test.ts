import { describe, it, expect } from 'vitest';
import { metrics, getMetric, HERO_METRICS } from '../../src/data/metrics';
import { roles } from '../../src/data/career';
import { sideProjects, archive, PUBLIC_REPOS } from '../../src/data/projects';

describe('metrics registry', () => {
  it('returns a metric by key with before and after values', () => {
    expect(getMetric('dcl.ram')).toMatchObject({ before: '5.8 GB', after: '2.3 GB' });
  });

  it('throws on an unknown key', () => {
    expect(() => getMetric('nope')).toThrow('Unknown metric: nope');
  });

  it('has every hero metric', () => {
    for (const k of HERO_METRICS) expect(metrics[k], k).toBeDefined();
  });

  it('stores each metric under its own key', () => {
    for (const [k, m] of Object.entries(metrics)) expect(m.key).toBe(k);
  });
});

describe('career', () => {
  it('lists roles newest first with the confirmed dates', () => {
    expect(roles[0].title).toBe('AI Division Lead');
    expect(roles.map((r) => r.start)).toEqual(['Aug 2026', 'Aug 2025', 'Aug 2024', 'Jul 2023']);
  });
});

describe('projects', () => {
  it('only links GitHub repos that are public', () => {
    for (const p of [...sideProjects, ...archive]) {
      const m = p.href?.match(/github\.com\/pushkarr999\/([^/#?]+)/);
      if (m) expect(PUBLIC_REPOS, p.name).toContain(m[1]);
    }
  });
});
