import React from 'react';
import { AlignCenter, AlignLeft, Sparkles, Type, User } from 'lucide-react';
import {
  DEFAULT_WISH_EXAMPLE,
  TEXT_COLOR_OPTIONS,
  TEXT_FONT_OPTIONS,
  TEXT_POSITION_OPTIONS,
} from '../../utils/videoTemplates';
import { QUICK_MESSAGE_PRESETS } from '../../utils/demoPhotos';

export default function WishCustomizer({ config, onChange }) {
  const update = (patch) => onChange({ ...config, ...patch });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-white sm:text-xl">
            Step 3 — Personalize Your Greeting
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Customize names, message, colors, typography, and where text appears over photos.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            update({
              recipientName: config.recipientName || 'Rahul',
              message: DEFAULT_WISH_EXAMPLE,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD700]/35 bg-[#FFD700]/10 px-3 py-1.5 text-[11px] font-semibold text-[#FFD700] transition hover:bg-[#FFD700]/20"
        >
          <Sparkles className="h-3 w-3" />
          Fill Example
        </button>
      </div>

      {/* Names Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="vid-sender-name"
            className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]"
          >
            <User className="h-3.5 w-3.5" />
            Your Name
          </label>
          <input
            id="vid-sender-name"
            type="text"
            maxLength={32}
            value={config.senderName}
            onChange={(e) => update({ senderName: e.target.value })}
            placeholder="e.g., Mukesh"
            className="w-full rounded-2xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#FFD700]/70 focus:ring-2 focus:ring-[#FFD700]/20"
          />
        </div>

        <div>
          <label
            htmlFor="vid-recipient-name"
            className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]"
          >
            <User className="h-3.5 w-3.5" />
            Recipient Name
          </label>
          <input
            id="vid-recipient-name"
            type="text"
            maxLength={32}
            value={config.recipientName}
            onChange={(e) => update({ recipientName: e.target.value })}
            placeholder="e.g., Rahul, Family, Bestie"
            className="w-full rounded-2xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#FFD700]/70 focus:ring-2 focus:ring-[#FFD700]/20"
          />
        </div>
      </div>

      {/* Custom Message */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="vid-message"
            className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]"
          >
            <AlignLeft className="h-3.5 w-3.5" />
            Custom New Year Message
          </label>
          <span className="text-[11px] text-slate-400">{config.message.length}/200</span>
        </div>
        <textarea
          id="vid-message"
          rows={3}
          maxLength={200}
          value={config.message}
          onChange={(e) => update({ message: e.target.value })}
          placeholder="Dear Rahul, May 2027 bring you endless happiness, success, love and beautiful memories…"
          className="w-full resize-none rounded-2xl border border-white/15 bg-black/45 px-4 py-3 text-sm leading-relaxed text-white placeholder-slate-500 outline-none transition focus:border-[#FFD700]/70 focus:ring-2 focus:ring-[#FFD700]/20"
        />
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Quick Ideas:
          </span>
          {QUICK_MESSAGE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => update({ message: preset.text })}
              className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-[#FFD700]/50 hover:bg-[#FFD700]/10 hover:text-[#FFD700]"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Mini Typography Preview Pill */}
      <div className="overflow-hidden rounded-2xl border border-[#FFD700]/25 bg-gradient-to-r from-black/70 via-[#141005]/70 to-black/70 px-4 py-3 text-center">
        <p className="text-[10px] uppercase tracking-[0.22em] text-slate-400">Overlay Style Preview</p>
        <p
          className="mt-1 truncate text-base font-bold sm:text-lg"
          style={{ color: config.textColor, fontFamily: config.textFont }}
        >
          Happy New Year 2027{config.recipientName?.trim() ? `, ${config.recipientName.trim()}` : ''}!
        </p>
      </div>

      {/* Color Picker */}
      <div>
        <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">
          Headline Text Color
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          {TEXT_COLOR_OPTIONS.map((opt) => {
            const active = config.textColor === opt.value;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => update({ textColor: opt.value })}
                title={opt.label}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-[#FFD700] bg-white/10 text-white shadow-[0_0_16px_rgba(255,215,0,0.25)]'
                    : 'border-white/12 bg-black/35 text-slate-300 hover:border-white/30'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-black/30 shadow-inner"
                  style={{ backgroundColor: opt.value }}
                />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Font Family & Placement */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <span className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">
            <Type className="h-3.5 w-3.5 text-[#FFD700]" />
            Font Style
          </span>
          <div className="grid grid-cols-3 gap-2">
            {TEXT_FONT_OPTIONS.map((font) => {
              const active = config.textFont === font.family;
              return (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => update({ textFont: font.family })}
                  className={`rounded-xl border px-2.5 py-2.5 text-xs font-medium transition ${
                    active
                      ? 'border-[#FFD700] bg-[#FFD700]/15 text-[#FFD700]'
                      : 'border-white/12 bg-black/35 text-slate-300 hover:border-white/30'
                  }`}
                  style={{ fontFamily: font.family }}
                >
                  {font.label.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">
            <AlignCenter className="h-3.5 w-3.5 text-[#FFD700]" />
            Text Placement
          </span>
          <div className="grid grid-cols-3 gap-2">
            {TEXT_POSITION_OPTIONS.map((pos) => {
              const active = config.textPosition === pos.id;
              return (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => update({ textPosition: pos.id })}
                  className={`rounded-xl border px-2.5 py-2.5 text-xs font-semibold transition ${
                    active
                      ? 'border-[#FFD700] bg-[#FFD700] text-black shadow-[0_0_20px_rgba(255,215,0,0.3)]'
                      : 'border-white/12 bg-black/35 text-slate-300 hover:border-white/30'
                  }`}
                >
                  {pos.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
