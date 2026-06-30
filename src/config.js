export const THEMES = {
  stars: { id: 'stars', label: 'Starry Night' },
  ocean: { id: 'ocean', label: 'Ocean' },
  farm: { id: 'farm', label: 'Farm' },
  space: { id: 'space', label: 'Space' },
};

export const THEME_IDS = Object.keys(THEMES);

export const DEFAULT_SETTINGS = {
  theme: 'stars',
  showLetters: true,
  ttsEnabled: false,
  noteSoundsEnabled: true,
};

export const STORAGE_KEY = 'babytyping-prefs';

export const MAX_STACKS = 24;
export const STACK_POP_IN_MS = 480;
export const STACK_LIFETIME_MS = 1050;
export const STACK_FADE_MS = 920;
export const STACK_SCALE_MAX = 1.78;
export const KEY_DEBOUNCE_MS = 120;
export const PARENT_HOLD_MS = 2000;
export const ESC_HOLD_MS = 3000;
export const PARENT_SECRET = 'parent';

export const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
