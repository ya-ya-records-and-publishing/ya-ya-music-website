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

// Keep the video selection independent of the Spotify release grid.
const videos = [
  { title: 'BP Love', artist: 'Jessica Allossery & The Butterfly Room', id: 'KwRX6_pk2es', cover: 'bp-love.jpg?v=2' },
  { title: 'A Beautiful Life', artist: 'Marcel Kapteijn', id: 'VJKrD1ehTAQ', cover: 'beautiful-life.jpg?v=2' },
  { title: 'Ripples', artist: 'YuMe', id: 'Aw3AIhtSZ-E', cover: 'ripples.jpg?v=2' }
];
const record = document.querySelector('.record');
const controls = document.querySelector('.controls');
const caption = document.querySelector('.caption');
let current = 0;
function changeRecord(step) {
  current = (current + step + videos.length) % videos.length;
  const item = videos[current];
  record.href = 'https://www.youtube.com/watch?v=' + item.id;
  record.dataset.video = item.id;
  record.setAttribute('aria-label', 'Watch ' + item.title + ' by ' + item.artist);
  record.querySelector('img').src = item.cover;
  caption.querySelector('strong').textContent = item.title;
  caption.querySelector('span').textContent = item.artist;
  document.querySelector('.hero').dataset.cover = item.id;
}
if (videos.length > 1) {
  controls.hidden = false;
  controls.firstElementChild.addEventListener('click', () => changeRecord(-1));
  controls.lastElementChild.addEventListener('click', () => changeRecord(1));
  controls.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') changeRecord(-1);
    if (event.key === 'ArrowRight') changeRecord(1);
  });
}

// Keep the video links usable without JavaScript and load YouTube only on request.
const dialog = document.querySelector('dialog');
const player = document.querySelector('#player');
if (dialog.showModal) {
  document.querySelectorAll('[data-video]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const frame = document.createElement('iframe');
      frame.title = link.getAttribute('aria-label');
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.src = 'https://www.youtube-nocookie.com/embed/' + link.dataset.video + '?autoplay=1';
      document.querySelector('#video-title').textContent = videos[current].title;
      document.querySelector('#youtube').href = link.href;
      player.replaceChildren(frame);
      dialog.showModal();
    });
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => player.replaceChildren());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}
