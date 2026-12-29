'use strict';

(function attachProgressStore(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TSMProgressStore = api;
})(typeof window !== 'undefined' ? window : globalThis, function createProgressStore() {
  const MAIN_STORAGE_KEY = 'tsm-voltlab-v2-modules';
  const MODULE_IDS = Object.freeze(Array.from({length: 31}, (_, index) => `M${String(index + 1).padStart(2, '0')}`));
  const M16_CURRENT_KEY = 'tsm-m16-progress-comprehensive-v4';
  const M16_V3_KEY = 'tsm-m16-progress-comprehensive-v3';
  const M16_V2_KEY = 'tsm-m16-progress-comprehensive-v2';
  const M16_LEGACY_KEY = 'tsm-m16-progress-rebuilt-v1';
  const M20_REVISION = 'm20-festo-exercises-08';
  const M26_REVISION = 'm26-huisinstallatie-project-20261211-v1';
  const ASSIGNMENT_STORAGE_KEY = 'tsm-module-assignments-v1';
  // Counts/revisions mirror module-assignments.js; tests compare this metadata with that source.
  const ASSIGNMENT_CATALOG = Object.freeze({
    M01: {taskCount: 2, revision: 'm01-paper-redraw-p1-7-and-p8-9-v2'},
    M02: {taskCount: 3, revision: 'm02-paper-60-v1'},
    M03: {taskCount: 3, revision: 'm03-basisschakelingen-eplan-3d-v2'},
    M04: {taskCount: 3, revision: null},
    M05: {taskCount: 6, revision: 'm05-start-stop-voorrang-dubbele-bediening-eplan-v1'},
    M06: {taskCount: 10, revision: 'm06-on-off-delay-praktijk-eplan-10-v1'},
    M07: {taskCount: 7, revision: 'm07-opgave1-7-sinus-v4'},
    M08: {taskCount: 3, revision: null},
    M09: {taskCount: 3, revision: null},
    M10: {taskCount: 2, revision: 'm10-toetsvoorbereiding-vragen-1-28-papier-v2'},
    M11: {taskCount: 5, revision: null},
    M12: {taskCount: 5, revision: null},
    M13: {taskCount: 3, revision: null},
    M14: {taskCount: 6, revision: null},
    M15: {taskCount: 1, revision: 'm15-virtueel-meetpracticum-rapport-v1'},
    M16: {taskCount: 3, revision: 'm16-motorplaat-klemmen-foutzoeken-v2'},
    M17: {taskCount: 3, revision: null},
    M18: {taskCount: 3, revision: null},
    M19: {taskCount: 3, revision: null},
    M20: {taskCount: 3, revision: null},
    M21: {taskCount: 3, revision: null},
    M22: {taskCount: 3, revision: null},
    M23: {taskCount: 3, revision: null},
    M24: {taskCount: 3, revision: 'm24-logo-course-20261211-v1'},
    M25: {taskCount: 3, revision: null},
    M26: {taskCount: 5, revision: 'm26-project-huisinstallatie-20261211-v1'},
    M30: {taskCount: 3, revision: 'm30-eduvolt-designer-tasks-v1'},
    M31: {taskCount: 3, revision: 'm31-elektromotoren-opbouw-slip-bldc-v1'}
  });

  function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function isIndexable(value) {
    return value !== null && typeof value === 'object';
  }

  function readJson(storage, key, emptyValue = {}) {
    if (!storage || typeof storage.getItem !== 'function') {
      return {key, present: false, valid: false, value: null, raw: null};
    }
    let raw;
    try {
      raw = storage.getItem(key);
    } catch (_) {
      return {key, present: false, valid: false, value: null, raw: null};
    }
    if (raw === null || typeof raw === 'undefined') {
      return {key, present: false, valid: false, value: null, raw: null};
    }
    raw = String(raw);
    if (raw === '') return {key, present: true, valid: true, value: emptyValue, raw};
    try {
      return {key, present: true, valid: true, value: JSON.parse(raw), raw};
    } catch (_) {
      return {key, present: true, valid: false, value: null, raw};
    }
  }

  function hasReliableStoredObject(entry) {
    return Boolean(entry && entry.present && entry.valid && entry.raw !== '' && isIndexable(entry.value));
  }

  function flagsFromMap(value, totalCount, strictTrue = false) {
    const source = isIndexable(value) ? value : {};
    return Array.from({length: totalCount}, (_, index) =>
      strictTrue ? source[index] === true : Boolean(source[index]));
  }

  function recordFromFlags(moduleId, sourceKey, flags, totalCount, extra = {}) {
    const normalized = Array.from({length: totalCount}, (_, index) => Boolean(flags[index]));
    const completedLessonIndices = normalized.reduce((indices, isDone, index) => {
      if (isDone) indices.push(index);
      return indices;
    }, []);
    const completedCount = completedLessonIndices.length;
    const status = completedCount === totalCount
      ? 'completed'
      : completedCount > 0 ? 'in_progress' : 'not_started';
    return {
      moduleId,
      status,
      completedCount,
      totalCount,
      percent: totalCount ? Math.round((completedCount / totalCount) * 100) : 0,
      sourceKey,
      lastVisitedLessonId: null,
      hasProgressData: true,
      progressReliable: true,
      fallbackUsed: false,
      completedLessonIndices,
      ...extra
    };
  }

  function dashboardFallback(moduleId, dashboardDone, observedKey = null) {
    const hasDashboardFlag = isIndexable(dashboardDone) && hasOwn(dashboardDone, moduleId);
    const status = hasDashboardFlag
      ? (Boolean(dashboardDone[moduleId]) ? 'completed' : 'not_completed')
      : 'unknown';
    return {
      moduleId,
      status,
      completedCount: null,
      totalCount: null,
      percent: null,
      sourceKey: hasDashboardFlag ? MAIN_STORAGE_KEY : observedKey,
      lastVisitedLessonId: null,
      hasProgressData: false,
      progressReliable: false,
      fallbackUsed: hasDashboardFlag,
      completedLessonIndices: null
    };
  }

  function mapRecord(moduleId, entry, totalCount, strictTrue = false) {
    if (!entry || !entry.present) return null;
    const flags = flagsFromMap(entry.valid ? entry.value : null, totalCount, strictTrue);
    return recordFromFlags(moduleId, entry.key, flags, totalCount, {
      progressReliable: hasReliableStoredObject(entry)
    });
  }

  function readM04(storage) {
    const currentKey = 'tsm-niko-progress-v2';
    const current = readJson(storage, currentKey);
    if (current.present) return mapRecord('M04', current, 13);

    const oldKey = 'tsm-niko-progress-v1';
    const old = readJson(storage, oldKey);
    if (!old.present) return null;
    const migrated = Array(13).fill(false);
    const oldToCurrent = [0, 2, 3, 7, 8, 11, 12];
    if (old.valid && isIndexable(old.value)) {
      oldToCurrent.forEach((currentIndex, oldIndex) => {
        if (old.value[oldIndex]) migrated[currentIndex] = true;
      });
    }
    return recordFromFlags('M04', oldKey, migrated, 13, {
      progressReliable: hasReliableStoredObject(old)
    });
  }

  function readM05(storage) {
    const currentKey = 'tsm-start-stop-progress-v3';
    const current = readJson(storage, currentKey);
    if (current.present) return mapRecord('M05', current, 9);

    // M05 deliberately does not migrate v1/v2; it starts v3 empty and clears its old dashboard flag.
    const v2 = readJson(storage, 'tsm-start-stop-progress-v2');
    const v1 = readJson(storage, 'tsm-start-stop-progress-v1');
    const legacy = [v2, v1].find(entry => entry.present && entry.raw !== '');
    return legacy ? recordFromFlags('M05', legacy.key, Array(9).fill(false), 9, {
      progressReliable: hasReliableStoredObject(legacy)
    }) : null;
  }

  function readM08(storage) {
    const key = 'tsm-plan-lezen-progress-v1';
    const entry = readJson(storage, key);
    if (!entry.present) return null;
    const migrated = isIndexable(entry.valid ? entry.value : null)
      ? Array.isArray(entry.value) ? entry.value.slice() : {...entry.value}
      : {};
    // Match the module's in-memory v2 reorder without writing its migrated object back.
    if (!migrated._v2) {
      if (migrated[8]) {
        migrated[10] = migrated[8];
        delete migrated[8];
      }
    }
    return recordFromFlags('M08', key, flagsFromMap(migrated, 11), 11, {
      progressReliable: hasReliableStoredObject(entry)
    });
  }

  function readM09(storage) {
    const currentKey = 'tsm-eplan-progress-v2';
    const current = readJson(storage, currentKey);
    if (current.present && current.raw !== '') return mapRecord('M09', current, 9);

    const legacyKey = 'tsm-eplan-progress-v1';
    const legacy = readJson(storage, legacyKey);
    if (legacy.present) {
      const migrated = isIndexable(legacy.valid ? legacy.value : null)
        ? Array.isArray(legacy.value) ? legacy.value.slice() : {...legacy.value}
        : {};
      if (hasOwn(migrated, '7')) {
        migrated[8] = migrated[7];
        delete migrated[7];
      }
      return recordFromFlags('M09', legacyKey, flagsFromMap(migrated, 9), 9, {
        progressReliable: hasReliableStoredObject(legacy)
      });
    }
    if (current.present) return recordFromFlags('M09', currentKey, Array(9).fill(false), 9, {
      progressReliable: hasReliableStoredObject(current)
    });
    return null;
  }

  function readM12(storage) {
    const currentKey = 'tsm-magnetisme-progress-v3';
    const current = readJson(storage, currentKey);
    if (current.present) return mapRecord('M12', current, 11, true);

    const v2Key = 'tsm-magnetisme-progress-v2';
    const v2 = readJson(storage, v2Key);
    if (v2.present) {
      const old = isIndexable(v2.valid ? v2.value : null) ? v2.value : {};
      const migrated = Array(11).fill(false);
      if (hasOwn(old, '11')) {
        for (let index = 0; index <= 8; index += 1) migrated[index] = old[index] === true;
        migrated[9] = old[10] === true;
        migrated[10] = old[11] === true;
      } else {
        for (let index = 0; index < 11; index += 1) migrated[index] = old[index] === true;
      }
      return recordFromFlags('M12', v2Key, migrated, 11, {
        progressReliable: hasReliableStoredObject(v2)
      });
    }

    const v1Key = 'tsm-magnetisme-progress-v1';
    const v1 = readJson(storage, v1Key);
    if (!v1.present) return null;
    const old = isIndexable(v1.valid ? v1.value : null) ? v1.value : {};
    const migrated = Array(11).fill(false);
    for (let index = 0; index < 11; index += 1) {
      if (old[index] !== true) continue;
      if (index <= 2) migrated[index] = true;
      else if (index <= 7) migrated[index + 1] = true;
      else if (index === 9 || index === 10) migrated[index] = true;
    }
    return recordFromFlags('M12', v1Key, migrated, 11, {
      progressReliable: hasReliableStoredObject(v1)
    });
  }

  function multimeterMapFromV1(value) {
    const source = isIndexable(value) ? value : {};
    const oldToV2 = {0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 8, 8: 9, 9: 14, 10: 15};
    const v2 = {};
    Object.keys(oldToV2).forEach(oldIndex => {
      if (hasOwn(source, oldIndex)) v2[oldToV2[oldIndex]] = source[oldIndex];
    });
    return v2;
  }

  function multimeterMapFromV2(value) {
    const source = isIndexable(value) ? value : {};
    const v3 = {};
    Object.keys(source).forEach(key => {
      const index = Number(key);
      if (!Number.isInteger(index)) return;
      v3[index >= 5 ? index + 1 : index] = source[key];
    });
    return v3;
  }

  function readM15(storage) {
    const v3Key = 'tsm-multimeter-progress-v3';
    const v3 = readJson(storage, v3Key);
    if (v3.present && v3.raw !== '') return mapRecord('M15', v3, 17);

    const v2Key = 'tsm-multimeter-progress-v2';
    const v2 = readJson(storage, v2Key);
    if (v2.present && v2.raw !== '') {
      return recordFromFlags('M15', v2Key,
        flagsFromMap(multimeterMapFromV2(v2.valid ? v2.value : null), 17), 17, {
          progressReliable: hasReliableStoredObject(v2)
        });
    }

    const v1Key = 'tsm-multimeter-progress-v1';
    const v1 = readJson(storage, v1Key);
    if (v1.present) {
      const v2Mapped = multimeterMapFromV1(v1.valid ? v1.value : null);
      return recordFromFlags('M15', v1Key,
        flagsFromMap(multimeterMapFromV2(v2Mapped), 17), 17, {
          progressReliable: hasReliableStoredObject(v1)
        });
    }
    if (v3.present) return recordFromFlags('M15', v3Key, Array(17).fill(false), 17, {
      progressReliable: hasReliableStoredObject(v3)
    });
    if (v2.present) return recordFromFlags('M15', v2Key, Array(17).fill(false), 17, {
      progressReliable: hasReliableStoredObject(v2)
    });
    return null;
  }

  function m16EntryIsReliable(entry) {
    if (!hasReliableStoredObject(entry)) return false;
    if (entry.key === M16_CURRENT_KEY) return Array.isArray(entry.value) && entry.value.length === 9;
    if ([M16_V3_KEY, M16_V2_KEY, M16_LEGACY_KEY].includes(entry.key)) {
      return Array.isArray(entry.value) && entry.value.length === 8;
    }
    return false;
  }

  function readM16(storage) {
    const current = readJson(storage, M16_CURRENT_KEY, null);
    const zero = Array(9).fill(false);
    if (!current.present) {
      // The module's loader parses every fallback in this same priority order.
    } else if (!current.valid) {
      return recordFromFlags('M16', M16_CURRENT_KEY, zero, 9, {progressReliable: false});
    } else if (Array.isArray(current.value) && current.value.length === 9) {
      return recordFromFlags('M16', M16_CURRENT_KEY, current.value, 9);
    }

    const v3 = readJson(storage, M16_V3_KEY, null);
    if (v3.present) {
      if (!v3.valid) return recordFromFlags('M16', M16_V3_KEY, zero, 9, {progressReliable: false});
      if (Array.isArray(v3.value) && v3.value.length === 8) {
        return recordFromFlags('M16', M16_V3_KEY, [...v3.value.map(Boolean), false], 9);
      }
    }

    const v2 = readJson(storage, M16_V2_KEY, null);
    const legacy = readJson(storage, M16_LEGACY_KEY, null);
    if (!v2.valid && v2.present) return recordFromFlags('M16', M16_V2_KEY, zero, 9, {progressReliable: false});
    if (!legacy.valid && legacy.present) return recordFromFlags('M16', M16_LEGACY_KEY, zero, 9, {progressReliable: false});
    const previous = Array.isArray(v2.value) && v2.value.length === 8
      ? {entry: v2, values: v2.value}
      : Array.isArray(legacy.value) && legacy.value.length === 8
        ? {entry: legacy, values: legacy.value}
        : null;
    if (previous) {
      // Preserve the older M16 lesson order used by motorschakelingen.js.
      const values = previous.values;
      const reordered = [values[0], values[1], values[3], values[4], values[5], values[6], values[7], values[2]];
      return recordFromFlags('M16', previous.entry.key, [...reordered.map(Boolean), false], 9);
    }
    const presentEntry = [current, v3, v2, legacy].find(entry => entry.present);
    return presentEntry ? recordFromFlags('M16', presentEntry.key, zero, 9, {
      progressReliable: m16EntryIsReliable(presentEntry)
    }) : null;
  }

  function readM19(storage) {
    const key = 'tsm-hernieuwbaar-progress-v3';
    const entry = readJson(storage, key);
    if (!entry.present) return null;
    const progress = isIndexable(entry.valid ? entry.value : null) ? entry.value : {};
    const stepCount = 3;
    const flags = Array.from({length: 6}, (_, chapterIndex) => {
      const savedSteps = progress.chapterSteps && progress.chapterSteps[String(chapterIndex)];
      if (Array.isArray(savedSteps) && savedSteps.length === stepCount) return savedSteps.map(Boolean);
      return Array(stepCount).fill(progress[String(chapterIndex)] === true);
    }).flat();
    return recordFromFlags('M19', key, flags, 18, {
      progressReliable: hasReliableStoredObject(entry)
    });
  }

  function readM20(storage) {
    const key = 'tsm-ep20-progress-v1';
    const entry = readJson(storage, key);
    if (!entry.present) return null;
    const progress = isIndexable(entry.valid ? entry.value : null) ? {...entry.value} : {};
    if (progress.revision !== M20_REVISION) {
      // Mirror the module's revision reset in memory only; never alter localStorage.
      delete progress['7'];
      delete progress['8'];
      delete progress['9'];
    }
    return recordFromFlags('M20', key, flagsFromMap(progress, 8, true), 8, {
      progressReliable: hasReliableStoredObject(entry)
    });
  }

  function readM23(storage) {
    const key = 'praktijklab-sleuven-v1';
    const entry = readJson(storage, key);
    if (!entry.present) return null;
    const progress = isIndexable(entry.valid ? entry.value : null) ? entry.value : {};
    const visited = Array.isArray(progress.visited)
      ? new Set(progress.visited.filter(index => Number.isInteger(index) && index >= 0 && index < 4))
      : new Set();
    const quizDone = progress.quiz && progress.quiz.done === true;
    const flags = [0, 1, 2, 3].map(index => visited.has(index)).concat(Boolean(quizDone));
    return recordFromFlags('M23', key, flags, 5, {
      progressReliable: hasReliableStoredObject(entry)
        && Array.isArray(progress.visited)
        && isIndexable(progress.quiz)
    });
  }

  function readM24(storage) {
    const currentKey = 'tsm-plc-logo-progress-v4';
    const current = readJson(storage, currentKey);
    if (current.present) return mapRecord('M24', current, 12);

    const oldKey = 'tsm-plc-logo-progress-v3';
    const old = readJson(storage, oldKey);
    if (!old.present) return null;
    const previous = isIndexable(old.valid ? old.value : null) ? old.value : {};
    const migrated = Array(12).fill(false);
    for (let index = 0; index <= 4; index += 1) migrated[index] = Boolean(previous[index]);
    if (previous[5]) migrated[5] = migrated[6] = true;
    for (let index = 6; index <= 10; index += 1) migrated[index + 1] = Boolean(previous[index]);
    return recordFromFlags('M24', oldKey, migrated, 12, {
      progressReliable: hasReliableStoredObject(old)
    });
  }

  function readM26(storage) {
    const key = 'tsm-elektrisch-dossier-progress-v1';
    const entry = readJson(storage, key);
    if (!entry.present) return null;
    const progress = isIndexable(entry.valid ? entry.value : null) ? entry.value : {};
    const hasCurrentRevision = progress.revision === M26_REVISION && isIndexable(progress.chapterSteps);
    const flags = Array.from({length: 6}, (_, chapterIndex) => {
      if (!hasCurrentRevision) return Array(3).fill(false);
      const savedSteps = progress.chapterSteps[String(chapterIndex)];
      return Array.isArray(savedSteps) && savedSteps.length === 3
        ? savedSteps.map(Boolean)
        : Array(3).fill(false);
    }).flat();
    return recordFromFlags('M26', key, flags, 18, {
      progressReliable: hasReliableStoredObject(entry)
    });
  }

  function readM27(storage, dashboardDone) {
    const key = 'tsm-m27-lra-tra-v1';
    const entry = readJson(storage, key);
    // The saved LRA/TRA form has no reliable module-wide completion signal.
    return dashboardFallback('M27', dashboardDone, entry.present ? key : null);
  }

  function assignmentStatus(completedCount, totalCount) {
    return completedCount === totalCount
      ? 'completed'
      : completedCount > 0 ? 'in_progress' : 'not_started';
  }

  function readAssignments(storage) {
    const entry = readJson(storage, ASSIGNMENT_STORAGE_KEY);
    const stored = isIndexable(entry.valid ? entry.value : null) ? entry.value : {};
    return MODULE_IDS.map(moduleId => {
      const definition = ASSIGNMENT_CATALOG[moduleId];
      if (!definition) {
        return {
          moduleId,
          available: false,
          status: 'not_registered',
          completedCount: null,
          totalCount: null,
          percent: null,
          sourceKey: entry.present ? ASSIGNMENT_STORAGE_KEY : null,
          hasProgressData: false,
          completedTaskIndices: null
        };
      }

      const totalCount = definition.taskCount;
      const saved = isIndexable(stored[moduleId]) ? stored[moduleId] : {};
      const revisionMatches = !definition.revision || saved.revision === definition.revision;
      const flags = Array(totalCount).fill(false);
      const savedDone = isIndexable(saved.done) ? saved.done : {};
      if (revisionMatches) {
        for (let index = 0; index < totalCount; index += 1) flags[index] = Boolean(savedDone[index]);
      } else if (moduleId === 'M01' && saved.revision === 'm01-paper-redraw-p1-7-v1') {
        flags[0] = Boolean(savedDone[0] && savedDone[1]);
      } else if (moduleId === 'M07') {
        const preservedCount = saved.revision === 'm07-opgave1-5-sinus-v3' ? 5
          : saved.revision === 'm07-opgave1-2-sinus-v2' ? 2
            : saved.revision === 'm07-opgave1-sinus-565v-9a-v1' ? 1 : 0;
        for (let index = 0; index < Math.min(preservedCount, totalCount); index += 1) {
          flags[index] = Boolean(savedDone[index]);
        }
      }
      const completedTaskIndices = flags.reduce((indices, isDone, index) => {
        if (isDone) indices.push(index);
        return indices;
      }, []);
      const completedCount = completedTaskIndices.length;
      return {
        moduleId,
        available: true,
        status: assignmentStatus(completedCount, totalCount),
        completedCount,
        totalCount,
        percent: Math.round((completedCount / totalCount) * 100),
        sourceKey: entry.present ? ASSIGNMENT_STORAGE_KEY : null,
        hasProgressData: entry.present && hasOwn(stored, moduleId),
        revision: definition.revision,
        completedTaskIndices
      };
    });
  }

  function readModuleProgress(storage, moduleId, dashboardDone = {}) {
    let record = null;
    switch (moduleId) {
      case 'M01': record = mapRecord(moduleId, readJson(storage, 'tsm-symbolen-progress-v1'), 8); break;
      case 'M02': record = mapRecord(moduleId, readJson(storage, 'tsm-serie-parallel-progress-v1'), 10); break;
      case 'M03': record = mapRecord(moduleId, readJson(storage, 'tsm-basisschakelingen-progress-v1'), 9); break;
      case 'M04': record = readM04(storage); break;
      case 'M05': record = readM05(storage); break;
      case 'M06': record = mapRecord(moduleId, readJson(storage, 'tsm-delay-progress-v1'), 9); break;
      case 'M07': record = mapRecord(moduleId, readJson(storage, 'tsm-wisselstroom-progress-v1'), 12); break;
      case 'M08': record = readM08(storage); break;
      case 'M09': record = readM09(storage); break;
      case 'M10': record = mapRecord(moduleId, readJson(storage, 'tsm-bediening-progress-v2'), 8); break;
      case 'M11': {
        const key = 'tsm-safehome-progress-v1';
        const entry = readJson(storage, key);
        if (entry.present) {
          const data = isIndexable(entry.valid ? entry.value : null) ? entry.value : {};
          record = recordFromFlags(moduleId, key, flagsFromMap(data.done, 11, true), 11, {
            progressReliable: hasReliableStoredObject(entry) && isIndexable(data.done)
          });
        }
        break;
      }
      case 'M12': record = readM12(storage); break;
      case 'M13': record = mapRecord(moduleId, readJson(storage, 'tsm-elektromagnetisme-progress-v1'), 11, true); break;
      case 'M14': record = mapRecord(moduleId, readJson(storage, 'tsm-elektrodynamica-progress-v1'), 11, true); break;
      case 'M15': record = readM15(storage); break;
      case 'M16': record = readM16(storage); break;
      case 'M17': record = mapRecord(moduleId, readJson(storage, 'tsm-sensoren-progress-v1'), 11, true); break;
      case 'M18': record = mapRecord(moduleId, readJson(storage, 'tsm-meterkast-progress-v1'), 11, true); break;
      case 'M19': record = readM19(storage); break;
      case 'M20': record = readM20(storage); break;
      case 'M21': record = mapRecord(moduleId, readJson(storage, 'tsm-kastgenerator-progress-v1'), 7, true); break;
      case 'M22': record = mapRecord(moduleId, readJson(storage, 'tsm-vca-safetyfirst-progress-v2'), 12); break;
      case 'M23': record = readM23(storage); break;
      case 'M24': record = readM24(storage); break;
      // M25 and M30 are external applications; M27 stores work data without a reliable overall completion flag.
      case 'M25':
      case 'M30':
        record = dashboardFallback(moduleId, dashboardDone);
        break;
      case 'M26': record = readM26(storage); break;
      case 'M27': record = readM27(storage, dashboardDone); break;
      case 'M28': record = mapRecord(moduleId, readJson(storage, 'tsm-oscilloscoop-progress-v1'), 9, true); break;
      case 'M29': record = mapRecord(moduleId, readJson(storage, 'tsm-transformator-progress-v1'), 10, true); break;
      case 'M31': record = mapRecord(moduleId, readJson(storage, 'tsm-elektromotoren-progress-v1'), 10, true); break;
      default: break;
    }
    return record || dashboardFallback(moduleId, dashboardDone);
  }

  function readAll(storage, dashboardDone = {}) {
    return MODULE_IDS.map(moduleId => readModuleProgress(storage, moduleId, dashboardDone));
  }

  return Object.freeze({
    MODULE_IDS,
    MAIN_STORAGE_KEY,
    ASSIGNMENT_STORAGE_KEY,
    ASSIGNMENT_CATALOG,
    readModuleProgress,
    readAll,
    readAssignments
  });
});
