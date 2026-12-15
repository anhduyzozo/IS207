document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('#product-detail');
  const store = window.SillageProductStore;
  const money = value => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function visual(product) {
    const source = product.image;
    if (source) {
      const image = el('img'); image.src = source; image.alt = `${product.name} — ${product.brand}`;
      return image;
    }
    const thumb = el('div', `product-thumb ${product.tone}`);
    const bottle = el('div', `product-bottle ${product.bottleClasses.join(' ')}`);
    bottle.append(el('i', '', product.name)); thumb.append(bottle);
    return thumb;
  }
  function cart() {
    const data = JSON.parse(localStorage.getItem('sillage_cart') || '{"items":[],"samples":[],"giftWrap":false,"giftMessage":""}');
    if (!data || !Array.isArray(data.items)) throw new Error('Invalid cart');
    return data;
  }
  function updateCount() {
    try { document.querySelector('#detail-cart-count').textContent = cart().items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0); }
    catch { document.querySelector('#detail-cart-count').textContent = '0'; }
  }
  try {
    const products = store.readProducts();
    const id = new URLSearchParams(location.search).get('id');
    const product = products.find(item => item.id === id);
    if (!product) {
      const error = el('section', 'detail-error');
      error.append(el('h1', '', 'Không tìm thấy sản phẩm'), el('p', '', 'Sản phẩm này có thể đã ngừng bán hoặc đường dẫn chưa đúng.'));
      const back = el('a', 'btn-primary', 'Xem tất cả nước hoa'); back.href = 'index.html#products'; error.append(back);
      root.replaceChildren(error); return;
    }
    document.title = `${product.name} — ${product.brand} | Sillage`;
    const crumb = el('nav', 'detail-breadcrumb'); crumb.setAttribute('aria-label', 'Đường dẫn');
    const home = el('a', '', 'Trang chủ'); home.href = 'index.html';
    const list = el('a', '', 'Nước hoa'); list.href = 'index.html#products';
    const current = el('span', '', product.name); current.setAttribute('aria-current', 'page');
    crumb.append(home, el('span', '', '/'), list, el('span', '', '/'), current);
    const layout = el('section', 'detail-layout');
    const art = el('div', 'detail-image'); art.append(visual(product));
    const copy = el('div', 'detail-copy');
    copy.append(el('p', 'detail-brand', product.brand), el('h1', '', product.name), el('p', 'detail-price', money(product.price)));
    const category = store.CATEGORY_LABELS[product.category];
    copy.append(el('p', 'detail-description', `${product.name} của ${product.brand}, phiên bản ${product.concentration} với dung tích ${product.size}. Khám phá lựa chọn thuộc nhóm ${category.toLocaleLowerCase('vi')} trong bộ sưu tập Sillage.`));
    const specs = el('dl', 'detail-specs');
    for (const [label, value] of [['Thương hiệu', product.brand], ['Nhóm sản phẩm', category], ['Nồng độ', product.concentration], ['Dung tích', product.size], ['Xuất xứ', product.origin]]) {
      const row = el('div'); row.append(el('dt', '', label), el('dd', '', value)); specs.append(row);
    }
    copy.append(specs);
    const form = el('form', 'detail-buy');
    const label = el('label', '', 'Số lượng');
    const quantity = el('input'); quantity.type = 'number'; quantity.min = '1'; quantity.max = '99'; quantity.step = '1'; quantity.value = '1'; quantity.required = true;
    label.append(quantity);
    const button = el('button', 'btn-primary', 'Thêm vào giỏ hàng'); button.type = 'submit';
    const status = el('p', 'detail-status'); status.setAttribute('role', 'status');
    form.append(label, button);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const count = Number(quantity.value);
      if (!Number.isInteger(count) || count < 1 || count > 99) { quantity.reportValidity(); return; }
      try {
        const saved = cart();
        const existing = saved.items.find(item => item.id === product.id);
        if (existing) existing.quantity += count;
        else saved.items.push({ id: product.id, name: product.name, brand: product.brand, size: product.size, concentration: product.concentration, price: product.price, quantity: count, image: product.image, visual: { tone: product.tone, bottleClasses: product.bottleClasses, label: product.label, labelSub: product.labelSub } });
        localStorage.setItem('sillage_cart', JSON.stringify(saved)); updateCount();
        status.textContent = `Đã thêm ${count} ${product.name} vào giỏ hàng.`;
      } catch { status.textContent = 'Chưa lưu được giỏ hàng. Vui lòng kiểm tra dữ liệu và quyền lưu trữ của trình duyệt.'; }
    });
    copy.append(form, status); layout.append(art, copy);
    const related = el('section', 'detail-related'); related.setAttribute('aria-labelledby', 'related-heading');
    const heading = el('h2', '', 'Có thể bạn cũng thích'); heading.id = 'related-heading';
    related.append(heading, el('p', '', 'Khám phá thêm từ cùng nhóm hương hoặc thương hiệu.'));
    const grid = el('div', 'product-grid');
    const ranked = products.filter(item => item.id !== product.id).map((item, index) => ({ item, index, score: (item.category === product.category ? 2 : 0) + (item.brand === product.brand ? 1 : 0) })).filter(entry => entry.score > 0).sort((a, b) => b.score - a.score || a.index - b.index).slice(0, 4);
    for (const { item } of ranked) {
      const link = el('a', 'related-card'); link.href = `product.html?id=${encodeURIComponent(item.id)}`;
      link.append(visual(item), el('h3', '', item.name), el('p', '', `${item.brand} · ${item.size}`), el('strong', '', money(item.price))); grid.append(link);
    }
    if (!ranked.length) related.replaceChildren(heading, el('p', '', 'Chưa có sản phẩm liên quan. Khám phá thêm trong danh sách nước hoa.'));
    related.append(grid); root.replaceChildren(crumb, layout, related); updateCount();
    window.addEventListener('storage', updateCount);
  } catch {
    root.replaceChildren(el('p', 'detail-error', 'Không tải được thông tin sản phẩm. Vui lòng quay lại trang chủ và thử lại.'));
  }
});
