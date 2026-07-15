import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import * as birthdayPopup from '../scripts/birthday-popup.js';

const {
  activateBirthdayAssets,
  dismissForToday,
  getBirthdayAge,
  getDismissalKey,
  initializeBirthdayPopup,
  isBirthdayDate,
  wasDismissedToday,
} = birthdayPopup;

class FakeElement {
  constructor(attributes = {}) {
    this.attributes = new Map(Object.entries(attributes));
    this.hidden = true;
    this.inert = false;
    this.listeners = new Map();
    this.textContent = '';
    this.focusCount = 0;
    this.ownerDocument = null;
  }

  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? [];
    listeners.push(listener);
    this.listeners.set(type, listeners);
  }

  dispatch(type, event = {}) {
    const dispatchedEvent = createFakeEvent(type, event);
    for (const listener of this.listeners.get(type) ?? []) {
      listener(dispatchedEvent);
    }
    return dispatchedEvent;
  }

  focus() {
    this.focusCount += 1;
    if (this.ownerDocument) {
      this.ownerDocument.activeElement = this;
    }
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  removeEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? [];
    this.listeners.set(type, listeners.filter((item) => item !== listener));
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }
}

class FakeDocument {
  constructor(elements, activeElement = null) {
    this.elements = elements;
    this.activeElement = activeElement;
    this.body = { style: { overflow: 'clip' } };
    this.listeners = new Map();

    for (const element of [...Object.values(elements), activeElement]) {
      if (element) element.ownerDocument = this;
    }
  }

  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? [];
    listeners.push(listener);
    this.listeners.set(type, listeners);
  }

  dispatch(type, event = {}) {
    const dispatchedEvent = createFakeEvent(type, event);
    for (const listener of [...(this.listeners.get(type) ?? [])]) {
      listener(dispatchedEvent);
    }
    return dispatchedEvent;
  }

  getElementById(id) {
    return this.elements[id] ?? null;
  }

  querySelector(selector) {
    if (selector === '.island-scene') return this.elements.scene;
    if (selector === '#birthday-popup source[data-srcset]') {
      return this.elements.source.hasAttribute('data-srcset') ? this.elements.source : null;
    }
    if (selector === '#birthday-popup img[data-src]') {
      return this.elements.image.hasAttribute('data-src') ? this.elements.image : null;
    }
    return null;
  }

  removeEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? [];
    this.listeners.set(type, listeners.filter((item) => item !== listener));
  }
}

function createFakeEvent(type, event) {
  return {
    type,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
    ...event,
  };
}

function createFixture({ dismissed = false, sceneInert = false, storageError = false } = {}) {
  const previousFocus = new FakeElement();
  const elements = {
    'birthday-popup': new FakeElement(),
    'birthday-age': new FakeElement(),
    'birthday-dismiss-today': new FakeElement(),
    'birthday-close': new FakeElement(),
    scene: new FakeElement(),
    source: new FakeElement({ 'data-srcset': 'poster.webp' }),
    image: new FakeElement({ 'data-src': 'poster.png' }),
  };
  elements.scene.inert = sceneInert;
  const documentRef = new FakeDocument(elements, previousFocus);
  const writes = [];
  const storage = {
    getItem: () => dismissed ? '2026-07-15' : null,
    setItem: (key, value) => {
      if (storageError) throw new Error('blocked');
      writes.push([key, value]);
    },
  };

  return { documentRef, elements, previousFocus, storage, writes };
}

test('date helpers use the browser local calendar date', () => {
  const birthday = new Date(2026, 6, 15);

  assert.equal(isBirthdayDate(birthday), true);
  assert.equal(isBirthdayDate(new Date(2026, 6, 14)), false);
  assert.equal(isBirthdayDate(new Date(2026, 6, 16)), false);
  assert.equal(getBirthdayAge(birthday), 22);
  assert.equal(getDismissalKey(birthday), '2026-07-15');
});

test('dismissal reads are keyed and tolerate unavailable storage', () => {
  const birthday = new Date(2026, 6, 15);
  let storageKey;

  assert.equal(wasDismissedToday({ getItem: () => '2026-07-15' }, birthday), true);
  assert.equal(wasDismissedToday({ getItem: () => '2026-07-14' }, birthday), false);
  assert.equal(wasDismissedToday({ getItem: () => null }, birthday), false);
  assert.equal(wasDismissedToday({ getItem: () => { throw new Error('blocked'); } }, birthday), false);
  wasDismissedToday({ getItem: (key) => { storageKey = key; } }, birthday);
  assert.equal(storageKey, 'birthday-popup-dismissed-date');
});

test('dismissForToday writes the local date and absorbs storage errors', () => {
  assert.equal(typeof dismissForToday, 'function');
  const writes = [];
  const birthday = new Date(2026, 6, 15);

  assert.equal(dismissForToday({ setItem: (...args) => writes.push(args) }, birthday), true);
  assert.deepEqual(writes, [['birthday-popup-dismissed-date', '2026-07-15']]);
  assert.equal(dismissForToday({ setItem: () => { throw new Error('blocked'); } }, birthday), false);
});

test('asset activation promotes lazy attributes exactly once', () => {
  assert.equal(typeof activateBirthdayAssets, 'function');
  const { documentRef, elements } = createFixture();

  assert.equal(activateBirthdayAssets(documentRef), true);
  assert.equal(elements.source.getAttribute('srcset'), 'poster.webp');
  assert.equal(elements.image.getAttribute('src'), 'poster.png');
  assert.equal(elements.source.hasAttribute('data-srcset'), false);
  assert.equal(elements.image.hasAttribute('data-src'), false);
  assert.equal(activateBirthdayAssets(documentRef), false);
  assert.equal(elements.source.getAttribute('srcset'), 'poster.webp');
  assert.equal(elements.image.getAttribute('src'), 'poster.png');
});

test('non-birthday initialization stays inert', () => {
  assert.equal(typeof initializeBirthdayPopup, 'function');
  const fixture = createFixture();

  assert.equal(initializeBirthdayPopup({
    now: new Date(2026, 6, 14),
    storage: fixture.storage,
    documentRef: fixture.documentRef,
  }), false);
  assert.equal(fixture.elements['birthday-popup'].hidden, true);
  assert.equal(fixture.elements.source.hasAttribute('srcset'), false);
  assert.equal(fixture.elements.image.hasAttribute('src'), false);
  assert.equal(fixture.elements['birthday-close'].listeners.size, 0);
  assert.equal(fixture.documentRef.listeners.size, 0);
});

test('a dismissal for today keeps birthday initialization inert', () => {
  const fixture = createFixture({ dismissed: true });

  assert.equal(initializeBirthdayPopup({
    now: new Date(2026, 6, 15),
    storage: fixture.storage,
    documentRef: fixture.documentRef,
  }), false);
  assert.equal(fixture.elements['birthday-popup'].hidden, true);
  assert.equal(fixture.elements.source.hasAttribute('srcset'), false);
  assert.equal(fixture.elements.image.hasAttribute('src'), false);
  assert.equal(fixture.elements['birthday-close'].listeners.size, 0);
});

test('birthday initialization loads assets, sets the exact age, opens, focuses, and is idempotent', () => {
  const fixture = createFixture();
  const options = {
    now: new Date(2026, 6, 15),
    storage: fixture.storage,
    documentRef: fixture.documentRef,
  };

  assert.equal(initializeBirthdayPopup(options), true);
  assert.equal(fixture.elements.source.getAttribute('srcset'), 'poster.webp');
  assert.equal(fixture.elements.image.getAttribute('src'), 'poster.png');
  assert.equal(fixture.elements['birthday-age'].textContent, '你已经 22 岁啦！');
  assert.equal(fixture.elements['birthday-popup'].hidden, false);
  assert.equal(fixture.documentRef.activeElement, fixture.elements['birthday-close']);
  assert.equal(fixture.documentRef.body.style.overflow, 'hidden');
  assert.equal(fixture.elements.scene.inert, true);

  assert.equal(initializeBirthdayPopup(options), false);
  assert.equal(fixture.elements['birthday-close'].listeners.get('click').length, 1);
  assert.equal(fixture.documentRef.listeners.get('keydown').length, 1);
});

test('Tab and Shift+Tab cycle focus between the two modal buttons', () => {
  const fixture = createFixture();
  initializeBirthdayPopup({ now: new Date(2026, 6, 15), storage: fixture.storage, documentRef: fixture.documentRef });

  const forwardTab = fixture.documentRef.dispatch('keydown', { key: 'Tab', shiftKey: false });
  assert.equal(forwardTab.defaultPrevented, true);
  assert.equal(fixture.documentRef.activeElement, fixture.elements['birthday-dismiss-today']);

  const backwardTab = fixture.documentRef.dispatch('keydown', { key: 'Tab', shiftKey: true });
  assert.equal(backwardTab.defaultPrevented, true);
  assert.equal(fixture.documentRef.activeElement, fixture.elements['birthday-close']);
});

test('only-close closes without storage and restores scrolling and focus', () => {
  const fixture = createFixture();
  initializeBirthdayPopup({
    now: new Date(2026, 6, 15),
    storage: fixture.storage,
    documentRef: fixture.documentRef,
  });

  fixture.elements['birthday-popup'].dispatch('click');
  assert.equal(fixture.elements['birthday-popup'].hidden, false, 'overlay clicks should not close');
  fixture.elements['birthday-close'].dispatch('click');

  assert.equal(fixture.elements['birthday-popup'].hidden, true);
  assert.deepEqual(fixture.writes, []);
  assert.equal(fixture.documentRef.body.style.overflow, 'clip');
  assert.equal(fixture.documentRef.activeElement, fixture.previousFocus);
  assert.equal(fixture.elements.scene.inert, false);
  assert.equal(fixture.documentRef.listeners.get('keydown').length, 0);
  assert.equal(fixture.elements['birthday-close'].listeners.get('click').length, 0);
  assert.equal(fixture.elements['birthday-dismiss-today'].listeners.get('click').length, 0);
});

test('dismiss-today writes before closing and still closes when writing fails', () => {
  const successful = createFixture();
  initializeBirthdayPopup({ now: new Date(2026, 6, 15), storage: successful.storage, documentRef: successful.documentRef });
  successful.elements['birthday-dismiss-today'].dispatch('click');
  assert.deepEqual(successful.writes, [['birthday-popup-dismissed-date', '2026-07-15']]);
  assert.equal(successful.elements['birthday-popup'].hidden, true);
  assert.equal(successful.documentRef.body.style.overflow, 'clip');
  assert.equal(successful.documentRef.activeElement, successful.previousFocus);
  assert.equal(successful.elements.scene.inert, false);
  assert.equal(successful.elements['birthday-close'].listeners.get('click').length, 0);
  assert.equal(successful.elements['birthday-dismiss-today'].listeners.get('click').length, 0);

  const blocked = createFixture({ storageError: true });
  initializeBirthdayPopup({ now: new Date(2026, 6, 15), storage: blocked.storage, documentRef: blocked.documentRef });
  assert.doesNotThrow(() => blocked.elements['birthday-dismiss-today'].dispatch('click'));
  assert.equal(blocked.elements['birthday-popup'].hidden, true);
  assert.equal(blocked.documentRef.body.style.overflow, 'clip');
  assert.equal(blocked.documentRef.activeElement, blocked.previousFocus);
  assert.equal(blocked.elements.scene.inert, false);
  assert.equal(blocked.elements['birthday-close'].listeners.get('click').length, 0);
  assert.equal(blocked.elements['birthday-dismiss-today'].listeners.get('click').length, 0);
});

test('Escape closes without persistence and removes its listener', () => {
  const fixture = createFixture({ sceneInert: true });
  initializeBirthdayPopup({ now: new Date(2026, 6, 15), storage: fixture.storage, documentRef: fixture.documentRef });

  fixture.documentRef.dispatch('keydown', { key: 'Enter' });
  assert.equal(fixture.elements['birthday-popup'].hidden, false);
  fixture.documentRef.dispatch('keydown', { key: 'Escape' });

  assert.equal(fixture.elements['birthday-popup'].hidden, true);
  assert.deepEqual(fixture.writes, []);
  assert.equal(fixture.documentRef.body.style.overflow, 'clip');
  assert.equal(fixture.documentRef.activeElement, fixture.previousFocus);
  assert.equal(fixture.elements.scene.inert, true, 'the scene should regain its previous inert state');
  assert.equal(fixture.documentRef.listeners.get('keydown').length, 0);
  assert.equal(fixture.elements['birthday-close'].listeners.get('click').length, 0);
  assert.equal(fixture.elements['birthday-dismiss-today'].listeners.get('click').length, 0);
});

test('timezone boundary remains based on Asia/Shanghai local date', () => {
  const moduleUrl = new URL('../scripts/birthday-popup.js', import.meta.url).href;
  const timezoneResult = spawnSync(
    process.execPath,
    [
      '--input-type=module',
      '--eval',
      `
        const { getDismissalKey, isBirthdayDate } = await import(${JSON.stringify(moduleUrl)});
        const date = new Date('2026-07-14T16:30:00Z');
        console.log(JSON.stringify({
          localDate: [date.getFullYear(), date.getMonth() + 1, date.getDate()],
          isBirthday: isBirthdayDate(date),
          dismissalKey: getDismissalKey(date),
        }));
      `,
    ],
    { encoding: 'utf8', env: { ...process.env, TZ: 'Asia/Shanghai' } },
  );

  assert.equal(timezoneResult.status, 0, timezoneResult.stderr);
  assert.deepEqual(JSON.parse(timezoneResult.stdout), {
    localDate: [2026, 7, 15],
    isBirthday: true,
    dismissalKey: '2026-07-15',
  });
});

test('index loads the birthday module after main.js without eager poster URLs', () => {
  const html = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');
  const mainScript = '<script src="scripts/main.js"></script>';
  const popupScript = '<script type="module" src="scripts/birthday-popup.js"></script>';

  assert.match(html, /<script type="module" src="scripts\/birthday-popup\.js"><\/script>/);
  assert.ok(html.indexOf(popupScript) > html.indexOf(mainScript));
  assert.doesNotMatch(html, /<source\b[^>]*\ssrcset="assets\/birthday\/xue-qiyu-birthday-poster\.webp"/);
  assert.doesNotMatch(html, /<img\b[^>]*\ssrc="assets\/birthday\/xue-qiyu-birthday-poster\.png"/);
});
