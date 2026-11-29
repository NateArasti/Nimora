# Nimora Cards

**Nimora Cards** is an Obsidian plugin that adds a card view to **Bases**. It was developed for the [Nimora tabletop role-playing system](https://github.com/NateArasti/Nimora/).

## Localizations

- EN - current
- [RU](README.ru.md)

## Features

- Previews the first image in a note, or its text if there is no image.
- Adjustable card width and preview height.
- Image tinting by multiplying the image by the accent color from Obsidian's appearance settings. Enabled by default; can be disabled in the view settings.
- Per-note tint exclusions through the `noTint` property.
- Tags with individual backgrounds and wrapping across multiple lines.
- Groups collapse when their headings are selected. The state is saved for each Base view.
- Selecting a card opens its note.

## Usage

Requires Obsidian **1.10.0** or later and the built-in **Bases** plugin enabled.

Enable **Nimora Cards** in Community plugins, open a Base, and select **Nimora Cards** in its view settings. The same menu controls card width, preview height, and image tinting. Use the standard Base settings to select displayed properties and configure grouping.

## Excluding a Note from Tinting

Add a checkbox property named **noTint** to the note and enable it. In Markdown, it looks like this:

```yaml
---
noTint: true
---
```

The note's image will retain its original colors. The property does not need to be displayed on the card.
