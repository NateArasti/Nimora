import '../styles/cards.css';
import { t as translate, types, customTypes } from '../lib/i18n.js';
import { renderCard, defaultStyle, dimensions, isLarge, fitCards, renderBack, escape, prepareCustomCard, cardSchema, cardElements } from '../lib/cards.js';
import { openStorage, getCollections, putCollection, removeCollection, getSetting, putSetting, downloadFile, fileDataUrl, portableImage } from '../lib/storage.js';
import { editableMarkdown } from '../lib/editable.js';
import { defaultPrint, layoutPrint } from '../lib/packing.js';
import { icon } from '../lib/icons.js';

const locale = document.body.dataset.locale;
const base = document.body.dataset.base;
const t = (key) => translate(key, locale);
const app = document.querySelector('[data-assets-app]');
const $ = (selector, root = document) => root.querySelector(selector);
const typeFilter = $('#type-filter');
const printForm = $('#print-settings');
const id = () => crypto.randomUUID();
const dialogs = Object.fromEntries(['card-viewer','card-editor','collection-dialog','print-card-dialog','assets-help'].map((name) => [name, $(`#${name}`)]));
for (const dialog of Object.values(dialogs)) dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
let standard, collections = [], selectedId = 'standard', filter = 'all', query = '', view = 'library';
let printSettings = { ...defaultPrint }, selection = [], draft = null, editorCollection = null;
let printLayout;
let statusTimer;
const tabScroll = new Map();
let printControlsScroll = 0;
const tabKey = () => view === 'library' ? `library:${selectedId}` : view;
const restoreTabScroll = () => requestAnimationFrame(() => scrollTo({top:tabScroll.get(tabKey())||0,behavior:'instant'}));
const appearance = () => ({ ...defaultStyle, ...printSettings.appearance });
const effectiveStyle = (current, card) => ({ ...defaultStyle, tint: current?.id === 'standard' && card.type !== 'utility' && !card.noTint });
const printStyle = (entry) => ({ ...appearance(), ...entry.appearance });
const entryDefaults = (collectionId,card) => collectionId === 'standard' && card.type !== 'utility' ? {tint:!card.noTint} : {};
function collectionCard(card) {
  const {style,tags,...content}=card;
  return prepareCustomCard({...content,elements:cardElements(card),descriptionHeight:Number(card.descriptionHeight??style?.descriptionHeight??0),noTint:true});
}
let resizeFrame, settingsWrite = Promise.resolve();
const allCollections = () => [standard, ...collections].filter(Boolean);
const collection = () => allCollections().find((c) => c.id === selectedId) || standard;
const cardById = (collectionId, cardId) => allCollections().find((c) => c.id === collectionId)?.cards.find((card) => card.id === cardId);

function status(message = '', error = false) {
  const host = $('#asset-status');
  host.textContent = message;
  host.classList.toggle('error-message', error);
  clearTimeout(statusTimer);
  if (message && !error) statusTimer = setTimeout(() => { host.textContent = ''; }, 3000);
}
function showDialog(name, html) {
  const dialog = dialogs[name];
  $('[data-dialog-content]', dialog).innerHTML = html;
  const title = $('h2', dialog);
  if (title) { title.id = `${name}-title`; dialog.setAttribute('aria-labelledby', title.id); }
  if (!dialog.open) dialog.showModal();
  return dialog;
}
function heading(title) {
  return `<header class="dialog-heading"><h2>${escape(title)}</h2><button type="button" class="button button-quiet icon-button" data-action="close-dialog" aria-label="${t('close')}" title="${t('close')}">${icon('close', base)}</button></header>`;
}
function option(value, label, selected) { return `<option value="${escape(value)}"${String(value) === String(selected) ? ' selected' : ''}>${escape(label)}</option>`; }
function field(label, name, value, { type = 'text', min, max, step, wide = false } = {}) {
  return `<label class="field${wide ? ' field-wide' : ''}"><span>${escape(label)}</span><input class="input input-sm" name="${escape(name)}" type="${type}" value="${escape(value)}"${min != null ? ` min="${min}"` : ''}${max != null ? ` max="${max}"` : ''}${step != null ? ` step="${step}"` : ''}${name === 'name' ? ' required maxlength="160"' : ''}></label>`;
}
function check(label, name, value, toggle = false) {
  return `<label class="check-field"><input class="${toggle ? 'toggle' : 'checkbox checkbox-sm'}"${toggle ? ' role="switch"' : ''} type="checkbox" name="${name}"${value ? ' checked' : ''}>${escape(label)}</label>`;
}
function select(label, name, entries, value) {
  return `<label class="field"><span>${escape(label)}</span><select class="select select-sm" name="${name}">${entries.map(([key,label]) => option(key,label,value)).join('')}</select></label>`;
}
async function saveCollection(next) {
  if (next.id === 'standard') throw new Error('Read-only collection');
  await putCollection(next);
  const index = collections.findIndex((c) => c.id === next.id);
  if (index < 0) collections.push(next); else collections[index] = next;
  printLayout = undefined;
}
function updatePrintCount() {
  $('#print-count').textContent = selection.reduce((n, item) => n + item.quantity, 0);
}
function persistPrint() {
  printLayout = undefined;
  const snapshot = structuredClone({ selection, settings: printSettings });
  settingsWrite = settingsWrite.catch(() => {}).then(() => putSetting('print', snapshot));
  settingsWrite.catch(() => status(t('storageError'), true));
  updatePrintCount();
}
function renderCollections() {
  $('#collection-list').innerHTML = allCollections().map((c) => `<li><button type="button" data-collection="${escape(c.id)}" class="${c.id === selectedId ? 'is-active' : ''}" aria-pressed="${c.id === selectedId}">${icon('folder', base)}<span>${escape(c.name)}</span><small class="count-badge">${c.cards.length}</small></button></li>`).join('');
}
function renderLibrary() {
  const current = collection();
  if (!current) return;
  const custom = current.id !== 'standard';
  typeFilter.querySelector('[value=utility]').hidden = custom;
  if (custom && filter === 'utility') typeFilter.value = filter = 'all';
  renderCollections();
  const heading = $('#collection-heading');
  $('h2', heading).textContent = current.name;
  for (const button of heading.querySelectorAll('[data-custom-collection]')) button.hidden = !custom;
  heading.hidden = false;
  renderLibraryCards();
}
function updateLibraryPrintCounts() {
  const quantities = new Map(selection.filter((entry) => entry.collectionId === selectedId).map((entry) => [entry.cardId, entry.quantity]));
  for (const badge of $('#library-content').querySelectorAll('[data-card-count]')) {
    const quantity = quantities.get(badge.parentElement.dataset.add) || 0;
    badge.textContent = quantity;
    badge.hidden = !quantity;
  }
}
function renderLibraryCards() {
  const current = collection();
  if (!current) return;
  const readOnly = current.id === 'standard';
  const search = query.toLocaleLowerCase(locale);
  const cards = current.cards.filter((card) => (filter === 'all' || card.type === filter) && card.name.toLocaleLowerCase(locale).includes(search));
  $('#library-content').innerHTML = types.map((type) => {
    const group = cards.filter((card) => card.type === type);
    if (!group.length) return '';
    return `<section class="library-group" data-type="${type}"><header class="library-group-heading"><h3>${t(type)} <span class="count-badge">${group.length}</span></h3></header><div class="library-grid">${group.map((card) => {
      const style = effectiveStyle(current, card);
      const cardId = escape(card.id);
      const cardName = escape(card.name || t('newCard'));
      return `<div class="asset-entry${isLarge(card) ? ' is-wide' : ''}">
        <button class="asset-open" data-open="${cardId}" aria-label="${t('view')}: ${cardName}">${renderCard(card, style)}</button>
        <div class="asset-actions">
          <button class="button button-small" data-add="${cardId}">${icon('plus', base)}<span>${t('add')}</span> <span class="count-badge" data-card-count hidden></span></button>
          ${card.type === 'utility' ? '' : `<button class="button button-small" ${readOnly ? 'data-copy' : 'data-edit'}="${cardId}">${icon(readOnly ? 'copy' : 'edit', base)}<span>${t(readOnly ? 'copyShort' : 'edit')}</span></button>`}
        </div>
      </div>`;
    }).join('')}</div></section>`;
  }).join('') || `<p class="empty-state">${t(current.cards.length ? 'noResults' : 'empty')}</p>`;
  updateLibraryPrintCounts();
  requestAnimationFrame(() => fitCards($('#library-content')));
}
function setView(next) {
  if (next === view) return;
  tabScroll.set(tabKey(),scrollY);
  if(view==='print') printControlsScroll=$('.print-controls-content')?.scrollTop||0;
  view = next;
  $('#library-workspace').hidden = view !== 'library';
  $('#print-workspace').hidden = view !== 'print';
  app.querySelectorAll('[data-view]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.view === view);
  });
  if (view === 'print') {
    if (printLayout === undefined) {
      renderPrintSelection();
      renderPrintPages();
    } else requestAnimationFrame(() => fitCards($('#print-pages')));
    $('.print-controls-content').scrollTop = printControlsScroll;
  } else {
    updateLibraryPrintCounts();
    requestAnimationFrame(() => fitCards($('#library-content')));
  }
  restoreTabScroll();
}
function collectionDialog(action, cardId) {
  const current = collection();
  let form;
  if (action === 'copy') {
    const card = current.cards.find((card) => card.id === cardId);
    if (!customTypes.includes(card?.type)) return;
    form = `<label class="field"><span>${t('copyTarget')}</span><select class="select" name="target">${collections.map((c) => option(c.id,c.name,collections[0]?.id)).join('')}<option value="new">${t('newCollection')}</option></select></label>${field(t('collectionName'),'name',t('newCollection'))}`;
  } else form = field(t('collectionName'),'name',action === 'rename' ? current.name : '');
  if (action === 'copy' && !collections.length) form = `<input type="hidden" name="target" value="new">${field(t('collectionName'),'name',t('newCollection'))}`;
  showDialog('collection-dialog', `${heading(t(action === 'rename' ? 'rename' : action === 'copy' ? 'copy' : 'newCollection'))}<form id="collection-form" data-operation="${action}" data-card="${escape(cardId || '')}">${form}<div class="editor-actions"><button type="button" class="button" data-action="close-dialog">${t('cancel')}</button><button class="button" type="submit">${t('save')}</button></div></form>`);
  const target = $('#collection-form select[name=target]');
  const name = $('#collection-form [name=name]');
  if (target) {
    const update = () => { name.closest('label').hidden = target.value !== 'new'; name.disabled = target.value !== 'new'; };
    target.addEventListener('change',update); update(); target.focus();
  } else name.focus();
}
function viewer(cardId) {
  const current = collection();
  const card = current.cards.find((card) => card.id === cardId);
  if (!card) return;
  const style = effectiveStyle(current, card), large = isLarge(card);
  let dragging = null, rotationX = 0, rotationY = 0;
  const dialog = showDialog('card-viewer', `<button class="viewer-close" data-action="close-dialog" aria-label="${t('close')}">×</button><div class="card-stage"><div class="card-interaction${large ? ' is-wide' : ''}" tabindex="0" role="button" aria-label="${escape(card.name)}" aria-describedby="viewer-hint"><div class="card-rotor"><div class="card-side card-obverse">${renderCard(card, style)}</div><div class="card-side card-reverse">${renderBack(card,style)}</div></div></div></div><p class="viewer-hint" id="viewer-hint">${t('viewerHint')}</p>`);
  dialog.setAttribute('aria-label',card.name||t('newCard'));
  const rotor = $('.card-rotor', dialog), interaction = $('.card-interaction',dialog);
  const rotate = () => { rotor.style.transform = `rotateX(${rotationX}deg) rotateY(${rotationY}deg)`; };
  const flip = () => {
    rotationY += 180;
    rotor.style.transition = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : 'transform .4s ease';
    rotate();
    setTimeout(() => { rotor.style.transition = ''; }, 400);
  };
  interaction.addEventListener('pointerdown', (event) => {
    if (event.button && event.button !== 0) return;
    event.preventDefault();
    dragging = { x: event.clientX, y: event.clientY, rx: rotationX, ry: rotationY, pointerId: event.pointerId };
    interaction.setPointerCapture(event.pointerId);
    interaction.focus({ preventScroll: true });
  });
  interaction.addEventListener('pointermove', (event) => {
    if (!dragging || dragging.pointerId !== event.pointerId) return;
    rotationY = dragging.ry + (event.clientX - dragging.x) * .65;
    rotationX = Math.max(-75,Math.min(75,dragging.rx - (event.clientY - dragging.y) * .4));
    rotate();
  });
  interaction.addEventListener('pointerup', (event) => {
    if (dragging && Math.hypot(event.clientX - dragging.x,event.clientY - dragging.y) < 4) flip();
    dragging = null;
  });
  interaction.addEventListener('pointercancel', () => { dragging = null; });
  interaction.addEventListener('lostpointercapture', () => { dragging = null; });
  interaction.addEventListener('keydown', (event) => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === ' ' || event.key === 'Enter') { flip(); return; }
    if (event.key === 'ArrowLeft') rotationY -= 15;
    if (event.key === 'ArrowRight') rotationY += 15;
    if (event.key === 'ArrowUp') rotationX = Math.max(-75,rotationX - 10);
    if (event.key === 'ArrowDown') rotationX = Math.min(75,rotationX + 10);
    rotate();
  });
  rotate();
  interaction.focus({preventScroll:true});
  requestAnimationFrame(() => fitCards(dialog));
}

dialogs['card-viewer'].addEventListener('click', (event) => {
  if (!event.target.closest('.card-interaction,.viewer-close')) dialogs['card-viewer'].close();
});

function appearanceControls(style, card) {
  return [
    ['scale',field(t('uniformScale'),'scale',style.scale,{type:'number',min:.25,max:3,step:.05})],
    ['backTheme',select(t('backTheme'),'backTheme',[['light',t('light')],['dark',t('dark')]],style.backTheme)],
    ['radius',field(t('radius'),'radius',style.radius,{type:'number',min:0,max:5,step:.25})],
    ['frame',field(t('frame'),'frame',style.frame,{type:'number',min:0,max:2,step:.05})],
    ['tint',check(t('tint'),'tint',style.tint)],
  ].filter(([key]) => key !== 'backTheme' || !card?.backSvg);
}
function descriptionHeightControls(card) {
  return `<div class="description-height-field" id="description-size"${cardElements(card).showDescription?'':' hidden'}>${check(t('autoHeight'),'descriptionAuto',!card.descriptionHeight,true)}${field(t('descriptionHeight'),'descriptionHeight',card.descriptionHeight||90,{type:'range',min:60,max:170,step:1})}<output>${card.descriptionHeight||t('autoHeight')}</output></div>`;
}
function syncDescriptionHeight() {
  const host=$('#description-size');if(!host)return;
  host.hidden=!cardElements(draft).showDescription;
  $('[name=descriptionHeight]',host).disabled=!draft.descriptionHeight;
  $('output',host).textContent=draft.descriptionHeight||t('autoHeight');
}
function visibilityFields(card) {
  const elements=cardElements(card);
  return (card.type==='character'?[]:['showRank','showCount','showDescription']).map((key)=>check(t(key),`element:${key}`,elements[key],true)).join('');
}
function overrideFields(style, overrides, card) {
  return appearanceControls(style, card).map(([key,html]) => {
    const own = Object.hasOwn(overrides,key);
    return `<div class="override-row">${check(t('customValue'),`override:${key}`,own)}<div>${html.replace(/<(input|select)\b/g,`<$1${own ? '' : ' disabled'}`)}</div></div>`;
  }).join('');
}
function renderEditor() {
  const current = allCollections().find((c) => c.id === editorCollection);
  const style = effectiveStyle(current,draft);
  const dialog = showDialog('card-editor', `${heading(t('editCard'))}<form id="card-form"><p class="editor-hint">${t('inlineHint')}</p><div class="editor-layout"><div class="editor-canvas"><div id="draft-preview"></div></div><aside class="editor-settings">${select(t('type'),'type',customTypes.map((type)=>[type,t(type)]),draft.type)}${draft.type!=='character'?select(t('size'),'format',[['small',t('small')],['big',t('big')]],draft.large?'big':'small'):''}${draft.type!=='character'?`<section class="settings-section"><h3>${t('visibility')}</h3>${visibilityFields(draft)}</section>`:''}${draft.type!=='character'&&!isLarge(draft)?descriptionHeightControls(draft):''}<section class="settings-section image-settings"><h3>${t('image')}</h3><input type="file" id="card-image" accept="image/png,image/jpeg,image/webp,image/gif" class="input input-sm" aria-label="${t('image')}"><button type="button" class="button button-small" data-action="remove-image">${t('removeImage')}</button><div class="form-grid"><label class="field"><span>X · %</span><input class="range" type="range" name="imageX" min="0" max="100" value="${draft.imageX??50}"></label><label class="field"><span>Y · %</span><input class="range" type="range" name="imageY" min="0" max="100" value="${draft.imageY??50}"></label></div></section></aside></div><p class="status-message error-message" id="editor-error" role="status"></p><div class="editor-actions">${current.cards.some((c)=>c.id===draft.id)?`<button type="button" class="button button-danger" data-action="delete-card">${t('delete')}</button>`:''}<button type="button" class="button" data-action="close-dialog">${t('cancel')}</button><button type="submit" class="button button-primary">${t('save')}</button></div></form>`);
  $('#card-form').addEventListener('input', (event) => {
    const control = event.target;
    if (control.dataset.edit) {
      const key = control.dataset.edit;
      if (key === 'markdown') draft.markdown = editableMarkdown(control);
      else if (key.startsWith('stat:')) {
        const canonical = key.slice(5);
        const aliases = [...Object.values(cardSchema.fields),...cardSchema.stats.flatMap((stat) => stat.fields),...cardSchema.attributes.map((attr) => attr.fields)].find((fields) => fields[0] === canonical) || [canonical];
        for (const alias of aliases) delete draft.fields[alias];
        draft.fields[canonical] = control.textContent.trim();
      } else draft[key] = control.textContent.replace(/\n/g,' ').trim();
      draft = prepareCustomCard(draft);
      const attr = control.closest('[data-attribute]');
      if (attr) {
        const rank = [...control.textContent.toUpperCase()].map((c) => cardSchema.rankAliases[c] || c).join('');
        const mod = cardSchema.modifiers[rank];
        $('.nimora-cards-modifier',attr).textContent = mod == null ? '' : mod > 0 ? `+${mod}` : mod;
      }
      fitCards($('#draft-preview'));updateEditorError();return;
    }
    if (!control.name || control.type === 'file' || !control.checkValidity()) return;
    if(control.name==='format') {draft.large=control.value==='big';renderEditor();return;}
    if(control.name==='descriptionAuto')draft.descriptionHeight=control.checked?0:90;
    else if(control.name.startsWith('element:'))draft.elements[control.name.slice(8)]=control.checked;
    else draft[control.name]=control.type==='range'?Number(control.value):control.value;
    if (control.name === 'type') { draft.large = draft.type === 'character';renderEditor();return; }
    syncDescriptionHeight();renderDraftPreview();
  });
  $('#card-form').addEventListener('keydown',(event) => {
    if (event.target.dataset.edit && event.target.dataset.edit !== 'markdown' && event.key === 'Enter') { event.preventDefault();event.target.blur(); }
  });
  $('#card-form').addEventListener('paste',(event) => {
    if (!event.target.dataset.edit) return;
    event.preventDefault();document.execCommand('insertText',false,event.clipboardData.getData('text/plain'));
  });
  $('#card-form').addEventListener('click',(event) => { if (event.target.closest('[contenteditable] a')) event.preventDefault(); });
  $('#card-image')?.addEventListener('change', async (event) => {
    const file = event.target.files[0], draftId = draft.id;
    if (!file) return;
    try {
      const data = await fileDataUrl(file);
      if (draft?.id !== draftId) return;
      draft.image = data;renderDraftPreview();
    } catch { $('#editor-error').textContent = t('loadError'); }
  });
  syncDescriptionHeight();renderDraftPreview();requestAnimationFrame(() => fitCards(dialog));
}
function updateEditorError() {
  $('#editor-error').textContent = $('#draft-preview [data-overflow]') ? t('overflow') : '';
}
function renderDraftPreview() {
  if (!draft) return;
  const style=effectiveStyle(allCollections().find((c)=>c.id===editorCollection),draft);
  const host = $('#draft-preview');
  host.classList.toggle('is-wide',isLarge(draft));
  host.innerHTML=renderCard(draft,style,{editable:true});
  fitCards(host);updateEditorError();
}
function editCard(cardId) {
  const current=collection();if(current.id==='standard')return;
  const card = cardId ? current.cards.find((card) => card.id === cardId) : null;
  if (cardId && !customTypes.includes(card?.type)) return;
  dialogs['card-viewer'].close();editorCollection=current.id;
  draft=card?structuredClone(card):{id:id(),type:customTypes.includes(filter)?filter:'item',name:'',rank:'',locale,markdown:'',image:'',fields:{},large:filter==='character'};
  draft=collectionCard(draft);renderEditor();
}
function assetsHelp() {
  showDialog('assets-help', `${heading(t('assetsHelp'))}<div class="help-content"><p>${t('assetsIntro')}</p><ol><li>${t('helpCollections')}</li><li>${t('helpEditing')}</li><li>${t('helpPrinting')}</li><li>${t('helpDuplex')}</li></ol><p>${t('local')}</p></div>`);
}

function showAssetsHelpOnFirstVisit() {
  const key = 'nimora-assets-help-seen';
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
  } catch { return; }
  assetsHelp();
}

function printItems() {
  return selection.flatMap((entry) => {
    const card = cardById(entry.collectionId, entry.cardId) || entry.card;
    const style = printStyle(entry);
    const item = { key: entry.key, card, style, ...dimensions(card, style) };
    return Array.from({ length: entry.quantity }, () => item);
  });
}
function sheetMarkup({ cards, reverse, marks }, paper) {
  const markup = cards.map((item) => {
    const { x, y, width, height, angle, boxWidth, boxHeight } = item;
    const transform = angle === 90 ? `translateX(${boxWidth / paper.width * 100}cqw) rotate(90deg)`
      : angle === -90 ? `translateY(${boxHeight / paper.width * 100}cqw) rotate(-90deg)`
      : angle === 180 ? 'translate(100%,100%) rotate(180deg)' : '';
    return `<div class="sheet-card" style="left:${x / paper.width * 100}%;top:${y / paper.height * 100}%;width:${width / paper.width * 100}%;height:${height / paper.height * 100}%;transform:${transform}">
      ${reverse ? renderBack(item.card, item.style) : renderCard(item.card, item.style)}
    </div>`;
  }).join('');
  const overlay = marks.length ? `<svg class="crop-overlay" viewBox="0 0 ${paper.width} ${paper.height}" fill="none" stroke="#555" stroke-width=".1" aria-hidden="true">
    <path d="${marks.map(([x1, y1, x2, y2]) => `M${x1} ${y1}L${x2} ${y2}`).join('')}"/>
  </svg>` : '';
  return `<div class="print-sheet${printSettings.monochrome ? ' is-monochrome' : ''}" style="aspect-ratio:${paper.width}/${paper.height}">${markup}${overlay}</div>`;
}
function updatePdfButton() {
  const button = $('#download-pdf');
  button.disabled = !printLayout?.sheets.length || button.hasAttribute('aria-busy');
}
function renderPrintPages() {
  const host = $('#print-pages');
  const summary = $('#print-summary');
  try {
    const { paper, sheets } = layoutPrint(printItems(), printSettings);
    $('#sheet-count').textContent = sheets.length;
    $('#pdf-page-count').textContent = sheets.length * (printSettings.backs ? 2 : 1);
    summary.hidden = false;
    host.innerHTML = sheets.map((sides, index) => `<section class="sheet-pair${sides.length === 1 ? ' single' : ''}">
      ${sides.map((side) => `<div><h3 class="sheet-label">${t('page')} ${index + 1} · ${t(side.reverse ? 'back' : 'front')}</h3>${sheetMarkup(side, paper)}</div>`).join('')}
    </section>`).join('') || `<p class="empty-state print-empty">${t('printEmpty')}</p>`;
    printLayout = { paper, sheets };
    requestAnimationFrame(() => fitCards(host));
  } catch (error) {
    printLayout = null;
    host.innerHTML = `<p class="error-message">${escape(error.message==='CARD_TOO_LARGE'?t('tooLarge'):error.message)}</p>`;
    summary.hidden = true;
  }
  updatePdfButton();
}
function printCardSettings(key) {
  const entry=selection.find((entry)=>entry.key===key);
  if(!entry)return;
  const card=cardById(entry.collectionId,entry.cardId)||entry.card;
  const dialog=showDialog('print-card-dialog',`${heading(t('cardSettings'))}<p class="print-card-name">${escape(card.name||t('newCard'))}</p><p class="setting-note">${t('overrideHint')}</p><form id="print-card-settings" class="form-grid"></form><div class="editor-actions"><button type="button" class="button" data-reset-print-style>${t('resetAppearance')}</button><button type="button" class="button button-primary" data-action="close-dialog">${t('done')}</button></div>`);
  const form=$('#print-card-settings');
  const render=()=>{form.innerHTML=overrideFields(printStyle(entry),entry.appearance,card);};
  render();
  form.addEventListener('submit',(event)=>event.preventDefault());
  form.addEventListener('input',(event)=>{
    const control=event.target;
    if(!control.name||!control.checkValidity())return;
    if(control.name.startsWith('override:')) {
      const key=control.name.slice(9);
      if(control.checked)entry.appearance[key]=printStyle(entry)[key];else delete entry.appearance[key];
      render();
    } else if(Object.hasOwn(defaultStyle,control.name)) {
      entry.appearance[control.name]=control.type==='checkbox'?control.checked:typeof defaultStyle[control.name]==='number'?Number(control.value):control.value;
    }
    persistPrint();renderPrintPages();
  });
  $('[data-reset-print-style]',dialog).addEventListener('click',()=>{entry.appearance=entryDefaults(entry.collectionId,card);persistPrint();render();renderPrintPages();});
}
function updateBackControls() {
  for (const control of printForm.querySelectorAll('.print-backs-options :is(input,select)')) control.disabled = !printSettings.backs;
}
function renderPrintSettings() {
  const s = printSettings;
  printForm.innerHTML = `
    ${select(t('paper'), 'paper', [['a4','A4'],['letter','Letter']], s.paper)}
    ${select(t('orientation'), 'orientation', [['portrait',t('portrait')],['landscape',t('landscape')]], s.orientation)}
    ${field(t('margin'),'margin',s.margin,{type:'number',min:3,max:40,step:.5})}
    ${field(t('gap'),'gap',s.gap,{type:'number',min:0,max:20,step:.5})}
    <div class="field-wide">${check(t('backs'),'backs',s.backs)}</div>
    <div class="print-backs-options field-wide">
      ${select(t('duplex'),'duplex',[['long',t('longEdge')],['short',t('shortEdge')]],s.duplex)}
      <div class="form-grid">${field(t('offsetX'),'offsetX',s.offsetX,{type:'number',min:-10,max:10,step:.1})}${field(t('offsetY'),'offsetY',s.offsetY,{type:'number',min:-10,max:10,step:.1})}</div>
    </div>
    ${appearanceControls(appearance()).map(([key,html])=>`<div${key==='tint'?' class="field-wide"':''}>${html}</div>`).join('')}
    <div class="print-flags field-wide">${check(t('crop'),'crop',s.crop)}${check(t('monochrome'),'monochrome',s.monochrome)}${check(t('rotate'),'rotate',s.rotate)}</div>`;
  updateBackControls();
}
function updatePrintSelectionState() {
  const empty = selection.length === 0;
  $('#print-selection').hidden = empty;
  $('#print-selection-empty').hidden = !empty;
  $('[data-action="clear-print"]').disabled = empty;
}
function renderPrintSelection() {
  $('#print-selection').innerHTML = selection.map((entry) => {
    const name = escape(cardById(entry.collectionId, entry.cardId)?.name || entry.card.name || t('newCard'));
    const key = escape(entry.key);
    return `<div class="print-selection-row">
      <span class="print-entry-name" title="${name}">${name}</span>
      <input class="input quantity-input" type="number" min="0" max="99" step="1" value="${entry.quantity}" data-quantity="${key}" aria-label="${t('copies')}: ${name}">
      <button type="button" class="button button-quiet icon-button" data-print-style="${key}" aria-label="${t('cardSettings')}: ${name}" title="${t('cardSettings')}">${icon('settings', base)}</button>
    </div>`;
  }).join('');
  updatePrintSelectionState();
}
async function exportCollection() {
  const current = collection();
  const result = {format:'nimora-collection',formatVersion:1,name:current.name,cards:structuredClone(current.cards)};
  for (const card of result.cards) { card.image = await portableImage(card.image); delete card.html; delete card.tags; delete card.style; if(card.fields) delete card.fields.tags; }
  downloadFile(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}),`${current.name.replace(/[<>:"/\\|?*]/g,'-')}.nimora.json`);
}
function importedCard(raw) {
  if (!raw || typeof raw.name!=='string' || !customTypes.includes(raw.type)) throw new Error('Invalid card');
  if (raw.image && !/^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,/i.test(raw.image)) throw new Error('Images must be embedded');
  return prepareCustomCard({id:id(),name:raw.name,type:raw.type,rank:String(raw.rank||''),locale:raw.locale==='en'?'en':'ru',markdown:String(raw.markdown||''),image:raw.image||'',fields:raw.fields&&typeof raw.fields==='object'?Object.fromEntries(Object.entries(raw.fields).filter(([key])=>key!=='tags')):{},properties:Array.isArray(raw.properties)?raw.properties.filter((property)=>typeof property.key==='string'&&typeof property.label==='string').map((property)=>({key:property.key,label:property.label,value:String(property.value??'')})):[],large:raw.large===true,descriptionHeight:Math.max(0,Math.min(170,Number(raw.descriptionHeight??0))),noTint:true,elements:cardElements(raw),imageX:Math.max(0,Math.min(100,Number(raw.imageX??50))),imageY:Math.max(0,Math.min(100,Number(raw.imageY??50)))});
}
async function runAction(action, button) {
  const current = collection();
  if (action==='close-dialog') { button.closest('dialog').close(); return; }
  if (action==='new-collection') return collectionDialog('create');
  if (action==='rename-collection' && current.id!=='standard') return collectionDialog('rename');
  if (action==='new-card') return editCard();
  if (action==='assets-help') return assetsHelp();
  if (action==='import') return $('#import-file').click();
  if (action==='export') return exportCollection();
  if (action==='remove-image' && draft) { draft.image=''; renderDraftPreview(); return; }
  if (action==='delete-collection' && current.id!=='standard' && confirm(t('collectionDelete'))) {
    await removeCollection(current.id);
    collections=collections.filter((c)=>c.id!==current.id);
    printLayout = undefined;
    selectedId='standard'; renderLibrary(); return;
  }
  if (action==='delete-card' && draft && confirm(t('cardDelete'))) {
    const target=allCollections().find((c)=>c.id===editorCollection);
    await saveCollection({...target,cards:target.cards.filter((card)=>card.id!==draft.id)});
    dialogs['card-editor'].close(); renderLibrary(); return;
  }
  if (action==='clear-print') {
    selection = [];
    persistPrint();
    renderPrintSelection();
    renderPrintPages();
    return;
  }
  if (action==='download-pdf') {
    if (!printLayout?.sheets.length || button.disabled) return;
    const layout = printLayout;
    const settings = { orientation: printSettings.orientation, monochrome: printSettings.monochrome };
    const progress = $('#pdf-status');
    button.setAttribute('aria-busy', 'true');
    updatePdfButton();
    try {
      const { createPdf } = await import('../lib/pdf.js');
      await createPdf(layout, settings, (page, total) => { progress.textContent = `${t('generating')} ${page}/${total}`; });
      progress.textContent = '';
    } catch (error) {
      progress.textContent = error.message === 'CARD_OVERFLOW' ? `${error.cause || t('newCard')}: ${t('overflow')}` : `${t('pdfError')} ${error.message}`;
    } finally {
      button.removeAttribute('aria-busy');
      updatePdfButton();
    }
  }
}

document.addEventListener('click', async (event) => {
  const button=event.target.closest('button');
  if (!button) return;
  try {
    if (button.dataset.printStyle) {printCardSettings(button.dataset.printStyle);return;}
    if (button.dataset.view) {setView(button.dataset.view);return;}
    if (button.dataset.collection) {tabScroll.set(tabKey(),scrollY);selectedId=button.dataset.collection;renderLibrary();restoreTabScroll();return;}
    if (button.dataset.open) {viewer(button.dataset.open);return;}
    if (button.dataset.edit) {editCard(button.dataset.edit);return;}
    if (button.dataset.copy) {collectionDialog('copy',button.dataset.copy);return;}
    if (button.dataset.add) {
      const current=collection(), card=current.cards.find((c)=>c.id===button.dataset.add);
      const key=`${current.id}:${card.id}`;
      const entry=selection.find((item)=>item.key===key);
      if (entry) entry.quantity=Math.min(99,entry.quantity+1);
      else selection.push({key,collectionId:current.id,cardId:card.id,card:structuredClone(card),appearance:entryDefaults(current.id,card),tintDefaultApplied:true,quantity:1});
      persistPrint();status(`${card.name} · ${t('added')}`);
      updateLibraryPrintCounts();
      return;
    }
    if (button.dataset.action) await runAction(button.dataset.action,button);
  } catch(error) {status(`${t('storageError')} ${error.message}`,true);}
});
document.addEventListener('submit', async (event) => {
  const form=event.target;
  if (!['collection-form','card-form'].includes(form.id)) return;
  event.preventDefault();
  const submit=$('[type=submit]',form);
  submit.disabled=true;
  try {
    if (form.id==='collection-form') {
      const data=new FormData(form), operation=form.dataset.operation;
      const name=String(data.get('name')||'').trim();
      let next;
      if (operation==='rename') next={...collection(),name};
      else if (operation==='copy' && data.get('target')!=='new') next=structuredClone(collections.find((c)=>c.id===data.get('target')));
      else next={id:id(),name,cards:[]};
      if (!next.name) return;
      if (operation==='copy') {
        const source=collection(), sourceCard=source.cards.find((c)=>c.id===form.dataset.card);
        if (!customTypes.includes(sourceCard?.type)) return;
        const copied=structuredClone(sourceCard);
        copied.id=id();copied.image=await portableImage(copied.image);copied.elements=cardElements(copied);delete copied.style;copied.noTint=true;
        next.cards.push(copied);
      }
      await saveCollection(next);selectedId=next.id;
      dialogs['collection-dialog'].close();dialogs['card-viewer'].close();renderLibrary();
    }
    if(form.id==='card-form') {
        const target=allCollections().find((c)=>c.id===editorCollection),saved=collectionCard({...draft,name:draft.name.trim()});
        const cards=target.cards.some((card)=>card.id===saved.id)?target.cards.map((card)=>card.id===saved.id?saved:card):[...target.cards,saved];
        await saveCollection({...target,cards});dialogs['card-editor'].close();renderLibrary();status(t('saved'));
    }
  } catch(error) {
    const host=$('#editor-error',form) || $('[data-form-error]',form);if(host)host.textContent=t('storageError');else status(t('storageError'),true);
  } finally {submit.disabled=false;}
});
$('#asset-search').addEventListener('input',(event)=>{query=event.target.value;renderLibraryCards();});
typeFilter.addEventListener('change',(event)=>{filter=event.target.value;renderLibraryCards();});
printForm.addEventListener('submit', (event) => event.preventDefault());
printForm.addEventListener('input', (event) => {
  const control = event.target;
  if (!control.name || !control.checkValidity()) return;
  const target = Object.hasOwn(defaultStyle, control.name) ? printSettings.appearance : printSettings;
  target[control.name] = control.type === 'checkbox' ? control.checked : control.type === 'number' ? Number(control.value) : control.value;
  if (control.name === 'backs') updateBackControls();
  persistPrint();
  renderPrintPages();
});
app.addEventListener('change',(event)=>{
  const input = event.target;
  if (!input.dataset.quantity) return;
  const quantity = Number(input.value);
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 99) { input.reportValidity(); return; }
  const index = selection.findIndex((entry) => entry.key === input.dataset.quantity);
  if (index < 0) return;
  if (quantity) {
    selection[index].quantity = quantity;
  } else {
    selection.splice(index, 1);
    input.closest('.print-selection-row').remove();
    updatePrintSelectionState();
  }
  persistPrint();
  renderPrintPages();
});
$('#import-file').addEventListener('change',async(event)=>{
  const file=event.target.files[0];if(!file)return;
  try {
    const data=JSON.parse(await file.text());
    if (data.format!=='nimora-collection'||data.formatVersion!==1||!Array.isArray(data.cards)||typeof data.name!=='string') throw new Error('Unknown collection format');
    let name=data.name, suffix=2;
    while(allCollections().some((c)=>c.name===name))name=`${data.name} (${suffix++})`;
    const next={id:id(),name,cards:data.cards.map(importedCard)};
    await saveCollection(next);selectedId=next.id;renderLibrary();status(t('imported'));
  } catch(error) {status(`${t('invalidImport')} ${error.message}`,true);}
  event.target.value='';
});
dialogs['card-editor'].addEventListener('close',()=>{draft=null;editorCollection=null;});
new ResizeObserver(([entry])=>{
  document.documentElement.style.setProperty('--assets-heading-height',`${entry.target.getBoundingClientRect().height}px`);
}).observe($('.page-heading'));
new ResizeObserver(()=>{
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => {
    fitCards(document);
    if (dialogs['card-editor'].open) updateEditorError();
  });
}).observe(app);

async function initialize() {
  try {
    const [response]=await Promise.all([fetch(`${base}data/${locale}.json`),openStorage()]);
    if (!response.ok) throw new Error('Catalog could not be loaded');
    const [cards,storedCollections,storedPrint]=await Promise.all([response.json(),getCollections(),getSetting('print')]);
    standard={id:'standard',name:t('standard'),cards};
    query=$('#asset-search').value;
    filter=typeFilter.value;
    collections=storedCollections.map(({styles,...c})=>({...c,cards:c.cards.map((card)=>collectionCard({...card,style:{...styles?.[card.type],...card.style}}))}));
    selection=(storedPrint?.selection||[]).map(({style,...entry})=>{
      const own=Object.fromEntries(Object.entries(entry.appearance||{}).filter(([key])=>Object.hasOwn(defaultStyle,key)));
      if (entry.card.type === 'utility' && entry.card.noTint === true) {
        delete own.tint;
        delete entry.card.noTint;
      }
      const defaults=entry.tintDefaultApplied?{}:entryDefaults(entry.collectionId,cardById(entry.collectionId,entry.cardId)||entry.card);
      return {...entry,appearance:{...defaults,...own},tintDefaultApplied:true};
    });
    const {theme: oldTheme, ...savedPrint} = storedPrint?.settings || {};
    const {backTheme: oldBack, ...settings}=savedPrint;
    printSettings={...defaultPrint,...settings,appearance:{...defaultStyle,...(['light','dark'].includes(oldBack || oldTheme)?{backTheme:oldBack || oldTheme}:{}),...Object.fromEntries(Object.entries(settings.appearance||{}).filter(([key])=>Object.hasOwn(defaultStyle,key)))}};
    printLayout = undefined;
    renderPrintSettings();
    updatePrintCount();
    renderLibrary();
    if (view === 'print') {
      renderPrintSelection();
      renderPrintPages();
    }
    await document.fonts.ready;fitCards(document);
  } catch(error) {
    $('#library-content').innerHTML=`<p class="empty-state">${t('loadError')}<br><button class="button" data-action="retry">${t('retry')}</button></p>`;
    status(`${t('loadError')} ${error.message}`,true);
  }
}
app.addEventListener('click',(event)=>{if(event.target.closest('[data-action=retry]'))initialize();});
initialize();
showAssetsHelpOnFirstVisit();
