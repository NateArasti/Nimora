import { readFile } from 'node:fs/promises';

const pkg = JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
let version = pkg.version;
if (process.env.GITHUB_REPOSITORY) {
  const response = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/releases/latest`,{
    headers: { Accept:'application/vnd.github+json', ...(process.env.GITHUB_TOKEN?{Authorization:`Bearer ${process.env.GITHUB_TOKEN}`}:{}) },
  });
  if (response.ok) version = (await response.json()).tag_name.replace(/^v/,'');
  else if (response.status !== 404) throw new Error(`GitHub release lookup failed: ${response.status}`);
}
if (!/^\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/.test(version)) throw new Error('Unsupported release tag');
console.log(`NIMORA_VERSION=${version}`);
