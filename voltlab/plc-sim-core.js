/* Module 24 · gedeelde, hardware-onafhankelijke PLC-simulatielogica */
(function () {
  'use strict';

  const clampNumber = (value, fallback, min = 0, max = 3600) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
  };

  function evaluateGate(type, values) {
    const inputs = values.map(Boolean);
    switch (type) {
      case 'AND': return inputs.length > 0 && inputs.every(Boolean);
      case 'NAND': return !(inputs.length > 0 && inputs.every(Boolean));
      case 'OR': return inputs.some(Boolean);
      case 'NOR': return !inputs.some(Boolean);
      case 'NOT': return !Boolean(inputs[0]);
      case 'XOR': return inputs.reduce((parity, value) => parity !== value, false);
      default: return false;
    }
  }

  function tickTimer(previous, mode, input, presetSeconds, nowMs = performance.now(), reset = false) {
    const prior = previous || { q: false, etMs: 0, startedAt: null, prevInput: false, active: false };
    const signal = Boolean(input);
    const ptMs = clampNumber(presetSeconds, 3, 0.1, 3600) * 1000;

    if (mode === 'TONR') {
      if (reset) return { q: false, etMs: 0, startedAt: null, prevInput: signal, active: false };
      let etMs = Math.max(0, Number(prior.etMs) || 0);
      if (prior.startedAt !== null && prior.startedAt !== undefined) etMs += Math.max(0, nowMs - prior.startedAt);
      etMs = Math.min(ptMs, etMs);
      const startedAt = signal && etMs < ptMs ? nowMs : null;
      return { q: etMs >= ptMs, etMs, startedAt, prevInput: signal, active: Boolean(signal && etMs < ptMs) };
    }

    if (mode === 'TON') {
      if (!signal) return { q: false, etMs: 0, startedAt: null, prevInput: false, active: false };
      const startedAt = prior.startedAt ?? nowMs;
      const etMs = Math.min(ptMs, Math.max(0, nowMs - startedAt));
      return { q: etMs >= ptMs, etMs, startedAt, prevInput: true, active: etMs < ptMs };
    }

    if (mode === 'TOF') {
      if (signal) return { q: true, etMs: 0, startedAt: null, prevInput: true, active: false };
      const startedAt = prior.prevInput ? nowMs : prior.startedAt;
      if (startedAt === null || startedAt === undefined) {
        return { q: false, etMs: 0, startedAt: null, prevInput: false, active: false };
      }
      const etMs = Math.min(ptMs, Math.max(0, nowMs - startedAt));
      const active = etMs < ptMs;
      return { q: active, etMs, startedAt: active ? startedAt : null, prevInput: false, active };
    }

    if (mode === 'TP') {
      let active = Boolean(prior.active);
      let startedAt = prior.startedAt;
      if (signal && !prior.prevInput && !active) {
        active = true;
        startedAt = nowMs;
      }
      if (!active || startedAt === null || startedAt === undefined) {
        return { q: false, etMs: 0, startedAt: null, prevInput: signal, active: false };
      }
      const etMs = Math.min(ptMs, Math.max(0, nowMs - startedAt));
      const stillActive = etMs < ptMs;
      return { q: stillActive, etMs, startedAt: stillActive ? startedAt : null, prevInput: signal, active: stillActive };
    }

    return { q: false, etMs: 0, startedAt: null, prevInput: signal, active: false };
  }

  function tickBistable(previous, set, reset, priority = 'RESET') {
    const current = Boolean(previous);
    if (priority === 'SET') {
      if (set) return true;
      if (reset) return false;
      return current;
    }
    if (reset) return false;
    if (set) return true;
    return current;
  }

  function tickCounter(previous, clock, reset, preset, mode = 'CTU') {
    const pv = Math.floor(clampNumber(preset, 3, 1, 999999));
    const prior = previous || { count: mode === 'CTD' ? pv : 0, prevClock: false, q: false };
    const signal = Boolean(clock);
    let count = Number(prior.count) || 0;
    // CTU uses R to clear; CTD uses LD to reload its preset value.
    if (reset) count = mode === 'CTD' ? pv : 0;
    else if (signal && !prior.prevClock) count = mode === 'CTD' ? Math.max(0, count - 1) : Math.min(999999, count + 1);
    const q = mode === 'CTD' ? count <= 0 : count >= pv;
    return { count, prevClock: signal, q };
  }

  function tickEdge(previousInput, input, type) {
    const previous = Boolean(previousInput);
    const current = Boolean(input);
    return {
      q: type === 'F_TRIG' ? previous && !current : !previous && current,
      previous: current
    };
  }

  const statefulTypes = new Set(['RS', 'SR', 'TON', 'TONR', 'TOF', 'TP', 'CTU', 'CTD', 'R_TRIG', 'F_TRIG', 'M', 'Q']);

  window.PlcSimCore = Object.freeze({
    clampNumber,
    evaluateGate,
    tickTimer,
    tickBistable,
    tickCounter,
    tickEdge,
    isStateful: type => statefulTypes.has(type)
  });
})();
