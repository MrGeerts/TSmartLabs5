const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(new URL('../plc-sim-core.js', `file://${__filename}`), 'utf8');
const context = { window: {}, performance: { now: () => 0 }, Set, Number, Math, Boolean };
vm.runInNewContext(source, context, { filename: 'plc-sim-core.js' });
const core = context.window.PlcSimCore;

assert.equal(core.evaluateGate('AND', [true, true]), true);
assert.equal(core.evaluateGate('AND', [true, false]), false);
assert.equal(core.evaluateGate('OR', [false, true]), true);
assert.equal(core.evaluateGate('NOT', [false]), true);
assert.equal(core.evaluateGate('XOR', [true, false]), true);
assert.equal(core.evaluateGate('XOR', [true, true]), false);
assert.equal(core.evaluateGate('NAND', [true, true]), false);
assert.equal(core.evaluateGate('NOR', [false, false]), true);

let ton = core.tickTimer(undefined, 'TON', true, 1, 0);
ton = core.tickTimer(ton, 'TON', true, 1, 999);
assert.equal(ton.q, false);
ton = core.tickTimer(ton, 'TON', true, 1, 1000);
assert.equal(ton.q, true);
assert.equal(core.tickTimer(ton, 'TON', false, 1, 1010).q, false);

let tonr = core.tickTimer(undefined, 'TONR', true, 1, 0);
tonr = core.tickTimer(tonr, 'TONR', true, 1, 600);
tonr = core.tickTimer(tonr, 'TONR', false, 1, 800);
assert.equal(tonr.etMs, 800, 'TONR retains elapsed time while its input is off');
tonr = core.tickTimer(tonr, 'TONR', true, 1, 900);
tonr = core.tickTimer(tonr, 'TONR', true, 1, 1100);
assert.equal(tonr.q, true);
tonr = core.tickTimer(tonr, 'TONR', true, 1, 1200, true);
assert.equal(tonr.q, false);
assert.equal(tonr.etMs, 0);

let tof = core.tickTimer(undefined, 'TOF', true, 1, 0);
assert.equal(tof.q, true);
tof = core.tickTimer(tof, 'TOF', false, 1, 10);
tof = core.tickTimer(tof, 'TOF', false, 1, 1009);
assert.equal(tof.q, true);
tof = core.tickTimer(tof, 'TOF', false, 1, 1010);
assert.equal(tof.q, false);

let tp = core.tickTimer(undefined, 'TP', true, 1, 0);
assert.equal(tp.q, true);
tp = core.tickTimer(tp, 'TP', true, 1, 1000);
assert.equal(tp.q, false);
tp = core.tickTimer(tp, 'TP', false, 1, 1100);
tp = core.tickTimer(tp, 'TP', true, 1, 1200);
assert.equal(tp.q, true);

assert.equal(core.tickBistable(false, true, true, 'RESET'), false);
assert.equal(core.tickBistable(false, true, true, 'SET'), true);
assert.equal(core.tickBistable(true, false, false, 'RESET'), true);

let ctu = core.tickCounter(undefined, false, false, 2, 'CTU');
ctu = core.tickCounter(ctu, true, false, 2, 'CTU');
assert.equal(ctu.count, 1);
ctu = core.tickCounter(ctu, true, false, 2, 'CTU');
assert.equal(ctu.count, 1, 'held input must not count twice');
ctu = core.tickCounter(ctu, false, false, 2, 'CTU');
ctu = core.tickCounter(ctu, true, false, 2, 'CTU');
assert.equal(ctu.q, true);
ctu = core.tickCounter(ctu, true, true, 2, 'CTU');
assert.equal(ctu.count, 0);
assert.equal(ctu.q, false);

let ctd = core.tickCounter(undefined, false, false, 2, 'CTD');
assert.equal(ctd.count, 2);
ctd = core.tickCounter(ctd, true, false, 2, 'CTD');
assert.equal(ctd.count, 1);
ctd = core.tickCounter(ctd, false, false, 2, 'CTD');
ctd = core.tickCounter(ctd, true, false, 2, 'CTD');
assert.equal(ctd.count, 0);
assert.equal(ctd.q, true);
ctd = core.tickCounter(ctd, false, true, 2, 'CTD');
assert.equal(ctd.count, 2);
assert.equal(ctd.q, false);

const rising = core.tickEdge(false, true, 'R_TRIG');
assert.equal(rising.q, true);
assert.equal(rising.previous, true);
assert.equal(core.tickEdge(true, true, 'R_TRIG').q, false);
assert.equal(core.tickEdge(true, false, 'F_TRIG').q, true);

console.log('PLC simulation core tests passed.');
