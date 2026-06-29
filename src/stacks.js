import {
  MAX_STACKS,
  STACK_LIFETIME_MS,
  STACK_FADE_MS,
  STACK_POP_IN_MS,
  STACK_SCALE_MAX,
} from './config.js';

function randomStackScale() {
  if (Math.random() < 0.5) {
    return 0.82 + Math.random() * 0.38;
  }
  return 1.22 + Math.random() * (STACK_SCALE_MAX - 1.22);
}

const PLACEMENT_GAP = 36;
const MAX_PLACEMENT_ATTEMPTS = 32;

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
}

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function rectsOverlap(a, b, gap = PLACEMENT_GAP) {
  return !(
    a.left + a.width + gap <= b.left ||
    b.left + b.width + gap <= a.left ||
    a.top + a.height + gap <= b.top ||
    b.top + b.height + gap <= a.top
  );
}

function pickPosition(canvasRect, width, height, margin, avoidBounds) {
  const maxLeft = Math.max(0, canvasRect.width - width - margin * 2);
  const maxTop = Math.max(0, canvasRect.height - height - margin * 2);

  for (let attempt = 0; attempt < MAX_PLACEMENT_ATTEMPTS; attempt += 1) {
    const bounds = {
      left: margin + Math.random() * maxLeft,
      top: margin + Math.random() * maxTop,
      width,
      height,
    };

    if (!avoidBounds || !rectsOverlap(bounds, avoidBounds)) {
      return bounds;
    }
  }

  if (!avoidBounds) {
    return {
      left: margin + Math.random() * maxLeft,
      top: margin + Math.random() * maxTop,
      width,
      height,
    };
  }

  const avoidCenterX = avoidBounds.left + avoidBounds.width / 2;
  const avoidCenterY = avoidBounds.top + avoidBounds.height / 2;
  const preferLeft = avoidCenterX > canvasRect.width / 2;
  const preferTop = avoidCenterY > canvasRect.height / 2;

  const leftMin = preferLeft ? margin : margin + maxLeft * 0.45;
  const leftMax = preferLeft ? margin + maxLeft * 0.55 : margin + maxLeft;
  const topMin = preferTop ? margin : margin + maxTop * 0.45;
  const topMax = preferTop ? margin + maxTop * 0.55 : margin + maxTop;

  return {
    left: leftMin + Math.random() * Math.max(0, leftMax - leftMin),
    top: topMin + Math.random() * Math.max(0, topMax - topMin),
    width,
    height,
  };
}

function pickUpwardFloatVector() {
  const angle = -Math.PI * 0.06 - Math.random() * Math.PI * 0.88;
  const distance = 160 + Math.random() * 180;
  return {
    dx: Math.cos(angle) * distance,
    dy: Math.sin(angle) * distance,
  };
}

function applyTransform(el, tx, ty, scale, rotation, opacity) {
  el.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale}) rotate(${rotation}deg)`;
  el.style.opacity = String(opacity);
}

export function createStackManager(canvas, { onReveal } = {}) {
  const stacks = [];
  let lastSpawnBounds = null;
  let rafId = null;

  function removeStack(stack) {
    const index = stacks.indexOf(stack);
    if (index === -1) return;
    stacks.splice(index, 1);
    stack.el.remove();

    if (!stacks.length && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function updateStack(stack, now) {
    if (stack.phase === 'pop') {
      const t = Math.min(1, (now - stack.phaseStart) / STACK_POP_IN_MS);
      const eased = easeOutBack(t);
      const opacity = easeOutCubic(t) * 0.95;
      const scale = stack.scale * (0.5 + 0.5 * eased);
      const lift = (1 - easeOutCubic(t)) * 24;
      applyTransform(stack.el, 0, lift, scale, stack.rotation, opacity);

      if (t >= 1) {
        stack.phase = 'hold';
        stack.phaseStart = now;
      }
      return;
    }

    if (stack.phase === 'hold') {
      const holdElapsed = now - stack.phaseStart;
      const bobX = Math.sin(holdElapsed * 0.0028) * 4;
      const bobY = Math.sin(holdElapsed * 0.0036) * 6;
      applyTransform(stack.el, bobX, bobY, stack.scale, stack.rotation, 0.95);

      if (holdElapsed >= STACK_LIFETIME_MS) {
        stack.phase = 'float';
        stack.phaseStart = now;
      }
      return;
    }

    if (stack.phase === 'float') {
      const t = Math.min(1, (now - stack.phaseStart) / STACK_FADE_MS);
      const move = easeInOutSine(t);
      const fade = easeOutCubic(t);
      const arc = Math.sin(t * Math.PI) * -16;
      const x = stack.floatDx * move;
      const y = stack.floatDy * move + arc;
      const scale = stack.scale * (1 + 0.05 * move);
      const rotation = stack.rotation + stack.floatRotDelta * move;
      const opacity = 0.95 * (1 - fade);
      applyTransform(stack.el, x, y, scale, rotation, opacity);

      if (t >= 1) {
        stack.phase = 'done';
        removeStack(stack);
      }
    }
  }

  function tick(now) {
    stacks.forEach((stack) => updateStack(stack, now));
    rafId = stacks.length ? requestAnimationFrame(tick) : null;
  }

  function ensureLoop() {
    if (!rafId && stacks.length) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function spawnStack({ letter, emoji, showLetters }) {
    while (stacks.length >= MAX_STACKS) {
      removeStack(stacks[0]);
    }

    const el = document.createElement('div');
    el.className = 'stack';
    el.setAttribute('role', 'presentation');

    const scale = randomStackScale();
    const rotation = (Math.random() - 0.5) * 16;
    const rect = canvas.getBoundingClientRect();
    const margin = Math.min(rect.width, rect.height) * 0.1;
    const width = 170 * scale;
    const height = 210 * scale;
    const bounds = pickPosition(rect, width, height, margin, lastSpawnBounds);
    lastSpawnBounds = bounds;

    const float = pickUpwardFloatVector();

    el.style.left = `${bounds.left}px`;
    el.style.top = `${bounds.top}px`;
    applyTransform(el, 0, 28, scale * 0.5, rotation, 0);

    if (showLetters) {
      const letterEl = document.createElement('div');
      letterEl.className = 'stack__letter';
      letterEl.textContent = letter;
      el.appendChild(letterEl);
    }

    const emojiEl = document.createElement('div');
    emojiEl.className = 'stack__emoji';
    emojiEl.textContent = emoji;
    el.appendChild(emojiEl);

    canvas.appendChild(el);

    const now = performance.now();
    stacks.push({
      el,
      scale,
      rotation,
      floatDx: float.dx,
      floatDy: float.dy,
      floatRotDelta: (Math.random() - 0.5) * 18,
      phase: 'pop',
      phaseStart: now,
    });

    ensureLoop();

    onReveal?.(bounds.left + width / 2, bounds.top + height / 2);
  }

  function clearAll() {
    lastSpawnBounds = null;
    stacks.slice().forEach(removeStack);
  }

  return { spawnStack, clearAll };
}
