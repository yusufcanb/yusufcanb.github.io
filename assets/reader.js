const root = document.documentElement;
const byId = id => document.getElementById(id);
const toolbar = document.querySelector('.toolbar');
const panel = byId('type-panel');
const supportsPopover = 'showPopover' in HTMLElement.prototype;
const previous = byId('previous');
const next = byId('next') || document.querySelector('.index a[data-reading]');
const year = byId('year');
if (year) year.textContent = new Date().getFullYear();

const scale = byId('scale');
const typeface = byId('typeface');
const theme = byId('theme');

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

function applySettings() {
  root.style.setProperty('--scale', scale.value / 100);
  root.dataset.font = typeface.value;
  byId('percent').value = scale.value + '%';
  const night = root.classList.contains('night');
  theme.setAttribute('aria-pressed', night);
  theme.title = night ? 'Day mode' : 'Night mode';
  theme.querySelector('use').setAttribute('href', night ? '#sun' : '#moon');
}
scale.value = load('size', 100);
typeface.value = load('font', 'book');
root.classList.toggle('night', load('night', false));
applySettings();
scale.addEventListener('input', () => {
  applySettings();
  store('size', scale.value);
});
typeface.addEventListener('change', () => {
  applySettings();
  store('font', typeface.value);
});
theme.addEventListener('click', () => {
  store('night', root.classList.toggle('night'));
  applySettings();
});

function openPanel() {
  return supportsPopover && panel.matches(':popover-open');
}

function positionPanel() {
  root.style.setProperty('--panel-top', toolbar.getBoundingClientRect().bottom - 4 + 'px');
}

if (supportsPopover) {
  panel.addEventListener('beforetoggle', positionPanel);
  for (const event of ['scroll', 'resize']) {
    window.addEventListener(event, () => { if (openPanel()) positionPanel(); });
  }
} else {
  byId('appearance').hidden = true;
  panel.hidden = true;
}
document.querySelector('.tools').hidden = false;

function turn(forward) {
  const link = forward ? next : previous;
  link?.click();
}
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || openPanel()) return;
  if (event.target.closest('pre, .table-scroll, input, select, [popover]')) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    turn(event.key === 'ArrowRight');
  }
});
let start;
const main = document.querySelector('main');
main.addEventListener('touchstart', event => {
  start = event.touches.length === 1 && !event.target.closest('pre, .table-scroll') ? event.touches[0] : null;
}, {passive: true});
main.addEventListener('touchend', event => {
  if (!start || !getSelection().isCollapsed || openPanel()) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > 75 && Math.abs(dx) > 2 * Math.abs(dy)) turn(dx < 0);
  start = null;
}, {passive: true});
