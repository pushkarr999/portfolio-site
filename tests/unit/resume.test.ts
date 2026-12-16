import { describe, it, expect } from 'vitest';
import { prepareResume, resumeHtml } from '../../scripts/lib/resume';

describe('prepareResume', () => {
  it('drops the phone placeholder and fills in the email as a mailto link', () => {
    expect(prepareResume('Mumbai · [PHONE] · [EMAIL] · x', { email: 'a@b.c' })).toBe('Mumbai · [a@b.c](mailto:a@b.c) · x');
  });

  it('refuses to publish an unfilled placeholder', () => {
    expect(() => prepareResume('[FILL: city]', { email: 'a@b.c' })).toThrow('Unfilled placeholder: [FILL: city]');
  });
});

describe('resumeHtml', () => {
  it('renders markdown inside a print stylesheet', () => {
    const html = resumeHtml('# A');
    expect(html).toContain('<h1>A</h1>');
    expect(html).toContain('@page');
  });
});
