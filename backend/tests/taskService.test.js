const test = require('node:test');
const assert = require('node:assert/strict');
const { buildTaskFilter } = require('../src/services/taskService');

test('buildTaskFilter returns an empty filter by default', () => {
  assert.deepEqual(buildTaskFilter(), {});
});

test('buildTaskFilter filters by completion and priority', () => {
  assert.deepEqual(buildTaskFilter({ status: 'pending', priority: 'high' }), { completed: false, priority: 'high' });
  assert.deepEqual(buildTaskFilter({ status: 'completed' }), { completed: true });
});

test('buildTaskFilter safely searches title and description without regex injection', () => {
  const filter = buildTaskFilter({ search: 'buy (milk).*' });
  assert.equal(filter.$or.length, 2);
  assert.equal(filter.$or[0].title.test('Please buy (milk).* today'), true);
  assert.equal(filter.$or[0].title.test('Please buy milk today'), false);
});

test('buildTaskFilter ignores blank search and all filters', () => {
  assert.deepEqual(buildTaskFilter({ search: '  ', status: 'all', priority: 'all' }), {});
});
