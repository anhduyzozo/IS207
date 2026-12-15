(function (window, document) {
  'use strict';

  const USERS_KEY = 'sillage_users';
  const SESSION_KEY = 'sillage_user_session';
  const demoUsers = [
    {
      id: 'sillage-admin',
      name: 'SILLAGE Admin',
      email: 'admin@sillage.vn',
      phone: '',
      password: 'admin123',
      role: 'admin',
      points: 0,
      lifetimePoints: 0,
      pointsHistory: [],
      orders: [],
      defaultAddress: null
    },
    {
      id: 'sillage-customer',
      name: 'Minh Anh',
      email: 'khachhang@sillage.vn',
      phone: '',
      password: '123456',
      role: 'user',
      points: 150,
      lifetimePoints: 150,
      pointsHistory: [{
        id: 'sillage-customer-welcome',
        type: 'earned',
        points: 150,
        description: 'Điểm khởi tạo tài khoản mẫu',
        createdAt: new Date().toISOString()
      }],
      orders: [],
      defaultAddress: null
    }
  ];

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function normalizeUser(user) {
    if (!user || typeof user !== 'object' || Array.isArray(user) || !normalizeEmail(user.email)) {
      throw new TypeError('Dữ liệu tài khoản không hợp lệ.');
    }

    const points = Number.isSafeInteger(user.points) && user.points >= 0 ? user.points : 0;
    return {
      ...user,
      email: normalizeEmail(user.email),
      name: typeof user.name === 'string' ? user.name : '',
      phone: typeof user.phone === 'string' ? user.phone : '',
      role: user.role === 'admin' ? 'admin' : 'user',
      points,
      lifetimePoints: Number.isSafeInteger(user.lifetimePoints) && user.lifetimePoints >= points
        ? user.lifetimePoints
        : points,
      pointsHistory: Array.isArray(user.pointsHistory) ? user.pointsHistory : [],
      orders: Array.isArray(user.orders) ? user.orders : [],
      defaultAddress: user.defaultAddress && typeof user.defaultAddress === 'object'
        ? user.defaultAddress
        : null
    };
  }

  function readUsers() {
    const serialized = window.localStorage.getItem(USERS_KEY);
    if (serialized === null) return [];

    const parsed = JSON.parse(serialized);
    if (!Array.isArray(parsed)) {
      throw new TypeError('Danh sách tài khoản đã lưu không đúng định dạng.');
    }
    return parsed.map(normalizeUser);
  }

  function writeUsers(users) {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function ensureDemoUsers() {
    const users = readUsers();
    let changed = false;

    demoUsers.forEach((demoUser) => {
      if (!users.some((user) => user.email === demoUser.email)) {
        users.push({ ...demoUser });
        changed = true;
      }
    });

    if (changed) writeUsers(users);
  }

  function getCurrentUser() {
    const email = normalizeEmail(window.localStorage.getItem(SESSION_KEY));
    if (!email) return null;

    const user = readUsers().find((entry) => entry.email === email);
    if (!user) {
      window.localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return user;
  }

  function announceAccountChange(user) {
    renderNavigation();
    document.dispatchEvent(new CustomEvent('sillage:account-updated', { detail: { user } }));
  }

  function authenticate(email, password) {
    const normalizedEmail = normalizeEmail(email);
    return readUsers().find((user) => user.email === normalizedEmail && user.password === password) || null;
  }

  function setCurrentUser(email) {
    const normalizedEmail = normalizeEmail(email);
    const user = readUsers().find((entry) => entry.email === normalizedEmail);
    if (!user) throw new Error('Không tìm thấy tài khoản cần đăng nhập.');

    window.localStorage.setItem(SESSION_KEY, normalizedEmail);
    announceAccountChange(user);
    return user;
  }

  function logout() {
    window.localStorage.removeItem(SESSION_KEY);
    announceAccountChange(null);
  }

  function createUser(details) {
    const users = readUsers();
    const email = normalizeEmail(details.email);
    if (users.some((user) => user.email === email)) {
      throw new Error('Email này đã được đăng ký.');
    }

    const user = normalizeUser({
      id: `sillage-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: details.name.trim(),
      email,
      phone: details.phone.trim(),
      password: details.password,
      role: 'user',
      points: 50,
      lifetimePoints: 50,
      pointsHistory: [{
        id: `welcome-${Date.now()}`,
        type: 'earned',
        points: 50,
        description: 'Điểm chào mừng thành viên SILLAGE',
        createdAt: new Date().toISOString()
      }],
      orders: [],
      defaultAddress: null
    });

    users.push(user);
    writeUsers(users);
    return user;
  }

  function updateUser(email, updater) {
    if (typeof updater !== 'function') throw new TypeError('Thiếu hàm cập nhật tài khoản.');
    const normalizedEmail = normalizeEmail(email);
    const users = readUsers();
    const index = users.findIndex((user) => user.email === normalizedEmail);
    if (index < 0) throw new Error('Không tìm thấy tài khoản cần cập nhật.');

    const updatedUser = normalizeUser(updater({ ...users[index] }) || users[index]);
    users[index] = updatedUser;
    writeUsers(users);
    announceAccountChange(updatedUser);
    return updatedUser;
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

  document.addEventListener('click', (event) => {
    const logoutButton = event.target.closest('[data-account-logout]');
    if (logoutButton) {
      logout();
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

  window.SillageAccount = Object.freeze({
    USERS_KEY,
    SESSION_KEY,
    authenticate,
    createUser,
    ensureDemoUsers,
    getCurrentUser,
    getUsers: readUsers,
    logout,
    renderNavigation,
    setCurrentUser,
    updateUser
  });

  try {
    ensureDemoUsers();
    renderNavigation();
  } catch (error) {
    showNavigationError(error);
  }
})(window, document);
