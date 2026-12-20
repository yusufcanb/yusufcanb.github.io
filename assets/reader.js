const root = document.documentElement;

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('reader.' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function store(key, value) {
  try {
    localStorage.setItem('reader.' + key, JSON.stringify(value));
  } catch {
    // All controls still work during this visit if storage is unavailable.
  }
}

// Apply saved preferences before the stylesheet paints the first page.
function restorePreferences() {
  const saved = load('theme', load('night', false) ? 'black' : 'white');
  root.dataset.theme = ['white', 'sepia', 'black'].includes(saved) ? saved : 'white';
  const font = load('font', 'classic');
  root.dataset.font = ['classic', 'sans', 'fraunces', 'space-mono'].includes(font) ? font : 'classic';
  const size = load('size', 100);
  root.style.setProperty('--scale', [90, 100, 110, 120, 130, 140].includes(Number(size)) ? size / 100 : 1);
}

restorePreferences();
document.addEventListener('DOMContentLoaded', () => {
  const byId = id => document.getElementById(id);
  const scale = byId('scale');
  const typeface = byId('typeface');
  const theme = byId('theme');
  const presets = document.querySelectorAll('input[name="theme"]');
  const year = byId('year');
  if (year) year.textContent = new Date().getFullYear();

  let light = load('light', 'white') === 'sepia' ? 'sepia' : 'white';

  function syncControls() {
    scale.value = Math.round(root.style.getPropertyValue('--scale') * 100);
    byId('percent').value = scale.value + '%';
    typeface.value = root.dataset.font;
    const dark = root.dataset.theme === 'black';
    if (!dark) light = root.dataset.theme;
    theme.title = dark ? theme.dataset.light : theme.dataset.dark;
    theme.setAttribute('aria-label', theme.title);
    theme.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
    for (const radio of presets) radio.checked = radio.value === root.dataset.theme;
  }

  function chooseTheme(value) {
    root.dataset.theme = value;
    store('theme', value);
    if (value !== 'black') store('light', value);
    syncControls();
  }

  for (const radio of presets) radio.addEventListener('change', () => chooseTheme(radio.value));
  theme.addEventListener('click', () => chooseTheme(root.dataset.theme === 'black' ? light : 'black'));
  scale.addEventListener('input', () => {
    root.style.setProperty('--scale', scale.value / 100);
    byId('percent').value = scale.value + '%';
    store('size', scale.value);
  });
  typeface.addEventListener('change', () => {
    root.dataset.font = typeface.value;
    store('font', typeface.value);
  });
  syncControls();
  byId('settings').hidden = false;
  theme.hidden = false;

  const openMenu = () => document.querySelector('.tools details[open]');
  function closeOutside(event) {
    const menu = openMenu();
    if (menu && !menu.contains(event.target)) menu.open = false;
  }
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);

  // The translations share section IDs, so a link to a heading can travel with the reader.
  function syncLanguageLinks() {
    const hash = document.querySelector('article') ? location.hash : '';
    for (const link of document.querySelectorAll('#language a')) link.hash = hash;
  }
  syncLanguageLinks();
  window.addEventListener('hashchange', syncLanguageLinks);
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    const menu = openMenu();
    if (menu) menu.open = false;
    restorePreferences();
    syncControls();
  });

  const previous = byId('previous');
  const next = byId('next') || document.querySelector('.index a[data-reading]');
  function turn(forward) {
    const link = forward ? next : previous;
    link?.click();
  }
  document.addEventListener('keydown', event => {
    const menu = openMenu();
    if (menu && event.key === 'Escape') {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
    if (menu || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest('pre, .table-scroll, input, select')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      turn(event.key === 'ArrowRight');
    }
  });
  let start;
  const main = document.querySelector('main');
  main.addEventListener('touchstart', event => {
    start = !openMenu() && event.touches.length === 1 && !event.target.closest('pre, .table-scroll') ? event.touches[0] : null;
  }, {passive: true});
  main.addEventListener('touchend', event => {
    if (!start || !getSelection().isCollapsed || openMenu()) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 75 && Math.abs(dx) > 2 * Math.abs(dy)) turn(dx < 0);
    start = null;
  }, {passive: true});
});
