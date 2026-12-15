$(function () {
  const CART_KEY = 'sillage_cart';
  const ORDERS_KEY = 'sillage_orders';
  const FREE_SHIPPING_THRESHOLD = 5000000;
  const STANDARD_SHIPPING = 35000;
  const EXPRESS_SHIPPING = 60000;
  const POINT_VALUE = 100;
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
  let cart = readCart();
  let currentUser = account.getCurrentUser();
  let appliedVoucher = null;
  let lastFocusedElement = null;
  let pendingOrderNumber = null;
  const paymentReference = createPaymentReference();

  function readCart() {
    let storedCart;

    try {
      storedCart = window.localStorage.getItem(CART_KEY);
    } catch (error) {
      console.error('Không thể đọc giỏ hàng từ localStorage.', error);
      return null;
    }

    function readOrders() {
      const serialized = window.localStorage.getItem(ORDERS_KEY);
      if (serialized === null) return [];
      const parsed = JSON.parse(serialized);
      if (!Array.isArray(parsed)) {
        throw new TypeError('Lịch sử đơn hàng đã lưu không đúng định dạng.');
      }
      return parsed;
    }

    if (!storedCart) return { items: [], samples: [], giftWrap: false, giftMessage: '' };

    try {
      const parsed = JSON.parse(storedCart);
      if (!parsed || !Array.isArray(parsed.items)) {
        throw new TypeError('Dữ liệu giỏ hàng không đúng định dạng.');
      }

      const items = parsed.items
        .filter((item) => item && typeof item.name === 'string' && item.name.trim())
        .map((item) => ({
          id: typeof item.id === 'string' ? item.id : item.name,
          name: item.name.trim(),
          brand: typeof item.brand === 'string' ? item.brand : '',
          size: typeof item.size === 'string' ? item.size : '',
          concentration: typeof item.concentration === 'string' ? item.concentration : '',
          price: Number.isSafeInteger(item.price) && item.price >= 0 ? item.price : 0,
          quantity: Number.isSafeInteger(item.quantity) && item.quantity > 0 ? item.quantity : 1,
          image: safeImageSource(item.image),
          visual: {
            tone: typeof item.visual?.tone === 'string' && /^tone-[a-z0-9-]+$/.test(item.visual.tone)
              ? item.visual.tone
              : 'tone-cocoa',
            bottleClasses: Array.isArray(item.visual?.bottleClasses)
              ? item.visual.bottleClasses.filter((name) => typeof name === 'string' && /^bottle-[a-z0-9-]+$/.test(name))
              : [],
            label: typeof item.visual?.label === 'string' ? item.visual.label : item.name,
            labelSub: typeof item.visual?.labelSub === 'string' ? item.visual.labelSub : ''
          }
        }));

      return {
        items,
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

  function safeImageSource(source) {
    if (typeof source !== 'string' || source.trim() === '') return '';

    try {
      const url = new URL(source, window.location.href);
      return ['https:', 'http:', 'file:'].includes(url.protocol) ? url.href : '';
    } catch (error) {
      console.error('Đường dẫn hình ảnh sản phẩm không hợp lệ.', error);
      return '';
    }
  }

  function getValidItems() {
    if (!cart) return [];
    return cart.items.filter((item) => item.quantity > 0);
  }

  function getSubtotal() {
    return getValidItems().reduce((total, item) => total + item.price * item.quantity, 0);
  }

  function getShippingCost() {
    if (!cart || getValidItems().length === 0) return 0;
    if (appliedVoucher === 'FREESHIP') return 0;
    if ($('input[name="shipping"]:checked').val() === 'express') return EXPRESS_SHIPPING;
    return getSubtotal() >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  }

  function getDiscount() {
    return appliedVoucher === 'SILLAGE10' ? Math.floor(getSubtotal() * 0.1) : 0;
  }

  function getPrePointsTotal() {
    return Math.max(0, getSubtotal() + getShippingCost() - getDiscount());
  }

  function getMaximumPointsToUse() {
    return currentUser ? Math.min(currentUser.points, Math.floor(getPrePointsTotal() / POINT_VALUE)) : 0;
  }

  function getPointsToUse() {
    if (!currentUser || !$('#use-points').is(':checked')) return 0;
    const requested = Math.max(0, Math.floor(Number($('#points-to-use').val()) || 0));
    return Math.min(requested, getMaximumPointsToUse());
  }

  function getPointsDiscount() {
    return getPointsToUse() * POINT_VALUE;
  }

  function getGrandTotal() {
    return Math.max(0, getPrePointsTotal() - getPointsDiscount());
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
    const items = getValidItems();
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
    const maximumPoints = getMaximumPointsToUse();
    const $pointsInput = $('#points-to-use');
    if (canUsePoints && Number($pointsInput.val()) > maximumPoints) {
      $pointsInput.val(maximumPoints);
    }
    $('#checkout-loyalty').prop('hidden', !hasUser);
    $('#checkout-member-note').prop('hidden', hasUser);
    $('#available-points').text(hasUser ? currentUser.points : 0);
    $('#points-use-controls').prop('hidden', !canUsePoints);
    $pointsInput.prop('disabled', !canUsePoints).attr('max', maximumPoints);
    $('#points-use-hint').text(
      maximumPoints > 0
        ? `Bạn có thể dùng tối đa ${maximumPoints} điểm cho đơn hàng này.`
        : 'Đơn hàng hiện chưa đủ giá trị để sử dụng điểm.'
    );

    const subtotal = getSubtotal();
    const shipping = getShippingCost();
    const discount = getDiscount();
    const standardShipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
    const shippingWithoutVoucher = $('input[name="shipping"]:checked').val() === 'express'
      ? EXPRESS_SHIPPING
      : standardShipping;

    $('#standard-shipping-price').text(standardShipping === 0 ? 'Miễn phí' : formatVnd(STANDARD_SHIPPING));
    $('#checkout-subtotal').text(formatVnd(subtotal));
    $('#checkout-shipping').text(shipping === 0 ? 'Miễn phí' : formatVnd(shipping));
    $('#checkout-discount-row').prop('hidden', discount === 0 && !(appliedVoucher === 'FREESHIP' && shippingWithoutVoucher > 0));
    $('#checkout-discount').text(discount > 0 ? `−${formatVnd(discount)}` : 'Miễn phí vận chuyển');
    $('#checkout-points-row').prop('hidden', getPointsDiscount() === 0);
    $('#checkout-points-discount').text(`−${formatVnd(getPointsDiscount())}`);
    $('#checkout-total').text(formatVnd(getGrandTotal()));
    $('#vietqr-amount').text(formatVnd(getGrandTotal()));
    $('#vietqr-reference').text(`SILLAGE ${paymentReference}`);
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
    if (!code) {
      appliedVoucher = null;
      showVoucherMessage('Vui lòng nhập mã giảm giá.', false);
      renderTotals();
      return;
    }

    if (code === 'SILLAGE10' || code === 'FREESHIP') {
      appliedVoucher = code;
      $('#voucher-code').val(code);
      showVoucherMessage(
        code === 'SILLAGE10'
          ? 'Mã hợp lệ — giảm 10% trên tạm tính.'
          : 'Mã hợp lệ — miễn phí vận chuyển.',
        true
      );
    } else {
      appliedVoucher = null;
      showVoucherMessage('Mã giảm giá không hợp lệ hoặc đã hết hạn.', false);
    }
    renderTotals();
  }

  function getPaymentLabel() {
    const labels = {
      cod: 'Thanh toán khi nhận hàng (COD)',
      vietqr: 'Chuyển khoản ngân hàng (VietQR)',
      vnpay: 'Ví điện tử VNPAY / Thẻ ngân hàng'
    };
    return labels[$('input[name="payment"]:checked').val()] || labels.cod;
  }

  function createOrderNumber() {
    const year = new Date().getFullYear();
    const suffix = String(Math.floor(Math.random() * 9000) + 1000);
    return `#SLG-${year}${suffix}`;
  }

  function showOrderConfirmation() {
    const shippingCost = getShippingCost();
    const grandTotal = getGrandTotal();
    const subtotal = getSubtotal();
    const voucherDiscount = getDiscount();
    const pointsUsed = getPointsToUse();
    const pointsDiscount = pointsUsed * POINT_VALUE;
    const pointsEarned = currentUser
      ? Math.floor(Math.max(0, subtotal - voucherDiscount - pointsDiscount) / 100000) * 10
      : 0;
    const orderNumber = pendingOrderNumber || createOrderNumber();
    const createdAt = new Date().toISOString();
    const shippingLabel = $('input[name="shipping"]:checked')
      .closest('.choice-card')
      .find('.choice-card__copy strong')
      .text();
    const paymentLabel = getPaymentLabel();
    const recipient = {
      name: $('#customer-name').val().trim(),
      phone: $('#customer-phone').val().trim(),
      email: $('#customer-email').val().trim(),
      address: [
        $('#customer-street').val().trim(),
        $('#customer-ward').val(),
        $('#customer-district').val(),
        addressData.find((province) => province.name === $('#customer-city').val())?.name
      ].filter(Boolean).join(', ')
    };
    const order = {
        id: orderNumber,
        userEmail: currentUser?.email || recipient.email,
        createdAt,
        items: getValidItems().map((item) => ({
          id: item.id,
          name: item.name,
          brand: item.brand,
          size: item.size,
          concentration: item.concentration,
          price: item.price,
          quantity: item.quantity
        })),
        samples: cart.samples.slice(),
        giftWrap: cart.giftWrap,
        giftMessage: cart.giftMessage,
        subtotal,
        shipping: shippingCost,
        voucher: appliedVoucher,
        voucherDiscount,
        pointsUsed,
        pointsDiscount,
        pointsEarned,
        total: grandTotal,
        shippingMethod: $('input[name="shipping"]:checked').val(),
        paymentMethod: $('input[name="payment"]:checked').val(),
        recipient,
        status: 'Chờ xác nhận'
    };

    try {
        if (currentUser) {
          currentUser = account.updateUser(currentUser.email, (user) => {
            if (user.orders.some((savedOrder) => savedOrder.id === orderNumber)) return user;
            if (user.points < pointsUsed) {
              throw new Error('Số điểm khả dụng đã thay đổi. Vui lòng tải lại trang và thử lại.');
            }

            user.points = user.points - pointsUsed + pointsEarned;
            user.lifetimePoints += pointsEarned;
            user.orders = [order, ...user.orders];
            const transactions = [];
            if (pointsUsed > 0) {
              transactions.push({
                id: `${orderNumber}-redeem`,
                type: 'redeemed',
                points: -pointsUsed,
                description: `Đổi điểm cho đơn hàng ${orderNumber}`,
                orderId: orderNumber,
                createdAt
              });
            }
            if (pointsEarned > 0) {
              transactions.push({
                id: `${orderNumber}-earned`,
                type: 'earned',
                points: pointsEarned,
                description: `Tích điểm từ đơn hàng ${orderNumber}`,
                orderId: orderNumber,
                createdAt
              });
            }
            user.pointsHistory = [...transactions, ...user.pointsHistory];
            return user;
          });
        }

        const savedOrders = readOrders();
        if (!savedOrders.some((savedOrder) => savedOrder && savedOrder.id === orderNumber)) {
          window.localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...savedOrders]));
        }
      window.localStorage.removeItem(CART_KEY);
    } catch (error) {
        console.error('Không thể lưu đơn hàng hoặc cập nhật điểm thành viên.', error);
        $formMessage.text(error.message || 'Không thể cập nhật đơn hàng đã lưu. Vui lòng thử lại.');
      return;
    }

    $('#order-number').text(orderNumber);
    $('#order-recipient').empty().append(
      $('<strong>').text(recipient.name),
      $('<span>').text(recipient.address),
      $('<span>').text(`${recipient.phone} · ${recipient.email}`),
      $('<span>').text(`Vận chuyển: ${shippingLabel} · ${shippingCost === 0 ? 'Miễn phí' : formatVnd(shippingCost)}`),
      $('<span>').text(`Thanh toán: ${paymentLabel} · Tổng ${formatVnd(grandTotal)}`),
      ...(currentUser ? [
        $('<span>').text(`Điểm sử dụng: ${pointsUsed} · Điểm nhận: ${pointsEarned} · Số dư: ${currentUser.points}`)
      ] : [])
    );
    $('#order-modal-description').text(
      currentUser
        ? 'Đơn hàng đã được lưu trên thiết bị này. Điểm thành viên và lịch sử đơn hàng đã được cập nhật.'
        : 'Đơn hàng demo đã được ghi nhận trên thiết bị này. Chưa có đơn hàng hoặc giao dịch nào được gửi tới cửa hàng.'
    );
    lastFocusedElement = document.activeElement;
    $modal.addClass('is-open').attr('aria-hidden', 'false');
    $('body').addClass('order-modal-open');
    $('.order-card__close').trigger('focus');
    cart = { items: [], samples: [], giftWrap: false, giftMessage: '' };
    pendingOrderNumber = null;
    appliedVoucher = null;
    renderItems();
    renderTotals();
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

  $('input[name="shipping"]').on('change', renderTotals);
  $('input[name="payment"]').on('change', updatePaymentDetail);
  $('#use-points').on('change', function () {
    if (this.checked && Number($('#points-to-use').val()) === 0) {
      $('#points-to-use').val(getMaximumPointsToUse());
    }
    renderTotals();
  });
  $('#points-to-use').on('input change', renderTotals);
  $('#voucher-apply').on('click', applyVoucher);
  $('#voucher-code').on('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      applyVoucher();
    }
  });

  $form.on('submit', function (event) {
    event.preventDefault();
    if (!cart || getValidItems().length === 0) {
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
  renderItems();
  renderTotals();
  updatePaymentDetail();
});
