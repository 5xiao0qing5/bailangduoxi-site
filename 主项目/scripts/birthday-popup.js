const BIRTHDAY_MONTH = 6;
const BIRTHDAY_DAY = 15;
const BIRTH_YEAR = 2004;
const DISMISSAL_STORAGE_KEY = 'birthday-popup-dismissed-date';

export function isBirthdayDate(date) {
  return date.getMonth() === BIRTHDAY_MONTH && date.getDate() === BIRTHDAY_DAY;
}

export function getBirthdayAge(date) {
  return date.getFullYear() - BIRTH_YEAR;
}

// Returns a local calendar date key, not the localStorage item key.
export function getDismissalKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function wasDismissedToday(storage, date) {
  try {
    return storage.getItem(DISMISSAL_STORAGE_KEY) === getDismissalKey(date);
  } catch {
    return false;
  }
}
