import { readFile } from 'node:fs/promises';
import path from 'node:path';
import postcss from 'postcss';

export function grayscaleColor(value) {
  const match = value.match(/^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i);
  if (!match) return value;
  let hex = match[1];
  if (hex.length < 5) hex = [...hex].map((digit) => digit + digit).join('');
  const channels = [0, 2, 4].map((offset) => parseInt(hex.slice(offset, offset + 2), 16));
  const gray = Math.round(channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722).toString(16).padStart(2, '0');
  return `#${gray.repeat(3)}${hex.slice(6)}`;
}

export function grayscaleStyles(source) {
  const css = postcss.parse(source);
  css.walkDecls((decl) => {
    decl.value = decl.value.replace(/url\([^)]*\)|#[\da-f]{8}\b|#[\da-f]{6}\b|#[\da-f]{4}\b|#[\da-f]{3}\b/gi,
      (value) => value.startsWith('#') ? grayscaleColor(value) : value);
  });
  return css.toString();
}

function themeDefinition(config, name, ancestry = []) {
  if (ancestry.includes(name)) throw new Error(`Circular theme inheritance: ${[...ancestry, name].join(' → ')}`);
  const definition = config.themes[name];
  if (!definition) throw new Error(`Unknown theme: ${name}. Available: ${Object.keys(config.themes).join(', ')}`);
  const parent = definition.extends ? themeDefinition(config, definition.extends, [...ancestry, name]) : {};
  return { ...parent, ...definition, colors: { ...parent.colors, ...definition.colors } };
}

export async function loadTheme(root, config, name) {
  const theme = themeDefinition(config, name);
  const variables = {};
  if (config.themeSource) {
    const css = postcss.parse(await readFile(path.resolve(root, config.themeSource), 'utf8'));
    const fonts = [];
    css.walkAtRules('font-face', (rule) => {
      rule.walkDecls('font-family', (decl) => {
        if (decl.value.replace(/^["']|["']$/g, '') === config.codeFontFamily) fonts.push(rule.toString());
      });
    });
    theme.fontCSS = fonts.join('\n');
    css.walkRules((rule) => {
      if (rule.parent.type !== 'root') return;
      if (!rule.selectors.some((selector) => [':root', 'body', theme.selector, `body${theme.selector}`].includes(selector))) return;
      rule.walkDecls(/^--/, (decl) => { variables[decl.prop] = decl.value; });
    });
  }
  const resolve = (value, active = []) => {
    if (value.startsWith('--')) {
      if (active.includes(value)) throw new Error(`Circular theme variable: ${value}`);
      if (!Object.hasOwn(variables, value)) throw new Error(`Theme variable not found: ${value}`);
      return resolve(variables[value], [...active, value]);
    }
    return value.replace(/var\((--[\w-]+)(?:,\s*([^()]+))?\)/g, (_, key, fallback) =>
      Object.hasOwn(variables, key) ? resolve(key, active) : fallback ?? resolve(key, active));
  };
  theme.colors = Object.fromEntries(Object.entries(theme.colors).map(([key, value]) => [key, resolve(value)]));
  if (theme.grayscale) theme.colors = Object.fromEntries(Object.entries(theme.colors).map(([key, value]) => [key, grayscaleColor(value)]));
  return theme;
}
