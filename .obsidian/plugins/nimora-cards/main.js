const { BasesView, Component, Keymap, ListValue, MarkdownRenderer, Plugin, parsePropertyId, setIcon } = require("obsidian");

const VIEW_TYPE = "nimora-cards";
let nextTintId = 0;

class GalleryView extends BasesView {
  constructor(controller, parentEl) {
    super(controller);
    this.type = VIEW_TYPE;
    this.cards = new Map();
    this.disposed = false;
    this.containerEl = parentEl.createDiv({ cls: "nimora-cards bases-cards-container" });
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
    const width = this.getSize("cardSize", 240, 160, 600);
    const height = this.getSize("previewHeight", 180, 80, 600);
    this.containerEl.style.setProperty("--nimora-cards-width", `${width}px`);
    this.containerEl.style.setProperty("--nimora-cards-preview-height", `${height}px`);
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
        card.titleEl.textContent = file.basename;
        this.updateCardTint(card);
        card.propertiesEl.empty();
        for (const property of properties) {
          const value = entry.getValue(property);
          if (!value || !value.isTruthy()) continue;
          const row = card.propertiesEl.createDiv({ cls: "bases-cards-property" });
          row.createSpan({ cls: "bases-cards-label", text: this.config.getDisplayName(property) });
          const { type, name } = parsePropertyId(property);
          if (name === "tags" && type !== "formula") {
            row.addClass("is-tags");
            const tagsEl = row.createDiv({ cls: "bases-cards-line nimora-cards-tags" });
            const tags = value instanceof ListValue
              ? Array.from({ length: value.length() }, (_, index) => value.get(index))
              : [value];
            for (const tag of tags) {
              if (tag.isTruthy()) tagsEl.createSpan({ cls: "nimora-cards-tag", text: tag.toString() });
            }
          } else {
            row.createSpan({ cls: "bases-cards-line", text: value.toString() });
          }
        }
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
    this.containerEl.replaceChildren(this.tintFilterEl, ...sections);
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
    flood.style.setProperty("flood-color", "hsl(var(--accent-h), var(--accent-s), var(--accent-l))");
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
    const previewEl = el.createDiv({ cls: "nimora-cards-preview bases-cards-cover" });
    const footer = el.createDiv({ cls: "nimora-cards-footer" });
    const titleEl = footer.createDiv({ cls: "bases-cards-property mod-title" }).createSpan({
      cls: "bases-cards-line",
      text: file.basename,
    });
    const propertiesEl = footer.createDiv({ cls: "nimora-cards-properties" });
    const card = { file, el, previewEl, titleEl, propertiesEl, version: 0, rendered: false, mtime: file.stat.mtime, component: null };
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

  updateCardTint(card) {
    const frontmatter = this.app.metadataCache.getFileCache(card.file)?.frontmatter;
    card.el.toggleClass("no-tint", frontmatter?.noTint === true);
  }

  refreshCard(card) {
    this.updateCardTint(card);
    this.clearCard(card);
    card.mtime = card.file.stat.mtime;
    card.previewEl.empty();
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
      const content = card.previewEl.createDiv({ cls: "nimora-cards-content markdown-rendered" });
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
      } else {
        card.previewEl.addClass("is-text");
        for (const input of content.querySelectorAll("input")) input.disabled = true;
        if (!content.textContent.trim() && !content.querySelector("svg, canvas, video, audio, iframe")) {
          card.previewEl.addClass("is-empty");
          content.setText("Пустая заметка");
        }
      }
    } catch (error) {
      if (stale()) return;
      card.previewEl.removeClass("is-image", "is-text");
      card.previewEl.addClass("is-empty");
      card.previewEl.setText("Не удалось загрузить предпросмотр.");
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
        { type: "slider", key: "cardSize", displayName: "Ширина карточек", min: 160, max: 600, step: 10, default: 240 },
        { type: "slider", key: "previewHeight", displayName: "Высота предпросмотра", min: 80, max: 600, step: 10, default: 180 },
        { type: "toggle", key: "tintImages", displayName: "Окрашивать изображения акцентным цветом", default: true },
      ],
    });
  }
};
