// Run while the server is running: npm test
import test from 'node:test';
import assert from 'node:assert/strict';

const base = 'http://localhost:5000/api';
const call = (path, method, body, token, idempotencyKey) => fetch(base + path, {
  method,
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    ...(idempotencyKey && { 'Idempotency-Key': idempotencyKey }),
  },
  body: body && JSON.stringify(body),
});

test('stock workflow', async () => {
  const id = Date.now();
  const account = { email: `t${id}@test.com`, password: 'secret123' };
  const { token } = await (await call('/auth/register', 'POST', account)).json();
  const item = { name: 'Test item', sku: `T${id}`, quantity: 5, lowStock: 2 };
  const created = await call('/products', 'POST', item, token);
  assert.equal(created.status, 201);
  const { _id } = await created.json();
  assert.equal((await call('/products', 'POST', item, token)).status, 409);

  const idempotencyKey = `sale-${id}`;
  assert.equal((await call('/sales', 'POST', {
    productId: _id, quantity: 2, unitPrice: 12.5,
  }, token)).status, 400);
  const saleResponses = await Promise.all([
    call('/sales', 'POST', {
      productId: _id, quantity: 2, unitPrice: 12.5,
    }, token, idempotencyKey),
    call('/sales', 'POST', {
      productId: _id, quantity: 2, unitPrice: 12.5,
    }, token, idempotencyKey),
  ]);
  assert.deepEqual(saleResponses.map(({ status }) => status).sort(), [200, 201]);
  const [sale, retriedSale] = await Promise.all(saleResponses.map((response) => response.json()));
  assert.equal(retriedSale._id, sale._id);
  assert.equal(sale.quantity, 2);
  assert.equal(sale.unitPrice, 12.5);
  assert.equal(sale.totalAmount, 25);
  assert.equal((await call('/sales', 'POST', {
    productId: _id, quantity: 1, unitPrice: 12.5,
  }, token, idempotencyKey)).status, 409);
  assert.equal((await call('/sales', 'POST', {
    productId: _id, quantity: 4, unitPrice: 12.5,
  }, token, `insufficient-${id}`)).status, 409);
  assert.equal((await call('/sales', 'POST', {
    productId: _id, quantity: 0, unitPrice: 12.5,
  }, token, `invalid-${id}`)).status, 400);
  const sales = await call('/sales', 'GET', null, token);
  assert.equal(sales.status, 200);
  const saleHistory = await sales.json();
  assert.ok(saleHistory.some(({ _id: saleId }) => saleId === sale._id));
  assert.ok(saleHistory.every(({ user, idempotencyKey: key }) => !user && !key));

  assert.equal((await call(`/products/${_id}/stock`, 'PATCH', { change: -9 }, token)).status, 409);
  const updated = await call(`/products/${_id}/stock`, 'PATCH', { change: -3 }, token);
  assert.equal((await updated.json()).quantity, 0);

  const dashboard = await call('/dashboard', 'GET', null, token);
  assert.equal(dashboard.status, 200);
  const summary = await dashboard.json();
  assert.ok(summary.totalProducts >= 1);
  assert.ok(summary.lowStockProducts.some(({ _id: productId }) => productId === _id));
  assert.ok(summary.monthlySales.some(({ month, totalSales }) =>
    month === new Date().toISOString().slice(0, 7) && totalSales >= 25));
  assert.equal(summary.recentActivity.filter(({ productName, change }) =>
    productName === item.name && change === -2).length, 1);

  assert.equal((await call('/products', 'GET', null, 'bad')).status, 401);
  assert.equal((await call('/dashboard', 'GET', null, 'bad')).status, 401);
});
