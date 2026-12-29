/* Les 6 · vrij tekenbare LAD-werkruimte met live ladderlogica */
(function () {
  const svgNS = 'http://www.w3.org/2000/svg';

  window.bindLadCanvasLab = function bindLadCanvasLab() {
    const root = document.getElementById('ladCanvasBuilder');
    const svg = document.getElementById('ladCanvasSvg');
    if (!root || !svg) return () => {};

    const eventController = new AbortController();
    const state = {
      nodes: [], edges: [],
      physical: { I1: 'NO', I2: 'NO', I3: 'NO' },
      roles: { I1: 'Ingang I1', I2: 'Ingang I2', I3: 'Ingang I3' },
      pressed: { I1: false, I2: false, I3: false },
      inputs: { I1: false, I2: false, I3: false },
      outputs: { M1: false, M2: false, M3: false, Q1: false, Q2: false, T1: false, T2: false, T3: false, C1: false, C2: false, C3: false, P1: false, P2: false, P3: false },
      timerStates: Object.create(null), counterStates: Object.create(null), latchStates: Object.create(null), edgeStates: Object.create(null),
      nodeValues: Object.create(null), edgeValues: Object.create(null),
      selectedNode: null, selectedEdge: null, pendingSource: null, drag: null,
      fullscreen: false, fullscreenBodyOverflow: '',
      notice: '', hint: 'Leeg raster. Plaats onderdelen en verbind de uitgangspinnen met ingangspinnen.',
      counters: { contact: 1, junction: 1, coil: 1, timer: 1, counter: 1, latch: 1, trigger: 1, edge: 1 }
    };
    const view = { width: 1120, height: 560, leftRail: 56, rightRail: 1070, taps: [120, 245, 370, 495] };
    const functionTypes = new Set(['TON', 'TONR', 'TOF', 'TP', 'CTU', 'CTD', 'RS', 'SR', 'R_TRIG', 'F_TRIG']);
    const timerTypes = new Set(['TON', 'TONR', 'TOF', 'TP']);
    const counterTypes = new Set(['CTU', 'CTD']);
    const edgeTypes = new Set(['R_TRIG', 'F_TRIG']);
    const latchTypes = new Set(['RS', 'SR']);
    const specs = {
      NO: { kind: 'contact', width: 76, height: 64, inputs: 1, output: true },
      NC: { kind: 'contact', width: 76, height: 64, inputs: 1, output: true },
      J: { kind: 'junction', width: 74, height: 86, inputs: 3, output: true },
      COIL: { kind: 'coil', width: 86, height: 64, inputs: 1, output: false },
      TON: { kind: 'function', width: 100, height: 80, inputs: 1, output: true },
      TONR: { kind: 'function', width: 100, height: 80, inputs: 2, output: true },
      TOF: { kind: 'function', width: 100, height: 80, inputs: 1, output: true },
      TP: { kind: 'function', width: 100, height: 80, inputs: 1, output: true },
      CTU: { kind: 'function', width: 100, height: 80, inputs: 2, output: true },
      CTD: { kind: 'function', width: 100, height: 80, inputs: 2, output: true },
      RS: { kind: 'function', width: 100, height: 80, inputs: 2, output: true },
      SR: { kind: 'function', width: 100, height: 80, inputs: 2, output: true },
      R_TRIG: { kind: 'function', width: 100, height: 80, inputs: 1, output: true },
      F_TRIG: { kind: 'function', width: 100, height: 80, inputs: 1, output: true }
    };
    const inputNames = ['I1', 'I2', 'I3'];
    const outputNames = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'Q1', 'Q2'];
    const functionSignalNames = ['T1', 'T2', 'T3', 'C1', 'C2', 'C3', 'P1', 'P2', 'P3'];
    const signalNames = [...inputNames, ...outputNames, ...functionSignalNames];
    const maxNodes = 24;
    const maxEdges = 50;
    const status = root.querySelector('#ladCanvasStatus');
    const hint = root.querySelector('#ladCanvasHint');
    const nodeTypeSelect = root.querySelector('#ladCanvasNodeType');
    const nodeSignalSelect = root.querySelector('#ladCanvasNodeSignal');
    const selectedLabel = root.querySelector('#ladCanvasSelectedLabel');
    const configHint = root.querySelector('#ladCanvasConfigHint');
    const presetWrap = root.querySelector('#ladCanvasPresetWrap');
    const presetInput = root.querySelector('#ladCanvasPreset');
    const newSignalSelect = root.querySelector('#ladCanvasNewSignal');
    const fullscreenButton = root.querySelector('[data-lad-canvas-fullscreen]');
    const activePointers = new Map();
    const activeKeys = new Map();
    let lastKeyboardEventAt = 0;

    const findNode = id => state.nodes.find(node => node.id === id);
    const specFor = node => node ? specs[node.type] : null;
    const nodeLabel = node => {
      if (node.type === 'NO') return `[${node.signal}]`;
      if (node.type === 'NC') return `[/${node.signal}]`;
      if (node.type === 'J') return 'parallelpunt';
      if (functionTypes.has(node.type)) return `${node.type} ${node.signal}`;
      return `( ${node.signal} )`;
    };
    const inputPoint = (node, pin) => {
      const spec = specFor(node);
      if (!spec || pin < 0 || pin >= spec.inputs) return null;
      if (node.type === 'J') return { x: node.x, y: node.y + 16 + pin * 27 };
      if (spec.inputs === 1) return { x: node.x, y: node.y + spec.height / 2 };
      return { x: node.x, y: node.y + 27 + pin * 26 };
    }; 
    const outputPoint = (nodeId, pin = 0) => {
      if (nodeId === 'L+') {
        if (pin < 0 || pin >= view.taps.length) return null;
        return { x: view.leftRail, y: view.taps[pin] };
      }
      const node = findNode(nodeId);
      const spec = specFor(node);
      if (!node || !spec?.output) return null;
      if (node.type === 'J') return { x: node.x + spec.width, y: node.y + spec.height / 2 };
      return { x: node.x + spec.width, y: node.y + spec.height / 2 };
    };
    const edgeForInput = (nodeId, pin) => state.edges.find(edge => edge.targetId === nodeId && edge.targetPin === pin);
    const outputValue = (sourceId, sourcePin, values, visited) => {
      if (sourceId === 'L+') return true;
      const node = findNode(sourceId);
      return node ? nodeValue(node, values, visited) : false;
    };
    const inputValue = (node, pin, values, visited) => {
      const edge = edgeForInput(node.id, pin);
      if (!edge) return false;
      return outputValue(edge.sourceId, edge.sourcePin, values, visited);
    };

    function updateInputBits() {
      for (const name of inputNames) {
        state.inputs[name] = state.physical[name] === 'NC'
          ? !Boolean(state.pressed[name])
          : Boolean(state.pressed[name]);
      }
    }

    function nodeValue(node, values, visited = new Set()) {
      if (!node || visited.has(node.id)) return false;
      const nextVisited = new Set(visited);
      nextVisited.add(node.id);
      if (node.type === 'NO' || node.type === 'NC') {
        const incoming = inputValue(node, 0, values, nextVisited);
        const signalValue = inputNames.includes(node.signal)
          ? Boolean(state.inputs[node.signal])
          : Boolean(values[node.signal]);
        const contactPasses = node.type === 'NO' ? signalValue : !signalValue;
        return Boolean(incoming && contactPasses);
      }
      if (node.type === 'J') {
        return Array.from({ length: specs.J.inputs }, (_, pin) => inputValue(node, pin, values, nextVisited)).some(Boolean);
      }
      if (node.type === 'COIL') return inputValue(node, 0, values, nextVisited);
      if (functionTypes.has(node.type)) return Boolean(values[node.signal]);
      return false;
    }

    function scan() {
      updateInputBits();
      const previousOutputs = { ...state.outputs };
      const nextOutputs = { ...previousOutputs };
      const now = performance.now();

      for (const node of state.nodes.filter(item => timerTypes.has(item.type))) {
        const input = inputValue(node, 0, previousOutputs, new Set());
        const reset = node.type === 'TONR' && inputValue(node, 1, previousOutputs, new Set());
        state.timerStates[node.id] = window.PlcSimCore.tickTimer(state.timerStates[node.id], node.type, input, node.preset ?? 3, now, reset);
        nextOutputs[node.signal] = state.timerStates[node.id].q;
      }
      for (const node of state.nodes.filter(item => counterTypes.has(item.type))) {
        const clock = inputValue(node, 0, previousOutputs, new Set());
        const control = inputValue(node, 1, previousOutputs, new Set());
        state.counterStates[node.id] = window.PlcSimCore.tickCounter(state.counterStates[node.id], clock, control, node.preset ?? 3, node.type);
        nextOutputs[node.signal] = state.counterStates[node.id].q;
      }
      for (const node of state.nodes.filter(item => latchTypes.has(item.type))) {
        const set = inputValue(node, 0, previousOutputs, new Set());
        const reset = inputValue(node, 1, previousOutputs, new Set());
        const previous = Boolean(state.latchStates[node.id]);
        state.latchStates[node.id] = window.PlcSimCore.tickBistable(previous, set, reset, node.type === 'SR' ? 'SET' : 'RESET');
        nextOutputs[node.signal] = state.latchStates[node.id];
      }
      for (const node of state.nodes.filter(item => edgeTypes.has(item.type))) {
        const input = inputValue(node, 0, previousOutputs, new Set());
        const edge = window.PlcSimCore.tickEdge(state.edgeStates[node.id]?.previous, input, node.type);
        state.edgeStates[node.id] = edge;
        nextOutputs[node.signal] = edge.q;
      }
      for (const name of functionSignalNames) {
        if (!state.nodes.some(node => functionTypes.has(node.type) && node.signal === name)) nextOutputs[name] = false;
      }

      const coils = state.nodes
        .filter(node => node.type === 'COIL')
        .sort((a, b) => (a.y + specs.COIL.height / 2) - (b.y + specs.COIL.height / 2) || a.x - b.x);
      for (const coil of coils) nextOutputs[coil.signal] = nodeValue(coil, nextOutputs, new Set());
      for (const name of outputNames) {
        const hasCoil = coils.some(coil => coil.signal === name);
        const hasLatch = state.nodes.some(node => latchTypes.has(node.type) && node.signal === name);
        if (!hasCoil && !hasLatch) nextOutputs[name] = false;
      }
      state.outputs = nextOutputs;
      const values = Object.create(null);
      state.nodes.forEach(node => { values[node.id] = nodeValue(node, state.outputs, new Set()); });
      state.nodeValues = values;
      const edgeValues = Object.create(null);
      state.edges.forEach(edge => { edgeValues[edge.id] = outputValue(edge.sourceId, edge.sourcePin, state.outputs, new Set()); });
      state.edgeValues = edgeValues;
    }

    function sourceFanout(sourceId, sourcePin) {
      return state.edges.filter(edge => edge.sourceId === sourceId && edge.sourcePin === sourcePin).length;
    }

    function edgePath(edge) {
      const start = outputPoint(edge.sourceId, edge.sourcePin);
      const target = findNode(edge.targetId);
      const end = target && inputPoint(target, edge.targetPin);
      if (!start || !end) return '';
      if (Math.abs(start.y - end.y) < 1) return `M ${start.x} ${start.y} H ${end.x}`;
      const fanout = sourceFanout(edge.sourceId, edge.sourcePin);
      if (end.x > start.x + 16) {
        const ratio = fanout > 1 ? 0.3 : 0.55;
        const bendX = Math.round(start.x + Math.max(20, (end.x - start.x) * ratio));
        return `M ${start.x} ${start.y} H ${bendX} V ${end.y} H ${end.x}`;
      }
      const routeY = (start.y + end.y) / 2 < view.height / 2 ? 40 : 535;
      const bendX1 = start.x + 18;
      const bendX2 = end.x - 18;
      return `M ${start.x} ${start.y} H ${bendX1} V ${routeY} H ${bendX2} V ${end.y} H ${end.x}`;
    }

    function renderEdge(edge) {
      const d = edgePath(edge);
      const active = Boolean(state.edgeValues[edge.id]);
      const selected = state.selectedEdge === edge.id;
      return `<g class="lad-canvas-edge-group${selected ? ' is-selected' : ''}">
        <path class="lad-canvas-wire${active ? ' is-energized' : ''}" d="${d}" data-lad-canvas-edge-visual="${edge.id}" aria-hidden="true"/>
        <path class="lad-canvas-wire-hit" d="${d}" data-lad-canvas-edge="${edge.id}" tabindex="0" role="button" aria-label="Verbinding ${edge.id}${selected ? ', geselecteerd' : ''}"/>
      </g>`;
    }

    function renderNode(node) {
      const spec = specFor(node);
      const selected = state.selectedNode === node.id;
      const active = Boolean(state.nodeValues[node.id]);
      const inputPins = Array.from({ length: spec.inputs }, (_, pin) => {
        const point = inputPoint(node, pin);
        const incoming = Boolean(edgeForInput(node.id, pin));
        const signal = incoming && inputValue(node, pin, state.outputs, new Set());
        return `<circle class="lad-canvas-pin lad-canvas-pin-in${incoming ? ' is-connected' : ''}${signal ? ' is-on' : ''}" cx="${point.x}" cy="${point.y}" r="5" data-lad-canvas-pin="in" data-node-id="${node.id}" data-pin-index="${pin}" tabindex="0" role="button" aria-label="Ingangspin ${pin + 1} van ${nodeLabel(node)}, ${incoming ? 'verbonden' : 'leeg'}"/>`;
      }).join('');
      const out = outputPoint(node.id, 0);
      const outputPin = out ? `<circle class="lad-canvas-pin lad-canvas-pin-out${active ? ' is-on' : ''}${state.pendingSource?.nodeId === node.id ? ' is-pending' : ''}" cx="${out.x}" cy="${out.y}" r="5" data-lad-canvas-pin="out" data-node-id="${node.id}" data-pin-index="0" tabindex="0" role="button" aria-label="Uitgangspin van ${nodeLabel(node)}"/>` : '';
      const deleteControl = selected ? `<g class="lad-canvas-node-delete" data-lad-canvas-node-delete="${node.id}" tabindex="0" role="button" aria-label="Verwijder ${nodeLabel(node)}"><circle cx="${node.x + spec.width - 2}" cy="${node.y + 2}" r="9"/><text x="${node.x + spec.width - 2}" y="${node.y + 3}" text-anchor="middle" dominant-baseline="central">×</text></g>` : '';
      const tag = nodeLabel(node);
      if (node.type === 'NO' || node.type === 'NC') {
        const center = node.y + spec.height / 2;
        const input = inputValue(node, 0, state.outputs, new Set());
        const passes = node.type === 'NO'
          ? (inputNames.includes(node.signal) ? state.inputs[node.signal] : state.outputs[node.signal])
          : !(inputNames.includes(node.signal) ? state.inputs[node.signal] : state.outputs[node.signal]);
        return `<g class="lad-canvas-node lad-canvas-contact${active ? ' is-on' : ''}${selected ? ' is-selected' : ''}${state.drag?.id === node.id ? ' is-dragging' : ''}" data-lad-canvas-node-body="true" data-node-id="${node.id}" tabindex="0" role="group" aria-label="${node.type === 'NO' ? 'Maakcontact' : 'Verbreekcontact'} ${node.signal}, ${active ? 'doorgang' : 'geen doorgang'}">
          <rect class="lad-canvas-node-hit" x="${node.x}" y="${node.y}" width="${spec.width}" height="${spec.height}" rx="5"/>
          <text class="lad-canvas-node-label" x="${node.x + spec.width / 2}" y="${node.y + 12}">${tag}</text>
          <line class="lad-canvas-contact-bar${passes && input ? ' is-flowing' : ''}" data-lad-contact-bar="true" x1="${node.x + 28}" y1="${center - 14}" x2="${node.x + 28}" y2="${center + 14}"/>
          <line class="lad-canvas-contact-bar${passes && input ? ' is-flowing' : ''}" data-lad-contact-bar="true" x1="${node.x + 49}" y1="${center - 14}" x2="${node.x + 49}" y2="${center + 14}"/>
          ${node.type === 'NC' ? `<line class="lad-canvas-contact-slash${passes && input ? ' is-flowing' : ''}" data-lad-contact-bar="true" x1="${node.x + 25}" y1="${center + 15}" x2="${node.x + 52}" y2="${center - 15}"/>` : ''}
          <line class="lad-canvas-terminal${input ? ' is-flowing' : ''}" data-lad-contact-terminal="in" data-node-id="${node.id}" x1="${node.x}" y1="${center}" x2="${node.x + 28}" y2="${center}"/>
          <line class="lad-canvas-terminal${passes && input ? ' is-flowing' : ''}" data-lad-contact-terminal="out" data-node-id="${node.id}" x1="${node.x + 49}" y1="${center}" x2="${node.x + spec.width}" y2="${center}"/>
          <text class="lad-canvas-node-state" data-lad-contact-state="true" x="${node.x + spec.width / 2}" y="${node.y + spec.height - 4}">${passes ? 'GESLOTEN' : 'OPEN'}</text>
          ${inputPins}${outputPin}${deleteControl}
        </g>`;
      }
      if (node.type === 'J') {
        const cx = node.x + 39;
        const cy = node.y + spec.height / 2;
        const inputFlow = [0, 1, 2].some(pin => inputValue(node, pin, state.outputs, new Set()));
        const branchLinks = [0, 1, 2].map(pin => {
          const point = inputPoint(node, pin);
          const flowing = inputValue(node, pin, state.outputs, new Set());
          return `<line class="lad-canvas-junction-link${flowing ? ' is-flowing' : ''}" data-lad-junction-input="${node.id}-${pin}" x1="${point.x}" y1="${point.y}" x2="${cx}" y2="${point.y}"/>`;
        }).join('');
        return `<g class="lad-canvas-node lad-canvas-junction${active ? ' is-on' : ''}${selected ? ' is-selected' : ''}${state.drag?.id === node.id ? ' is-dragging' : ''}" data-lad-canvas-node-body="true" data-node-id="${node.id}" tabindex="0" role="group" aria-label="Parallelpunt, combineert verbonden paden met OF">
          <rect class="lad-canvas-node-hit" x="${node.x}" y="${node.y}" width="${spec.width}" height="${spec.height}" rx="5"/>
          <text class="lad-canvas-node-label" x="${cx}" y="${node.y + 10}">PARALLEL · OF</text>
          ${branchLinks}
          <line class="lad-canvas-junction-bus${inputFlow ? ' is-flowing' : ''}" data-lad-junction-bus="${node.id}" x1="${cx}" y1="${node.y + 19}" x2="${cx}" y2="${node.y + spec.height - 12}"/>
          <line class="lad-canvas-terminal${inputFlow ? ' is-flowing' : ''}" data-lad-junction-output="${node.id}" x1="${cx}" y1="${cy}" x2="${node.x + spec.width}" y2="${cy}"/>
          <circle class="lad-canvas-junction-dot${active ? ' is-flowing' : ''}" cx="${cx}" cy="${cy}" r="5"/>
          ${inputPins}${outputPin}${deleteControl}
        </g>`;
      }
      if (functionTypes.has(node.type)) {
        const center = node.y + spec.height / 2;
        let readout = '';
        if (timerTypes.has(node.type)) {
          const timer = state.timerStates[node.id] || { etMs: 0 };
          readout = `ET ${(timer.etMs / 1000).toFixed(1)} / ${Number(node.preset ?? 3).toFixed(1)} s`;
        } else if (counterTypes.has(node.type)) {
          const counter = state.counterStates[node.id] || { count: node.type === 'CTD' ? Number(node.preset ?? 3) : 0 };
          readout = `CV ${counter.count} / ${node.preset ?? 3}`;
        } else if (latchTypes.has(node.type)) readout = node.type === 'RS' ? 'R-PRIORITEIT' : 'S-PRIORITEIT';
        else readout = active ? 'PULS' : 'WACHT';
        const inputLines = Array.from({ length: spec.inputs }, (_, pin) => {
          const point = inputPoint(node, pin);
          const flowing = inputValue(node, pin, state.outputs, new Set());
          return `<line class="lad-canvas-terminal${flowing ? ' is-flowing' : ''}" data-lad-function-input="${node.id}-${pin}" x1="${node.x}" y1="${point.y}" x2="${point.x}" y2="${point.y}"/>`;
        }).join('');
        const out = outputPoint(node.id, 0);
        return `<g class="lad-canvas-node lad-canvas-function${active ? ' is-on' : ''}${selected ? ' is-selected' : ''}${state.drag?.id === node.id ? ' is-dragging' : ''}" data-lad-canvas-node-body="true" data-node-id="${node.id}" tabindex="0" role="group" aria-label="${nodeLabel(node)}, uitgang ${Number(active)}">
          <rect class="lad-canvas-node-hit" x="${node.x}" y="${node.y}" width="${spec.width}" height="${spec.height}" rx="5"/>
          <text class="lad-canvas-function-title" x="${node.x + spec.width / 2}" y="${center - 7}">${node.type} · ${node.signal}</text>
          <text class="lad-canvas-function-state" data-lad-function-readout="${node.id}" x="${node.x + spec.width / 2}" y="${center + 13}">${readout}</text>
          ${inputLines}<line class="lad-canvas-terminal${active ? ' is-flowing' : ''}" data-lad-function-output="${node.id}" x1="${node.x + spec.width - 8}" y1="${center}" x2="${out.x}" y2="${center}"/>
          ${inputPins}${outputPin}${deleteControl}
        </g>`;
      }
      const center = node.y + spec.height / 2;
      const coilOn = Boolean(state.outputs[node.signal]);
      return `<g class="lad-canvas-node lad-canvas-coil${coilOn ? ' is-on' : ''}${selected ? ' is-selected' : ''}${state.drag?.id === node.id ? ' is-dragging' : ''}" data-lad-canvas-node-body="true" data-node-id="${node.id}" tabindex="0" role="group" aria-label="Spoel ${node.signal}, ${coilOn ? 'aan' : 'uit'}">
        <rect class="lad-canvas-node-hit" x="${node.x}" y="${node.y}" width="${spec.width}" height="${spec.height}" rx="5"/>
        <text class="lad-canvas-node-label" x="${node.x + spec.width / 2}" y="${node.y + 12}">SPOEL</text>
        <line class="lad-canvas-terminal${active ? ' is-flowing' : ''}" data-lad-coil-terminal="in" x1="${node.x}" y1="${center}" x2="${node.x + 20}" y2="${center}"/>
        <ellipse class="lad-canvas-coil-symbol${coilOn ? ' is-on' : ''}" cx="${node.x + 45}" cy="${center}" rx="23" ry="18"/>
        <text class="lad-canvas-coil-label" x="${node.x + 45}" y="${center + 4}">${node.signal}</text>
        <line class="lad-canvas-terminal${coilOn ? ' is-flowing' : ''}" data-lad-coil-terminal="out" x1="${node.x + 68}" y1="${center}" x2="${node.x + spec.width}" y2="${center}"/>
        <line class="lad-canvas-neutral-wire${coilOn ? ' is-flowing' : ''}" data-lad-coil-neutral="true" x1="${node.x + spec.width}" y1="${center}" x2="${view.rightRail}" y2="${center}"/>
        ${inputPins}${deleteControl}
      </g>`;
    }

    function renderConfig() {
      const node = findNode(state.selectedNode);
      const isContact = node?.type === 'NO' || node?.type === 'NC';
      const isFunction = Boolean(node && functionTypes.has(node.type));
      const hasPreset = Boolean(node && (timerTypes.has(node.type) || counterTypes.has(node.type)));
      nodeTypeSelect.disabled = !isContact;
      nodeSignalSelect.disabled = !isContact;
      if (presetWrap) presetWrap.hidden = !hasPreset;
      if (presetInput) {
        presetInput.disabled = !hasPreset;
        if (hasPreset) {
          const isTimer = timerTypes.has(node.type);
          presetInput.min = isTimer ? '0.1' : '1';
          presetInput.max = isTimer ? '3600' : '999999';
          presetInput.step = isTimer ? '0.1' : '1';
          if (document.activeElement !== presetInput) presetInput.value = String(node.preset ?? 3);
          presetWrap.firstChild.textContent = isTimer ? 'PT · seconden ' : 'PV · pulsen ';
        }
      }
      if (!node) {
        selectedLabel.textContent = 'Geen element geselecteerd';
        configHint.textContent = 'Selecteer een contact om instructie/signaal te wijzigen, of selecteer een spoel, functieblok of parallelpunt.';
      } else if (isContact) {
        selectedLabel.textContent = `Geselecteerd: ${nodeLabel(node)}`;
        nodeTypeSelect.value = node.type;
        nodeSignalSelect.value = node.signal;
        configHint.textContent = 'De contacttest wordt toegepast op de actuele PLC-bit; [I] = 1 en [/I] = 0.';
      } else if (isFunction) {
        selectedLabel.textContent = `Geselecteerd: ${nodeLabel(node)}`;
        if (timerTypes.has(node.type)) configHint.textContent = node.type === 'TONR' ? 'Pin 1 = IN, pin 2 = R. ET wordt onthouden als IN 0 is; R wist de opgebouwde tijd.' : 'PT is de ingestelde tijd; ET toont de verstreken tijd. De uitgang T wordt volgens TON, TOF of TP bijgewerkt.';
        else if (counterTypes.has(node.type)) configHint.textContent = node.type === 'CTU' ? 'Pin 1 = telflank, pin 2 = reset; Q wordt actief zodra CV ≥ PV.' : 'Pin 1 = tel omlaag, pin 2 = laad PV; Q wordt actief zodra CV = 0.';
        else if (node.type === 'RS') configHint.textContent = 'Pin 1 = S, pin 2 = R. Bij gelijktijdige S en R wint reset; de geheugenbit is beschikbaar als contact M2–M6.';
        else if (node.type === 'SR') configHint.textContent = 'Pin 1 = S, pin 2 = R. Bij gelijktijdige S en R wint set; de geheugenbit is beschikbaar als contact M2–M6.';
        else configHint.textContent = 'De flankdetector geeft gedurende één simulatiescan een puls op een stijgende of dalende ingangsovergang.';
      } else if (node.type === 'J') {
        selectedLabel.textContent = 'Geselecteerd: parallelpunt · OF';
        configHint.textContent = 'Verbind maximaal drie parallelle paden met dit punt; de uitgang wordt waar zodra één pad waar is.';
      } else {
        selectedLabel.textContent = `Geselecteerd: spoel ${node.signal}`;
        configHint.textContent = 'De spoel wordt actief wanneer een verbonden LAD-pad waar is.';
      }
    }

    // Keep SVG elements and pointer targets stable during the 100 ms simulation scan.
    function updateRenderedSignals() {
      for (const edge of state.edges) {
        svg.querySelector(`[data-lad-canvas-edge-visual="${edge.id}"]`)?.classList.toggle('is-energized', Boolean(state.edgeValues[edge.id]));
      }
      for (const node of state.nodes) {
        const group = svg.querySelector(`.lad-canvas-node[data-node-id="${node.id}"]`);
        if (!group) continue;
        const active = Boolean(state.nodeValues[node.id]);
        const isContact = node.type === 'NO' || node.type === 'NC';
        const isCoil = node.type === 'COIL';
        const coilOn = isCoil && Boolean(state.outputs[node.signal]);
        const visualActive = isCoil ? coilOn : active;
        group.classList.toggle('is-on', visualActive);
        let ariaLabel;
        if (node.type === 'NO' || node.type === 'NC') ariaLabel = `${node.type === 'NO' ? 'Maakcontact' : 'Verbreekcontact'} ${node.signal}, ${active ? 'doorgang' : 'geen doorgang'}`;
        else if (node.type === 'J') ariaLabel = 'Parallelpunt, combineert verbonden paden met OF';
        else if (isCoil) ariaLabel = `Spoel ${node.signal}, ${coilOn ? 'aan' : 'uit'}`;
        else ariaLabel = `${nodeLabel(node)}, uitgang ${Number(active)}`;
        if (group.getAttribute('aria-label') !== ariaLabel) group.setAttribute('aria-label', ariaLabel);

        for (const pin of group.querySelectorAll('[data-lad-canvas-pin]')) {
          if (pin.dataset.ladCanvasPin === 'in') {
            const pinIndex = Number(pin.dataset.pinIndex);
            const connected = Boolean(edgeForInput(node.id, pinIndex));
            const signal = connected && Boolean(inputValue(node, pinIndex, state.outputs, new Set()));
            pin.classList.toggle('is-connected', connected);
            pin.classList.toggle('is-on', signal);
            const pinLabel = `Ingangspin ${pinIndex + 1} van ${nodeLabel(node)}, ${connected ? 'verbonden' : 'leeg'}`;
            if (pin.getAttribute('aria-label') !== pinLabel) pin.setAttribute('aria-label', pinLabel);
          } else {
            pin.classList.toggle('is-on', active);
            pin.classList.toggle('is-pending', state.pendingSource?.nodeId === node.id);
          }
        }

        if (isContact) {
          const incoming = Boolean(inputValue(node, 0, state.outputs, new Set()));
          const signalValue = inputNames.includes(node.signal) ? state.inputs[node.signal] : state.outputs[node.signal];
          const passes = node.type === 'NO' ? Boolean(signalValue) : !Boolean(signalValue);
          const flowing = incoming && passes;
          group.querySelectorAll('[data-lad-contact-bar]').forEach(part => part.classList.toggle('is-flowing', flowing));
          group.querySelector('[data-lad-contact-terminal="in"]')?.classList.toggle('is-flowing', incoming);
          group.querySelector('[data-lad-contact-terminal="out"]')?.classList.toggle('is-flowing', flowing);
          const contactState = group.querySelector('[data-lad-contact-state]');
          const stateText = passes ? 'GESLOTEN' : 'OPEN';
          if (contactState && contactState.textContent !== stateText) contactState.textContent = stateText;
        } else if (node.type === 'J') {
          let anyInput = false;
          for (let pinIndex = 0; pinIndex < specs.J.inputs; pinIndex += 1) {
            const flowing = Boolean(inputValue(node, pinIndex, state.outputs, new Set()));
            anyInput ||= flowing;
            svg.querySelector(`[data-lad-junction-input="${node.id}-${pinIndex}"]`)?.classList.toggle('is-flowing', flowing);
          }
          group.querySelector('[data-lad-junction-bus]')?.classList.toggle('is-flowing', anyInput);
          group.querySelector('[data-lad-junction-output]')?.classList.toggle('is-flowing', anyInput);
          group.querySelector('.lad-canvas-junction-dot')?.classList.toggle('is-flowing', active);
        } else if (functionTypes.has(node.type)) {
          for (let pinIndex = 0; pinIndex < specFor(node).inputs; pinIndex += 1) {
            const flowing = Boolean(inputValue(node, pinIndex, state.outputs, new Set()));
            svg.querySelector(`[data-lad-function-input="${node.id}-${pinIndex}"]`)?.classList.toggle('is-flowing', flowing);
          }
          group.querySelector('[data-lad-function-output]')?.classList.toggle('is-flowing', active);
          const readout = group.querySelector('[data-lad-function-readout]');
          if (readout) {
            let text = '';
            if (timerTypes.has(node.type)) {
              const timer = state.timerStates[node.id] || { etMs: 0 };
              text = `ET ${(timer.etMs / 1000).toFixed(1)} / ${Number(node.preset ?? 3).toFixed(1)} s`;
            } else if (counterTypes.has(node.type)) {
              const counter = state.counterStates[node.id] || { count: node.type === 'CTD' ? Number(node.preset ?? 3) : 0 };
              text = `CV ${counter.count} / ${node.preset ?? 3}`;
            } else if (latchTypes.has(node.type)) text = node.type === 'RS' ? 'R-PRIORITEIT' : 'S-PRIORITEIT';
            else text = active ? 'PULS' : 'WACHT';
            if (readout.textContent !== text) readout.textContent = text;
          }
        } else if (isCoil) {
          group.querySelector('[data-lad-coil-terminal="in"]')?.classList.toggle('is-flowing', active);
          group.querySelector('[data-lad-coil-terminal="out"]')?.classList.toggle('is-flowing', coilOn);
          group.querySelector('[data-lad-coil-neutral]')?.classList.toggle('is-flowing', coilOn);
          group.querySelector('.lad-canvas-coil-symbol')?.classList.toggle('is-on', coilOn);
        }
      }
      root.querySelectorAll('[data-lad-canvas-output]').forEach(indicator => {
        const name = indicator.dataset.ladCanvasOutput;
        const on = Boolean(state.outputs[name]);
        indicator.classList.toggle('is-on', on);
        const value = indicator.querySelector('strong');
        const text = String(Number(on));
        if (value && value.textContent !== text) value.textContent = text;
      });
    }

    function renderCanvas(rebuildSvg = true) {
      if (rebuildSvg) {
        const rails = `<defs><pattern id="ladCanvasGridPattern" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="#2a363f" stroke-width="0.8"/></pattern></defs>
          <rect class="lad-canvas-bg" x="0" y="0" width="${view.width}" height="${view.height}" rx="7"/>
          <rect class="lad-canvas-grid" x="1" y="1" width="${view.width - 2}" height="${view.height - 2}" rx="7"/>
          <text class="lad-canvas-rail-label" x="${view.leftRail}" y="35" text-anchor="middle">L+</text>
          <text class="lad-canvas-rail-label" x="${view.rightRail}" y="35" text-anchor="middle">N</text>
          <line class="lad-canvas-rail" x1="${view.leftRail}" y1="52" x2="${view.leftRail}" y2="${view.height - 24}"/>
          <line class="lad-canvas-rail" x1="${view.rightRail}" y1="52" x2="${view.rightRail}" y2="${view.height - 24}"/>
          ${view.taps.map(y => `<line class="lad-canvas-tap-wire" x1="${view.leftRail}" y1="${y}" x2="${view.leftRail + 12}" y2="${y}"/>`).join('')}`;
        const edges = state.edges.map(renderEdge).join('');
        const sourcePins = view.taps.map((y, pin) => `<circle class="lad-canvas-pin lad-canvas-source-pin${state.pendingSource?.nodeId === 'L+' && state.pendingSource.pin === pin ? ' is-pending' : ''}" cx="${view.leftRail}" cy="${y}" r="6" data-lad-canvas-pin="out" data-node-id="L+" data-pin-index="${pin}" tabindex="0" role="button" aria-label="Voedingspin L+, rung ${pin + 1}"/>`).join('');
        const nodes = state.nodes.map(renderNode).join('');
        svg.innerHTML = `${rails}${edges}${sourcePins}${nodes}`;
        svg.setAttribute('aria-label', state.nodes.length
          ? `LAD-raster met ${state.nodes.length} elementen en ${state.edges.length} verbindingen. De groene lijnen tonen de logische doorgang.`
          : 'Leeg LAD-raster met voedingsrail L+ en nulrail N.');

        root.querySelectorAll('[data-lad-canvas-input]').forEach(button => {
          const input = button.dataset.ladCanvasInput;
          const bit = Boolean(state.inputs[input]);
          button.classList.toggle('is-pressed', Boolean(state.pressed[input]));
          button.setAttribute('aria-pressed', String(Boolean(state.pressed[input])));
          button.setAttribute('aria-label', `${input}, fysiek ${state.physical[input]}, ${state.pressed[input] ? 'ingedrukt' : 'los'}, PLC-bit ${Number(bit)}.`);
          const readout = root.querySelector(`[data-lad-canvas-bit="${input}"]`);
          if (readout && readout.textContent !== String(Number(bit))) readout.textContent = String(Number(bit));
          const role = root.querySelector(`[data-lad-canvas-role="${input}"]`);
          const roleText = state.roles[input] || `Ingang ${input}`;
          if (role && role.textContent !== roleText) role.textContent = roleText;
          const physical = root.querySelector(`[data-lad-canvas-physical="${input}"]`);
          if (physical && physical.value !== state.physical[input]) physical.value = state.physical[input];
        });
        root.querySelector('[data-lad-canvas-delete-edge]').disabled = !state.selectedEdge;
        root.querySelector('[data-lad-canvas-delete-node]').disabled = !state.selectedNode;
        renderConfig();
        if (hint && hint.textContent !== state.hint) hint.textContent = state.hint;
      }

      updateRenderedSignals();
      const functionReadouts = state.nodes.filter(node => timerTypes.has(node.type) || counterTypes.has(node.type)).map(node => {
        if (timerTypes.has(node.type)) {
          const timer = state.timerStates[node.id] || { etMs: 0 };
          return `${node.signal} ${node.type} ET ${(timer.etMs / 1000).toFixed(1)}/${Number(node.preset ?? 3).toFixed(1)} s`;
        }
        const counter = state.counterStates[node.id] || { count: node.type === 'CTD' ? Number(node.preset ?? 3) : 0 };
        return `${node.signal} ${node.type} CV ${counter.count}/${node.preset ?? 3}`;
      });
      const statusText = state.notice || (state.nodes.length
        ? `${state.nodes.length} elementen · ${state.edges.length} draden · actieve uitgangen: ${outputNames.filter(name => state.outputs[name]).join(', ') || 'geen'}${functionReadouts.length ? ` · ${functionReadouts.join(' · ')}` : ''}.`
        : 'Nog geen LAD-elementen geplaatst. Laad een voorbeeld of teken een eigen programma.');
      if (status && status.textContent !== statusText) status.textContent = statusText;
    }

    function refresh() {
      scan();
      renderCanvas();
    }

    function resetModel() {
      state.nodes = [];
      state.edges = [];
      state.outputs = { M1: false, M2: false, M3: false, M4: false, M5: false, M6: false, Q1: false, Q2: false, T1: false, T2: false, T3: false, C1: false, C2: false, C3: false, P1: false, P2: false, P3: false };
      state.timerStates = Object.create(null);
      state.counterStates = Object.create(null);
      state.latchStates = Object.create(null);
      state.edgeStates = Object.create(null);
      state.pressed = { I1: false, I2: false, I3: false };
      state.physical = { I1: 'NO', I2: 'NO', I3: 'NO' };
      state.roles = { I1: 'Ingang I1', I2: 'Ingang I2', I3: 'Ingang I3' };
      state.selectedNode = null;
      state.selectedEdge = null;
      state.pendingSource = null;
      state.counters = { contact: 1, junction: 1, coil: 1, timer: 1, counter: 1, latch: 1, trigger: 1, edge: 1 };
      state.notice = '';
      state.hint = 'Leeg raster. Plaats onderdelen en verbind de uitgangspinnen met ingangspinnen.';
      updateInputBits();
    }

    function createNode(type, signal, x, y) {
      let id;
      if (type === 'J') id = `J${String(state.counters.junction++).padStart(2, '0')}`;
      else if (type === 'COIL') id = `K${String(state.counters.coil++).padStart(2, '0')}`;
      else if (timerTypes.has(type)) {
        const number = [1, 2, 3].find(index => !state.nodes.some(node => node.signal === `T${index}`)) || 1;
        state.counters.timer = Math.max(state.counters.timer, number + 1);
        signal = `T${number}`;
        id = `B${String(state.counters.contact++).padStart(3, '0')}`;
      } else if (counterTypes.has(type)) {
        const number = [1, 2, 3].find(index => !state.nodes.some(node => node.signal === `C${index}`)) || 1;
        state.counters.counter = Math.max(state.counters.counter, number + 1);
        signal = `C${number}`;
        id = `B${String(state.counters.contact++).padStart(3, '0')}`;
      } else if (latchTypes.has(type)) {
        const number = [2, 3, 4, 5, 6].find(index => !state.nodes.some(node => node.signal === `M${index}`)) || 2;
        state.counters.latch = Math.max(state.counters.latch, number);
        signal = `M${number}`;
        id = `B${String(state.counters.contact++).padStart(3, '0')}`;
      } else if (edgeTypes.has(type)) {
        const number = [1, 2, 3].find(index => !state.nodes.some(node => node.signal === `P${index}`)) || 1;
        state.counters.trigger = Math.max(state.counters.trigger, number + 1);
        signal = `P${number}`;
        id = `B${String(state.counters.contact++).padStart(3, '0')}`;
      } else id = `C${String(state.counters.contact++).padStart(2, '0')}`;
      const node = {
        id, type, signal, x, y,
        ...(timerTypes.has(type) || counterTypes.has(type) ? { preset: 3 } : {})
      };
      state.nodes.push(node);
      if (timerTypes.has(type)) state.timerStates[id] = { q: false, etMs: 0, startedAt: null, prevInput: false, active: false };
      if (counterTypes.has(type)) state.counterStates[id] = { count: type === 'CTD' ? Number(node.preset) : 0, prevClock: false, q: false };
      if (latchTypes.has(type)) state.latchStates[id] = false;
      if (edgeTypes.has(type)) state.edgeStates[id] = { previous: false, q: false };
      return node;
    }

    function createEdge(sourceId, sourcePin, targetId, targetPin) {
      const edge = { id: `W${String(state.counters.edge++).padStart(2, '0')}`, sourceId, sourcePin, targetId, targetPin };
      state.edges.push(edge);
      return edge;
    }

    function addPaletteNode(type, signal) {
      if (!specs[type]) return;
      if (state.nodes.length >= maxNodes) {
        state.notice = `Maximaal ${maxNodes} elementen per LAD-programma.`;
        renderCanvas();
        return;
      }
      const familyLimit = timerTypes.has(type) ? 3 : counterTypes.has(type) ? 3 : latchTypes.has(type) ? 5 : edgeTypes.has(type) ? 3 : 99;
      if (functionTypes.has(type) && state.nodes.filter(node => functionTypes.has(node.type) && (timerTypes.has(type) ? timerTypes.has(node.type) : counterTypes.has(type) ? counterTypes.has(node.type) : latchTypes.has(type) ? latchTypes.has(node.type) : edgeTypes.has(type) && edgeTypes.has(node.type))).length >= familyLimit) {
        state.notice = `Deze oefenruimte ondersteunt maximaal ${familyLimit} blokken van deze functiefamilie.`;
        renderCanvas();
        return;
      }
      if (type === 'COIL' && state.nodes.some(node => node.type === 'COIL' && node.signal === signal)) {
        state.notice = `Er staat al een spoel ${signal} in dit programma. Gebruik de bestaande spoel.`;
        renderCanvas();
        return;
      }
      let x;
      let y;
      if (type === 'COIL') {
        const coilCount = state.nodes.filter(node => node.type === 'COIL').length;
        x = 930;
        y = 82 + (coilCount % 4) * 112;
      } else if (type === 'J') {
        const junctionCount = state.nodes.filter(node => node.type === 'J').length;
        x = 620;
        y = 70 + (junctionCount % 4) * 112;
      } else if (functionTypes.has(type)) {
        const functionCount = state.nodes.filter(node => functionTypes.has(node.type)).length;
        x = 500 + (Math.floor(functionCount / 4) % 2) * 190;
        y = 64 + (functionCount % 4) * 112;
      } else {
        const contactCount = state.nodes.filter(node => node.type === 'NO' || node.type === 'NC').length;
        const column = contactCount % 5;
        const row = Math.floor(contactCount / 5);
        x = 175 + column * 145;
        y = 88 + row * 112;
      }
      const spec = specs[type];
      x = Math.min(x, view.rightRail - spec.width - 28);
      y = Math.min(y, view.height - spec.height - 30);
      const node = createNode(type, signal, x, y);
      state.selectedNode = node.id;
      state.selectedEdge = null;
      state.pendingSource = null;
      const description = type === 'NO' ? 'Maakcontact' : type === 'NC' ? 'Verbreekcontact' : type === 'J' ? 'Parallelpunt' : type === 'COIL' ? `Spoel ${signal}` : `${type} ${node.signal}`;
      state.notice = `${description} geplaatst. Sleep het element en verbind daarna de pinnetjes.`;
      state.hint = 'Verbinding maken: klik op een uitgangspin rechts of op een L+-voedingspin, daarna op een vrije ingangspin links.';
      refresh();
    }

    function connectPins(targetId, targetPin) {
      const source = state.pendingSource;
      if (!source) {
        state.notice = 'Klik eerst op een uitgangspin rechts of op een L+-voedingspin.';
        renderCanvas();
        return;
      }
      if (source.nodeId === targetId) {
        state.notice = 'Verbind een element met een ander element; een eigen ingang kan niet rechtstreeks op de eigen uitgang.';
        state.pendingSource = null;
        renderCanvas();
        return;
      }
      if (edgeForInput(targetId, targetPin)) {
        state.notice = 'Deze ingangspin is al verbonden. Verwijder eerst de bestaande draad.';
        state.pendingSource = null;
        renderCanvas();
        return;
      }
      if (state.edges.length >= maxEdges) {
        state.notice = `Maximaal ${maxEdges} draden per LAD-programma.`;
        state.pendingSource = null;
        renderCanvas();
        return;
      }
      createEdge(source.nodeId, source.pin, targetId, targetPin);
      state.selectedEdge = null;
      state.selectedNode = targetId;
      state.pendingSource = null;
      state.notice = 'Draad verbonden. De simulator rekent de LAD-logica meteen opnieuw door.';
      state.hint = 'Verbind verdere uitgangen met vrije ingangen. Klik een draad aan om die te selecteren en te verwijderen.';
      refresh();
    }

    function makeStartStopPreset() {
      resetModel();
      state.physical = { I1: 'NO', I2: 'NC', I3: 'NO' };
      state.roles = { I1: 'START · maakcontact', I2: 'STOP-vrijgave · verbreekcontact', I3: 'Niet gebruikt' };
      const stop = createNode('NO', 'I2', 160, 88);
      const start = createNode('NO', 'I1', 360, 66);
      const hold = createNode('NO', 'M1', 360, 150);
      const merge = createNode('J', '', 620, 78);
      const coilM1 = createNode('COIL', 'M1', 940, 90);
      const outputContact = createNode('NO', 'M1', 420, 213);
      const coilQ1 = createNode('COIL', 'Q1', 940, 213);
      createEdge('L+', 0, stop.id, 0);
      createEdge(stop.id, 0, start.id, 0);
      createEdge(stop.id, 0, hold.id, 0);
      createEdge(start.id, 0, merge.id, 0);
      createEdge(hold.id, 0, merge.id, 2);
      createEdge(merge.id, 0, coilM1.id, 0);
      createEdge('L+', 1, outputContact.id, 0);
      createEdge(outputContact.id, 0, coilQ1.id, 0);
      state.counters.edge = state.edges.length + 1;
      state.selectedNode = null;
      state.selectedEdge = null;
      state.notice = 'START-STOP geladen. I1 is START (NO), I2 is de NC-STOP-vrijgave. Druk START kort in; M1 houdt zichzelf vast en stuurt Q1 aan.';
      state.hint = 'Rung 1: [I2] EN ([I1] OF [M1]) → (M1). Rung 2: [M1] → (Q1).';
      refresh();
    }

    function makeWorksheetPreset(exercise) {
      const isExerciseOne = exercise === 1;
      resetModel();
      state.physical = { I1: 'NC', I2: 'NO', I3: 'NO' };
      state.roles = { I1: 'STOP · NC', I2: 'START · NO', I3: 'Niet gebruikt' };

      const stopTest = createNode(isExerciseOne ? 'NC' : 'NO', 'I1', 150, 88);
      const startTest = createNode('NO', 'I2', 355, 63);
      const holdTest = createNode('NO', 'Q1', 355, 117);
      const merge = createNode('J', '', 610, 79);
      const output = createNode('COIL', 'Q1', 930, 90);

      createEdge('L+', 0, stopTest.id, 0);
      createEdge(stopTest.id, 0, startTest.id, 0);
      createEdge(stopTest.id, 0, holdTest.id, 0);
      createEdge(startTest.id, 0, merge.id, 0);
      createEdge(holdTest.id, 0, merge.id, 2);
      createEdge(merge.id, 0, output.id, 0);
      state.counters.edge = state.edges.length + 1;
      state.selectedNode = null;
      state.selectedEdge = null;
      state.notice = `Werkblad START-STOP ${exercise} geladen. I1 is fysiek NC (STOP); I2 is fysiek NO (START). Druk I2 kort in en test daarna STOP via I1.`;
      state.hint = isExerciseOne
        ? 'Werkblad 1: [/I1] EN ([I2] OF [Q1]) → (Q1). Let op: [/I1] test PLC-bit I1 = 0.'
        : 'Werkblad 2: [I1] EN ([I2] OF [Q1]) → (Q1). [I1] test PLC-bit I1 = 1.';
      refresh();
    }

    function makeOmkeerPreset() {
      resetModel();
      state.physical = { I1: 'NC', I2: 'NO', I3: 'NO' };
      state.roles = { I1: 'Vrijgave · verbreekcontact', I2: 'Aanvraag Q1 · maakcontact', I3: 'Aanvraag Q2 · maakcontact' };
      const q1Enable = createNode('NO', 'I1', 142, 88);
      const q1Start = createNode('NO', 'I2', 342, 62);
      const q1OppositeRequest = createNode('NC', 'I3', 492, 62);
      const q1Hold = createNode('NO', 'Q1', 370, 150);
      const q1Merge = createNode('J', '', 632, 78);
      const q1Interlock = createNode('NC', 'Q2', 790, 90);
      const q1Coil = createNode('COIL', 'Q1', 938, 90);

      const q2Enable = createNode('NO', 'I1', 142, 338);
      const q2Start = createNode('NO', 'I3', 342, 312);
      const q2OppositeRequest = createNode('NC', 'I2', 492, 312);
      const q2Hold = createNode('NO', 'Q2', 370, 400);
      const q2Merge = createNode('J', '', 632, 328);
      const q2Interlock = createNode('NC', 'Q1', 790, 340);
      const q2Coil = createNode('COIL', 'Q2', 938, 340);

      createEdge('L+', 0, q1Enable.id, 0);
      createEdge(q1Enable.id, 0, q1Start.id, 0);
      createEdge(q1Enable.id, 0, q1Hold.id, 0);
      createEdge(q1Start.id, 0, q1OppositeRequest.id, 0);
      createEdge(q1OppositeRequest.id, 0, q1Merge.id, 0);
      createEdge(q1Hold.id, 0, q1Merge.id, 2);
      createEdge(q1Merge.id, 0, q1Interlock.id, 0);
      createEdge(q1Interlock.id, 0, q1Coil.id, 0);

      createEdge('L+', 2, q2Enable.id, 0);
      createEdge(q2Enable.id, 0, q2Start.id, 0);
      createEdge(q2Enable.id, 0, q2Hold.id, 0);
      createEdge(q2Start.id, 0, q2OppositeRequest.id, 0);
      createEdge(q2OppositeRequest.id, 0, q2Merge.id, 0);
      createEdge(q2Hold.id, 0, q2Merge.id, 2);
      createEdge(q2Merge.id, 0, q2Interlock.id, 0);
      createEdge(q2Interlock.id, 0, q2Coil.id, 0);
      state.counters.edge = state.edges.length + 1;
      state.selectedNode = null;
      state.selectedEdge = null;
      state.notice = 'Links-Rechts geladen. I1 is de NC-vrijgave; I2 en I3 zijn richtingaanvragen. De kruiscontacten blokkeren de tegengestelde uitgang.';
      state.hint = 'Rung Q1: [I1] EN (([I2] EN [/I3]) OF [Q1]) EN [/Q2]. Rung Q2: [I1] EN (([I3] EN [/I2]) OF [Q2]) EN [/Q1].';
      refresh();
    }

    function clearCanvas() {
      resetModel();
      state.notice = 'LAD-raster leeggemaakt. Kies onderdelen in het palet om een eigen schakeling te tekenen.';
      state.hint = 'L+ en N blijven staan. Plaats contacten, functieblokken en spoelen; verbind uitgangspin → ingangspin.';
      refresh();
    }

    function resetSimulation() {
      activePointers.clear();
      activeKeys.clear();
      state.pressed = { I1: false, I2: false, I3: false };
      state.outputs = { M1: false, M2: false, M3: false, M4: false, M5: false, M6: false, Q1: false, Q2: false, T1: false, T2: false, T3: false, C1: false, C2: false, C3: false, P1: false, P2: false, P3: false };
      state.timerStates = Object.create(null);
      state.counterStates = Object.create(null);
      state.latchStates = Object.create(null);
      state.edgeStates = Object.create(null);
      state.nodes.forEach(node => {
        if (timerTypes.has(node.type)) state.timerStates[node.id] = { q: false, etMs: 0, startedAt: null, prevInput: false, active: false };
        if (counterTypes.has(node.type)) state.counterStates[node.id] = { count: node.type === 'CTD' ? Number(node.preset ?? 3) : 0, prevClock: false, q: false };
        if (latchTypes.has(node.type)) state.latchStates[node.id] = false;
        if (edgeTypes.has(node.type)) state.edgeStates[node.id] = { previous: false, q: false };
      });
      state.notice = 'Simulatie teruggezet; het getekende LAD-programma is behouden.';
      refresh();
    }

    function removeNode(id) {
      const node = findNode(id);
      if (!node) return;
      state.nodes = state.nodes.filter(item => item.id !== id);
      state.edges = state.edges.filter(edge => edge.sourceId !== id && edge.targetId !== id);
      delete state.timerStates[id];
      delete state.counterStates[id];
      delete state.latchStates[id];
      delete state.edgeStates[id];
      if (functionTypes.has(node.type)) state.outputs[node.signal] = false;
      state.selectedNode = null;
      state.selectedEdge = null;
      state.pendingSource = null;
      state.notice = `${nodeLabel(node)} en de bijbehorende draden verwijderd.`;
      refresh();
    }

    function setFullscreen(open) {
      if (state.fullscreen === open) return;
      state.fullscreen = open;
      root.classList.toggle('is-fullscreen', open);
      if (open) {
        state.fullscreenBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = state.fullscreenBodyOverflow;
        state.fullscreenBodyOverflow = '';
      }
      if (fullscreenButton) {
        fullscreenButton.setAttribute('aria-pressed', String(open));
        fullscreenButton.textContent = open ? '× Sluit volledig scherm' : '⛶ Volledig scherm';
      }
    }

    function openFullscreen() {
      setFullscreen(true);
      try {
        const request = root.requestFullscreen?.();
        if (request && typeof request.then === 'function') {
          request.then(() => {
            if (!state.fullscreen && document.fullscreenElement === root && document.exitFullscreen) {
              const exit = document.exitFullscreen();
              if (exit && typeof exit.catch === 'function') exit.catch(() => {});
            }
          }).catch(() => {});
        }
      } catch (_) { /* De vaste CSS-weergave blijft als terugval beschikbaar. */ }
    }

    function closeFullscreen() {
      const nativeFullscreen = document.fullscreenElement === root;
      setFullscreen(false);
      if (nativeFullscreen && document.exitFullscreen) {
        try {
          const exit = document.exitFullscreen();
          if (exit && typeof exit.catch === 'function') exit.catch(() => {});
        } catch (_) { /* De CSS-weergave is al gesloten. */ }
      }
    }

    function svgPoint(event) {
      const rect = svg.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * view.width / rect.width,
        y: (event.clientY - rect.top) * view.height / rect.height
      };
    }

    function finishDrag(event) {
      if (!state.drag || (event?.pointerId !== undefined && event.pointerId !== state.drag.pointerId)) return;
      state.drag = null;
      svg.classList.remove('is-dragging');
      renderCanvas();
    }

    function releaseInput(input) {
      const held = [...activePointers.values(), ...activeKeys.values()].includes(input);
      if (held || !state.pressed[input]) return;
      state.pressed[input] = false;
      state.notice = '';
      refresh();
    }

    function releasePointer(event) {
      const input = activePointers.get(event.pointerId);
      if (input) {
        activePointers.delete(event.pointerId);
        releaseInput(input);
      }
      finishDrag(event);
    }

    const inputButtons = [...root.querySelectorAll('[data-lad-canvas-input]')];
    inputButtons.forEach(button => {
      const input = button.dataset.ladCanvasInput;
      button.addEventListener('pointerdown', event => {
        if (event.button !== undefined && event.button !== 0) return;
        event.preventDefault();
        activePointers.set(event.pointerId, input);
        try { button.setPointerCapture(event.pointerId); } catch (_) { /* Pointer capture is optioneel. */ }
        state.pressed[input] = true;
        state.notice = '';
        refresh();
      }, { signal: eventController.signal });
      button.addEventListener('pointerup', releasePointer, { signal: eventController.signal });
      button.addEventListener('pointercancel', releasePointer, { signal: eventController.signal });
      button.addEventListener('lostpointercapture', releasePointer, { signal: eventController.signal });
      button.addEventListener('contextmenu', event => event.preventDefault(), { signal: eventController.signal });
      button.addEventListener('keydown', event => {
        if (event.key !== ' ' && event.key !== 'Enter') return;
        event.preventDefault();
        lastKeyboardEventAt = Date.now();
        const key = `${input}:${event.code || event.key}`;
        if (event.repeat || activeKeys.has(key)) return;
        activeKeys.set(key, input);
        state.pressed[input] = true;
        refresh();
      }, { signal: eventController.signal });
      button.addEventListener('keyup', event => {
        if (event.key !== ' ' && event.key !== 'Enter') return;
        event.preventDefault();
        lastKeyboardEventAt = Date.now();
        activeKeys.delete(`${input}:${event.code || event.key}`);
        releaseInput(input);
      }, { signal: eventController.signal });
      button.addEventListener('blur', () => {
        lastKeyboardEventAt = Date.now();
        for (const [key, heldInput] of activeKeys) if (heldInput === input) activeKeys.delete(key);
        releaseInput(input);
      }, { signal: eventController.signal });
      button.addEventListener('click', event => {
        if (event.detail !== 0 || Date.now() - lastKeyboardEventAt < 250) return;
        if ([...activePointers.values(), ...activeKeys.values()].includes(input)) return;
        state.pressed[input] = true;
        refresh();
        window.setTimeout(() => releaseInput(input), 180);
      }, { signal: eventController.signal });
    });

    root.querySelectorAll('[data-lad-canvas-physical]').forEach(select => {
      select.addEventListener('change', () => {
        const name = select.dataset.ladCanvasPhysical;
        if (!inputNames.includes(name)) return;
        state.physical[name] = select.value === 'NC' ? 'NC' : 'NO';
        state.notice = `${name} is ingesteld als fysiek ${state.physical[name]}. De PLC-bitwaarde verandert met de testsignaalbutton.`;
        refresh();
      }, { signal: eventController.signal });
    });

    nodeTypeSelect.addEventListener('change', () => {
      const node = findNode(state.selectedNode);
      if (!node || !['NO', 'NC'].includes(node.type)) return;
      node.type = nodeTypeSelect.value === 'NC' ? 'NC' : 'NO';
      state.notice = `${nodeLabel(node)} ingesteld; de simulatie is bijgewerkt.`;
      refresh();
    }, { signal: eventController.signal });
    nodeSignalSelect.addEventListener('change', () => {
      const node = findNode(state.selectedNode);
      if (!node || !['NO', 'NC'].includes(node.type) || !signalNames.includes(nodeSignalSelect.value)) return;
      node.signal = nodeSignalSelect.value;
      state.notice = `Contactsignaal gewijzigd naar ${nodeLabel(node)}.`;
      refresh();
    }, { signal: eventController.signal });
    presetInput.addEventListener('change', () => {
      const node = findNode(state.selectedNode);
      if (!node || !(timerTypes.has(node.type) || counterTypes.has(node.type))) return;
      const isTimer = timerTypes.has(node.type);
      const min = isTimer ? 0.1 : 1;
      const max = isTimer ? 3600 : 999999;
      const value = Math.min(max, Math.max(min, Number(presetInput.value) || min));
      node.preset = isTimer ? Math.round(value * 10) / 10 : Math.floor(value);
      presetInput.value = String(node.preset);
      if (isTimer) state.timerStates[node.id] = { q: false, etMs: 0, startedAt: null, prevInput: false, active: false };
      else state.counterStates[node.id] = { count: node.type === 'CTD' ? node.preset : 0, prevClock: false, q: false };
      state.outputs[node.signal] = false;
      state.notice = `${node.signal} ingesteld op ${node.preset}${isTimer ? ' s' : ' pulsen'}.`;
      scan();
      renderCanvas(false);
    }, { signal: eventController.signal });

    svg.addEventListener('pointerdown', event => {
      const pin = event.target.closest('[data-lad-canvas-pin]');
      if (pin) return;
      const body = event.target.closest('[data-lad-canvas-node-body]');
      if (!body || event.button !== undefined && event.button !== 0) return;
      event.preventDefault();
      const node = findNode(body.dataset.nodeId);
      if (!node) return;
      state.selectedNode = node.id;
      state.selectedEdge = null;
      state.drag = { id: node.id, pointerId: event.pointerId, offset: svgPoint(event) };
      state.drag.offset.x -= node.x;
      state.drag.offset.y -= node.y;
      svg.classList.add('is-dragging');
      try { svg.setPointerCapture(event.pointerId); } catch (_) { /* Pointer capture is optioneel. */ }
      renderCanvas();
    }, { signal: eventController.signal });
    svg.addEventListener('pointermove', event => {
      if (!state.drag || state.drag.pointerId !== event.pointerId) return;
      const node = findNode(state.drag.id);
      if (!node) return;
      const point = svgPoint(event);
      const spec = specFor(node);
      node.x = Math.max(92, Math.min(view.rightRail - spec.width - 20, Math.round((point.x - state.drag.offset.x) / 10) * 10));
      node.y = Math.max(46, Math.min(view.height - spec.height - 18, Math.round((point.y - state.drag.offset.y) / 10) * 10));
      renderCanvas();
    }, { signal: eventController.signal });
    svg.addEventListener('pointerup', releasePointer, { signal: eventController.signal });
    svg.addEventListener('pointercancel', releasePointer, { signal: eventController.signal });
    svg.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const target = event.target.closest('[data-lad-canvas-pin], [data-lad-canvas-edge], [data-lad-canvas-node-delete], [data-lad-canvas-node-body]');
      if (!target) return;
      event.preventDefault();
      target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    }, { signal: eventController.signal });
    window.addEventListener('pointerup', releasePointer, { signal: eventController.signal });
    window.addEventListener('pointercancel', releasePointer, { signal: eventController.signal });
    window.addEventListener('blur', () => {
      activePointers.clear();
      activeKeys.clear();
      state.pressed = { I1: false, I2: false, I3: false };
      state.drag = null;
      svg.classList.remove('is-dragging');
      refresh();
    }, { signal: eventController.signal });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        activePointers.clear();
        activeKeys.clear();
        state.pressed = { I1: false, I2: false, I3: false };
        state.drag = null;
        svg.classList.remove('is-dragging');
        refresh();
      }
    }, { signal: eventController.signal });

    document.addEventListener('fullscreenchange', () => {
      if (state.fullscreen && document.fullscreenElement !== root) setFullscreen(false);
    }, { signal: eventController.signal });
    window.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !state.fullscreen) return;
      event.preventDefault();
      closeFullscreen();
    }, { signal: eventController.signal });

    root.addEventListener('click', event => {
      const pin = event.target.closest('[data-lad-canvas-pin]');
      if (pin) {
        const nodeId = pin.dataset.nodeId;
        const pinIndex = Number(pin.dataset.pinIndex) || 0;
        if (pin.dataset.ladCanvasPin === 'out') {
          state.pendingSource = { nodeId, pin: pinIndex };
          state.selectedNode = nodeId === 'L+' ? null : nodeId;
          state.selectedEdge = null;
          state.notice = nodeId === 'L+'
            ? 'L+ geselecteerd. Klik nu een vrije ingangspin links van een contact, parallelpunt of spoel.'
            : `${nodeLabel(findNode(nodeId))} als uitgang gekozen. Klik nu een vrije ingangspin.`;
          renderCanvas();
        } else {
          connectPins(nodeId, pinIndex);
        }
        return;
      }
      if (event.target.closest('[data-lad-canvas-fullscreen]')) {
        state.fullscreen ? closeFullscreen() : openFullscreen();
        return;
      }
      const nodeDelete = event.target.closest('[data-lad-canvas-node-delete]');
      if (nodeDelete) {
        removeNode(nodeDelete.dataset.ladCanvasNodeDelete);
        return;
      }
      const edge = event.target.closest('[data-lad-canvas-edge]');
      if (edge) {
        state.selectedEdge = edge.dataset.ladCanvasEdge;
        state.selectedNode = null;
        state.pendingSource = null;
        state.notice = 'Verbinding geselecteerd. Gebruik ‘Verwijder draad’ of klik opnieuw op een uitgangspin om verder te tekenen.';
        renderCanvas();
        return;
      }
      const body = event.target.closest('[data-lad-canvas-node-body]');
      if (body) {
        state.selectedNode = body.dataset.nodeId;
        state.selectedEdge = null;
        renderCanvas();
        return;
      }
      const preset = event.target.closest('[data-lad-canvas-preset]');
      if (preset) {
        if (preset.dataset.ladCanvasPreset === 'worksheet1') makeWorksheetPreset(1);
        else if (preset.dataset.ladCanvasPreset === 'worksheet2') makeWorksheetPreset(2);
        else if (preset.dataset.ladCanvasPreset === 'startstop') makeStartStopPreset();
        else if (preset.dataset.ladCanvasPreset === 'omkeer') makeOmkeerPreset();
        return;
      }
      if (event.target.closest('[data-lad-canvas-clear]')) { clearCanvas(); return; }
      if (event.target.closest('[data-lad-canvas-reset]')) {
        resetSimulation();
        return;
      }
      if (event.target.closest('[data-lad-canvas-delete-edge]')) {
        if (state.selectedEdge) {
          state.edges = state.edges.filter(item => item.id !== state.selectedEdge);
          state.selectedEdge = null;
          state.notice = 'De geselecteerde draad is verwijderd.';
          refresh();
        }
        return;
      }
      if (event.target.closest('[data-lad-canvas-delete-node]')) {
        if (state.selectedNode) removeNode(state.selectedNode);
        return;
      }
      const add = event.target.closest('[data-lad-canvas-add]');
      if (add) {
        addPaletteNode(add.dataset.ladCanvasAdd, newSignalSelect.value);
        return;
      }
      const coil = event.target.closest('[data-lad-canvas-add-coil]');
      if (coil) {
        addPaletteNode('COIL', coil.dataset.ladCanvasAddCoil);
      }
    }, { signal: eventController.signal });

    const simulationInterval = window.setInterval(() => {
      if (!state.nodes.some(node => timerTypes.has(node.type) || edgeTypes.has(node.type))) return;
      scan();
      renderCanvas(false);
    }, 100);
    if (root.dataset.defaultPreset === 'omkeer') makeOmkeerPreset();
    else makeStartStopPreset();
    return () => {
      window.clearInterval(simulationInterval);
      if (state.fullscreen) closeFullscreen();
      eventController.abort();
      activePointers.clear();
      activeKeys.clear();
      state.drag = null;
    };
  };
})();
