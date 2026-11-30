# Themed Images

**Themed Images** is an Obsidian plugin that switches vault images between light and dark variants. It was developed for the [Nimora tabletop role-playing system](https://github.com/NateArasti/Nimora/).

## Localizations

- EN - current
- [RU](README.ru.md)

## Features

- Configurable image pairs with separate light and dark files.
- File search and a separate toggle for each pair.
- Updates when image files change or are renamed.
- Original Markdown links remain available to GitHub and other viewers.

## Usage

Requires Obsidian **1.6.6** or later.

Enable **Themed Images** in Community plugins. Open its settings, select **Add pair**, and choose the light and dark images. Paths are relative to the vault root.

Embed either file using a normal Markdown image or wikilink. The plugin chooses the displayed variant from the current theme. If a variant is missing, the original image remains visible. If a file belongs to several enabled pairs, its first pair takes priority.
