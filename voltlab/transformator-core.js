/* TSmartLabs · zuiver rekenmodel voor een ideale transformator.
   Bedoeld voor de leer-simulator; geen ontwerp- of veiligheidsmodel. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TSMTransformerMath = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function calculateIdealTransformer({ n1, n2, v1, pLoad }) {
    const values = { n1, n2, v1, pLoad };
    for (const [name, value] of Object.entries(values)) {
      if (!Number.isFinite(value)) throw new TypeError(`${name} moet een eindig getal zijn.`);
    }
    if (n1 <= 0 || n2 <= 0 || v1 <= 0 || pLoad < 0) {
      throw new RangeError('Windingen en primaire spanning moeten groter dan nul zijn; het vermogen mag niet negatief zijn.');
    }

    const turnsRatio = n1 / n2;
    const v2 = v1 / turnsRatio;
    const i2 = pLoad === 0 ? 0 : pLoad / v2;
    const i1 = i2 / turnsRatio;
    const pIn = v1 * i1;
    const pOut = v2 * i2;
    const rLoad = pLoad === 0 ? null : (v2 * v2) / pLoad;
    const zIn = rLoad === null ? null : turnsRatio * turnsRatio * rLoad;

    return Object.freeze({
      n1,
      n2,
      v1,
      pLoad,
      turnsRatio,
      voltageRatio: n2 / n1,
      currentRatio: n1 / n2,
      v2,
      i1,
      i2,
      pIn,
      pOut,
      rLoad,
      zIn,
      fluxPerTurn: v1 / n1,
      direction: n2 > n1 ? 'step-up' : n2 < n1 ? 'step-down' : '1-op-1'
    });
  }

  return { calculateIdealTransformer };
});
