export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;

const SITE_URL = 'babytyping.com';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawBackground(ctx, width, height) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#dbeafe');
  sky.addColorStop(0.45, '#fce7f3');
  sky.addColorStop(1, '#fef3c7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const blobs = [
    { x: 140, y: 220, r: 180, color: 'rgba(251, 191, 36, 0.35)' },
    { x: 920, y: 320, r: 220, color: 'rgba(244, 114, 182, 0.28)' },
    { x: 180, y: 1500, r: 200, color: 'rgba(56, 189, 248, 0.25)' },
    { x: 900, y: 1600, r: 190, color: 'rgba(167, 139, 250, 0.28)' },
  ];

  blobs.forEach(({ x, y, r, color }) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  });

  const confetti = ['#f472b6', '#38bdf8', '#fbbf24', '#4ade80', '#a78bfa', '#fb7185'];
  for (let i = 0; i < 42; i += 1) {
    ctx.fillStyle = confetti[i % confetti.length];
    ctx.globalAlpha = 0.45;
    roundRect(ctx, (i * 97) % width, (i * 131) % height, 14, 14, 4);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawSticker(ctx, emoji, x, y, size, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, 0, 0);
  ctx.restore();
}

function drawStatBlock(ctx, label, value, sublabel, y, cardX, cardW, accent) {
  const rowH = 118;
  roundRect(ctx, cardX, y, cardW, rowH, 28);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = '600 34px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, cardX + 36, y + 46);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 42px system-ui, sans-serif';
  ctx.fillText(value, cardX + cardW - 36, y + 52);

  if (sublabel) {
    ctx.fillStyle = accent;
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.fillText(sublabel, cardX + cardW - 36, y + 92);
  }

  ctx.textAlign = 'left';
}

export function renderReportImage({ keysSmashed, duration, level, tagline }) {
  const width = STORY_WIDTH;
  const height = STORY_HEIGHT;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  drawBackground(ctx, width, height);

  drawSticker(ctx, '🧸', 120, 180, 92, -0.2);
  drawSticker(ctx, '⌨️', 940, 210, 88, 0.15);
  drawSticker(ctx, '🌈', 150, 1680, 84, 0.1);
  drawSticker(ctx, '⭐', 930, 1650, 90, -0.12);
  drawSticker(ctx, '👶', 540, 150, 76, 0);

  const cardX = 72;
  const cardY = 280;
  const cardW = width - 144;
  const cardH = 1180;

  roundRect(ctx, cardX, cardY, cardW, cardH, 48);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  ctx.strokeStyle = '#f472b6';
  ctx.lineWidth = 8;
  ctx.setLineDash([18, 14]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  roundRect(ctx, cardX + 12, cardY + 12, cardW - 24, cardH - 24, 40);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ec4899';
  ctx.font = '800 38px system-ui, sans-serif';
  ctx.fillText('OFFICIAL BABY REPORT', cardX + cardW / 2, cardY + 72);

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 62px "Segoe UI Emoji", "Apple Color Emoji", system-ui, sans-serif';
  ctx.fillText('🎉 Smash Report', cardX + cardW / 2, cardY + 150);

  ctx.fillStyle = '#64748b';
  ctx.font = '500 32px system-ui, sans-serif';
  ctx.fillText('Today’s keyboard adventure', cardX + cardW / 2, cardY + 200);

  const statsX = cardX + 40;
  const statsW = cardW - 80;
  let statY = cardY + 260;

  drawStatBlock(
    ctx,
    'Keys smashed',
    String(keysSmashed),
    keysSmashed === 1 ? 'tap!' : 'taps!',
    statY,
    statsX,
    statsW,
    '#38bdf8',
  );
  statY += 138;

  drawStatBlock(
    ctx,
    'Play time',
    `${duration}s`,
    duration >= 60 ? 'big session!' : 'nice go!',
    statY,
    statsX,
    statsW,
    '#a78bfa',
  );
  statY += 138;

  drawStatBlock(ctx, 'Chaos level', level, null, statY, statsX, statsW, '#f59e0b');
  statY += 150;

  roundRect(ctx, statsX, statY, statsW, 150, 32);
  const badge = ctx.createLinearGradient(statsX, statY, statsX + statsW, statY + 150);
  badge.addColorStop(0, '#fef08a');
  badge.addColorStop(1, '#fbcfe8');
  ctx.fillStyle = badge;
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 40px "Segoe UI Emoji", "Apple Color Emoji", system-ui, sans-serif';
  ctx.fillText(tagline, cardX + cardW / 2, statY + 88);

  const stampY = cardY + cardH - 200;
  ctx.save();
  ctx.translate(cardX + cardW / 2, stampY);
  ctx.rotate(-0.08);
  roundRect(ctx, -220, -56, 440, 112, 24);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#0284c7';
  ctx.font = '800 38px system-ui, sans-serif';
  ctx.fillText('CERTIFIED TODDLER FUN', 0, 14);
  ctx.restore();

  drawSticker(ctx, '✨', cardX + 90, cardY + cardH - 90, 64, 0.2);
  drawSticker(ctx, '🎈', cardX + cardW - 90, cardY + cardH - 90, 64, -0.15);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 52px system-ui, sans-serif';
  ctx.fillText(SITE_URL, width / 2, height - 180);

  ctx.fillStyle = '#64748b';
  ctx.font = '500 30px system-ui, sans-serif';
  ctx.fillText('Share your little one’s smash report', width / 2, height - 120);

  ctx.textAlign = 'left';

  return canvas;
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not create image'));
    }, 'image/png');
  });
}

export async function copyReportImage(session, stats) {
  const canvas = renderReportImage({
    keysSmashed: session.keysSmashed,
    duration: stats.duration,
    level: stats.level,
    tagline: stats.tagline,
  });

  const blob = await canvasToBlob(canvas);

  if (!window.ClipboardItem) {
    throw new Error('Image clipboard not supported in this browser');
  }

  await navigator.clipboard.write([
    new ClipboardItem({ 'image/png': blob }),
  ]);
}
