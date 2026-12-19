import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateBug } from '../src/middleware/validation.js';

const valid = { title: ' Broken link ', description: ' Wrong URL in footer. ', priority: 'High', status: 'Open' };

test('accepts valid details and trims text', () => {
  const { data, errors } = validateBug(valid);
  assert.deepEqual(errors, {});
  assert.equal(data.title, 'Broken link');
  assert.equal(data.description, 'Wrong URL in footer.');
});

test('rejects blank text, invalid enums and unexpected fields', () => {
  const { errors } = validateBug({ title: ' ', description: 'bad', priority: 'Urgent', status: 'Done', injected: true });
  assert.deepEqual(Object.keys(errors).sort(), ['body', 'description', 'priority', 'status', 'title']);
});

test('rejects over-length and non-string fields', () => {
  const { errors } = validateBug({ ...valid, title: 'x'.repeat(101), description: 42 });
  assert.ok(errors.title);
  assert.ok(errors.description);
});

test('rejects null and arrays', () => {
  assert.ok(validateBug(null).errors.body);
  assert.ok(validateBug([]).errors.body);
});

test('Mongoose schema independently enforces required fields and enum values', async () => {
  const { Bug } = await import('../src/models/Bug.js');
  const invalid = new Bug({ title: '', description: 'Wrong', priority: 'Urgent', status: 'Done' });
  const error = invalid.validateSync();
  assert.ok(error.errors.title);
  assert.ok(error.errors.priority);
  assert.ok(error.errors.status);
  const good = new Bug(valid);
  assert.equal(good.validateSync(), undefined);
  assert.equal(good.title, 'Broken link');
});
