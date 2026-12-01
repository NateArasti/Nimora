import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import MarkdownIt from 'markdown-it';
import texmath from 'markdown-it-texmath';
import katex from 'katex';
import { parse as parseYaml } from 'yaml';

export const markdown = new MarkdownIt({ html: true }).use(texmath, {
  engine: katex, delimiters: ['dollars', 'brackets'],
  katexOptions: { output: 'html', strict: 'ignore', throwOnError: true },
});
export const escape = markdown.utils.escapeHtml;
export const slash = (value) => value.split(path.sep).join('/');
export const slug = (value) => value.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
export const documentId = (file) => `doc-${createHash('sha256').update(file).digest('hex').slice(0, 12)}`;
export const plainText = (token) => (token.children ?? []).map((child) => child.type === 'image' ? '' : child.content).join('');

export function localTarget(href, source) {
  if (/^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith('//')) return null;
  const [file, ...fragments] = href.split('#');
  return { path: file ? slash(path.normalize(path.join(path.dirname(source), decodeURIComponent(file)))) : source,
    fragment: decodeURIComponent(fragments.join('#')) };
}

export async function discover(root, folder) {
  const files = [];
  for (const entry of await readdir(path.resolve(root, folder), { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const file = slash(path.join(folder, entry.name));
    if (entry.isDirectory()) files.push(...await discover(root, file));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(file);
  }
  return files;
}

export async function readNote(root, file) {
  const raw = (await readFile(path.resolve(root, file), 'utf8')).replace(/^\uFEFF/, '');
  const frontmatter = raw.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/);
  const content = frontmatter ? raw.slice(frontmatter[0].length) : raw;
  const withoutComments = (value) => value.replace(/%%[\s\S]*?%%/g, '');
  return { path: file, basename: path.basename(file, '.md'), fields: frontmatter ? parseYaml(frontmatter[1]) ?? {} : {},
    body: withoutComments(content),
    bodyWithoutNavigation: withoutComments(content.replace(/%%\s*Begin Waypoint\s*%%[\s\S]*?%%\s*End Waypoint\s*%%/g, '')) };
}

export function prepareTokens(note, options = {}) {
  let tokens = markdown.parse(note.body, {});
  if (options.stripLeadingToc && tokens[0]?.type === 'heading_open') {
    const end = tokens.findIndex((token, index) => index > 3 && token.type === 'bullet_list_close' && token.level === 0);
    const list = tokens.slice(3, end + 1);
    const linkList = list[0]?.type === 'bullet_list_open'
      && list.filter((token) => token.type === 'inline')
        .every((token) => token.children?.some((child) => child.type === 'link_open' && child.attrGet('href').startsWith('#')));
    if (linkList && end !== -1) tokens = tokens.slice(end + 1);
    else throw new Error(`Leading table of contents not recognized: ${note.path}. Set stripLeadingToc: false if it was removed.`);
    if (tokens[0]?.type === 'hr') tokens.shift();
  }
  if (options.stripFirstImage) {
    const first = tokens.findIndex((token) => token.type === 'inline');
    if (first !== -1 && tokens[first].children?.some((child) => child.type === 'image')) {
      tokens[first].children = tokens[first].children.filter((child) => child.type !== 'image');
      if (!tokens[first].children.length && tokens[first - 1]?.type === 'paragraph_open') tokens.splice(first - 1, 3);
    }
  }
  return tokens;
}

export function indexLinks(note) {
  const tokens = markdown.parse(note.body, {});
  const links = [];
  for (const token of tokens) {
    if (token.type !== 'inline' || token.level < 2) continue;
    const children = token.children ?? [];
    for (let i = 0; i < children.length; i++) {
      if (children[i].type !== 'link_open') continue;
      const target = localTarget(children[i].attrGet('href'), note.path);
      if (!target?.path.endsWith('.md')) continue;
      let title = '';
      for (let j = i + 1; j < children.length && children[j].type !== 'link_close'; j++) title += children[j].content;
      links.push({ ...target, title });
    }
  }
  return links;
}

export function stripNavigation(note) {
  if (note.bodyWithoutNavigation !== note.body) return markdown.parse(note.bodyWithoutNavigation, {});
  const tokens = markdown.parse(note.body, {});
  const result = [];
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    if (!['bullet_list_open', 'ordered_list_open'].includes(token.type) || token.level !== 0) {
      result.push(token);
      continue;
    }
    const end = tokens.findIndex((item, offset) => offset > index && item.level === 0 && item.type === token.type.replace('_open', '_close'));
    const block = tokens.slice(index, end + 1);
    const inlines = block.filter((item) => item.type === 'inline');
    if (inlines.length && inlines.every((item) => {
      const children = item.children?.filter((child) => child.type !== 'text' || child.content.trim());
      return children?.[0]?.type === 'link_open' && children.at(-1)?.type === 'link_close'
        && localTarget(children[0].attrGet('href'), note.path)?.path.endsWith('.md');
    })) {
      index = end;
      continue;
    }
    result.push(token);
  }
  return result;
}

export class BookMarkdown {
  constructor(root, document, language) {
    this.root = root;
    this.document = document;
    this.language = language;
    this.headings = [];
    this.included = new Set();
    this.aliases = new Map();
    this.assets = new Map();
  }

  async asset(file) {
    if (this.assets.has(file)) return this.assets.get(file);
    const extension = path.extname(file).toLowerCase();
    const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
      '.webp': 'image/webp', '.gif': 'image/gif', '.ttf': 'font/ttf', '.woff2': 'font/woff2' }[extension];
    if (!mime) throw new Error(`Unsupported asset type: ${file}`);
    const data = `data:${mime};base64,${(await readFile(path.resolve(this.root, file))).toString('base64')}`;
    this.assets.set(file, data);
    return data;
  }

  heading(level, title, id, toc = true) {
    if (toc) this.headings.push({ level, title, id });
    return `<h${level} id="${escape(id)}">${escape(title)}</h${level}>`;
  }

  async render(note, tokens = prepareTokens(note), { shift = 0, toc = true, expand } = {}) {
    this.included.add(note.path);
    const used = new Map();
    let result = '';
    let chunk = [];
    const flush = async () => {
      if (!chunk.length) return;
      const container = this.document.createElement('div');
      container.innerHTML = markdown.renderer.render(chunk, markdown.options, {});
      for (const image of container.querySelectorAll('img')) {
        const target = localTarget(image.getAttribute('src') ?? '', note.path);
        if (target) image.setAttribute('src', await this.asset(target.path));
        image.removeAttribute('loading');
      }
      for (const link of container.querySelectorAll('a[href]')) {
        const target = localTarget(link.getAttribute('href'), note.path);
        if (target) {
          link.dataset.targetPath = target.path;
          link.dataset.targetFragment = target.fragment;
          link.removeAttribute('href');
        }
      }
      result += container.innerHTML;
      chunk = [];
    };
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (token.type !== 'heading_open') { chunk.push(token); continue; }
      await flush();
      const inline = tokens[i + 1];
      const title = plainText(inline);
      const base = slug(title);
      const occurrence = used.get(base) ?? 0;
      used.set(base, occurrence + 1);
      const sourceSlug = occurrence ? `${base}-${occurrence}` : base;
      const id = `${documentId(note.path)}-${sourceSlug}`;
      this.aliases.set(`${note.path}#${sourceSlug}`, id);
      const level = Math.min(6, Number(token.tag.slice(1)) + shift);
      if (toc) this.headings.push({ level, title, id });
      token.tag = `h${level}`;
      token.attrSet('id', id);
      tokens[i + 2].tag = token.tag;
      const children = inline.children?.filter((child) => child.type !== 'text' || child.content.trim());
      const headingLink = children?.[0]?.type === 'link_open' && children.at(-1)?.type === 'link_close'
        && children.filter((child) => child.type === 'link_open').length === 1;
      let expansion;
      if (headingLink && expand) {
        const target = localTarget(children[0].attrGet('href'), note.path);
        expansion = target && await expand(target.path, level);
        if (expansion != null) {
          inline.children = inline.children.filter((child) => !['link_open', 'link_close'].includes(child.type));
          if (expansion.startOnNewPage) token.attrJoin('class', 'new-page');
        }
      }
      chunk.push(token, inline, tokens[i + 2]);
      await flush();
      if (expansion != null) result += expansion.html;
      i += 2;
    }
    await flush();
    return result;
  }

  resolveLinks(container) {
    for (const link of container.querySelectorAll('a[data-target-path]')) {
      const target = link.dataset.targetPath;
      const fragment = link.dataset.targetFragment;
      const alias = this.aliases.get(`${target}#${slug(fragment)}`);
      if (this.included.has(target)) {
        if (fragment && !alias) throw new Error(`Heading link not found: ${target}#${fragment}`);
        link.setAttribute('href', `#${alias ?? documentId(target)}`);
      } else {
        throw new Error(`Linked document is not included in the book: ${target}`);
      }
      delete link.dataset.targetPath;
      delete link.dataset.targetFragment;
    }
  }
}
