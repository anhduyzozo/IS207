// Optional. Requires Playwright and Chrome. Use a separate MySQL and SQLite fixture.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.argv[2];
if (!base || process.env.SILLAGE_TEST_DB !== 'disposable') {
  throw Error('Chỉ chạy trên cơ sở dữ liệu thử riêng. Xem README.');
}
const stamp = Date.now();
const email = 'qa' + stamp + '@example.org';
const password = 'Test' + stamp;
const errors = [];

async function page(browser) {
  const p = await browser.newPage({ viewport: {width: 1500, height: 980}, reducedMotion: 'reduce' });
  p.setDefaultTimeout(10000);
  p.on('pageerror', error => errors.push(error.message));
  p.on('dialog', dialog => dialog.accept());
  return p;
}

async function login(p, address, pass, destination) {
  await p.goto(base + 'auth.html');
  await p.fill('#login-email', address);
  await p.fill('#login-password', pass);
  await p.click('#login-form button');
  await p.waitForURL('**/' + destination + '*');
}

async function logout(p) {
  await p.click('.account-nav__trigger');
  await p.click('[data-account-logout]');
  await p.waitForURL('**/index.html');
}

async function home(p) {
  await p.goto(base + 'index.php');
  await p.waitForSelector('.product-card');
}

async function buy(p, guest) {
  await p.locator('.btn-add-cart:visible').first().click();
  await p.click('#cart-toggle');
  await p.waitForSelector('.cart-item');
  await p.locator('input[name=cart-sample]').nth(1).check({ force: true });
  await p.check('#cart-gift-wrap', { force: true });
  await p.fill('#cart-gift-message', 'Tặng bạn');
  await p.click('#cart-checkout');
  await p.waitForSelector('.checkout-product');
  if (guest) {
    await p.fill('#customer-name', 'Nguyễn Khách');
    await p.fill('#customer-email', email);
    await p.fill('#customer-phone', '0901234567');
  }
  for (const field of ['city','district','ward']) await p.selectOption('#customer-' + field, { index: 1 });
  await p.fill('#customer-street', '99 Đường thử');
  await p.fill('#voucher-code', 'SILLAGE10');
  await p.click('#voucher-apply');
  await p.waitForSelector('#voucher-message.is-success');
  if (!guest) {
    await p.check('#use-points', {force:true});
    await p.waitForSelector('#checkout-points-row:visible');
  }
  await p.click('#checkout-submit');
  await p.waitForSelector('#order-modal.is-open');
  assert.equal(await p.evaluate(() => localStorage.getItem('sillage_cart')), null);
  return p.textContent('#order-number');
}

async function change(p, code, status) {
  await p.goto(base + 'admin.html#orders');
  await p.click('[data-admin-tab="orders"]');
  await p.click('button[data-order-view="' + code + '"]');
  assert.match(await p.textContent('#order-detail-content'), /Tặng bạn/);
  await p.selectOption('#order-detail-status', status);
  await p.click('#order-status-form button');
  await p.waitForSelector('#order-modal.is-open', {state:'hidden'});
}

async function test(browser) {
  const a = await page(browser);
  const b = await page(browser);
  await a.goto(base + 'auth.html');
  await a.click('#tab-register');
  for (const [field, value] of Object.entries({ name:'Trần An', email, phone:'0901234567', password })) {
    await a.fill('#register-' + field, value);
  }
  await a.click('#register-form button');
  await a.waitForSelector('#member-name:text("Trần An")');
  await login(b, email, password, 'profile.html');
  await b.waitForSelector('#member-name:text("Trần An")');
  await b.fill('#profile-name', 'Hà An');
  await b.click('#profile-form button[type=submit]');
  await b.waitForSelector('#profile-save-message.is-success');
  await a.reload();
  await a.waitForSelector('#member-name:text("Hà An")');
  await logout(b);
  await login(b, 'admin@sillage.vn', 'admin123', 'admin.html');
  console.log('OK register, login, profile, logout');

  await home(a);
  await a.click('[data-filter="woody"]');
  assert(await a.locator('.product-card:visible').count() > 0);
  assert.equal(await a.locator('.product-card:visible:not([data-category=woody])').count(), 0);
  await a.click('[data-filter="all"]');
  await a.fill('#product-search', 'Coco');
  await a.waitForFunction(() => document.querySelectorAll('.product-card:not([hidden])').length === 1);
  await a.locator('.save-button:visible').first().click();
  await home(a);
  assert.equal(await a.locator('.save-button').first().getAttribute('aria-pressed'), 'true');
  await a.locator('.product-image-link').first().click();
  await a.waitForSelector('.gallery-stage');
  await a.waitForSelector('.review-form');
  const comment = 'Review ' + stamp;
  await a.fill('.review-form textarea', comment);
  await a.locator('.pick-star').nth(4).click();
  await a.click('.send-review');
  await a.waitForSelector('.review-edit');
  await b.goto(a.url());
  const review = b.locator('.review-row').filter({ hasText: comment });
  await review.waitFor();
  assert.match(await review.innerText(), /5\/5/);
  assert.equal(await review.locator('.review-edit').count(), 0);
  await a.click('.review-edit');
  await a.fill('.review-form textarea', comment + ' edited');
  await a.click('.send-review');
  await a.getByText(comment + ' edited', {exact:true}).waitFor();
  await a.click('.review-remove');
  await a.waitForSelector('.review-edit', {state:'hidden'});
  console.log('OK filters, search, favorite, gallery, SQLite review, stars, edit and delete');

  await b.goto(base + 'admin.html#products');
  await b.locator('[data-edit-product]').first().click();
  const price = String(4250000 + stamp % 5000);
  await b.fill('#product-price', price);
  await b.click('#product-form button[type=submit]');
  await b.waitForSelector('#product-modal.is-open', {state:'hidden'});
  await home(a);
  assert.equal((await a.locator('.product-card .price').first().innerText()).replace(/\D/g,''), price);
  const code = await buy(a, false);
  await change(b, code, 'Đang giao hàng');
  await a.goto(base + 'profile.html');
  await a.waitForSelector('#member-name:text("Hà An")');
  await a.click('#profile-tab-orders');
  await a.waitForSelector('.order-history-card__status:text("Đang giao hàng")');
  await change(b, code, 'Đã hủy');
  await a.click('#profile-tab-orders');
  await a.waitForSelector('.order-history-card__status:text("Đã hủy")');
  assert.equal(await a.innerText('#member-points'), '50');
  await logout(a);
  await home(a);
  const guestCode = await buy(a, true);
  await change(b, guestCode, 'Hoàn thành');
  await a.reload();
  await a.waitForSelector('#checkout-form-message:text("Hoàn thành")');
  assert.deepEqual(errors, []);
  console.log('OK price change, member and guest orders, status, refund');
}

(async () => {
  const browser = await chromium.launch({headless:true, channel:'chrome'});
  try { await test(browser); }
  finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
