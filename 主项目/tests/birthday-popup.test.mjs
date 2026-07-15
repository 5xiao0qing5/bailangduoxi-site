import assert from 'node:assert/strict';

import {
  getBirthdayAge,
  getDismissalKey,
  isBirthdayDate,
  wasDismissedToday,
} from '../scripts/birthday-popup.js';

const birthday = new Date(2026, 6, 15);

assert.equal(isBirthdayDate(birthday), true);
assert.equal(isBirthdayDate(new Date(2026, 6, 14)), false);
assert.equal(isBirthdayDate(new Date(2026, 6, 16)), false);
assert.equal(getBirthdayAge(birthday), 22);
assert.equal(getDismissalKey(birthday), '2026-07-15');
assert.equal(wasDismissedToday({ getItem: () => '2026-07-15' }, birthday), true);
assert.equal(
  wasDismissedToday({ getItem: () => { throw new Error('blocked'); } }, birthday),
  false,
);

let firstStorageKey;
let secondStorageKey;
wasDismissedToday({ getItem: (key) => { firstStorageKey = key; } }, birthday);
wasDismissedToday({ getItem: (key) => { secondStorageKey = key; } }, birthday);
assert.equal(firstStorageKey, secondStorageKey);
assert.equal(typeof firstStorageKey, 'string');
assert.notEqual(firstStorageKey.length, 0);

console.log('Birthday popup date and persistence checks passed.');
