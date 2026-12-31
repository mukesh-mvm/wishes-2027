import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PartyPopper } from 'lucide-react';

function pad(value) {
  return String(value).padStart(2, '0');
}

export default function CountdownDisplay({ timeLeft, compact = false }) {
  if (timeLeft.isNewYear) {
    return (
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass-panel inline-flex items-center gap-3 rounded-full border-amber-300/40 px-6 py-3 text-amber-200 shadow-[0_0_40px_rgba(251,191,36,0.25)]"
      >
        <PartyPopper className="h-5 w-5 text-amber-300" />
        <span className="font-display text-sm font-semibold uppercase tracking-[0.2em] sm:text-base">
          It&apos;s Officially 2027! Celebrate Loudly
        </span>
      </motion.div>
    );
  }

  const units = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds },
  ];

  return (
    <div
      className={`flex items-center justify-center ${
        compact ? 'gap-2 sm:gap-3' : 'gap-2.5 sm:gap-4'
      }`}
    >
      {units.map((unit) => (
        <div
          key={unit.label}
          className={`glass-panel group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-white/15 ${
            compact
              ? 'h-[68px] w-[68px] sm:h-[76px] sm:w-[82px]'
              : 'h-[82px] w-[74px] sm:h-[106px] sm:w-[104px] md:h-[118px] md:w-[116px]'
          }`}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/50 to-transparent" />
          <div className="relative flex h-9 items-center justify-center overflow-hidden sm:h-12">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={unit.value}
                initial={{ y: 18, opacity: 0, filter: 'blur(4px)' }}
                animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                exit={{ y: -18, opacity: 0, filter: 'blur(4px)' }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className={`font-display font-bold tabular-nums tracking-tight text-gradient-luxury ${
                  compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                }`}
              >
                {pad(unit.value)}
              </motion.span>
            </AnimatePresence>
          </div>
          <span
            className={`mt-1 font-medium uppercase tracking-[0.2em] text-slate-300/75 ${
              compact ? 'text-[9px]' : 'text-[10px] sm:text-xs'
            }`}
          >
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}
