export function createMarkdown({ MarkdownIt, texmath, katex }, options = {}, mathOptions = {}) {
  return new MarkdownIt({ html: true, ...options }).use(texmath, {
    engine: katex,
    delimiters: ['dollars', 'brackets'],
    katexOptions: { output: 'html', strict: 'ignore', throwOnError: true, ...mathOptions },
  });
}

export const slug = (value) => value.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
