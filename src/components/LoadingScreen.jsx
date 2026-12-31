import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const start = performance.now();
    const duration = 1450;
    let frameId;
    let doneTimer;
    let cancelled = false;

    const tick = (now) => {
      if (cancelled) return;
      const elapsed = now - start;
      const ratio = Math.min(elapsed / duration, 1);
      // Smooth ease-out curve
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        doneTimer = setTimeout(() => {
          if (!cancelled) onCompleteRef.current?.();
        }, 200);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      if (frameId) cancelAnimationFrame(frameId);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, []);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06, filter: 'blur(12px)' }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#03050d]"
    >
      {/* Ambient center glow */}
      <div className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-gradient-to-tr from-amber-500/20 via-purple-500/15 to-sky-400/20 blur-[90px]" />

      <div className="relative flex flex-col items-center">
        {/* Progress ring */}
        <div className="relative flex h-36 w-36 items-center justify-center">
          <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="3"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="url(#loaderGrad)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
            <defs>
              <linearGradient id="loaderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#c084fc" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute flex flex-col items-center">
            <Sparkles className="mb-1 h-4 w-4 text-amber-300" />
            <span className="font-display text-2xl font-bold tracking-tight text-white">
              {progress}%
            </span>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-7 text-center"
        >
          <p className="font-display text-sm uppercase tracking-[0.35em] text-amber-200/80">
            {progress < 65 ? 'Closing 2026' : 'Igniting 2027'}
          </p>
          <p className="mt-2 font-serif text-lg italic text-slate-300/85">
            Preparing your midnight celebration…
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
