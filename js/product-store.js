(function (window) {
  'use strict';

  const CATEGORY_LABELS = Object.freeze({
    floral: 'Hương hoa',
    woody: 'Hương gỗ',
    fresh: 'Tươi mát',
    oriental: 'Phương Đông',
    unisex: 'Unisex',
    small: 'Dung tích nhỏ'
  });
  async function readProducts() {
    const { products, freeFrom } = await SillageAccount.request('products');
    return { products, freeFrom };
  }
  function mediaFor(product) {
    return { photos: product.photos, clip: product.clip };
  }
  window.SillageProductStore = Object.freeze({ CATEGORY_LABELS, readProducts, mediaFor });
})(window);
