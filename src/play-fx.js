const TRAIL_COLORS = ['#fbbf24', '#f472b6', '#38bdf8', '#a78bfa', '#4ade80', '#fb7185', '#fde047', '#c084fc'];
const SPARKLE_COLORS = ['#fbbf24', '#f472b6', '#38bdf8', '#a78bfa', '#4ade80', '#ffffff', '#fde047'];
const SPARKLE_GLYPHS = ['✨', '⭐', '🎉', '💫', '✦', '★'];
const FIRECRACKER_COLORS = ['#ffffff', '#fff59d', '#ffd54f', '#ffb300', '#ff6f00', '#ff5252', '#ffab40', '#ffee58'];

const MAX_TRAIL_SEGMENTS = 72;
const TRAIL_FADE_RATE = 0.028;
const CURSOR_SPARKLE_DIST = 20;
const MAX_FX_PARTICLES = 260;

const BG_THEMES = {
  stars: {
    count: 90,
    spawn: () => ({
      kind: 'star',
      x: Math.random(),
      y: Math.random(),
      size: 0.6 + Math.random() * 1.8,
      speed: 0.012 + Math.random() * 0.028,
      phase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.0008,
      driftY: 0.0004 + Math.random() * 0.001,
    }),
  },
  ocean: {
    count: 55,
    spawn: () => ({
      kind: 'bubble',
      x: Math.random(),
      y: 1 + Math.random() * 0.2,
      size: 4 + Math.random() * 14,
      speed: 0.0007 + Math.random() * 0.0015,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.02 + Math.random() * 0.03,
    }),
  },
  farm: {
    count: 45,
    spawn: () => ({
      kind: 'firefly',
      x: Math.random(),
      y: Math.random(),
      size: 2 + Math.random() * 3,
      speed: 0.0005 + Math.random() * 0.001,
      phase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.0012,
      driftY: (Math.random() - 0.5) * 0.0012,
      hue: 45 + Math.random() * 35,
    }),
  },
  space: {
    count: 80,
    spawn: () => {
      if (Math.random() < 0.3) {
        return {
          kind: 'star',
          x: Math.random(),
          y: Math.random(),
          size: 0.5 + Math.random() * 1.4,
          speed: 0.02 + Math.random() * 0.03,
          phase: Math.random() * Math.PI * 2,
          driftX: (Math.random() - 0.5) * 0.0004,
          driftY: (Math.random() - 0.5) * 0.0004,
        };
      }

      return {
        kind: 'nebula',
        x: Math.random(),
        y: Math.random(),
        size: 40 + Math.random() * 90,
        speed: 0.0003 + Math.random() * 0.0006,
        phase: Math.random() * Math.PI * 2,
        driftX: (Math.random() - 0.5) * 0.0005,
        driftY: (Math.random() - 0.5) * 0.0005,
        hue: Math.random() * 360,
      };
    },
  },
};

function createBgParticle(themeId) {
  const theme = BG_THEMES[themeId] ?? BG_THEMES.stars;
  return theme.spawn();
}

export function createPlayFx({ canvasEl, bgCanvas, fxCanvas, getTheme }) {
  const bgCtx = bgCanvas.getContext('2d');
  const fxCtx = fxCanvas.getContext('2d');

  let running = false;
  let raf = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let bgParticles = [];
  let fxParticles = [];
  let trailSegments = [];
  let trailColorStep = 0;
  let themeId = 'stars';
  let pointerX = -9999;
  let pointerY = -9999;
  let lastPointerX = -9999;
  let lastPointerY = -9999;
  let lastSparkleX = -9999;
  let lastSparkleY = -9999;
  let pointerInside = false;
  let hueOffset = 0;
  let time = 0;

  function resize() {
    const rect = canvasEl.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    [bgCanvas, fxCanvas].forEach((canvas) => {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }

  function resetBackground() {
    themeId = getTheme();
    const theme = BG_THEMES[themeId] ?? BG_THEMES.stars;
    bgParticles = Array.from({ length: theme.count }, () => createBgParticle(themeId));
  }

  function pickTrailColor() {
    const color = TRAIL_COLORS[trailColorStep % TRAIL_COLORS.length];
    trailColorStep += 1;
    return color;
  }

  function addTrailSegment(x0, y0, x1, y1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.5) return;

    const pushSegment = (ax, ay, bx, by, segmentDist) => {
      trailSegments.push({
        x0: ax,
        y0: ay,
        x1: bx,
        y1: by,
        color: pickTrailColor(),
        life: 1,
        width: Math.min(14, 5 + segmentDist * 0.22),
      });
    };

    if (dist > 14) {
      const steps = Math.ceil(dist / 7);
      for (let i = 0; i < steps; i += 1) {
        const t0 = i / steps;
        const t1 = (i + 1) / steps;
        const ax = x0 + dx * t0;
        const ay = y0 + dy * t0;
        const bx = x0 + dx * t1;
        const by = y0 + dy * t1;
        pushSegment(ax, ay, bx, by, Math.hypot(bx - ax, by - ay));
      }
    } else {
      pushSegment(x0, y0, x1, y1, dist);
    }

    if (trailSegments.length > MAX_TRAIL_SEGMENTS) {
      trailSegments.splice(0, trailSegments.length - MAX_TRAIL_SEGMENTS);
    }
  }

  function drawPointerTrail() {
    trailSegments = trailSegments.filter((segment) => {
      segment.life -= TRAIL_FADE_RATE;
      return segment.life > 0;
    });

    fxCtx.lineCap = 'round';
    fxCtx.lineJoin = 'round';

    for (const segment of trailSegments) {
      const grad = fxCtx.createLinearGradient(segment.x0, segment.y0, segment.x1, segment.y1);
      grad.addColorStop(0, segment.color);
      grad.addColorStop(0.55, '#ffffff');
      grad.addColorStop(1, '#ffffff');

      fxCtx.globalAlpha = segment.life * 0.28;
      fxCtx.strokeStyle = grad;
      fxCtx.lineWidth = segment.width * segment.life * 2.4;
      fxCtx.beginPath();
      fxCtx.moveTo(segment.x0, segment.y0);
      fxCtx.lineTo(segment.x1, segment.y1);
      fxCtx.stroke();

      fxCtx.globalAlpha = segment.life * 0.88;
      fxCtx.lineWidth = segment.width * segment.life;
      fxCtx.stroke();

      fxCtx.globalAlpha = 1;
    }

    if (pointerInside) {
      const head = fxCtx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, 16);
      head.addColorStop(0, 'rgba(255, 255, 220, 0.95)');
      head.addColorStop(0.35, 'rgba(255, 180, 60, 0.55)');
      head.addColorStop(0.7, 'rgba(255, 80, 30, 0.2)');
      head.addColorStop(1, 'transparent');
      fxCtx.fillStyle = head;
      fxCtx.beginPath();
      fxCtx.arc(pointerX, pointerY, 16, 0, Math.PI * 2);
      fxCtx.fill();
    }
  }

  function trimFxParticles() {
    if (fxParticles.length > MAX_FX_PARTICLES) {
      fxParticles.splice(0, fxParticles.length - MAX_FX_PARTICLES);
    }
  }

  function addFirecrackerBurst(x, y) {
    fxParticles.push({
      kind: 'flash',
      x,
      y,
      vx: 0,
      vy: 0,
      life: 1,
      decay: 0.14,
      size: 6,
      maxSize: 42 + Math.random() * 12,
    });

    const sparkCount = 16 + Math.floor(Math.random() * 10);
    for (let i = 0; i < sparkCount; i += 1) {
      const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.35;
      const speed = 3.5 + Math.random() * 6;
      fxParticles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.65 + Math.random() * 0.35,
        decay: 0.038 + Math.random() * 0.022,
        size: 1.8 + Math.random() * 2.8,
        color: FIRECRACKER_COLORS[i % FIRECRACKER_COLORS.length],
        drag: 0.965 + Math.random() * 0.02,
      });
    }

    for (let i = 0; i < 8; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.8 + Math.random() * 3.5;
      fxParticles.push({
        kind: 'ember',
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        life: 0.75 + Math.random() * 0.25,
        decay: 0.022 + Math.random() * 0.014,
        size: 2.5 + Math.random() * 4,
        color: FIRECRACKER_COLORS[Math.floor(Math.random() * FIRECRACKER_COLORS.length)],
      });
    }

    for (let ring = 0; ring < 2; ring += 1) {
      fxParticles.push({
        kind: 'ring',
        x,
        y,
        vx: 0,
        vy: 0,
        life: 1,
        decay: 0.05 + ring * 0.012,
        size: 5 + ring * 4,
        maxSize: 34 + ring * 18 + Math.random() * 12,
        color: ring === 0 ? '#fff8e1' : FIRECRACKER_COLORS[3 + ring],
      });
    }

    trimFxParticles();
  }

  function sparkleReveal(x, y) {
    for (let i = 0; i < 12; i += 1) {
      const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.5;
      const speed = 0.8 + Math.random() * 2.8;
      fxParticles.push({
        kind: 'sparkle',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        life: 1,
        decay: 0.022 + Math.random() * 0.018,
        size: 2.5 + Math.random() * 4,
        color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
        spin: (Math.random() - 0.5) * 0.2,
        rotation: Math.random() * Math.PI * 2,
        glyph: Math.random() < 0.5 ? SPARKLE_GLYPHS[i % SPARKLE_GLYPHS.length] : null,
      });
    }

    for (let ring = 0; ring < 4; ring += 1) {
      fxParticles.push({
        kind: 'ring',
        x,
        y,
        vx: 0,
        vy: 0,
        life: 1,
        decay: 0.035,
        size: 4,
        maxSize: 18 + Math.random() * 14,
        color: SPARKLE_COLORS[ring % SPARKLE_COLORS.length],
      });
    }
  }

  function celebrate(x, y) {
    for (let i = 0; i < 18; i += 1) {
      const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.4;
      const speed = 1.5 + Math.random() * 4.5;
      fxParticles.push({
        kind: 'sparkle',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        life: 1,
        decay: 0.018 + Math.random() * 0.015,
        size: 3 + Math.random() * 5,
        color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
        spin: (Math.random() - 0.5) * 0.25,
        rotation: Math.random() * Math.PI * 2,
        glyph: Math.random() < 0.35 ? SPARKLE_GLYPHS[i % SPARKLE_GLYPHS.length] : null,
      });
    }

    for (let ring = 0; ring < 8; ring += 1) {
      const angle = Math.random() * Math.PI * 2;
      fxParticles.push({
        kind: 'ring',
        x,
        y,
        vx: Math.cos(angle) * 0.2,
        vy: Math.sin(angle) * 0.2,
        life: 1,
        decay: 0.028,
        size: 8,
        maxSize: 28 + Math.random() * 22,
        color: SPARKLE_COLORS[ring % SPARKLE_COLORS.length],
      });
    }
  }

  function drawBackground() {
    bgCtx.clearRect(0, 0, width, height);

    const gradient = bgCtx.createLinearGradient(0, 0, 0, height);
    if (themeId === 'ocean') {
      gradient.addColorStop(0, '#082f49');
      gradient.addColorStop(0.55, '#0c4a6e');
      gradient.addColorStop(1, '#164e63');
    } else if (themeId === 'farm') {
      gradient.addColorStop(0, '#365314');
      gradient.addColorStop(0.5, '#3f6212');
      gradient.addColorStop(1, '#14532d');
    } else if (themeId === 'space') {
      gradient.addColorStop(0, '#1e1b4b');
      gradient.addColorStop(0.55, '#312e81');
      gradient.addColorStop(1, '#0f172a');
    } else {
      gradient.addColorStop(0, '#0f1729');
      gradient.addColorStop(1, '#172554');
    }
    bgCtx.fillStyle = gradient;
    bgCtx.fillRect(0, 0, width, height);

    if (themeId === 'space') {
      bgCtx.globalCompositeOperation = 'screen';
      bgParticles.forEach((p) => {
        p.x += p.driftX;
        p.y += p.driftY;
        if (p.x < -0.1) p.x = 1.1;
        if (p.x > 1.1) p.x = -0.1;
        if (p.y < -0.1) p.y = 1.1;
        if (p.y > 1.1) p.y = -0.1;

        const pulse = 0.35 + Math.sin(time * p.speed * 60 + p.phase) * 0.15;
        const x = p.x * width;
        const y = p.y * height;
        const blob = bgCtx.createRadialGradient(x, y, 0, x, y, p.size);
        blob.addColorStop(0, `hsla(${p.hue + hueOffset}, 85%, 65%, ${pulse})`);
        blob.addColorStop(1, 'transparent');
        bgCtx.fillStyle = blob;
        bgCtx.fillRect(x - p.size, y - p.size, p.size * 2, p.size * 2);
      });
      bgCtx.globalCompositeOperation = 'source-over';
    }

    bgParticles.forEach((p) => {
      if (themeId === 'space' && p.kind === 'nebula') return;

      if (p.kind === 'star') {
        p.x += p.driftX;
        p.y += p.driftY;
        if (p.y > 1.15) {
          p.y = -0.05;
          p.x = Math.random();
        }

        const twinkle = 0.35 + Math.sin(time * 2.5 + p.phase) * 0.35;
        bgCtx.fillStyle = `rgba(255, 255, 255, ${twinkle})`;
        bgCtx.beginPath();
        bgCtx.arc(p.x * width, p.y * height, p.size, 0, Math.PI * 2);
        bgCtx.fill();
        return;
      }

      if (p.kind === 'bubble') {
        p.y -= p.speed;
        p.wobble += p.wobbleSpeed;
        if (p.y < -0.08) {
          p.y = 1.05;
          p.x = Math.random();
        }

        const x = p.x * width + Math.sin(p.wobble) * 12;
        const y = p.y * height;
        bgCtx.strokeStyle = `rgba(186, 230, 253, ${0.25 + Math.sin(p.wobble) * 0.12})`;
        bgCtx.lineWidth = 1.5;
        bgCtx.beginPath();
        bgCtx.arc(x, y, p.size, 0, Math.PI * 2);
        bgCtx.stroke();
        bgCtx.fillStyle = 'rgba(125, 211, 252, 0.08)';
        bgCtx.fill();
        return;
      }

      if (p.kind === 'firefly') {
        p.x += p.driftX;
        p.y += p.driftY;
        if (p.x < 0) p.x = 1;
        if (p.x > 1) p.x = 0;
        if (p.y < 0) p.y = 1;
        if (p.y > 1) p.y = 0;

        const glow = 0.25 + Math.sin(time * 3 + p.phase) * 0.55;
        const x = p.x * width;
        const y = p.y * height;
        const rad = bgCtx.createRadialGradient(x, y, 0, x, y, p.size * 4);
        rad.addColorStop(0, `hsla(${p.hue}, 95%, 70%, ${glow})`);
        rad.addColorStop(1, 'transparent');
        bgCtx.fillStyle = rad;
        bgCtx.fillRect(x - p.size * 4, y - p.size * 4, p.size * 8, p.size * 8);
      }
    });
  }

  function drawFx() {
    fxCtx.clearRect(0, 0, width, height);

    drawPointerTrail();

    fxParticles = fxParticles.filter((p) => {
      p.life -= p.decay;
      if (p.life <= 0) return false;

      p.x += p.vx;
      p.y += p.vy;

      if (p.kind === 'ring') {
        p.size += 2.4;
        fxCtx.strokeStyle = p.color;
        fxCtx.globalAlpha = p.life * 0.75;
        fxCtx.lineWidth = 2.5;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.globalAlpha = 1;
        return p.size < p.maxSize;
      }

      if (p.kind === 'flash') {
        p.size += 3.2;
        const grad = fxCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        grad.addColorStop(0, `rgba(255, 255, 240, ${p.life * 0.98})`);
        grad.addColorStop(0.25, `rgba(255, 220, 100, ${p.life * 0.75})`);
        grad.addColorStop(0.55, `rgba(255, 120, 40, ${p.life * 0.4})`);
        grad.addColorStop(1, 'transparent');
        fxCtx.fillStyle = grad;
        fxCtx.globalAlpha = 1;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fxCtx.fill();
        return p.size < p.maxSize;
      }

      if (p.kind === 'spark') {
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += 0.14;
        const tailX = p.x - p.vx * 2.4;
        const tailY = p.y - p.vy * 2.4;
        const grad = fxCtx.createLinearGradient(tailX, tailY, p.x, p.y);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(0.45, p.color);
        grad.addColorStop(1, '#ffffff');
        fxCtx.globalAlpha = p.life;
        fxCtx.strokeStyle = grad;
        fxCtx.lineWidth = p.size;
        fxCtx.lineCap = 'round';
        fxCtx.beginPath();
        fxCtx.moveTo(tailX, tailY);
        fxCtx.lineTo(p.x, p.y);
        fxCtx.stroke();
        fxCtx.globalAlpha = 1;
        return true;
      }

      if (p.kind === 'ember') {
        p.vy += 0.1;
        p.vx *= 0.985;
        const glow = fxCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.2);
        glow.addColorStop(0, `rgba(255, 255, 220, ${p.life * 0.95})`);
        glow.addColorStop(0.4, p.color);
        glow.addColorStop(1, 'transparent');
        fxCtx.globalAlpha = p.life;
        fxCtx.fillStyle = glow;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.globalAlpha = 1;
        return true;
      }

      p.vy += 0.06;
      p.rotation += p.spin;
      fxCtx.save();
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rotation);
      fxCtx.globalAlpha = p.life;

      if (p.glyph) {
        fxCtx.font = `${22 + p.size * 1.4}px system-ui, sans-serif`;
        fxCtx.textAlign = 'center';
        fxCtx.textBaseline = 'middle';
        fxCtx.fillText(p.glyph, 0, 0);
      } else {
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.moveTo(0, -p.size);
        fxCtx.lineTo(p.size * 0.35, 0);
        fxCtx.lineTo(0, p.size);
        fxCtx.lineTo(-p.size * 0.35, 0);
        fxCtx.closePath();
        fxCtx.fill();
      }

      fxCtx.restore();
      return true;
    });
  }

  function tick() {
    if (!running) return;
    time += 0.016;
    hueOffset = (hueOffset + 0.4) % 360;
    drawBackground();
    drawFx();
    raf = requestAnimationFrame(tick);
  }

  function onPointerEnter(event) {
    if (!running) return;
    const rect = canvasEl.getBoundingClientRect();
    pointerInside = true;
    pointerX = event.clientX - rect.left;
    pointerY = event.clientY - rect.top;
    lastPointerX = pointerX;
    lastPointerY = pointerY;
    lastSparkleX = pointerX;
    lastSparkleY = pointerY;
    if (event.pointerType === 'mouse') {
      addFirecrackerBurst(pointerX, pointerY);
    }
  }

  function onPointerLeave() {
    pointerInside = false;
  }

  function onPointerMove(event) {
    if (!running) return;

    const rect = canvasEl.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (pointerInside) {
      addTrailSegment(lastPointerX, lastPointerY, x, y);
    }

    if (event.pointerType === 'mouse') {
      const sparkleDist = Math.hypot(x - lastSparkleX, y - lastSparkleY);
      if (sparkleDist >= CURSOR_SPARKLE_DIST) {
        addFirecrackerBurst(x, y);
        lastSparkleX = x;
        lastSparkleY = y;
      }
    }

    pointerX = x;
    pointerY = y;
    lastPointerX = x;
    lastPointerY = y;
    pointerInside = true;
  }

  function onThemeChange() {
    const next = getTheme();
    if (next !== themeId) {
      themeId = next;
      resetBackground();
    }
  }

  function start() {
    if (running) return;
    running = true;
    resize();
    resetBackground();
    tick();
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    fxParticles = [];
    trailSegments = [];
    pointerInside = false;
    bgCtx.clearRect(0, 0, width, height);
    fxCtx.clearRect(0, 0, width, height);
  }

  function destroy() {
    stop();
    canvasEl.removeEventListener('pointermove', onPointerMove);
    canvasEl.removeEventListener('pointerenter', onPointerEnter);
    canvasEl.removeEventListener('pointerleave', onPointerLeave);
    resizeObserver.disconnect();
  }

  canvasEl.addEventListener('pointermove', onPointerMove);
  canvasEl.addEventListener('pointerenter', onPointerEnter);
  canvasEl.addEventListener('pointerleave', onPointerLeave);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvasEl);

  return {
    start,
    stop,
    destroy,
    celebrate,
    sparkleReveal,
    onThemeChange,
  };
}
