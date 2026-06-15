import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(testDir, '..');
const stylesRoot = path.join(projectRoot, 'styles');

function readStyle(fileName) {
  const fullPath = path.join(stylesRoot, fileName);
  assert.equal(existsSync(fullPath), true, `styles/${fileName} should exist`);
  return readFileSync(fullPath, 'utf8');
}

const globalCss = readStyle('global.css');
const imports = [...globalCss.matchAll(/@import\s+url\(['"]\.\/([^'"]+)['"]\);/g)].map((match) => match[1]);

assert.deepEqual(
  imports,
  ['base.css', 'scene.css', 'components.css', 'responsive.css'],
  'global.css should be a small stylesheet entry that imports base, scene, components, and responsive CSS',
);

const combinedCss = [globalCss, ...imports.map(readStyle)].join('\n');

for (const token of [
  'min-height: 100svh',
  'clamp(21rem, 42svh, 25rem)',
  'clamp(12rem, 27svh, 16rem)',
  '@media (max-width: 820px)',
  'flex-wrap: wrap',
  'justify-content: center',
  'overflow-x: visible',
  '@media (max-height: 760px) and (min-width: 821px)',
]) {
  assert.match(combinedCss, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `combined CSS should include ${token}`);
}

for (const token of [
  'overflow-x: auto',
  'scroll-snap-type: x proximity',
  'scroll-snap-align: start',
]) {
  assert.doesNotMatch(
    combinedCss,
    new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    `combined CSS should not keep horizontal-scroll nav rule ${token}`,
  );
}

console.log('Responsive CSS architecture checks passed.');
