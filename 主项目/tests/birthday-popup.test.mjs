import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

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
assert.equal(wasDismissedToday({ getItem: () => '2026-07-14' }, birthday), false);
assert.equal(wasDismissedToday({ getItem: () => '2026-07-16' }, birthday), false);
assert.equal(wasDismissedToday({ getItem: () => null }, birthday), false);
assert.equal(
  wasDismissedToday({ getItem: () => { throw new Error('blocked'); } }, birthday),
  false,
);

let storageKey;
wasDismissedToday({ getItem: (key) => { storageKey = key; } }, birthday);
assert.equal(storageKey, 'birthday-popup-dismissed-date');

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
  {
    encoding: 'utf8',
    env: { ...process.env, TZ: 'Asia/Shanghai' },
  },
);

assert.equal(timezoneResult.status, 0, timezoneResult.stderr);
assert.deepEqual(JSON.parse(timezoneResult.stdout), {
  localDate: [2026, 7, 15],
  isBirthday: true,
  dismissalKey: '2026-07-15',
});

console.log('Birthday popup date and persistence checks passed.');
