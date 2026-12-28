export const ENTRIES_STORAGE_KEY = 'saufRad.entries';

export const MAX_NAME_LENGTH = 30;

export const DEFAULT_ENTRIES = [
  'Bierpong',
  'Saufbrett',
  'Flunky Ball',
  'Flipcup',
  'Pferderennen',
  'Circle',
  'Ooga Booga',
  'Altpörtel',
  'Zigarettenpause',
  'Rage Cage',
].map((name, index) => ({ id: index + 1, name, active: true }));

function isEntry(value) {
  return (
    Number.isInteger(value?.id) &&
    typeof value.name === 'string' &&
    typeof value.active === 'boolean'
  );
}

// An empty array is a valid configuration: the user deleted every entry.
export function loadEntries() {
  try {
    const stored = JSON.parse(localStorage.getItem(ENTRIES_STORAGE_KEY));
    return Array.isArray(stored) && stored.every(isEntry)
      ? stored
      : DEFAULT_ENTRIES;
  } catch {
    return DEFAULT_ENTRIES;
  }
}

export function saveEntries(entries) {
  localStorage.setItem(ENTRIES_STORAGE_KEY, JSON.stringify(entries));
}

export function addEntry(entries, name) {
  const id = Math.max(0, ...entries.map((entry) => entry.id)) + 1;
  return [...entries, { id, name, active: true }];
}
