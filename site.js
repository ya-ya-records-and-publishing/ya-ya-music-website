const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const setOpen = open => menu.setAttribute('aria-expanded', String(open));
menu.hidden = false;
menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setOpen(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && event.target !== menu) setOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setOpen(false);
    menu.focus();
  }
});

// The catalogue is the source of truth for Spotify links, titles, credits and images.
const videos = [
  { title: 'BP Love', artist: 'Jessica Allossery & The Butterfly Room', id: 'KwRX6_pk2es', cover: 'covers/bp-love.jpg', colour: '#fd9350' },
  { title: 'A Beautiful Life', artist: 'Marcel Kapteijn', id: 'VJKrD1ehTAQ', cover: 'covers/beautiful-life.jpg', colour: '#dfab85' },
  { title: 'Ripples', artist: 'YuMe', id: 'Aw3AIhtSZ-E', cover: 'covers/ripples.jpg', colour: '#86c1ba' }
];
const palette = {
  'one-life': '#f6bc72', 'river-of-gold': '#e5b375', 'float-vocal-edit': '#fc7047',
  'what-makes-a-king': '#cf9e5e', 'bring-back-tomorrows': '#dbae91', 'gimme': '#a899dd',
  'teach-me-to-love': '#da9888', 'i-can-t-lie-to-my-heart': '#9cbcca', kite: '#f39967',
  ensamhet: '#efa464', 'we-re-stardust': '#9086df', 'a-lighthouse': '#92b8d5',
  'i-ll-never-tire-of-you': '#c5ad84', 'till-the-river-runs-dry': '#8dbdb2', 'eyes-on-the-road': '#e6ab83'
};
const tracks = Array.from(document.querySelectorAll('.catalogue a[href*="/track/"]'), link => {
  const cover = link.querySelector('img').getAttribute('src');
  const slug = cover.split('/').pop().split('.')[0];
  return { title: link.querySelector('h3').textContent, artist: link.querySelector('p').textContent,
    href: link.href, cover, colour: palette[slug] || '#fd9350' };
});
// Keep the existing opening sleeve, then go straight into the featured records.
const records = [videos[0], ...tracks, ...videos.slice(1)];
const hero = document.querySelector('.hero');
const showcase = document.querySelector('.showcase');
const record = showcase.querySelector('.record');
const controls = showcase.querySelector('.controls');
const caption = showcase.querySelector('.caption');
const listen = caption.querySelector('.listen');
const progress = showcase.querySelector('.progress');
const count = number => String(number).padStart(2, '0');
let current = 0;
let requested = 0;
let pending = 0;

function showRecord(index, direction) {
  const item = records[index];
  const video = Boolean(item.id);
  current = index;
  const action = video ? 'Watch video' : 'Listen on Spotify';
  const label = video ? 'Watch ' + item.title + ' by ' + item.artist :
    'Listen to ' + item.title + ' by ' + item.artist + ' on Spotify';
  record.href = listen.href = video ? 'https://www.youtube.com/watch?v=' + item.id : item.href;
  record.setAttribute('aria-label', label);
  listen.setAttribute('aria-label', label);
  listen.querySelector('use').setAttribute('href', video ? '#play' : '#spotify');
  listen.querySelector('span').textContent = action;
  record.querySelector('img').src = item.cover;
  caption.querySelector('strong').textContent = item.title;
  caption.querySelector('.credit').textContent = item.artist;
  caption.querySelector('.sr-only').textContent = 'Release ' + (index + 1) + ' of ' + records.length + '. ';
  hero.style.setProperty('--label', item.colour);
  hero.style.setProperty('--glow', index === 0 ? '#b54d22' : 'color-mix(in srgb, ' + item.colour + ' 64%, #25140d)');
  progress.querySelector('.position').textContent = count(index + 1);
  progress.querySelector('.track span').style.transform = 'scaleX(' + (index + 1) / records.length + ')';
  if (direction) {
    record.style.setProperty('--offset', direction > 0 ? '10%' : '-10%');
    record.classList.remove('changing');
    void record.offsetWidth;
    record.classList.add('changing');
  }
  // Warm only the adjacent covers. The grid remains lazy-loaded.
  for (const step of [-1, 1]) {
    const neighbour = new Image();
    neighbour.fetchPriority = 'low';
    neighbour.src = records[(index + step + records.length) % records.length].cover;
  }
}
function selectRecord(index, direction) {
  requested = (index + records.length) % records.length;
  const target = requested;
  const token = ++pending;
  const image = new Image();
  image.onload = () => {
    if (pending === token) showRecord(target, direction);
  };
  image.onerror = () => {
    if (pending === token) {
      caption.querySelector('.sr-only').textContent = 'Cover unavailable. Choose another release.';
    }
  };
  image.src = records[target].cover;
}
const stepBy = step => selectRecord(requested + step, step);
progress.hidden = controls.hidden = false;
progress.querySelector('.total').textContent = count(records.length);
showRecord(0, 0);
controls.firstElementChild.addEventListener('click', () => stepBy(-1));
controls.lastElementChild.addEventListener('click', () => stepBy(1));
showcase.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  switch (event.key) {
    case 'ArrowLeft': stepBy(-1); break;
    case 'ArrowRight': stepBy(1); break;
    case 'Home': selectRecord(0, -1); break;
    case 'End': selectRecord(records.length - 1, 1); break;
    default: return;
  }
  event.preventDefault();
});

// Preserve vertical scrolling and prevent a swipe from opening the release.
let start;
let swiped = false;
record.addEventListener('dragstart', event => event.preventDefault());
record.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  swiped = false;
  start = { id: event.pointerId, x: event.clientX, y: event.clientY };
  record.setPointerCapture(event.pointerId);
});
record.addEventListener('pointercancel', () => { start = null; });
record.addEventListener('pointerup', event => {
  if (!start || event.pointerId !== start.id) return;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  start = null;
  if (Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    swiped = true;
    stepBy(dx < 0 ? 1 : -1);
  }
});

// All Spotify releases remain ordinary links. Only videos use the dialog.
const dialog = document.querySelector('dialog');
const player = document.querySelector('#player');
function openRelease(event) {
  if (event.currentTarget === record && swiped && event.detail) {
    event.preventDefault();
    swiped = false;
    return;
  }
  const item = records[current];
  if (!item.id || !dialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const frame = document.createElement('iframe');
  frame.title = record.getAttribute('aria-label');
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.src = 'https://www.youtube-nocookie.com/embed/' + item.id + '?autoplay=1';
  document.querySelector('#video-title').textContent = item.title;
  document.querySelector('#youtube').href = record.href;
  player.replaceChildren(frame);
  dialog.showModal();
}
record.addEventListener('click', openRelease);
listen.addEventListener('click', openRelease);
dialog.querySelector('button').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => player.replaceChildren());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
