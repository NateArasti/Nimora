import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import postcss from 'postcss';

const require = createRequire(import.meta.url);

export async function mathStyles() {
  const directory = path.dirname(require.resolve('katex'));
  const css = postcss.parse(await readFile(path.join(directory, 'katex.min.css'), 'utf8'));
  const fonts = [];
  css.walkDecls('src', (decl) => { fonts.push(decl); });
  for (const decl of fonts) {
    const file = decl.value.match(/url\(([^)]+\.woff2)\)/)?.[1];
    if (!file) throw new Error('KaTeX WOFF2 font not found');
    const data = await readFile(path.join(directory, file));
    decl.value = `url("data:font/woff2;base64,${data.toString('base64')}") format("woff2")`;
  }
  return css.toString();
}
