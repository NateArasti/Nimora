import MarkdownIt from 'markdown-it';
import texmath from 'markdown-it-texmath';
import katex from 'katex';
import { createMarkdown } from './markdown.js';
import schema from '../../.generated/card-schema.json';
import backs from '../../.generated/card-backs.json';

const markdown = createMarkdown({ MarkdownIt, texmath, katex }, { html: false, breaks: true }, { throwOnError: false });
markdown.disable('image');
for (const key of ['math_inline','math_inline_double','math_block','math_block_eqno']) {
  const render = markdown.renderer.rules[key];
  if (render) markdown.renderer.rules[key] = (tokens, index, ...args) => `<span data-formula="${markdown.utils.escapeHtml(tokens[index].content)}" data-display="${key !== 'math_inline'}" contenteditable="false">${render(tokens,index,...args)}</span>`;
}
export { fitCards } from './fit.js';
export const escape = (value = '') => markdown.utils.escapeHtml(String(value));
export const cardSchema = schema;
export const defaultStyle = { scale: 1, backTheme: 'light', radius: 0, frame: 1, tint: false };
export const cardElements = (card) => ({ showDescription: card.elements?.showDescription ?? card.style?.showDescription ?? true, showRank: card.type === 'character' || (card.elements?.showRank ?? card.style?.showRank ?? true), showCount: card.elements?.showCount ?? card.style?.showCount ?? true });
export const fieldValue = (fields, aliases, fallback = '—') => aliases.map((key) => fields?.[key]).find((value) => value != null && value !== '') ?? fallback;
export function isLarge(card) {
  return card.type === 'character' || card.large === true;
}
export function dimensions(card, style = defaultStyle) {
  const large = isLarge(card), width = (large ? 130 : 63) * Number(style.scale ?? 1);
  return { width, height: width * 352 / (large ? 520 : 252), large };
}
export function prepareCustomCard(card) {
  return { ...card, html: markdown.render(card.markdown || '') };
}

function renderUtilityFace(card, artwork, style) {
  const [x, y, width, height] = artwork.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const units = width / dimensions(card, style).width;
  const frame = Number(style.frame) * units;
  const radius = Number(style.radius) * units;
  const bounds = `x="${x}" y="${y}" width="${width}" height="${height}"`;
  const border = `<rect x="${x + frame / 2}" y="${y + frame / 2}" width="${width - frame}" height="${height - frame}" rx="${Math.max(0, radius - frame / 2)}" fill="none" stroke="#432818" stroke-width="${frame}"/>`;
  let svg = artwork.replace(/<rect\b[^>]*\/>/, `<rect ${bounds} fill="#E1D1B5"/>`);
  if (style.tint) {
    svg = svg.replace(/((?:fill|stroke)=")#([\da-f]{6})"/gi, (_, attribute, hex) => {
      const color = hex.match(/../g).map((channel, index) => Math.round(parseInt(channel, 16) * .82 + [111, 29, 27][index] * .18).toString(16).padStart(2, '0'));
      return `${attribute}#${color.join('')}"`;
    });
  }
  svg = svg.replace(/<(?:text|tspan)\b[^>]*>/g, (tag) => {
    const italic = /\bfont-style="italic"/.test(tag);
    const bold = /\bfont-weight="(?:bold|[7-9]00)"/.test(tag);
    if (!italic && !bold) return tag;
    return tag.replace(/\sfill="[^"]*"/, '').replace(/^<\w+/, `$& fill="${italic ? '#703a20' : '#6f1d1b'}"`);
  });
  svg = svg.replace(/(<svg\b[^>]*>)([\s\S]*)(<\/svg>)/, `$1<defs><clipPath id="utility-corners"><rect ${bounds} rx="${radius}"/></clipPath></defs><g clip-path="url(#utility-corners)">$2${border}</g>$3`);
  return `<div class="card-artwork" aria-hidden="true">${scopeSvgIds(svg, 'art')}</div>`;
}

function scopeSvgIds(svg, name) {
  const prefix = `${name}-${crypto.randomUUID()}-`;
  return svg.replace(/\bid="([^"]+)"/g, (_,id) => `id="${prefix}${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_,id) => `url(#${prefix}${id})`);
}

export function renderCard(card, style, { editable = false } = {}) {
  if (card.type === 'utility') return renderUtilityFace(card, card.frontSvg, style);
  const large = isLarge(card);
  const character = card.type === 'character';
  const locale = card.locale || 'ru';
  const fields = card.fields || {};
  const countKey = schema.fields.count.find((key) => Object.hasOwn(fields,key));
  const count = countKey ? fields[countKey] : '';
  const elements = cardElements(card);
  const body = card.html || markdown.render(card.markdown || '');
  const bodyHTML = editable ? body : body.replace(/<\/?a\b[^>]*>/gi, '');
  const edit = (key, label) => editable ? ` contenteditable="plaintext-only" data-edit="${escape(key)}" role="textbox" aria-label="${escape(label)}" spellcheck="false"` : '';
  const stat = (label, value, field = '', content = escape(value)) => `<div class="nimora-cards-box nimora-cards-stat" data-field="${field}"><div class="nimora-cards-field-label">${escape(label)}</div><div class="nimora-cards-field-value">${content}</div></div>`;
  const stats = character ? schema.stats.map((s) => stat(s.labels[locale], '', s.id, s.fields.map((aliases, i) => `<span${edit(`stat:${aliases[0]}`,`${s.labels[locale]}${s.fields.length > 1 ? ` ${i + 1}` : ''}`)}>${escape(fieldValue(fields, aliases, ''))}</span>`).join(' / '))).join('') : '';
  const attrs = character ? schema.attributes.map((a) => {
    const value = fieldValue(fields, a.fields, '');
    const normalized = [...String(value).toUpperCase()].map((c) => schema.rankAliases[c] || c).join('');
    const mod = schema.modifiers[normalized];
    return `<div class="nimora-cards-attribute" data-attribute="${a.fields[0]}">${stat(a.labels[locale], value, '', `<span${edit(`stat:${a.fields[0]}`,a.labels[locale])}>${escape(editable && value === '—' ? '' : value)}</span>`)}<div class="nimora-cards-modifier">${mod == null ? '' : mod > 0 ? `+${mod}` : mod}</div></div>`;
  }).join('') : '';
  const tintId = `tint-${crypto.randomUUID()}`;
  const tinted = style.tint;
  const image = `<div class="nimora-cards-portrait"><div class="nimora-cards-preview">${card.image ? `<img class="nimora-cards-image" src="${escape(card.image)}" alt="" draggable="false" style="object-position:${Number(card.imageX ?? 50)}% ${Number(card.imageY ?? 50)}% !important;${tinted ? `filter:url(#${tintId})` : ''}" />` : ''}</div></div>`;
  const properties = (card.properties || []).map((property) => `<div class="bases-cards-property"><span class="bases-cards-label">${escape(property.label)}</span><span class="bases-cards-line"${edit(`stat:${property.key}`,property.label)}>${escape(Object.hasOwn(fields,property.key) ? fields[property.key] : property.value)}</span></div>`).join('');
  const unitsPerMM = (large ? 520 : 252) / ((large ? 130 : 63) * Number(style.scale ?? 1));
  const hasDescription = !character && elements.showDescription;
  const showRank = elements.showRank, showCount = !character && elements.showCount;
  return `<article class="game-card nimora-cards-card${large ? ' is-wide' : ''}${character ? ' is-character' : ''}${hasDescription ? ' has-description' : ''}${showRank ? '' : ' no-rank'}${showCount ? '' : ' no-counter'}${hasDescription && !bodyHTML.trim() && !properties ? ' empty-description' : ''}" data-language="${locale}" style="--nimora-design-width:${large ? 520 : 252};--corner:${Number(style.radius) * unitsPerMM};--frame:${Number(style.frame) * unitsPerMM};${!large && card.descriptionHeight ? `--description-height:${Math.max(60,Math.min(170,Number(card.descriptionHeight)))}` : ''}">
    ${tinted ? `<svg class="nimora-cards-filter-defs" width="0" height="0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs><filter id="${tintId}" color-interpolation-filters="sRGB"><feFlood flood-color="#6f1d1b" result="accent"/><feBlend in="SourceGraphic" in2="accent" mode="multiply" result="tinted"/><feComposite in="tinted" in2="SourceGraphic" operator="in"/></filter></defs></svg>` : ''}
    <div class="nimora-cards-face"><div class="nimora-cards-details"><div class="nimora-cards-header">${showRank ? `<div class="nimora-cards-box nimora-cards-rank">${character ? `<div class="nimora-cards-field-label">${schema.rankLabel[locale]}</div>` : ''}<div class="nimora-cards-field-value"><span class="card-text-field"${edit('rank',schema.rankLabel[locale])}>${escape(card.rank)}</span></div></div>` : ''}<div class="nimora-cards-box nimora-cards-title"><span class="card-text-field"${edit('name',locale === 'ru' ? 'Название' : 'Name')}>${escape(card.name)}</span></div>${showCount ? `<div class="nimora-cards-box nimora-cards-counter"><span class="card-text-field"${edit(`stat:${schema.fields.count[0]}`,locale === 'ru' ? 'Количество' : 'Quantity')}>${escape(count)}</span></div>` : ''}</div>
    ${character ? `<div class="nimora-cards-stats">${stats}</div><div class="nimora-cards-attributes">${attrs}</div>` : ''}</div>${image}${hasDescription ? `<div class="nimora-cards-box nimora-cards-description"><div class="nimora-cards-description-content nimora-cards-content">${properties ? `<div class="nimora-cards-properties">${properties}</div>` : ''}<div class="nimora-cards-body"${editable ? ` contenteditable="true" data-edit="markdown" role="textbox" aria-multiline="true" aria-label="${locale === 'ru' ? 'Описание' : 'Description'}"` : ''}>${bodyHTML}</div></div></div>` : ''}
    </div></article>`;
}


export function renderBack(card, style = defaultStyle) {
  if (card.type === 'utility' && card.backSvg) return renderUtilityFace(card, card.backSvg, style);
  const large = isLarge(card);
  const theme = style.backTheme === 'dark' ? 'dark' : 'light';
  const width = large ? 520 : 252, height = 352;
  const units = width / ((large ? 130 : 63) * Number(style.scale ?? 1));
  const frame = Number(style.frame) * units, corner = Number(style.radius) * units;
  const svg = backs[theme+':'+(large?'big':'small')]
    .replace(/<svg\b/, '<svg class="card-back" aria-hidden="true"')
    .replace(/<rect\b[^>]*\bstroke="[^"]+"[^>]*\/>/, (rect) => rect
      .replace(/\b(x|y|width|height|stroke-width)="[^"]*"/g, (_,key) => key+'="'+({x:frame/2,y:frame/2,width:width-frame,height:height-frame,'stroke-width':frame}[key])+'"')
      .replace('/>', ' rx="'+Math.max(0,corner-frame/2)+'"/>'))
    .replace(/(<clipPath[^>]*>\s*<rect\b)/, '$1 rx="'+corner+'"');
  return scopeSvgIds(svg, 'back');
}
