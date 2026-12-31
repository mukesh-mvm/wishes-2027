import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, HeartHandshake, Rocket, Sparkles, Star, Sun } from 'lucide-react';
import { WORDS_OF_THE_YEAR, YEAR_PILLARS } from '../data/wishesData';

const PILLAR_ICONS = [Rocket, Sun, HeartHandshake, Star];

export default function YourYearSection({ onCelebrateWord }) {
  const [selectedWord, setSelectedWord] = useState(WORDS_OF_THE_YEAR[0]);

  const handleSelectWord = (item) => {
    setSelectedWord(item);
    onCelebrateWord?.();
  };

  return (
    <section id="your-year" className="relative px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        {/* Highlight Banner */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="glass-panel-strong relative overflow-hidden rounded-[2rem] border-white/15 p-7 sm:p-10 md:p-14"
        >
          {/* Ambient aurora streaks */}
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-amber-400/18 blur-[80px]" />
          <div className="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-purple-500/20 blur-[90px]" />
          <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-amber-200/60 to-transparent" />

          <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Heading */}
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-sky-400/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-sky-200">
                <Flame className="h-3.5 w-3.5 text-amber-300" />
                The Manifesto
              </span>

              <h2 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl">
                2027 is <span className="text-gradient-luxury">Your Year!</span>
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
                Every chapter before this was training for what you are about to build. Choose your
                guiding word for 2027 and step into the midnight hour with unmistakable intention.
              </p>

              {/* Word of the year selector */}
              <div className="mt-7 flex flex-wrap gap-2">
                {WORDS_OF_THE_YEAR.map((item) => {
                  const isActive = selectedWord.word === item.word;
                  return (
                    <button
                      key={item.word}
                      type="button"
                      onClick={() => handleSelectWord(item)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition sm:text-sm ${
                        isActive
                          ? `bg-gradient-to-r ${item.gradient} text-midnight-950 shadow-[0_0_24px_rgba(255,255,255,0.25)]`
                          : 'border border-white/15 bg-white/[0.04] text-slate-200 hover:border-white/35 hover:bg-white/[0.1]'
                      }`}
                    >
                      {item.word}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Interactive Affirmation Card */}
            <div className="lg:col-span-5">
              <div className="glass-panel relative min-h-[220px] overflow-hidden rounded-3xl border-white/15 p-7 sm:p-8">
                <div className="pointer-events-none absolute right-5 top-5 opacity-25">
                  <Sparkles className="h-10 w-10 text-amber-200" />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-amber-200/80">
                  Your 2027 Intention
                </p>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedWord.word}
                    initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-4"
                  >
                    <h3
                      className={`bg-gradient-to-r ${selectedWord.gradient} bg-clip-text font-display text-3xl font-bold text-transparent sm:text-4xl`}
                    >
                      {selectedWord.word}
                    </h3>
                    <p className="mt-4 font-serif text-lg italic leading-relaxed text-slate-100/95">
                      &ldquo;{selectedWord.affirmation}&rdquo;
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* 4 Pillars Grid */}
          <div className="relative z-10 mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {YEAR_PILLARS.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.55, delay: idx * 0.08 }}
                  className={`group rounded-2xl border border-white/10 bg-gradient-to-br ${pillar.color} p-5 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-white/25`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] transition-transform duration-300 group-hover:scale-110">
                    <Icon className={`h-5 w-5 ${pillar.iconColor}`} />
                  </div>
                  <h4 className="mt-4 font-display text-lg font-semibold text-white">
                    {pillar.title}
                  </h4>
                  <p className="mt-1 text-xs font-medium text-amber-200/80">{pillar.subtitle}</p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300/85 sm:text-[13px]">
                    {pillar.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
