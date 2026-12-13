document.addEventListener('DOMContentLoaded', () => {
  let activeCategory = 'all';
  let activeRegion = 'all';
  let cartCount = 0;
  const search = document.querySelector('#product-search');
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

    const shouldShowEmptyState = visibleCount === 0 && search.value.trim().length > 0;
    emptyState.hidden = !shouldShowEmptyState;

    if (shouldShowEmptyState) {
      const title = emptyState.querySelector('strong');
      const detail = emptyState.querySelector('small');
      if (title) title.textContent = `Không tìm thấy sản phẩm với "${search.value.trim()}"`;
      if (detail) detail.textContent = 'Hãy thử tên khác, thương hiệu hoặc nốt hương.';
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
      button.innerHTML = `<span><strong>${item.name}</strong><small>${item.brand}</small></span><em>${getCardPrice(item.card)}</em>`;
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
    button.addEventListener('click', () => setCategory(button.dataset.filter));
  });

  document.querySelectorAll('[data-category-link]').forEach((button) => {
    button.addEventListener('click', () => {
      setCategory(button.dataset.categoryLink);
      document.querySelector('#products').scrollIntoView({ behavior: 'smooth' });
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

  document.querySelectorAll('.btn-add-cart').forEach((button) => {
    button.addEventListener('click', () => {
      cartCount += 1;
      cartCountLabel.textContent = String(cartCount);
      button.classList.add('is-added');
      button.textContent = 'Đã thêm ✓';
      toast.textContent = `${button.dataset.name} đã được thêm vào giỏ hàng.`;
      toast.classList.add('visible');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        toast.classList.remove('visible');
        button.classList.remove('is-added');
        button.textContent = 'Thêm vào giỏ';
      }, 1800);
    });
  });
});
