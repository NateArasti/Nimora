import data from '../../.generated/content.json';

export const content = data;
export const base = data.base;
export const href = (locale, page = '') => `${base}${locale}/${page ? `${page.replace(/^\/+|\/+$/g, '')}/` : ''}`;
