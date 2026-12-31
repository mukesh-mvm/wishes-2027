import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const FIREWORK_PALETTES = [
  ['#fde68a', '#fbbf24', '#f59e0b', '#ffffff'], // Champagne Gold
  ['#bae6fd', '#38bdf8', '#818cf8', '#e0f2fe'], // Neon Blue
  ['#f5d0fe', '#c084fc', '#a855f7', '#ffffff'], // Royal Amethyst
  ['#e2e8f0', '#ffffff', '#94a3b8', '#fde68a'], // Moonlight Silver
  ['#fecdd3', '#fb7185', '#fde68a', '#ffffff'], // Rose Champagne
  ['#a7f3d0', '#34d399', '#38bdf8', '#ffffff'], // Aurora Mint
];

const CONFETTI_COLORS = ['#fbbf24', '#fde68a', '#f8fafc', '#cbd5e1', '#38bdf8', '#c084fc'];

const CelebrationCanvas = forwardRef(function CelebrationCanvas(
  { ambientRate = 0.015, onBurst },
  ref
) {
  const canvasRef = useRef(null);
  const ambientRateRef = useRef(ambientRate);
  const onBurstRef = useRef(onBurst);

  ambientRateRef.current = ambientRate;
  onBurstRef.current = onBurst;

  const stateRef = useRef({
    rockets: [],
    particles: [],
    confetti: [],
    stars: [],
    width: 0,
    height: 0,
    rafId: null,
    lastTime: 0,
    reducedMotion: false,
  });

  const spawnExplosion = (x, y, intensity = 1) => {
    const s = stateRef.current;
    const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const typeRoll = Math.random();
    const count = Math.floor((typeRoll > 0.72 ? 84 : 62) * intensity);

    // Core flash glow
    s.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      alpha: 0.9,
      decay: 0.08,
      size: 28 * intensity,
      color: palette[0],
      flash: true,
    });

    for (let i = 0; i < count; i += 1) {
      let angle;
      let speed;

      if (typeRoll > 0.72) {
        // Double ring burst
        const isInner = i < count * 0.42;
        const ringCount = isInner ? Math.floor(count * 0.42) : Math.ceil(count * 0.58);
        const idx = isInner ? i : i - Math.floor(count * 0.42);
        angle = (Math.PI * 2 * idx) / ringCount + (Math.random() - 0.5) * 0.06;
        speed = (isInner ? 2.8 : 5.4) * intensity + (Math.random() - 0.5) * 0.45;
      } else if (typeRoll < 0.25) {
        // Willow drooping golden shower
        angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        speed = (1.6 + Math.random() * 4.0) * intensity;
      } else {
        // Spherical chrysanthemum burst
        angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        speed = (2.1 + Math.random() * 4.6) * intensity;
      }

      const color = palette[Math.floor(Math.random() * palette.length)];
      s.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: typeRoll < 0.25 ? 0.075 : 0.052,
        friction: typeRoll < 0.25 ? 0.968 : 0.972,
        alpha: 1,
        decay: (0.0085 + Math.random() * 0.011) / Math.max(0.85, intensity * 0.9),
        size: 1.6 + Math.random() * 2.1,
        color,
        twinkle: Math.random() > 0.45,
        trail: [],
      });
    }

    if (onBurstRef.current) onBurstRef.current();
  };

  const launchRocket = (targetX, targetY, intensity = 1) => {
    const s = stateRef.current;
    const x = targetX !== undefined ? targetX + (Math.random() - 0.5) * 60 : Math.random() * s.width * 0.8 + s.width * 0.1;
    const tx = targetX !== undefined ? targetX : x + (Math.random() - 0.5) * 90;
    const ty = targetY !== undefined ? targetY : s.height * (0.14 + Math.random() * 0.34);

    s.rockets.push({
      x,
      y: s.height + 12,
      tx,
      ty,
      vx: (tx - x) * 0.032,
      vy: -(9.5 + Math.random() * 3.8),
      color: FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)][0],
      trail: [],
      intensity,
    });
  };

  const launchConfetti = (count = 110) => {
    const s = stateRef.current;
    for (let i = 0; i < count; i += 1) {
      s.confetti.push({
        x: Math.random() * s.width,
        y: -20 - Math.random() * s.height * 0.4,
        w: 6 + Math.random() * 7,
        h: 4 + Math.random() * 4,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        vx: (Math.random() - 0.5) * 2.6,
        vy: 2.1 + Math.random() * 3.2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.18,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.03 + Math.random() * 0.04,
        alpha: 1,
        life: 0,
        maxLife: 240 + Math.random() * 160,
      });
    }
  };

  useImperativeHandle(ref, () => ({
    launchBurst(x, y, intensity = 1) {
      const s = stateRef.current;
      const bx = x ?? s.width * (0.2 + Math.random() * 0.6);
      const by = y ?? s.height * (0.18 + Math.random() * 0.36);
      spawnExplosion(bx, by, intensity);
    },
    launchRocket(x, y) {
      launchRocket(x, y, 1);
    },
    launchConfetti(count = 110) {
      launchConfetti(count);
    },
    launchFinale() {
      const s = stateRef.current;
      launchConfetti(150);
      const delays = [0, 180, 380, 620, 900, 1200, 1520];
      delays.forEach((delay, idx) => {
        setTimeout(() => {
          const x = s.width * (0.16 + ((idx * 0.27) % 0.68));
          const y = s.height * (0.16 + (idx % 3) * 0.11);
          if (idx % 2 === 0) {
            spawnExplosion(x, y, 1.25);
          } else {
            launchRocket(x, y, 1.15);
          }
        }, delay);
      });
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const s = stateRef.current;

    s.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const initStars = (w, h) => {
      const starCount = Math.min(130, Math.floor((w * h) / 11500));
      s.stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.45 + 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.008 + Math.random() * 0.02,
        color:
          Math.random() > 0.78
            ? '#fde68a'
            : Math.random() > 0.55
            ? '#bae6fd'
            : '#f8fafc',
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      s.width = w;
      s.height = h;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars(w, h);
    };

    resize();
    window.addEventListener('resize', resize);

    // Kick off a gentle welcome firework soon after load
    const introTimer = setTimeout(() => {
      if (!s.reducedMotion) {
        launchRocket(s.width * 0.28, s.height * 0.26, 0.95);
        launchRocket(s.width * 0.72, s.height * 0.22, 0.95);
      }
    }, 650);

    const animate = (timestamp) => {
      if (document.hidden) {
        s.rafId = requestAnimationFrame(animate);
        return;
      }

      const dt = s.lastTime ? Math.min((timestamp - s.lastTime) / 16.67, 2.2) : 1;
      s.lastTime = timestamp;

      // Clear frame cleanly so CSS midnight aurora gradients shine underneath
      ctx.clearRect(0, 0, s.width, s.height);

      // 1. Twinkling starfield
      for (let i = 0; i < s.stars.length; i += 1) {
        const star = s.stars[i];
        star.phase += star.speed * dt;
        const alpha = 0.24 + (Math.sin(star.phase) * 0.5 + 0.5) * 0.65;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 2. Ambient autonomous fireworks
      if (!s.reducedMotion && s.rockets.length < 4 && Math.random() < ambientRateRef.current * dt) {
        launchRocket(undefined, undefined, 0.9 + Math.random() * 0.25);
      }

      // 3. Update & render rockets
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = s.rockets.length - 1; i >= 0; i -= 1) {
        const r = s.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();

        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.08 * dt;

        // Draw comet trail
        for (let t = 0; t < r.trail.length; t += 1) {
          const p = r.trail[t];
          const progress = t / r.trail.length;
          ctx.globalAlpha = progress * 0.55;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.4 + progress * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Rocket head
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.ty || r.vy >= -0.8) {
          spawnExplosion(r.x, r.y, r.intensity);
          s.rockets.splice(i, 1);
        }
      }

      // 4. Update & render firework particles
      for (let i = s.particles.length - 1; i >= 0; i -= 1) {
        const p = s.particles[i];
        p.alpha -= p.decay * dt;
        if (p.alpha <= 0.01) {
          s.particles.splice(i, 1);
          continue;
        }

        if (p.flash) {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          grad.addColorStop(0, `rgba(255,255,255,${p.alpha * 0.75})`);
          grad.addColorStop(0.45, `${p.color}55`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = 1;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1.2 - p.alpha * 0.3), 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 3) p.trail.shift();

        p.vx *= Math.pow(p.friction, dt);
        p.vy *= Math.pow(p.friction, dt);
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Trail streak
        if (p.trail.length > 1) {
          ctx.globalAlpha = p.alpha * 0.38;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.85;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }

        // Sparkling particle tip
        const flicker = p.twinkle ? 0.65 + Math.random() * 0.35 : 1;
        ctx.globalAlpha = p.alpha * flicker;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 5. Falling golden & silver confetti
      if (s.confetti.length > 180) {
        s.confetti.splice(0, s.confetti.length - 180);
      }
      for (let i = s.confetti.length - 1; i >= 0; i -= 1) {
        const c = s.confetti[i];
        c.life += dt;
        if (c.life > c.maxLife || c.y > s.height + 40) {
          s.confetti.splice(i, 1);
          continue;
        }
        c.sway += c.swaySpeed * dt;
        c.x += (c.vx + Math.sin(c.sway) * 1.15) * dt;
        c.y += c.vy * dt;
        c.rot += c.rotSpeed * dt;

        const fadeOut = c.life > c.maxLife * 0.72 ? 1 - (c.life - c.maxLife * 0.72) / (c.maxLife * 0.28) : 1;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(Math.cos(c.sway * 1.6), 1);
        ctx.globalAlpha = fadeOut * 0.92;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      // Hard cap particles for silky 60fps on mobile devices
      if (s.particles.length > 460) {
        s.particles.splice(0, s.particles.length - 460);
      }

      s.rafId = requestAnimationFrame(animate);
    };

    s.rafId = requestAnimationFrame(animate);

    return () => {
      clearTimeout(introTimer);
      window.removeEventListener('resize', resize);
      if (s.rafId) cancelAnimationFrame(s.rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
});

export default CelebrationCanvas;
