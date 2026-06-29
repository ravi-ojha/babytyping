export function createEscHold({ holdMs, onComplete, indicatorEl, fillEl }) {
  let timer = null;
  let startedAt = 0;
  let raf = null;
  let active = false;
  let enabled = true;

  function updateProgress() {
    if (!active) return;

    const elapsed = performance.now() - startedAt;
    const pct = Math.min(1, elapsed / holdMs);
    fillEl.style.width = `${pct * 100}%`;

    if (pct < 1) {
      raf = requestAnimationFrame(updateProgress);
    }
  }

  function cancel() {
    active = false;

    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }

    if (raf) {
      cancelAnimationFrame(raf);
      raf = null;
    }

    indicatorEl.hidden = true;
    fillEl.style.width = '0%';
  }

  function start() {
    if (!enabled || active) return;

    active = true;
    startedAt = performance.now();
    indicatorEl.hidden = false;

    timer = window.setTimeout(() => {
      cancel();
      onComplete();
    }, holdMs);

    raf = requestAnimationFrame(updateProgress);
  }

  function handleKeyDown(event) {
    if (event.key !== 'Escape' || event.repeat) return false;

    event.preventDefault();
    start();
    return true;
  }

  function handleKeyUp(event) {
    if (event.key !== 'Escape') return;
    if (active) cancel();
  }

  function setEnabled(value) {
    enabled = value;
    if (!enabled) cancel();
  }

  return { handleKeyDown, handleKeyUp, cancel, setEnabled };
}
