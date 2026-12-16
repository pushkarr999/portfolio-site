import { describe, it, expect } from 'vitest';
import { ogHtml } from '../../scripts/lib/og-template';
import { getMetric } from '../../src/data/metrics';

describe('ogHtml', () => {
  it('renders the title and metric readouts at 1200×630', () => {
    const html = ogHtml({ kicker: 'k', title: 'T', metrics: [getMetric('dcl.ram')] });
    expect(html).toContain('T');
    expect(html).toContain('dcl.ram');
    expect(html).toContain(getMetric('dcl.ram').before);
    expect(html).toContain('width: 1200px');
  });

  it('escapes HTML in titles', () => {
    expect(ogHtml({ kicker: 'k', title: '<b>', metrics: [] })).toContain('&lt;b&gt;');
  });
});
