import letterMap from './data/letter-objects.json';
import { ESC_HOLD_MS } from './config.js';
import { loadSettings, saveSettings, createSessionState } from './state.js';
import { startSession } from './session-stats.js';
import { initTts } from './tts.js';
import { initSounds } from './sounds.js';
import { createParentPanel } from './parent-panel.js';
import { createPlayMode, requestPlayFullscreen, exitFullscreen } from './play.js';
import { createEscHold } from './esc-hold.js';
import { createSmashReport } from './smash-report.js';
import './style.css';

const landingEl = document.getElementById('landing');
const playEl = document.getElementById('play');
const canvasEl = document.getElementById('play-canvas');
const counterEl = document.getElementById('counter');
const startBtn = document.getElementById('start-btn');
const holdZone = document.getElementById('parent-hold-zone');
const panelEl = document.getElementById('parent-panel');
const reportEl = document.getElementById('smash-report');
const escIndicatorEl = document.getElementById('esc-hold-indicator');
const escFillEl = document.getElementById('esc-hold-fill');

const settings = loadSettings();
const session = createSessionState();

initTts();

const parentPanel = createParentPanel({
  panelEl,
  settings,
  session,
  onSettingsChange: () => {
    saveSettings(settings);
    playMode.onSettingsChange();
  },
  onOpen: () => escHold.setEnabled(false),
  onClose: () => {
    escHold.setEnabled(true);
    playMode.onCloseParentPanel();
  },
  onResetSession: () => playMode.onResetSession(),
});

const playMode = createPlayMode({
  playEl,
  canvasEl,
  counterEl,
  settings,
  session,
  letterMap,
  parentPanel,
  bgCanvas: document.getElementById('play-bg-canvas'),
  fxCanvas: document.getElementById('play-fx-canvas'),
});

const smashReport = createSmashReport({
  reportEl,
  onKeepSmashing: async () => {
    startSession(session);
    playMode.start();
    await requestPlayFullscreen(playEl);
  },
});

function endPlaySession() {
  escHold.cancel();
  playMode.stop();
  exitFullscreen();
  smashReport.show(session);
}

const escHold = createEscHold({
  holdMs: ESC_HOLD_MS,
  indicatorEl: escIndicatorEl,
  fillEl: escFillEl,
  onComplete: endPlaySession,
});

parentPanel.bindHoldZone(holdZone);

window.addEventListener('keydown', (event) => {
  if (
    event.key === 'Escape' &&
    !playEl.hidden &&
    !parentPanel.isOpen() &&
    !smashReport.isVisible()
  ) {
    escHold.handleKeyDown(event);
    return;
  }

  if (parentPanel.trackSecretInput(event.key)) {
    event.preventDefault();
    return;
  }

  if (!playEl.hidden && !parentPanel.isOpen()) {
    playMode.handleKeyDown(event);
  }
});

window.addEventListener('keyup', (event) => {
  escHold.handleKeyUp(event);
});

startBtn.addEventListener('click', async () => {
  initSounds();
  landingEl.hidden = true;
  startSession(session);
  playMode.start();
  await requestPlayFullscreen(playEl);
});

window.addEventListener('beforeunload', (event) => {
  if (!playEl.hidden) {
    event.preventDefault();
    event.returnValue = '';
  }
});

document.addEventListener('fullscreenchange', () => {
  if (
    !document.fullscreenElement &&
    !playEl.hidden &&
    !parentPanel.isOpen() &&
    !smashReport.isVisible()
  ) {
    canvasEl.focus({ preventScroll: true });
  }
});
