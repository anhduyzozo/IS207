// Run only on a disposable seeded database. Creates accounts, products and orders.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
const [base, parallel = base] = process.argv.slice(2);
if (!base || process.env.SILLAGE_TEST_DB !== 'disposable') {
  throw Error('Chỉ chạy trên cơ sở dữ liệu thử riêng. Xem README.');
}
function client(host) {
  let cookie = '', csrf = '';
  return async (action, data, expected = 200, token = csrf) => {
    const response = await fetch(new URL('api/store.php?action=' + action, host), {
      method: data ? 'POST' : 'GET',
      headers: { cookie, 'X-CSRF-Token': token, 'Content-Type': 'application/json' },
      body: data ? JSON.stringify(data) : undefined
    });
    const body = await response.json();
    if (expected) assert.equal(response.status, expected, action + ' ' + (body.error || ''));
    if (response.headers.has('set-cookie')) {
      const value = response.headers.get('set-cookie').split(';')[0];
      if (action === 'login' || action === 'register') assert.notEqual(value, cookie);
      cookie = value;
    }
    if (body.csrf) csrf = body.csrf;
    return { ...body, http: response.status };
  };
}
const member = client(base), other = client(parallel), admin = client(base), guest = client(base), guest2 = client(parallel);
await Promise.all([member, other, admin, guest, guest2].map(c => c('session')));
const email = randomUUID() + '@example.org', password = randomUUID();
const to = {
  name:'Nguyễn Hà', phone:'0901234567', email, payment:'cod',
  address:{ province:'Thành phố Hà Nội', district:'Quận Ba Đình', ward:'Phường Phúc Xá', street:'123 Phố Huế' }
};
const details = { ...to, password, role:'admin', points:100000 };
await member('register', details, 403, 'wrong');
const { user } = await member('register', details);
assert.equal(user.role, 'user');
assert.equal(user.points, 50);
assert(!('password' in user));
await other('register', details, 409);
await other('login', { email, password:'invalid' }, 401);
assert.equal((await other('login', { email, password })).user.id, user.id);
await guest('profile', undefined, 401);
await guest('admin', undefined, 403);
await member('admin', undefined, 403);
for (const action of ['saveProduct','deleteProduct','adjustPoints','status']) await member(action, {}, 403);
await member('saveProfile', { ...details, id:1, defaultAddress:to.address, name:'Tên mới' });
const me = (await other('profile&user_id=1')).profile;
assert.equal(me.name, 'Tên mới');
assert.equal(me.role,'user');
assert.equal(me.points,50);
assert.equal(me.defaultAddress.street,to.address.street);
await admin('login',{ email:'admin@sillage.vn',password:'admin123' });
await admin('status', {}, 403, '');
console.log('OK sessions, CSRF, registration, roles, profile ownership');

const products = async () => (await guest('products')).products;
const slugProduct = async slug => (await guest('products&slug=' + slug)).products[0];
const sample = (await products())[0];
assert(sample.photos.length >= 3 && sample.clip);
const addProduct = async stock => {
  const name = 'QA ' + randomUUID();
  await admin('saveProduct', { ...sample, name, id:'', stock, price:1500000 });
  return (await guest('products&q=' + encodeURIComponent(name))).products[0];
};
const p = await addProduct(4);
await admin('saveProduct', { ...p, price:2000000 });
assert.equal((await slugProduct(p.id)).price, 2000000);
await admin('saveProduct', p, 409);
const data = { ...to, items:[{ id:p.id, quantity:1, price:1 }], total:1, pointsEarned:999,
  shipping:0, discount:10000000, user_id:1, voucher:'SILLAGE10', pointsUsed:30, requestId:randomUUID() };
const order = (who, overrides = {}, status = 200) => who('placeOrder', { ...data, ...overrides }, status);
for (const quantity of [0,1.5,-1,100,'1']) await order(member,{ items:[{ id:p.id,quantity }] },422);
await order(member,{ items:[{id:p.id,quantity:5}] },409);
await order(member,{ items:[...data.items,...data.items] },422);
await order(member,{ phone:'123' },422);
await order(member,{ address:{...to.address,ward:'Phường lạ'} },422);
await order(member,{ voucher:'INVALID' },422);
await order(member,{ pointsUsed:51 },422);
await order(guest,{},422);
await order(member,{ expectedTotal:1 },409);
assert.equal((await slugProduct(p.id)).stock,4);
const { quote } = await member('quote', data);
assert.equal(quote.total,1832000);
assert.equal(quote.discount,200000);
assert.equal((await member('quote',{ ...data, voucher:'FREESHIP', shippingMethod:'express' })).quote.shipping,0);
assert.equal((await member('quote',{ ...data, items:[{ id:p.id,quantity:3 }], voucher:'' })).quote.shipping,0);
console.log('OK product CRUD, validation, inventory, voucher, shipping and forged totals');
const [one, two] = await Promise.all([order(member), order(other)]);
assert.equal(one.order.id,two.order.id);
assert.equal(one.order.total,quote.total);
assert.equal(one.order.pointsEarned,0);
assert.equal((await slugProduct(p.id)).stock,3);
assert.equal((await member('profile')).profile.points,20);
await order(member,{ name:'Đơn khác' },409);
assert.equal((await guest('orders&user_id=' + user.id)).orders.length,0);
const status = (id,status,http) => admin('status',{id,status},http);
await status(one.order.id,'Đang giao hàng');
assert.equal((await other('orders')).orders[0].status,'Đang giao hàng');
await status(one.order.id,'Đã hủy');
await status(one.order.id,'Đã hủy');
await status(one.order.id,'Hoàn thành',409);
assert.equal((await slugProduct(p.id)).stock,4);
let profile = (await member('profile')).profile;
assert.equal(profile.points,50);
assert.equal(profile.lifetimePoints,50);
assert.equal(profile.pointsHistory.length,3);
const done = (await order(member,{ requestId:randomUUID() })).order;
await status(done.id,'Hoàn thành');
await status(done.id,'Hoàn thành');
await status(done.id,'Đã hủy',409);
profile = (await member('profile')).profile;
assert.equal(profile.points,190);
assert.equal(profile.orders[0].pointsEarned,170);
assert.equal(profile.tier,'Silver');
const adjustment = { email, amount:75, requestId:randomUUID(), reason:'QA' };
await admin('adjustPoints',adjustment);
await admin('adjustPoints',adjustment);
await admin('adjustPoints',{...adjustment,requestId:randomUUID(),amount:-266},409);
profile = (await member('profile')).profile;
assert.equal(profile.points,265);
assert.equal(profile.pointsHistory[0].type,'admin_adjust');
assert.equal(profile.pointsHistory.length,6);
await admin('deleteProduct',await slugProduct(p.id));
assert.equal(await slugProduct(p.id),undefined);
assert.equal((await member('orders')).orders[0].items[0].price,2000000);
await order(member,{requestId:randomUUID(),pointsUsed:0},409);
console.log('OK idempotency, status, points ledger, cancellations, preserved order lines');

const last = await addProduct(1);
const guestOrder = {items:[{id:last.id,quantity:1}], pointsUsed:0, voucher:''};
const attempts = await Promise.all([guest,guest2].map(c => order(c,{...guestOrder,requestId:randomUUID()},0)));
assert.deepEqual(attempts.map(r=>r.http).sort(),[200,409]);
const winner = attempts[0].order ? guest : guest2, loser = winner === guest ? guest2 : guest;
const receipt = (await winner('orders')).orders[0];
assert((await admin('admin')).orders.some(o => o.id===receipt.id));
assert(!(await member('orders')).orders.some(o => o.id===receipt.id));
assert.equal((await loser('orders&order_code=' + receipt.id)).orders.length,0);
assert.equal((await slugProduct(last.id)).stock,0);
await status(receipt.id,'Đã hủy');
assert.equal((await winner('orders')).orders[0].status,'Đã hủy');
assert.equal((await slugProduct(last.id)).stock,1);
await admin('deleteProduct',await slugProduct(last.id));
await member('logout',{});
assert.equal((await member('session')).user,null);
await member('profile',undefined,401);
console.log('OK two buyers for last unit, guest privacy, guest status, logout');
