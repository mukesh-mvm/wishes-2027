import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Clapperboard, Flame, PartyPopper, Sparkles, Wand2 } from 'lucide-react';
import HeroYear3D from './HeroYear3D';
import CountdownDisplay from './CountdownDisplay';

export default function CelebrationHero({
  timeLeft,
  onLaunchFinale,
  onLaunchConfetti,
  onLaunchBurst,
}) {
  return (
    <section
      id="home"
      className="relative flex min-h-screen flex-col items-center justify-center px-5 pb-12 pt-24 text-center sm:pt-24"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center">
        {/* Status pill */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="glass-panel inline-flex items-center gap-2 rounded-full border-amber-300/30 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.26em] text-amber-200 sm:text-xs"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300 shadow-[0_0_12px_#fbbf24]" />
          <span>{timeLeft.isNewYear ? 'Live • Welcome to 2027' : 'The Grand Countdown Is On'}</span>
        </motion.div>

        {/* Sub-headline */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="mt-4 font-serif text-xl italic text-slate-200/95 sm:text-3xl"
        >
          Goodbye 2026 — Happy New Year
        </motion.p>

        {/* 3D Interactive 2027 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="my-1 sm:my-2"
        >
          <HeroYear3D size="hero" onClick={onLaunchBurst} />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.28 }}
          className="max-w-2xl text-sm leading-relaxed text-slate-300/85 sm:text-lg"
        >
          May every dream you carry into midnight ignite with purpose, joy, and unmistakable
          brilliance. Create personalized keepsake cards and share the magic with everyone you love.
        </motion.p>

        {/* Compact Live Countdown */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.38 }}
          className="mt-6"
        >
          <CountdownDisplay timeLeft={timeLeft} compact />
        </motion.div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.48 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <a
            href="#video-studio"
            className="btn-celebrate inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-display text-sm font-bold tracking-wide text-midnight-950 sm:px-8"
          >
            <Clapperboard className="h-4 w-4" />
            <span>Create Video Wish</span>
          </a>

          <a
            href="#generator"
            className="glass-panel inline-flex items-center gap-2 rounded-full border-purple-300/30 px-6 py-3.5 text-sm font-medium text-purple-100 transition hover:border-purple-300/60 hover:bg-purple-400/15"
          >
            <Wand2 className="h-4 w-4 text-purple-300" />
            <span>Create Card</span>
          </a>

          <button
            type="button"
            onClick={onLaunchFinale}
            className="glass-panel inline-flex items-center gap-2 rounded-full border-amber-300/25 px-6 py-3.5 text-sm font-medium text-amber-100 transition hover:border-amber-300/55 hover:bg-amber-400/10"
          >
            <Flame className="h-4 w-4 text-amber-300" />
            <span>Grand Fireworks</span>
          </button>

          <button
            type="button"
            onClick={onLaunchConfetti}
            className="glass-panel inline-flex items-center gap-2 rounded-full border-sky-300/25 px-6 py-3.5 text-sm font-medium text-sky-100 transition hover:border-sky-300/55 hover:bg-sky-400/10"
          >
            <PartyPopper className="h-4 w-4 text-sky-300" />
            <span>Golden Confetti</span>
          </button>
        </motion.div>

        {/* Scroll cue */}
        <motion.a
          href="#video-studio"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-9 inline-flex flex-col items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-slate-400 transition hover:text-amber-200"
        >
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-amber-300/80" />
            Open Video Studio
          </span>
          <ArrowDown className="h-4 w-4 animate-bounce" />
        </motion.a>
      </div>
    </section>
  );
}
