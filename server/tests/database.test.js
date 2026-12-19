import { test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Bug } from '../src/models/Bug.js';

// Runs against a real ephemeral MongoDB process, never your development DB.
test('REST API persists, updates and deletes actual MongoDB documents', { timeout: 120000 }, async () => {
  let mongo, server;
  try {
    // The test needs TCP only; disable diagnostics and Unix sockets for portability.
    const args = ['--setParameter', 'diagnosticDataCollectionEnabled=false'];
    if (process.platform !== 'win32') args.push('--nounixsocket');
    mongo = await MongoMemoryServer.create({ instance: { args } });
    await mongoose.connect(mongo.getUri(), { dbName: 'bugtrack_test' });
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    const base = `http://127.0.0.1:${server.address().port}/api/bugs`;
    const data = { title: 'Check database persistence', description: 'Verify the complete REST workflow.', status: 'Open', priority: 'Critical' };
    const send = (url, method, body) => fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });

    const created = await send(base, 'POST', data);
    assert.equal(created.status, 201);
    const { data: bug } = await created.json();
    const stored = await Bug.findById(bug._id);
    assert.equal(stored.title, data.title);
    assert.ok(stored.createdAt instanceof Date);

    const list = await fetch(base);
    assert.equal((await list.json()).data.length, 1);

    const updated = await send(base + '/' + bug._id, 'PUT', { ...data, status: 'Resolved' });
    assert.equal(updated.status, 200);
    assert.equal((await Bug.findById(bug._id)).status, 'Resolved');

    assert.equal((await send(base + '/' + bug._id, 'DELETE')).status, 204);
    assert.equal(await Bug.countDocuments(), 0);
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  }
});
