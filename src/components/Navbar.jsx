import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Sparkles, Volume2, VolumeX, X, Flame } from 'lucide-react';

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#video-studio', label: 'Video Studio' },
  { href: '#fireworks-video', label: '30s Fireworks' },
  { href: '#wishes', label: 'Wishes' },
  { href: '#generator', label: 'Card' },
  { href: '#surprise', label: 'Surprise' },
];

export default function Navbar({
  isPlaying,
  isMuted,
  onToggleAudio,
  onFireworks,
  onBackToWelcome,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-4 py-2.5 transition-all duration-300 sm:px-5 ${
          scrolled
            ? 'glass-panel-strong border-white/15 shadow-[0_18px_50px_rgba(0,0,0,0.65)]'
            : 'glass-panel border-white/10'
        }`}
      >
        {/* Brand */}
        <button
          type="button"
          onClick={onBackToWelcome}
          className="group flex items-center gap-2.5 text-left"
          title="Return to Welcome Countdown"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-sky-300 to-purple-400 text-midnight-950 shadow-[0_0_20px_rgba(251,191,36,0.35)] transition-transform duration-300 group-hover:scale-105">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-display text-sm font-bold tracking-wider text-white sm:text-base">
            NY <span className="text-gradient-gold">&apos;27</span>
          </span>
        </button>

        {/* Desktop Links */}
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.08] hover:text-white lg:text-sm"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onFireworks}
            className="hidden items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/10 px-3.5 py-1.5 text-xs font-semibold text-amber-200 transition hover:border-amber-300/60 hover:bg-amber-400/20 sm:inline-flex"
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Fireworks</span>
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={isPlaying && !isMuted ? 'Mute music' : 'Play music'}
            className="flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 text-xs font-medium text-slate-100 transition hover:border-sky-300/40 hover:bg-white/[0.1]"
          >
            {isPlaying && !isMuted ? (
              <>
                <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                  <span className="eq-bar h-3 w-[2px] rounded-full bg-amber-300" style={{ animationDelay: '0s' }} />
                  <span className="eq-bar h-3 w-[2px] rounded-full bg-sky-300" style={{ animationDelay: '0.25s' }} />
                  <span className="eq-bar h-3 w-[2px] rounded-full bg-purple-300" style={{ animationDelay: '0.5s' }} />
                </span>
                <Volume2 className="h-3.5 w-3.5 text-amber-200" />
              </>
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition hover:bg-white/[0.12] md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel-strong mx-auto mt-2.5 max-w-sm overflow-hidden rounded-3xl border-white/15 p-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08] hover:text-white"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  onFireworks();
                  setMobileOpen(false);
                }}
                className="mt-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400/20 via-sky-400/20 to-purple-400/20 px-4 py-2.5 text-sm font-semibold text-amber-200"
              >
                <Flame className="h-4 w-4" />
                <span>Launch Fireworks</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
