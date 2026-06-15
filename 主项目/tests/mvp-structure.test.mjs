import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(testDir, '..');

function readRequired(relativePath) {
  const fullPath = path.join(projectRoot, relativePath);
  assert.equal(existsSync(fullPath), true, `${relativePath} should exist`);
  return readFileSync(fullPath, 'utf8');
}

const html = readRequired('index.html');
const css = readRequired('styles/global.css');
const js = readRequired('scripts/main.js');

for (const text of [
  '百浪多息の小站',
  '关于我',
  '日记本',
  '相册',
  '留言板',
  '施工中',
  '最近的日记',
]) {
  assert.match(html, new RegExp(text), `index.html should include ${text}`);
}

for (const selector of [
  'island-scene',
  'wood-sign',
  'side-nav',
  'content-panel',
  'diary-list',
  'footer-dock',
]) {
  assert.match(html, new RegExp(`class="[^"]*${selector}`), `index.html should include .${selector}`);
}

for (const animation of [
  'cloud-drift',
  'gull-fly',
  'wave-shift',
  'float-soft',
  'panel-rise',
]) {
  assert.match(css, new RegExp(`@keyframes\\s+${animation}`), `global.css should define ${animation}`);
}

for (const token of [
  '.island-scene',
  '.paper-panel',
  '.wood-sign',
  '.side-nav',
  '@media (max-width: 820px)',
]) {
  assert.match(css, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `global.css should include ${token}`);
}

for (const behavior of [
  'querySelectorAll',
  'nav-link',
  'addEventListener',
  'mousemove',
  '--parallax-x',
  '--parallax-y',
  'current-year',
]) {
  assert.match(js, new RegExp(behavior), `main.js should include ${behavior}`);
}

console.log('MVP static structure checks passed.');

