$(function () {
  const account = window.SillageAccount;
  const $message = $('#auth-message');

  function showMessage(message, type) {
    $message.removeClass('is-success is-error').addClass(type ? `is-${type}` : '').text(message);
  }

  function switchTab(tab) {
    $('[data-auth-tab]').each(function () {
      const active = this.dataset.authTab === tab;
      $(this).attr('aria-selected', String(active));
      $(`[data-auth-panel="${this.dataset.authTab}"]`).prop('hidden', !active);
    });
    showMessage('', '');
  }

  function getRedirect(user, created) {
    if (created) return 'profile.html?welcome=1';
    const requested = new URLSearchParams(window.location.search).get('next');
    if (['profile.html', 'checkout.html', 'index.html'].includes(requested)) return requested;
    return user.role === 'admin' ? 'admin.html' : 'profile.html';
  }

  function handleError(error) {
    console.error('Không thể xử lý tài khoản SILLAGE.', error);
    showMessage(error.message || 'Không thể cập nhật tài khoản. Vui lòng thử lại.', 'error');
  }

  $('[data-auth-tab]').on('click', function () {
    switchTab(this.dataset.authTab);
  });

  $('#login-form').on('submit', function (event) {
    event.preventDefault();
    showMessage('', '');
    const email = $('#login-email').val().trim();
    const password = $('#login-password').val();
    if (!email || !password) {
      showMessage('Vui lòng nhập email và mật khẩu.', 'error');
      return;
    }

    try {
      const user = account.authenticate(email, password);
      if (!user) {
        showMessage('Email hoặc mật khẩu chưa chính xác.', 'error');
        return;
      }
      account.setCurrentUser(user.email);
      window.location.assign(getRedirect(user, false));
    } catch (error) {
      handleError(error);
    }
  });

  $('#register-form').on('submit', function (event) {
    event.preventDefault();
    showMessage('', '');
    const details = {
      name: $('#register-name').val().trim(),
      email: $('#register-email').val().trim(),
      phone: $('#register-phone').val().replace(/[\s().-]/g, ''),
      password: $('#register-password').val()
    };

    if (!details.name || !details.email || !details.phone || !details.password) {
      showMessage('Vui lòng điền đầy đủ các thông tin.', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(details.email)) {
      showMessage('Vui lòng nhập địa chỉ email hợp lệ.', 'error');
      return;
    }
    if (!/^0\d{9}$/.test(details.phone)) {
      showMessage('Số điện thoại cần gồm đúng 10 chữ số và bắt đầu bằng 0.', 'error');
      return;
    }
    if (details.password.length < 6) {
      showMessage('Mật khẩu cần có ít nhất 6 ký tự.', 'error');
      return;
    }

    try {
      const user = account.createUser(details);
      account.setCurrentUser(user.email);
      window.location.assign(getRedirect(user, true));
    } catch (error) {
      handleError(error);
    }
  });
});
