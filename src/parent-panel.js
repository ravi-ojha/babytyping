import { PARENT_HOLD_MS, PARENT_SECRET, THEMES, THEME_IDS } from './config.js';
import { resetSession } from './state.js';
import { stopSpeech } from './tts.js';

export function createParentPanel({
  panelEl,
  settings,
  session,
  onSettingsChange,
  onOpen,
  onClose,
  onResetSession,
}) {
  let holdTimer = null;
  let typedBuffer = '';

  const themeSelect = panelEl.querySelector('#setting-theme');
  const showLettersToggle = panelEl.querySelector('#setting-letters');
  const ttsToggle = panelEl.querySelector('#setting-tts');
  const notesToggle = panelEl.querySelector('#setting-notes');
  const counterEl = panelEl.querySelector('#parent-counter');
  const backBtn = panelEl.querySelector('#parent-back');
  const exitFullscreenBtn = panelEl.querySelector('#parent-exit-fullscreen');
  const resetBtn = panelEl.querySelector('#parent-reset');

  THEME_IDS.forEach((id) => {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = THEMES[id].label;
    themeSelect.appendChild(option);
  });

  function syncControls() {
    themeSelect.value = settings.theme;
    showLettersToggle.checked = settings.showLetters;
    ttsToggle.checked = settings.ttsEnabled;
    notesToggle.checked = settings.noteSoundsEnabled;
    counterEl.textContent = String(session.keysSmashed);
  }

  function open() {
    syncControls();
    panelEl.hidden = false;
    panelEl.querySelector('.parent-panel__dialog')?.focus();
    onOpen?.();
  }

  function close() {
    panelEl.hidden = true;
    typedBuffer = '';
    onClose();
  }

  function bindHoldZone(zoneEl) {
    const startHold = () => {
      clearHold();
      holdTimer = window.setTimeout(open, PARENT_HOLD_MS);
    };

    const clearHold = () => {
      if (holdTimer) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
    };

    zoneEl.addEventListener('pointerdown', startHold);
    zoneEl.addEventListener('pointerup', clearHold);
    zoneEl.addEventListener('pointerleave', clearHold);
    zoneEl.addEventListener('pointercancel', clearHold);
  }

  function trackSecretInput(key) {
    if (!panelEl.hidden) return false;
    if (key.length !== 1) return false;

    const lower = key.toLowerCase();
    const combined = (typedBuffer + lower).slice(-PARENT_SECRET.length);

    if (PARENT_SECRET.startsWith(combined)) {
      typedBuffer = combined;
      if (typedBuffer === PARENT_SECRET) {
        typedBuffer = '';
        open();
      }
      return true;
    }

    typedBuffer = PARENT_SECRET.startsWith(lower) ? lower : '';
    return typedBuffer.length > 0;
  }

  themeSelect.addEventListener('change', () => {
    settings.theme = themeSelect.value;
    onSettingsChange();
  });

  showLettersToggle.addEventListener('change', () => {
    settings.showLetters = showLettersToggle.checked;
    onSettingsChange();
  });

  ttsToggle.addEventListener('change', () => {
    settings.ttsEnabled = ttsToggle.checked;
    if (!settings.ttsEnabled) stopSpeech();
    onSettingsChange();
  });

  notesToggle.addEventListener('change', () => {
    settings.noteSoundsEnabled = notesToggle.checked;
    onSettingsChange();
  });

  backBtn.addEventListener('click', close);

  exitFullscreenBtn.addEventListener('click', async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    }
  });

  resetBtn.addEventListener('click', () => {
    resetSession(session);
    syncControls();
    onResetSession();
  });

  panelEl.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panelEl.hidden) {
      event.preventDefault();
      close();
    }
  });

  return {
    open,
    close,
    bindHoldZone,
    trackSecretInput,
    syncControls,
    isOpen: () => !panelEl.hidden,
  };
}
