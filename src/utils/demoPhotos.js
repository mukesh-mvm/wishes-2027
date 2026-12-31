/**
 * Generates 3 rich, luxury New Year 2027 sample photos locally via HTML5 Canvas
 * so first-time visitors can instantly preview, customize, and export a real video
 * before uploading their own photos (zero external URLs, zero CORS issues).
 */

function makeStar(ctx, cx, cy, r, color, alpha = 0.9) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.28;
    const angle = (i * Math.PI) / 4;
    const x = cx + Math.cos(angle) * rad;
    const y = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBurst(ctx, cx, cy, radius, color1, color2) {
  ctx.save();
  for (let i = 0; i < 28; i += 1) {
    const angle = (Math.PI * 2 * i) / 28;
    const len = radius * (0.65 + (i % 3) * 0.18);
    const x2 = cx + Math.cos(angle) * len;
    const y2 = cy + Math.sin(angle) * len;
    const g = ctx.createLinearGradient(cx, cy, x2, y2);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.6, i % 2 === 0 ? color1 : color2);
    g.addColorStop(1, '#FFFFFF');
    ctx.strokeStyle = g;
    ctx.lineWidth = i % 2 === 0 ? 3 : 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * (radius * 0.16), cy + Math.sin(angle) * (radius * 0.16));
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}

const DEMO_SCENES = [
  {
    fileName: 'Midnight-Toast-2027.png',
    bg1: '#1a1103',
    bg2: '#09090d',
    glow: 'rgba(255, 215, 0, 0.36)',
    accent1: '#FFD700',
    accent2: '#FDE68A',
    eyebrow: 'CHAPTER ONE • MIDNIGHT',
    title: 'Golden Memories',
    subtitle: 'Here is to every smile we shared in 2026',
  },
  {
    fileName: 'Starlight-Celebration.png',
    bg1: '#0a1430',
    bg2: '#130724',
    glow: 'rgba(56, 189, 248, 0.36)',
    accent1: '#38BDF8',
    accent2: '#E879F9',
    eyebrow: 'CHAPTER TWO • TOGETHER',
    title: 'Unstoppable Dreams',
    subtitle: 'Bigger leaps, brighter nights & bold victories ahead',
  },
  {
    fileName: 'Champagne-New-Year.png',
    bg1: '#230b19',
    bg2: '#09050b',
    glow: 'rgba(249, 168, 212, 0.36)',
    accent1: '#F9A8D4',
    accent2: '#FFD700',
    eyebrow: 'CHAPTER THREE • 2027',
    title: 'Love & New Beginnings',
    subtitle: 'May every sunrise of 2027 feel like pure magic',
  },
];

export async function generateDemoPhotos() {
  const results = [];

  for (let idx = 0; idx < DEMO_SCENES.length; idx += 1) {
    const s = DEMO_SCENES[idx];
    const w = 1280;
    const h = 720;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, s.bg1);
    bg.addColorStop(1, s.bg2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Ambient center glow
    const orb = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.45, 520);
    orb.addColorStop(0, s.glow);
    orb.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = orb;
    ctx.fillRect(0, 0, w, h);

    // Firework accents
    drawBurst(ctx, w * 0.2, h * 0.28, 125, s.accent1, s.accent2);
    drawBurst(ctx, w * 0.8, h * 0.26, 115, s.accent2, s.accent1);

    // Bokeh dust
    for (let i = 0; i < 36; i += 1) {
      const px = ((i * 211 + idx * 73) % (w - 80)) + 40;
      const py = ((i * 157 + idx * 41) % (h - 80)) + 40;
      const r = (i % 5) * 1.8 + 1.5;
      ctx.fillStyle = i % 2 === 0 ? s.accent1 : s.accent2;
      ctx.globalAlpha = 0.18 + (i % 4) * 0.08;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Corner stars
    makeStar(ctx, 130, 140, 14, s.accent2);
    makeStar(ctx, w - 140, 560, 16, s.accent1);
    makeStar(ctx, 210, 570, 10, '#FFFFFF', 0.8);

    // Double editorial frame
    ctx.strokeStyle = `${s.accent1}66`;
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, w - 96, h - 96);

    // Text content
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '600 20px "Space Grotesk", sans-serif';
    ctx.fillStyle = s.accent2;
    ctx.fillText(s.eyebrow, w / 2, h * 0.34);

    ctx.font = 'italic 700 78px "Playfair Display", Georgia, serif';
    ctx.shadowColor = s.glow;
    ctx.shadowBlur = 32;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(s.title, w / 2, h * 0.49);

    ctx.shadowBlur = 0;
    ctx.font = '400 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(s.subtitle, w / 2, h * 0.62);

    // eslint-disable-next-line no-await-in-loop
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 0.95));
    if (!blob) continue;

    const url = URL.createObjectURL(blob);
    // eslint-disable-next-line no-await-in-loop
    const img = await new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.src = url;
    });

    results.push({
      id: `demo-${Date.now()}-${idx}`,
      name: s.fileName,
      size: blob.size,
      url,
      img,
      width: w,
      height: h,
      isDemo: true,
    });
  }

  return results;
}

export const QUICK_MOOD_PRESETS = [
  {
    id: 'classic-gold',
    label: 'Classic Gold',
    emoji: '🥂',
    templateId: 'golden-fireworks',
    trackId: 'midnight-champagne',
    textColor: '#FFD700',
    fontFamily: '"Space Grotesk", system-ui, sans-serif',
  },
  {
    id: 'romantic',
    label: 'Romantic',
    emoji: '❤️',
    templateId: 'romantic-wishes',
    trackId: 'starlight-memories',
    textColor: '#FBCFE8',
    fontFamily: '"Playfair Display", Georgia, serif',
  },
  {
    id: 'neon-party',
    label: 'Neon Party',
    emoji: '⚡',
    templateId: 'neon-2027',
    trackId: 'neon-countdown-pulse',
    textColor: '#7DD3FC',
    fontFamily: '"Space Grotesk", system-ui, sans-serif',
  },
  {
    id: 'royal-gala',
    label: 'Royal Gala',
    emoji: '👑',
    templateId: 'royal-3d',
    trackId: 'golden-fireworks-anthem',
    textColor: '#FDE68A',
    fontFamily: '"Playfair Display", Georgia, serif',
  },
];

export const QUICK_MESSAGE_PRESETS = [
  {
    label: 'Family',
    text: 'Thank you for being my greatest blessing. Wishing our entire family peace, good health, and endless laughter throughout 2027!',
  },
  {
    label: 'Friends',
    text: 'Cheers to wild memories, late-night laughs, and unstoppable wins together! May 2027 be our wildest, happiest year yet!',
  },
  {
    label: 'Partner',
    text: 'Every chapter feels magical with you beside me. Here is to another year of love, adventures, and dreaming together in 2027!',
  },
  {
    label: 'Team',
    text: 'Grateful for everything we built together in 2026. Wishing you inspiring milestones, fresh breakthroughs, and balance in 2027!',
  },
];
