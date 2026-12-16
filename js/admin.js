$(async function () {
  await window.SillageAccount.ready;
  const account = window.SillageAccount;
  const productStore = window.SillageProductStore;
  let pointsRequestId;
  const tabTitles = {
    overview: 'Tổng quan',
    products: 'Quản lý sản phẩm',
    orders: 'Quản lý đơn hàng',
    members: 'Thành viên & điểm thưởng'
  };

  if (!account || !productStore) {
    throw new Error('Không tải được dữ liệu quản trị SILLAGE.');
  }

  const currentUser = account.getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    window.location.replace('auth.html?next=admin.html');
    return;
  }

  let products = [];
  let users = [];
  let orders = [];
  let productsLoadFailed = false;
  let currentModalOrderId = '';
  let lastFocusedElement = null;
  let toastTimer;
  const $message = $('#admin-message');

  function normalize(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('vi');
  }

  function formatVnd(value) {
    return `${new Intl.NumberFormat('vi-VN').format(Number(value) || 0)}₫`;
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Chưa rõ ngày';
    return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  }

  function showMessage(message, type) {
    $message.removeClass('is-error is-success')
      .addClass(type ? `is-${type}` : '')
      .text(message);
  }

  function showToast(message, type) {
    const $toast = $('#admin-toast');
    window.clearTimeout(toastTimer);
    $toast.removeClass('is-error')
      .toggleClass('is-error', type === 'error')
      .text(message)
      .prop('hidden', false);
    toastTimer = window.setTimeout(() => $toast.prop('hidden', true), 3500);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch (error) {
        console.warn('Clipboard API không khả dụng, thử phương thức sao chép dự phòng.', error);
      }
    }

    const temporaryField = document.createElement('textarea');
    temporaryField.value = text;
    temporaryField.setAttribute('readonly', '');
    temporaryField.style.position = 'fixed';
    temporaryField.style.left = '-9999px';
    const previousFocus = document.activeElement;
    document.body.appendChild(temporaryField);
    temporaryField.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } finally {
      temporaryField.remove();
      if (previousFocus?.isConnected) previousFocus.focus();
    }
    if (!copied) throw new Error('Trình duyệt không cho phép sao chép mã vào Clipboard.');
  }

  function reportClipboardError(error) {
    console.error('Không thể sao chép mã sản phẩm vào Clipboard.', error);
    const message = error.message || 'Không thể sao chép mã. Hãy chọn và sao chép thủ công.';
    showMessage(message, 'error');
    showToast(message, 'error');
  }

  async function copyExportedProducts() {
    const code = $('#export-products-code').val();
    if (typeof code !== 'string' || !code) return;
    try {
      await copyToClipboard(code);
      showToast('Đã sao chép mã dữ liệu sản phẩm vào Clipboard!');
    } catch (error) {
      reportClipboardError(error);
    }
  }

  async function exportProducts() {
    try {
      await refreshAdmin();
      const code = JSON.stringify(products, null, 2);
      $('#export-products-code').val(code);
      openModal('export-products-modal');
      await copyExportedProducts();
    } catch (error) {
      reportClipboardError(error);
    }
  }

  async function refreshAdmin() {
    const data = await account.request('admin');
    ({ products, orders, users } = data);
    productsLoadFailed = false;
    renderAll();
  }

  async function refreshWhenVisible() {
    if ($('.admin-modal.is-open').length) return;
    try { await refreshAdmin(); }
    catch (error) {
      if (error.status === 403) location.replace('auth.html?next=admin.html');
      productsLoadFailed = true;
      showMessage(error.message, 'error');
    }
  }

  async function submitChange(event, action, data, message, errorField) {
    const button = $(event.currentTarget).find('button[type="submit"]');
    if (button.prop('disabled')) return;
    button.prop('disabled', true);
    try {
      await account.request(action, data);
      closeModal($(event.currentTarget).closest('.admin-modal'));
      showToast(message, 'success');
      await refreshWhenVisible();
    } catch (error) {
      if (errorField) $(errorField).addClass('is-error').text(error.message);
      else alert(error.message);
    } finally { button.prop('disabled', false); }
  }

  function statusClass(status) {
    if (status === 'Hoàn thành') return 'admin-status--completed';
    if (status === 'Đã hủy') return 'admin-status--cancelled';
    if (status === 'Đang giao hàng') return 'admin-status--shipping';
    return '';
  }

  function cell(text, className) {
    const element = $('<td>').text(text == null ? '' : text);
    if (className) element.addClass(className);
    return element;
  }

  function renderDashboard() {
    const completedRevenue = orders
      .filter((order) => order.status === 'Hoàn thành')
      .reduce((sum, order) => sum + order.total, 0);
    $('#admin-revenue').text(formatVnd(completedRevenue));
    $('#admin-order-count').text(orders.length);
    $('#admin-product-count').text(products.filter(p => p.active).length);
    $('#admin-member-count').text(users.filter((entry) => entry.role === 'user').length);

    const latest = orders.slice().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 5);
    const $body = $('#latest-orders-body').empty();
    $('#latest-orders-empty').prop('hidden', latest.length > 0);
    latest.forEach((order) => {
      const $row = $('<tr>');
      const $reference = cell(order.id, 'admin-table__reference');
      const $customer = $('<td>').append(
        $('<strong>').text(order.recipient.name || 'Khách hàng'),
        $('<small>').text(order.userEmail || order.recipient.email || '')
      );
      const $status = $('<td>').append(
        $('<span>').addClass(`admin-status ${statusClass(order.status)}`).text(order.status)
      );
      $row.append(
        $reference,
        $customer,
        cell(formatDate(order.createdAt)),
        cell(formatVnd(order.total)),
        $status
      ).attr('data-order-view', order.id).addClass('admin-table__clickable');
      $body.append($row);
    });
  }

  function renderProducts() {
    const query = normalize($('#product-search').val());
    const filtered = products.filter((product) => normalize([
      product.name,
      product.brand,
      product.categoryLabel,
      product.concentration,
      product.size
    ].join(' ')).includes(query));
    const $body = $('#products-table-body').empty();
    $('#products-empty').prop('hidden', filtered.length > 0);

    filtered.forEach((product) => {
      const $image = $('<div>').addClass('admin-product-image');
      if (product.image) {
        $image.append($('<img>').attr({ src: product.image, alt: product.name, loading: 'lazy' }));
      } else {
        $image.addClass('admin-product-image--fallback').text(product.name.slice(0, 1));
      }

      const $actions = $('<div>').addClass('admin-table__actions').append(
        $('<button>').attr({ type: 'button', 'data-edit-product': product.id }).addClass('admin-icon-button').text('Sửa'),
        $('<button>').attr({ type: 'button', 'data-delete-product': product.id }).addClass('admin-icon-button admin-icon-button--danger').text('Ngừng bán').prop('disabled', !product.active)
      );
      $body.append(
        $('<tr>').append(
          $('<td>').append($image),
          $('<td>').append($('<strong>').text(product.name), $('<small>').text(product.active ? 'Kho: ' + product.stock : 'Ngừng bán')),
          cell(product.brand),
          cell(productStore.CATEGORY_LABELS[product.category]),
          cell(`${product.concentration} · ${product.size}`),
          cell(formatVnd(product.price)),
          $('<td>').append($actions)
        )
      );
    });
  }

  function renderOrders() {
    const selectedStatus = $('#order-status-filter').val() || 'all';
    const filtered = orders
      .filter((order) => selectedStatus === 'all' || order.status === selectedStatus)
      .slice()
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    const $body = $('#orders-table-body').empty();
    $('#orders-empty').prop('hidden', filtered.length > 0);

    filtered.forEach((order) => {
      const $status = $('<td>').append(
        $('<span>').addClass(`admin-status ${statusClass(order.status)}`).text(order.status)
      );
      const $detail = $('<button>').attr({
        type: 'button',
        'data-order-view': order.id,
        'aria-label': `Xem chi tiết đơn ${order.id}`
      }).addClass('admin-icon-button').text('Xem');
      const $customer = $('<td>').append(
        $('<strong>').text(order.recipient.name || 'Khách hàng'),
        $('<small>').text(order.userEmail || order.recipient.email || '')
      );
      $body.append(
        $('<tr>').append(
          cell(order.id, 'admin-table__reference'),
          $customer,
          cell(order.recipient.address || '', 'admin-table__address'),
          cell(formatVnd(order.total)),
          $status,
          $('<td>').append($detail)
        )
      );
    });
  }

  function renderMembers() {
    const query = normalize($('#member-search').val());
    const members = users.filter((entry) => normalize(`${entry.name} ${entry.email}`).includes(query));
    const $body = $('#members-table-body').empty();
    $('#members-empty').prop('hidden', members.length > 0);

    members.forEach((member) => {
      const $adjust = member.role === 'user'
        ? $('<button>').attr({
          type: 'button',
          'data-adjust-member': member.email
        }).addClass('admin-icon-button').text('Điều chỉnh điểm')
        : $('<span>').text('—');
      $body.append(
        $('<tr>').append(
          cell(member.name),
          cell(member.email),
          cell(member.role === 'admin' ? 'Quản trị' : 'Thành viên'),
          cell(member.tier),
          cell(`${member.points} điểm`),
          $('<td>').append($adjust)
        )
      );
    });
  }

  function renderAll() {
    renderDashboard();
    renderProducts();
    renderOrders();
    renderMembers();
  }

  function setTab(tab, updateLocation = true) {
    const activeTab = Object.prototype.hasOwnProperty.call(tabTitles, tab) ? tab : 'overview';
    $('[data-admin-tab]').each(function () {
      const selected = this.dataset.adminTab === activeTab;
      $(this).attr('aria-selected', String(selected));
      $(`[data-admin-panel="${this.dataset.adminTab}"]`).prop('hidden', !selected);
    });
    $('#admin-page-title').text(tabTitles[activeTab]);
    if (updateLocation && window.location.hash !== `#${activeTab}`) {
      const nextUrl = new URL(window.location.href);
      nextUrl.hash = activeTab;
      try {
        window.history.replaceState(null, '', nextUrl.href);
      } catch (error) {
        console.warn('Không thể thay URL tab quản trị bằng History API; dùng fragment dự phòng.', error);
        window.location.hash = activeTab;
      }
    }
  }

  function openModal(id) {
    lastFocusedElement = document.activeElement;
    const $modal = $(`#${id}`);
    $modal.addClass('is-open').attr('aria-hidden', 'false');
    $('body').addClass('admin-modal-open');
    $modal.find('input:not([type="hidden"]):enabled,select:enabled,button:not([data-close-modal])').first().trigger('focus');
  }

  function closeModal($modal) {
    if (!$modal.hasClass('is-open')) return;
    $modal.removeClass('is-open').attr('aria-hidden', 'true');
    if ($('.admin-modal.is-open').length === 0) $('body').removeClass('admin-modal-open');
    if (lastFocusedElement?.isConnected) lastFocusedElement.focus();
  }

  function openProductModal(product) {
    if (productsLoadFailed) {
      showMessage('Không thể thay đổi sản phẩm khi danh mục chưa tải được.', 'error');
      return;
    }
    const existing = product || null;
    $('#product-form')[0].reset();
    $('#product-form-message').empty();
    $('#product-id').val(existing?.id || '').data('version', existing?.version || 0);
    $('#product-origin').val(existing?.origin || '');
    $('#product-region').val(existing?.region || 'europe');
    $('#product-stock').val(existing?.stock ?? 25);
    $('#product-active').val(existing?.active === false ? '0' : '1');
    $('#product-name').val(existing?.name || '');
    $('#product-brand').val(existing?.brand || '');
    $('#product-category').val(existing?.category || 'floral');
    $('#product-concentration').val(existing?.concentration || 'Eau de Parfum');
    $('#product-size').val(existing?.size || '100 ml');
    $('#product-audience').val(existing?.audience || 'Unisex');
    $('#product-notes').val(existing?.notes || '');
    $('#product-price').val(existing?.price || '');
    $('#product-image').val(existing?.image || '');
    $('#product-modal-title').text(existing ? 'Chỉnh sửa nước hoa' : 'Thêm nước hoa mới');
    openModal('product-modal');
  }

  function saveProduct(event) {
    event.preventDefault();
    const value = key => $('#product-' + key).val().trim();
    const data = Object.fromEntries(['id','name','brand','category','origin','region','notes','image','size',
      'concentration','audience'].map(key => [key, value(key)]));
    Object.assign(data, {
      stock: value('stock') === '' ? null : Number(value('stock')),
      price: Number(value('price')), active: value('active') === '1',
      version: $('#product-id').data('version')
    });
    submitChange(event, 'saveProduct', data, 'Đã lưu sản phẩm.', '#product-form-message');
  }

  async function deleteProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product || !confirm('Ngừng bán ' + product.name + '?')) return;
    try {
      await account.request('deleteProduct', { id, version: product.version });
      showToast('Đã ngừng bán sản phẩm.', 'success');
      await refreshWhenVisible();
    } catch (error) { showMessage(error.message, 'error'); }
  }

  function openOrderDetails(id) {
    const order = orders.find((entry) => entry.id === id);
    if (!order) return;
    currentModalOrderId = order.id;
    $('#order-detail-id').val(order.id);
    $('#order-modal-title').text(`Đơn hàng ${order.id}`);
    const terminal = ['Đã hủy', 'Hoàn thành'].includes(order.status);
    $('#order-detail-status').val(order.status).prop('disabled', terminal);
    $('#order-detail-status option:first').prop('disabled', order.status !== 'Chờ xác nhận');
    $('#order-status-form button').prop('disabled', terminal);

    const $content = $('<div>').addClass('order-detail');
    const $recipient = $('<section>').addClass('order-detail__section');
    $recipient.append(
      $('<h3>').text('Thông tin giao hàng'),
      $('<p>').text(order.recipient.name || 'Khách hàng'),
      $('<p>').text(order.recipient.phone || ''),
      $('<p>').text(order.recipient.email || order.userEmail || ''),
      $('<p>').text(order.recipient.address || ''),
      $('<p>').text(`Đặt lúc ${formatDate(order.createdAt)}`)
    );
    const $itemsSection = $('<section>').addClass('order-detail__section');
    const $items = $('<ul>').addClass('order-detail__items');
    order.items.forEach((item) => {
      const name = `${item.name || 'Sản phẩm'} × ${Number(item.quantity) || 1}`;
      const amount = formatVnd((Number(item.price) || 0) * (Number(item.quantity) || 1));
      $items.append($('<li>').append($('<span>').text(name), $('<strong>').text(amount)));
    });
    $itemsSection.append($('<h3>').text('Sản phẩm'), $items);
    if (Array.isArray(order.samples) && order.samples.length) {
      $itemsSection.append($('<p>').text(`Mẫu thử: ${order.samples.join(', ')}`));
    }
    if (order.giftWrap) {
      $itemsSection.append($('<p>').text(`Gói quà: ${order.giftMessage || 'Có thiệp viết tay'}`));
    }
    $itemsSection.append(
      $('<p>').text((order.shippingMethod === 'express' ? 'Giao nhanh' : 'Giao tiêu chuẩn') + ' · ' + formatVnd(order.shipping)),
      $('<p>').text(order.payment === 'cod' ? 'COD' : order.payment.toUpperCase() + ' (minh họa)'),
      $('<p>').text('Giảm giá ' + (order.voucher || '') + ' · ' + formatVnd(order.discount) + ' · Đổi ' + order.pointsUsed + ' điểm'),
      $('<p>').text(order.note || '')
    );
    const $total = $('<div>').addClass('order-detail__total').append(
      $('<span>').text('Tổng thanh toán'),
      $('<strong>').text(formatVnd(order.total))
    );
    $content.append($recipient, $itemsSection, $total);
    $('#order-detail-content').empty().append($content);
    openModal('order-modal');
  }

  function updateOrderStatus(event) {
    event.preventDefault();
    submitChange(event, 'status', { id: currentModalOrderId, status: $('#order-detail-status').val() }, 'Đã cập nhật đơn hàng.');
  }

  function openPointsModal(email) {
    const member = users.find((entry) => entry.email === email && entry.role === 'user');
    if (!member) return;
    pointsRequestId = account.requestId();
    $('#member-points-form')[0].reset();
    $('#points-form-message').empty();
    $('#points-member-email').val(member.email);
    $('#points-member-label').text(`${member.name} · ${member.email} · ${member.points} điểm hiện có`);
    openModal('points-modal');
  }

  function adjustMemberPoints(event) {
    event.preventDefault();
    const email = $('#points-member-email').val();
    const adjustment = Number($('#points-adjustment').val());
    const reason = $('#points-reason').val().trim();
    const $formMessage = $('#points-form-message').removeClass('is-error').empty();

    if (!Number.isSafeInteger(adjustment) || adjustment === 0 || !reason) {
      $formMessage.addClass('is-error').text('Nhập số điểm nguyên khác 0 và lý do điều chỉnh.');
      return;
    }

    submitChange(event, 'adjustPoints', { email, amount: adjustment, reason, requestId: pointsRequestId },
      'Đã cập nhật điểm.', '#points-form-message');
  }

  $('[data-admin-tab]').on('click', function () {
    setTab(this.dataset.adminTab, { scroll: true });
  });
  $('[data-admin-tab-link]').on('click', function () {
    setTab(this.dataset.adminTabLink, { scroll: true });
  });
  $('[data-open-product]').on('click', () => openProductModal(null));
  $('#btn-export-products').on('click', exportProducts);
  $('#btn-copy-products').on('click', copyExportedProducts);
  $('#product-form').on('submit', saveProduct);
  $('#product-search').on('input', renderProducts);
  $('#member-search').on('input', renderMembers);
  $('#order-status-filter').on('change', renderOrders);
  $('#order-status-form').on('submit', updateOrderStatus);
  $('#member-points-form').on('submit', adjustMemberPoints);

  $('#products-table-body').on('click', '[data-edit-product]', function () {
    const product = products.find((entry) => entry.id === this.dataset.editProduct);
    if (product) openProductModal(product);
  });
  $('#products-table-body').on('click', '[data-delete-product]', function () {
    deleteProduct(this.dataset.deleteProduct);
  });
  $('#members-table-body').on('click', '[data-adjust-member]', function () {
    openPointsModal(this.dataset.adjustMember);
  });
  $(document).on('click', '[data-order-view]', function () {
    openOrderDetails(this.dataset.orderView);
  });
  $('[data-close-modal]').on('click', function () {
    closeModal($(this).closest('.admin-modal'));
  });
  $(document).on('keydown', function (event) {
    if (event.key === 'Escape') {
      closeModal($('.admin-modal.is-open').last());
    }
  });

  await refreshWhenVisible();
  $('[data-admin-tab],[data-admin-tab-link]').on('click', refreshWhenVisible);
  window.addEventListener('focus', refreshWhenVisible);
  window.addEventListener('hashchange', () => setTab(location.hash.slice(1), false));
  const requestedTab = window.location.hash.slice(1);
  setTab(Object.prototype.hasOwnProperty.call(tabTitles, requestedTab) ? requestedTab : 'overview', false);
  renderAll();
});
