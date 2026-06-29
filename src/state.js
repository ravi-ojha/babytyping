import { DEFAULT_SETTINGS, STORAGE_KEY } from './config.js';

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota / private mode errors.
  }
}

export function createSessionState() {
  return {
    keysSmashed: 0,
    rotationIndex: {},
    startedAt: null,
  };
}

export function resetSession(session) {
  session.keysSmashed = 0;
  session.rotationIndex = {};
  session.startedAt = Date.now();
}

export function getNextObject(letter, letterMap, session) {
  const key = letter.toLowerCase();
  const objects = letterMap[key];
  if (!objects?.length) return null;

  const index = session.rotationIndex[key] ?? 0;
  const object = objects[index];
  session.rotationIndex[key] = (index + 1) % objects.length;
  return { letter: key.toUpperCase(), ...object };
}

export function randomLetter() {
  const code = 97 + Math.floor(Math.random() * 26);
  return String.fromCharCode(code);
}
