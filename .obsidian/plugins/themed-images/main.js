const { AbstractInputSuggest, Notice, Plugin, PluginSettingTab, Setting, normalizePath } = require("obsidian");

const IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "gif", "svg", "webp", "avif", "bmp"]);

function vaultPath(value) {
  const path = value.trim().replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\/+/, "");
  return path ? normalizePath(path) : "";
}

function cssString(value) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/[\r\n\f]/g, "\\a ")}"`;
}

function resourceBase(value) {
  return value.split(/[?#]/, 1)[0];
}

class ImagePathSuggest extends AbstractInputSuggest {
  constructor(app, inputEl, onChoose) {
    super(app, inputEl);
    this.onChoose = onChoose;
    this.limit = 30;
  }

  getSuggestions(query) {
    const search = query.toLocaleLowerCase();
    return this.app.vault.getFiles()
      .filter((file) => IMAGE_EXTENSIONS.has(file.extension.toLowerCase()) && file.path.toLocaleLowerCase().includes(search))
      .sort((a, b) => a.path.localeCompare(b.path))
      .slice(0, this.limit);
  }

  renderSuggestion(file, element) {
    element.setText(file.path);
  }

  selectSuggestion(file) {
    this.setValue(file.path);
    this.onChoose(file.path);
    this.close();
  }
}

class ThemedImagesSettings extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.suggestions = [];
  }

  closeSuggestions() {
    for (const suggestion of this.suggestions) suggestion.close();
    this.suggestions = [];
  }

  display() {
    this.closeSuggestions();
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass("themed-images-settings");
    containerEl.createEl("p", {
      text: "Choose light and dark files for each image. A note can reference either variant using a normal Markdown image or wikilink embed. Paths are relative to the vault root."
    });

    new Setting(containerEl)
      .setName("Image pairs")
      .setDesc("If a file belongs to several enabled pairs, its first pair takes priority. A missing variant leaves the original image visible.")
      .addButton((button) => button.setButtonText("Add pair").setCta().onClick(() => {
        this.plugin.settings.pairs.push({
          id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
          name: "",
          enabled: true,
          lightPath: "",
          darkPath: ""
        });
        this.plugin.settingsChanged();
        this.display();
      }));

    this.plugin.settings.pairs.forEach((pair, index) => {
      const section = containerEl.createDiv({ cls: "themed-images-pair" });
      const heading = new Setting(section)
        .setName(pair.name || `Pair ${index + 1}`)
        .addToggle((toggle) => toggle.setValue(pair.enabled).setTooltip("Enable this pair").onChange((enabled) => {
          pair.enabled = enabled;
          this.plugin.settingsChanged();
        }))
        .addExtraButton((button) => button.setIcon("trash-2").setTooltip("Delete pair").onClick(() => {
          this.plugin.settings.pairs = this.plugin.settings.pairs.filter((entry) => entry !== pair);
          this.plugin.settingsChanged();
          this.display();
        }));

      new Setting(section).setName("Name").addText((text) => text
        .setPlaceholder(`Pair ${index + 1}`)
        .setValue(pair.name)
        .onChange((value) => {
          pair.name = value;
          heading.setName(value || `Pair ${index + 1}`);
          this.plugin.settingsChanged();
        }));

      for (const [key, label] of [["lightPath", "Light image"], ["darkPath", "Dark image"]]) {
        new Setting(section).setName(label).addText((text) => {
          const choose = (value) => {
            pair[key] = vaultPath(value);
            this.plugin.settingsChanged();
          };
          text.setPlaceholder("assets/images/example.svg").setValue(pair[key]).onChange(choose);
          text.inputEl.addClass("themed-images-path");
          this.suggestions.push(new ImagePathSuggest(this.app, text.inputEl, (value) => {
            text.setValue(value);
            choose(value);
          }));
        });
      }
    });
  }

  hide() {
    this.closeSuggestions();
    void this.plugin.flushSettings();
  }
}

module.exports = class ThemedImages extends Plugin {
  async onload() {
    const saved = await this.loadData();
    this.settings = {
      pairs: (saved?.pairs ?? []).map((pair) => ({
        id: pair.id,
        name: pair.name ?? "",
        enabled: pair.enabled !== false,
        lightPath: vaultPath(pair.lightPath ?? ""),
        darkPath: vaultPath(pair.darkPath ?? "")
      }))
    };
    this.styleElements = new Map();
    this.filePaths = new Set();
    this.saveQueue = Promise.resolve();
    this.saveTimer = null;
    this.refreshTimer = null;
    this.cssText = "";
    this.settingTab = new ThemedImagesSettings(this.app, this);
    this.addSettingTab(this.settingTab);

    this.attachDocument(document);
    this.app.workspace.onLayoutReady(() => {
      if (this.disposed) return;
      this.syncDocuments();
      this.refreshStyles();
    });
    this.registerEvent(this.app.workspace.on("window-open", (_workspaceWindow, win) => this.attachDocument(win.document)));
    this.registerEvent(this.app.workspace.on("window-close", (workspaceWindow) => this.detachDocument(workspaceWindow.doc)));
    this.registerEvent(this.app.workspace.on("layout-change", () => this.syncDocuments()));

    for (const event of ["modify", "create", "delete"]) {
      this.registerEvent(this.app.vault.on(event, (file) => {
        if (this.filePaths.has(file.path)) this.scheduleRefresh();
      }));
    }
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
      let changed = false;
      for (const pair of this.settings.pairs) {
        for (const key of ["lightPath", "darkPath"]) {
          if (pair[key] === oldPath || pair[key].startsWith(`${oldPath}/`)) {
            pair[key] = file.path + pair[key].slice(oldPath.length);
            changed = true;
          }
        }
      }
      if (changed) this.settingsChanged();
    }));
    this.refreshStyles();
  }

  attachDocument(doc) {
    if (this.disposed || this.styleElements.get(doc)?.isConnected) return;
    const style = doc.createElement("style");
    style.dataset.themedImages = "";
    style.textContent = this.cssText;
    doc.head.appendChild(style);
    this.styleElements.set(doc, style);
  }

  detachDocument(doc) {
    this.styleElements.get(doc)?.remove();
    this.styleElements.delete(doc);
  }

  syncDocuments() {
    if (this.disposed) return;
    this.attachDocument(document);
    this.app.workspace.iterateAllLeaves((leaf) => this.attachDocument(leaf.getContainer().doc));
  }

  scheduleRefresh() {
    clearTimeout(this.refreshTimer);
    this.refreshTimer = setTimeout(() => {
      this.refreshTimer = null;
      this.refreshStyles();
    }, 50);
  }

  refreshStyles() {
    if (this.disposed) return;
    const rules = [];
    const claimed = new Set();
    this.filePaths.clear();

    for (const pair of this.settings.pairs) {
      this.filePaths.add(pair.lightPath);
      this.filePaths.add(pair.darkPath);
      if (!pair.enabled) continue;

      const files = {
        light: this.app.vault.getFileByPath(pair.lightPath),
        dark: this.app.vault.getFileByPath(pair.darkPath)
      };
      const selectors = [];
      for (const file of Object.values(files)) {
        if (!file || claimed.has(file.path)) continue;
        claimed.add(file.path);
        const resource = resourceBase(this.app.vault.getResourcePath(file));
        const sources = new Set([resource, file.path, encodeURI(file.path)]);
        for (const source of sources) {
          selectors.push(`[src=${cssString(source)}]`, `[src^=${cssString(source + "?")}]`, `[src^=${cssString(source + "#")}]`);
        }
      }
      if (!selectors.length) continue;

      for (const [theme, file] of Object.entries(files)) {
        if (!file) continue;
        const resource = this.app.vault.getResourcePath(file);
        const target = `${resource}${resource.includes("?") ? "&" : "?"}themed-images=${file.stat.mtime}`;
        rules.push(`body.theme-${theme} img:is(${selectors.join(",")}) { content: url(${cssString(target)}); }`);
      }
    }

    this.cssText = rules.join("\n");
    this.syncDocuments();
    for (const style of this.styleElements.values()) style.textContent = this.cssText;
  }

  settingsChanged() {
    this.refreshStyles();
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => void this.flushSettings(), 250);
  }

  flushSettings() {
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    const snapshot = { pairs: this.settings.pairs.map((pair) => ({ ...pair })) };
    this.saveQueue = this.saveQueue.catch(() => {}).then(() => this.saveData(snapshot));
    return this.saveQueue.catch((error) => {
      console.error("Themed Images: could not save settings", error);
      new Notice("Themed Images: could not save settings.");
    });
  }

  onunload() {
    this.disposed = true;
    clearTimeout(this.refreshTimer);
    this.settingTab.closeSuggestions();
    if (this.saveTimer !== null) void this.flushSettings();
    for (const doc of [...this.styleElements.keys()]) this.detachDocument(doc);
  }
};
