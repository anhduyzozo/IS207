(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null;
  const allowed = () => !document.hidden && !reduced.matches && !navigator.connection?.saveData;

  // A pending hover and a playing clip share the same lifetime. Moving on cancels both.
  function stop(entry = active) {
    if (!entry || active !== entry) return;
    active = null;
    clearTimeout(entry.timer);
    entry.observer?.disconnect();
    const video = entry.video;
    if (!video) return;
    video.pause();
    video.classList.remove('is-playing');
    const release = () => {
      video.remove();
      video.removeAttribute('src');
      video.load();
    };
    if (entry.started && allowed()) setTimeout(release, 245);
    else release();
  }

  function play(entry, url) {
    if (entry !== active) return;
    if (!allowed() || !entry.media.getClientRects().length) return stop(entry);
    const video = document.createElement('video');
    entry.video = video;
    video.className = 'product-preview';
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.disableRemotePlayback = true;
    video.setAttribute('aria-hidden', 'true');
    video.addEventListener('playing', () => {
      if (entry !== active) return;
      entry.started = true;
      video.classList.add('is-playing');
    }, { once:true });
    video.addEventListener('error', () => stop(entry), { once:true });
    entry.media.append(video);
    if ('IntersectionObserver' in window) {
      entry.observer = new IntersectionObserver(([item]) => {
        if (!item.isIntersecting) stop(entry);
      });
      entry.observer.observe(entry.media);
    }
    video.src = url;
    video.play().catch(() => stop(entry));
  }

  function attach(card, media, link, product) {
    const url = SillageProductStore.mediaFor(product).clip;
    if (!url) return;
    function enter(mode) {
      if (!allowed() || active?.card === card) return;
      stop();
      const entry = { card, media, mode };
      active = entry;
      // Passing the pointer over a row while scrolling should not load every file.
      entry.timer = setTimeout(() => play(entry, url), 130);
    }
    function leave(mode) {
      if (active?.card === card && active.mode === mode) stop();
    }
    card.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen' && !e.buttons) enter('pointer');
    });
    card.addEventListener('pointerleave', () => leave('pointer'));
    card.addEventListener('pointercancel', () => leave('pointer'));
    link.addEventListener('focus', () => { if (link.matches(':focus-visible')) enter('keyboard'); });
    link.addEventListener('blur', () => leave('keyboard'));
  }

  window.addEventListener('pagehide', () => stop());
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
  reduced.addEventListener('change', () => stop());
  window.SillagePreviews = { attach };
})();
