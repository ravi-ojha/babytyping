import {
  getChaosMeta,
  getSessionDurationSeconds,
} from './session-stats.js';
import { copyReportImage } from './report-image.js';

const COPY_LABEL = '📋 Copy story image';
const COPIED_LABEL = '✅ Copied to clipboard!';
const ERROR_LABEL = 'Could not copy — try Chrome or Edge';

export function createSmashReport({ reportEl, onKeepSmashing }) {
  const scoreEl = reportEl.querySelector('#report-score');
  const durationEl = reportEl.querySelector('#report-duration');
  const chaosEl = reportEl.querySelector('#report-chaos');
  const taglineEl = reportEl.querySelector('#report-tagline');
  const copyBtn = reportEl.querySelector('#report-copy');
  const keepBtn = reportEl.querySelector('#report-keep');
  const copyStatusEl = reportEl.querySelector('#report-copy-status');

  let endedAt = Date.now();
  let lastSession = null;
  let copyResetTimer = null;

  function resetCopyButton() {
    if (copyResetTimer) {
      window.clearTimeout(copyResetTimer);
      copyResetTimer = null;
    }

    copyBtn.textContent = COPY_LABEL;
    copyBtn.classList.remove('smash-report__primary--copied', 'smash-report__primary--error');
    copyBtn.disabled = false;
    copyStatusEl.textContent = '';
  }

  function flashCopyButton(label, stateClass) {
    resetCopyButton();
    copyBtn.textContent = label;
    copyBtn.classList.add(stateClass);
    copyBtn.disabled = stateClass === 'smash-report__primary--copied';

    copyResetTimer = window.setTimeout(resetCopyButton, 2800);
  }

  function show(session) {
    lastSession = session;
    endedAt = Date.now();

    const duration = getSessionDurationSeconds(session, endedAt);
    const { level, tagline } = getChaosMeta(session.keysSmashed);

    scoreEl.textContent = String(session.keysSmashed);
    durationEl.textContent = String(duration);
    chaosEl.textContent = level;
    taglineEl.textContent = tagline;
    resetCopyButton();

    reportEl.hidden = false;
    keepBtn.focus();
  }

  function hide() {
    resetCopyButton();
    reportEl.hidden = true;
    lastSession = null;
  }

  function isVisible() {
    return !reportEl.hidden;
  }

  copyBtn.addEventListener('click', async () => {
    if (!lastSession || copyBtn.disabled) return;

    const duration = getSessionDurationSeconds(lastSession, endedAt);
    const { level, tagline } = getChaosMeta(lastSession.keysSmashed);

    try {
      await copyReportImage(lastSession, { duration, level, tagline });
      flashCopyButton(COPIED_LABEL, 'smash-report__primary--copied');
    } catch {
      flashCopyButton(ERROR_LABEL, 'smash-report__primary--error');
    }
  });

  keepBtn.addEventListener('click', () => {
    hide();
    onKeepSmashing();
  });

  return { show, hide, isVisible };
}
