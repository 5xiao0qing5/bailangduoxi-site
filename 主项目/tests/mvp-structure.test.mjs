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
const cssEntry = readRequired('styles/global.css');
const js = readRequired('scripts/main.js');

function readCssGraph(entryCss) {
  const imports = [...entryCss.matchAll(/@import\s+url\(['"]\.\/([^'"]+)['"]\);/g)].map((match) => match[1]);
  const importedCss = imports.map((fileName) => readRequired(`styles/${fileName}`));
  return [entryCss, ...importedCss].join('\n');
}

const css = readCssGraph(cssEntry);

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

for (const analyticsToken of [
  'https://www.googletagmanager.com/gtag/js?id=G-TVFENENDY8',
  'window.dataLayer = window.dataLayer || []',
  "gtag('config', 'G-TVFENENDY8')",
]) {
  assert.match(html, new RegExp(analyticsToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `index.html should include ${analyticsToken}`);
}

assert.doesNotMatch(html, /assets\/og-cover\.png/, 'index.html should not reference a missing og-cover image');

const popupMatch = html.match(
  /<div\b(?=[^>]*\bclass="[^"]*\bbirthday-popup\b[^"]*")(?=[^>]*\bid="birthday-popup")(?=[^>]*\bhidden\b)[^>]*>([\s\S]*?)<\/div>\s*<script\b/,
);
assert.ok(popupMatch, 'index.html should include a root-level hidden birthday popup before scripts');

const popupHtml = popupMatch[0];
assert.match(
  popupHtml,
  /<div\b(?=[^>]*\bclass="[^"]*\bbirthday-ticket\b[^"]*")(?=[^>]*\brole="dialog")(?=[^>]*\baria-modal="true")(?=[^>]*\baria-labelledby="birthday-title")(?=[^>]*\baria-describedby="birthday-age")[^>]*>/,
  'birthday ticket should expose dialog semantics and accessible labels',
);
assert.match(
  popupHtml,
  /<h2\b[^>]*\bid="birthday-title"[^>]*>\s*薛祺昱生日快乐\s*<\/h2>/,
  'birthday popup should include the exact title',
);
assert.match(popupHtml, /\bid="birthday-age"/, 'birthday popup should include an age output');
const posterMatch = popupHtml.match(/<picture\b[^>]*\bclass="birthday-poster"[^>]*>([\s\S]*?)<\/picture>/);
assert.ok(posterMatch, 'birthday popup should include a .birthday-poster picture');

const sourceTag = posterMatch[1].match(/<source\b[^>]*>/)?.[0] ?? '';
assert.match(sourceTag, /\sdata-srcset="assets\/birthday\/xue-qiyu-birthday-poster\.webp"/);
assert.match(sourceTag, /\stype="image\/webp"/);
assert.doesNotMatch(sourceTag, /\ssrcset=/, 'birthday WebP should not load before Task 5 activates it');

const imageTag = posterMatch[1].match(/<img\b[^>]*>/)?.[0] ?? '';
assert.match(imageTag, /\sdata-src="assets\/birthday\/xue-qiyu-birthday-poster\.png"/);
assert.match(imageTag, /\salt="三只海鸥在灯塔小岛上围着蛋糕庆祝生日"/);
assert.match(imageTag, /\swidth="972"/);
assert.match(imageTag, /\sheight="1619"/);
assert.doesNotMatch(imageTag, /\ssrc=/, 'birthday PNG should not load before Task 5 activates it');

for (const [id, label] of [
  ['birthday-dismiss-today', '今天不再显示'],
  ['birthday-close', '仅关闭'],
]) {
  assert.match(
    popupHtml,
    new RegExp(`<button\\b(?=[^>]*\\bid="${id}")(?=[^>]*\\btype="button")[^>]*>\\s*${label}\\s*<\\/button>`),
    `birthday popup should include the ${label} button`,
  );
}

assert.doesNotMatch(
  css,
  /background(?:-image)?\s*:[^;]*xue-qiyu-birthday-poster\.png/,
  'birthday PNG fallback should not also be downloaded as a CSS background',
);
assert.doesNotMatch(
  html,
  /<source\b[^>]*\ssrcset="assets\/birthday\/xue-qiyu-birthday-poster\.webp"/,
  'birthday poster should not appear in a source srcset initially',
);
assert.doesNotMatch(
  html,
  /<img\b[^>]*\ssrc="assets\/birthday\/xue-qiyu-birthday-poster\.png"/,
  'birthday poster should not appear in an img src initially',
);

console.log('MVP static structure checks passed.');
