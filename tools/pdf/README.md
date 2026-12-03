# PDF build

Builds the rulebook from Markdown, including a cover, linked contents, card grids, character descriptions, and extensions. An optional self-contained HTML preview can be saved beside the PDF. Obsidian does not need to be running.

## Localizations

- EN - current
- [RU](README.ru.md)

## Setup

Requires Node.js 22 or newer. From the repository root:

```sh
cd tools/pdf
npm ci
npm run pdf:setup
```

Setup downloads dependencies and Chromium. Subsequent builds run locally.

## Build

```sh
npm run pdf -- --lang en --theme light
npm run pdf -- --lang ru --theme bw
npm run pdf -- --lang en --theme dark
npm run pdf -- --all
npm run pdf -- --all --keep-html
```

Languages: `ru`, `en`. Themes: `light`, `dark`, `bw`. Defaults come from [book.yaml](book.yaml). Output is written to this tool's `output/` folder and ignored by Git. The package, dependencies, config, and build files are all contained in `tools/pdf/`.

The builder clears `tools/pdf/output/` once per run before writing the first result there. `--all` keeps every result from that run. Builds directed elsewhere leave the managed folder alone.

From the repository root, use `npm --prefix tools/pdf run pdf -- --lang en --theme light`.

`--all` builds every language/theme combination defined in the config, including any added later. Add `--lang ru` to build all themes for one language, or `--theme bw` to build one theme for every language.

Only PDF is saved by default. `--keep-html` also saves the HTML preview; `--html-only` saves HTML without generating PDF. Both work with `--all`.

Options: `--config path/to/book.yaml`, `--output path/to/book.pdf`, `--all`, `--keep-html`, `--html-only`, `--browser chrome`, `--browser msedge`, `--help`. Output paths support `{title}`, `{version}`, `{lang}`, and `{theme}`, for example `--all --output "output/{title}-{version}-{lang}-{theme}.pdf"`. Batch output paths must be distinct. An installed Chrome or Edge can replace the downloaded Chromium; skip `pdf:setup` when using either browser.

`versionFile` is relative to `root`. Nimora reads `version.txt` for the cover and default filenames, such as `Nimora-v0.3.0-en-bw.pdf`.

## Content and configuration

Edit Markdown and rebuild. New examples are discovered recursively within the configured folder. Section names come from the notes' folders, such as `Characters`, `Traits`, `Abilities`, and `Items`. Fields, sorting, and initial group order come from the selected `.base` view. Non-character notes appear only as cards; characters include their sheet and full description. Cards retain the Obsidian layout, proportions, text areas, and light colors in every book theme.

Extensions follow links in their index note; unlisted documents are appended alphabetically. Linked appendix headings in the rules expand into the configured `cards` or `documents` collection. The source contents list is replaced with generated bulleted contents; navigation lists are omitted from extension introductions.

PDF cards omit tags. The centered grid keeps fixed columns for incomplete rows and fills gaps beside large cards with small cards, so visual order may differ from the base sorting. Each character, example folder section, and extension starts on a separate page. Appendix headings and introductions stay with their first entry. Expanded appendix headings are plain text; contents links remain clickable. Set `startOnNewPage: true` on an appendix to start it on a new page, as configured for Appendix B.

The config controls language sources, labels, appendix folders, the cover, fonts, page settings, themes, and card adapters. Source paths are relative to `root`, which is resolved relative to the config. Output paths are relative to the config. New languages require translated source files and field labels in the card schema. When changing page size, also adjust cover height and card width. Review pagination after substantial text changes.

Theme colors can reference CSS custom properties from `themeSource` or use literal colors. `bw` desaturates the light palette, card colors, and images, including `noTint` images. It preserves the light version's tonal differences.

Code uses the theme's `code` and `code-background` colors. `codeFontFamily` selects a font whose `@font-face` is embedded from `themeSource`.

The cover uses the borderless banner. `ornaments.frames` and `ornaments.emblems` select the existing SVG frame and emblem for each theme. The frame is sliced into corners and edges, keeping the corner proportions on a rectangular page. `borderSlice`, `borderWidth`, and `inset` control its placement. `backgroundSelector` identifies the SVG's flat background to omit from the frame overlay. Emblems also decorate chapter headings and dividers.

Markdown tables, images, HTML, and TeX formulas are supported. Wiki-links and dynamic blocks from Obsidian plugins are not executed.

## Bases support

Supported settings: `filters`, `formulas`, `views`, `groupBy`, `groupOrder`, `order`, `sort`, `tintImages`. All groups are expanded for print; `cards.width` controls print size.

Expressions support literals, arrays, note/formula properties, `file.path`, `file.folder`, `file.name`, `file.basename`, `file.ext`, and `file.hasTag` using YAML tags. Operators include comparisons, arithmetic, `!`, `&&`, and `||`. Functions include `if`, string `startsWith`/`endsWith`/`contains`/`includes`/`lower`/`upper`, and array `contains`/`includes`/`reduce`/`map`/`filter` with `value`, `index`, and `acc`. Filters support `and`, `or`, and `not`.

This is a subset of the Obsidian Bases engine. Unsupported expressions stop the build with an error. Expressions are parsed rather than executed as JavaScript.

## Layout changes

`book.css` handles prose and the cover. `templates/nimora-cards.css` and `templates/nimora-cards.mjs` handle print cards. Another project can supply its own adapter and styles in its config.

Both PDF and the Obsidian plugin use `.obsidian/plugins/nimora-cards/card-renderer.cjs`, `card-schema.json`, and `styles.css`. The plugin source is `src/main.js`; its distributed `main.js` is generated. After changing plugin source, the shared renderer, or the schema, run:

```sh
npm run build:cards
```

Reload the plugin in Obsidian. PDF builds use the shared files directly.
