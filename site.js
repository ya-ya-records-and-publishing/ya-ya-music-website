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
      document.querySelector('#video-title').textContent = link.querySelector('h3').textContent;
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
