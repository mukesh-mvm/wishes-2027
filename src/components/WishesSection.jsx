import React, { forwardRef, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Heart,
  Sparkles,
  Sun,
  Trophy,
  Activity,
  Compass,
  Wand2,
} from 'lucide-react';
import { NEW_YEAR_WISHES, WISH_CATEGORIES } from '../data/wishesData';

const CATEGORY_ICONS = {
  Happiness: Sun,
  Success: Trophy,
  Love: Heart,
  Health: Activity,
  'New Beginnings': Compass,
};

const WishCard = forwardRef(function WishCard({ wish, onCopy, onUseInCard }, ref) {
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });
  const [copied, setCopied] = useState(false);

  const Icon = CATEGORY_ICONS[wish.category] || Sparkles;

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleCopy = () => {
    onCopy(wish.message);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMove}
      onMouseLeave={() => setSpotlight((prev) => ({ ...prev, active: false }))}
      className={`glass-panel group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1.5 sm:p-7 ${wish.borderHover}`}
    >
      {/* Subtle category corner gradient */}
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${wish.gradient} opacity-70 transition-opacity duration-300 group-hover:opacity-100`}
      />

      {/* Interactive cursor spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spotlight.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${spotlight.x}% ${spotlight.y}%, ${wish.glow}, transparent 65%)`,
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-md">
            <Icon className={`h-5 w-5 ${wish.accent}`} />
          </div>
          <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[11px] font-medium tracking-wide text-slate-200/90">
            {wish.tag}
          </span>
        </div>

        <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-white">
          {wish.title}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-slate-300/90 sm:text-[15px]">
          &ldquo;{wish.message}&rdquo;
        </p>
      </div>

      <div className="relative z-10 mt-6 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
        <span className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${wish.accent}`}>
          {wish.category}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/30 hover:bg-white/[0.12] hover:text-white"
            aria-label="Copy wish message"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onUseInCard(wish.message)}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:border-amber-300/60 hover:bg-amber-400/20"
            title="Load this wish into your personalized greeting card"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>Use</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
});

export default function WishesSection({ onCopy, onUseInCard }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredWishes = useMemo(() => {
    if (selectedCategory === 'All') return NEW_YEAR_WISHES;
    return NEW_YEAR_WISHES.filter((w) => w.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <section id="wishes" className="relative px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-400/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-200">
            <Sparkles className="h-3 w-3" />
            Curated Blessings
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Heartfelt Wishes for <span className="text-gradient-luxury">2027</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300/80 sm:text-base">
            Words written for happiness, success, love, radiant health, and bold new beginnings.
            Copy any message or load it directly into your custom card.
          </p>
        </motion.div>

        {/* Filter Pills */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {WISH_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`relative rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm ${
                  active ? 'text-midnight-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="wish-filter-pill"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-200 via-amber-300 to-sky-200 shadow-[0_0_24px_rgba(251,191,36,0.35)]"
                  />
                )}
                {!active && (
                  <span className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.04]" />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        {/* Wish Grid */}
        <motion.div
          layout
          className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredWishes.map((wish) => (
              <WishCard
                key={wish.id}
                wish={wish}
                onCopy={onCopy}
                onUseInCard={onUseInCard}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
