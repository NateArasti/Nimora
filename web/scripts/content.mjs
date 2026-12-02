import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { parse as parseYaml } from 'yaml';
import MarkdownIt from 'markdown-it';
import texmath from 'markdown-it-texmath';
import katex from 'katex';
import { createMarkdown, slug } from '../src/lib/markdown.js';

const slash = (value) => value.split(path.sep).join('/');
const pageAnchor = (key) => key.replaceAll('/', '_');
const hash = (value) => createHash('sha256').update(value).digest('hex').slice(0, 12);
const plain = (token) => (token.children || []).map((child) => child.type === 'image' ? '' : child.content).join('');
const locales = {
  ru: { entry: 'ru/Правила.md', examples: 'ru/Примеры', extensions: 'ru/Дополнения', title: 'Правила', exampleTitle: 'Примеры', extensionTitle: 'Дополнения', basic: 'Базовые правила' },
  en: { entry: 'en/Rules.md', examples: 'en/Examples', extensions: 'en/Extensions', title: 'Rules', exampleTitle: 'Examples', extensionTitle: 'Extensions', basic: 'Basic Rules' },
};

async function files(root, folder) {
  const result = [];
  for (const entry of await readdir(path.join(root, folder), { withFileTypes: true })) {
    const file = `${folder}/${entry.name}`;
    if (entry.isDirectory()) result.push(...await files(root, file));
    else if (entry.name.endsWith('.md')) result.push(file);
  }
  return result.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
}

async function note(root, source) {
  const raw = (await readFile(path.join(root, source), 'utf8')).replace(/^\uFEFF/, '');
  const front = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
  return {
    source,
    fields: front ? parseYaml(front[1]) || {} : {},
    body: (front ? raw.slice(front[0].length) : raw)
      .replace(/%%\s*Begin Waypoint\s*%%[\s\S]*?%%\s*End Waypoint\s*%%/g, '')
      .replace(/%%[\s\S]*?%%/g, ''),
    title: path.basename(source, '.md'),
  };
}

function headings(tokens) {
  const used = new Map();
  const result = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type !== 'heading_open') continue;
    const title = plain(tokens[i + 1]);
    const base = slug(title);
    const count = used.get(base) || 0;
    used.set(base, count + 1);
    const id = count ? `${base}-${count}` : base;
    tokens[i].attrSet('id', id);
    result.push({ index: i, level: Number(tokens[i].tag.slice(1)), title, id });
  }
  return result;
}

function localTarget(href, source) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return null;
  const [file, ...fragments] = href.split('#');
  return { source: file ? slash(path.posix.normalize(path.posix.join(path.posix.dirname(source), decodeURIComponent(file)))) : source,
    fragment: decodeURIComponent(fragments.join('#')) };
}

export async function buildSiteContent(root, base, version) {
  const md = createMarkdown({ MarkdownIt, texmath, katex });
  const book = parseYaml(await readFile(path.join(root,'tools/pdf/book.yaml'),'utf8'));
  const schema = JSON.parse(await readFile(path.join(root,book.cards.schema),'utf8'));
  const typeNames = { персонаж: 'character', character: 'character', предмет: 'item', item: 'item', способность: 'ability', ability: 'ability', черта: 'trait', trait: 'trait' };
  md.renderer.rules.table_open = (tokens, index, options, env, renderer) => {
    const end = tokens.findIndex((token, i) => i > index && token.type === 'thead_close');
    const labels = tokens.slice(index, end).filter((token) => token.type === 'inline').map(plain);
    if (labels.length === 2 && labels.some((label) => ['Описание','Description'].includes(label))) tokens[index].attrSet('class','description-table');
    return renderer.renderToken(tokens,index,options);
  };
  const data = {};
  const records = new Map();
  const sources = new Map();
  const url = (locale, key = '', fragment = '') => {
    const anchor = data[locale]?.groups[key] || [pageAnchor(key), fragment].filter(Boolean).join('_');
    return `${base}${locale}/rules/${anchor ? `#${anchor}` : ''}`;
  };
  const asset = (file) => `${base}${file.split('/').map(encodeURIComponent).join('/')}`;
  const enRules = md.parse((await note(root, book.languages.en.entry)).body, {});
  const enHeads = headings(enRules);
  const enChapters = enHeads.filter((h) => h.level === 1 && !['Contents', 'Table of Contents'].includes(h.title));
  const enBasic = enHeads.filter((h) => h.level === 2 && h.index > enChapters[1].index && h.index < enChapters[2].index);

  for (const [locale, config] of Object.entries(locales)) {
    const language = book.languages[locale];
    config.entry = language.entry;
    const pages = [];
    const catalog = [];
    const main = await note(root, config.entry);
    const tokens = md.parse(main.body, {});
    const all = headings(tokens);
    const chapters = all.filter((h) => h.level === 1 && !['Содержание', 'Contents', 'Table of Contents'].includes(h.title));
    const add = (sourceNote, sectionTokens, key, title, group, depth = 0) => {
      const page = { key, locale, title, group, depth, source: sourceNote.source, headings: [], html: '' };
      const hs = headings(sectionTokens);
      const sourceHeads = sourceNote.source === main.source ? all : hs;
      for (const [index, heading] of hs.entries()) {
        const original = sourceHeads.find((h) => tokens[h.index] === sectionTokens[heading.index]);
        const id = original?.id || heading.id;
        sectionTokens[heading.index].attrSet('id', id);
        page.headings.push({ ...heading, id });
        records.set(`${sourceNote.source}#${id}`, { locale, key, id, chapterStart: sourceNote.source === main.source && index === 0 });
      }
      if (!sources.has(sourceNote.source)) sources.set(sourceNote.source, { locale, key, id: page.headings[0]?.id || '' });
      pages.push(page);
      page.tokens = sectionTokens;
      return page;
    };

    chapters.forEach((chapter, index) => {
      const end = chapters[index + 1]?.index ?? tokens.length;
      const key = slug(enChapters[index]?.title || `chapter-${index}`);
      if (chapter.title !== config.basic) {
        add(main, tokens.slice(chapter.index, end), key, chapter.title, key);
        return;
      }
      const subs = all.filter((h) => h.level === 2 && h.index > chapter.index && h.index < end);
      add(main, tokens.slice(chapter.index, subs[0]?.index ?? end), key, chapter.title, key);
      subs.forEach((sub, subIndex) => add(main, tokens.slice(sub.index, subs[subIndex + 1]?.index ?? end),
        slug(enBasic[subIndex]?.title || `section-${subIndex}`), sub.title, key, 1));
    });

    const appendixGroups = language.appendices.map((appendix) => ({ ...appendix, key: appendix.mode === 'cards' ? 'examples' : 'extensions', title: appendix.mode === 'cards' ? config.exampleTitle : config.extensionTitle }));
    let exampleTypes = [];
    for (const group of appendixGroups) {
      const database = group.base ? parseYaml(await readFile(path.join(root,group.base),'utf8')) : null;
      const view = database?.views.find((view) => view.name === group.view);
      if (view) exampleTypes = (view.groupOrder || []).map((name) => typeNames[name]).filter(Boolean);
      const paths = await files(root, group.folder);
      for (const source of paths) {
        const sourceNote = await note(root, source);
        const index = source === group.path;
        const key = index ? group.key : `${group.key}/${hash(source.slice(3))}`;
        const page = add(sourceNote, md.parse(index && group.key === 'examples' ? '' : sourceNote.body, {}), key, index ? group.title : sourceNote.title, group.key, index ? 0 : 1);
        const fields = sourceNote.fields;
        const rawType = String(fields['Тип'] || fields.Type || '').toLowerCase();
        const type = typeNames[rawType];
        if (!type) continue;
        const image = sourceNote.body.match(/!\[[^\]]*\]\(([^)]+)\)/);
        const imageTarget = image ? localTarget(image[1], source) : null;
        const cardFields = { ...fields };
        if (type !== 'character') {
          const count = schema.fields.count.map((key)=>fields[key]).find((value)=>value!=null && value!=='') ?? 1;
          for (const key of schema.fields.count) delete cardFields[key];
          cardFields[schema.fields.count[0]] = 'x'+count;
        }
        catalog.push({
          id: `${locale}-${hash(source)}`, type, locale, name: fields['Имя'] || fields.Name || sourceNote.title,
          rank: String(fields['Ранг'] || fields.Rank || ''),
          large: type === 'character' || fields['Большая карточка'] === true || fields['Large Card'] === true,
          noTint: fields.noTint === true,
          fields: cardFields,
          properties: (view?.order || []).filter((property) => property !== 'file.name' && property.replace(/^note\./,'') !== 'tags' && !Object.values(schema.fields).flat().includes(property.replace(/^note\./,''))).map((property) => ({ key: property.replace(/^note\./,''), label: database.properties?.[property]?.displayName || property.replace(/^(note|formula)\./,''), value: fields[property.replace(/^note\./,'')] })).filter((property) => property.value != null && property.value !== '' && property.value !== false),
          image: imageTarget ? asset(imageTarget.source) : '',
          markdown: sourceNote.body.replace(/!\[[^\]]*\]\([^)]+\)\s*/, '').trim(),
          sourceUrl: `https://github.com/NateArasti/Nimora/blob/main/${source.split('/').map(encodeURIComponent).join('/')}`,
          rulesUrl: url(locale, key),
        });
        page.assetId = catalog.at(-1).id;
      }
    }
    for (const key of ['examples', 'extensions']) {
      const index = pages.findIndex((page) => page.key === key);
      const start = pages.findIndex((page) => page.group === key);
      if (index > start) {
        const [parent] = pages.splice(index, 1);
        pages.splice(start, 0, parent);
      }
    }
    exampleTypes = [...new Set([...exampleTypes, ...catalog.map((card) => card.type)])];
    const firstExample = `examples_${exampleTypes[0]}`;
    const groups = { 'basic-rules': 'game-master-and-player', appendices: firstExample, examples: firstExample };
    data[locale] = { pages, catalog, exampleTypes, groups };
  }

  const newKeys = new Map();
  const rekey = (page, key) => {
    newKeys.set(`${page.locale}:${page.key}`, key);
    page.key = key;
  };
  const namedPairs = { Crossbow: 'Арбалет', 'Heavy Crossbow': 'Тяжёлый Арбалет' };
  for (const english of data.en.catalog) {
    const englishPage = data.en.pages.find((page) => page.assetId === english.id);
    const candidates = data.ru.catalog.filter((card) => card.type === english.type && card.image && card.image === english.image);
    const russian = namedPairs[english.name] ? candidates.find((card) => card.name === namedPairs[english.name]) : candidates.length === 1 ? candidates[0] : null;
    const key = `examples/${english.type}/${slug(english.name)}`;
    rekey(englishPage, key);
    english.rulesUrl = url('en', key);
    if (russian) {
      rekey(data.ru.pages.find((page) => page.assetId === russian.id), key);
      russian.rulesUrl = url('ru', key);
    }
  }
  for (const english of data.en.pages.filter((page) => page.group === 'extensions' && page.depth === 1)) {
    const number = english.title.match(/^\d+/)?.[0];
    const russian = data.ru.pages.find((page) => page.group === 'extensions' && page.depth === 1 && page.title.match(/^\d+/)?.[0] === number);
    const key = `extensions/${slug(english.title.replace(/^\d+\.\s*/, ''))}`;
    rekey(english, key);
    if (russian) rekey(russian, key);
  }
  for (const record of [...records.values(), ...sources.values()]) record.key = newKeys.get(`${record.locale}:${record.key}`) || record.key;

  const imageRule = md.renderer.rules.image;
  md.renderer.rules.image = (tokens, index, options, env, renderer) => {
    const token = tokens[index];
    const target = localTarget(token.attrGet('src') || '', env.source);
    if (target) token.attrSet('src', asset(target.source));
    token.attrSet('loading', 'lazy');
    return imageRule(tokens, index, options, env, renderer);
  };
  const linkRule = md.renderer.rules.link_open || ((tokens, index, options, env, renderer) => renderer.renderToken(tokens, index, options));
  md.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
    const token = tokens[index];
    const href = token.attrGet('href') || '';
    const target = localTarget(href, env.source);
    if (target) {
      const record = target.fragment ? records.get(`${target.source}#${slug(target.fragment)}`) : sources.get(target.source);
      if (record) token.attrSet('href', url(record.locale, record.key, target.fragment && !record.chapterStart ? record.id : ''));
      else if (target.source.endsWith('.base')) token.attrSet('href', `${base}${env.locale}/assets/`);
      else if (target.source.startsWith('assets/')) token.attrSet('href', asset(target.source));
      else token.attrSet('href', `https://github.com/NateArasti/Nimora/blob/main/${target.source.split('/').map(encodeURIComponent).join('/')}${target.fragment ? `#${slug(target.fragment)}` : ''}`);
    } else if (href.startsWith('https://natearasti.github.io/Nimora/assets')) token.attrSet('href', `${base}${env.locale}/assets/`);
    return linkRule(tokens, index, options, env, renderer);
  };

  for (const [locale, content] of Object.entries(data)) {
    for (const page of content.pages) {
      page.anchor = pageAnchor(page.key);
      const firstLevel = page.headings[0]?.level || 1;
      const mainSource = page.source === locales[locale].entry;
      const shift = mainSource ? 1 - firstLevel : firstLevel === 1 ? 1 : 0;
      for (const token of page.tokens) {
        if (token.type === 'heading_open' || token.type === 'heading_close') token.tag = `h${Math.min(6, Math.max(1, Number(token.tag.slice(1)) + shift))}`;
      }
      page.headings = page.headings.map(({ id, title, level, index }, order) => {
        const anchor = mainSource && order === 0 ? page.anchor : `${page.anchor}_${id}`;
        page.tokens[index].attrSet('id', anchor);
        return { id: anchor, title, level: Math.min(6, level + shift) };
      });
      const title = mainSource ? '' : `<h1 id="${page.anchor}">${md.utils.escapeHtml(page.title)}</h1>`;
      page.html = title + md.renderer.render(page.tokens, md.options, { source: page.source, locale });
      delete page.tokens;
      const children = content.pages.filter((p) => p.group === page.group && p.depth === 1);
      if (page.depth === 0 && !content.groups[page.key] && children.length) page.html += `<nav class="chapter-links">${children.map((p) => `<a href="${url(locale, p.key)}">${md.utils.escapeHtml(p.title)}</a>`).join('')}</nav>`;
    }
    for (const card of content.catalog) {
      const cardSource = content.pages.find((p) => p.assetId === card.id).source;
      card.html = md.render(card.markdown, { source: cardSource, locale });
    }
  }
  return { version, base, locales: data };
}
