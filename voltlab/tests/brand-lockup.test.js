'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const accent = '#A5C83B';
const expectedWordmark = `>T<tspan fill="${accent}">S</tspan>martLabs<tspan fill="${accent}">.</tspan></text>`;

test('horizontale, dashboard- en gestapelde TSmartLabs-lockups accentueren de eerste hoofdletter S', () => {
  for (const file of [
    'assets/tsmartlabs-lockup-horizontal.svg',
    'assets/tsmartlabs-lockup-horizontal-dashboard.svg',
    'assets/tsmartlabs-lockup-stacked.svg'
  ]) {
    const svg = fs.readFileSync(path.join(root, file), 'utf8');
    assert.ok(svg.includes(expectedWordmark), `${file} kleurt alleen de eerste S en het punt groen`);
  }
});

test('elke HTML-pagina met het horizontale logo gebruikt de vernieuwde, cache-busted variant', () => {
  let regular = 0;
  let dashboard = 0;
  for (const entry of fs.readdirSync(root, {withFileTypes: true})) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const html = fs.readFileSync(path.join(root, entry.name), 'utf8');
    if (html.includes('assets/tsmartlabs-lockup-horizontal.svg')) {
      regular += 1;
      assert.match(html, /assets\/tsmartlabs-lockup-horizontal\.svg\?v=tsmartlabs-s-accent-20261211-v1/,
        `${entry.name} gebruikt de nieuwe horizontale lockup`);
    }
    if (html.includes('assets/tsmartlabs-lockup-horizontal-dashboard.svg')) {
      dashboard += 1;
      assert.match(html, /assets\/tsmartlabs-lockup-horizontal-dashboard\.svg\?v=tsmartlabs-s-accent-20261211-v1/,
        `${entry.name} gebruikt de dashboardlockup met cache-busting`);
    }
  }
  assert.ok(regular > 0, 'de gedeelde lockup wordt op modulepagina’s gebruikt');
  assert.equal(dashboard, 1, 'het dashboard gebruikt één variant met eigen achtergrondkleur');
});

test('alle woordmerk-appiconen krijgen een cache-busted URL in HTML en het webmanifest', () => {
  const version = '?v=tsmartlabs-s-accent-20261211-v1';
  const counts = {'180': 0, '192': 0, '512': 0};
  for (const entry of fs.readdirSync(root, {withFileTypes: true})) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const html = fs.readFileSync(path.join(root, entry.name), 'utf8');
    for (const size of Object.keys(counts)) {
      const pathName = `assets/app-icons/tsmartlabs-${size}.png`;
      if (html.includes(pathName)) {
        counts[size] += 1;
        assert.ok(html.includes(`${pathName}${version}`), `${entry.name} ververst het ${size}px woordmerk-appicoon`);
      }
    }
  }
  for (const size of Object.keys(counts)) assert.ok(counts[size] > 0, `HTML gebruikt het ${size}px woordmerk-appicoon`);

  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  for (const size of ['192', '512']) {
    assert.ok(manifest.icons.some(icon => icon.src === `assets/app-icons/tsmartlabs-${size}.png${version}`),
      `webmanifest gebruikt de vernieuwde ${size}px appicon`);
  }
});
