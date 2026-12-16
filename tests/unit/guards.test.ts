import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '../..');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe('single source for numbers', () => {
  it('metric values appear only in metrics.ts', () => {
    const values = ['106+', '5.8 GB', '2.3 GB', '412/min', '14.7 MB', '3.03 s'];
    const offenders = files(join(root, 'src'))
      .filter((f) => !f.endsWith(join('src', 'data', 'metrics.ts')))
      .flatMap((f) => {
        const text = readFileSync(f, 'utf8');
        return values.filter((v) => text.includes(v)).map((v) => `${f}: ${v}`);
      });
    expect(offenders).toEqual([]);
  });
});
