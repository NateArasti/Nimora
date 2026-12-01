# Nimora Cards

**Nimora Cards** is an Obsidian plugin that adds a card view to **Bases**. It was developed for the [Nimora tabletop role-playing system](https://github.com/NateArasti/Nimora/).

## Localizations

- EN - current
- [RU](README.ru.md)

## Features

- Small and large cards based on the Nimora layouts, using EB Garamond.
- Character sheets for notes with `Type: character` or `Тип: персонаж`, including attributes and their modifiers.
- The first image becomes the illustration; the remaining text becomes the description. Text that does not fit is clipped.
- Empty rank and description fields automatically hide their frames. The counter defaults to `x1`.
- Small-card descriptions fit their text within 60–170 design units, scaling with the card. The large card's right panel keeps its full height.
- Text inside cards uses light NimoraTheme colors and formatting, including bold, italic, links, headings, and code.
- Adjustable card scale and a separate large-format property on each note other than characters.
- Image tinting by multiplying the image by the fixed light NimoraTheme accent (`#6f1d1b`), regardless of the current appearance. Enabled by default; can be disabled in the view settings.
- Per-note tint exclusions through the `noTint` property.
- Tags below the card, outside its frame, with individual backgrounds and wrapping across multiple lines.
- Groups collapse when their headings are selected. The state is saved for each Base view.
- Selecting a card opens its note.

## Usage

Requires Obsidian **1.10.0** or later and the built-in **Bases** plugin enabled.

Enable **Nimora Cards** in Community plugins, open a Base, and select **Nimora Cards** in its view settings. The same menu controls small-card width and image tinting. Large cards and character sheets scale proportionally to small cards. Use the standard Base settings to select displayed properties and configure grouping; selected properties appear inside the description, while tags appear below the card.

Each note controls its own size through the checkbox property `Large Card` / `Большая карточка`. Set it to `true` for a large card; `false` or an absent property uses a small card. Example notes already include this property set to `false`. Characters always use the character sheet.

```yaml
Large Card: true
```

The title uses `Name` / `Имя`, falling back to the filename. Rank uses `Rank` / `Ранг`; an empty rank hides its frame. The counter uses `Count` / `Количество`, defaulting to `x1` when the value is blank or absent. A count of `0` displays as `x0`.

The description contains the note text without images and the selected properties, excluding tags. An empty description hides its frame and expands the illustration area. Exhaustion displays `Exhaustion / Exhaustion Step` (`Истощение / Шаг Истощения`).

Cards use HTML/CSS layouts: Grid and Flex arrange fields, while CSS draws frames and decorations. CSS limits description height without measuring text in JavaScript. The SVGs in `assets/nimora` are visual references and do not load as card backgrounds. Edit the plugin's `styles.css` to change the layouts.

The font loads from `EBGaramond-Variable.ttf` and `EBGaramond-Italic-Variable.ttf` under `themes/NimoraTheme/fonts` in the Obsidian configuration folder. NimoraTheme does not need to be the active theme.

## Development

Plugin source is in `src/main.js`; shared card markup is in `card-renderer.cjs`, with field definitions in `card-schema.json`. The [PDF builder](../../../tools/pdf/README.md) uses the same markup, schema, and CSS. After changing source, markup, or schema, run `npm --prefix tools/pdf run build:cards` from the vault root and reload the plugin.

## Excluding a Note from Tinting

Add a checkbox property named **noTint** to the note and enable it. In Markdown, it looks like this:

```yaml
---
noTint: true
---
```

The note's image will retain its original colors. The property does not need to be displayed on the card.
