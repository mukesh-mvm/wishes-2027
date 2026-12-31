import React from 'react';
import { Flame, RotateCcw, Sparkles } from 'lucide-react';

export default function Footer({ onReplayWelcome, onLaunchFinale }) {
  return (
    <footer className="relative border-t border-white/10 px-5 py-12 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
        <div>
          <div className="flex items-center justify-center gap-2 md:justify-start">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span className="font-display text-lg font-bold tracking-wide text-white">
              Cheers to <span className="text-gradient-gold">2027</span>
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            Goodbye 2026, Welcome 2027 — Wishing you happiness, success, love, and radiant health.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReplayWelcome}
            className="glass-panel inline-flex items-center gap-2 rounded-full border-white/15 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-sky-300/40 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Welcome Screen</span>
          </button>

          <button
            type="button"
            onClick={onLaunchFinale}
            className="glass-panel inline-flex items-center gap-2 rounded-full border-amber-300/30 bg-amber-400/10 px-4 py-2 text-xs font-semibold text-amber-200 transition hover:border-amber-300/60 hover:bg-amber-400/20"
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Grand Finale</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
