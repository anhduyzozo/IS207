// Paste the shop's official HTTPS profile links here when available.
window.SillageContact = window.SillageContact || {
  messenger: '',
  facebook: '',
  tiktok: '',
};

document.addEventListener('DOMContentLoaded', () => {
  const widget = document.createElement('aside');
  widget.className = 'contact-widget';
  widget.setAttribute('aria-label', 'Liên hệ Sillage');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'contact-widget__toggle';
  toggle.textContent = 'Liên hệ';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'shop-contact-panel');
  const panel = document.createElement('div');
  panel.id = 'shop-contact-panel';
  panel.className = 'contact-widget__panel';
  panel.hidden = true;
  const title = document.createElement('strong');
  title.textContent = 'Kết nối với Sillage';
  panel.append(title);
  const domains = {
    messenger: ['m.me', 'messenger.com', 'www.messenger.com', 'facebook.com', 'www.facebook.com'],
    facebook: ['facebook.com', 'www.facebook.com', 'fb.com', 'www.fb.com'],
    tiktok: ['tiktok.com', 'www.tiktok.com'],
  };
  for (const [key, label, mark] of [['messenger', 'Messenger', '↗'], ['facebook', 'Facebook', 'f'], ['tiktok', 'TikTok', '♪']]) {
    let url;
    try {
      const candidate = new URL(window.SillageContact[key]);
      if (candidate.protocol === 'https:' && domains[key].includes(candidate.hostname)) url = candidate.href;
    } catch { /* No official link configured yet. */ }
    const item = document.createElement(url ? 'a' : 'button');
    item.className = 'contact-widget__link';
    const icon = document.createElement('span');
    icon.className = `contact-widget__icon contact-widget__icon--${key}`;
    icon.textContent = mark;
    icon.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.textContent = label;
    item.append(icon, text);
    if (url) {
      item.href = url;
      item.target = '_blank';
      item.rel = 'noopener noreferrer';
      item.setAttribute('aria-label', `${label} của Sillage (mở tab mới)`);
    } else {
      item.type = 'button';
      item.disabled = true;
      const note = document.createElement('small');
      note.textContent = 'Sắp có';
      item.append(note);
    }
    panel.append(item);
  }
  function close() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }
  toggle.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
  });
  document.addEventListener('click', event => { if (!widget.contains(event.target)) close(); });
  widget.addEventListener('keydown', event => {
    if (event.key === 'Escape') { close(); toggle.focus(); }
  });
  widget.append(panel, toggle);
  toggle.title = 'Liên hệ Sillage';
  const actions = document.querySelector('.storefront .header-actions, .detail-page .nav-links');
  const mobile = window.matchMedia('(max-width: 720px)');
  function placeWidget() {
    if (actions && mobile.matches) actions.prepend(widget);
    else document.body.append(widget);
  }
  mobile.addEventListener('change', placeWidget);
  placeWidget();
});
