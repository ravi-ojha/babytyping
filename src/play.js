import { KEY_DEBOUNCE_MS } from './config.js';
import { getNextObject, randomLetter } from './state.js';
import { speakLabel } from './tts.js';
import { playNote } from './sounds.js';
import { createStackManager } from './stacks.js';
import { createPlayFx } from './play-fx.js';

const LETTER_PATTERN = /^[a-z]$/i;

export function createPlayMode({
  playEl,
  canvasEl,
  counterEl,
  settings,
  session,
  letterMap,
  parentPanel,
  bgCanvas,
  fxCanvas,
}) {
  let playFx;

  const stackManager = createStackManager(canvasEl, {
    onReveal: (x, y) => playFx?.sparkleReveal(x, y),
  });

  playFx = createPlayFx({
    canvasEl,
    bgCanvas,
    fxCanvas,
    getTheme: () => settings.theme,
  });
  let lastKeyAt = 0;
  let active = false;

  function applyTheme() {
    playEl.dataset.theme = settings.theme;
    playFx.onThemeChange();
  }

  function updateCounter() {
    counterEl.textContent = `${session.keysSmashed} keys smashed`;
  }

  function spawnForLetter(letter) {
    const object = getNextObject(letter, letterMap, session);
    if (!object) return;

    session.keysSmashed += 1;
    updateCounter();

    stackManager.spawnStack({
      letter: object.letter,
      emoji: object.emoji,
      showLetters: settings.showLetters,
    });

    if (settings.noteSoundsEnabled) {
      playNote(object.letter);
    }

    if (settings.ttsEnabled) {
      speakLabel(object.label);
    }
  }

  function handleLetterInput(letter) {
    if (!active || parentPanel.isOpen()) return;
    spawnForLetter(letter);
  }

  function handlePointerInput() {
    if (!active || parentPanel.isOpen()) return;
    spawnForLetter(randomLetter());
  }

  function handleKeyDown(event) {
    if (!active || parentPanel.isOpen()) return;

    if (event.metaKey || event.ctrlKey || event.altKey) {
      event.preventDefault();
      return;
    }

    if (LETTER_PATTERN.test(event.key)) {
      event.preventDefault();
      const now = performance.now();
      if (now - lastKeyAt < KEY_DEBOUNCE_MS) return;
      lastKeyAt = now;
      handleLetterInput(event.key);
      return;
    }

    if (event.key.length === 1) {
      event.preventDefault();
      playEl.classList.add('play--boing');
      window.setTimeout(() => playEl.classList.remove('play--boing'), 180);
    }
  }

  function onPointerDown(event) {
    if (event.target.closest('.parent-hold-zone')) return;
    if (event.target.closest('.play__header')) return;

    const rect = canvasEl.getBoundingClientRect();
    playFx.celebrate(event.clientX - rect.left, event.clientY - rect.top);
    handlePointerInput();
  }

  function start() {
    active = true;
    applyTheme();
    updateCounter();
    playEl.hidden = false;
    canvasEl.tabIndex = 0;
    canvasEl.focus({ preventScroll: true });
    playFx.start();
  }

  function stop() {
    active = false;
    playEl.hidden = true;
    stackManager.clearAll();
    playFx.stop();
  }

  function onSettingsChange() {
    applyTheme();
  }

  function onResetSession() {
    stackManager.clearAll();
    updateCounter();
  }

  function onCloseParentPanel() {
    canvasEl.focus({ preventScroll: true });
  }

  canvasEl.addEventListener('pointerdown', onPointerDown);

  return {
    start,
    stop,
    handleKeyDown,
    onSettingsChange,
    onResetSession,
    onCloseParentPanel,
  };
}

export function requestPlayFullscreen(element) {
  return element.requestFullscreen?.().catch(() => undefined);
}

export async function exitFullscreen() {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
  }
}
