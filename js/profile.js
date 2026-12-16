$(async function () {
  await window.SillageAccount.ready;
  const account = window.SillageAccount;
  const addressData = window.SILLAGE_VIETNAM_ADDRESS?.provinces;
  if (!account) throw new Error('Không tải được hệ thống tài khoản SILLAGE.');
  if (!Array.isArray(addressData)) throw new Error('Không tải được dữ liệu địa chỉ Việt Nam.');

  let user = account.getCurrentUser();
  if (!user) {
    window.location.replace('auth.html?next=profile.html');
    return;
  }

  async function refresh() {
    try {
      user = (await account.request('profile')).profile;
      renderMemberCard();
      renderOrders();
      renderPointsHistory();
      return true;
    } catch (error) {
      if (error.status === 401) location.replace('auth.html?next=profile.html');
      $('#profile-message').addClass('is-error').text(error.message);
      return false;
    }
  }

  const $saveMessage = $('#profile-save-message');
  const phonePattern = /^0\d{9}$/;

  function formatVnd(amount) {
    return `${new Intl.NumberFormat('vi-VN').format(amount)}₫`;
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Ngày chưa xác định';
    return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  }

  function populateSelect($select, values, placeholder) {
    $select.empty().append($('<option>').val('').text(placeholder));
    values.forEach((value) => $select.append($('<option>').val(value).text(value)));
  }

  function updateDistricts(provinceName) {
    const province = addressData.find((entry) => entry.name === provinceName);
    const $district = $('#default-district');
    const $ward = $('#default-ward');
    populateSelect($district, province ? province.districts.map((district) => district.name) : [], 'Chọn Quận / Huyện');
    populateSelect($ward, [], 'Chọn Phường / Xã');
    $district.prop('disabled', !province);
    $ward.prop('disabled', true);
  }

  function updateWards(provinceName, districtName) {
    const province = addressData.find((entry) => entry.name === provinceName);
    const district = province?.districts.find((entry) => entry.name === districtName);
    const wards = district?.wards || [];
    populateSelect($('#default-ward'), wards, 'Chọn Phường / Xã');
    $('#default-ward').prop('disabled', wards.length === 0);
  }

  function getTier(lifetimePoints) {
    if (lifetimePoints >= 500) return { name: 'Gold', progress: 100, hint: 'Bạn đang ở hạng thành viên cao nhất.' };
    if (lifetimePoints >= 200) {
      const progress = ((lifetimePoints - 200) / 300) * 100;
      return { name: 'Silver', progress, hint: `Còn ${500 - lifetimePoints} điểm tích lũy để lên hạng Gold.` };
    }
    return {
      name: 'Member',
      progress: (lifetimePoints / 200) * 100,
      hint: `Còn ${200 - lifetimePoints} điểm tích lũy để lên hạng Silver.`
    };
  }

  function renderMemberCard() {
    const tier = getTier(user.lifetimePoints);
    $('#member-name').text(user.name || 'Thành viên SILLAGE');
    $('#member-email').text(user.email);
    $('#member-tier').text(tier.name);
    $('#member-points').text(user.points);
    $('#member-lifetime').text(`Tổng tích lũy ${user.lifetimePoints} điểm`);
    $('#member-progress-hint').text(tier.hint);
    const percentage = Math.max(0, Math.min(100, tier.progress));
    $('.member-progress').attr('aria-valuenow', String(Math.round(percentage)));
    $('#member-progress-bar').css('width', `${percentage}%`);
  }

  function emptyMessage(message) {
    return $('<p>').addClass('profile-empty').text(message);
  }

  function renderOrders() {
    const $list = $('#profile-orders').empty();
    if (!user.orders.length) {
      $list.append(emptyMessage('Bạn chưa có đơn hàng nào trên tài khoản này.'));
      return;
    }

    user.orders.forEach((order) => {
      const $article = $('<article>').addClass('order-history-card');
      const $header = $('<div>').addClass('order-history-card__header');
      const $reference = $('<div>').append(
        $('<strong>').text(order.id || 'Đơn hàng SILLAGE'),
        $('<span>').text(formatDate(order.createdAt))
      );
      $header.append(
        $reference,
        $('<span>').addClass('order-history-card__status').text(order.status || 'Đã đặt')
      );

      const $items = $('<ul>').addClass('order-history-card__items');
      (Array.isArray(order.items) ? order.items : []).forEach((item) => {
        const meta = [item.brand, item.size, item.concentration].filter(Boolean).join(' · ');
        $items.append(
          $('<li>').text(`${item.name || 'Sản phẩm'}${meta ? ` · ${meta}` : ''} × ${item.quantity || 1}`)
        );
      });

      const $footer = $('<div>').addClass('order-history-card__footer');
      $footer.append(
        $('<span>').text(`Tổng thanh toán ${formatVnd(Number(order.total) || 0)}`),
        $('<span>').text(`+${Number(order.pointsEarned) || 0} điểm`)
      );
      if (Number(order.pointsUsed) > 0) {
        $footer.append($('<small>').text(`Đã sử dụng ${order.pointsUsed} điểm`));
      }
      $article.append($header, $items, $footer);
      $list.append($article);
    });
  }

  function renderPointsHistory() {
    const $list = $('#profile-points-history').empty();
    if (!user.pointsHistory.length) {
      $list.append(emptyMessage('Chưa có giao dịch tích hoặc đổi điểm nào.'));
      return;
    }

    user.pointsHistory.forEach((transaction) => {
      const points = Number(transaction.points) || 0;
      const $row = $('<article>').addClass('points-history-row');
      const $detail = $('<div>').append(
        $('<strong>').text(transaction.description || 'Giao dịch điểm thành viên'),
        $('<span>').text(formatDate(transaction.createdAt))
      );
      if (transaction.orderId) {
        $detail.append($('<small>').text(`Mã đơn ${transaction.orderId}`));
      }
      $row.append(
        $detail,
        $('<strong>')
          .addClass(points >= 0 ? 'points-history-row__plus' : 'points-history-row__minus')
          .text(`${points > 0 ? '+' : ''}${points} điểm`)
      );
      $list.append($row);
    });
  }

  function fillForm() {
    $('#profile-name').val(user.name);
    $('#profile-email').val(user.email);
    $('#profile-phone').val(user.phone);
    const address = user.defaultAddress;
    if (!address) return;

    $('#default-city').val(address.province || '');
    updateDistricts(address.province || '');
    $('#default-district').val(address.district || '');
    updateWards(address.province || '', address.district || '');
    $('#default-ward').val(address.ward || '');
    $('#default-street').val(address.street || '');
  }

  function showFieldError(id, message) {
    $(`#${id}`).attr('aria-invalid', 'true');
    $(`#error-${id}`).text(message);
  }

  function clearFieldError(id) {
    $(`#${id}`).removeAttr('aria-invalid');
    $(`#error-${id}`).empty();
  }

  function setProfileTab(tab) {
    $('[data-profile-tab]').each(function () {
      const selected = this.dataset.profileTab === tab;
      $(this).attr('aria-selected', String(selected));
      $(`[data-profile-panel="${this.dataset.profileTab}"]`).prop('hidden', !selected);
    });
  }

  addressData.forEach((province) => {
    $('#default-city').append($('<option>').val(province.name).text(province.name));
  });
  $('#default-city').on('change', function () {
    updateDistricts(this.value);
  });
  $('#default-district').on('change', function () {
    updateWards($('#default-city').val(), this.value);
  });
  $('[data-profile-tab]').on('click', function () {
    setProfileTab(this.dataset.profileTab);
  });

  $('#profile-form').on('submit', async function (event) {
    event.preventDefault();
    clearFieldError('profile-name');
    clearFieldError('profile-phone');
    $saveMessage.removeClass('is-error is-success').empty();

    const name = $('#profile-name').val().trim();
    const phone = $('#profile-phone').val().replace(/[\s().-]/g, '');
    let valid = true;
    if (!name) {
      showFieldError('profile-name', 'Vui lòng nhập họ và tên.');
      valid = false;
    }
    if (!phonePattern.test(phone)) {
      showFieldError('profile-phone', 'Số điện thoại cần gồm đúng 10 chữ số và bắt đầu bằng 0.');
      valid = false;
    }
    const province = $('#default-city').val();
    const district = $('#default-district').val();
    const ward = $('#default-ward').val();
    const street = $('#default-street').val().trim();
    const hasAddress = Boolean(province || district || ward || street);
    if (hasAddress && (!province || !district || !ward || !street)) {
      $saveMessage.addClass('is-error').text('Vui lòng chọn đầy đủ Tỉnh / Thành phố, Quận / Huyện và Phường / Xã và tên đường, hoặc để trống địa chỉ mặc định.');
      valid = false;
    }
    if (!valid) return;

    try {
      await account.request('saveProfile', {
        name, phone, defaultAddress: hasAddress ? { province, district, ward, street } : null
      });
      await refresh();
      $saveMessage.addClass('is-success').text('Thông tin tài khoản đã được cập nhật.');
    } catch (error) {
      console.error('Không thể lưu thông tin tài khoản.', error);
      $saveMessage.addClass('is-error').text(error.message || 'Không thể lưu thông tin. Vui lòng thử lại.');
    }
  });

  if (!await refresh()) return;
  $('[data-profile-tab]').on('click', refresh);
  window.addEventListener('focus', refresh);
  fillForm();

  if (new URLSearchParams(window.location.search).get('welcome') === '1') {
    $('#profile-message').addClass('is-success').text('Chào mừng bạn đến với SILLAGE — 50 điểm thành viên đã được cộng vào tài khoản.');
  }
});
