(() => {
  'use strict';
  const icons = {
    previous: '<path d="m15 5-7 7 7 7"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    zoom: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5M7 10.5h7M10.5 7v7"/>',
    play: '<path d="M7 4v16l13-8Z" fill="currentColor"/>',
    close: '<path d="M5 5l14 14M19 5 5 19"/>'
  };
  function element(tag, className) {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  }
  function button(name, label, onClick) {
    const btn = element('button', 'gallery-' + name);
    btn.type = 'button';
    btn.title = label;
    btn.setAttribute('aria-label', label);
    if (icons[name]) btn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
    btn.addEventListener('click', onClick);
    return btn;
  }

  function gestures(surface, change, tap) {
    let start;
    surface.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive:true });
    surface.addEventListener('touchcancel', () => { start = null; });
    surface.addEventListener('touchend', event => {
      if (!start || event.touches.length) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX, dy = end.clientY - start.clientY;
      start = null;
      // Handle the gesture once, without generating a second click after a swipe.
      if (event.cancelable) event.preventDefault();
      if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.3) change(dx < 0 ? 1 : -1);
      else if (Math.hypot(dx,dy) < 12) tap(end);
    }, { passive:false });
  }

  function create(product, cover, favorite) {
    const {photos,clip} = SillageProductStore.mediaFor(product);
    if (photos.length < 2) {
      const art = element('div','detail-image');
      art.append(cover, favorite);
      return art;
    }
    const gallery = element('section','detail-gallery');
    gallery.setAttribute('aria-label','Hình ảnh ' + product.name);
    const stage = element('div','gallery-stage');
    cover.addEventListener('load', () => {
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        cover.animate([{ opacity:.45 }, { opacity:1 }], { duration:220, easing:'ease-out' });
    });
    const open = button('photo','Xem ảnh lớn của ' + product.name, () => show(false));
    const counter = element('span','gallery-counter');
    counter.setAttribute('aria-live','polite');
    const magnifier = element('span','gallery-magnifier');
    magnifier.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' + icons.zoom + '</svg>';
    open.append(cover, magnifier);
    const strip = element('div','gallery-strip');
    const dialog = element('dialog','gallery-viewer');
    dialog.setAttribute('aria-label',product.name);
    function zoom(event) {
      const zoomed = large.classList.toggle('is-zoomed');
      large.setAttribute('aria-pressed',String(zoomed));
      if (zoomed) setOrigin(event);
    }
    const large = button('large','Phóng to ảnh', zoom);
    const expanded = element('img','');
    large.append(expanded);
    const position = element('span','gallery-counter');
    const video = element('video','gallery-film');
    video.controls = true;
    video.playsInline = true;
    video.muted = true;
    video.preload = 'none';
    video.setAttribute('aria-label','Video ' + product.name);
    let current = 0;
    function setOrigin(event) {
      const bounds = large.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      expanded.style.transformOrigin = x >= 0 && x <= 1 && y >= 0 && y <= 1 ?
        (x * 100) + '% ' + (y * 100) + '%' : 'center';
    }
    large.addEventListener('pointermove', event => {
      if (large.classList.contains('is-zoomed') && event.pointerType === 'mouse') setOrigin(event);
    });
    function updateViewer() {
      large.classList.remove('is-zoomed');
      large.setAttribute('aria-pressed','false');
      expanded.src = photos[current];
      expanded.alt = cover.alt;
      position.textContent = counter.textContent;
    }
    function show(isFilm) {
      dialog.classList.toggle('is-film',isFilm);
      dialog.showModal();
      if (isFilm) {
        video.src = clip;
        video.play().catch(() => { /* The viewer also has native playback controls. */ });
      } else updateViewer();
    }
    dialog.addEventListener('close', () => {
      if (video.hasAttribute('src')) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
    });
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    const thumbs = photos.map((src,i) => {
      const thumb = button('thumb','Xem ảnh ' + (i + 1) + ' của ' + product.name, () => select(i));
      const photo = element('img','');
      photo.src = src;
      photo.alt = '';
      photo.draggable = false;
      thumb.append(photo);
      return thumb;
    });
    function select(index) {
      current = (index + photos.length) % photos.length;
      cover.src = photos[current];
      cover.alt = product.name + ' — ' + product.brand + ', ảnh ' + (current + 1);
      counter.textContent = (current + 1) + ' / ' + photos.length;
      stage.classList.toggle('is-cover',current === 0);
      thumbs.forEach((thumb,i) => thumb.setAttribute('aria-pressed',String(i === current)));
      if (dialog.open) updateViewer();
    }
    const advance = offset => select(current + offset);
    const previous = () => button('previous','Ảnh trước',() => advance(-1));
    const next = () => button('next','Ảnh tiếp theo',() => advance(1));
    stage.append(open, previous(), next(), counter, favorite);
    strip.append(...thumbs);
    if (clip) {
      const play = button('play','Xem video ' + product.name, () => show(true));
      play.append('Video');
      strip.append(play);
    }
    dialog.append(button('close','Đóng',() => dialog.close()),large,video,previous(),next(),position);
    gallery.append(stage,strip,dialog);
    gestures(open,advance,() => show(false));
    gestures(large,advance,zoom);
    gallery.addEventListener('keydown', event => {
      if (event.target === video || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      advance(event.key === 'ArrowLeft' ? -1 : 1);
      if (strip.contains(event.target)) thumbs[current].focus({ preventScroll:true });
    });
    select(0);
    return gallery;
  }
  window.SillageGallery = { create };
})();
