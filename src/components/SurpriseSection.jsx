import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Gift, Quote, RefreshCw, Sparkles, Star } from 'lucide-react';
import { MOTIVATIONAL_QUOTES, SURPRISE_BLESSINGS } from '../data/wishesData';

export default function SurpriseSection({ onRevealSurprise, onCopy }) {
  const [revealedIndex, setRevealedIndex] = useState(null);
  const [isOpening, setIsOpening] = useState(false);

  const [quoteIndex, setQuoteIndex] = useState(0);
  const [quoteCopied, setQuoteCopied] = useState(false);

  const handleOpenSurprise = () => {
    setIsOpening(true);
    setTimeout(() => {
      setRevealedIndex((prev) => {
        if (prev === null) return Math.floor(Math.random() * SURPRISE_BLESSINGS.length);
        return (prev + 1 + Math.floor(Math.random() * (SURPRISE_BLESSINGS.length - 1))) % SURPRISE_BLESSINGS.length;
      });
      setIsOpening(false);
      onRevealSurprise?.();
    }, 380);
  };

  const handleNextQuote = () => {
    setQuoteIndex((prev) => {
      const next = (prev + 1 + Math.floor(Math.random() * (MOTIVATIONAL_QUOTES.length - 1))) % MOTIVATIONAL_QUOTES.length;
      return next;
    });
  };

  const activeBlessing = revealedIndex !== null ? SURPRISE_BLESSINGS[revealedIndex] : null;
  const activeQuote = MOTIVATIONAL_QUOTES[quoteIndex];

  const handleCopyQuote = () => {
    onCopy(`"${activeQuote.quote}" — ${activeQuote.author}`);
    setQuoteCopied(true);
    setTimeout(() => setQuoteCopied(false), 1800);
  };

  return (
    <section id="surprise" className="relative px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Surprise Wish Reveal Capsule */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="glass-panel-strong relative flex flex-col justify-between overflow-hidden rounded-[2rem] border-amber-300/20 p-7 sm:p-10"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-amber-400/18 blur-[70px]" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-200">
                <Gift className="h-3.5 w-3.5" />
                Surprise Wish Reveal
              </span>

              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Unlock Your <span className="text-gradient-gold">2027 Blessing</span>
              </h3>
              <p className="mt-2.5 text-sm text-slate-300/85">
                Tap the celestial capsule to unwrap a secret prophecy crafted for your new year.
              </p>
            </div>

            <div className="relative z-10 my-8 flex min-h-[210px] items-center justify-center">
              <AnimatePresence mode="wait">
                {!activeBlessing ? (
                  <motion.button
                    key="mystery-box"
                    type="button"
                    onClick={handleOpenSurprise}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.96 }}
                    animate={
                      isOpening
                        ? { rotate: [0, -8, 8, -5, 5, 0], scale: [1, 1.12, 0.92] }
                        : { y: [0, -8, 0] }
                    }
                    transition={
                      isOpening
                        ? { duration: 0.38 }
                        : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
                    }
                    className="group relative flex h-44 w-44 flex-col items-center justify-center rounded-[2rem] border border-amber-300/45 bg-gradient-to-br from-amber-400/20 via-purple-500/20 to-sky-400/20 shadow-[0_0_60px_rgba(251,191,36,0.28)] backdrop-blur-xl"
                  >
                    <div className="pointer-events-none absolute inset-0 rounded-[2rem] bg-gradient-to-tr from-transparent via-white/15 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                    <Gift className="h-14 w-14 text-amber-200 drop-shadow-[0_0_20px_rgba(251,191,36,0.65)] transition-transform duration-300 group-hover:rotate-6" />
                    <span className="mt-3 font-display text-xs font-bold uppercase tracking-[0.22em] text-amber-100">
                      Tap to Reveal
                    </span>
                  </motion.button>
                ) : (
                  <motion.div
                    key={activeBlessing.headline}
                    initial={{ opacity: 0, scale: 0.85, rotateX: 25, filter: 'blur(8px)' }}
                    animate={{ opacity: 1, scale: 1, rotateX: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, scale: 0.9, filter: 'blur(6px)' }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="glass-panel w-full rounded-3xl border-amber-300/35 bg-gradient-to-br from-amber-400/12 via-purple-500/10 to-sky-400/10 p-6 text-center shadow-[0_0_50px_rgba(251,191,36,0.18)]"
                  >
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-200">
                      <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                      {activeBlessing.vibe}
                    </div>
                    <h4 className="mt-3 font-display text-xl font-bold text-white sm:text-2xl">
                      {activeBlessing.headline}
                    </h4>
                    <p className="mt-3 text-sm leading-relaxed text-slate-200/90 sm:text-[15px]">
                      {activeBlessing.text}
                    </p>
                    <p className="mt-4 text-xs font-medium text-sky-200/80">
                      Lucky Aura: <span className="text-amber-200">{activeBlessing.luckyColor}</span>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative z-10 flex justify-center sm:justify-start">
              <button
                type="button"
                onClick={handleOpenSurprise}
                className="btn-celebrate inline-flex items-center gap-2 rounded-full px-6 py-3 font-display text-xs font-bold uppercase tracking-[0.16em] text-midnight-950 sm:text-sm"
              >
                <Sparkles className="h-4 w-4" />
                <span>{activeBlessing ? 'Reveal Another Wish' : 'Unwrap Blessing'}</span>
              </button>
            </div>
          </motion.div>

          {/* Random Motivational Quote Generator */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="glass-panel-strong relative flex flex-col justify-between overflow-hidden rounded-[2rem] border-sky-300/20 p-7 sm:p-10"
          >
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-60 w-60 rounded-full bg-sky-400/18 blur-[70px]" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/30 bg-sky-400/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-200">
                <Quote className="h-3.5 w-3.5" />
                Daily Spark
              </span>

              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Motivational <span className="text-gradient-luxury">Quote Generator</span>
              </h3>
              <p className="mt-2.5 text-sm text-slate-300/85">
                Carry a timeless line of wisdom into the first sunrise of 2027.
              </p>
            </div>

            <div className="relative z-10 my-8 flex min-h-[210px] items-center">
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={quoteIndex}
                  initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-panel w-full rounded-3xl border-white/12 p-7"
                >
                  <Quote className="mb-3 h-7 w-7 text-sky-300/55" />
                  <p className="font-serif text-xl italic leading-relaxed text-white sm:text-2xl">
                    &ldquo;{activeQuote.quote}&rdquo;
                  </p>
                  <footer className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-200/85">
                    <span className="h-px w-6 bg-amber-300/60" />
                    {activeQuote.author}
                  </footer>
                </motion.blockquote>
              </AnimatePresence>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleNextQuote}
                className="inline-flex items-center gap-2 rounded-full border border-sky-300/35 bg-sky-400/15 px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-sky-100 transition hover:border-sky-300/60 hover:bg-sky-400/25 sm:text-sm"
              >
                <RefreshCw className="h-4 w-4" />
                <span>New Quote</span>
              </button>

              <button
                type="button"
                onClick={handleCopyQuote}
                className="glass-panel inline-flex items-center gap-2 rounded-full border-white/15 px-5 py-3 text-xs font-medium text-slate-200 transition hover:border-white/35 hover:text-white sm:text-sm"
              >
                {quoteCopied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-300" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Quote</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
