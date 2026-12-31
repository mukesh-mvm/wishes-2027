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

function wrapText(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';

  words.forEach((word) => {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = testLine;
    }
  });

  if (current) lines.push(current);
  return lines;
}

function drawSparkleStar(ctx, cx, cy, outerR, innerR, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFireworkBloom(ctx, cx, cy, radius, color, rays = 24) {
  ctx.save();
  for (let i = 0; i < rays; i += 1) {
    const angle = (Math.PI * 2 * i) / rays;
    const len = radius * (0.65 + (i % 3) * 0.18);
    const x1 = cx + Math.cos(angle) * (radius * 0.18);
    const y1 = cy + Math.sin(angle) * (radius * 0.18);
    const x2 = cx + Math.cos(angle) * len;
    const y2 = cy + Math.sin(angle) * len;

    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, '#ffffff');

    ctx.strokeStyle = grad;
    ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.4;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x2, y2, i % 2 === 0 ? 2.8 : 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Generates a high-resolution 1200x1500 PNG Blob for the personalized greeting card.
 */
export async function generateGreetingCardBlob({
  recipientName,
  senderName,
  message,
  theme,
}) {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading timeout
    }
  }

  const width = 1200;
  const height = 1500;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const c = theme.canvas;

  // Base vertical luxury gradient
  const bg = ctx.createLinearGradient(0, 0, width * 0.35, height);
  bg.addColorStop(0, c.bgTop);
  bg.addColorStop(0.52, c.bgMid);
  bg.addColorStop(1, c.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Ambient glow orbs
  const orb1 = ctx.createRadialGradient(240, 260, 20, 240, 260, 520);
  orb1.addColorStop(0, c.glow);
  orb1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, width, height);

  const orb2 = ctx.createRadialGradient(960, 1180, 20, 960, 1180, 560);
  orb2.addColorStop(0, `${c.accent3}44`);
  orb2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, width, height);

  const orb3 = ctx.createRadialGradient(600, 580, 20, 600, 580, 420);
  orb3.addColorStop(0, 'rgba(255,255,255,0.09)');
  orb3.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orb3;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative firework blooms
  drawFireworkBloom(ctx, 210, 270, 150, c.accent1, 20);
  drawFireworkBloom(ctx, 1005, 310, 125, c.accent3, 18);
  drawFireworkBloom(ctx, 975, 1220, 105, c.accent1, 16);

  // Scattered twinkling stars
  const starPositions = [
    [130, 140, 9],
    [350, 180, 6],
    [820, 150, 11],
    [1080, 190, 7],
    [150, 640, 8],
    [1050, 670, 9],
    [190, 1040, 10],
    [1030, 940, 6],
    [270, 1340, 8],
    [840, 1370, 10],
    [600, 160, 7],
    [490, 1290, 5],
  ];
  starPositions.forEach(([x, y, size], idx) => {
    drawSparkleStar(ctx, x, y, size, size * 0.28, idx % 2 === 0 ? c.accent2 : '#ffffff', 0.72);
  });

  // Scattered golden bokeh dust
  for (let i = 0; i < 42; i += 1) {
    const px = ((i * 197 + 83) % (width - 120)) + 60;
    const py = ((i * 311 + 140) % (height - 120)) + 60;
    const r = (i % 4) * 1.4 + 1.2;
    ctx.fillStyle = i % 3 === 0 ? c.accent1 : i % 3 === 1 ? c.accent2 : c.accent3;
    ctx.globalAlpha = 0.2 + (i % 5) * 0.08;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Outer luxury double frame
  const pad = 54;
  const frameGrad = ctx.createLinearGradient(pad, pad, width - pad, height - pad);
  frameGrad.addColorStop(0, `${c.accent1}bb`);
  frameGrad.addColorStop(0.5, 'rgba(255,255,255,0.4)');
  frameGrad.addColorStop(1, `${c.accent3}bb`);

  drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 46);
  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  drawRoundedRect(ctx, pad + 18, pad + 18, width - (pad + 18) * 2, height - (pad + 18) * 2, 34);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Frosted inner card surface
  drawRoundedRect(ctx, pad + 34, pad + 34, width - (pad + 34) * 2, height - (pad + 34) * 2, 28);
  ctx.fillStyle = 'rgba(255,255,255,0.032)';
  ctx.fill();

  // Top pill badge
  const pillText = 'NEW YEAR EDITION  •  2027';
  ctx.font = '600 22px "Space Grotesk", sans-serif';
  const pillW = ctx.measureText(pillText).width + 72;
  const pillX = (width - pillW) / 2;
  const pillY = 178;
  drawRoundedRect(ctx, pillX, pillY, pillW, 56, 28);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  ctx.strokeStyle = `${c.accent1}66`;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = c.accent2;
  ctx.fillText(pillText, width / 2, pillY + 29);

  // Subtitle
  ctx.font = 'italic 500 38px "Playfair Display", Georgia, serif';
  ctx.fillStyle = 'rgba(248,250,252,0.88)';
  ctx.fillText('Goodbye 2026  •  Welcome', width / 2, 312);

  // Monumental glowing 2027
  ctx.save();
  ctx.font = '700 250px "Space Grotesk", system-ui, sans-serif';
  ctx.shadowColor = c.glow;
  ctx.shadowBlur = 65;
  const yearGrad = ctx.createLinearGradient(0, 340, 0, 620);
  yearGrad.addColorStop(0, '#ffffff');
  yearGrad.addColorStop(0.45, c.accent2);
  yearGrad.addColorStop(0.75, c.accent1);
  yearGrad.addColorStop(1, c.accent3);
  ctx.fillStyle = yearGrad;
  ctx.fillText('2027', width / 2, 488);
  ctx.restore();

  // Hairline ornament
  const lineGrad = ctx.createLinearGradient(320, 0, 880, 0);
  lineGrad.addColorStop(0, 'rgba(255,255,255,0)');
  lineGrad.addColorStop(0.5, c.accent1);
  lineGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(320, 646);
  ctx.lineTo(880, 646);
  ctx.stroke();
  drawSparkleStar(ctx, width / 2, 646, 15, 4.5, c.accent2, 1);

  // Personalized Headline
  const safeName = (recipientName || 'Dear Friend').trim();
  ctx.font = '600 42px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(226,232,240,0.82)';
  ctx.fillText('Happy New Year 2027,', width / 2, 740);

  // Recipient name (scaled down dynamically if very long)
  let nameSize = 78;
  ctx.font = `700 ${nameSize}px "Playfair Display", Georgia, serif`;
  while (ctx.measureText(`${safeName}!`).width > width - 220 && nameSize > 42) {
    nameSize -= 4;
    ctx.font = `700 ${nameSize}px "Playfair Display", Georgia, serif`;
  }
  const nameGrad = ctx.createLinearGradient(250, 0, 950, 0);
  nameGrad.addColorStop(0, c.accent2);
  nameGrad.addColorStop(0.5, '#ffffff');
  nameGrad.addColorStop(1, c.accent1);
  ctx.fillStyle = nameGrad;
  ctx.fillText(`${safeName}!`, width / 2, 834);

  // Wrapped Wish Message
  ctx.font = '400 33px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(241,245,249,0.9)';
  const lines = wrapText(ctx, message.trim(), width - 250).slice(0, 6);
  const lineHeight = 52;
  const startY = 955;
  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  // Sender signature
  const safeSender = (senderName || '').trim();
  const signY = Math.max(startY + lines.length * lineHeight + 70, 1215);
  ctx.font = 'italic 500 30px "Playfair Display", Georgia, serif';
  ctx.fillStyle = c.accent2;
  ctx.fillText(
    safeSender ? `Warmest wishes, ${safeSender}` : 'With sparkling wishes for your brightest year',
    width / 2,
    signY
  );

  // Footer micro-mark
  ctx.font = '500 18px "Space Grotesk", sans-serif';
  ctx.fillStyle = 'rgba(148,163,184,0.68)';
  ctx.fillText('CELEBRATE 2027  •  HAPPINESS • SUCCESS • LOVE • HEALTH', width / 2, 1368);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 1);
  });
}

export async function downloadGreetingCard(params) {
  const blob = await generateGreetingCardBlob(params);
  if (!blob) return null;

  const cleanName = (params.recipientName || '2027')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'friend';

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `happy-new-year-2027-${cleanName}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return blob;
}
