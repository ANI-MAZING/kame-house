import test from 'node:test';
import assert from 'node:assert/strict';
import { FlightInput } from '../src/lib/flight-input.ts';

test('touch can hold forward and turn independently, then release both', () => {
  const input = new FlightInput();
  input.set('KeyW', true, 'virtual'); input.set('KeyA', true, 'virtual');
  assert.deepEqual([...input.keys].sort(), ['KeyA','KeyW']);
  input.set('KeyA', false, 'virtual'); assert.deepEqual([...input.keys], ['KeyW']);
  input.set('KeyW', false, 'virtual'); assert.equal(input.keys.size, 0);
});
test('releasing a touch never releases a physical key still held down', () => {
  const input = new FlightInput();
  input.set('KeyW', true, 'keyboard'); input.set('KeyW', true, 'virtual');
  input.set('KeyW', false, 'virtual'); assert.ok(input.keys.has('KeyW'));
  input.set('KeyW', true, 'virtual'); input.set('KeyW', false, 'keyboard');
  assert.ok(input.keys.has('KeyW'));
});
test('hiding the pad clears touch input while focus loss clears every source', () => {
  const input = new FlightInput(); const keys = input.keys;
  input.set('KeyD', true, 'virtual'); input.set('ShiftLeft', true, 'keyboard');
  input.clear('virtual'); assert.deepEqual([...keys], ['ShiftLeft']);
  input.clear(); assert.equal(keys.size, 0);
});
