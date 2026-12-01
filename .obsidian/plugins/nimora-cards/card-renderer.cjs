function element(parent, tag, className, text) {
  const el = parent.ownerDocument.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = String(text);
  parent.append(el);
  return el;
}

function createCardElements(document) {
  const el = document.createElement("article");
  el.className = "nimora-cards-card bases-cards-item";
  const faceEl = element(el, "div", "nimora-cards-face");
  const detailsEl = element(faceEl, "div", "nimora-cards-details");
  const headerEl = element(detailsEl, "div", "nimora-cards-header");
  const rankEl = element(headerEl, "div", "nimora-cards-box nimora-cards-rank");
  const rankLabelEl = element(rankEl, "div", "nimora-cards-field-label");
  const rankValueEl = element(rankEl, "div", "nimora-cards-field-value");
  const titleEl = element(headerEl, "div", "nimora-cards-box nimora-cards-title");
  const counterEl = element(headerEl, "div", "nimora-cards-box nimora-cards-counter");
  const statsEl = element(detailsEl, "div", "nimora-cards-stats");
  const attributesEl = element(detailsEl, "div", "nimora-cards-attributes");
  const portraitEl = element(faceEl, "div", "nimora-cards-portrait");
  const previewEl = element(portraitEl, "div", "nimora-cards-preview");
  const descriptionEl = element(faceEl, "div", "nimora-cards-box nimora-cards-description");
  const descriptionContentEl = element(descriptionEl, "div", "nimora-cards-description-content");
  const propertiesEl = element(descriptionContentEl, "div", "nimora-cards-properties");
  const bodyEl = element(descriptionContentEl, "div", "nimora-cards-body");
  const tagsEl = element(el, "div", "nimora-cards-tags");
  tagsEl.hidden = true;
  return { el, faceEl, previewEl, portraitEl, titleEl, rankEl, rankLabelEl, rankValueEl,
    counterEl, descriptionEl, descriptionContentEl, propertiesEl, bodyEl, statsEl, attributesEl, tagsEl };
}

function getField(fields, aliases, fallback = "—") {
  for (const key of aliases) if (fields[key] != null) return fields[key];
  return fallback;
}

function createStat(parent, label, value, field) {
  const stat = element(parent, "div", "nimora-cards-box nimora-cards-stat");
  if (field) stat.dataset.field = field;
  stat.setAttribute("aria-label", `${label}: ${value}`);
  element(stat, "div", "nimora-cards-field-label", label);
  element(stat, "div", "nimora-cards-field-value", value);
  return stat;
}

function updateCardLayout(card, fields, schema, basename, language) {
  const get = (key, fallback) => getField(fields, schema.fields[key], fallback);
  language ??= fields[schema.languageField] != null ? "ru" : "en";
  const label = (labels) => labels[language] ?? labels.en ?? Object.values(labels)[0];
  const character = schema.characterTypes.includes(String(get("type", "")).trim().toLowerCase());
  const large = !character && get("large", false) === true;
  const rank = get("rank", "");
  const rawCount = get("count", "");
  const count = String(rawCount).trim() === "" ? 1 : rawCount;
  const showRank = String(rank).trim() !== "";
  const hasDescription = !character && Boolean(card.propertiesEl.textContent.trim() || card.bodyEl.textContent.trim()
    || card.bodyEl.querySelector("table, hr, svg, canvas, video, audio, iframe"));
  for (const [name, value] of Object.entries({ "is-wide": character || large, "is-character": character,
    "has-description": hasDescription, "no-rank": !showRank, "no-tint": get("noTint", false) === true })) {
    card.el.classList.toggle(name, value);
  }
  card.el.dataset.language = language;
  card.el.style.setProperty("--nimora-design-width", character || large ? 520 : 252);
  card.rankEl.hidden = !showRank;
  card.counterEl.hidden = character;
  card.descriptionEl.hidden = !hasDescription;
  card.statsEl.hidden = !character;
  card.attributesEl.hidden = !character;
  card.rankLabelEl.hidden = !character;
  card.rankLabelEl.textContent = label(schema.rankLabel);
  card.rankValueEl.textContent = String(rank);
  card.counterEl.textContent = character ? "" : `x${count}`;
  card.titleEl.textContent = String(get("name", basename));
  card.el.setAttribute("aria-label", card.titleEl.textContent);
  card.titleEl.title = card.titleEl.textContent;
  card.statsEl.replaceChildren();
  card.attributesEl.replaceChildren();
  if (!character) return;
  for (const stat of schema.stats) {
    createStat(card.statsEl, label(stat.labels), stat.fields.map((keys) => getField(fields, keys)).join(" / "), stat.id);
  }
  for (const attr of schema.attributes) {
    const value = getField(fields, attr.fields);
    const attribute = element(card.attributesEl, "div", "nimora-cards-attribute");
    createStat(attribute, label(attr.labels), value);
    const normalized = [...String(value).trim().toUpperCase()].map((c) => schema.rankAliases[c] ?? c).join("");
    const modifier = schema.modifiers[normalized];
    element(attribute, "div", "nimora-cards-modifier", modifier == null ? "—" : modifier > 0 ? `+${modifier}` : modifier);
  }
}

module.exports = { createCardElements, updateCardLayout, getField };
