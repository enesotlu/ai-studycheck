// Run with:  node --test tests/
// Checks the scoring rules and that the question data follows the
// rules in our Week 1 and Week 2 reports.
const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../js/questions.js');
const scoring = require('../js/scoring.js');

const pre = data.getTest('pre');
const post = data.getTest('post');
const answersFor = (qs, pick) => Object.fromEntries(qs.map((q, i) => [q.id, { choice: pick(q, i) }]));
const wrong = (q) => ['A', 'B', 'C', 'D'].find((l) => l !== q.answer);

test('each test has 8 questions, 2 per area', () => {
  for (const qs of [pre, post]) {
    assert.equal(qs.length, 8);
    const count = {};
    qs.forEach((q) => { count[q.category] = (count[q.category] || 0) + 1; });
    assert.deepEqual(Object.values(count), [2, 2, 2, 2]);
  }
});

test('every question has the four parts and a valid answer', () => {
  const ids = new Set();
  for (const q of data.questions) {
    assert.ok(!ids.has(q.id), 'duplicate id ' + q.id); ids.add(q.id);
    assert.ok(q.scenario.length > 0 && q.ai && q.question && q.reason, q.id);
    assert.deepEqual(Object.keys(q.options), ['A', 'B', 'C', 'D'], q.id);
    assert.ok(q.options[q.answer], q.id + ' answer not in options');
  }
  assert.equal(ids.size, 16);
});

test('answer key matches the Week 2 report', () => {
  const key = { 'pre-A1': 'B', 'pre-A2': 'D', 'post-A1': 'C', 'post-A2': 'A',
    'pre-B1': 'A', 'pre-B2': 'C', 'post-B1': 'D', 'post-B2': 'B',
    'pre-C1': 'C', 'pre-C2': 'A', 'post-C1': 'B', 'post-C2': 'D',
    'pre-D1': 'D', 'pre-D2': 'B', 'post-D1': 'A', 'post-D2': 'C' };
  for (const [id, a] of Object.entries(key)) assert.equal(data.byId[id].answer, a, id);
});

test('all correct gives 8/8 and 2/2 in every area', () => {
  const r = scoring.scoreTest(pre, answersFor(pre, (q) => q.answer));
  assert.equal(r.correct, 8);
  assert.equal(r.complete, true);
  Object.values(r.byCategory).forEach((c) => assert.deepEqual(c, { correct: 2, total: 2 }));
});

test('all wrong gives 0/8', () => {
  const r = scoring.scoreTest(pre, answersFor(pre, wrong));
  assert.equal(r.correct, 0);
  assert.equal(r.complete, true);
});

test('mixed answers are counted per area', () => {
  // first four correct (one per area), last four wrong
  const r = scoring.scoreTest(pre, answersFor(pre, (q, i) => (i < 4 ? q.answer : wrong(q))));
  assert.equal(r.correct, 4);
  Object.values(r.byCategory).forEach((c) => assert.equal(c.correct, 1));
});

test('blank answers are not correct and make the test incomplete', () => {
  const r = scoring.scoreTest(pre, { 'pre-A1': { choice: 'B' } });
  assert.equal(r.correct, 1);
  assert.equal(r.answered, 1);
  assert.equal(r.complete, false);
});

test('performance change = post − pre, only for finished tests', () => {
  const p = scoring.scoreTest(pre, answersFor(pre, (q, i) => (i < 4 ? q.answer : wrong(q))));      // 4
  const q = scoring.scoreTest(post, answersFor(post, (x, i) => (i < 6 ? x.answer : wrong(x))));    // 6
  assert.equal(scoring.performanceChange(p, q), 2); // the +2 example from Week 1
  const unfinished = scoring.scoreTest(post, {});
  assert.equal(scoring.performanceChange(p, unfinished), null);
  assert.equal(scoring.performanceChange(p, null), null);
});
