document.addEventListener('DOMContentLoaded', async () => {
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
    const { products } = await store.readProducts();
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
    const art = SillageGallery.create(product, visual(product), SillageFavorites.button(product));
    const copy = el('div', 'detail-copy');
    const topLink = SillageReviews.ratingLink(product, true);
    copy.append(el('p', 'detail-brand', product.brand), el('h1', '', product.name), topLink, el('p', 'detail-price', money(product.price)));
    const category = store.CATEGORY_LABELS[product.category];
    const specs = el('dl', 'detail-specs');
    for (const [label, value] of [['Nốt hương', product.notes], ['Dành cho', product.audience], ['Nhóm sản phẩm', category], ['Nồng độ', product.concentration], ['Dung tích', product.size], ['Xuất xứ', product.origin]]) {
      if (!value) continue;
      const row = el('div'); row.append(el('dt', '', label), el('dd', '', value)); specs.append(row);
    }
    copy.append(specs);
    const form = el('form', 'detail-buy');
    const label = el('label', '', 'Số lượng');
    const quantity = el('input'); quantity.type = 'number'; quantity.min = '1'; quantity.max = String(Math.min(99, product.stock)); quantity.step = '1'; quantity.value = '1'; quantity.required = true;
    label.append(quantity);
    const button = el('button', 'btn-primary', 'Thêm vào giỏ hàng'); button.type = 'submit';
    const status = el('p', 'detail-status'); status.setAttribute('role', 'status');
    const checkout = el('button','btn-primary buy-now','Mua ngay');
    checkout.type = 'submit';
    checkout.title = 'Thêm sản phẩm và thanh toán giỏ hàng';
    if (!product.stock) {
      quantity.disabled = button.disabled = checkout.disabled = true;
      status.textContent = 'Sản phẩm tạm hết hàng.';
    }
    form.append(label, button, checkout);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const count = Number(quantity.value);
      if (!Number.isInteger(count) || count < 1 || count > 99) { quantity.reportValidity(); return; }
      try {
        const saved = cart();
        const existing = saved.items.find(item => item.id === product.id);
        if ((existing?.quantity || 0) + count > Math.min(99, product.stock)) {
          status.textContent = 'Số lượng trong giỏ vượt giới hạn mua hoặc tồn kho.';
          return;
        }
        if (existing) existing.quantity += count;
        else saved.items.push({ id: product.id, quantity: count });
        saved.items = saved.items.map(({ id, quantity }) => ({ id, quantity }));
        saved.requestId = SillageAccount.requestId();
        localStorage.setItem('sillage_cart', JSON.stringify(saved)); updateCount();
        if (event.submitter === checkout) location.href = 'checkout.html';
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
      const media = el('div', 'related-media');
      media.append(visual(item));
      link.append(media, el('h3', '', item.name), el('p', '', `${item.brand} · ${item.size}`), el('strong', '', money(item.price)));
      SillagePreviews.attach(link, media, link, item);
      grid.append(link);
    }
    if (!ranked.length) related.replaceChildren(heading, el('p', '', 'Chưa có sản phẩm liên quan. Khám phá thêm trong danh sách nước hoa.'));
    const reviews = el('section');
    related.append(grid); root.replaceChildren(crumb, layout, reviews, related); updateCount();
    SillageReviews.mount(product, reviews, topLink);
    window.addEventListener('pageshow', updateCount);
    window.addEventListener('storage', updateCount);
  } catch {
    root.replaceChildren(el('p', 'detail-error', 'Không tải được thông tin sản phẩm. Vui lòng quay lại trang chủ và thử lại.'));
  }
});
