import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createApp } from '../src/app.js';

// API behavior is tested through real HTTP requests. The test repository
// deliberately avoids a database so these tests run even offline.
const records = new Map();
const repository = {
  list: async () => [...records.values()],
  findById: async (id) => records.get(id),
  create: async (data) => {
    const bug = { ...data, _id: randomBytes(12).toString('hex'), createdAt: new Date().toISOString() };
    records.set(bug._id, bug);
    return bug;
  },
  update: async (id, data) => {
    if (!records.has(id)) return null;
    const bug = { ...records.get(id), ...data };
    records.set(id, bug);
    return bug;
  },
  remove: async (id) => records.delete(id),
};
let server, base;
before(async () => {
  server = createApp({ repository }).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => { await new Promise((resolve) => server.close(resolve)); });

const valid = { title: 'Broken button', description: 'Nothing happens when clicked.', priority: 'High', status: 'Open' };
const request = (path, method = 'GET', body) => fetch(base + path, {
  method, headers: { 'Content-Type': 'application/json' },
  body: body === undefined ? undefined : JSON.stringify(body),
});

test('complete create, list, get, update and delete workflow', async () => {
  const created = await request('/bugs', 'POST', valid);
  assert.equal(created.status, 201);
  const { data: bug } = await created.json();
  assert.equal(bug.title, valid.title);
  const id = bug._id;

  const list = await request('/bugs');
  assert.equal(list.status, 200);
  assert.ok((await list.json()).data.some((record) => record._id === id));
  assert.equal((await (await request('/bugs/' + id)).json()).data._id, id);

  const updated = await request('/bugs/' + id, 'PUT', { ...valid, status: 'Resolved' });
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).data.status, 'Resolved');

  assert.equal((await request('/bugs/' + id, 'DELETE')).status, 204);
  assert.equal((await request('/bugs/' + id)).status, 404);
});

test('invalid input receives field-specific 400 response', async () => {
  const response = await request('/bugs', 'POST', { ...valid, title: ' ', status: 'Done' });
  assert.equal(response.status, 400);
  const { errors } = await response.json();
  assert.ok(errors.title);
  assert.ok(errors.status);
  assert.equal(records.size, 0);
});

test('invalid PUT request returns 400 and leaves the bug unchanged', async () => {
  const created = await request('/bugs', 'POST', valid);
  assert.equal(created.status, 201);
  const { data: bug } = await created.json();
  const id = bug._id;

  const invalidUpdate = { ...valid, title: ' ', status: 'Done' };
  const response = await request('/bugs/' + id, 'PUT', invalidUpdate);
  assert.equal(response.status, 400);
  const payload = await response.json();
  assert.ok(payload.errors.title, 'title error expected');
  assert.ok(payload.errors.status, 'status error expected');

  const current = await (await request('/bugs/' + id)).json();
  assert.equal(current.data.title, valid.title);
  assert.equal(current.data.description, valid.description);
  assert.equal(current.data.priority, valid.priority);
  assert.equal(current.data.status, valid.status);

  await request('/bugs/' + id, 'DELETE');
});

test('invalid ID, unknown ID, unknown route and malformed JSON are handled', async () => {
  assert.equal((await request('/bugs/not-an-id')).status, 400);
  const missing = '/bugs/507f1f77bcf86cd799439011';
  assert.equal((await request(missing)).status, 404);
  assert.equal((await request(missing, 'PUT', valid)).status, 404);
  assert.equal((await request(missing, 'DELETE')).status, 404);
  assert.equal((await request('/unknown')).status, 404);
  assert.equal((await fetch(base + '/bugs', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad',
  })).status, 400);
});

test('database failure is returned as a safe 500 response', async () => {
  const original = repository.list;
  try {
    repository.list = async () => { throw new Error('simulated failure'); };
    const response = await request('/bugs');
    assert.equal(response.status, 500);
    const payload = await response.json();
    assert.doesNotMatch(payload.message, /simulated failure/);
  } finally {
    repository.list = original;
  }
});
