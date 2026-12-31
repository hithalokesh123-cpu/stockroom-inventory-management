// Run while the server is running: npm test
import test from 'node:test';
import assert from 'node:assert/strict';

const base = 'http://localhost:5000/api';
const call = (path, method, body, token) => fetch(base + path, {
  method,
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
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
  assert.equal((await call(`/products/${_id}/stock`, 'PATCH', { change: -9 }, token)).status, 409);
  const updated = await call(`/products/${_id}/stock`, 'PATCH', { change: -5 }, token);
  assert.equal((await updated.json()).quantity, 0);
  assert.equal((await call('/products', 'GET', null, 'bad')).status, 401);
});
