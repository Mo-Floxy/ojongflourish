import assert from 'node:assert/strict';
import test from 'node:test';
import { escapeLike, pagination } from '../src/utils/sql.js';

test('escapeLike neutralises LIKE wildcards', () => {
  assert.equal(escapeLike('50%_done!'), '50!%!_done!!');
});

test('pagination clamps limit and page and computes offset', () => {
  assert.deepEqual(pagination({ limit: '25', page: '3' }), { limit: 25, page: 3, offset: 50 });
  assert.deepEqual(pagination({ limit: '999', page: '-4' }), { limit: 100, page: 1, offset: 0 });
  assert.deepEqual(pagination({}, { limit: 10 }), { limit: 10, page: 1, offset: 0 });
});
