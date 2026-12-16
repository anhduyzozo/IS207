(() => {
  const showcase = document.querySelector('.showcase');
  const slides = [...showcase.querySelectorAll('.campaign')];
  const tabs = [...showcase.querySelectorAll('.slide-picker button:not(.playback)')];
  const playback = showcase.querySelector('.playback');
  const status = showcase.querySelector('[role="status"]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let paused = reduced.matches;
  let timer;
  let start;

  function schedule() {
    clearTimeout(timer);
    const reading = showcase.querySelector('.campaign a:focus');
    if (!paused && !document.hidden && !reading && !start) {
      timer = setTimeout(() => show(index + 1, false), 6000);
    }
  }

  function show(next, manual = true) {
    const target = (next + slides.length) % slides.length;
    if (target !== index) {
      const direction = next > index ? 1 : -1;
      const outgoing = slides[index];
      const incoming = slides[target];
      for (const slide of slides) {
        slide.getAnimations().forEach(animation => animation.cancel());
      }
      outgoing.classList.remove('is-active');
      outgoing.inert = true;
      outgoing.setAttribute('aria-hidden', 'true');
      tabs[index].removeAttribute('aria-current');
      incoming.classList.add('is-active');
      incoming.inert = false;
      incoming.removeAttribute('aria-hidden');
      tabs[target].setAttribute('aria-current', 'true');
      if (!reduced.matches) {
        const timing = { duration: 650, easing: 'cubic-bezier(.65,0,.25,1)' };
        const at = offset => ({ transform: 'translateX(' + offset + '%)', visibility: 'visible' });
        outgoing.animate([at(0), at(-100 * direction)], timing);
        incoming.animate([at(100 * direction), at(0)], timing);
      }
      index = target;
      if (manual) status.textContent = incoming.dataset.perfume;
    }
    schedule();
  }

  function setPaused(value) {
    paused = value;
    playback.classList.toggle('is-paused', paused);
    playback.setAttribute('aria-label', paused ? 'Tiếp tục trình chiếu' : 'Tạm dừng trình chiếu');
    schedule();
  }

  tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i)));
  showcase.querySelectorAll('[data-direction]').forEach(button => {
    button.addEventListener('click', () => show(index + Number(button.dataset.direction)));
  });
  playback.addEventListener('click', () => setPaused(!paused));
  showcase.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    if (event.target.closest('.campaign')) playback.focus({ preventScroll: true });
    show(index + (event.key === 'ArrowRight' ? 1 : -1));
  });
  showcase.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.target.closest('button,a')) return;
    start = { x: event.clientX, y: event.clientY };
    showcase.setPointerCapture(event.pointerId);
    schedule();
  });
  showcase.addEventListener('pointerup', event => {
    if (!event.isPrimary || !start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(index - Math.sign(dx));
    else schedule();
  });
  showcase.addEventListener('pointercancel', () => { start = null; schedule(); });
  showcase.addEventListener('focusin', schedule);
  showcase.addEventListener('focusout', () => queueMicrotask(schedule));
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => setPaused(reduced.matches));
  setPaused(paused);

  const links = [...document.querySelectorAll('.nav-links a')];
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.getElementById('navigation');
  const dropdown = menu.querySelector('.perfume-menu');
  const trigger = dropdown.querySelector('a');
  const panel = dropdown.querySelector('.perfume-options');
  let pinned = false;
  let closeTimer;
  function setDropdown(open, keep = false) {
    clearTimeout(closeTimer);
    pinned = open && keep;
    trigger.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  }
  dropdown.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') setDropdown(true, pinned);
  });
  dropdown.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !pinned) closeTimer = setTimeout(() => setDropdown(false), 155);
  });
  trigger.addEventListener('click', event => {
    event.preventDefault();
    setDropdown(!pinned, true);
  });
  trigger.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === ' ') {
      event.preventDefault();
      setDropdown(true, true);
      panel.querySelector('button').focus();
    }
  });
  dropdown.addEventListener('focusout', event => {
    if (event.relatedTarget && !dropdown.contains(event.relatedTarget)) setDropdown(false);
  });
  function setMenu(open) {
    if (!open) setDropdown(false);
    menuButton.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
  }
  menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  document.addEventListener('click', event => {
    if (menuButton.contains(event.target)) return;
    if (!dropdown.contains(event.target) || event.target.closest('[data-pick]')) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!panel.hidden) {
      setDropdown(false);
      trigger.focus();
    } else if (menu.classList.contains('is-open')) {
      setMenu(false);
      menuButton.focus();
    }
  });
  function updateNavigation() {
    const active = links.filter(a => document.querySelector(a.hash).getBoundingClientRect().top <= 180).pop() || links[0];
    links.forEach(a => {
      if (a === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', updateNavigation, { passive: true });
  updateNavigation();
})();
