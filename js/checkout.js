$(async function () {
  const CART_KEY = 'sillage_cart';
  const RETRY_KEY = 'sillage_checkout_request';
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const account = window.SillageAccount;
  const addressData = window.SILLAGE_VIETNAM_ADDRESS?.provinces;
  if (!account) {
    throw new Error('Không tải được hệ thống tài khoản SILLAGE.');
  }
  if (!Array.isArray(addressData)) {
    throw new Error('Không tải được dữ liệu địa chỉ Việt Nam.');
  }
  const $form = $('#checkout-form');
  const $items = $('#checkout-items');
  const $extras = $('#checkout-extras');
  const $summaryEmpty = $('#checkout-empty');
  const $submit = $('#checkout-submit');
  const $formMessage = $('#checkout-form-message');
  const $modal = $('#order-modal');
  await account.ready;
  let cart = readCart();
  let currentUser = account.getCurrentUser();
  let appliedVoucher = null;
  let lastFocusedElement = null;
  let quote = null;
  let revision = 0;
  let submitting = false;
  let cartChanged = false;
  const requestId = cart?.requestId || sessionStorage.getItem(RETRY_KEY) || account.requestId();
  let confirmationId = null;
  const paymentReference = createPaymentReference();

  function readCart() {
    let storedCart;

    try {
      storedCart = window.localStorage.getItem(CART_KEY);
    } catch (error) {
      console.error('Không thể đọc giỏ hàng từ localStorage.', error);
      return null;
    }

    if (!storedCart) return { items: [], samples: [], giftWrap: false, giftMessage: '' };

    try {
      const parsed = JSON.parse(storedCart);
      if (!parsed || !Array.isArray(parsed.items)) {
        throw new TypeError('Dữ liệu giỏ hàng không đúng định dạng.');
      }

      const items = parsed.items.map(({ id, quantity }) => ({ id, quantity }));
      return {
        items,
        requestId: parsed.requestId,
        samples: Array.isArray(parsed.samples)
          ? [...new Set(parsed.samples.filter((sample) => typeof sample === 'string'))].slice(0, 2)
          : [],
        giftWrap: parsed.giftWrap === true,
        giftMessage: typeof parsed.giftMessage === 'string' ? parsed.giftMessage.slice(0, 160) : ''
      };
    } catch (error) {
      console.error('Dữ liệu giỏ hàng không hợp lệ.', error);
      return null;
    }
  }

  function basket() {
    return {
      items: cart.items,
      shippingMethod: $('input[name="shipping"]:checked').val(),
      voucher: appliedVoucher || '',
      pointsUsed: currentUser && $('#use-points').is(':checked') ? Number($('#points-to-use').val()) : 0
    };
  }

  function formatVnd(amount) {
    return `${new Intl.NumberFormat('vi-VN').format(amount)}₫`;
  }

  function getItemVisual(item) {
    const $visual = $('<span>').addClass(`checkout-product__visual ${item.visual.tone}`).attr('aria-hidden', 'true');

    if (item.image) {
      return $visual.append($('<img>').addClass('checkout-product__image').attr({ src: item.image, alt: '' }));
    }

    const bottleClasses = item.visual.bottleClasses.filter((name) => /^bottle-[a-z0-9-]+$/.test(name));
    const $bottle = $('<span>').addClass('product-bottle').addClass(bottleClasses.join(' '));
    const $label = $('<i>').text(item.visual.label || item.name);

    if (item.visual.labelSub) {
      $label.append($('<small>').text(item.visual.labelSub));
    }

    return $visual.append($bottle.append($label));
  }

  function renderItems() {
    const items = (quote?.lines || []).map(line => ({ ...line, visual: line }));
    const itemCount = items.reduce((total, item) => total + item.quantity, 0);
    $items.empty();
    $('#checkout-count').text(`${itemCount} sản phẩm`);

    items.forEach((item) => {
      const meta = [item.brand, item.size, item.concentration].filter(Boolean).join(' · ');
      const $product = $('<article>').addClass('checkout-product');
      const $info = $('<div>').addClass('checkout-product__info');
      $info.append(
        $('<strong>').addClass('checkout-product__name').text(item.name),
        $('<span>').addClass('checkout-product__meta').text(meta ? `${meta} · SL ${item.quantity}` : `Số lượng ${item.quantity}`)
      );
      $product.append(
        getItemVisual(item),
        $info,
        $('<span>').addClass('checkout-product__price').text(formatVnd(item.price * item.quantity))
      );
      $items.append($product);
    });

    const extraRows = [];
    if (cart && cart.samples.length > 0) {
      extraRows.push(`Mẫu thử 2ml: ${cart.samples.join(', ')}`);
    }
    if (cart?.giftWrap) {
      const greeting = cart.giftMessage.trim();
      extraRows.push(greeting ? `Gói quà & thiệp: ${greeting}` : 'Gói quà cao cấp & thiệp viết tay');
    }

    $extras.empty().prop('hidden', extraRows.length === 0);
    extraRows.forEach((extra) => {
      $extras.append(
        $('<div>').addClass('checkout-summary__extra').append(
          $('<span>').text(extra),
          $('<strong>').text('Miễn phí')
        )
      );
    });

    const isEmpty = !cart || items.length === 0;
    $summaryEmpty.prop('hidden', !isEmpty);
    $submit.prop('disabled', isEmpty);
    if (!cart) {
      $formMessage.text('Không thể đọc giỏ hàng đã lưu. Vui lòng quay lại cửa hàng để thử lại.');
    } else if (isEmpty) {
      $formMessage.text('Giỏ hàng đang trống. Hãy quay lại bộ sưu tập để chọn sản phẩm.');
    } else {
      $formMessage.empty();
    }
  }

  function renderTotals() {
    const hasUser = Boolean(currentUser);
    const canUsePoints = hasUser && $('#use-points').is(':checked');
    const max = quote?.maxPoints || 0;
    $('#checkout-loyalty').prop('hidden', !hasUser);
    $('#checkout-member-note').prop('hidden', hasUser);
    $('#available-points').text(currentUser?.points || 0);
    $('#points-use-controls').prop('hidden', !canUsePoints);
    $('#points-to-use').prop('disabled', !canUsePoints).attr('max', max);
    $('#points-use-hint').text('Bạn có thể dùng tối đa ' + max + ' điểm cho đơn hàng này.');
    const {subtotal = 0, shipping = 0, discount = 0, pointsDiscount = 0,
      shippingDiscount = 0, total = 0, standardShipping} = quote || {};
    if (quote) $('#standard-shipping-price').text(standardShipping ? formatVnd(standardShipping) : 'Miễn phí');
    $('#checkout-subtotal').text(formatVnd(subtotal));
    $('#checkout-shipping').text(shipping ? formatVnd(shipping) : 'Miễn phí');
    $('#checkout-discount-row').prop('hidden', !discount && !shippingDiscount);
    $('#checkout-discount').text(discount ? '−' + formatVnd(discount) :
      (shipping ? 'Giảm phí vận chuyển ' + formatVnd(shippingDiscount) : 'Miễn phí vận chuyển'));
    $('#checkout-points-row').prop('hidden', !pointsDiscount);
    $('#checkout-points-discount').text('−' + formatVnd(pointsDiscount));
    $('#checkout-total, #vietqr-amount').text(formatVnd(total));
    $('#vietqr-reference').text('SILLAGE ' + paymentReference);
  }

  async function refreshQuote(voucherChange = false) {
    if (cartChanged) return;
    const version = ++revision;
    $submit.prop('disabled', true);
    if (!cart?.items.length) {
      quote = null;
      renderItems();
      renderTotals();
      return;
    }
    try {
      const result = await account.request('quote', basket());
      if (version !== revision) return;
      quote = result.quote;
      currentUser = result.user;
      renderItems();
      renderTotals();
      $submit.prop('disabled', submitting);
      if (voucherChange && appliedVoucher) showVoucherMessage('Đã áp dụng mã ' + appliedVoucher + '.', true);
    } catch (error) {
      if (version !== revision) return;
      quote = null;
      if (voucherChange && appliedVoucher) {
        appliedVoucher = null;
        showVoucherMessage(error.message, false);
        return refreshQuote();
      }
      $formMessage.text(error.message);
    }
  }

  function createPaymentReference() {
    const randomPart = Math.floor(Math.random() * 9000) + 1000;
    return `DH${String(new Date().getFullYear()).slice(-2)}${randomPart}`;
  }

  function updatePaymentDetail() {
    const selected = $('input[name="payment"]:checked').val();
    $('[data-payment-detail]').each(function () {
      $(this).prop('hidden', this.dataset.paymentDetail !== selected);
    });
  }

  function populateSelect($select, values, placeholder) {
    $select.empty().append($('<option>').val('').text(placeholder));
    values.forEach((value) => $select.append($('<option>').val(value).text(value)));
  }

  function updateDistricts(provinceName) {
    const city = addressData.find((province) => province.name === provinceName);
    const $district = $('#customer-district');
    const $ward = $('#customer-ward');
    populateSelect($district, city ? city.districts.map((district) => district.name) : [], 'Chọn Quận / Huyện');
    populateSelect($ward, [], 'Chọn Phường / Xã');
    $district.prop('disabled', !city);
    $ward.prop('disabled', true);
    clearFieldError('customer-city');
    clearFieldError('customer-district');
    clearFieldError('customer-ward');
  }

  function updateWards(provinceName, districtName) {
    const city = addressData.find((province) => province.name === provinceName);
    const district = city?.districts.find((entry) => entry.name === districtName);
    const wards = district?.wards || [];
    populateSelect($('#customer-ward'), wards, 'Chọn Phường / Xã');
    $('#customer-ward').prop('disabled', wards.length === 0);
    clearFieldError('customer-district');
    clearFieldError('customer-ward');
  }

  function prefillFromAccount() {
    if (!currentUser) return;

    $('#customer-name').val(currentUser.name);
    $('#customer-phone').val(currentUser.phone);
    $('#customer-email').val(currentUser.email);

    const address = currentUser.defaultAddress;
    if (!address) return;

    $('#customer-city').val(address.province || '');
    updateDistricts(address.province || '');
    $('#customer-district').val(address.district || '');
    updateWards(address.province || '', address.district || '');
    $('#customer-ward').val(address.ward || '');
    $('#customer-street').val(address.street || '');
  }

  function clearFieldError(id) {
    const $field = $(`#${id}`);
    $field.removeAttr('aria-invalid');
    $(`#error-${id}`).text('');
  }

  function showFieldError(id, message) {
    $(`#${id}`).attr('aria-invalid', 'true');
    $(`#error-${id}`).text(message);
  }

  function validateField(id) {
    const $field = $(`#${id}`);
    const value = $field.val().trim();
    let message = '';

    if (!value) {
      const labels = {
        'customer-name': 'Vui lòng nhập họ và tên người nhận.',
        'customer-phone': 'Vui lòng nhập số điện thoại.',
        'customer-email': 'Vui lòng nhập email.',
        'customer-city': 'Vui lòng chọn Tỉnh / Thành phố.',
        'customer-district': 'Vui lòng chọn Quận / Huyện.',
        'customer-ward': 'Vui lòng chọn Phường / Xã.',
        'customer-street': 'Vui lòng nhập số nhà và tên đường.'
      };
      message = labels[id] || 'Vui lòng điền thông tin này.';
    } else if (id === 'customer-phone') {
      const normalizedPhone = value.replace(/[\s().-]/g, '');
      if (!/^0\d{9}$/.test(normalizedPhone)) {
        message = 'Số điện thoại cần gồm đúng 10 chữ số và bắt đầu bằng 0.';
      }
    } else if (id === 'customer-email' && !emailPattern.test(value)) {
      message = 'Vui lòng nhập địa chỉ email hợp lệ.';
    }

    if (message) {
      showFieldError(id, message);
      return false;
    }
    clearFieldError(id);
    return true;
  }

  function validateForm() {
    const fields = [
      'customer-name',
      'customer-phone',
      'customer-email',
      'customer-city',
      'customer-district',
      'customer-ward',
      'customer-street'
    ];
    const invalidFields = fields.filter((id) => !validateField(id));

    if (invalidFields.length > 0) {
      $(`#${invalidFields[0]}`).trigger('focus');
      return false;
    }
    return true;
  }

  function showVoucherMessage(message, success) {
    $('#voucher-message')
      .removeClass('is-success is-error')
      .addClass(success ? 'is-success' : 'is-error')
      .text(message);
  }

  function applyVoucher() {
    const code = $('#voucher-code').val().trim().toUpperCase();
    appliedVoucher = code || null;
    $('#voucher-code').val(code);
    if (!code) showVoucherMessage('Đã bỏ mã giảm giá.', true);
    refreshQuote(true);
  }

  function getPaymentLabel(method) {
    const labels = {
      cod: 'Thanh toán khi nhận hàng (COD)',
      vietqr: 'VietQR (minh họa)',
      vnpay: 'VNPAY (minh họa)'
    };
    return labels[method] || labels.cod;
  }

  async function refreshOrders() {
    if (!confirmationId && (currentUser || cart?.items.length)) return;
    try {
      const { orders } = await account.request('orders');
      const current = orders.find(order => order.id === confirmationId);
      if (current) $('#order-status').text(current.status);
      if (!currentUser && !cart?.items.length && orders.length) {
        $formMessage.text('Đơn trong phiên này · ' + orders.map(o => o.id + ' — ' + o.status).join(' · '));
      }
    } catch (error) { $formMessage.text(error.message); }
  }

  async function showOrderConfirmation() {
    if (cartChanged || !quote || submitting || $submit.prop('disabled')) return;
    submitting = true;
    $submit.prop('disabled', true);
    const value = id => $('#customer-' + id).val().trim();
    const data = {
      ...basket(), requestId, expectedTotal: quote.total,
      name: value('name'), phone: value('phone'), email: value('email'), note: value('note'),
      address: { province: value('city'), district: value('district'), ward: value('ward'), street: value('street') },
      payment: $('input[name="payment"]:checked').val(),
      samples: cart.samples, giftWrap: cart.giftWrap, giftMessage: cart.giftMessage
    };
    let order;
    try {
      sessionStorage.setItem(RETRY_KEY, requestId);
      const result = await account.request('placeOrder', data);
      order = result.order;
      currentUser = result.user;
    } catch (error) {
      submitting = false;
      await refreshQuote();
      $formMessage.text(error.message);
      return;
    }
    confirmationId = order.id;
    // Một tab khác có thể vừa bắt đầu giỏ hàng mới.
    if (readCart()?.requestId === cart.requestId) localStorage.removeItem(CART_KEY);
    sessionStorage.removeItem(RETRY_KEY);
    const recipient = order.recipient;
    $('#order-number').text(order.id);
    $('#order-recipient').empty().append(
      $('<strong>').text(recipient.name),
      $('<span>').text(recipient.address),
      $('<span>').text(recipient.phone + ' · ' + recipient.email),
      $('<span>').text((order.shippingMethod === 'express' ? 'Giao nhanh' : 'Giao tiêu chuẩn') + ' · ' +
        (order.shipping ? formatVnd(order.shipping) : 'Miễn phí')),
      $('<span>').text(getPaymentLabel(order.payment) + ' · Tổng ' + formatVnd(order.total)),
      $('<strong id="order-status">').text(order.status)
    );
    $('#order-modal-description').text(currentUser
      ? 'Đã dùng ' + order.pointsUsed + ' điểm. Điểm thưởng sẽ được cộng khi đơn hoàn thành.'
      : 'Đã ghi nhận đơn hàng. Bạn có thể xem trạng thái tại trang thanh toán trong phiên này.');
    lastFocusedElement = document.activeElement;
    $modal.addClass('is-open').attr('aria-hidden', 'false');
    $('body').addClass('order-modal-open');
    $('.order-card__close').trigger('focus');
    cart = { items: [], samples: [], giftWrap: false, giftMessage: '' };
    await refreshQuote();
    refreshOrders();
  }

  function closeOrderModal() {
    if (!$modal.hasClass('is-open')) return;
    $modal.removeClass('is-open').attr('aria-hidden', 'true');
    $('body').removeClass('order-modal-open');
    if (lastFocusedElement?.isConnected) lastFocusedElement.focus();
  }

  addressData.forEach((province) => {
    $('#customer-city').append($('<option>').val(province.name).text(province.name));
  });

  $('#customer-city').on('change', function () {
    updateDistricts(this.value);
  });
  $('#customer-district').on('change', function () {
    updateWards($('#customer-city').val(), this.value);
  });

  $form.on('input change', 'input,select', function () {
    if (this.id && this.id.startsWith('customer-')) validateField(this.id);
  });

  $('input[name="shipping"]').on('change', () => refreshQuote());
  $('input[name="payment"]').on('change', updatePaymentDetail);
  $('#use-points').on('change', function () {
    if (this.checked && Number($('#points-to-use').val()) === 0) {
      $('#points-to-use').val(quote?.maxPoints || 0);
    }
    renderTotals();
    refreshQuote();
  });
  $('#points-to-use').on('input change', () => refreshQuote());
  $('#voucher-apply').on('click', applyVoucher);
  $('#voucher-code').on('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      applyVoucher();
    }
  });

  $form.on('submit', function (event) {
    event.preventDefault();
    if (!cart?.items.length) {
      $formMessage.text('Giỏ hàng đang trống. Hãy quay lại bộ sưu tập để chọn sản phẩm.');
      return;
    }
    if (validateForm()) showOrderConfirmation();
  });

  $('[data-close-order]').on('click', closeOrderModal);
  $(document).on('keydown', function (event) {
    if (!$modal.hasClass('is-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeOrderModal();
      return;
    }

    if (event.key === 'Tab') {
      const $focusable = $modal.find('a[href],button:not(:disabled)').filter(':visible');
      const first = $focusable[0];
      const last = $focusable[$focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  prefillFromAccount();
  refreshQuote();
  account.request('vouchers').then(({ vouchers }) => {
    for (const code of vouchers) $('.voucher-hints').append($('<span>').text(code));
  }).catch(error => showVoucherMessage(error.message, false));
  refreshOrders();
  window.addEventListener('storage', event => {
    if (event.key !== CART_KEY || submitting || !cart?.items.length) return;
    cartChanged = true;
    ++revision;
    quote = null;
    $submit.prop('disabled', true);
    $formMessage.text('Giỏ hàng đã thay đổi ở tab khác. Vui lòng tải lại trước khi đặt hàng.');
  });
  window.addEventListener('focus', refreshOrders);
  setInterval(() => {
    if (!document.hidden && confirmationId && $modal.hasClass('is-open')) refreshOrders();
  }, 10000);
  updatePaymentDetail();
});
