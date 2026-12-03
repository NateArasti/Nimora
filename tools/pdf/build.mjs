import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { parse as parseYaml } from 'yaml';
import { parseHTML } from 'linkedom';
import { chromium } from 'playwright';
import { loadTheme, grayscaleStyles } from './themes.mjs';
import { mathStyles } from './math.mjs';
import { applyPageFrame } from './decorate.mjs';
import { BookMarkdown, markdown, escape, slug, documentId, readNote, discover,
  prepareTokens, stripNavigation, indexLinks } from './markdown.mjs';

async function main() {
  const { values } = parseArgs({ options: {
    config: { type: 'string', default: fileURLToPath(new URL('./book.yaml', import.meta.url)) }, lang: { type: 'string' }, theme: { type: 'string' },
    output: { type: 'string' }, browser: { type: 'string' }, 'html-only': { type: 'boolean' },
    all: { type: 'boolean' }, 'keep-html': { type: 'boolean' },
    help: { type: 'boolean', short: 'h' },
  } });
  if (values.help) {
    console.log('npm run pdf -- [--all] [--lang code] [--theme name] [--config book.yaml]\n'
      + '               [--output path/book.pdf] [--keep-html | --html-only] [--browser chrome|msedge]\n'
      + 'Languages and themes come from the config. --all builds every combination; --lang and --theme can narrow it.\n'
      + 'HTML is saved only with --keep-html or --html-only. Output paths support {title}, {version}, {lang}, and {theme}.');
    return;
  }
  const configFile = path.resolve(values.config);
  const configDirectory = path.dirname(configFile);
  const config = parseYaml(await readFile(configFile, 'utf8'));
  const root = path.resolve(configDirectory, config.root ?? '.');
  const version = config.versionFile ? (await readFile(path.resolve(root, config.versionFile), 'utf8')).trim() : '';
  const languages = values.lang ? [values.lang] : values.all ? Object.keys(config.languages) : [config.defaultLanguage];
  const themes = values.theme ? [values.theme] : values.all ? Object.keys(config.themes) : [config.defaultTheme];
  const builds = languages.flatMap((language) => themes.map((themeName) => {
    const outputName = (values.output ?? `${config.output}.pdf`)
      .replaceAll('{title}', config.title).replaceAll('{version}', () => version)
      .replaceAll('{lang}', language).replaceAll('{theme}', themeName);
    return { language, themeName, output: path.resolve(configDirectory, outputName) };
  }));
  if (new Set(builds.map(({ output }) => output.toLowerCase())).size !== builds.length) {
    throw new Error('Output paths overlap. Include {lang} and {theme} in the output template.');
  }
  const outputDirectory = fileURLToPath(new URL('./output', import.meta.url));
  const firstManagedBuild = builds.find(({ output }) => {
    const relative = path.relative(outputDirectory, output);
    return relative !== '' && relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
  });
  for (const build of builds) {
    const cleanDirectory = build === firstManagedBuild ? outputDirectory : undefined;
    await buildBook({ values, config, root, version, cleanDirectory, ...build });
  }
}

async function buildBook({ values, config, root, version, cleanDirectory, language, themeName, output }) {
  const locale = config.languages[language];
  if (!locale) throw new Error(`Unknown language: ${language}. Available: ${Object.keys(config.languages).join(', ')}`);
  const theme = await loadTheme(root, config, themeName);
  console.log(`Building ${config.title}: ${language}, ${themeName}`);
  const rendered = await renderBookHtml({ config, root, version, locale, language, theme, themeName });
  const htmlPath = output.replace(/\.pdf$/i, '') + '.html';
  if (cleanDirectory) await rm(cleanDirectory, { recursive: true, force: true });
  await mkdir(path.dirname(output), { recursive: true });
  if (values['keep-html'] || values['html-only']) await writeFile(htmlPath, rendered.html, 'utf8');
  if (values['html-only']) { console.log(htmlPath); return; }
  const pdf = await printPdf({ ...rendered, config, theme, browserChannel: values.browser });
  await writeFile(output, pdf);
  console.log(output);
}

async function renderBookHtml({ config, root, version, locale, language, theme, themeName }) {
  const { document } = parseHTML('<!doctype html><html><head></head><body></body></html>');
  const book = new BookMarkdown(root, document, language);
  const notes = new Map();
  const note = async (file) => {
    if (!notes.has(file)) notes.set(file, await readNote(root, file));
    return notes.get(file);
  };
  const cardAdapter = config.cards ? await import(pathToFileURL(path.resolve(root, config.cards.exporter)).href) : null;
  const appendixByPath = new Map((locale.appendices ?? []).map((appendix) => [appendix.path, appendix]));
  const expanded = new Set();

  async function expand(file, level) {
    const appendix = appendixByPath.get(file);
    if (!appendix) return null;
    if (expanded.has(file)) throw new Error(`Appendix included twice: ${file}`);
    expanded.add(file);
    book.included.add(file);
    let html = `<section id="${documentId(file)}" class="appendix">`;
    const files = (await discover(root, appendix.folder)).filter((entry) => entry !== file);
    const entries = await Promise.all(files.map(note));
    if (appendix.mode === 'cards') {
      if (!cardAdapter) throw new Error('Configure cards.exporter to render card collections');
      html += await cardAdapter.renderCards({ root, config, book, entries, appendix, level, language });
    } else if (appendix.mode === 'documents') {
      const index = await note(file);
      html += await book.render(index, stripNavigation(index), { shift: level, toc: false });
      const byPath = new Map(entries.map((entry) => [entry.path, entry]));
      const linked = indexLinks(index).filter((link) => byPath.has(link.path));
      const known = new Set();
      const candidates = [...linked, ...entries.sort((a, b) => a.basename.localeCompare(b.basename, language))
        .map((entry) => ({ path: entry.path, title: entry.basename }))];
      for (const link of candidates) {
        if (known.has(link.path)) continue;
        known.add(link.path);
        const source = byPath.get(link.path);
        const title = link.title.replace(/^\d+\.\s+/, '');
        html += `<section class="supplement" id="${documentId(source.path)}">`;
        html += book.heading(Math.min(6, level + 1), title, `${documentId(source.path)}-title`);
        html += await book.render(source, prepareTokens(source), { shift: level + 1, toc: false });
        html += '</section>';
      }
    } else throw new Error(`Unsupported appendix mode: ${appendix.mode}`);
    return { html: html + '</section>', startOnNewPage: appendix.startOnNewPage === true };
  }

  const entry = await note(locale.entry);
  if (locale.stripLeadingToc) {
    const firstHeading = markdown.parse(entry.body, {}).find((token) => token.type === 'inline');
    book.aliases.set(`${entry.path}#${slug(firstHeading.content)}`, 'book-toc');
  }
  const content = `<main id="${documentId(entry.path)}">${await book.render(entry, prepareTokens(entry, locale), { expand })}</main>`;
  for (const appendix of locale.appendices ?? []) {
    if (!expanded.has(appendix.path)) throw new Error(`Appendix is not linked from a heading: ${appendix.path}`);
  }
  const themedAsset = (images) => images?.[themeName] ?? images?.[theme.extends];
  const coverImage = themedAsset(config.cover?.images) ?? config.cover?.image;
  const frameImage = themedAsset(config.ornaments?.frames);
  const emblemImage = themedAsset(config.ornaments?.emblems);
  let frameAsset = frameImage ? await book.asset(frameImage) : null;
  if (frameImage && config.ornaments.backgroundSelector) {
    const container = document.createElement('div');
    container.innerHTML = await readFile(path.resolve(root, frameImage), 'utf8');
    for (const background of container.querySelectorAll(config.ornaments.backgroundSelector)) background.remove();
    frameAsset = `data:image/svg+xml;base64,${Buffer.from(container.innerHTML).toString('base64')}`;
  }
  const ornamentCSS = [
    frameImage ? `--book-frame:url("${frameAsset}")` : '',
    emblemImage ? `--book-emblem:url("${await book.asset(emblemImage)}")` : '',
    `--book-border-slice:${config.ornaments?.borderSlice ?? 64}`,
    `--book-border-width:${config.ornaments?.borderWidth ?? '12mm'}`,
    `--book-frame-inset:${config.ornaments?.inset ?? '2mm'}`,
  ].filter(Boolean).join(';');
  const coverTitle = coverImage ? `<img src="${await book.asset(coverImage)}" alt="${escape(config.title)}">` : `<h1>${escape(config.title)}</h1>`;
  const coverVersion = version ? `<span class="cover-version">${escape(version)}</span>` : '';
  const cover = `<section class="cover">${coverTitle}<p>${escape(locale.subtitle ?? '')}${coverVersion}</p></section>`;
  const toc = `<nav class="toc" aria-label="${escape(locale.toc)}"><h1 id="book-toc">${escape(locale.toc)}</h1><ul>${book.headings
    .filter((heading) => heading.level <= config.tocDepth)
    .map((heading) => `<li style="--level:${heading.level}"><a href="#${escape(heading.id)}">${escape(heading.title)}</a></li>`).join('')}</ul></nav>`;
  const decorations = await cardAdapter?.decorations?.({ root, config, theme }) ?? '';
  document.body.innerHTML = (frameImage ? '<div class="page-frame" aria-hidden="true"></div>' : '') + decorations + cover + toc + content;
  book.resolveLinks(document.body);
  document.documentElement.lang = language;
  document.body.dataset.theme = themeName;
  if (theme.grayscale) document.body.classList.add('monochrome');
  const fontFamilies = ['Book', config.cards?.fontFamily].filter(Boolean);
  const fontCSS = (await Promise.all(Object.entries(config.fonts ?? {}).map(async ([style, file]) => {
    const source = await book.asset(file);
    return fontFamilies.map((family) => `@font-face{font-family:"${family}";src:url("${source}");font-style:${style === 'regular' ? 'normal' : style};font-weight:400 800;font-display:block}`).join('\n');
  }))).join('\n');
  const adapterStyles = await cardAdapter?.styles?.({ root, config, theme }) ?? '';
  let styles = await mathStyles() + '\n' + (await Promise.all([config.cards?.styles, ...config.styles].filter(Boolean)
    .map((file) => readFile(path.resolve(root, file), 'utf8')))).join('\n') + '\n' + adapterStyles;
  if (theme.grayscale) styles = grayscaleStyles(styles);
  const variables = Object.entries(theme.colors).map(([key, value]) => `--book-${key}:${value}`).join(';');
  document.head.innerHTML = `<meta charset="utf-8"><title>${escape(config.title)} — ${escape(locale.subtitle ?? '')}</title><style>${fontCSS}\n${theme.fontCSS ?? ''}\n${styles}\n:root{${variables};${ornamentCSS};--book-code-font:${JSON.stringify(config.codeFontFamily ?? 'monospace')};--book-font-size:${config.page.fontSize};--book-card-width:${config.cards?.width ?? '54mm'};--book-cover-height:${config.cover?.height ?? '250mm'}}\n@page{size:${config.page.size};margin:${config.page.margin};background:${theme.colors.paper}}</style>`;
  return { html: document.toString(), head: document.head.innerHTML, hasFrame: Boolean(frameImage) };
}

async function printPdf({ html, head, hasFrame, config, theme, browserChannel }) {
  const browser = await chromium.launch(browserChannel ? { channel: browserChannel } : {});
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(async (image) => {
        try { await image.decode(); } catch { throw new Error(`Image could not be loaded: ${image.alt}`); }
      }));
    });
    if (hasFrame) await page.locator('.page-frame').evaluate((element) => { element.style.display = 'none'; });
    let pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true,
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: `<div style="width:100%;text-align:center;margin-bottom:4mm;font-size:10px;color:${theme.colors.muted}"><span class="pageNumber"></span></div>`,
      outline: true, tagged: true });
    if (hasFrame) {
      await page.setContent(`<!doctype html><html><head>${head}<style>@page{margin:0;background:transparent}html{background:transparent}</style></head><body class="${theme.grayscale ? 'monochrome' : ''}"><div class="page-frame"></div></body></html>`);
      const frame = await page.pdf({ preferCSSPageSize: true, printBackground: true, omitBackground: true });
      pdf = await applyPageFrame(pdf, frame);
    }
    return pdf;
  } finally { await browser.close(); }
}

main().catch((error) => { console.error(`PDF: ${error.message}`); process.exitCode = 1; });
