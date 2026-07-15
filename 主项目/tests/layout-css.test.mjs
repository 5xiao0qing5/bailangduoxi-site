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

function getRuleBlocks(css, selector) {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((match) => match[1].split(',').map((item) => item.trim()).includes(selector))
    .map((match) => match[2]);
}

function assertRule(css, selector, declaration, message) {
  const blocks = getRuleBlocks(css, selector);
  assert.ok(blocks.length > 0, `${selector} should have a CSS rule`);
  assert.equal(blocks.some((block) => declaration.test(block)), true, message);
}

for (const token of [
  'min-height: 100svh',
  'clamp(21rem, 42svh, 25rem)',
  'clamp(12rem, 27svh, 16rem)',
  '@media (max-width: 820px)',
  'flex-wrap: wrap',
  'justify-content: center',
  'overflow-x: visible',
  '@media (max-height: 760px) and (min-width: 821px)',
  'safe-area-inset-top',
  'safe-area-inset-right',
  'safe-area-inset-bottom',
  'safe-area-inset-left',
]) {
  assert.match(combinedCss, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `combined CSS should include ${token}`);
}

assertRule(combinedCss, '.birthday-popup', /position:\s*fixed/, 'birthday popup should be fixed');
assertRule(combinedCss, '.birthday-popup', /overflow-y:\s*auto/, 'birthday popup should scroll vertically');
assertRule(
  combinedCss,
  '.birthday-popup',
  /padding:\s*max\([^;]*env\(safe-area-inset-top\)[^;]*env\(safe-area-inset-right\)[^;]*env\(safe-area-inset-bottom\)[^;]*env\(safe-area-inset-left\)[^;]*;/s,
  'birthday popup padding should apply all four safe-area insets on the popup itself',
);
assertRule(combinedCss, '.birthday-popup[hidden]', /display:\s*none/, 'hidden birthday popup should use display: none');
assertRule(combinedCss, '.birthday-popup .birthday-ticket', /max-width:\s*34rem/, 'birthday ticket should cap its width');
assertRule(combinedCss, '.birthday-popup .birthday-ticket', /max-height:\s*calc\(100svh/, 'birthday ticket should cap its viewport height');
assertRule(combinedCss, '.birthday-popup .birthday-ticket', /overflow(?:-y)?:\s*auto/, 'birthday ticket should remain scrollable');
assertRule(combinedCss, '.birthday-popup .birthday-poster img', /object-fit:\s*contain/, 'birthday poster should not be cropped');
assertRule(combinedCss, '.birthday-popup .birthday-actions button', /min-height:\s*44px/, 'birthday actions should be touch sized');
assertRule(
  combinedCss,
  '.birthday-popup #birthday-dismiss-today',
  /background:\s*#fff4d9/,
  'dismiss-today should use a low-emphasis warm light background',
);
assertRule(
  combinedCss,
  '.birthday-popup #birthday-dismiss-today',
  /color:\s*#6f432d/,
  'dismiss-today should use dark brown text',
);
assertRule(
  combinedCss,
  '.birthday-popup #birthday-dismiss-today:hover',
  /background:\s*#f3e2bd/,
  'dismiss-today hover should remain light with a slightly deeper tint',
);
assertRule(
  combinedCss,
  '.birthday-popup #birthday-close',
  /background:\s*#9b5535/,
  'close should retain the solid brown primary background',
);
assertRule(
  combinedCss,
  '.birthday-popup #birthday-close',
  /color:\s*#fffaf0/,
  'close should retain light primary-button text',
);
assertRule(
  combinedCss,
  '.birthday-popup #birthday-close:hover',
  /background:\s*#88472f/,
  'close hover should retain the stronger brown treatment',
);

for (const selector of [
  '.birthday-ticket',
  '.birthday-poster',
  '.birthday-poster img',
  '.birthday-actions',
  '.birthday-actions button',
  '.birthday-actions button:hover',
  '.birthday-actions button:active',
  '#birthday-dismiss-today',
  '#birthday-dismiss-today:hover',
  '#birthday-close',
  '#birthday-close:hover',
]) {
  assert.equal(
    getRuleBlocks(combinedCss, selector).length,
    0,
    `${selector} should not have an unscoped top-level rule`,
  );
}

const mobileStart = combinedCss.indexOf('@media (max-width: 520px)');
const reducedMotionStart = combinedCss.indexOf('@media (prefers-reduced-motion: reduce)');
assert.notEqual(mobileStart, -1, 'combined CSS should include the mobile breakpoint');
const mobileCss = combinedCss.slice(mobileStart, reducedMotionStart);
assertRule(
  mobileCss,
  '.birthday-popup .birthday-actions',
  /flex-direction:\s*column|flex-wrap:\s*wrap/,
  'birthday actions should stack or wrap at the mobile breakpoint',
);

const reducedMotionCss = combinedCss.slice(combinedCss.indexOf('@media (prefers-reduced-motion: reduce)'));
assertRule(reducedMotionCss, '.birthday-popup', /animation:\s*none/, 'reduced motion should disable the popup animation');
assertRule(
  reducedMotionCss,
  '.birthday-popup .birthday-ticket',
  /animation:\s*none/,
  'reduced motion should disable the scoped ticket animation',
);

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
