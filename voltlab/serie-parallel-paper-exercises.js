/* M02 · 60 papieroefeningen voor serie-, parallel- en gemengde schakelingen.
   De schetsen zijn zelf opgebouwde SVG-schema's; er staan geen antwoorden op de pagina. */
(() => {
  'use strict';

  const sub = ['₁','₂','₃'];
  const fmt = value => String(value).replace('.', ',');
  const xml = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));
  const svgText = value => xml(value)
    .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, digit => `<tspan font-size="90%" baseline-shift="sub">${'0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(digit)]}</tspan>`)
    .replace(/₍/g, '<tspan font-size="90%" baseline-shift="sub">(</tspan>')
    .replace(/₎/g, '<tspan font-size="90%" baseline-shift="sub">)</tspan>');
  const ohm = value => value == null ? '? Ω' : `${fmt(value)} Ω`;
  const resistorText = (value, index) => `R${sub[index] || `₍${index + 1}₎`} = ${ohm(value)}`;

  function readingBadges(readings, y = 174) {
    if (!readings || !readings.length) return '';
    const gap = 6;
    const width = (560 - gap * (readings.length - 1)) / readings.length;
    return readings.map((text, index) => {
      const x = 20 + index * (width + gap);
      return `<rect x="${x}" y="${y}" width="${width}" height="21" rx="4" fill="#f7f9f5" stroke="#dfe6dc"/><text x="${x + width / 2}" y="${y + 14}" text-anchor="middle" class="circuit-reading">${svgText(text)}</text>`;
    }).join('');
  }

  function resistor(x, y, width, index, value, height = 32, showResistance = true) {
    const name = `R${sub[index] || `₍${index + 1}₎`}`;
    const label = showResistance ? `${name} = ${ohm(value)}` : name;
    const labelY = y + 21;
    return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="2" fill="#fff" stroke="#26332a" stroke-width="2"/><text x="${x + width / 2}" y="${labelY}" text-anchor="middle" class="circuit-label">${svgText(label)}</text>`;
  }

  function branchLabelSvg(x, componentTop, value) {
    const lines = (Array.isArray(value) ? value : [value]).filter(Boolean);
    if (!lines.length) return '';
    const lineGap = 26;
    const firstY = componentTop - (lines.length > 1 ? 38 : 12);
    return lines.map((line, index) => `<text x="${x}" y="${firstY + index * lineGap}" text-anchor="middle" class="circuit-annotation">${svgText(line)}</text>`).join('');
  }

  function sourceSymbol(label, x = 70, cy = 100, showLabel = true) {
    const voltageLabel = showLabel ? `<text x="4" y="${cy + 4}" class="circuit-value">U = ${xml(label == null ? '?' : `${fmt(label)} V`)}</text>` : '';
    return `<circle cx="${x}" cy="${cy}" r="18" fill="#fff" stroke="#26332a" stroke-width="2"/><text x="${x}" y="${cy - 3}" text-anchor="middle" class="circuit-source-mark">+</text><text x="${x}" y="${cy + 11}" text-anchor="middle" class="circuit-source-mark">−</text>${voltageLabel}`;
  }

  function horizontalSourceSymbol(x, cy) {
    return `<circle cx="${x}" cy="${cy}" r="18" fill="#fff" stroke="#26332a" stroke-width="2"/><text x="${x - 6}" y="${cy + 4}" text-anchor="middle" class="circuit-source-mark">+</text><text x="${x + 6}" y="${cy + 4}" text-anchor="middle" class="circuit-source-mark">−</text>`;
  }

  function sketch(circuit, title) {
    const resistors = circuit.resistors || [];
    const branchLabels = circuit.branchLabels || [];
    const paths = [];
    let body = '';
    let labels = '';
    let badges = '';
    let height = 205;
    const wire = d => `<path d="${d}" fill="none" stroke="#26332a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

    if (circuit.kind === 'series') {
      const positions = resistors.length === 3 ? [132, 265, 398] : [185, 355];
      const width = resistors.length === 3 ? 70 : 90;
      const annotated = branchLabels.length > 0;
      const resistorY = annotated ? 84 : 39;
      const wireY = resistorY + 16;
      const sourceY = annotated ? 127 : 100;
      const bottomY = annotated ? 182 : 145;
      let x = 70;
      for (let i = 0; i < resistors.length; i++) {
        paths.push(wire(`M${x} ${wireY} H${positions[i]}`));
        body += resistor(positions[i], resistorY, width, i, resistors[i], 32, circuit.showResistance !== false);
        labels += branchLabelSvg(positions[i] + width / 2, resistorY, branchLabels[i]);
        x = positions[i] + width;
      }
      paths.push(wire(`M${x} ${wireY} H540 V${bottomY} H70`));
      paths.push(wire(`M70 ${wireY} V${sourceY - 18} M70 ${sourceY + 18} V${bottomY}`));
      body += sourceSymbol(circuit.source, 70, sourceY, circuit.showSourceValue !== false);
      badges = readingBadges(circuit.readings);
      height = annotated ? 220 : 205;
    } else if (circuit.kind === 'parallel') {
      // Branch rails begin at the first branch. The source sits in the bottom return wire,
      // with a clear gap below the lowest resistor so the two never touch.
      const leftRail = 145, rightRail = 475, sourceX = 310;
      const annotated = branchLabels.some(label => Array.isArray(label) ? label.length : Boolean(label));
      const rows = annotated ? (resistors.length === 3 ? [100, 190, 280] : [100, 190]) : (resistors.length === 3 ? [60, 100, 140] : [85, 135]);
      const lastRow = rows[rows.length - 1];
      const bottomY = lastRow + 60;
      paths.push(wire(`M${leftRail} ${rows[0]} V${bottomY} M${rightRail} ${rows[0]} V${bottomY}`));
      for (let i = 0; i < resistors.length; i++) {
        const y = rows[i];
        paths.push(wire(`M${leftRail} ${y} H245 M355 ${y} H${rightRail}`));
        body += resistor(245, y - 16, 110, i, resistors[i], 32, circuit.showResistance !== false);
        labels += branchLabelSvg(300, y - 16, branchLabels[i]);
      }
      paths.push(wire(`M${leftRail} ${bottomY} H${sourceX - 18} M${sourceX + 18} ${bottomY} H${rightRail}`));
      body += horizontalSourceSymbol(sourceX, bottomY);
      if (circuit.showSourceValue !== false) {
        labels += `<text x="${sourceX}" y="${bottomY - 26}" text-anchor="middle" class="circuit-source-voltage">U = ${xml(circuit.source == null ? '?' : `${fmt(circuit.source)} V`)}</text>`;
      }
      let contentBottom = bottomY + 18;
      if (circuit.footerLabel) {
        const footerY = bottomY + 24;
        labels += `<rect x="220" y="${footerY}" width="160" height="23" rx="4" fill="#f7f9f5" stroke="#dfe6dc"/><text x="300" y="${footerY + 15}" text-anchor="middle" class="circuit-annotation">${svgText(circuit.footerLabel)}</text>`;
        contentBottom = Math.max(contentBottom, footerY + 23);
      }
      if (circuit.readings && circuit.readings.length) {
        const readingsY = bottomY + (circuit.footerLabel ? 51 : 24);
        badges = readingBadges(circuit.readings, readingsY);
        contentBottom = Math.max(contentBottom, readingsY + 21);
      }
      height = Math.max(260, contentBottom + 18);
    } else if (circuit.kind === 'mixed') {
      // The source stays at left. R1 feeds the two horizontal parallel branches;
      // the parallel rails begin at their first branch, with no upward stubs.
      paths.push(wire('M70 82 H125 M213 82 H245 V132 M245 82 H320 M408 82 H455 V132 M245 132 H320 M408 132 H455 M455 132 V180 H70 M70 118 V180'));
      body += resistor(125, 66, 88, 0, resistors[0]);
      body += resistor(320, 66, 88, 1, resistors[1]);
      body += resistor(320, 116, 88, 2, resistors[2]);
      body += sourceSymbol(circuit.source, 70, 100, circuit.showSourceValue !== false);
      badges = readingBadges(circuit.readings, 232);
      height = 260;
    }

    const heading = circuit.kind === 'series' ? 'SERIESCHAKELING' : circuit.kind === 'parallel' ? 'PARALLELSCHAKELING' : 'GEMENGDE SCHAKELING';
    return `<svg class="tsm-assignment-circuit" viewBox="0 0 600 ${height}" role="img" aria-label="Schets van ${xml(title)} · ${heading.toLowerCase()}"><title>${xml(title)} · ${heading.toLowerCase()}</title><text x="300" y="20" text-anchor="middle" class="circuit-heading">${heading} · SCHEMATISCHE SCHETS</text>${paths.join('')}${body}${labels}${badges}</svg>`;
  }

  function blankSketch(title) {
    const grid = [];
    for (let x = 0; x <= 600; x += 25) grid.push(`<path d="M${x} 30 V220" fill="none" stroke="#e9eee6" stroke-width="1"/>`);
    for (let y = 30; y <= 220; y += 25) grid.push(`<path d="M0 ${y} H600" fill="none" stroke="#e9eee6" stroke-width="1"/>`);
    return `<svg class="tsm-assignment-circuit" viewBox="0 0 600 220" role="img" aria-label="Leeg schetsvlak voor ${xml(title)}"><title>Leeg schetsvlak · ${xml(title)}</title><rect x="0" y="0" width="600" height="220" fill="#fff"/><text x="300" y="20" text-anchor="middle" class="circuit-heading">TEKEN ZELF DE SCHAKELING UIT DE OPGAVE</text>${grid.join('')}</svg>`;
  }

  function exercise({title, summary, kind, source = null, resistors = [], readings = [], branchLabels = [], footerLabel = '', showResistance = true, showSourceValue = true, paperFillFields = false, writtenProblem = '', questionPrompt = '', drawFromText = false, sketchInstruction = '', given = [], asked = [], solutionPrompt}) {
    const automaticGiven = [];
    if (source != null) automaticGiven.push(`Bronspanning: U = ${fmt(source)} V`);
    resistors.forEach((value, index) => {
      if (value != null) automaticGiven.push(resistorText(value, index));
    });
    return {
      title,
      summary,
      svg: drawFromText ? blankSketch(title) : sketch({kind, source, resistors, readings, branchLabels, footerLabel, showResistance, showSourceValue}, title),
      given: automaticGiven.concat(given),
      asked,
      solutionPrompt,
      paperFillFields,
      writtenProblem,
      questionPrompt,
      drawFromText,
      sketchInstruction
    };
  }

  const seriesReadingData = [
    {u:12,r:[null,null],labels:[['U₁ = 4 V','I₁ = 2 A'],['U₂ = ?','I₂ = ?']],title:'Serieschakeling · spanning en stroom bepalen',summary:'U = 12 V · U₁ = 4 V · I₁ = 2 A',given:['Bronspanning U = 12 V','Spanning over R₁: U₁ = 4 V','Stroom door R₁: I₁ = 2 A'],asked:['Spanning U₂ over R₂','Stroom I₂ door R₂']},
    {u:18,r:[null,null],labels:[['U₁ = 7 V','I₁ = 1,5 A'],['U₂ = ?','I₂ = ?']],title:'Serieschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 18 V','Spanning over R₁: U₁ = 7 V','Stroom door R₁: I₁ = 1,5 A'],asked:['Spanning U₂ over R₂','Stroom I₂ door R₂']},
    {u:24,r:[null,null],labels:[['U₁ = ?','I₁ = ?'],['U₂ = 10 V','I₂ = 2 A']],title:'Serieschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 24 V','Spanning over R₂: U₂ = 10 V','Stroom door R₂: I₂ = 2 A'],asked:['Spanning U₁ over R₁','Stroom I₁ door R₁']},
    {u:20,r:[null,null],labels:[['U₁ = ?','I₁ = 0,75 A'],['U₂ = 8 V','I₂ = ?']],title:'Serieschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 20 V','Stroom door R₁: I₁ = 0,75 A','Spanning over R₂: U₂ = 8 V'],asked:['Spanning U₁ over R₁','Stroom I₂ door R₂']},
    {u:24,r:[null,null,null],labels:[['U₁ = 6 V','I₁ = 1,5 A'],['U₂ = 8 V','I₂ = ?'],['U₃ = ?','I₃ = ?']],title:'Serieschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 24 V','U₁ = 6 V, U₂ = 8 V en I₁ = 1,5 A'],asked:['Spanning U₃ over R₃','Stroom I₂ door R₂ en I₃ door R₃']},
    {u:30,r:[null,null,null],labels:[['U₁ = 8 V','I₁ = ?'],['U₂ = ?','I₂ = 2 A'],['U₃ = 10 V','I₃ = ?']],title:'Serieschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 30 V','U₁ = 8 V, U₃ = 10 V en I₂ = 2 A'],asked:['Spanning U₂ over R₂','Stroom I₁ door R₁ en I₃ door R₃']},
    {u:15,r:[null,null],labels:[['U₁ = ?','I₁ = 0,8 A'],['U₂ = 6 V','I₂ = ?']],title:'Serieschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 15 V','I₁ = 0,8 A en U₂ = 6 V'],asked:['Spanning U₁ over R₁','Stroom I₂ door R₂']},
    {u:18,r:[null,null,null],labels:[['U₁ = 4 V','I₁ = ?'],['U₂ = 6 V','I₂ = 0,5 A'],['U₃ = ?','I₃ = ?']],title:'Serieschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 18 V','U₁ = 4 V, U₂ = 6 V en I₂ = 0,5 A'],asked:['Spanning U₃ over R₃','Stroom I₁ door R₁ en I₃ door R₃']},
    {u:24,r:[null,null],labels:[['U₁ = ?','I₁ = 3 A'],['U₂ = 9 V','I₂ = ?']],title:'Serieschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 24 V','I₁ = 3 A en U₂ = 9 V'],asked:['Spanning U₁ over R₁','Stroom I₂ door R₂']},
    {u:21,r:[null,null,null],labels:[['U₁ = ?','I₁ = ?'],['U₂ = 7 V','I₂ = 2 A'],['U₃ = 5 V','I₃ = ?']],title:'Serieschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 21 V','U₂ = 7 V, U₃ = 5 V en I₂ = 2 A'],asked:['Spanning U₁ over R₁','Stroom I₁ door R₁ en I₃ door R₃']}
  ];
  const seriesRead = seriesReadingData.map(row => exercise({
    title:row.title,summary:row.summary,kind:'series',source:row.u,resistors:row.r,
    branchLabels:row.labels,showResistance:false,paperFillFields:true,given:row.given,asked:row.asked,
    solutionPrompt:'Vul Gegeven en Gevraagd zelf in op papier. Bepaal de ontbrekende spanningen en stromen met de regels voor serie en noteer je uitwerking en eenheden op schoolruitjespapier.'
  }));

  const parallelReadingData = [
    {u:12,r:[null,null],labels:[['U₁ = ?','I₁ = 2 A'],['U₂ = ?','I₂ = ?']],footer:'I = 5 A',title:'Parallelschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 12 V','Totale stroom I = 5 A','Stroom in tak 1: I₁ = 2 A'],asked:['Spanning U₁ over R₁ en U₂ over R₂','Stroom I₂ in tak 2']},
    {u:18,r:[null,null],labels:[['U₁ = ?','I₁ = ?'],['U₂ = ?','I₂ = 3 A']],footer:'I = 7 A',title:'Parallelschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 18 V','Totale stroom I = 7 A','Stroom in tak 2: I₂ = 3 A'],asked:['Spanning U₁ over R₁ en U₂ over R₂','Stroom I₁ in tak 1']},
    {u:24,r:[null,null],labels:[['U₁ = ?','I₁ = 3 A'],['U₂ = ?','I₂ = ?']],footer:'I = 8 A',title:'Parallelschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 24 V','Totale stroom I = 8 A','Stroom in tak 1: I₁ = 3 A'],asked:['Spanning U₁ over R₁ en U₂ over R₂','Stroom I₂ in tak 2']},
    {u:15,r:[null,null],labels:[['U₁ = ?','I₁ = ?'],['U₂ = ?','I₂ = 2 A']],footer:'I = 6 A',title:'Parallelschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 15 V','Totale stroom I = 6 A','Stroom in tak 2: I₂ = 2 A'],asked:['Spanning U₁ over R₁ en U₂ over R₂','Stroom I₁ in tak 1']},
    {u:30,r:[null,null,null],labels:[['U₁ = ?','I₁ = 4 A'],['U₂ = ?','I₂ = ?'],['U₃ = ?','I₃ = 2 A']],footer:'I = 10 A',title:'Parallelschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 30 V','Totale stroom I = 10 A','Stroom in tak 1: I₁ = 4 A','Stroom in tak 3: I₃ = 2 A'],asked:['Spanningen U₁, U₂ en U₃ over de drie takken','Stroom I₂ in tak 2']},
    {u:12,r:[null,null],labels:[['U₁ = ?','I₁ = 2 A'],['U₂ = ?','I₂ = 3 A']],footer:'I = ?',title:'Parallelschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 12 V','Stroom in tak 1: I₁ = 2 A','Stroom in tak 2: I₂ = 3 A'],asked:['Spanning U₁ over R₁ en U₂ over R₂','Totale stroom I']},
    {u:18,r:[null,null],labels:[['U₁ = ?','I₁ = 1 A'],['U₂ = ?','I₂ = 4 A']],footer:'I = ?',title:'Parallelschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 18 V','I₁ = 1 A en I₂ = 4 A'],asked:['Spanning U₁ over R₁ en U₂ over R₂','Totale stroom I']},
    {u:24,r:[null,null],labels:[['U₁ = ?','I₁ = 0,5 A'],['U₂ = ?','I₂ = 1,5 A']],footer:'I = ?',title:'Parallelschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 24 V','I₁ = 0,5 A en I₂ = 1,5 A'],asked:['Spanning U₁ over R₁ en U₂ over R₂','Totale stroom I']},
    {u:20,r:[null,null,null],labels:[['U₁ = ?','I₁ = 2 A'],['U₂ = ?','I₂ = 3 A'],['U₃ = ?','I₃ = 1 A']],footer:'I = ?',title:'Parallelschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 20 V','I₁ = 2 A, I₂ = 3 A en I₃ = 1 A'],asked:['Spanningen U₁, U₂ en U₃ over de drie takken','Totale stroom I']},
    {u:30,r:[null,null],labels:[['U₁ = ?','I₁ = 1 A'],['U₂ = ?','I₂ = 5 A']],footer:'I = ?',title:'Parallelschakeling · spanning en stroom bepalen',summary:'',given:['Bronspanning U = 30 V','I₁ = 1 A en I₂ = 5 A'],asked:['Spanning U₁ over R₁ en U₂ over R₂','Totale stroom I']}
  ];
  const parallelRead = parallelReadingData.map(row => exercise({
    title:row.title,summary:row.summary,kind:'parallel',source:row.u,resistors:row.r,
    branchLabels:row.labels,footerLabel:row.footer,showResistance:false,paperFillFields:true,given:row.given,asked:row.asked,
    solutionPrompt:'Vul Gegeven en Gevraagd zelf in op papier. Bepaal de ontbrekende spanningen en stromen met de regels voor parallel en noteer je uitwerking en eenheden op schoolruitjespapier.'
  }));

  const seriesCalculationData = [
    {source:12,r:[4,8],read:[],given:[],asked:['Bereken de seriestroom I.','Bereken de spanningen U₁ over R₁ en U₂ over R₂.'],summary:'U = 12 V · R₁ = 4 Ω · R₂ = 8 Ω'},
    {source:24,r:[3,6],read:[],given:[],asked:['Bereken de seriestroom I.','Bereken U₁ en U₂.'],summary:'U = 24 V · R₁ = 3 Ω · R₂ = 6 Ω'},
    {source:18,r:[8,12],read:[],given:[],asked:['Bereken de seriestroom I.','Bereken U₁ en U₂.'],summary:'U = 18 V · R₁ = 8 Ω · R₂ = 12 Ω'},
    {source:20,r:[8,12],read:[],given:[],asked:['Bereken de seriestroom I.','Bereken U₁ en U₂.'],summary:'U = 20 V · R₁ = 8 Ω · R₂ = 12 Ω'},
    {source:30,r:[20,40],read:[],given:[],asked:['Bereken de seriestroom I.','Bereken U₁ en U₂.'],summary:'U = 30 V · R₁ = 20 Ω · R₂ = 40 Ω'},
    {source:null,r:[3,5],read:['U₁ = 6 V'],given:['Spanning over R₁: U₁ = 6 V'],asked:['Bereken de stroom I met R₁ en U₁.','Bereken U₂ en de bronspanning U.'],summary:'U₁ = 6 V · R₁ = 3 Ω · R₂ = 5 Ω'},
    {source:null,r:[4,6],read:['U₂ = 12 V'],given:['Spanning over R₂: U₂ = 12 V'],asked:['Bereken de stroom I met R₂ en U₂.','Bereken U₁ en de bronspanning U.'],summary:'U₂ = 12 V · R₁ = 4 Ω · R₂ = 6 Ω'},
    {source:null,r:[null,4],read:['I = 1,5 A','U₁ = 9 V'],given:['Seriestroom I = 1,5 A','Spanning over R₁: U₁ = 9 V'],asked:['Bereken de onbekende weerstand R₁.','Bereken U₂ en de bronspanning U.','Bepaal I₂ door R₂ met de serieregel.'],summary:'I = 1,5 A · U₁ = 9 V · R₂ = 4 Ω'},
    {source:null,r:[3,null],read:['I = 2 A','U₂ = 10 V'],given:['Seriestroom I = 2 A','Spanning over R₂: U₂ = 10 V'],asked:['Bereken de onbekende weerstand R₂.','Bereken U₁ en de bronspanning U.','Bepaal I₁ door R₁ met de serieregel.'],summary:'I = 2 A · U₂ = 10 V · R₁ = 3 Ω'},
    {source:null,r:[null,12],read:['I = 0,5 A','U₁ = 4 V'],given:['Seriestroom I = 0,5 A','Spanning over R₁: U₁ = 4 V'],asked:['Bereken de onbekende weerstand R₁.','Bereken U₂ en de bronspanning U.','Bepaal I₂ door R₂ met de serieregel.'],summary:'I = 0,5 A · U₁ = 4 V · R₂ = 12 Ω'}
  ];
  const seriesCalculate = seriesCalculationData.map(row => exercise({
    title:'Serieschakeling · rekenen zonder Rᵥ',
    summary:row.summary,
    kind:'series',source:row.source,resistors:row.r,readings:row.read,
    given:row.given,asked:row.asked,
    solutionPrompt:'Gebruik de wet van Ohm en de regels voor serie. Schrijf formule, invulling, berekening, eenheid en eindantwoord. Bereken géén vervangingsweerstand.'
  }));

  const parallelCalculationData = [
    {u:12,r:[6,12,4],read:[],given:[],asked:['Bereken de takstromen I₁, I₂ en I₃.','Bepaal de totale stroom I.','Noteer de takspanningen U₁, U₂ en U₃.'],summary:'U = 12 V · R₁ = 6 Ω · R₂ = 12 Ω · R₃ = 4 Ω'},
    {u:24,r:[8,12],read:[],given:[],asked:['Bereken I₁ en I₂ en daarna de totale stroom I.','Bepaal U₁ en U₂ over de takken.'],summary:'U = 24 V · R₁ = 8 Ω · R₂ = 12 Ω'},
    {u:18,r:[9,6],read:[],given:[],asked:['Bereken I₁, I₂ en de totale stroom I.','Bepaal de spanning U₁ en U₂.'],summary:'U = 18 V · R₁ = 9 Ω · R₂ = 6 Ω'},
    {u:20,r:[10,5],read:[],given:[],asked:['Bereken de takstromen I₁ en I₂ en de totale stroom I.','Noteer de spanning U₁ en U₂ over beide takken.'],summary:'U = 20 V · R₁ = 10 Ω · R₂ = 5 Ω'},
    {u:12,r:[4,null,6],read:['I₂ = 1 A'],given:['Stroom in tak 2: I₂ = 1 A'],asked:['Bereken de onbekende weerstand R₂.','Bereken I₁, I₂ en I₃ en daarna de totale stroom I.','Noteer U₁, U₂ en U₃.'],summary:'U = 12 V · R₁ = 4 Ω · I₂ = 1 A · R₃ = 6 Ω'},
    {u:24,r:[12,null],read:['I₂ = 3 A'],given:['Stroom in tak 2: I₂ = 3 A'],asked:['Bereken de onbekende weerstand R₂.','Bereken I₁ en de totale stroom I.','Noteer U₁ en U₂.'],summary:'U = 24 V · R₁ = 12 Ω · I₂ = 3 A'},
    {u:18,r:[null,9],read:['I₁ = 3 A'],given:['Stroom in tak 1: I₁ = 3 A'],asked:['Bereken de onbekende weerstand R₁.','Bereken I₂ en de totale stroom I.','Noteer U₁ en U₂.'],summary:'U = 18 V · R₂ = 9 Ω · I₁ = 3 A'},
    {u:null,r:[6,12],read:['I₁ = 2 A'],given:['R₁ = 6 Ω, R₂ = 12 Ω en I₁ = 2 A'],asked:['Bereken U₁, U₂ en de bronspanning U.','Bereken I₂ en daarna de totale stroom I.'],summary:'R₁ = 6 Ω · R₂ = 12 Ω · I₁ = 2 A'},
    {u:null,r:[4,8],read:['I₂ = 1,5 A'],given:['R₁ = 4 Ω, R₂ = 8 Ω en I₂ = 1,5 A'],asked:['Bereken U₂ en bepaal de bronspanning U.','Bepaal U₁ en bereken I₁ en de totale stroom I.'],summary:'R₁ = 4 Ω · R₂ = 8 Ω · I₂ = 1,5 A'},
    {u:null,r:[10,20],read:['I₁ = 2 A'],given:['R₁ = 10 Ω, R₂ = 20 Ω en I₁ = 2 A'],asked:['Bereken U₁ en bepaal de bronspanning U.','Bepaal U₂, I₂ en de totale stroom I.'],summary:'R₁ = 10 Ω · R₂ = 20 Ω · I₁ = 2 A'}
  ];
  const parallelCalculate = parallelCalculationData.map(row => exercise({
    title:'Parallelschakeling · rekenen zonder Rᵥ',
    summary:row.summary,
    kind:'parallel',source:row.u,resistors:row.r,readings:row.read,
    given:row.given,asked:row.asked,
    solutionPrompt:'Gebruik de wet van Ohm per tak en de parallelregels. Schrijf formule, invulling, berekening, eenheid en eindantwoord. Bereken géén vervangingsweerstand.'
  }));

  const seriesCompleteData = [
    {u:12,r:[2,4],summary:'U = 12 V · R₁ = 2 Ω · R₂ = 4 Ω'},
    {u:24,r:[6,6],summary:'U = 24 V · R₁ = 6 Ω · R₂ = 6 Ω'},
    {u:20,r:[5,5],summary:'U = 20 V · R₁ = 5 Ω · R₂ = 5 Ω'},
    {u:18,r:[3,6],summary:'U = 18 V · R₁ = 3 Ω · R₂ = 6 Ω'},
    {u:30,r:[4,6,5],summary:'U = 30 V · R₁ = 4 Ω · R₂ = 6 Ω · R₃ = 5 Ω'},
    {u:24,r:[3,5,4],summary:'U = 24 V · R₁ = 3 Ω · R₂ = 5 Ω · R₃ = 4 Ω'},
    {u:21,r:[2,5],summary:'U = 21 V · R₁ = 2 Ω · R₂ = 5 Ω'},
    {u:36,r:[6,3,3],summary:'U = 36 V · R₁ = 6 Ω · R₂ = 3 Ω · R₃ = 3 Ω'}
  ];
  const seriesComplete = seriesCompleteData.map(row => exercise({
    title:'Serieschakeling · volledig berekenen',summary:row.summary,
    kind:'series',source:row.u,resistors:row.r,
    asked:['Bereken de vervangingsweerstand Rᵥ.','Bereken de totale stroom I.','Bepaal de deelspanningen U₁, U₂ (en U₃ waar aanwezig) en de stromen I₁, I₂ (en I₃ waar aanwezig).','Controleer dat de deelspanningen samen gelijk zijn aan de bronspanning.'],
    solutionPrompt:'Werk volledig uit: vervangingsweerstand, totale stroom, deelstromen en deelspanningen. Noteer bij elke stap de formule, invulling, tussenstap en eenheid.'
  }));

  const parallelCompleteData = [
    {u:12,r:[6,12,4],summary:'U = 12 V · R₁ = 6 Ω · R₂ = 12 Ω · R₃ = 4 Ω'},
    {u:24,r:[12,24],summary:'U = 24 V · R₁ = 12 Ω · R₂ = 24 Ω'},
    {u:12,r:[4,12],summary:'U = 12 V · R₁ = 4 Ω · R₂ = 12 Ω'},
    {u:12,r:[6,3],summary:'U = 12 V · R₁ = 6 Ω · R₂ = 3 Ω'},
    {u:24,r:[12,6],summary:'U = 24 V · R₁ = 12 Ω · R₂ = 6 Ω'},
    {u:16,r:[8,8,16],summary:'U = 16 V · R₁ = 8 Ω · R₂ = 8 Ω · R₃ = 16 Ω'},
    {u:20,r:[10,10],summary:'U = 20 V · R₁ = 10 Ω · R₂ = 10 Ω'},
    {u:18,r:[6,6],summary:'U = 18 V · R₁ = 6 Ω · R₂ = 6 Ω'}
  ];
  const parallelComplete = parallelCompleteData.map(row => exercise({
    title:'Parallelschakeling · volledig berekenen',summary:row.summary,
    kind:'parallel',source:row.u,resistors:row.r,
    asked:row.r.length === 3
      ? ['Bereken de vervangingsweerstand Rᵥ.','Bereken de takstromen I₁, I₂ en I₃ en daarna de totale stroom I.','Bepaal de spanningen U₁, U₂ en U₃ over de takken.','Controleer de parallelregels en noteer alle eenheden.']
      : ['Bereken de vervangingsweerstand Rᵥ.','Bereken de stroom I₁ en I₂ in elke tak en daarna de totale stroom I.','Bepaal de spanning U₁ en U₂ over de takken.','Controleer de parallelregels en noteer alle eenheden.'],
    solutionPrompt:'Werk volledig uit: vervangingsweerstand, takstromen, totale stroom en takspanningen. Noteer per stap de formule, invulling, tussenstap en eenheid.'
  }));

  const mixedCompleteData = [
    {u:12,r:[2,6,3],summary:'U = 12 V · R₁ = 2 Ω · R₂ = 6 Ω · R₃ = 3 Ω'},
    {u:24,r:[4,12,6],summary:'U = 24 V · R₁ = 4 Ω · R₂ = 12 Ω · R₃ = 6 Ω'},
    {u:18,r:[3,6,6],summary:'U = 18 V · R₁ = 3 Ω · R₂ = 6 Ω · R₃ = 6 Ω'},
    {u:30,r:[5,10,10],summary:'U = 30 V · R₁ = 5 Ω · R₂ = 10 Ω · R₃ = 10 Ω'}
  ];
  const mixedComplete = mixedCompleteData.map(row => exercise({
    title:'Gemengde schakeling · volledig berekenen',summary:row.summary,
    kind:'mixed',source:row.u,resistors:row.r,
    asked:['Bepaal eerst de vervangingsweerstand van de parallelgroep R₂ en R₃.','Bereken daarna de totale vervangingsweerstand Rᵥ en de bronstroom I.','Bepaal de spanning U₁ over R₁ en U₂ = U₃ over de parallelgroep.','Bereken de stromen I₁, I₂ en I₃ en controleer dat I₂ + I₃ gelijk is aan de totale stroom.'],
    solutionPrompt:'Werk van binnen naar buiten. Bereken eerst R₂∥R₃, daarna Rᵥ en I; werk vervolgens alle spanningen en stromen terug uit. Noteer elke formule, tussenstap en eenheid.'
  }));

  const writtenProblemData = [
    {kind:'series',problem:'Een bron van 12 V is in serie verbonden met twee weerstanden R₁ en R₂. Over R₁ staat 5 V en door R₁ loopt 1,2 A. Bepaal de spanning over R₂ en de stroom door R₂.',given:['Bronspanning U = 12 V','U₁ = 5 V','I₁ = 1,2 A'],asked:['U₂ over R₂','I₂ door R₂']},
    {kind:'series',problem:'Een bron van 18 V voedt drie weerstanden R₁, R₂ en R₃ in serie. Over R₁ staat 6 V, over R₃ staat 4 V en door R₂ loopt 0,75 A. Bepaal U₂, I₁ en I₃.',given:['U = 18 V','U₁ = 6 V','U₃ = 4 V','I₂ = 0,75 A'],asked:['U₂ over R₂','I₁ door R₁','I₃ door R₃']},
    {kind:'series',problem:'Twee weerstanden R₁ en R₂ staan in serie op een bron van 24 V. Over R₂ staat 9 V en door R₂ loopt 1,5 A. Bepaal de spanning over R₁ en de stroom door R₁.',given:['U = 24 V','U₂ = 9 V','I₂ = 1,5 A'],asked:['U₁ over R₁','I₁ door R₁']},
    {kind:'series',problem:'Een bron van 20 V is aangesloten op R₁ en R₂ in serie. Over R₁ staat 8 V. Door R₂ loopt 0,5 A. Bepaal de spanning over R₂ en de stroom door R₁.',given:['U = 20 V','U₁ = 8 V','I₂ = 0,5 A'],asked:['U₂ over R₂','I₁ door R₁']},
    {kind:'series',problem:'Drie weerstanden R₁, R₂ en R₃ zijn in serie aangesloten op een bron van 30 V. Over R₁ staat 8 V en over R₂ staat 12 V. Door R₁ loopt 2 A. Bepaal U₃, I₂ en I₃.',given:['U = 30 V','U₁ = 8 V','U₂ = 12 V','I₁ = 2 A'],asked:['U₃ over R₃','I₂ door R₂','I₃ door R₃']},
    {kind:'parallel',problem:'R₁ en R₂ zijn parallel aangesloten op een bron van 12 V. De totale stroom is 4 A en door tak 1 loopt 1 A. Bepaal de spanningen U₁ en U₂ en de stroom I₂ in tak 2.',given:['U = 12 V','I = 4 A','I₁ = 1 A'],asked:['U₁ en U₂','I₂']},
    {kind:'parallel',problem:'Twee weerstanden R₁ en R₂ zijn parallel aangesloten op een bron van 18 V. De totale stroom is 6 A en door tak 2 loopt 2 A. Bepaal U₁, U₂ en I₁.',given:['U = 18 V','I = 6 A','I₂ = 2 A'],asked:['U₁ en U₂','I₁']},
    {kind:'parallel',problem:'Een bron van 24 V voedt twee parallelle takken. Door R₁ loopt 2,5 A en door R₂ loopt 1,5 A. Bepaal de spanning U₁ en U₂ en de totale stroom I.',given:['U = 24 V','I₁ = 2,5 A','I₂ = 1,5 A'],asked:['U₁ en U₂','Totale stroom I']},
    {kind:'parallel',problem:'R₁ en R₂ zijn parallel geschakeld op een bron van 15 V. De totale stroom bedraagt 5 A. In tak 1 loopt 3 A. Bepaal U₁, U₂ en I₂.',given:['U = 15 V','I = 5 A','I₁ = 3 A'],asked:['U₁ en U₂','I₂']},
    {kind:'parallel',problem:'Twee parallelle weerstanden R₁ en R₂ zijn aangesloten op een bron van 30 V. Door R₁ loopt 0,8 A en door R₂ loopt 2,2 A. Bepaal U₁, U₂ en de totale stroom I.',given:['U = 30 V','I₁ = 0,8 A','I₂ = 2,2 A'],asked:['U₁ en U₂','Totale stroom I']}
  ];
  const writtenExercises = writtenProblemData.map(row => exercise({
    title:`${row.kind === 'series' ? 'Serieschakeling' : 'Parallelschakeling'} · geschreven opgave`,
    summary:'',kind:row.kind,drawFromText:true,writtenProblem:row.problem,
    sketchInstruction:'Teken de beschreven schakeling zelf op ruitjespapier van de school, met lat en pen.',
    paperFillFields:true,given:row.given,asked:row.asked,
    solutionPrompt:'Haal de gegevens en gevraagde grootheden zelf uit de opgave. Teken eerst de schakeling op schoolruitjespapier, vul daar Gegeven en Gevraagd in en werk de spanning en stroom met de regels voor serie of parallel uit.'
  }));

  const writtenProblemData2 = [
    {kind:'series',problem:'Een bron van 12 V is aangesloten op R₁ = 4 Ω en R₂ = 8 Ω in serie. Bereken de stroom I en de spanningen U₁ en U₂.',given:['U = 12 V','R₁ = 4 Ω','R₂ = 8 Ω'],asked:['I','U₁ en U₂']},
    {kind:'series',problem:'R₁ = 6 Ω en R₂ = 12 Ω staan in serie op een bron van 24 V. Bereken I, U₁ en U₂.',given:['U = 24 V','R₁ = 6 Ω','R₂ = 12 Ω'],asked:['I','U₁ en U₂']},
    {kind:'series',problem:'Twee weerstanden van 3 Ω en 6 Ω zijn in serie aangesloten op 18 V. Bereken de seriestroom en de spanning over elke weerstand.',given:['U = 18 V','R₁ = 3 Ω','R₂ = 6 Ω'],asked:['I','U₁ en U₂']},
    {kind:'series',problem:'In een serieschakeling is U₁ = 8 V over R₁ = 4 Ω. R₂ = 6 Ω. Bereken I, U₂ en de bronspanning U.',given:['U₁ = 8 V','R₁ = 4 Ω','R₂ = 6 Ω'],asked:['I','U₂ en bronspanning U']},
    {kind:'series',problem:'Een bron levert 18 V. In serie staat R₁ = 3 Ω en een onbekende R₂. Over R₁ staat 6 V. Bereken I, U₂ en R₂.',given:['U = 18 V','R₁ = 3 Ω','U₁ = 6 V'],asked:['I','U₂','R₂']},
    {kind:'parallel',problem:'R₁ = 6 Ω en R₂ = 12 Ω zijn parallel aangesloten op 12 V. Bereken U₁, U₂, I₁, I₂ en de totale stroom I.',given:['U = 12 V','R₁ = 6 Ω','R₂ = 12 Ω'],asked:['U₁ en U₂','I₁, I₂ en I']},
    {kind:'parallel',problem:'Twee parallelle takken met R₁ = 8 Ω en R₂ = 12 Ω zijn aangesloten op een bron van 24 V. Bereken de takspanningen en alle tak- en totaalstromen.',given:['U = 24 V','R₁ = 8 Ω','R₂ = 12 Ω'],asked:['U₁ en U₂','I₁, I₂ en I']},
    {kind:'parallel',problem:'Een parallelschakeling heeft U = 18 V, R₁ = 9 Ω en R₂ = 6 Ω. Bereken U₁, U₂, I₁, I₂ en de totale stroom I.',given:['U = 18 V','R₁ = 9 Ω','R₂ = 6 Ω'],asked:['U₁ en U₂','I₁, I₂ en I']},
    {kind:'parallel',problem:'R₁ = 5 Ω en een onbekende R₂ staan parallel op 15 V. De totale stroom is 5 A en I₁ = 3 A. Bereken U₁, U₂, I₂ en R₂.',given:['U = 15 V','I = 5 A','I₁ = 3 A','R₁ = 5 Ω'],asked:['U₁ en U₂','I₂','R₂']},
    {kind:'parallel',problem:'Twee weerstanden staan parallel op 20 V. R₂ = 10 Ω en de totale stroom is 5 A; door tak 2 loopt 2 A. Bereken U₁, U₂, I₁ en R₁.',given:['U = 20 V','I = 5 A','I₂ = 2 A','R₂ = 10 Ω'],asked:['U₁ en U₂','I₁','R₁']}
  ];
  const writtenExercises2 = writtenProblemData2.map(row => exercise({
    title:`${row.kind === 'series' ? 'Serieschakeling' : 'Parallelschakeling'} · geschreven opgave`,
    summary:'',kind:row.kind,drawFromText:true,writtenProblem:row.problem,
    sketchInstruction:'Teken de beschreven schakeling zelf op ruitjespapier van de school, met lat en pen.',
    paperFillFields:true,given:row.given,asked:row.asked,
    solutionPrompt:'Haal de gegevens en gevraagde grootheden uit de opgave. Teken de schakeling zelf, vul Gegeven en Gevraagd op papier in en werk U, I en waar gevraagd R uit. Bereken geen vervangingsweerstand.'
  }));

  const writtenProblemData3 = [
    {kind:'series',problem:'R₁ = 2 Ω en R₂ = 4 Ω zijn in serie aangesloten op een bron van 12 V. Bereken Rᵥ, I, U₁, U₂ en de stromen door beide weerstanden.',given:['U = 12 V','R₁ = 2 Ω','R₂ = 4 Ω'],asked:['Rᵥ','I','U₁ en U₂','I₁ en I₂']},
    {kind:'series',problem:'Een serieschakeling bestaat uit R₁ = 6 Ω en R₂ = 6 Ω op een bron van 24 V. Bepaal Rᵥ, I, de deelspanningen en de stromen door R₁ en R₂.',given:['U = 24 V','R₁ = 6 Ω','R₂ = 6 Ω'],asked:['Rᵥ','I','U₁ en U₂','I₁ en I₂']},
    {kind:'series',problem:'Drie weerstanden R₁ = 4 Ω, R₂ = 6 Ω en R₃ = 5 Ω staan in serie op 30 V. Bereken Rᵥ, de totale stroom, alle deelspanningen en de stroom door elke weerstand.',given:['U = 30 V','R₁ = 4 Ω','R₂ = 6 Ω','R₃ = 5 Ω'],asked:['Rᵥ','I','U₁, U₂ en U₃','I₁, I₂ en I₃']},
    {kind:'parallel',problem:'R₁ = 6 Ω en R₂ = 12 Ω zijn parallel aangesloten op 12 V. Bereken Rᵥ, U₁, U₂, I₁, I₂ en de totale stroom I.',given:['U = 12 V','R₁ = 6 Ω','R₂ = 12 Ω'],asked:['Rᵥ','U₁ en U₂','I₁, I₂ en I']},
    {kind:'parallel',problem:'Een parallelschakeling heeft R₁ = 12 Ω en R₂ = 24 Ω op een bron van 24 V. Bepaal Rᵥ, de spanning over elke tak, alle takstromen en de totale stroom.',given:['U = 24 V','R₁ = 12 Ω','R₂ = 24 Ω'],asked:['Rᵥ','U₁ en U₂','I₁, I₂ en I']},
    {kind:'parallel',problem:'Twee weerstanden van 9 Ω en 6 Ω zijn parallel geschakeld op 18 V. Bereken de vervangingsweerstand, U₁, U₂, I₁, I₂ en I.',given:['U = 18 V','R₁ = 9 Ω','R₂ = 6 Ω'],asked:['Rᵥ','U₁ en U₂','I₁, I₂ en I']},
    {kind:'mixed',problem:'R₁ = 2 Ω staat in serie met een parallelgroep van R₂ = 6 Ω en R₃ = 3 Ω. De bronspanning is 12 V. Teken de schakeling en bereken Rᵥ, I, de spanningen en de takstromen.',given:['U = 12 V','R₁ = 2 Ω','R₂ = 6 Ω','R₃ = 3 Ω'],asked:['Rᵥ','I','U₁ en de spanning over de parallelgroep','I₁, I₂ en I₃']},
    {kind:'mixed',problem:'Een bron van 24 V voedt R₁ = 4 Ω in serie met de parallelle weerstanden R₂ = 12 Ω en R₃ = 6 Ω. Bereken Rᵥ, I, alle deelspanningen en de stroom door elke tak.',given:['U = 24 V','R₁ = 4 Ω','R₂ = 12 Ω','R₃ = 6 Ω'],asked:['Rᵥ','I','U₁ en de spanning over de parallelgroep','I₁, I₂ en I₃']},
    {kind:'mixed',problem:'R₁ = 3 Ω staat in serie met de parallelgroep R₂ = 6 Ω en R₃ = 6 Ω op een bron van 18 V. Bepaal de vervangingsweerstand, bronstroom, deelspanningen en takstromen.',given:['U = 18 V','R₁ = 3 Ω','R₂ = 6 Ω','R₃ = 6 Ω'],asked:['Rᵥ','I','U₁ en de spanning over de parallelgroep','I₁, I₂ en I₃']},
    {kind:'mixed',problem:'Een gemengde schakeling heeft R₁ = 5 Ω in serie met R₂ = 10 Ω en R₃ = 10 Ω parallel. De bronspanning is 30 V. Teken het schema en bereken Rᵥ, I, alle spanningen en alle stromen.',given:['U = 30 V','R₁ = 5 Ω','R₂ = 10 Ω','R₃ = 10 Ω'],asked:['Rᵥ','I','U₁ en de spanning over de parallelgroep','I₁, I₂ en I₃']}
  ];
  const writtenExercises3 = writtenProblemData3.map(row => exercise({
    title:`${row.kind === 'series' ? 'Serieschakeling' : row.kind === 'parallel' ? 'Parallelschakeling' : 'Gemengde schakeling'} · geschreven opgave`,
    summary:'',kind:row.kind,drawFromText:true,writtenProblem:row.problem,
    sketchInstruction:'Teken de beschreven schakeling zelf op ruitjespapier van de school, met lat en pen.',
    paperFillFields:true,given:row.given,asked:row.asked,
    solutionPrompt:'Haal de gegevens en gevraagde grootheden uit de opgave. Teken de schakeling zelf, vul Gegeven en Gevraagd op papier in en werk de vervangingsweerstand, spanning en stroom stap voor stap uit.'
  }));

  const withFirstExample = exercises => exercises.map((item,index) => ({
    ...item,
    summary:index === 0 ? item.summary : '',
    paperFillFields:index !== 0,
    questionPrompt:index === 0 ? '' : (item.asked || []).join(' ')
  }));
  const task2Exercises = [...withFirstExample([...seriesCalculate, ...parallelCalculate]), ...writtenExercises2];
  const task3Exercises = [...withFirstExample([...seriesComplete, ...parallelComplete, ...mixedComplete]), ...writtenExercises3];


  const paperTask = (title, prompt, solutionPrompt, exercises) => ({
    type:title,
    title,
    prompt,
    result:`Lever alle ${exercises.length} oefeningen volledig uitgewerkt in op ruitjespapier van de school. Teken elke schets zelf over en noteer Gegeven, Gevraagd en Oplossing. Er is geen online antwoordveld.`,
    paperOnly:true,
    exerciseInstruction:solutionPrompt,
    exercises
  });

  window.TSM_M02_PAPER_TASKS = [
    paperTask(
      'Opdracht 1: Serie / parallel - spanning en stroom bepalen',
      'Maak deze 30 oefeningen op ruitjespapier van de school. Teken elke schets zelf met lat en pen en vul Gegeven, Gevraagd en Oplossing op papier in. Bij oefening 1 staan de gegevens als voorbeeld bovenaan; bij oefening 2 t/m 20 haal je ze uit de schets. Oefening 21 t/m 30 zijn geschreven opgaven: haal alle gegevens uit de tekst en teken de schakeling zelf. Bepaal bij elke oefening zowel spanning(en) U als stroom(en) I. Gebruik alleen de basisregels voor serie en parallel, nog geen wet van Ohm. Vul geen antwoorden online in.',
      'Pas alleen de basisregels voor serie en parallel toe. Werk de ontbrekende spanning of stroom op ruitjespapier uit en noteer je eenheden; er is geen online antwoordveld.',
      [...seriesRead, ...parallelRead, ...writtenExercises]
    ),
    paperTask(
      'Opdracht 2: Wet van Ohm',
      'Maak deze 30 oefeningen op ruitjespapier van de school. Oefening 1 toont een volledig voorbeeld. Bij oefening 2 t/m 20 haal je de gegevens uit de schets en de vraag uit de opdrachttekst; vul Gegeven en Gevraagd zelf op papier in. Oefening 21 t/m 30 zijn geschreven opgaven: haal alle gegevens uit de tekst en teken de schakeling zelf. Bereken U, I en waar gevraagd R met de wet van Ohm en de regels voor serie en parallel. Bereken geen vervangingsweerstand en vul geen antwoorden online in.',
      'Vul Gegeven en Gevraagd op papier in. Toon de formule, invulling, tussenstap, uitkomst en eenheid; bereken geen vervangingsweerstand.',
      task2Exercises
    ),
    paperTask(
      'Opdracht 3 · Wet van Ohm en de vervangingsweerstand',
      'Maak deze 30 oefeningen op ruitjespapier van de school. Oefening 1 toont een volledig voorbeeld. Bij oefening 2 t/m 20 haal je de gegevens uit de schets en de vraag uit de opdrachttekst; vul Gegeven en Gevraagd zelf op papier in. Oefening 21 t/m 30 zijn geschreven opgaven: haal alle gegevens uit de tekst en teken de schakeling zelf. Bereken alles wat gevraagd wordt, inclusief de vervangingsweerstand. Oefening 27 t/m 30 zijn gemengde schakelingen. Vul geen antwoorden online in.',
      'Vul Gegeven en Gevraagd op papier in. Toon elke formule, invulling, tussenstap, uitkomst en eenheid; controleer de serie- en parallelregels.',
      task3Exercises
    )
  ];
})();
