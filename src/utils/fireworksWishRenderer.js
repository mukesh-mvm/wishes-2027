/**
 * 30-Second Realistic Fireworks + Water Reflection + Viral Word-by-Word Karaoke Wishes Engine.
 * Designed specifically to mirror cinematic night-sky fireworks videos with live water reflections,
 * fan volleys, illuminated smoke clouds, iconic silhouettes, and bold word-highlighted subtitles.
 */

export const FIREWORKS_VIDEO_DURATION = 30; // Exact 30 seconds

export const FIREWORKS_BACKDROPS = [
  {
    id: 'torii-water',
    label: 'Sacred Torii Gate',
    badge: 'Viral Classic',
    desc: 'Iconic silhouette over calm golden mirror water',
    skyTop: '#03040a',
    skyMid: '#0b0e18',
    skyBot: '#1c1814',
    waterTop: '#16130f',
    waterBot: '#050507',
  },
  {
    id: 'waterfront-city',
    label: 'City Skyline',
    badge: 'Grand',
    desc: 'Glowing midnight harbor lights & shimmering river',
    skyTop: '#02040b',
    skyMid: '#090e20',
    skyBot: '#191a26',
    waterTop: '#121520',
    waterBot: '#04050a',
  },
  {
    id: 'golden-fan',
    label: 'Golden Fan Arena',
    badge: 'Showstopper',
    desc: 'Wide symmetrical barge launches over dark ocean',
    skyTop: '#040406',
    skyMid: '#0e0b08',
    skyBot: '#1f170c',
    waterTop: '#18120a',
    waterBot: '#040302',
  },
  {
    id: 'midnight-mirror',
    label: 'Midnight Mirror',
    badge: 'Minimal',
    desc: 'Pure starlit sky & ultra-crisp firework reflections',
    skyTop: '#020309',
    skyMid: '#060814',
    skyBot: '#10121e',
    waterTop: '#0b0d17',
    waterBot: '#020306',
  },
];

export const HIGHLIGHT_THEMES = [
  { id: 'cyan', label: 'Neon Cyan', bg: '#22D3EE', text: '#041219', glow: 'rgba(34, 211, 238, 0.7)' },
  { id: 'gold', label: 'Champagne Gold', bg: '#FFD700', text: '#140E02', glow: 'rgba(255, 215, 0, 0.72)' },
  { id: 'rose', label: 'Electric Rose', bg: '#FB7185', text: '#FFFFFF', glow: 'rgba(251, 113, 133, 0.72)' },
  { id: 'emerald', label: 'Emerald Mint', bg: '#34D399', text: '#041A12', glow: 'rgba(52, 211, 153, 0.72)' },
  { id: 'violet', label: 'Aurora Violet', bg: '#C084FC', text: '#12061E', glow: 'rgba(192, 132, 252, 0.72)' },
];

export const KARAOKE_WISH_PRESETS = [
  {
    id: 'classic',
    label: '✨ Classic 2027',
    lines: [
      'GOODBYE TO 2026',
      'WELCOME TO 2027',
      'MAY THIS NEW YEAR SHINE BRIGHT',
      'ENDLESS HAPPINESS AND SUCCESS',
      'LOVE, PEACE, AND MAGIC',
      'HAPPY NEW YEAR 2027',
    ],
  },
  {
    id: 'hindi',
    label: '🇮🇳 Hindi / Hinglish',
    lines: [
      'ALVIDA 2026 KI YAADEIN',
      'SWAGAT HAI 2027 KA',
      'KHUSHIYON SE BHARA HO SAAL',
      'HAR SAPNA SACH HO AAPKA',
      'PYAAR AUR KAMYAABI MILE',
      'HAPPY NEW YEAR 2027',
    ],
  },
  {
    id: 'friends',
    label: '🎉 Friends',
    lines: [
      'CHEERS TO OUR CRAZY MEMORIES',
      'GOODBYE 2026 LEGENDS',
      'NOW WATCH US OWN 2027',
      'BIGGER LAUGHS BIGGER DREAMS',
      'ALWAYS GOT EACH OTHER',
      'HAPPY NEW YEAR BESTIES',
    ],
  },
  {
    id: 'family',
    label: '❤️ Family',
    lines: [
      'FOREVER GRATEFUL FOR YOU',
      'BLESSINGS FOR OUR HOME',
      'GOOD HEALTH AND WARMTH',
      'LAUGHTER AROUND EVERY TABLE',
      'LOVE GROWS STRONGER IN 2027',
      'HAPPY NEW YEAR FAMILY',
    ],
  },
  {
    id: 'partner',
    label: '💕 Love',
    lines: [
      'MY FAVORITE PART OF 2026',
      'WAS EVERY MOMENT WITH YOU',
      'HERE IS TO FOREVER IN 2027',
      'MORE ADVENTURES HAND IN HAND',
      'YOU ARE MY BRIGHTEST STAR',
      'HAPPY NEW YEAR MY LOVE',
    ],
  },
];

function seededRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(v) {
  return 1 - Math.pow(1 - clamp01(v), 3);
}

const SHELL_PALETTES = [
  ['#FFE082', '#FFB700', '#FFD700', '#FFF8E1'], // Gold Willow
  ['#6EE7B7', '#FFD700', '#FDE68A', '#FFFFFF'], // Emerald & Gold
  ['#F9A8D4', '#FB7185', '#FFE082', '#FFFFFF'], // Rose Gold Peony
  ['#7DD3FC', '#C084FC', '#FDE68A', '#FFFFFF'], // Cyan Violet
  ['#FBBF24', '#F97316', '#FFFFFF', '#FDE68A'], // Ember Gold
  ['#E2E8F0', '#FDE68A', '#FFFFFF', '#93C5FD'], // Champagne Silver
];

// Carefully choreographed 30-second firework show cues
function buildChoreography() {
  const shells = [];
  let idx = 0;

  const add = (birth, nx, ny, radius, paletteIdx, style = 'chrysanthemum') => {
    shells.push({ id: idx++, birth, nx, ny, radius, palette: SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length], style });
  };

  // ACT 1 (0–6s): Dramatic golden willows & emerald/gold blooms
  add(0.2, 0.28, 0.34, 0.24, 0, 'willow');
  add(0.9, 0.72, 0.3, 0.22, 1, 'chrysanthemum');
  add(2.0, 0.5, 0.26, 0.28, 0, 'willow');
  add(3.2, 0.22, 0.38, 0.21, 2, 'peony');
  add(3.8, 0.78, 0.36, 0.21, 0, 'willow');
  add(4.8, 0.44, 0.32, 0.25, 1, 'chrysanthemum');
  add(5.3, 0.62, 0.28, 0.22, 4, 'willow');

  // ACT 2 (6–12s): Symmetrical Golden Fan Finale Volley!
  for (let i = 0; i < 7; i += 1) {
    const spread = 0.16 + (i / 6) * 0.68;
    add(6.6 + i * 0.22, spread, 0.42 - Math.abs(i - 3) * 0.03, 0.16, 0, 'willow');
  }
  add(8.2, 0.34, 0.28, 0.24, 5, 'peony');
  add(8.8, 0.66, 0.26, 0.25, 2, 'peony');
  add(9.8, 0.5, 0.24, 0.3, 0, 'chrysanthemum');
  add(10.8, 0.24, 0.33, 0.22, 3, 'peony');
  add(11.3, 0.76, 0.31, 0.22, 4, 'willow');

  // ACT 3 (12–20s): Vibrant Multi-color Peony & Ring Celebration
  add(12.2, 0.52, 0.28, 0.27, 2, 'chrysanthemum');
  add(13.4, 0.28, 0.34, 0.23, 3, 'peony');
  add(14.1, 0.72, 0.29, 0.24, 0, 'willow');
  add(15.2, 0.42, 0.25, 0.26, 1, 'chrysanthemum');
  add(16.0, 0.64, 0.35, 0.22, 5, 'peony');
  add(17.1, 0.2, 0.31, 0.23, 4, 'willow');
  add(17.8, 0.8, 0.3, 0.24, 2, 'chrysanthemum');
  add(18.7, 0.5, 0.23, 0.31, 0, 'willow');

  // ACT 4 (20–26s): Majestic Show Behind "2027"
  add(20.1, 0.2, 0.28, 0.24, 0, 'willow');
  add(20.4, 0.8, 0.28, 0.24, 0, 'willow');
  add(21.6, 0.35, 0.22, 0.23, 3, 'peony');
  add(22.1, 0.65, 0.22, 0.23, 2, 'peony');
  add(23.2, 0.5, 0.24, 0.29, 5, 'chrysanthemum');
  add(24.4, 0.25, 0.34, 0.22, 1, 'willow');
  add(24.9, 0.75, 0.34, 0.22, 4, 'willow');

  // ACT 5 (26–30s): GRAND FINALE BARRAGE
  for (let i = 0; i < 9; i += 1) {
    const spread = 0.1 + (i / 8) * 0.8;
    add(25.8 + i * 0.18, spread, 0.22 + (i % 3) * 0.08, 0.24 + (i % 2) * 0.06, i, i % 2 === 0 ? 'willow' : 'chrysanthemum');
  }
  add(27.6, 0.3, 0.25, 0.28, 0, 'willow');
  add(27.8, 0.7, 0.25, 0.28, 0, 'willow');
  add(28.2, 0.5, 0.2, 0.34, 5, 'chrysanthemum');

  return shells;
}

const CHOREOGRAPHY = buildChoreography();

function drawStars(ctx, w, horizonY, t) {
  ctx.save();
  for (let i = 0; i < 85; i += 1) {
    const sx = seededRandom(i * 7.1 + 3) * w;
    const sy = seededRandom(i * 11.9 + 5) * (horizonY * 0.82);
    const r = 0.6 + seededRandom(i * 3.7) * 1.3;
    const twinkle = 0.3 + (Math.sin(t * 2.2 + i * 1.9) * 0.5 + 0.5) * 0.6;
    ctx.globalAlpha = twinkle * 0.75;
    ctx.fillStyle = i % 5 === 0 ? '#FFE082' : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFanRays(ctx, w, horizonY, t) {
  // Dramatic rising golden fan launch jets between 5.8s and 8.2s AND during finale 25.5–28.2s
  const showFirst = t >= 5.6 && t <= 8.2;
  const showFinale = t >= 25.4 && t <= 28.0;
  if (!showFirst && !showFinale) return;

  const localT = showFirst ? (t - 5.6) / 2.6 : (t - 25.4) / 2.6;
  const alpha = localT < 0.2 ? localT / 0.2 : localT > 0.75 ? (1 - localT) / 0.25 : 1;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = clamp01(alpha) * 0.78;
  const originX = w * 0.5;
  const originY = horizonY - 2;
  const rays = 15;
  for (let i = 0; i < rays; i += 1) {
    const spread = (i / (rays - 1) - 0.5) * 1.48; // wide dramatic fan angle
    const len = horizonY * (0.46 + (1 - Math.abs(spread)) * 0.28) * Math.min(1, localT * 2.1);
    const ex = originX + Math.sin(spread) * len * 1.15;
    const ey = originY - Math.cos(spread) * len * 0.85;

    const grad = ctx.createLinearGradient(originX, originY, ex, ey);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.25, '#FFD700');
    grad.addColorStop(0.85, 'rgba(255, 183, 0, 0.35)');
    grad.addColorStop(1, 'rgba(255, 183, 0, 0)');

    ctx.strokeStyle = grad;
    ctx.lineWidth = i % 2 === 0 ? 4.5 : 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.quadraticCurveTo(originX + Math.sin(spread) * len * 0.45, originY - len * 0.55, ex, ey);
    ctx.stroke();
  }
  ctx.restore();
}

function drawShellBurst(ctx, cx, cy, localT, radius, palette, style, seed, reflectionMode = false) {
  const maxLife = style === 'willow' ? 2.95 : 2.35;
  if (localT < 0 || localT > maxLife) return;

  // Smoke illumination cloud glow
  const p = clamp01(localT / maxLife);
  const ease = 1 - Math.pow(1 - p, style === 'willow' ? 2.3 : 2.8);
  const alpha = p < 0.08 ? p / 0.08 : Math.pow(1 - (p - 0.08) / 0.92, style === 'willow' ? 1.15 : 1.45);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Soft warm atmospheric glow behind explosion
  const smokeR = radius * (0.75 + p * 0.55);
  const smoke = ctx.createRadialGradient(cx, cy, 0, cx, cy, smokeR);
  smoke.addColorStop(0, `${palette[0]}${reflectionMode ? '1F' : '38'}`);
  smoke.addColorStop(0.45, `${palette[1]}${reflectionMode ? '10' : '1B'}`);
  smoke.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = smoke;
  ctx.beginPath();
  ctx.arc(cx, cy, smokeR, 0, Math.PI * 2);
  ctx.fill();

  const rayCount = reflectionMode ? 24 : style === 'willow' ? 46 : 40;
  for (let i = 0; i < rayCount; i += 1) {
    const angle = (Math.PI * 2 * i) / rayCount + (seededRandom(seed + i * 1.7) - 0.5) * 0.16;
    const speed = 0.45 + seededRandom(seed + i * 3.1) * 0.68;
    const gravity = style === 'willow' ? 0.68 : 0.34;
    const drop = p * p * radius * gravity * (reflectionMode ? -1 : 1);

    const curR = radius * ease * speed;
    const trailLen = style === 'willow' ? 0.38 : 0.24;
    const prevR = Math.max(0, curR - radius * trailLen * (1 - p * 0.45));

    const x1 = cx + Math.cos(angle) * prevR;
    const y1 = cy + Math.sin(angle) * prevR + drop * 0.55;
    const x2 = cx + Math.cos(angle) * curR;
    const y2 = cy + Math.sin(angle) * curR + drop;

    const col = palette[i % palette.length];
    const lg = ctx.createLinearGradient(x1, y1, x2, y2);
    lg.addColorStop(0, 'rgba(255,255,255,0)');
    lg.addColorStop(0.65, col);
    lg.addColorStop(1, '#FFFFFF');

    const shimmer = p > 0.55 ? 0.55 + Math.abs(Math.sin(localT * 18 + i)) * 0.45 : 1;
    ctx.globalAlpha = alpha * shimmer * (reflectionMode ? 0.32 : 0.92);
    ctx.strokeStyle = lg;
    ctx.lineWidth = i % 3 === 0 ? 2.6 : 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    if (!reflectionMode) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x2, y2, i % 3 === 0 ? 2.4 : 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawToriiSilhouette(ctx, w, horizonY) {
  const cx = w * 0.5;
  const h = horizonY * 0.42;
  const topW = h * 1.48;
  const pillarSpread = h * 0.44;
  const pillarW = Math.max(10, h * 0.085);

  ctx.save();
  ctx.fillStyle = '#070606';

  // Left & right main pillars
  ctx.fillRect(cx - pillarSpread - pillarW / 2, horizonY - h * 0.88, pillarW, h * 0.92);
  ctx.fillRect(cx + pillarSpread - pillarW / 2, horizonY - h * 0.88, pillarW, h * 0.92);

  // Subtle side legs
  ctx.fillRect(cx - pillarSpread * 1.24, horizonY - h * 0.38, pillarW * 0.48, h * 0.4);
  ctx.fillRect(cx + pillarSpread * 1.24 - pillarW * 0.48, horizonY - h * 0.38, pillarW * 0.48, h * 0.4);

  // Lower crossbeam (nuki)
  ctx.fillRect(cx - topW * 0.43, horizonY - h * 0.68, topW * 0.86, pillarW * 0.72);

  // Upper curved lintel (kasagi)
  ctx.beginPath();
  ctx.moveTo(cx - topW * 0.54, horizonY - h * 0.96);
  ctx.quadraticCurveTo(cx, horizonY - h * 0.84, cx + topW * 0.54, horizonY - h * 0.96);
  ctx.lineTo(cx + topW * 0.5, horizonY - h * 0.82);
  ctx.quadraticCurveTo(cx, horizonY - h * 0.74, cx - topW * 0.5, horizonY - h * 0.82);
  ctx.closePath();
  ctx.fill();

  // Center nameplate tablet
  ctx.fillRect(cx - pillarW * 0.72, horizonY - h * 0.84, pillarW * 1.44, h * 0.21);
  ctx.restore();
}

function drawCitySkyline(ctx, w, horizonY) {
  ctx.save();
  ctx.fillStyle = '#06070d';
  const count = 32;
  const bw = w / count;
  for (let i = 0; i < count; i += 1) {
    const bh = 18 + seededRandom(i * 19.1 + 2) * (horizonY * 0.22);
    const x = i * bw;
    ctx.fillRect(x, horizonY - bh, bw + 1, bh + 4);

    // Warm distant skyline window lights
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 224, 130, 0.45)' : 'rgba(255, 255, 255, 0.28)';
    for (let wy = 6; wy < bh - 6; wy += 9) {
      if (seededRandom(i * 7 + wy) > 0.52) {
        ctx.fillRect(x + 4, horizonY - wy, 2.5, 2.5);
      }
      if (seededRandom(i * 13 + wy) > 0.6) {
        ctx.fillRect(x + bw * 0.55, horizonY - wy, 2.5, 2.5);
      }
    }
    ctx.fillStyle = '#06070d';
  }
  ctx.restore();
}

function drawWaterRipples(ctx, w, h, horizonY, t) {
  ctx.save();
  // Horizon gleaming line
  const hg = ctx.createLinearGradient(0, 0, w, 0);
  hg.addColorStop(0, 'rgba(255, 215, 0, 0.05)');
  hg.addColorStop(0.5, 'rgba(255, 235, 170, 0.35)');
  hg.addColorStop(1, 'rgba(255, 215, 0, 0.05)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, horizonY - 1, w, 2);

  // Subtle horizontal shimmer waves across the water surface
  for (let i = 0; i < 28; i += 1) {
    const wy = horizonY + 8 + ((i * (h - horizonY)) / 28);
    const waveLen = 30 + (i % 5) * 28;
    const wx = ((seededRandom(i * 17.3) * w + Math.sin(t * 1.4 + i) * 18) % w);
    ctx.globalAlpha = 0.08 + (i % 3) * 0.04;
    ctx.fillStyle = i % 2 === 0 ? '#FFE082' : '#FFFFFF';
    ctx.fillRect(wx, wy, waveLen, 1.5);
  }
  ctx.restore();
}

function drawGolden2027Overlay(ctx, w, h, horizonY, t) {
  // Dramatic massive 3D golden "2027" appears from 19.6s to 26.2s & softly returns in final 2.5s
  let alpha = 0;
  if (t >= 19.4 && t <= 26.4) {
    const lt = t - 19.4;
    alpha = lt < 1.1 ? easeOutCubic(lt / 1.1) : lt > 5.8 ? (7.0 - lt) / 1.2 : 1;
  } else if (t >= 27.6) {
    alpha = easeOutCubic((t - 27.6) / 1.2);
  }
  if (alpha <= 0.01) return;

  const isPortrait = h > w;
  const fontSize = Math.floor(isPortrait ? w * 0.32 : h * 0.3);
  const cy = horizonY * 0.62;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${fontSize}px "Space Grotesk", system-ui, sans-serif`;

  // 3D depth extrusion
  for (let i = 10; i >= 1; i -= 1) {
    ctx.fillStyle = `rgba(92, 58, 8, ${0.14 + (1 - i / 10) * 0.25})`;
    ctx.fillText('2027', w / 2 + i * 0.8, cy + i * 1.3);
  }

  ctx.shadowColor = 'rgba(255, 215, 0, 0.72)';
  ctx.shadowBlur = 42;
  const g = ctx.createLinearGradient(0, cy - fontSize * 0.5, 0, cy + fontSize * 0.5);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.32, '#FFF3B0');
  g.addColorStop(0.62, '#FFD700');
  g.addColorStop(1, '#D4AF37');
  ctx.fillStyle = g;
  ctx.fillText('2027', w / 2, cy);
  ctx.restore();
}

/**
 * Renders the viral word-by-word karaoke highlighted wish subtitle at the bottom!
 * Example: "GOODBYE TO [2026]" where the active word pops inside a glowing neon pill.
 */
function drawKaraokeSubtitle(ctx, w, h, lines, t, highlightTheme, fontFamily) {
  const cleanLines = (lines || []).map((l) => l.trim()).filter(Boolean);
  if (!cleanLines.length) return;

  const totalDur = FIREWORKS_VIDEO_DURATION;
  const perLine = totalDur / cleanLines.length;
  const lineIdx = Math.min(cleanLines.length - 1, Math.floor(t / perLine));
  const lineLocalT = t - lineIdx * perLine;
  const lineP = clamp01(lineLocalT / perLine);

  const lineFade = lineP < 0.08 ? lineP / 0.08 : lineP > 0.92 ? (1 - lineP) / 0.08 : 1;
  const words = cleanLines[lineIdx].toUpperCase().split(/\s+/).filter(Boolean);
  if (!words.length) return;

  const activeWordIdx = Math.min(words.length - 1, Math.floor(lineP * words.length * 1.05));
  const wordLocalP = clamp01((lineP * words.length * 1.05) - activeWordIdx);
  const popScale = wordLocalP < 0.18 ? 0.92 + easeOutCubic(wordLocalP / 0.18) * 0.14 : 1.06 - Math.min(0.06, (wordLocalP - 0.18) * 0.2);

  const isPortrait = h > w;
  let fontSize = isPortrait ? 38 : 48;
  ctx.font = `800 ${fontSize}px ${fontFamily}`;

  // Dynamically shrink slightly so long wish lines always fit nicely on one clean row
  const spaceW = fontSize * 0.34;
  const maxRowW = w * 0.88;
  let widths = words.map((word) => ctx.measureText(word).width);
  let totalW = widths.reduce((a, b) => a + b, 0) + spaceW * (words.length - 1);
  while (totalW > maxRowW && fontSize > 22) {
    fontSize -= 2;
    ctx.font = `800 ${fontSize}px ${fontFamily}`;
    widths = words.map((word) => ctx.measureText(word).width);
    totalW = widths.reduce((a, b) => a + b, 0) + spaceW * (words.length - 1);
  }

  const baseY = h * (isPortrait ? 0.82 : 0.845);
  let cursorX = (w - totalW) / 2;

  ctx.save();
  ctx.globalAlpha = clamp01(lineFade);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${fontSize}px ${fontFamily}`;

  words.forEach((word, i) => {
    const ww = widths[i];
    const cx = cursorX + ww / 2;
    const isActive = i === activeWordIdx;

    if (isActive) {
      ctx.save();
      ctx.translate(cx, baseY);
      ctx.scale(popScale, popScale);

      const padX = fontSize * 0.26;
      const padY = fontSize * 0.14;
      const boxW = ww + padX * 2;
      const boxH = fontSize + padY * 2;

      // Glowing rounded highlight pill (just like the reference video!)
      ctx.shadowColor = highlightTheme.glow;
      ctx.shadowBlur = 24;
      ctx.fillStyle = highlightTheme.bg;
      ctx.beginPath();
      const r = 10;
      ctx.moveTo(-boxW / 2 + r, -boxH / 2);
      ctx.lineTo(boxW / 2 - r, -boxH / 2);
      ctx.quadraticCurveTo(boxW / 2, -boxH / 2, boxW / 2, -boxH / 2 + r);
      ctx.lineTo(boxW / 2, boxH / 2 - r);
      ctx.quadraticCurveTo(boxW / 2, boxH / 2, boxW / 2 - r, boxH / 2);
      ctx.lineTo(-boxW / 2 + r, boxH / 2);
      ctx.quadraticCurveTo(-boxW / 2, boxH / 2, -boxW / 2, boxH / 2 - r);
      ctx.lineTo(-boxW / 2, -boxH / 2 + r);
      ctx.quadraticCurveTo(-boxW / 2, -boxH / 2, -boxW / 2 + r, -boxH / 2);
      ctx.closePath();
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = highlightTheme.text;
      ctx.fillText(word, 0, 1);
      ctx.restore();
    } else {
      ctx.save();
      ctx.lineWidth = Math.max(3, fontSize * 0.12);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.lineJoin = 'round';
      ctx.strokeText(word, cx, baseY);
      ctx.fillStyle = i < activeWordIdx ? '#FFFFFF' : 'rgba(255,255,255,0.88)';
      ctx.fillText(word, cx, baseY);
      ctx.restore();
    }

    cursorX += ww + spaceW;
  });

  ctx.restore();
}

export function renderFireworksWishFrame({
  ctx,
  width,
  height,
  t,
  backdrop,
  highlightTheme,
  fontFamily,
  lines,
  badgeText,
}) {
  const safeT = Math.max(0, Math.min(FIREWORKS_VIDEO_DURATION, t));
  const horizonY = height * (height > width ? 0.65 : 0.71);

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // 1. Night Sky Gradient
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, backdrop.skyTop);
  sky.addColorStop(0.55, backdrop.skyMid);
  sky.addColorStop(1, backdrop.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizonY + 2);

  // 2. Water Surface Base Gradient
  const water = ctx.createLinearGradient(0, horizonY, 0, height);
  water.addColorStop(0, backdrop.waterTop);
  water.addColorStop(1, backdrop.waterBot);
  ctx.fillStyle = water;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // 3. Twinkling Stars in upper sky
  drawStars(ctx, width, horizonY, safeT);

  // 4. Dramatic Fan Volley Jets
  drawFanRays(ctx, width, horizonY, safeT);

  // 5. Sky Fireworks + Real Water Reflections!
  for (let i = 0; i < CHOREOGRAPHY.length; i += 1) {
    const shell = CHOREOGRAPHY[i];
    const localT = safeT - shell.birth;
    if (localT < 0 || localT > 3.0) continue;

    const sx = width * shell.nx;
    const sy = horizonY * (shell.ny / 0.71);
    const radius = Math.min(width, height) * shell.radius;

    // Real sky burst
    drawShellBurst(ctx, sx, sy, localT, radius, shell.palette, shell.style, shell.id * 91, false);

    // Real inverted mirror reflection on the water below!
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizonY, width, height - horizonY);
    ctx.clip();
    const ry = horizonY + (horizonY - sy) * 0.42;
    drawShellBurst(ctx, sx, ry, localT, radius * 0.85, shell.palette, shell.style, shell.id * 91, true);
    ctx.restore();
  }

  // 6. Iconic Horizon Silhouette
  if (backdrop.id === 'torii-water') {
    drawToriiSilhouette(ctx, width, horizonY);
  } else if (backdrop.id === 'waterfront-city') {
    drawCitySkyline(ctx, width, horizonY);
  }

  // 7. Water shimmer ripples & horizon glint
  drawWaterRipples(ctx, width, height, horizonY, safeT);

  // 8. Soft cinematic bottom gradient so karaoke lyrics pop clearly
  const leg = ctx.createLinearGradient(0, height * 0.68, 0, height);
  leg.addColorStop(0, 'rgba(0,0,0,0)');
  leg.addColorStop(1, 'rgba(0,0,0,0.72)');
  ctx.fillStyle = leg;
  ctx.fillRect(0, height * 0.68, width, height * 0.32);

  // 9. Massive golden 3D "2027" showcase near climax & finale
  drawGolden2027Overlay(ctx, width, height, horizonY, safeT);

  // 10. Optional elegant top-left label badge (sender / brand / Happy New Year 2027)
  if (badgeText?.trim()) {
    ctx.save();
    ctx.font = '700 20px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(255, 243, 176, 0.92)';
    ctx.fillText(`✨ ${badgeText.trim()}`, width * 0.04, height * 0.065);
    ctx.restore();
  }

  // 11. Subtle thin gold time progress bar along bottom edge
  const barPct = clamp01(safeT / FIREWORKS_VIDEO_DURATION);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(0, height - 4, width, 4);
  ctx.fillStyle = highlightTheme.bg;
  ctx.fillRect(0, height - 4, width * barPct, 4);

  // 12. Bold viral karaoke word-by-word highlighted wishes text!
  drawKaraokeSubtitle(ctx, width, height, lines, safeT, highlightTheme, fontFamily);

  ctx.restore();
}
