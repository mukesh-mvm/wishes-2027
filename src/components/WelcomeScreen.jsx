import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Volume2, VolumeX, Flame } from 'lucide-react';
import HeroYear3D from './HeroYear3D';
import CountdownDisplay from './CountdownDisplay';

export default function WelcomeScreen({
  timeLeft,
  onStartCelebration,
  onLaunchBurst,
  isPlaying,
  isMuted,
  onToggleAudio,
}) {
  return (
    <motion.section
      key="welcome-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08, filter: 'blur(18px)' }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex min-h-screen flex-col items-center justify-center px-5 py-12 text-center"
    >
      {/* Top minimal audio control */}
      <div className="fixed right-5 top-5 z-30 flex items-center gap-2 sm:right-8 sm:top-7">
        <button
          type="button"
          onClick={onToggleAudio}
          className="glass-panel flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-300/40 hover:text-white"
          aria-label={isPlaying && !isMuted ? 'Mute celebration music' : 'Play celebration music'}
        >
          {isPlaying && !isMuted ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-amber-300" />
              <span className="hidden sm:inline">Sound On</span>
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden sm:inline">Sound Off</span>
            </>
          )}
        </button>
      </div>

      {/* Main focal container */}
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        {/* Occasion pill */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="glass-panel inline-flex items-center gap-2 rounded-full border-amber-300/25 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.26em] text-amber-200/95 sm:text-xs"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          <span>Midnight Celebration Edition</span>
        </motion.div>

        {/* Required headline */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.2 }}
          className="mt-6 font-serif text-2xl italic tracking-wide text-slate-200 sm:text-3xl md:text-4xl"
        >
          Goodbye 2026,{' '}
          <span className="font-semibold not-italic text-gradient-gold">Welcome 2027!</span>
        </motion.h2>

        {/* 3D Glowing 2027 Monument */}
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="my-2 sm:my-3"
        >
          <HeroYear3D size="welcome" onClick={onLaunchBurst} />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.42 }}
          className="max-w-xl text-sm leading-relaxed text-slate-300/85 sm:text-base"
        >
          Step into a night of starlight, fireworks, heartfelt wishes, and custom greeting cards
          crafted to celebrate your brightest year yet.
        </motion.p>

        {/* Animated live countdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.52 }}
          className="mt-8 w-full"
        >
          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.28em] text-sky-200/75">
            {timeLeft.isNewYear ? 'Happy New Year!' : 'Countdown to January 1, 2027'}
          </p>
          <CountdownDisplay timeLeft={timeLeft} />
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.65 }}
          className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row"
        >
          <button
            type="button"
            onClick={onStartCelebration}
            className="btn-celebrate group inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 font-display text-sm font-bold uppercase tracking-[0.16em] text-midnight-950 sm:px-10 sm:text-base"
          >
            <Sparkles className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
            <span>Start Celebration</span>
          </button>

          <button
            type="button"
            onClick={onLaunchBurst}
            className="glass-panel inline-flex items-center justify-center gap-2 rounded-full border-white/15 px-6 py-4 text-sm font-medium text-slate-100 transition hover:border-sky-300/40 hover:bg-white/[0.08]"
          >
            <Flame className="h-4 w-4 text-amber-300" />
            <span>Ignite Fireworks</span>
          </button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          className="mt-7 text-[11px] tracking-wide text-slate-400/80"
        >
          Tip: Tap anywhere in the midnight sky to launch custom fireworks
        </motion.p>
      </div>
    </motion.section>
  );
}
