const test = require('node:test');
const assert = require('node:assert/strict');
const {cycle, plates, pair, encode, decode} = require('../docs/loom.js');

test('plate links round trip, including negative motion', () => {
  for (const {name, ...spec} of plates) assert.deepEqual(decode('#' + encode(spec)), spec);
});
test('unknown and unsafe settings cannot enter from a link', () => {
  for (const invalid of ['', '1,2,3', '0,1,75,120,1', '1,-1,75,120,1', '1,1,75,120,-1',
    '10,11,99,120,1', '1,2,72,119,3', '13,8,72,1200,5', '1,3,72,121,1', '1,3,72,9999,1',
    '1,3,72,120,1,1','<svg>,3,72,120,1']) assert.equal(decode(invalid), null);
});
test('common factors collapse and reverse motion adds folds', () => {
  assert.deepEqual(cycle({inner:12,outer:8}), {a:3,b:2,folds:1});
  assert.deepEqual(cycle({inner:-12,outer:8}), {a:-3,b:2,folds:5});
  assert.deepEqual(cycle({inner:7,outer:7}), {a:1,b:1,folds:0});
  assert.deepEqual(plates.map(p => cycle(p).folds), [5,3,8,7,2]);
});
test('each allowed pair closes after one cycle and stays on its circles', () => {
  for (let inner = -24; inner <= 24; inner++) {
    if (!inner) continue;
    for (let outer = 1; outer <= 24; outer++) {
      const c = cycle({inner,outer});
      const initial = pair(c, 72, 0);
      const final = pair(c, 72, 1);
      for (const i of [0,1]) {
        assert.ok(Math.abs(final[i][0] - initial[i][0]) < 1e-12);
        assert.ok(Math.abs(final[i][1] - initial[i][1]) < 1e-12);
        assert.ok(Math.abs(Math.hypot(...pair(c, 72, .317)[i]) - (i ? 1 : .72)) < 1e-12);
      }
    }
  }
});
test('sampled alignments are equally spaced for the five plates', () => {
  for (const p of plates) {
    const c = cycle(p);
    assert.equal(p.threads % c.folds, 0);
    for (let k = 0; k < c.folds; k++) {
      const [[x, y], [u, v]] = pair(c, p.radius, k / c.folds);
      assert.ok(Math.abs(x*v - y*u) < 1e-12);
      assert.ok(x*u + y*v > 0);
    }
  }
});
