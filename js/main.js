document.addEventListener('DOMContentLoaded', () => {
  let activeCategory = 'all';
  let activeRegion = 'all';
  const search = document.querySelector('#product-search');
  const productGrid = document.querySelector('#product-grid');
  const productStore = window.SillageProductStore;

  function makeProductCard(product) {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.productId = product.id;
    card.dataset.category = product.category;
    card.dataset.region = product.region;
    card.dataset.search = `${product.categoryLabel} ${product.search} ${product.name} ${product.brand} ${product.concentration} ${product.size}`;

    const thumb = document.createElement('div');
    thumb.className = `product-thumb ${product.tone}${product.image ? ' product-thumb--photo' : ''}`;
    if (product.badge) {
      const badge = document.createElement('span');
      badge.className = 'product-badge';
      const badges = { 'BESTSELLER': 'Bán chạy', 'ĐƯỢC YÊU THÍCH': 'Yêu thích', 'MỚI': 'Mới', 'ĐANG THỊNH HÀNH': 'Thịnh hành', 'SIGNATURE': 'Đặc trưng' };
      badge.textContent = badges[product.badge] || product.badge.toLocaleLowerCase('vi');
      thumb.append(badge);
    }

    if (product.image) {
      const image = document.createElement('img');
      image.className = 'product-photo';
      image.src = product.image;
      image.alt = product.name;
      image.loading = 'lazy';
      image.decoding = 'async';
      thumb.append(image);
    } else {
      const bottle = document.createElement('div');
      bottle.className = `product-bottle ${product.bottleClasses.join(' ')}`;
      const label = document.createElement('i');
      label.textContent = product.label || product.name;
      label.style.whiteSpace = 'pre-line';
      if (product.labelSub) {
        const subLabel = document.createElement('small');
        subLabel.textContent = product.labelSub;
        label.append(subLabel);
      }
      bottle.append(label);
      thumb.append(bottle);
    }

    const info = document.createElement('div');
    info.className = 'product-info';
    const category = document.createElement('span');
    category.className = 'category-label';
    category.textContent = product.concentration.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()).replace(' De ', ' de ') + ' · ' + product.size.toLowerCase();
    const name = document.createElement('h3');
    const brand = document.createElement('p');
    brand.className = 'product-brand';
    brand.textContent = product.brand;
    info.append(brand, name, category);

    if (product.rating > 0) {
      const rating = document.createElement('div');
      rating.className = 'rating';
      rating.setAttribute('aria-label', `Đánh giá ${product.rating} trên 5`);
      rating.append(document.createTextNode('★★★★★ '));
      const reviewCount = document.createElement('span');
      reviewCount.textContent = `${product.rating.toFixed(1)} (${product.reviews})`;
      rating.append(reviewCount);
      info.append(rating);
    }

    const bottom = document.createElement('div');
    bottom.className = 'product-bottom';
    const price = document.createElement('span');
    price.className = 'price';
    price.textContent = `${new Intl.NumberFormat('vi-VN').format(product.price)}₫`;
    const addButton = document.createElement('button');
    addButton.className = 'btn-add-cart';
    addButton.type = 'button';
    addButton.dataset.name = product.name;
    addButton.dataset.productId = product.id;
    addButton.textContent = 'Thêm vào giỏ';
    bottom.append(price, addButton);
    info.append(bottom);
    const detailUrl = `product.html?id=${encodeURIComponent(product.id)}`;
    const imageLink = document.createElement('a');
    imageLink.href = detailUrl;
    imageLink.className = 'product-image-link';
    imageLink.setAttribute('aria-label', `Xem ${product.name}`);
    imageLink.append(thumb);
    const titleLink = document.createElement('a');
    titleLink.href = detailUrl;
    titleLink.textContent = product.name;
    name.replaceChildren(titleLink);
    card.append(imageLink, info);
    return card;
  }

  const productsById = new Map();
  function renderProductCards(products) {
    products.forEach(product => productsById.set(product.id, product));
    productGrid.replaceChildren(...products.map(makeProductCard));
    document.querySelectorAll('[data-perfume]').forEach(slide => {
      const item = products.find(product => product.name === slide.dataset.perfume);
      if (item) slide.querySelector('a').href = `product.html?id=${encodeURIComponent(item.id)}`;
    });
  }

  try {
    if (!productStore) throw new Error('Không tải được kho sản phẩm SILLAGE.');
    renderProductCards(productStore.readProducts());
  } catch (error) {
    console.error('Không thể đồng bộ danh sách sản phẩm.', error);
    const message = document.querySelector('#product-data-message');
    if (message) {
      message.textContent = 'Không thể đồng bộ sản phẩm đã lưu. Vui lòng kiểm tra dữ liệu trình duyệt.';
      message.hidden = false;
    }
  }
  if (productStore) {
    window.addEventListener('storage', (event) => {
      if (event.key === productStore.KEY) window.location.reload();
    });
  }

  const cards = [...document.querySelectorAll('.product-card')];
  const emptyState = document.querySelector('#empty-state');
  const cartCountLabel = document.querySelector('#cart-count');
  const toast = document.querySelector('#cart-toast');
  const suggestions = document.querySelector('#search-suggestions');
  let toastTimer;
  let suggestionIndex = -1;
  let currentSuggestions = [];

  const normalize = (value) => value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi');

  function filterProducts() {
    const query = normalize(search.value.trim());
    let visibleCount = 0;

    cards.forEach((card) => {
      const matchesCategory = activeCategory === 'all' || card.dataset.category === activeCategory;
      const matchesRegion = activeRegion === 'all' || card.dataset.region === activeRegion;
      const matchesSearch = matchesSearchTerms(card, query);
      const visible = matchesCategory && matchesRegion && matchesSearch;

      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    const noProducts = cards.length === 0;
    const shouldShowEmptyState = visibleCount === 0;
    emptyState.hidden = !shouldShowEmptyState;

    if (shouldShowEmptyState) {
      const title = emptyState.querySelector('strong');
      const detail = emptyState.querySelector('small');
      if (noProducts) {
        if (title) title.textContent = 'Hiện chưa có sản phẩm đang bán';
        if (detail) detail.textContent = 'SILLAGE sẽ sớm giới thiệu những mùi hương mới.';
      } else {
        if (title) title.textContent = `Không tìm thấy sản phẩm với "${search.value.trim()}"`;
        if (detail) detail.textContent = 'Hãy thử tên khác, thương hiệu hoặc nốt hương.';
      }
    }
  }

  function setCategory(category) {
    activeCategory = category;
    document.querySelectorAll('.filter-btn').forEach((button) => {
      const active = button.dataset.filter === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    filterProducts();
  }

  function getCardName(card) {
    return card.querySelector('h3')?.textContent.trim() || '';
  }

  function getCardBrand(card) {
    return card.querySelector('.product-brand')?.textContent.trim() || '';
  }

  function getCardPrice(card) {
    return card.querySelector('.price')?.textContent.trim() || '';
  }

  function getCardSearchText(card) {
    const name = getCardName(card);
    const brand = getCardBrand(card);
    const category = card.querySelector('.category-label')?.textContent.trim() || '';
    return normalize(`${name} ${brand} ${category} ${card.dataset.search || ''}`);
  }

  function matchesSearchTerms(card, query) {
    if (!query) return true;
    const haystack = getCardSearchText(card);
    return query.split(/\s+/).filter(Boolean).every((term) => haystack.includes(term));
  }

  function closeSuggestions() {
    suggestions.hidden = true;
    search.setAttribute('aria-expanded', 'false');
    search.removeAttribute('aria-activedescendant');
    suggestionIndex = -1;
  }

  function renderSuggestions() {
    const query = normalize(search.value.trim());
    currentSuggestions = [];
    suggestionIndex = -1;

    if (!query) {
      closeSuggestions();
      return;
    }

    const queryTerms = query.split(/\s+/).filter(Boolean);

    currentSuggestions = cards
      .map((card) => {
        const name = getCardName(card);
        const brand = getCardBrand(card);
        const nameNormalized = normalize(name);
        const brandNormalized = normalize(brand);
        const haystack = getCardSearchText(card);
        return { card, name, brand, nameNormalized, brandNormalized, haystack };
      })
      .filter((item) => queryTerms.every((term) => item.haystack.includes(term)))
      .sort((a, b) => {
        const rank = (item) => {
          if (item.nameNormalized === query) return 0;
          if (item.nameNormalized.startsWith(query)) return 1;
          if (item.nameNormalized.includes(query)) return 2;
          if (item.brandNormalized.includes(query)) return 3;
          return 4;
        };
        return rank(a) - rank(b);
      })
      .slice(0, 6);

    if (currentSuggestions.length === 0) {
      closeSuggestions();
      return;
    }

    suggestions.innerHTML = '';
    currentSuggestions.forEach((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'search-suggestion';
      button.id = `search-suggestion-${index}`;
      button.setAttribute('role', 'option');
      button.setAttribute('aria-selected', 'false');
      const copy = document.createElement('span');
      const name = document.createElement('strong');
      name.textContent = item.name;
      const brand = document.createElement('small');
      brand.textContent = item.brand;
      const price = document.createElement('em');
      price.textContent = getCardPrice(item.card);
      copy.append(name, brand);
      button.append(copy, price);
      button.addEventListener('mousedown', (event) => event.preventDefault());
      button.addEventListener('click', () => selectSuggestion(item.card));
      suggestions.appendChild(button);
    });

    suggestions.hidden = false;
    search.setAttribute('aria-expanded', 'true');
  }

  function updateActiveSuggestion(nextIndex) {
    if (currentSuggestions.length === 0) return;
    suggestionIndex = (nextIndex + currentSuggestions.length) % currentSuggestions.length;
    suggestions.querySelectorAll('.search-suggestion').forEach((button, index) => {
      const active = index === suggestionIndex;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
    search.setAttribute('aria-activedescendant', `search-suggestion-${suggestionIndex}`);
  }

  function selectSuggestion(card) {
    activeCategory = 'all';
    activeRegion = 'all';
    document.querySelectorAll('.filter-btn').forEach((button) => {
      const active = button.dataset.filter === 'all';
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    search.value = getCardName(card);
    closeSuggestions();
    const productGrid = document.querySelector('#product-grid');
    productGrid?.style.removeProperty('min-height');
    filterProducts();

    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  document.querySelectorAll('.filter-btn').forEach((button) => {
    button.addEventListener('click', () => {
      activeRegion = 'all';
      search.value = '';
      closeSuggestions();
      setCategory(button.dataset.filter);
    });
  });

  document.querySelectorAll('[data-story-search]').forEach((button) => {
    button.addEventListener('click', () => {
      activeRegion = button.dataset.storySearch === 'Pháp' ? 'europe' : 'america';
      search.value = button.dataset.storySearch;
      setCategory('all');
      document.querySelector('#products').scrollIntoView({ behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-region-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      activeRegion = button.dataset.regionFilter;
      search.value = '';
      setCategory('all');
    });
  });

 search.addEventListener('input', () => {
    const scrollPosition = window.scrollY;

    activeRegion = 'all';
    activeCategory = 'all';

    document.querySelectorAll('.filter-btn').forEach((button) => {
      const active = button.dataset.filter === 'all';
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    filterProducts();
    renderSuggestions();

    window.requestAnimationFrame(() => {
      const previousScrollBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, scrollPosition);
      document.documentElement.style.scrollBehavior = previousScrollBehavior;
    });

    window.requestAnimationFrame(() => {
      window.scrollTo(0, scrollPosition);
    });

    window.setTimeout(() => window.scrollTo(0, scrollPosition), 50);
    window.setTimeout(() => window.scrollTo(0, scrollPosition), 200);
  });

  search.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      search.focus({ preventScroll: true });
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      updateActiveSuggestion(suggestionIndex + 1);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      updateActiveSuggestion(suggestionIndex - 1);
      return;
    }

    if (event.key === 'Escape') {
      closeSuggestions();
      search.removeAttribute('aria-activedescendant');
      return;
    }

   if (event.key === 'Enter') {
      event.preventDefault();
      if (suggestionIndex >= 0 && currentSuggestions[suggestionIndex]) {
        selectSuggestion(currentSuggestions[suggestionIndex].card);
      } else {
        activeCategory = 'all';
        activeRegion = 'all';
        document.querySelectorAll('.filter-btn').forEach((button) => {
          const active = button.dataset.filter === 'all';
          button.classList.toggle('active', active);
          button.setAttribute('aria-pressed', String(active));
        });
        closeSuggestions();
        filterProducts();
        document.querySelector('#products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });

  search.closest('.search-form').addEventListener('submit', (event) => event.preventDefault());

  document.addEventListener('click', (event) => {
    if (!search.closest('.search-form').contains(event.target)) {
      closeSuggestions();
    }
  });

  const CART_KEY = 'sillage_cart';
  const FREE_SHIPPING_THRESHOLD = 5000000;
  const allowedSamples = [
    'Hoa hồng & mẫu đơn',
    'Cam bergamot',
    'Gỗ đàn hương',
    'Vanilla & hổ phách'
  ];
  const $cartDrawer = $('#cart-drawer');
  const $cartBackdrop = $('#cart-backdrop');
  const $cartItems = $('#cart-items');
  const addedButtonTimers = new WeakMap();
  let returnFocusTarget = null;

  function showCartToast(message) {
    toast.textContent = message;
    toast.classList.add('visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2400);
  }

  function emptyCart() {
    return { items: [], samples: [], giftWrap: false, giftMessage: '' };
  }

  function readCart() {
    let rawCart;

    try {
      rawCart = window.localStorage.getItem(CART_KEY);
    } catch (error) {
      console.error('Không thể đọc giỏ hàng từ localStorage.', error);
      showCartToast('Trình duyệt không cho phép đọc giỏ hàng đã lưu.');
      return emptyCart();
    }

    if (!rawCart) return emptyCart();

    try {
      const savedCart = JSON.parse(rawCart);
      if (!savedCart || !Array.isArray(savedCart.items)) {
        throw new TypeError('Dữ liệu giỏ hàng không đúng định dạng.');
      }

      const items = savedCart.items
        .filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string')
        .map((item) => ({
          id: item.id,
          name: item.name,
          brand: typeof item.brand === 'string' ? item.brand : '',
          size: typeof item.size === 'string' ? item.size : '',
          concentration: typeof item.concentration === 'string' ? item.concentration : '',
          price: Number.isSafeInteger(item.price) && item.price >= 0 ? item.price : 0,
          quantity: Number.isSafeInteger(item.quantity) && item.quantity > 0 ? item.quantity : 1,
          image: safeImageSource(item.image) || productsById.get(item.id)?.image || '',
          visual: {
            tone: typeof item.visual?.tone === 'string' && /^tone-[a-z0-9-]+$/.test(item.visual.tone) ? item.visual.tone : 'tone-cocoa',
            bottleClasses: Array.isArray(item.visual?.bottleClasses)
              ? item.visual.bottleClasses.filter((name) => typeof name === 'string' && /^bottle-[a-z0-9-]+$/.test(name))
              : [],
            label: typeof item.visual?.label === 'string' ? item.visual.label : '',
            labelSub: typeof item.visual?.labelSub === 'string' ? item.visual.labelSub : ''
          }
        }));

      return {
        items,
        samples: Array.isArray(savedCart.samples)
          ? [...new Set(savedCart.samples.filter((sample) => allowedSamples.includes(sample)))].slice(0, 2)
          : [],
        giftWrap: savedCart.giftWrap === true,
        giftMessage: typeof savedCart.giftMessage === 'string' ? savedCart.giftMessage.slice(0, 160) : ''
      };
    } catch (error) {
      console.error('Dữ liệu giỏ hàng đã lưu không thể sử dụng.', error);
      showCartToast('Giỏ hàng đã lưu bị lỗi định dạng. Một giỏ hàng mới đã được tạo.');
      return emptyCart();
    }
  }

  function safeImageSource(source) {
    if (typeof source !== 'string' || source.trim() === '') return '';

    try {
      const url = new URL(source, window.location.href);
      return ['http:', 'https:', 'file:'].includes(url.protocol) ? url.href : '';
    } catch (error) {
      console.error('Đường dẫn hình ảnh sản phẩm không hợp lệ.', error);
      return '';
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error('Không thể lưu giỏ hàng vào localStorage.', error);
      showCartToast('Không thể lưu giỏ hàng trên thiết bị này.');
    }
  }

  function formatVnd(amount) {
    return `${new Intl.NumberFormat('vi-VN').format(amount)}₫`;
  }

  function getProductFromCard(card) {
    const product = productsById.get(card.dataset.productId);
    if (product) {
      const {id, name, brand, size, concentration, price, image, tone, bottleClasses, label, labelSub} = product;
      return {id, name, brand, size, concentration, price, image, visual: {tone, bottleClasses, label, labelSub}};
    }
    const name = getCardName(card);
    const brandParts = getCardBrand(card).split('·').map((part) => part.trim()).filter(Boolean);
    const categoryParts = (card.querySelector('.category-label')?.textContent || '')
      .split('·')
      .map((part) => part.trim())
      .filter(Boolean);
    const price = Number(getCardPrice(card).replace(/[^\d]/g, ''));
    const thumb = card.querySelector('.product-thumb');
    const bottle = thumb?.querySelector('.product-bottle');
    const bottleLabel = bottle?.querySelector('i');
    const labelClone = bottleLabel?.cloneNode(true);
    const labelSub = labelClone?.querySelector('small')?.textContent.trim() || '';
    labelClone?.querySelectorAll('small').forEach((small) => small.remove());
    labelClone?.querySelectorAll('br').forEach((lineBreak) => lineBreak.replaceWith(' '));
    const image = thumb?.querySelector('img');
    const tone = [...(thumb?.classList || [])].find((className) => /^tone-[a-z0-9-]+$/.test(className)) || 'tone-cocoa';
    const bottleClasses = [...(bottle?.classList || [])]
      .filter((className) => className.startsWith('bottle-') && /^bottle-[a-z0-9-]+$/.test(className));
    const id = card.dataset.productId || normalize(`${brandParts.join('-')}-${categoryParts.join('-')}-${name}`)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    return {
      id,
      name,
      brand: brandParts[0] || '',
      size: brandParts.slice(1).join(' · '),
      concentration: categoryParts[categoryParts.length - 1] || '',
      price: Number.isSafeInteger(price) ? price : 0,
      image: safeImageSource(image?.getAttribute('src')),
      visual: {
        tone,
        bottleClasses,
        label: labelClone?.innerText.trim() || name,
        labelSub
      }
    };
  }

  function buildCartVisual(item) {
    const $visual = $('<div>').addClass(`cart-item__visual ${item.visual.tone}`).attr('aria-hidden', 'true');

    if (item.image) {
      return $visual.append($('<img>').addClass('cart-item__image').attr({ src: item.image, alt: '' }));
    }

    const bottleClasses = item.visual.bottleClasses
      .filter((className) => /^bottle-[a-z0-9-]+$/.test(className));
    const $bottle = $('<span>').addClass('product-bottle').addClass(bottleClasses.join(' '));
    const $label = $('<i>').text(item.visual.label || item.name);

    if (item.visual.labelSub) {
      $label.append($('<small>').text(item.visual.labelSub));
    }

    return $visual.append($bottle.append($label));
  }

  function renderCart() {
    const itemCount = cart.items.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cart.items.reduce((total, item) => total + item.price * item.quantity, 0);
    const $checkout = $('#cart-checkout');

    cartCountLabel.textContent = String(itemCount);
    $('#cart-item-count').text(itemCount);
    $('#cart-empty').prop('hidden', itemCount > 0);
    $('#cart-extras').prop('hidden', itemCount === 0);
    $cartItems.empty();

    cart.items.forEach((item) => {
      const meta = [item.brand, item.size, item.concentration].filter(Boolean).join(' · ');
      const $article = $('<article>').addClass('cart-item');
      const $details = $('<div>').addClass('cart-item__details');
      const $titleRow = $('<div>').addClass('cart-item__title-row');
      const $controls = $('<div>').addClass('cart-item__controls');
      const $quantity = $('<div>').addClass('cart-quantity').attr('aria-label', `Số lượng ${item.name}`);

      $titleRow.append(
        $('<h3>').addClass('cart-item__title').text(item.name),
        $('<button>').addClass('cart-item__remove').attr({ type: 'button', 'data-cart-action': 'remove', 'data-id': item.id })
          .text('Xóa')
      );

      $quantity.append(
        $('<button>').addClass('cart-quantity__button').attr({
          type: 'button',
          'data-cart-action': 'decrease',
          'data-id': item.id,
          'data-focus-key': `${item.id}-decrease`,
          'aria-label': `Giảm số lượng ${item.name}`,
          disabled: item.quantity <= 1
        }).text('−'),
        $('<span>').addClass('cart-quantity__value').text(item.quantity),
        $('<button>').addClass('cart-quantity__button').attr({
          type: 'button',
          'data-cart-action': 'increase',
          'data-id': item.id,
          'data-focus-key': `${item.id}-increase`,
          'aria-label': `Tăng số lượng ${item.name}`
        }).text('+')
      );

      $controls.append(
        $quantity,
        $('<span>').addClass('cart-item__line-total').text(formatVnd(item.price * item.quantity))
      );
      $details.append(
        $titleRow,
        $('<p>').addClass('cart-item__meta').text(meta),
        $('<div>').addClass('cart-item__unit-price').text(`${formatVnd(item.price)} / chai`),
        $controls
      );
      $article.append(buildCartVisual(item), $details);
      $cartItems.append($article);
    });

    $('#cart-subtotal').text(formatVnd(subtotal));
    const progress = Math.min(subtotal, FREE_SHIPPING_THRESHOLD);
    $('#cart-shipping-progress')
      .attr('aria-valuenow', progress)
      .attr('aria-valuetext', `${formatVnd(progress)} trên ${formatVnd(FREE_SHIPPING_THRESHOLD)}`);
    $('#cart-shipping-progress-fill').css('width', `${(progress / FREE_SHIPPING_THRESHOLD) * 100}%`);

    if (subtotal >= FREE_SHIPPING_THRESHOLD) {
      $('#cart-shipping-message').text('Đơn hàng đã đạt miễn phí vận chuyển bảo hiểm hàng dễ vỡ.');
    } else if (subtotal > 0) {
      $('#cart-shipping-message').text(`Mua thêm ${formatVnd(FREE_SHIPPING_THRESHOLD - subtotal)} để được miễn phí vận chuyển bảo hiểm hàng dễ vỡ.`);
    } else {
      $('#cart-shipping-message').text(`Miễn phí vận chuyển bảo hiểm hàng dễ vỡ cho đơn từ ${formatVnd(FREE_SHIPPING_THRESHOLD)}.`);
    }

    $('input[name="cart-sample"]').each(function () {
      const isSelected = cart.samples.includes(this.value);
      $(this).prop('checked', isSelected).prop('disabled', cart.samples.length >= 2 && !isSelected);
    });
    $('#cart-gift-wrap').prop('checked', cart.giftWrap);
    $('#cart-gift-message-wrap').prop('hidden', !cart.giftWrap);
    $('#cart-gift-message').val(cart.giftMessage);
    $checkout.attr('aria-disabled', itemCount === 0 ? 'true' : 'false');
    if (itemCount === 0) {
      $checkout.attr('tabindex', '-1');
    } else {
      $checkout.removeAttr('tabindex');
    }
    $('#cart-toggle').attr('aria-expanded', $cartDrawer.hasClass('is-open') ? 'true' : 'false');
  }

  function openCartDrawer() {
    if ($cartDrawer.hasClass('is-open')) return;
    returnFocusTarget = document.activeElement;
    $cartDrawer.addClass('is-open').attr('aria-hidden', 'false').removeAttr('inert');
    $cartBackdrop.addClass('is-open');
    $('body').addClass('cart-open');
    $('#cart-toggle').attr('aria-expanded', 'true');
    $('#cart-close').trigger('focus');
  }

  function closeCartDrawer() {
    if (!$cartDrawer.hasClass('is-open')) return;
    $cartDrawer.removeClass('is-open').attr('aria-hidden', 'true').attr('inert', '');
    $cartBackdrop.removeClass('is-open');
    $('body').removeClass('cart-open');
    $('#cart-toggle').attr('aria-expanded', 'false');
    if (returnFocusTarget?.isConnected) returnFocusTarget.focus();
  }

  function updateCart() {
    saveCart();
    renderCart();
  }

  function clearCartExtrasIfEmpty() {
    if (cart.items.length > 0) return;
    cart.samples = [];
    cart.giftWrap = false;
    cart.giftMessage = '';
  }

  $('#cart-toggle').on('click', openCartDrawer);
  $('#cart-close, #cart-backdrop').on('click', closeCartDrawer);
  $('#cart-empty-link').on('click', closeCartDrawer);

  $cartDrawer.on('keydown', function (event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCartDrawer();
      return;
    }

    if (event.key !== 'Tab') return;
    const $focusable = $cartDrawer.find('a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled)')
      .filter(':visible');
    const first = $focusable[0];
    const last = $focusable[$focusable.length - 1];

    if (!first || !last) {
      event.preventDefault();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  $cartItems.on('click', '[data-cart-action]', function () {
    const action = this.dataset.cartAction;
    const item = cart.items.find((entry) => entry.id === this.dataset.id);
    if (!item) return;

    if (action === 'remove') {
      cart.items = cart.items.filter((entry) => entry.id !== item.id);
      clearCartExtrasIfEmpty();
      updateCart();
      if (cart.items.length > 0) {
        $cartItems.find('[data-cart-action="remove"]').first().trigger('focus');
      } else {
        $('#cart-empty-link').trigger('focus');
      }
      return;
    }

    item.quantity += action === 'increase' ? 1 : -1;
    item.quantity = Math.max(1, item.quantity);
    updateCart();
    const focusKey = `${item.id}-${action}`;
    $cartItems.find('[data-focus-key]').filter(function () {
      return this.dataset.focusKey === focusKey;
    }).trigger('focus');
  });

  $(document).on('change', 'input[name="cart-sample"]', function () {
    if (this.checked) {
      if (cart.samples.length >= 2) {
        this.checked = false;
        showCartToast('Bạn chỉ có thể chọn tối đa 2 mẫu thử miễn phí.');
        return;
      }
      cart.samples.push(this.value);
    } else {
      cart.samples = cart.samples.filter((sample) => sample !== this.value);
    }
    updateCart();
  });

  $('#cart-gift-wrap').on('change', function () {
    cart.giftWrap = this.checked;
    updateCart();
    if (this.checked) $('#cart-gift-message').trigger('focus');
  });

  $('#cart-gift-message').on('input', function () {
    cart.giftMessage = this.value.slice(0, 160);
    saveCart();
  });

  $('#cart-checkout').on('click', function (event) {
    if (cart.items.length === 0) {
      event.preventDefault();
      showCartToast('Hãy thêm sản phẩm trước khi thanh toán.');
    }
  });

  $('.btn-add-cart').on('click', function () {
    const product = getProductFromCard(this.closest('.product-card'));
    const existing = cart.items.find((item) => item.id === product.id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.items.push({ ...product, quantity: 1 });
    }

    updateCart();
    showCartToast(`${product.name} đã được thêm vào giỏ hàng.`);

    const button = this;
    const previousTimer = addedButtonTimers.get(button);
    window.clearTimeout(previousTimer);
    button.classList.add('is-added');
    button.textContent = '✓ Đã thêm';
    addedButtonTimers.set(button, window.setTimeout(() => {
      if (!button.isConnected) return;
      button.classList.remove('is-added');
      button.textContent = 'Thêm vào giỏ';
    }, 1200));
  });

  let cart = readCart();
  renderCart();
});
