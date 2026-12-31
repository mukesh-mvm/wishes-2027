import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function HeroYear3D({ size = 'hero', onClick }) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -y * 16,
      rotateY: x * 20,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const textSize =
    size === 'welcome'
      ? 'text-[5.5rem] sm:text-[8.5rem] md:text-[10.5rem] lg:text-[12rem]'
      : 'text-[6rem] sm:text-[9.5rem] md:text-[12rem] lg:text-[14rem]';

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className="relative inline-flex cursor-pointer select-none items-center justify-center py-2"
      style={{ perspective: '1000px' }}
      title="Click to launch a burst of fireworks!"
    >
      {/* Back radial neon halo */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-32 -translate-y-1/2 rounded-full bg-gradient-to-r from-amber-400/25 via-sky-400/25 to-purple-500/25 blur-[64px] sm:h-44" />

      <motion.div
        animate={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
        }}
        transition={{ type: 'spring', stiffness: 160, damping: 18, mass: 0.6 }}
        className="relative will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* 3D Extruded shadow layers */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 font-display font-bold leading-none tracking-[-0.04em] text-indigo-950/80 ${textSize}`}
          style={{ transform: 'translate3d(0px, 12px, -36px)' }}
        >
          2027
        </span>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 font-display font-bold leading-none tracking-[-0.04em] text-amber-500/20 ${textSize}`}
          style={{ transform: 'translate3d(0px, 6px, -18px)' }}
        >
          2027
        </span>

        {/* Specular shimmer main face */}
        <motion.h1
          animate={{ backgroundPosition: ['0% 0%', '0% 100%', '0% 0%'] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className={`year-3d relative font-display font-bold leading-none tracking-[-0.04em] ${textSize}`}
        >
          2027
        </motion.h1>

        {/* Reflective highlight sheen */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 font-display font-bold leading-none tracking-[-0.04em] text-white/10 ${textSize}`}
          style={{
            WebkitMaskImage:
              'linear-gradient(115deg, transparent 35%, rgba(0,0,0,0.9) 50%, transparent 65%)',
            maskImage:
              'linear-gradient(115deg, transparent 35%, rgba(0,0,0,0.9) 50%, transparent 65%)',
          }}
        >
          2027
        </span>
      </motion.div>
    </div>
  );
}
