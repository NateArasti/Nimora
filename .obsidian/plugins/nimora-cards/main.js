var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// ../../.obsidian/plugins/nimora-cards/card-renderer.cjs
var require_card_renderer = __commonJS({
  "../../.obsidian/plugins/nimora-cards/card-renderer.cjs"(exports2, module2) {
    function element(parent, tag, className, text) {
      const el = parent.ownerDocument.createElement(tag);
      if (className) el.className = className;
      if (text != null) el.textContent = String(text);
      parent.append(el);
      return el;
    }
    function createCardElements2(document) {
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
      return {
        el,
        faceEl,
        previewEl,
        portraitEl,
        titleEl,
        rankEl,
        rankLabelEl,
        rankValueEl,
        counterEl,
        descriptionEl,
        descriptionContentEl,
        propertiesEl,
        bodyEl,
        statsEl,
        attributesEl,
        tagsEl
      };
    }
    function getField(fields, aliases, fallback = "\u2014") {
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
    function updateCardLayout2(card, fields, schema, basename, language) {
      const get = (key, fallback) => getField(fields, schema.fields[key], fallback);
      language ??= fields[schema.languageField] != null ? "ru" : "en";
      const label = (labels) => labels[language] ?? labels.en ?? Object.values(labels)[0];
      const character = schema.characterTypes.includes(String(get("type", "")).trim().toLowerCase());
      const large = !character && get("large", false) === true;
      const rank = get("rank", "");
      const rawCount = get("count", "");
      const count = String(rawCount).trim() === "" ? 1 : rawCount;
      const showRank = String(rank).trim() !== "";
      const hasDescription = !character && Boolean(card.propertiesEl.textContent.trim() || card.bodyEl.textContent.trim() || card.bodyEl.querySelector("table, hr, svg, canvas, video, audio, iframe"));
      for (const [name, value] of Object.entries({
        "is-wide": character || large,
        "is-character": character,
        "has-description": hasDescription,
        "no-rank": !showRank,
        "no-tint": get("noTint", false) === true
      })) {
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
        element(attribute, "div", "nimora-cards-modifier", modifier == null ? "\u2014" : modifier > 0 ? `+${modifier}` : modifier);
      }
    }
    module2.exports = { createCardElements: createCardElements2, updateCardLayout: updateCardLayout2, getField };
  }
});

// ../../.obsidian/plugins/nimora-cards/card-schema.json
var require_card_schema = __commonJS({
  "../../.obsidian/plugins/nimora-cards/card-schema.json"(exports2, module2) {
    module2.exports = {
      fields: {
        type: ["\u0422\u0438\u043F", "Type"],
        name: ["\u0418\u043C\u044F", "Name"],
        rank: ["\u0420\u0430\u043D\u0433", "Rank"],
        count: ["\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E", "Count"],
        large: ["\u0411\u043E\u043B\u044C\u0448\u0430\u044F \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430", "Large Card"],
        noTint: ["noTint"]
      },
      characterTypes: ["\u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436", "character"],
      languageField: "\u0422\u0438\u043F",
      rankLabel: { ru: "\u0420\u0410\u041D\u0413", en: "RANK" },
      rankAliases: { \u0421: "C", \u0410: "A", \u0412: "B", \u0415: "E" },
      modifiers: { F: -6, E: -4, D: -2, C: 0, B: 2, A: 4, S: 6 },
      stats: [
        { id: "hp", labels: { ru: "\u041E\u0417", en: "HP" }, fields: [["\u041E\u0417", "HP"], ["\u041C\u0430\u043A\u0441\u0438\u043C\u0443\u043C \u041E\u0417", "Maximum HP"]] },
        { id: "temp-hp", labels: { ru: "\u0412\u0420\u0415\u041C\u0415\u041D\u041D\u041E\u0415 \u041E\u0417", en: "TEMP HP" }, fields: [["\u0412\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0435 \u041E\u0417", "Temporary HP"]] },
        { id: "hit-die", labels: { ru: "\u041A\u041E\u0421\u0422\u042C \u0425\u0418\u0422\u041E\u0412", en: "HIT DIE" }, fields: [["\u041A\u043E\u0441\u0442\u044C \u0425\u0438\u0442\u043E\u0432", "Hit Die"]] },
        { id: "hp-lvl", labels: { ru: "\u0423\u0420\u041E\u0412\u0415\u041D\u042C \u041E\u0417", en: "HP LVL" }, fields: [["\u0423\u0440\u043E\u0432\u0435\u043D\u044C \u041E\u0417", "HP Level"]] },
        { id: "exhaustion", labels: { ru: "\u0418\u0421\u0422\u041E\u0429\u0415\u041D\u0418\u0415", en: "EXHAUSTION" }, fields: [["\u0418\u0441\u0442\u043E\u0449\u0435\u043D\u0438\u0435", "Exhaustion"], ["\u0428\u0430\u0433 \u0418\u0441\u0442\u043E\u0449\u0435\u043D\u0438\u044F", "Exhaustion Step"]] },
        { id: "dr", labels: { ru: "\u0421\u0417", en: "DR" }, fields: [["\u0421\u0417", "DR"]] },
        { id: "speed", labels: { ru: "\u0421\u041A\u041E\u0420\u041E\u0421\u0422\u042C", en: "SPEED" }, fields: [["\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u044C", "Speed"]] },
        { id: "initiative", labels: { ru: "\u0418\u041D\u0418\u0426\u0418\u0410\u0422\u0418\u0412\u0410", en: "INITIATIVE" }, fields: [["\u0418\u043D\u0438\u0446\u0438\u0430\u0442\u0438\u0432\u0430", "Initiative"]] }
      ],
      attributes: [
        { fields: ["\u0422\u0435\u043B\u043E", "Body"], labels: { ru: "\u0422\u0415\u041B\u041E", en: "BODY" } },
        { fields: ["\u0420\u0430\u0437\u0443\u043C", "Mind"], labels: { ru: "\u0420\u0410\u0417\u0423\u041C", en: "MIND" } },
        { fields: ["\u0412\u043E\u043B\u044F", "Will"], labels: { ru: "\u0412\u041E\u041B\u042F", en: "WILL" } },
        { fields: ["\u041B\u043E\u0432\u043A\u043E\u0441\u0442\u044C", "Agility"], labels: { ru: "\u041B\u041E\u0412\u041A\u041E\u0421\u0422\u042C", en: "AGILITY" } },
        { fields: ["\u0418\u043D\u0442\u0443\u0438\u0446\u0438\u044F", "Intuition"], labels: { ru: "\u0418\u041D\u0422\u0423\u0418\u0426\u0418\u042F", en: "INTUITION" } },
        { fields: ["\u0412\u043B\u0438\u044F\u043D\u0438\u0435", "Influence"], labels: { ru: "\u0412\u041B\u0418\u042F\u041D\u0418\u0415", en: "INFLUENCE" } }
      ]
    };
  }
});

// ../../.obsidian/plugins/nimora-cards/src/main.js
var { BasesView, Component, Keymap, ListValue, MarkdownRenderer, Plugin, parsePropertyId, setIcon } = require("obsidian");
var VIEW_TYPE = "nimora-cards";
var LIGHT_THEME_ACCENT = "#6f1d1b";
var { createCardElements, updateCardLayout } = require_card_renderer();
var cardSchema = require_card_schema();
var nextTintId = 0;
var GalleryView = class extends BasesView {
  constructor(controller, parentEl) {
    super(controller);
    this.type = VIEW_TYPE;
    this.cards = /* @__PURE__ */ new Map();
    this.disposed = false;
    this.containerEl = parentEl.createDiv({ cls: "nimora-cards bases-cards-container" });
    this.fontStyleEl = this.containerEl.createEl("style");
    const fontDirectory = `${this.app.vault.configDir}/themes/NimoraTheme/fonts`;
    this.fontStyleEl.textContent = [
      ["EBGaramond-Variable.ttf", "normal"],
      ["EBGaramond-Italic-Variable.ttf", "italic"]
    ].map(([file, style]) => {
      const url = this.app.vault.adapter.getResourcePath(`${fontDirectory}/${file}`);
      return `@font-face { font-family: "Nimora Cards EB Garamond"; src: url(${JSON.stringify(url)}); font-style: ${style}; font-weight: 400 800; font-display: swap; }`;
    }).join("\n");
    this.tintFilterEl = this.createTintFilter();
    const { IntersectionObserver } = parentEl.ownerDocument.defaultView;
    this.observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        this.observer.unobserve(entry.target);
        const card = this.cards.get(entry.target.dataset.path);
        if (card) void this.renderPreview(card);
      }
    }, { root: this.containerEl, rootMargin: "200px" });
    this.registerEvent(this.app.vault.on("modify", (file) => {
      const card = this.cards.get(file.path);
      if (card) this.refreshCard(card);
    }));
    this.registerEvent(this.app.metadataCache.on("changed", (file) => {
      const card = this.cards.get(file.path);
      if (card) this.refreshCard(card);
    }));
  }
  onDataUpdated() {
    if (this.disposed) return;
    const width = this.getSize("cardSize", 252, 160, 600);
    this.containerEl.style.setProperty("--nimora-cards-width", `${width}px`);
    this.containerEl.toggleClass("tint-images", this.config.get("tintImages") !== false);
    const scrollTop = this.containerEl.scrollTop;
    const active = /* @__PURE__ */ new Set();
    const sections = [];
    const properties = this.config.getOrder().filter((property) => property !== "file.name");
    const savedGroups = this.config.get("nimoraCardsCollapsedGroups");
    const collapsedGroups = new Set(Array.isArray(savedGroups) ? savedGroups : []);
    const groupProperty = this.config.get("groupBy")?.property ?? "";
    for (const group of this.data.groupedData) {
      const entries = group.entries.filter((entry) => entry.file.extension === "md");
      if (!entries.length) continue;
      const grouped = group.hasKey();
      const section = this.containerEl.ownerDocument.createElement(grouped ? "details" : "section");
      section.className = "nimora-cards-group bases-cards-group";
      if (grouped) {
        const groupId = JSON.stringify([groupProperty, group.key.constructor.type, group.key.toString()]);
        section.open = !collapsedGroups.has(groupId);
        const heading = section.createEl("summary", { cls: "bases-group-heading" });
        setIcon(heading.createSpan({ cls: "nimora-cards-group-toggle" }), "chevron-right");
        heading.createSpan({ cls: "bases-group-value", text: group.key.toString() });
        section.addEventListener("toggle", () => {
          if (this.disposed || !section.isConnected || collapsedGroups.has(groupId) === !section.open) return;
          if (section.open) collapsedGroups.delete(groupId);
          else collapsedGroups.add(groupId);
          this.config.set("nimoraCardsCollapsedGroups", [...collapsedGroups]);
        });
      }
      const grid = section.createDiv({ cls: "nimora-cards-grid" });
      for (const entry of entries) {
        const file = entry.file;
        active.add(file.path);
        let card = this.cards.get(file.path);
        if (!card) {
          card = this.createCard(file);
          this.cards.set(file.path, card);
        }
        this.updateCardTint(card);
        card.propertiesEl.empty();
        card.tagsEl.empty();
        for (const property of properties) {
          const value = entry.getValue(property);
          if (!value || !value.isTruthy()) continue;
          const { type, name } = parsePropertyId(property);
          if (type !== "formula" && ["\u0422\u0438\u043F", "Type", "\u0418\u043C\u044F", "Name", "\u0420\u0430\u043D\u0433", "Rank", "\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E", "Count", "\u0411\u043E\u043B\u044C\u0448\u0430\u044F \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430", "Large Card", "noTint"].includes(name)) {
            continue;
          }
          if (name === "tags" && type !== "formula") {
            const tags = value instanceof ListValue ? Array.from({ length: value.length() }, (_, index) => value.get(index)) : [value];
            for (const tag of tags) {
              if (tag.isTruthy()) card.tagsEl.createSpan({ cls: "nimora-cards-tag", text: tag.toString() });
            }
          } else {
            const row = card.propertiesEl.createDiv({ cls: "bases-cards-property" });
            row.createSpan({ cls: "bases-cards-label", text: this.config.getDisplayName(property) });
            row.createSpan({ cls: "bases-cards-line", text: value.toString() });
          }
        }
        card.tagsEl.hidden = card.tagsEl.childElementCount === 0;
        this.updateCardLayout(card);
        grid.append(card.el);
        if (card.mtime !== file.stat.mtime) this.refreshCard(card);
        if (!card.rendered) this.observer.observe(card.el);
      }
      sections.push(section);
    }
    for (const [path, card] of this.cards) {
      if (active.has(path)) continue;
      this.observer.unobserve(card.el);
      this.clearCard(card);
      this.cards.delete(path);
    }
    this.containerEl.replaceChildren(this.fontStyleEl, this.tintFilterEl, ...sections);
    if (!sections.length) {
      this.containerEl.createDiv({ cls: "nimora-cards-empty", text: "\u041D\u0435\u0442 \u0437\u0430\u043C\u0435\u0442\u043E\u043A \u0434\u043B\u044F \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F." });
    }
    this.containerEl.scrollTop = scrollTop;
  }
  getSize(key, fallback, min, max) {
    const value = Number(this.config.get(key));
    return Number.isFinite(value) && value > 0 ? Math.max(min, Math.min(max, value)) : fallback;
  }
  createTintFilter() {
    const namespace = "http://www.w3.org/2000/svg";
    const createSvg = (tag) => this.containerEl.ownerDocument.createElementNS(namespace, tag);
    const svg = createSvg("svg");
    svg.classList.add("nimora-cards-filter-defs");
    svg.setAttribute("aria-hidden", "true");
    const defs = createSvg("defs");
    const filter = createSvg("filter");
    filter.id = `nimora-cards-tint-${++nextTintId}`;
    filter.setAttribute("color-interpolation-filters", "sRGB");
    const flood = createSvg("feFlood");
    flood.setAttribute("flood-color", LIGHT_THEME_ACCENT);
    flood.setAttribute("result", "accent");
    const blend = createSvg("feBlend");
    blend.setAttribute("in", "SourceGraphic");
    blend.setAttribute("in2", "accent");
    blend.setAttribute("mode", "multiply");
    blend.setAttribute("result", "tinted");
    const composite = createSvg("feComposite");
    composite.setAttribute("in", "tinted");
    composite.setAttribute("in2", "SourceGraphic");
    composite.setAttribute("operator", "in");
    filter.append(flood, blend, composite);
    defs.append(filter);
    svg.append(defs);
    this.containerEl.style.setProperty("--nimora-cards-image-filter", `url("#${filter.id}")`);
    return svg;
  }
  createCard(file) {
    const card = {
      ...createCardElements(this.containerEl.ownerDocument),
      file,
      version: 0,
      rendered: false,
      mtime: file.stat.mtime,
      component: null
    };
    const { el } = card;
    el.dataset.path = file.path;
    el.tabIndex = 0;
    el.setAttribute("role", "link");
    const open = (event) => {
      if (event.button !== 0 && event.button !== 1) return;
      event.preventDefault();
      event.stopPropagation();
      void this.app.workspace.openLinkText(file.path, "", Keymap.isModEvent(event));
    };
    el.addEventListener("click", open, true);
    el.addEventListener("auxclick", open, true);
    el.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      void this.app.workspace.openLinkText(file.path, "", Keymap.isModEvent(event));
    });
    return card;
  }
  updateCardLayout(card) {
    const fields = this.app.metadataCache.getFileCache(card.file)?.frontmatter ?? {};
    updateCardLayout(card, fields, cardSchema, card.file.basename);
  }
  updateCardTint(card) {
    const frontmatter = this.app.metadataCache.getFileCache(card.file)?.frontmatter;
    card.el.toggleClass("no-tint", frontmatter?.noTint === true);
  }
  refreshCard(card) {
    this.updateCardTint(card);
    this.clearCard(card);
    card.mtime = card.file.stat.mtime;
    card.previewEl.empty();
    card.bodyEl.empty();
    this.updateCardLayout(card);
    card.previewEl.removeClass("is-image", "is-text", "is-empty");
    card.rendered = false;
    this.observer.observe(card.el);
  }
  clearCard(card) {
    card.version++;
    if (card.component) {
      this.removeChild(card.component);
      card.component = null;
    }
  }
  async renderPreview(card) {
    if (this.disposed || card.rendered) return;
    card.rendered = true;
    const version = card.version;
    const component = this.addChild(new Component());
    card.component = component;
    const stale = () => this.disposed || version !== card.version;
    try {
      const source = await this.app.vault.cachedRead(card.file);
      if (stale()) return;
      const body = source.replace(/^\uFEFF?---[ \t]*\r?\n[\s\S]*?\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/, "");
      const content = card.bodyEl.createDiv({ cls: "nimora-cards-content markdown-rendered" });
      content.inert = true;
      await MarkdownRenderer.render(this.app, body, content, card.file.path, component);
      if (stale()) return;
      const image = content.querySelector("img");
      if (image) {
        const cover = image.cloneNode(false);
        cover.removeAttribute("width");
        cover.removeAttribute("height");
        cover.removeAttribute("style");
        cover.className = "nimora-cards-image";
        cover.loading = "lazy";
        cover.draggable = false;
        card.previewEl.addClass("is-image");
        card.previewEl.replaceChildren(cover);
      }
      for (const imageEl of content.querySelectorAll("img, .image-embed")) imageEl.remove();
      for (const paragraph of content.querySelectorAll("p")) {
        if (!paragraph.textContent.trim() && !paragraph.children.length) paragraph.remove();
      }
      for (const input of content.querySelectorAll("input")) input.disabled = true;
      card.bodyEl.replaceChildren(content);
      this.updateCardLayout(card);
    } catch (error) {
      if (stale()) return;
      card.previewEl.removeClass("is-image", "is-text");
      card.previewEl.addClass("is-empty");
      card.bodyEl.setText("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440.");
      this.updateCardLayout(card);
      console.error("Nimora Cards:", card.file.path, error);
    }
  }
  onunload() {
    this.disposed = true;
    this.observer.disconnect();
    for (const card of this.cards.values()) this.clearCard(card);
    this.cards.clear();
    this.containerEl.remove();
  }
};
module.exports = class NimoraCardsPlugin extends Plugin {
  onload() {
    this.registerBasesView(VIEW_TYPE, {
      name: "Nimora Cards",
      icon: "lucide-gallery-horizontal-end",
      factory: (controller, containerEl) => new GalleryView(controller, containerEl),
      options: () => [
        { type: "slider", key: "cardSize", displayName: "\u0428\u0438\u0440\u0438\u043D\u0430 \u043C\u0430\u043B\u0435\u043D\u044C\u043A\u043E\u0439 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438", min: 160, max: 600, step: 10, default: 252 },
        { type: "toggle", key: "tintImages", displayName: "\u041E\u043A\u0440\u0430\u0448\u0438\u0432\u0430\u0442\u044C \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F \u0430\u043A\u0446\u0435\u043D\u0442\u043D\u044B\u043C \u0446\u0432\u0435\u0442\u043E\u043C \u0441\u0432\u0435\u0442\u043B\u043E\u0439 \u0442\u0435\u043C\u044B", default: true }
      ]
    });
  }
};
