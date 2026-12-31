/**
 * Deterministic Canvas 2D Cinematic Video Scene Engine for New Year 2027 Video Wishes.
 * Renders identical, frame-accurate visuals for both live preview and MediaRecorder export.
 */

function seededRandom(seed) {
  let x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

function easeInOutQuad(t) {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function clamp01(t) {
  return Math.max(0, Math.min(1, t));
}

export function computeVideoTimeline(photoCount) {
  const safeCount = Math.max(1, photoCount);
  const openingDur = 4.5; // GOODBYE 2026 -> WELCOME 2027
  const celebrationDur = 4.5; // Massive 3D golden 2027 + fireworks
  // Keep total video crisp & engaging: ~3.2s per photo for few photos, down to ~2.4s for 15 photos
  const photoDur = safeCount <= 5 ? 3.4 : safeCount <= 10 ? 2.8 : 2.3;
  const slideshowDur = safeCount * photoDur;
  const finalDur = 5.2; // HAPPY NEW YEAR 2027 + personalized wish + Made with love

  const totalDuration = openingDur + celebrationDur + slideshowDur + finalDur;

  return {
    openingStart: 0,
    openingEnd: openingDur,
    celebrationStart: openingDur,
    celebrationEnd: openingDur + celebrationDur,
    slideshowStart: openingDur + celebrationDur,
    slideshowEnd: openingDur + celebrationDur + slideshowDur,
    finalStart: openingDur + celebrationDur + slideshowDur,
    finalEnd: totalDuration,
    photoDur,
    photoCount: safeCount,
    totalDuration,
  };
}

export function getSceneLabel(t, timeline) {
  if (t < timeline.openingEnd) return 'Opening Scene • Goodbye 2026';
  if (t < timeline.celebrationEnd) return 'Celebration Scene • 3D 2027 Fireworks';
  if (t < timeline.slideshowEnd) {
    const idx = Math.min(
      timeline.photoCount,
      Math.floor((t - timeline.slideshowStart) / timeline.photoDur) + 1
    );
    return `Photo Slideshow • Photo ${idx} of ${timeline.photoCount}`;
  }
  return 'Final Scene • Happy New Year 2027';
}

function wrapText(ctx, text, maxWidth) {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let current = '';
  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawSparkleStar(ctx, cx, cy, r, color, alpha = 1) {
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

function drawBackground(ctx, w, h, template, t) {
  const grad = ctx.createLinearGradient(0, 0, w * 0.3, h);
  grad.addColorStop(0, template.bgTop);
  grad.addColorStop(0.55, template.bgMid);
  grad.addColorStop(1, template.bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Slowly breathing ambient aurora glow orbs
  const pulse = Math.sin(t * 0.9) * 0.08 + 1;
  const g1 = ctx.createRadialGradient(
    w * (0.22 + Math.sin(t * 0.25) * 0.05),
    h * 0.24,
    10,
    w * 0.22,
    h * 0.24,
    Math.max(w, h) * 0.45 * pulse
  );
  g1.addColorStop(0, template.glowColor);
  g1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  const g2 = ctx.createRadialGradient(
    w * (0.8 + Math.cos(t * 0.2) * 0.05),
    h * 0.78,
    10,
    w * 0.8,
    h * 0.78,
    Math.max(w, h) * 0.42
  );
  g2.addColorStop(0, `${template.secondaryGold}28`);
  g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);
}

function drawFloatingParticles(ctx, w, h, template, t, count = 70, alphaScale = 1) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const sx = seededRandom(i * 3.1 + 1);
    const sy = seededRandom(i * 7.3 + 2);
    const sp = 0.025 + seededRandom(i * 5.9 + 3) * 0.06;
    const size = 1.4 + seededRandom(i * 11.7 + 4) * (template.particleStyle === 'bokeh-diamond' ? 5.2 : 3.2);

    const x = ((sx + Math.sin(t * 0.6 + i) * 0.025) % 1) * w;
    const y = (((sy - t * sp) % 1) + 1) % 1 * h;
    const twinkle = 0.35 + (Math.sin(t * 2.8 + i * 1.7) * 0.5 + 0.5) * 0.65;
    const color =
      i % 3 === 0 ? template.primaryGold : i % 3 === 1 ? template.secondaryGold : '#FFFFFF';

    ctx.globalAlpha = twinkle * 0.78 * alphaScale;

    if (template.particleStyle === 'rose-hearts' && i % 6 === 0) {
      drawSparkleStar(ctx, x, y, size * 2.2, '#FBCFE8', twinkle * 0.75 * alphaScale);
    } else if (template.particleStyle === 'bokeh-diamond' && i % 4 === 0) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, size * 1.8, 0, Math.PI * 2);
      ctx.globalAlpha = twinkle * 0.22 * alphaScale;
      ctx.fill();
    } else {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawFireworkBurstAt(ctx, cx, cy, localT, radius, palette, seed) {
  if (localT < 0 || localT > 2.35) return;
  const p = clamp01(localT / 2.2);
  const ease = 1 - Math.pow(1 - p, 2.7);
  const alpha = p < 0.12 ? p / 0.12 : Math.pow(1 - (p - 0.12) / 0.88, 1.35);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Core bloom flash
  if (p < 0.28) {
    const fAlpha = (1 - p / 0.28) * 0.65;
    const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.62);
    fg.addColorStop(0, `rgba(255,255,255,${fAlpha})`);
    fg.addColorStop(0.45, `${palette[0]}66`);
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }

  const rayCount = 38;
  for (let i = 0; i < rayCount; i += 1) {
    const angle = (Math.PI * 2 * i) / rayCount + (seededRandom(seed + i) - 0.5) * 0.16;
    const speedScale = 0.52 + seededRandom(seed + i * 2.3) * 0.65;
    const gravityDrop = p * p * radius * 0.42;

    const curR = radius * ease * speedScale;
    const prevR = Math.max(0, curR - radius * (0.24 * (1 - p * 0.6)));

    const x1 = cx + Math.cos(angle) * prevR;
    const y1 = cy + Math.sin(angle) * prevR + gravityDrop * 0.65;
    const x2 = cx + Math.cos(angle) * curR;
    const y2 = cy + Math.sin(angle) * curR + gravityDrop;

    const col = palette[i % palette.length];
    const lineGrad = ctx.createLinearGradient(x1, y1, x2, y2);
    lineGrad.addColorStop(0, 'rgba(255,255,255,0)');
    lineGrad.addColorStop(0.65, col);
    lineGrad.addColorStop(1, '#FFFFFF');

    ctx.globalAlpha = alpha * (0.72 + seededRandom(seed + i * 4.1) * 0.28);
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = i % 3 === 0 ? 3.2 : 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Glowing spark tip
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x2, y2, i % 3 === 0 ? 3.4 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Secondary inner ring for grand look
  const innerCount = 18;
  for (let i = 0; i < innerCount; i += 1) {
    const angle = (Math.PI * 2 * i) / innerCount + 0.14;
    const innerR = radius * 0.54 * ease;
    const gx = cx + Math.cos(angle) * innerR;
    const gy = cy + Math.sin(angle) * innerR + p * p * radius * 0.25;
    ctx.globalAlpha = alpha * 0.85;
    ctx.fillStyle = palette[(i + 1) % palette.length];
    ctx.beginPath();
    ctx.arc(gx, gy, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawFireworkShow(ctx, w, h, template, t, intensity = 1) {
  const interval = intensity > 1.2 ? 0.52 : 0.78;
  const maxIndex = Math.floor(t / interval) + 1;
  const startIdx = Math.max(0, maxIndex - 5);

  for (let idx = startIdx; idx <= maxIndex; idx += 1) {
    const birth = idx * interval;
    const localT = t - birth;
    if (localT < 0 || localT > 2.35) continue;

    const rx = 0.12 + seededRandom(idx * 17.3 + 5) * 0.76;
    const ry = 0.14 + seededRandom(idx * 29.1 + 9) * 0.44;
    const radius = Math.min(w, h) * (0.2 + seededRandom(idx * 43.7) * 0.14) * Math.min(intensity, 1.2);
    const palette = template.fireworkPalettes[idx % template.fireworkPalettes.length];

    drawFireworkBurstAt(ctx, w * rx, h * ry, localT, radius, palette, idx * 97);
  }
}

function draw3DYear2027(ctx, w, h, template, localT, alpha = 1, scale = 1) {
  const isPortrait = h > w;
  const fontSize = Math.floor((isPortrait ? w * 0.34 : h * 0.38) * scale);
  const cx = w / 2;
  const cy = h * (isPortrait ? 0.48 : 0.5);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `700 ${fontSize}px "Space Grotesk", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Extruded 3D golden bevel layers
  const layers = 14;
  for (let i = layers; i >= 1; i -= 1) {
    const shade = 0.12 + (1 - i / layers) * 0.35;
    ctx.fillStyle = i > 8 ? `rgba(60, 38, 6, ${shade})` : `rgba(180, 128, 18, ${shade + 0.12})`;
    ctx.fillText('2027', cx + i * 0.9, cy + i * 1.45);
  }

  // Outer golden bloom glow
  ctx.shadowColor = template.primaryGold;
  ctx.shadowBlur = Math.max(36, fontSize * 0.28);

  // Main face metallic gold gradient
  const grad = ctx.createLinearGradient(cx, cy - fontSize * 0.55, cx, cy + fontSize * 0.55);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.24, '#FFF3B0');
  grad.addColorStop(0.5, template.primaryGold);
  grad.addColorStop(0.76, template.secondaryGold);
  grad.addColorStop(1, template.accent);
  ctx.fillStyle = grad;
  ctx.fillText('2027', cx, cy);

  // Sweeping specular glint across the numbers
  ctx.shadowBlur = 0;
  const shineX = cx - fontSize * 2.1 + ((localT * 0.48) % 1.4) * fontSize * 3.1;
  const shineGrad = ctx.createLinearGradient(shineX - 80, cy - 80, shineX + 80, cy + 80);
  shineGrad.addColorStop(0, 'rgba(255,255,255,0)');
  shineGrad.addColorStop(0.5, 'rgba(255,255,255,0.62)');
  shineGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shineGrad;
  ctx.fillText('2027', cx, cy);

  ctx.restore();
}

function drawLuxuryFrame(ctx, w, h, template, alpha = 0.75) {
  const pad = Math.min(w, h) * 0.04;
  ctx.save();
  ctx.globalAlpha = alpha;
  const frameGrad = ctx.createLinearGradient(pad, pad, w - pad, h - pad);
  frameGrad.addColorStop(0, template.primaryGold);
  frameGrad.addColorStop(0.5, 'rgba(255,255,255,0.35)');
  frameGrad.addColorStop(1, template.secondaryGold);

  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 24);
  ctx.stroke();

  // Corner starlight ornaments
  drawSparkleStar(ctx, pad, pad, 10, template.primaryGold, alpha);
  drawSparkleStar(ctx, w - pad, pad, 10, template.primaryGold, alpha);
  drawSparkleStar(ctx, pad, h - pad, 10, template.primaryGold, alpha);
  drawSparkleStar(ctx, w - pad, h - pad, 10, template.primaryGold, alpha);
  ctx.restore();
}

function drawPhotoCover(ctx, img, x, y, w, h, zoom = 1, panX = 0, panY = 0) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);

  let drawW;
  let drawH;
  if (imgRatio > boxRatio) {
    drawH = h * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = w * zoom;
    drawH = drawW / imgRatio;
  }

  const dx = x + (w - drawW) / 2 + panX;
  const dy = y + (h - drawH) / 2 + panY;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function drawPhotoContain(ctx, img, x, y, w, h, zoom = 1) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);

  let drawW;
  let drawH;
  if (imgRatio > boxRatio) {
    drawW = w * zoom;
    drawH = drawW / imgRatio;
  } else {
    drawH = h * zoom;
    drawW = drawH * imgRatio;
  }

  const dx = x + (w - drawW) / 2;
  const dy = y + (h - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function drawConfettiDepth(ctx, w, h, template, t, count = 28) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const baseX = seededRandom(i * 19.3 + 7);
    const speedY = 0.08 + seededRandom(i * 5.7 + 3) * 0.09;
    const swayPhase = seededRandom(i * 11.1 + 2) * Math.PI * 2;
    const rotSpeed = (seededRandom(i * 23.7 + 5) - 0.5) * 4.2;

    const x = (baseX + Math.sin(t * 1.15 + swayPhase) * 0.035) * w;
    const y = (((seededRandom(i * 31.3) + t * speedY) % 1.15) - 0.08) * h;
    const rot = t * rotSpeed + i;
    const flip = Math.cos(t * 2.6 + i * 1.3);

    const cw = 6 + (i % 4) * 2.2;
    const ch = 3.5 + (i % 3) * 1.4;
    const col = i % 3 === 0 ? template.primaryGold : i % 3 === 1 ? '#FFF8DC' : template.secondaryGold;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(flip, 1);
    ctx.globalAlpha = 0.45 + (i % 3) * 0.16;
    ctx.fillStyle = col;
    ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
    ctx.restore();
  }
  ctx.restore();
}

function drawRealisticBokeh(ctx, w, h, template, t, count = 18) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i += 1) {
    const bx = seededRandom(i * 13.7 + 4) * w;
    const by = (((seededRandom(i * 29.9 + 1) - t * (0.015 + (i % 4) * 0.006)) % 1) + 1) % 1 * h;
    const r = 18 + seededRandom(i * 41.2) * 52;
    const pulse = 0.65 + Math.sin(t * 1.5 + i * 2.1) * 0.35;
    const col = i % 3 === 0 ? template.primaryGold : i % 3 === 1 ? '#FDE68A' : template.secondaryGold;

    const grad = ctx.createRadialGradient(bx, by, 0, bx, by, r);
    grad.addColorStop(0, `${col}26`);
    grad.addColorStop(0.55, `${col}12`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = pulse;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function renderPhotoBackdrop(ctx, img, w, h, template, t, photoIndex, alpha = 1) {
  if (!img || !img.complete || img.naturalWidth === 0) return;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);

  // Lush, bright, full-bleed blurred photo background (NO black sidebars ever!)
  ctx.save();
  const bgZoom = 1.18 + Math.sin(t * 0.5 + photoIndex) * 0.04;
  ctx.filter = 'blur(34px) saturate(1.32) brightness(0.62)';
  drawPhotoCover(ctx, img, -48, -48, w + 96, h + 96, bgZoom, Math.sin(t * 0.4) * 18, 0);
  ctx.restore();

  // Warm golden-tinted atmospheric radial vignette (keeps center rich, corners cinematic)
  const mood = ctx.createRadialGradient(w * 0.5, h * 0.42, Math.min(w, h) * 0.12, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  mood.addColorStop(0, `${template.primaryGold}18`);
  mood.addColorStop(0.6, 'rgba(8,6,14,0.28)');
  mood.addColorStop(1, 'rgba(4,4,8,0.68)');
  ctx.fillStyle = mood;
  ctx.fillRect(0, 0, w, h);

  // Real fireworks blooming gracefully in the left & right atmospheric wings
  const leftBirth = (photoIndex * 2 + 0.1) * 1.1;
  drawFireworkBurstAt(
    ctx,
    w * 0.14,
    h * 0.3,
    (t % 2.4),
    Math.min(w, h) * 0.23,
    template.fireworkPalettes[photoIndex % template.fireworkPalettes.length],
    Math.floor(leftBirth * 17) + 11
  );
  drawFireworkBurstAt(
    ctx,
    w * 0.86,
    h * 0.34,
    ((t + 1.05) % 2.4),
    Math.min(w, h) * 0.21,
    template.fireworkPalettes[(photoIndex + 1) % template.fireworkPalettes.length],
    Math.floor(leftBirth * 23) + 47
  );

  // Warm soft lens bokeh orbs floating in depth
  drawRealisticBokeh(ctx, w, h, template, t, 14);
  ctx.restore();
}

function renderSinglePhotoSlide(
  ctx,
  img,
  w,
  h,
  template,
  photoIndex,
  progress,
  role, // 'entering' | 'exiting'
  hasOverlayBottom,
  t
) {
  if (!img || !img.complete || img.naturalWidth === 0) return;

  const isPortraitFrame = h > w;
  const dir = photoIndex % 2 === 0 ? 1 : -1;

  // Dynamic card sizing fitted tightly to the photo's EXACT natural ratio (ZERO black bars!)
  const maxCardW = w * (isPortraitFrame ? 0.84 : 0.72);
  const maxCardH = h * (hasOverlayBottom ? (isPortraitFrame ? 0.62 : 0.7) : 0.78);
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);

  let cardW;
  let cardH;
  if (imgRatio > maxCardW / maxCardH) {
    cardW = maxCardW;
    cardH = cardW / imgRatio;
  } else {
    cardH = maxCardH;
    cardW = cardH * imgRatio;
  }

  // Nudge card slightly upward when bottom greeting card is visible so the subject stands cleanly above text
  const centerX = w / 2;
  const centerY = hasOverlayBottom ? h * (isPortraitFrame ? 0.41 : 0.425) : h * 0.49;

  // Cinematic 3D rotation & turn transition on every image change!
  let rotAngle = 0; // radians
  let scaleX = 1;
  let scaleY = 1;
  let offsetX = 0;
  let offsetY = 0;
  let alpha = 1;
  let shineSweep = -1;

  if (role === 'exiting') {
    const ep = clamp01(progress);
    const e = easeInOutQuad(ep);
    rotAngle = -dir * e * 0.34; // rotates out smoothly (~19 deg)
    scaleX = 1 - e * 0.45; // realistic 3D card turn perspective squeeze
    scaleY = 1 - e * 0.14;
    offsetX = -dir * e * w * 0.24;
    offsetY = e * h * 0.04;
    alpha = 1 - e;
  } else {
    const enterWindow = 0.26;
    const exitWindow = 0.16;

    if (progress < enterWindow) {
      const ep = easeOutCubic(progress / enterWindow);
      // Graceful 3D rotating swing entrance (spins in from alternating side + flips flat)
      rotAngle = dir * (1 - ep) * 0.38; // ~22 deg rotating cleanly to 0
      scaleX = 0.35 + ep * 0.65; // realistic 3D card-flip reveal
      scaleY = 0.8 + ep * 0.2;
      offsetX = dir * (1 - ep) * w * 0.18;
      offsetY = (1 - ep) * h * 0.06;
      alpha = Math.min(1, ep * 1.35);
      shineSweep = ep;
    } else if (progress > 1 - exitWindow) {
      // Gentle lead-in rotation for exiting seam
      const ep = (progress - (1 - exitWindow)) / exitWindow;
      const e = easeInOutQuad(ep);
      rotAngle = -dir * e * 0.08;
      scaleX = 1 - e * 0.05;
      scaleY = 1 - e * 0.03;
      alpha = 1;
    } else {
      // Organic subtle handheld cinema breathing & micro-drift tilt
      const holdP = (progress - enterWindow) / (1 - enterWindow - exitWindow);
      rotAngle = Math.sin(holdP * Math.PI * 2 + photoIndex) * 0.018 * dir;
      shineSweep = holdP;
    }
  }

  // Smooth Ken Burns zoom inside the photo card itself
  const isZoomIn = photoIndex % 2 === 0;
  const innerZoom = isZoomIn
    ? 1.01 + easeInOutQuad(progress) * 0.1
    : 1.11 - easeInOutQuad(progress) * 0.09;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.translate(centerX + offsetX, centerY + offsetY);
  ctx.rotate(rotAngle);
  ctx.scale(scaleX, scaleY);

  // Realistic soft 3D elevated drop shadow under the floating card
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 52;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = '#0d0b08';
  drawRoundedRect(ctx, -cardW / 2 - 7, -cardH / 2 - 7, cardW + 14, cardH + 14, 24);
  ctx.fill();
  ctx.restore();

  // Luxury thin champagne-gold outer bezel mat
  const bezelGrad = ctx.createLinearGradient(-cardW / 2, -cardH / 2, cardW / 2, cardH / 2);
  bezelGrad.addColorStop(0, '#FFF3B0');
  bezelGrad.addColorStop(0.45, template.primaryGold);
  bezelGrad.addColorStop(0.75, '#FFFFFF');
  bezelGrad.addColorStop(1, template.secondaryGold);
  ctx.fillStyle = bezelGrad;
  drawRoundedRect(ctx, -cardW / 2 - 5, -cardH / 2 - 5, cardW + 10, cardH + 10, 22);
  ctx.fill();

  // Clip photo edge-to-edge cleanly inside the rounded golden frame
  ctx.save();
  drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 18);
  ctx.clip();
  drawPhotoCover(ctx, img, -cardW / 2, -cardH / 2, cardW, cardH, innerZoom, 0, 0);

  // Subtle warm film highlight & inner edge glow for photographic realism
  const filmGrad = ctx.createRadialGradient(0, -cardH * 0.25, cardW * 0.1, 0, 0, Math.max(cardW, cardH) * 0.75);
  filmGrad.addColorStop(0, 'rgba(255, 244, 214, 0.08)');
  filmGrad.addColorStop(0.7, 'rgba(0,0,0,0)');
  filmGrad.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = filmGrad;
  ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);

  // Gliding diagonal glass reflection light sweep during entrance / hold
  if (shineSweep >= 0 && shineSweep <= 1) {
    const sx = -cardW * 0.9 + shineSweep * cardW * 1.9;
    const sweep = ctx.createLinearGradient(sx - 90, -cardH / 2, sx + 90, cardH / 2);
    sweep.addColorStop(0, 'rgba(255,255,255,0)');
    sweep.addColorStop(0.5, 'rgba(255, 250, 225, 0.26)');
    sweep.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sweep;
    ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
  }
  ctx.restore();

  // Delicate sparkle glint on the top-right bezel corner
  drawSparkleStar(ctx, cardW / 2 - 4, -cardH / 2 + 4, 11 + Math.sin(t * 4.5 + photoIndex) * 2.5, '#FFFBEB', 0.9);

  ctx.restore();
}

function drawGreetingOverlay(ctx, w, h, wishConfig, alpha = 1) {
  const { recipientName, senderName, message, textColor, textFont, textPosition } = wishConfig;
  const isPortrait = h > w;

  const cleanRecipient = (recipientName || '').trim();
  const headline = cleanRecipient
    ? `Happy New Year 2027, ${cleanRecipient}!`
    : 'Happy New Year 2027!';
  const body = (message || '').trim();

  if (!headline && !body) return;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let baseY = h * (isPortrait ? 0.84 : 0.845);
  if (textPosition === 'top') baseY = h * 0.145;
  else if (textPosition === 'center') baseY = h * 0.5;

  const cardW = Math.min(w * 0.78, 860);
  const headSize = isPortrait ? 33 : 36;
  const bodySize = isPortrait ? 20 : 21;

  ctx.font = `400 ${bodySize}px ${textFont}`;
  const bodyLines = body ? wrapText(ctx, body, cardW - 84).slice(0, 2) : [];
  const hasSender = Boolean(senderName?.trim());
  const cardH = 56 + bodyLines.length * (bodySize * 1.38) + (hasSender ? 26 : 6) + (bodyLines.length ? 10 : 0);
  const cardX = (w - cardW) / 2;
  const cardY = baseY - cardH / 2;

  // Soft translucent luxury lower-third glass card
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  const pillGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  pillGrad.addColorStop(0, 'rgba(14, 12, 18, 0.78)');
  pillGrad.addColorStop(0.5, 'rgba(20, 16, 10, 0.82)');
  pillGrad.addColorStop(1, 'rgba(12, 10, 18, 0.78)');
  ctx.fillStyle = pillGrad;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.fill();
  ctx.restore();

  // Crisp metallic gold hairline border
  const borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
  borderGrad.addColorStop(0, 'rgba(255,215,0,0.18)');
  borderGrad.addColorStop(0.5, 'rgba(255,215,0,0.75)');
  borderGrad.addColorStop(1, 'rgba(255,215,0,0.18)');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.stroke();

  // Top centered diamond jewel ornament
  drawSparkleStar(ctx, w / 2, cardY, 9, '#FFF3B0', alpha);

  let y = cardY + 34;
  ctx.font = `700 ${headSize}px ${textFont}`;
  ctx.shadowColor = 'rgba(255, 215, 0, 0.35)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = textColor || '#FFD700';
  ctx.fillText(headline, w / 2, y);

  ctx.shadowBlur = 0;
  if (bodyLines.length > 0) {
    y += headSize * 0.92;
    ctx.font = `400 ${bodySize}px ${textFont}`;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    bodyLines.forEach((line) => {
      ctx.fillText(line, w / 2, y);
      y += bodySize * 1.38;
    });
  }

  if (hasSender) {
    ctx.font = `italic 500 ${bodySize - 1}px "Playfair Display", Georgia, serif`;
    ctx.fillStyle = '#FDE68A';
    ctx.fillText(`— With love, ${senderName.trim()}`, w / 2, y + 6);
  }

  ctx.restore();
}

/**
 * Renders a single frame of the entire New Year 2027 video at timestamp `t` (seconds).
 */
export function renderVideoFrame({
  ctx,
  width,
  height,
  t,
  timeline,
  template,
  images,
  wishConfig,
}) {
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  drawBackground(ctx, width, height, template, t);

  const isPortrait = height > width;

  // SCENE 1: OPENING SCENE (GOODBYE 2026 -> WELCOME 2027)
  if (t < timeline.openingEnd) {
    const p = t / timeline.openingEnd;
    drawFloatingParticles(ctx, width, height, template, t, 85, easeOutCubic(Math.min(1, p * 2.2)));

    // Subtle cinematic light flare sweep
    const flareX = width * (0.1 + p * 0.8);
    const flare = ctx.createRadialGradient(flareX, height * 0.5, 0, flareX, height * 0.5, width * 0.35);
    flare.addColorStop(0, `${template.primaryGold}28`);
    flare.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = flare;
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (p < 0.52) {
      const subP = p / 0.52;
      const alpha = subP < 0.25 ? subP / 0.25 : subP > 0.78 ? (1 - subP) / 0.22 : 1;
      const letterSize = isPortrait ? width * 0.085 : height * 0.095;
      ctx.save();
      ctx.globalAlpha = clamp01(alpha);
      ctx.font = `600 ${Math.floor(letterSize * 0.42)}px "Space Grotesk", sans-serif`;
      ctx.fillStyle = template.secondaryGold;
      ctx.fillText('CLOSING A BEAUTIFUL CHAPTER', width / 2, height * 0.42);

      ctx.shadowColor = template.glowColor;
      ctx.shadowBlur = 32;
      ctx.font = `700 ${Math.floor(letterSize)}px "Space Grotesk", sans-serif`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('GOODBYE 2026', width / 2, height * 0.52);
      ctx.restore();
    } else {
      const subP = (p - 0.52) / 0.48;
      const alpha = subP < 0.25 ? subP / 0.25 : subP > 0.84 ? (1 - subP) / 0.16 : 1;
      const scale = 0.92 + easeOutCubic(subP) * 0.08;
      const letterSize = (isPortrait ? width * 0.095 : height * 0.11) * scale;
      ctx.save();
      ctx.globalAlpha = clamp01(alpha);
      drawFireworkBurstAt(
        ctx,
        width * 0.25,
        height * 0.3,
        subP * 1.9,
        Math.min(width, height) * 0.22,
        template.fireworkPalettes[0],
        31
      );
      drawFireworkBurstAt(
        ctx,
        width * 0.75,
        height * 0.32,
        subP * 1.9 - 0.25,
        Math.min(width, height) * 0.22,
        template.fireworkPalettes[1 % template.fireworkPalettes.length],
        77
      );

      ctx.font = `600 ${Math.floor(letterSize * 0.38)}px "Space Grotesk", sans-serif`;
      ctx.fillStyle = '#FDE68A';
      ctx.fillText('A BRIGHT NEW BEGINNING', width / 2, height * 0.4);

      ctx.shadowColor = template.primaryGold;
      ctx.shadowBlur = 42;
      ctx.font = `700 ${Math.floor(letterSize)}px "Space Grotesk", sans-serif`;
      const g = ctx.createLinearGradient(0, height * 0.42, 0, height * 0.6);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.5, template.primaryGold);
      g.addColorStop(1, template.secondaryGold);
      ctx.fillStyle = g;
      ctx.fillText('WELCOME 2027', width / 2, height * 0.51);
      ctx.restore();
    }

    drawLuxuryFrame(ctx, width, height, template, 0.55);
  }
  // SCENE 2: MAIN CELEBRATION SCENE (MASSIVE 3D GOLDEN 2027 + SPECTACULAR FIREWORKS)
  else if (t < timeline.celebrationEnd) {
    const localT = t - timeline.celebrationStart;
    const p = localT / (timeline.celebrationEnd - timeline.celebrationStart);
    const enterAlpha = p < 0.14 ? easeOutCubic(p / 0.14) : p > 0.88 ? (1 - p) / 0.12 : 1;
    const scale = 0.82 + easeOutCubic(Math.min(1, p * 2.1)) * 0.22;

    drawFloatingParticles(ctx, width, height, template, t, 75, 0.9);
    // Fireworks explode dramatically behind the 3D 2027 typography!
    drawFireworkShow(ctx, width, height, template, localT + 0.3, 1.35);

    draw3DYear2027(ctx, width, height, template, localT, clamp01(enterAlpha), scale);

    // Subtitle below massive 2027
    ctx.save();
    ctx.globalAlpha = clamp01(enterAlpha);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const subSize = isPortrait ? 28 : 34;
    ctx.font = `italic 600 ${subSize}px "Playfair Display", Georgia, serif`;
    ctx.fillStyle = '#FFF8DC';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 16;
    ctx.fillText('Happy New Year Celebration', width / 2, height * (isPortrait ? 0.68 : 0.78));
    ctx.restore();

    drawLuxuryFrame(ctx, width, height, template, 0.72);
  }
  // SCENE 3: PHOTO SLIDESHOW SCENE (ZERO BLACK BARS, 3D ROTATION, BOKEH, FIREWORKS & CONFETTI)
  else if (t < timeline.slideshowEnd) {
    const slideTime = t - timeline.slideshowStart;
    const photoIndex = Math.min(
      Math.max(0, images.length - 1),
      Math.floor(slideTime / timeline.photoDur)
    );
    const localP = (slideTime % timeline.photoDur) / timeline.photoDur;

    const showOverlay =
      images.length === 1 || photoIndex === 0 || photoIndex === images.length - 1 || photoIndex % 2 === 1;
    const hasOverlayBottom = showOverlay && wishConfig.textPosition === 'bottom';

    const rotTransitionWindow = 0.26;

    // 1. Vivid full-bleed blurred photo background + side wing fireworks + bokeh (ZERO black bars!)
    if (images.length > 0) {
      const currentImg = images[photoIndex];
      if (localP < rotTransitionWindow && photoIndex > 0 && images[photoIndex - 1]) {
        const blend = easeOutCubic(localP / rotTransitionWindow);
        renderPhotoBackdrop(ctx, images[photoIndex - 1], width, height, template, t, photoIndex - 1, 1 - blend);
        renderPhotoBackdrop(ctx, currentImg, width, height, template, t, photoIndex, blend);
      } else {
        renderPhotoBackdrop(ctx, currentImg, width, height, template, t, photoIndex, 1);
      }

      // 2. Rotating previous photo swinging gracefully out while next photo rotates in!
      if (localP < rotTransitionWindow && photoIndex > 0 && images[photoIndex - 1]) {
        const exitP = localP / rotTransitionWindow;
        renderSinglePhotoSlide(
          ctx,
          images[photoIndex - 1],
          width,
          height,
          template,
          photoIndex - 1,
          exitP,
          'exiting',
          hasOverlayBottom,
          t
        );
      }

      // 3. Main active photo with 3D rotating entrance, gilded bezel, light sweep & Ken Burns motion
      renderSinglePhotoSlide(
        ctx,
        currentImg,
        width,
        height,
        template,
        photoIndex,
        localP,
        'entering',
        hasOverlayBottom,
        t
      );
    }

    // 4. Subtle drifting sparks & foreground tumbling golden confetti for real 3D parallax depth
    drawFloatingParticles(ctx, width, height, template, t, 46, 0.72);
    drawConfettiDepth(ctx, width, height, template, t, 26);

    // 5. Crisp floating corner "2027" watermark badge
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.font = `700 ${height > width ? 24 : 22}px "Space Grotesk", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = template.primaryGold;
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 10;
    ctx.fillText('✨ 2027', width * 0.045, height * 0.055);
    ctx.restore();

    // 6. Sleek luxury lower-third greeting overlay
    if (showOverlay) {
      const ovAlpha = localP < 0.2 ? localP / 0.2 : localP > 0.86 ? (1 - localP) / 0.14 : 1;
      drawGreetingOverlay(ctx, width, height, wishConfig, clamp01(ovAlpha));
    }

    // 7. Minimal golden photo progress dots at top center
    if (images.length > 1) {
      const dotGap = 14;
      const startX = width / 2 - ((images.length - 1) * dotGap) / 2;
      const dotY = height * 0.055;
      ctx.save();
      for (let i = 0; i < images.length; i += 1) {
        ctx.fillStyle = i === photoIndex ? template.primaryGold : 'rgba(255,255,255,0.32)';
        ctx.beginPath();
        ctx.arc(startX + i * dotGap, dotY, i === photoIndex ? 4.5 : 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  // SCENE 4: FINAL SCENE (HAPPY NEW YEAR 2027 + MESSAGE + MADE WITH LOVE ❤️)
  else {
    const localT = t - timeline.finalStart;
    const p = clamp01(localT / (timeline.finalEnd - timeline.finalStart));
    const fadeIn = p < 0.15 ? easeOutCubic(p / 0.15) : 1;
    const fadeOut = p > 0.9 ? clamp01((1 - p) / 0.1) : 1;
    const alpha = fadeIn * fadeOut;

    drawFloatingParticles(ctx, width, height, template, t, 90, alpha);
    drawFireworkShow(ctx, width, height, template, localT + 1.2, 1.4);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Top small pill
    const headSize = isPortrait ? width * 0.082 : height * 0.09;
    ctx.shadowColor = template.primaryGold;
    ctx.shadowBlur = 34;
    ctx.font = `700 ${Math.floor(headSize)}px "Space Grotesk", sans-serif`;
    const titleGrad = ctx.createLinearGradient(0, height * 0.22, 0, height * 0.36);
    titleGrad.addColorStop(0, '#FFFFFF');
    titleGrad.addColorStop(0.55, template.primaryGold);
    titleGrad.addColorStop(1, template.accent);
    ctx.fillStyle = titleGrad;
    ctx.fillText('HAPPY NEW YEAR', width / 2, height * (isPortrait ? 0.24 : 0.25));

    ctx.font = `700 ${Math.floor(headSize * 1.45)}px "Space Grotesk", sans-serif`;
    ctx.fillText('2027', width / 2, height * (isPortrait ? 0.35 : 0.39));

    // Ornament divider
    ctx.shadowBlur = 0;
    const lineGrad = ctx.createLinearGradient(width * 0.28, 0, width * 0.72, 0);
    lineGrad.addColorStop(0, 'rgba(255,215,0,0)');
    lineGrad.addColorStop(0.5, template.primaryGold);
    lineGrad.addColorStop(1, 'rgba(255,215,0,0)');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(width * 0.28, height * 0.49);
    ctx.lineTo(width * 0.72, height * 0.49);
    ctx.stroke();
    drawSparkleStar(ctx, width / 2, height * 0.49, 12, template.primaryGold, alpha);

    // Recipient name
    const cleanRecipient = (wishConfig.recipientName || '').trim();
    if (cleanRecipient) {
      ctx.font = `italic 600 ${isPortrait ? 38 : 42}px "Playfair Display", Georgia, serif`;
      ctx.fillStyle = wishConfig.textColor || '#FDE68A';
      ctx.fillText(`For ${cleanRecipient}`, width / 2, height * 0.57);
    }

    // Wrapped wish message
    const msgSize = isPortrait ? 26 : 28;
    ctx.font = `400 ${msgSize}px ${wishConfig.textFont}`;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    const lines = wrapText(ctx, wishConfig.message, width * 0.76).slice(0, 4);
    let my = height * (cleanRecipient ? 0.65 : 0.6);
    lines.forEach((line) => {
      ctx.fillText(line, width / 2, my);
      my += msgSize * 1.42;
    });

    // Sender sign-off
    if (wishConfig.senderName?.trim()) {
      ctx.font = `italic 500 ${isPortrait ? 26 : 28}px "Playfair Display", Georgia, serif`;
      ctx.fillStyle = '#FDE68A';
      ctx.fillText(`— ${wishConfig.senderName.trim()}`, width / 2, my + 20);
    }

    // Required footer signature
    ctx.font = `500 ${isPortrait ? 22 : 22}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillText('Made with love ❤️', width / 2, height * 0.9);

    ctx.restore();
    drawLuxuryFrame(ctx, width, height, template, 0.75 * alpha);
  }

  ctx.restore();
}
