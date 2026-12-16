(function (window, document) {
  'use strict';

  let user = null;
  let csrf = '';
  const getCurrentUser = () => user;
  const storageId = () => {
    if (user?.email === 'admin@sillage.vn') return 'sillage-admin';
    if (user?.email === 'khachhang@sillage.vn') return 'sillage-customer';
    return user?.id || 'guest';
  };
  const requestId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)),
    n => n.toString(16).padStart(2, '0')).join('');

  async function request(action, data) {
    if (location.protocol === 'file:') throw new Error('Hãy mở website qua máy chủ PHP theo README.');
    if (action !== 'session') await ready;
    const response = await fetch('api/store.php?action=' + encodeURIComponent(action), {
      method: data ? 'POST' : 'GET',
      cache: 'no-store',
      credentials: 'same-origin',
      headers: data ? { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf } : {},
      body: data ? JSON.stringify(data) : undefined
    });
    const result = await response.json();
    if (!response.ok) {
      const error = new Error(result.error || 'Không thể xử lý yêu cầu.');
      error.status = response.status;
      throw error;
    }
    if (result.csrf) csrf = result.csrf;
    if ('user' in result && JSON.stringify(result.user) !== JSON.stringify(user)) {
      user = result.user;
      renderNavigation();
    }
    return result;
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function renderNavigation() {
    const containers = document.querySelectorAll('[data-account-nav]');
    if (!containers.length) return;

    const user = getCurrentUser();
    containers.forEach((container) => {
      container.classList.add('account-nav');
      container.classList.toggle('account-nav--signed-in', Boolean(user));
      container.replaceChildren();
      if (!user) {
        const login = createElement('a', 'account-nav__login', 'Đăng nhập');
        login.href = 'auth.html';
        container.append(login);
        return;
      }

      container.classList.add('account-nav--signed-in');
      const menu = createElement('div', 'account-nav__menu');
      const trigger = createElement('button', 'account-nav__trigger', `${user.name || 'Thành viên'} • ${user.points} điểm`);
      trigger.type = 'button';
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-haspopup', 'true');
      const chevron = createElement('span', 'account-nav__chevron', '⌄');
      chevron.setAttribute('aria-hidden', 'true');
      trigger.append(chevron);

      const dropdown = createElement('div', 'account-nav__dropdown');
      dropdown.hidden = true;
      dropdown.setAttribute('role', 'menu');
      const profile = createElement('a', '', 'Tài khoản của tôi');
      profile.href = 'profile.html';
      profile.setAttribute('role', 'menuitem');
      dropdown.append(profile);

      if (user.role === 'admin') {
        const admin = createElement('a', '', 'Trang quản trị');
        admin.href = 'admin.html';
        admin.setAttribute('role', 'menuitem');
        dropdown.append(admin);
      }

      const signOut = createElement('button', '', 'Đăng xuất');
      signOut.type = 'button';
      signOut.setAttribute('role', 'menuitem');
      signOut.dataset.accountLogout = 'true';
      dropdown.append(signOut);
      menu.append(trigger, dropdown);
      container.append(menu);
    });
  }

  function showNavigationError(error) {
    console.error('Không thể tải thông tin tài khoản SILLAGE.', error);
    document.querySelectorAll('[data-account-nav]').forEach((container) => {
      container.replaceChildren(createElement('span', 'account-nav__error', 'Không tải được tài khoản'));
    });
  }

  document.addEventListener('click', async (event) => {
    const logoutButton = event.target.closest('[data-account-logout]');
    if (logoutButton) {
      try { await request('logout', {}); }
      catch (error) { alert(error.message); return; }
      window.location.assign('index.html');
      return;
    }

    const trigger = event.target.closest('.account-nav__trigger');
    document.querySelectorAll('.account-nav__menu').forEach((menu) => {
      const button = menu.querySelector('.account-nav__trigger');
      const dropdown = menu.querySelector('.account-nav__dropdown');
      const shouldOpen = Boolean(trigger && menu.contains(trigger) && dropdown.hidden);
      dropdown.hidden = !shouldOpen;
      button.setAttribute('aria-expanded', String(shouldOpen));
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('.account-nav__dropdown:not([hidden])').forEach((dropdown) => {
      dropdown.hidden = true;
      dropdown.parentElement.querySelector('.account-nav__trigger').setAttribute('aria-expanded', 'false');
    });
  });

  const ready = request('session').then(() => renderNavigation()).catch(showNavigationError);
  window.SillageAccount = Object.freeze({ ready, request, getCurrentUser, storageId, requestId });
  window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
  });
  if (location.protocol === 'file:') {
    document.body.textContent = 'Sillage cần PHP và MySQL. Hãy khởi chạy máy chủ theo README rồi mở http://127.0.0.1:8072/.';
  }
})(window, document);
