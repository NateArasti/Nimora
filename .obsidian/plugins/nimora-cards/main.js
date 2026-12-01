const { BasesView, Component, Keymap, ListValue, MarkdownRenderer, Plugin, parsePropertyId, setIcon } = require("obsidian");

const VIEW_TYPE = "nimora-cards";
const LIGHT_THEME_ACCENT = "#6f1d1b";
const RANK_MODIFIERS = { F: -6, E: -4, D: -2, C: 0, B: 2, A: 4, S: 6 };
let nextTintId = 0;

class GalleryView extends BasesView {
  constructor(controller, parentEl) {
    super(controller);
    this.type = VIEW_TYPE;
    this.cards = new Map();
    this.disposed = false;
    this.containerEl = parentEl.createDiv({ cls: "nimora-cards bases-cards-container" });
    this.fontStyleEl = this.containerEl.createEl("style");
    const fontDirectory = `${this.app.vault.configDir}/themes/NimoraTheme/fonts`;
    this.fontStyleEl.textContent = [
      ["EBGaramond-Variable.ttf", "normal"],
      ["EBGaramond-Italic-Variable.ttf", "italic"],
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
    const active = new Set();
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
          if (type !== "formula" && ["Тип", "Type", "Имя", "Name", "Ранг", "Rank", "Количество", "Count", "Большая карточка", "Large Card", "noTint"].includes(name)) {
            continue;
          }
          if (name === "tags" && type !== "formula") {
            const tags = value instanceof ListValue
              ? Array.from({ length: value.length() }, (_, index) => value.get(index))
              : [value];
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
      this.containerEl.createDiv({ cls: "nimora-cards-empty", text: "Нет заметок для отображения." });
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
    const el = this.containerEl.ownerDocument.createElement("article");
    el.className = "nimora-cards-card bases-cards-item";
    el.dataset.path = file.path;
    el.tabIndex = 0;
    el.setAttribute("role", "link");
    const faceEl = el.createDiv({ cls: "nimora-cards-face" });
    const detailsEl = faceEl.createDiv({ cls: "nimora-cards-details" });
    const headerEl = detailsEl.createDiv({ cls: "nimora-cards-header" });
    const rankEl = headerEl.createDiv({ cls: "nimora-cards-box nimora-cards-rank" });
    const rankLabelEl = rankEl.createDiv({ cls: "nimora-cards-field-label" });
    const rankValueEl = rankEl.createDiv({ cls: "nimora-cards-field-value" });
    const titleEl = headerEl.createDiv({ cls: "nimora-cards-box nimora-cards-title", text: file.basename });
    const counterEl = headerEl.createDiv({ cls: "nimora-cards-box nimora-cards-counter" });
    const statsEl = detailsEl.createDiv({ cls: "nimora-cards-stats" });
    const attributesEl = detailsEl.createDiv({ cls: "nimora-cards-attributes" });
    const portraitEl = faceEl.createDiv({ cls: "nimora-cards-portrait" });
    const previewEl = portraitEl.createDiv({ cls: "nimora-cards-preview" });
    const descriptionEl = faceEl.createDiv({ cls: "nimora-cards-box nimora-cards-description" });
    const descriptionContentEl = descriptionEl.createDiv({ cls: "nimora-cards-description-content" });
    const propertiesEl = descriptionContentEl.createDiv({ cls: "nimora-cards-properties" });
    const bodyEl = descriptionContentEl.createDiv({ cls: "nimora-cards-body" });
    const tagsEl = el.createDiv({ cls: "nimora-cards-tags" });
    tagsEl.hidden = true;
    const card = { file, el, faceEl, previewEl, portraitEl, titleEl, rankEl, rankLabelEl, rankValueEl,
      counterEl, descriptionEl, descriptionContentEl, propertiesEl, bodyEl, statsEl, attributesEl, tagsEl, version: 0, rendered: false,
      mtime: file.stat.mtime, component: null };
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
    const get = (ru, en, fallback = "—") => fields[ru] ?? fields[en] ?? fallback;
    const character = ["персонаж", "character"].includes(String(get("Тип", "Type", "")).trim().toLowerCase());
    const russian = fields["Тип"] != null;
    const large = !character && get("Большая карточка", "Large Card", false) === true;
    const rank = get("Ранг", "Rank", "");
    const rawCount = get("Количество", "Count", "");
    const count = String(rawCount).trim() === "" ? 1 : rawCount;
    const showRank = String(rank).trim() !== "";
    const hasDescription = !character && Boolean(card.propertiesEl.textContent.trim() || card.bodyEl.textContent.trim()
      || card.bodyEl.querySelector("table, hr, svg, canvas, video, audio, iframe"));
    card.el.toggleClass("is-wide", character || large);
    card.el.toggleClass("is-character", character);
    card.el.toggleClass("has-description", hasDescription);
    card.el.toggleClass("no-rank", !showRank);
    card.el.dataset.language = russian ? "ru" : "en";
    card.el.style.setProperty("--nimora-design-width", character || large ? 520 : 252);
    card.rankEl.hidden = !showRank;
    card.counterEl.hidden = character;
    card.descriptionEl.hidden = !hasDescription;
    card.statsEl.hidden = !character;
    card.attributesEl.hidden = !character;
    card.rankLabelEl.hidden = !character;
    card.rankLabelEl.textContent = russian ? "РАНГ" : "RANK";
    card.rankValueEl.textContent = String(rank);
    card.counterEl.textContent = character ? "" : `x${count}`;
    card.titleEl.textContent = String(get("Имя", "Name", card.file.basename));
    card.el.setAttribute("aria-label", card.titleEl.textContent);
    card.titleEl.title = card.titleEl.textContent;
    card.statsEl.empty();
    card.attributesEl.empty();
    if (!character) return;

    const stats = [
      ["ОЗ", "HP", `${get("ОЗ", "HP")} / ${get("Максимум ОЗ", "Maximum HP")}`],
      ["ВРЕМЕННОЕ ОЗ", "TEMP HP", get("Временное ОЗ", "Temporary HP")],
      ["КОСТЬ ХИТОВ", "HIT DIE", get("Кость Хитов", "Hit Die")],
      ["УРОВЕНЬ ОЗ", "HP LVL", get("Уровень ОЗ", "HP Level")],
      ["ИСТОЩЕНИЕ", "EXHAUSTION", `${get("Истощение", "Exhaustion")} / ${get("Шаг Истощения", "Exhaustion Step")}`],
      ["СЗ", "DR", get("СЗ", "DR")],
      ["СКОРОСТЬ", "SPEED", get("Скорость", "Speed")],
      ["ИНИЦИАТИВА", "INITIATIVE", get("Инициатива", "Initiative")],
    ];
    for (const [ru, en, value] of stats) {
      this.createStat(card.statsEl, russian ? ru : en, value, en.toLowerCase().replaceAll(" ", "-"));
    }
    const attributes = [["Тело", "Body"], ["Разум", "Mind"], ["Воля", "Will"],
      ["Ловкость", "Agility"], ["Интуиция", "Intuition"], ["Влияние", "Influence"]];
    for (const [ru, en] of attributes) {
      const value = get(ru, en);
      const attribute = card.attributesEl.createDiv({ cls: "nimora-cards-attribute" });
      this.createStat(attribute, (russian ? ru : en).toUpperCase(), value);
      const normalized = String(value).trim().toUpperCase().replace("С", "C").replace("А", "A").replace("В", "B").replace("Е", "E");
      const modifier = RANK_MODIFIERS[normalized];
      attribute.createDiv({ cls: "nimora-cards-modifier", text: modifier == null ? "—" : modifier > 0 ? `+${modifier}` : String(modifier) });
    }
  }

  createStat(parent, label, value, field) {
    const stat = parent.createDiv({ cls: "nimora-cards-box nimora-cards-stat" });
    if (field) stat.dataset.field = field;
    stat.setAttribute("aria-label", `${label}: ${value}`);
    stat.createDiv({ cls: "nimora-cards-field-label", text: label });
    stat.createDiv({ cls: "nimora-cards-field-value", text: String(value) });
    return stat;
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
      card.bodyEl.setText("Не удалось загрузить предпросмотр.");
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
}

module.exports = class NimoraCardsPlugin extends Plugin {
  onload() {
    this.registerBasesView(VIEW_TYPE, {
      name: "Nimora Cards",
      icon: "lucide-gallery-horizontal-end",
      factory: (controller, containerEl) => new GalleryView(controller, containerEl),
      options: () => [
        { type: "slider", key: "cardSize", displayName: "Ширина маленькой карточки", min: 160, max: 600, step: 10, default: 252 },
        { type: "toggle", key: "tintImages", displayName: "Окрашивать изображения акцентным цветом светлой темы", default: true },
      ],
    });
  }
};
