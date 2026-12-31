import React from 'react';
import { motion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import { VIDEO_TEMPLATES } from '../../utils/videoTemplates';

export default function TemplateSelector({ selectedTemplateId, onSelectTemplate }) {
  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-display text-lg font-bold text-white sm:text-xl">
          Step 4 — Select Video Style
        </h3>
        <p className="mt-0.5 text-xs text-slate-400">
          Each template transforms fireworks palettes, particles, ambient lighting, and slideshow transitions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {VIDEO_TEMPLATES.map((tpl) => {
          const active = tpl.id === selectedTemplateId;
          return (
            <motion.button
              key={tpl.id}
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectTemplate(tpl.id)}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition ${
                active
                  ? 'border-[#FFD700] shadow-[0_0_32px_rgba(255,215,0,0.28)] ring-1 ring-[#FFD700]/60'
                  : 'border-white/12 hover:border-[#D4AF37]/55'
              }`}
            >
              {/* Miniature animated visual scene card */}
              <div
                className={`relative flex h-28 w-full items-center justify-center overflow-hidden bg-gradient-to-br ${tpl.previewGradient}`}
              >
                {/* Glow orb */}
                <div
                  className="pointer-events-none h-24 w-24 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-125"
                  style={{ backgroundColor: tpl.glowColor }}
                />

                {/* Shimmer hover sheen */}
                <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                {/* Mini firework burst dots */}
                <span
                  className="absolute left-5 top-5 h-2 w-2 animate-pulse rounded-full opacity-90"
                  style={{ backgroundColor: tpl.primaryGold, boxShadow: `0 0 12px ${tpl.primaryGold}` }}
                />
                <span
                  className="absolute right-6 top-6 h-1.5 w-1.5 animate-pulse rounded-full opacity-85"
                  style={{ backgroundColor: tpl.secondaryGold, boxShadow: `0 0 10px ${tpl.secondaryGold}`, animationDelay: '0.4s' }}
                />
                <span
                  className="absolute bottom-5 left-9 h-1.5 w-1.5 animate-pulse rounded-full opacity-75"
                  style={{ backgroundColor: tpl.accent, boxShadow: `0 0 10px ${tpl.accent}`, animationDelay: '0.8s' }}
                />

                {/* Mini 3D 2027 */}
                <span
                  className="absolute font-display text-4xl font-bold tracking-tight drop-shadow-lg"
                  style={{
                    color: tpl.primaryGold,
                    textShadow: `0 4px 18px ${tpl.glowColor}`,
                  }}
                >
                  2027
                </span>

                {/* Active checkmark */}
                {active && (
                  <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#FFD700] text-black shadow-lg">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}

                <span
                  className={`absolute bottom-2 left-2.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tpl.badgeColor}`}
                >
                  <Sparkles className="h-2.5 w-2.5" />
                  {tpl.transitionLabel}
                </span>
              </div>

              {/* Meta */}
              <div className="flex-1 bg-[#0b0b0e] p-3.5">
                <p className="font-display text-sm font-bold text-white">{tpl.name}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{tpl.shortDesc}</p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
