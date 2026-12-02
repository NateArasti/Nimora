const toggle = document.querySelector('[data-theme-toggle]');
const media = matchMedia('(prefers-color-scheme: dark)');
let preference;
try { preference = localStorage.getItem('nimora-theme'); } catch {}
if (!['light', 'dark'].includes(preference)) preference = null;
function applyTheme() {
  const dark = preference === 'dark' || (preference !== 'light' && media.matches);
  document.documentElement.dataset.theme = dark ? 'nimora-dark' : 'nimora-light';
  if (toggle) {
    const label = dark ? toggle.dataset.lightLabel : toggle.dataset.darkLabel;
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }
}
toggle?.addEventListener('click', () => {
  preference = document.documentElement.dataset.theme === 'nimora-dark' ? 'light' : 'dark';
  try { localStorage.setItem('nimora-theme', preference); } catch {}
  applyTheme();
});
media.addEventListener('change', () => { if (!preference) applyTheme(); });
applyTheme();
const header = document.querySelector('.site-header');
if (header) {
  const sizeHeader = () => document.documentElement.style.setProperty('--site-header-height', `${header.getBoundingClientRect().height}px`);
  sizeHeader();
  new ResizeObserver(sizeHeader).observe(header);
}
document.querySelector('[data-language]')?.addEventListener('click', (event) => {
  const link = event.currentTarget;
  try { localStorage.setItem('nimora-language', link.dataset.language); } catch {}
});

