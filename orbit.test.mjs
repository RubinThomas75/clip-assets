import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { angleAt, fitFrame, PERIOD_MS } from './orbit.mjs';

test('orbit advances clockwise and wraps seamlessly', () => {
  assert.equal(angleAt(0), 0);
  assert.equal(angleAt(PERIOD_MS / 4), Math.PI / 2);
  assert.equal(angleAt(PERIOD_MS / 2), Math.PI);
  assert.equal(angleAt(PERIOD_MS), 0);
});

test('the reference frame is centered without cropping or stretching', () => {
  assert.deepEqual(fitFrame(1280, 720), { scale: 1, left: 0, top: 0 });
  assert.deepEqual(fitFrame(640, 800), { scale: 0.5, left: 0, top: 220 });
  assert.deepEqual(fitFrame(1620, 720), { scale: 1, left: 170, top: 0 });
});
