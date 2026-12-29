'use strict';
const assert = require('node:assert/strict');
const { calculateIdealTransformer } = require('../transformator-core.js');

const closeTo = (actual, expected, tolerance = 1e-10) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is niet ongeveer ${expected}`);

const stepDown = calculateIdealTransformer({ n1: 1000, n2: 100, v1: 230, pLoad: 10 });
assert.equal(stepDown.direction, 'step-down');
closeTo(stepDown.turnsRatio, 10);
closeTo(stepDown.v2, 23);
closeTo(stepDown.i2, 10 / 23);
closeTo(stepDown.i1, 10 / 230);
closeTo(stepDown.pIn, 10);
closeTo(stepDown.pOut, 10);
closeTo(stepDown.rLoad, 52.9);
closeTo(stepDown.zIn, 5290);
closeTo(stepDown.fluxPerTurn, 0.23);

const stepUp = calculateIdealTransformer({ n1: 100, n2: 1000, v1: 24, pLoad: 12 });
assert.equal(stepUp.direction, 'step-up');
closeTo(stepUp.v2, 240);
closeTo(stepUp.i2, 0.05);
closeTo(stepUp.i1, 0.5);
closeTo(stepUp.pIn, stepUp.pOut);

const noLoad = calculateIdealTransformer({ n1: 500, n2: 500, v1: 12, pLoad: 0 });
assert.equal(noLoad.direction, '1-op-1');
assert.equal(noLoad.i1, 0);
assert.equal(noLoad.i2, 0);
assert.equal(noLoad.rLoad, null);
assert.equal(noLoad.zIn, null);

assert.throws(() => calculateIdealTransformer({ n1: 0, n2: 100, v1: 230, pLoad: 10 }), RangeError);
assert.throws(() => calculateIdealTransformer({ n1: 100, n2: 100, v1: 230, pLoad: -1 }), RangeError);
assert.throws(() => calculateIdealTransformer({ n1: 100, n2: 100, v1: Infinity, pLoad: 1 }), TypeError);

console.log('Transformator rekenkern: alle tests geslaagd.');
