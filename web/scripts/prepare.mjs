import { mkdir, readFile, writeFile, cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { buildSiteContent } from './content.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const publicDir = path.join(root, 'web/public');
const publicAssets = path.join(publicDir, 'assets');
const generated = path.join(root, 'web/.generated');
const prefix = (process.env.NIMORA_BASE ?? 'Nimora').replace(/^\/+|\/+$/g, '');
const base = prefix ? `/${prefix}/` : '/';
const pkg = JSON.parse(await readFile(path.join(root, 'web/package.json'), 'utf8'));
const version = (process.env.NIMORA_VERSION || pkg.version).replace(/^v/, '');
await mkdir(generated, { recursive: true });
await mkdir(publicDir, { recursive: true });
await rm(publicAssets, { recursive: true, force: true });
await cp(path.join(root, 'assets'), publicAssets, { recursive: true });
await cp(path.join(root, '.obsidian/themes/NimoraTheme/fonts'), path.join(generated, 'fonts'), { recursive: true });
await cp(path.join(generated, 'fonts/OFL.txt'), path.join(publicDir, 'OFL.txt'));
const theme = (await readFile(path.join(root, '.obsidian/themes/NimoraTheme/theme.css'), 'utf8')).replace(/\r/g, '');
const body = theme.match(/\nbody \{([^}]*--nimora-brown[\s\S]*?)\n\}/)?.[1];
const common = theme.match(/\nbody\.theme-dark,\s*body\.theme-light \{([\s\S]*?)\n\}/)?.[1];
const css = [':root {' + body + '\n' + common + '\n}'];
css.push('@font-face {font-family:"EB Garamond";src:url("./fonts/EBGaramond-Variable.ttf") format("truetype");font-weight:400 800;font-style:normal;font-display:swap;}');
css.push('@font-face {font-family:"EB Garamond";src:url("./fonts/EBGaramond-Italic-Variable.ttf") format("truetype");font-weight:400 800;font-style:italic;font-display:swap;}');
for (const name of ['light', 'dark']) {
  const declarations = theme.match(new RegExp(`\\nbody\\.theme-${name} \\{([\\s\\S]*?)\\n\\}`))?.[1];
  css.push(`:root[data-theme="nimora-${name}"] { color-scheme: ${name}; ${declarations} }`);
}
await writeFile(path.join(generated, 'identity.css'), css.join('\n'));
await cp(path.join(root, '.obsidian/plugins/nimora-cards/card-schema.json'), path.join(generated, 'card-schema.json'));
const cardCss = (await readFile(path.join(root, '.obsidian/plugins/nimora-cards/styles.css'), 'utf8')).replace(/\r/g, '');
await writeFile(path.join(generated, 'cards.css'), cardCss.slice(cardCss.indexOf('.nimora-cards .nimora-cards-card {')).replaceAll('.nimora-cards ', ''));
const backs = {};
for (const theme of ['light','dark']) for (const size of ['small','big']) backs[theme+':'+size] = await readFile(path.join(root, 'assets/nimora', theme, size+'_card_back_'+theme+'.svg'), 'utf8');
await writeFile(path.join(generated, 'card-backs.json'), JSON.stringify(backs));
const data = await buildSiteContent(root, base, version);
await writeFile(path.join(generated, 'content.json'), JSON.stringify(data));
await mkdir(path.join(publicDir, 'data'), { recursive: true });
for (const [locale, content] of Object.entries(data.locales)) {
  await writeFile(path.join(publicDir, 'data', `${locale}.json`), JSON.stringify(content.catalog));
}
await writeFile(path.join(publicDir, '.nojekyll'), '');
console.log(`Nimora ${version}: ${Object.values(data.locales).reduce((n, c) => n + c.pages.length, 0)} rule pages, ${data.locales.ru.catalog.length} cards per collection.`);
