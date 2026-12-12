$(function () {
  let cartCount = 0;
  let activeFilter = 'all';
  const $cards = $('.product-card');
  const $search = $('#product-search');
  const $emptyState = $('#empty-state');

  function filterProducts() {
    const query = $search.val().trim().toLocaleLowerCase('vi');
    let visibleCount = 0;

    $cards.each(function () {
      const $card = $(this);
      const matchesCategory = activeFilter === 'all' || $card.data('category') === activeFilter;
      const matchesSearch = !query || $card.data('search').toLocaleLowerCase('vi').includes(query);
      const isVisible = matchesCategory && matchesSearch;

      $card.toggle(isVisible);
      if (isVisible) visibleCount += 1;
    });

    $emptyState.prop('hidden', visibleCount > 0);
  }

  $('.filter-btn').on('click', function () {
    const $button = $(this);
    activeFilter = $button.data('filter');
    $('.filter-btn').removeClass('active').attr('aria-pressed', 'false');
    $button.addClass('active').attr('aria-pressed', 'true');
    filterProducts();
  });

  $('[data-category-link]').on('click', function () {
    const category = $(this).data('category-link');
    $('.filter-btn[data-filter="' + category + '"]').trigger('click');
    $('#products')[0].scrollIntoView({ behavior: 'smooth' });
  });

  $('[data-story-search]').on('click', function () {
    const country = $(this).data('story-search');
    activeFilter = 'all';
    $('.filter-btn').removeClass('active').attr('aria-pressed', 'false');
    $('.filter-btn[data-filter="all"]').addClass('active').attr('aria-pressed', 'true');
    $search.val(country);
    filterProducts();
    $('#products')[0].scrollIntoView({ behavior: 'smooth' });
  });

  $search.on('input', filterProducts);

  $('.btn-add-cart').on('click', function () {
    const $button = $(this);
    cartCount += 1;
    $('#cart-count').text(cartCount);
    $button.addClass('is-added').text('Đã thêm ✓');

    window.setTimeout(function () {
      $button.removeClass('is-added').text('Thêm vào giỏ');
    }, 1100);
  });
});