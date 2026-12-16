import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** file:// URL of a latin woff2 file from an @fontsource package, for pages rendered by the scripts. */
export function fontUrl(pkg: string, file: string): string {
  const require = createRequire(import.meta.url);
  const dir = dirname(require.resolve(`${pkg}/package.json`));
  return pathToFileURL(join(dir, 'files', file)).href;
}
