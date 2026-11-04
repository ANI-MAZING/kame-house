import assert from 'node:assert/strict';
import test from 'node:test';
import { entryCameraProgress, MIST_REVEAL_MS } from '../src/lib/entry-sequence.ts';

test('the full globe stays still through the mist reveal and the uncovered pause', () => {
  for (const t of [0, 1, MIST_REVEAL_MS / 1000, 3.39]) assert.equal(entryCameraProgress(t), 0);
});
test('the camera eases toward Home and stops exactly at the destination', () => {
  const samples = [3.4, 4.4, 5.4, 6.4, 7.4, 20].map(t => entryCameraProgress(t));
  assert.ok(samples.every((value, index) => value >= 0 && value <= 1 && (!index || value >= samples[index - 1])));
  assert.ok(Math.abs(samples[2] - .5) < 1e-10);
  assert.equal(samples.at(-1), 1);
});
test('reduced motion preserves the reveal order without a long zoom', () => {
  assert.equal(entryCameraProgress(.35, true), 0);
  assert.equal(entryCameraProgress(.94, true), 0);
  assert.equal(entryCameraProgress(.95, true), 1);
});
