import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { parse as parseYaml } from 'yaml';
import { selectBase } from '../bases.mjs';
import postcss from 'postcss';
import { escape, documentId, prepareTokens } from '../markdown.mjs';

const require = createRequire(import.meta.url);

export async function renderCards({ root, config, book, entries, appendix, level, language }) {
  const { document } = book;
  const cardRenderer = require(path.resolve(root, config.cards.renderer));
  const cardSchema = JSON.parse(await readFile(path.resolve(root, config.cards.schema), 'utf8'));
  const schema = { ...cardSchema, characterTypes: appendix.characterTypes ?? cardSchema.characterTypes };
  const base = parseYaml(await readFile(path.resolve(root, appendix.base), 'utf8'));
  const { rows, view } = selectBase(entries, base, appendix.view, language);
  if (!rows.length) throw new Error(`No cards selected by ${appendix.base}`);
  const hidden = new Set(Object.values(schema.fields).flat());
  const isCharacter = (source) => {
    const type = String(cardRenderer.getField(source.fields, schema.fields.type, '')).trim().toLowerCase();
    return schema.characterTypes.includes(type);
  };
  let html = '';
  async function cardHTML(row, character) {
    const source = row.note;
    const card = cardRenderer.createCardElements(document);
    const container = document.createElement('div');
    container.innerHTML = await book.render(source, prepareTokens(source), { toc: false, shift: 3 });
    const image = container.querySelector('img');
    if (image) {
      const cover = image.cloneNode(false);
      cover.className = 'nimora-cards-image';
      cover.removeAttribute('width');
      cover.removeAttribute('height');
      cover.removeAttribute('style');
      card.previewEl.append(cover);
      image.remove();
    }
    for (const paragraph of container.querySelectorAll('p')) {
      if (!paragraph.textContent.trim() && !paragraph.children.length) paragraph.remove();
    }
    if (!character) {
      for (const image of container.querySelectorAll('img')) image.remove();
      card.bodyEl.innerHTML = `<div class="nimora-cards-content markdown-rendered">${container.innerHTML}</div>`;
      for (const property of view.order ?? []) {
        if (property === 'file.name' || property.replace(/^note\./, '') === 'tags'
          || hidden.has(property.replace(/^note\./, ''))) continue;
        const value = row.value(property);
        if (value == null || value === '' || value === false) continue;
        const name = base.properties?.[property]?.displayName ?? property.replace(/^(note|formula)\./, '');
        card.propertiesEl.insertAdjacentHTML('beforeend', `<div class="bases-cards-property"><span class="bases-cards-label">${escape(name)}</span><span class="bases-cards-line">${escape(String(value))}</span></div>`);
      }
    }
    cardRenderer.updateCardLayout(card, source.fields, schema, source.basename, language);
    card.el.id = documentId(source.path);
    if (!character) return card.el.outerHTML;
    return `<article class="character-entry"><div class="character-sheet">${card.el.outerHTML}</div><div class="character-description">${container.innerHTML}</div></article>`;
  }

  const folders = new Map();
  for (const row of rows) {
    const folder = path.posix.dirname(row.note.path);
    if (!folders.has(folder)) folders.set(folder, []);
    folders.get(folder).push(row);
  }
  html += `<div class="nimora-cards${view.tintImages !== false ? ' tint-images' : ''}">`;
  for (const [folder, folderRows] of folders) {
    html += '<section class="card-group">';
    html += book.heading(Math.min(6, level + 1), path.posix.basename(folder), `${documentId(appendix.path)}-${documentId(folder)}`);
    let grid = false;
    for (const row of folderRows) {
      const character = isCharacter(row.note);
      if (!character && !grid) { html += '<div class="nimora-cards-grid">'; grid = true; }
      if (character && grid) { html += '</div>'; grid = false; }
      html += await cardHTML(row, character);
    }
    html += `${grid ? '</div>' : ''}</section>`;
  }
  html += '</div>';
  return html;
}

export async function decorations({ root, config }) {
  const css = postcss.parse(await readFile(path.resolve(root, config.cards.styles), 'utf8'));
  let accent;
  css.walkRules('.nimora-cards .nimora-cards-card', (rule) => {
    rule.walkDecls('--nimora-red', (decl) => { accent = decl.value; });
  });
  if (!accent) throw new Error('Card accent (--nimora-red) not found in the shared stylesheet');
  return `<svg class="nimora-cards-filter-defs" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><filter id="book-card-tint" color-interpolation-filters="sRGB"><feFlood flood-color="${escape(accent)}" result="accent"/><feBlend in="SourceGraphic" in2="accent" mode="multiply" result="tinted"/><feComposite in="tinted" in2="SourceGraphic" operator="in"/></filter></defs></svg>`;
}

