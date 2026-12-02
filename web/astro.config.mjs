import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://natearasti.github.io',
  base: process.env.NIMORA_BASE ?? '/Nimora',
  output: 'static',
  trailingSlash: 'always',
  outDir: './dist',
  devToolbar: { enabled: false },
});
