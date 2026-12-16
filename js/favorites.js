(() => {
  'use strict';
  const slot = () => 'sillage_favorites_' + (window.SillageAccount?.getCurrentUser()?.id || 'guest');
  function read() {
    try { return new Set(JSON.parse(localStorage.getItem(slot()) || '[]')); }
    catch { return new Set(); }
  }
  function paint(button, saved) {
    const label = (saved ? 'Bỏ yêu thích ' : 'Yêu thích ') + button.dataset.name;
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', label);
    button.title = label;
  }
  function refresh() {
    const ids = read();
    document.querySelectorAll('.save-button').forEach(button => paint(button, ids.has(button.dataset.id)));
    document.dispatchEvent(new CustomEvent('sillage:favorites', { detail: ids }));
  }
  function button(product) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'save-button';
    btn.dataset.id = product.id;
    btn.dataset.name = product.name;
    btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.4 12.5C-1.9 6.7 5.6-.5 11 5l1 1 1-1c5.4-5.5 12.9 1.7 7.6 7.5Z"/></svg>';
    paint(btn, read().has(product.id));
    btn.onclick = () => {
      const ids = read();
      if (ids.has(product.id)) ids.delete(product.id);
      else ids.add(product.id);
      localStorage.setItem(slot(), JSON.stringify([...ids]));
      refresh();
    };
    return btn;
  }
  window.addEventListener('storage', e => { if (e.key === slot()) refresh(); });
  window.addEventListener('pageshow', refresh);
  document.addEventListener('sillage:account-updated', refresh);
  window.SillageFavorites = { button, read };
})();
