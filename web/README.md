# Nimora website

[RU](README.ru.md)

## Run locally

Requires Node.js 24. Run these commands from the repository root.

```sh
cd web
npm ci
npm run dev
```

[Open the local site](http://127.0.0.1:4321/Nimora/). Restart the dev server after editing Markdown.

## Sources

- Rules and examples live in `ru/` and `en/`. Section sources are listed in [book.yaml](../tools/pdf/book.yaml).
- NimoraTheme supplies the palette and fonts. Nimora Cards supplies the card styles and schema.
- Artwork lives in `assets/nimora/`. Website icons live in `assets/web/`.

Collections and the print set are saved in the browser. Export a `.nimora.json` file to move a collection. Print PDFs at 100% scale.

## Build and deploy

```sh
npm run build
npm run preview
```

Build output goes to `web/dist/`. Set the GitHub Pages source to **GitHub Actions**. Deployment runs on pushes to the default branch, published releases, or manual dispatch. [Workflow](../.github/workflows/site.yml)

`NIMORA_BASE` overrides `/Nimora`. `NIMORA_VERSION` sets the version under the logo. The default is the latest release in CI and the `package.json` version locally.
