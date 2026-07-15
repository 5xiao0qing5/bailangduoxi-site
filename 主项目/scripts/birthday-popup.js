const BIRTHDAY_MONTH = 6;
const BIRTHDAY_DAY = 15;
const BIRTH_YEAR = 2004;
const DISMISSAL_STORAGE_KEY = 'birthday-popup-dismissed-date';
const initializedPopups = new WeakSet();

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

export function dismissForToday(storage, date) {
  try {
    storage.setItem(DISMISSAL_STORAGE_KEY, getDismissalKey(date));
    return true;
  } catch {
    return false;
  }
}

export function activateBirthdayAssets(documentRef) {
  const source = documentRef.querySelector('#birthday-popup source[data-srcset]');
  const image = documentRef.querySelector('#birthday-popup img[data-src]');
  let activated = false;

  if (source) {
    source.setAttribute('srcset', source.getAttribute('data-srcset'));
    source.removeAttribute('data-srcset');
    activated = true;
  }

  if (image) {
    image.setAttribute('src', image.getAttribute('data-src'));
    image.removeAttribute('data-src');
    activated = true;
  }

  return activated;
}

function getBrowserStorage() {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function initializeBirthdayPopup({
  now = new Date(),
  storage = getBrowserStorage(),
  documentRef = typeof document === 'undefined' ? null : document,
} = {}) {
  if (!documentRef || !isBirthdayDate(now) || wasDismissedToday(storage, now)) {
    return false;
  }

  const popup = documentRef.getElementById('birthday-popup');
  const age = documentRef.getElementById('birthday-age');
  const dismissButton = documentRef.getElementById('birthday-dismiss-today');
  const closeButton = documentRef.getElementById('birthday-close');
  const scene = documentRef.querySelector('.island-scene');

  if (!popup || !age || !dismissButton || !closeButton || initializedPopups.has(popup)) {
    return false;
  }

  initializedPopups.add(popup);
  const previousFocus = documentRef.activeElement;
  const previousOverflow = documentRef.body.style.overflow;
  const previousSceneInert = scene?.inert ?? false;

  const closePopup = () => {
    popup.hidden = true;
    documentRef.body.style.overflow = previousOverflow;
    if (scene) scene.inert = previousSceneInert;
    documentRef.removeEventListener('keydown', handleKeydown);
    closeButton.removeEventListener('click', handleCloseClick);
    dismissButton.removeEventListener('click', handleDismissClick);

    if (typeof previousFocus?.focus === 'function') {
      previousFocus.focus();
    }
  };

  const handleKeydown = (event) => {
    if (event.key === 'Escape') {
      closePopup();
      return;
    }

    if (event.key !== 'Tab') return;

    if (!event.shiftKey && documentRef.activeElement === closeButton) {
      event.preventDefault();
      dismissButton.focus();
    } else if (event.shiftKey && documentRef.activeElement === dismissButton) {
      event.preventDefault();
      closeButton.focus();
    }
  };

  const handleCloseClick = () => closePopup();
  const handleDismissClick = () => {
    dismissForToday(storage, now);
    closePopup();
  };

  closeButton.addEventListener('click', handleCloseClick);
  dismissButton.addEventListener('click', handleDismissClick);
  documentRef.addEventListener('keydown', handleKeydown);

  activateBirthdayAssets(documentRef);
  age.textContent = `你已经 ${getBirthdayAge(now)} 岁啦！`;
  popup.hidden = false;
  if (scene) scene.inert = true;
  documentRef.body.style.overflow = 'hidden';
  closeButton.focus();

  return true;
}

if (typeof document !== 'undefined') {
  const initialize = () => initializeBirthdayPopup();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
}
