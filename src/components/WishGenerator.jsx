import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  Loader2,
  MessageCircle,
  Share2,
  Sparkles,
  User,
  Wand2,
} from 'lucide-react';
import { CARD_THEMES, RELATIONSHIP_TONES } from '../data/wishesData';
import { downloadGreetingCard, generateGreetingCardBlob } from '../utils/cardExporter';

export default function WishGenerator({
  externalMessage,
  onClearExternalMessage,
  onCopy,
  onNotify,
  onCelebrateGenerate,
}) {
  const [recipientName, setRecipientName] = useState('');
  const [senderName, setSenderName] = useState('');
  const [toneId, setToneId] = useState('universal');
  const [customMessage, setCustomMessage] = useState(RELATIONSHIP_TONES[0].message);
  const [themeId, setThemeId] = useState(CARD_THEMES[0].id);

  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [pulseKey, setPulseKey] = useState(0);

  const activeTheme = CARD_THEMES.find((t) => t.id === themeId) || CARD_THEMES[0];
  const displayName = recipientName.trim() || 'Dear Friend';
  const greetingHeadline = `Happy New Year 2027, ${displayName}!`;

  useEffect(() => {
    if (externalMessage) {
      setCustomMessage(externalMessage);
      setPulseKey((k) => k + 1);
      onClearExternalMessage?.();
    }
  }, [externalMessage, onClearExternalMessage]);

  const handleToneSelect = (tone) => {
    setToneId(tone.id);
    setCustomMessage(tone.message);
  };

  const buildShareText = () => {
    const signOff = senderName.trim() ? `\n\n— Warmest wishes, ${senderName.trim()}` : '';
    return `✨ ${greetingHeadline} 🎆\n\n${customMessage.trim()}${signOff}\n\n🥂 Goodbye 2026, Welcome 2027!`;
  };

  const handleGenerateSpark = (e) => {
    e.preventDefault();
    setPulseKey((k) => k + 1);
    onCelebrateGenerate?.();
    onNotify?.(`Card crafted for ${displayName}!`, 'sparkle');
  };

  const handleCopyGreeting = () => {
    onCopy(buildShareText());
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(buildShareText());
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
    onNotify?.('Opening WhatsApp to share your wish!', 'sparkle');
  };

  const handleDownloadCard = async () => {
    try {
      setIsDownloading(true);
      await downloadGreetingCard({
        recipientName: displayName,
        senderName,
        message: customMessage,
        theme: activeTheme,
      });
      onCelebrateGenerate?.();
      onNotify?.('High-res 2027 greeting card downloaded!', 'success');
    } catch {
      onNotify?.('Could not export card image. Please try again.', 'sparkle');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleWebShare = async () => {
    const shareText = buildShareText();
    if (!navigator.share) {
      onCopy(shareText);
      onNotify?.('Web Share unavailable — greeting copied instead!', 'sparkle');
      return;
    }

    try {
      setIsSharing(true);
      const blob = await generateGreetingCardBlob({
        recipientName: displayName,
        senderName,
        message: customMessage,
        theme: activeTheme,
      });

      if (blob) {
        const file = new File([blob], `happy-new-year-2027.png`, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: greetingHeadline,
            text: shareText,
            files: [file],
          });
          onNotify?.('Greeting card shared!', 'success');
          return;
        }
      }

      await navigator.share({
        title: greetingHeadline,
        text: shareText,
      });
      onNotify?.('Greeting shared!', 'success');
    } catch (err) {
      if (err && err.name !== 'AbortError') {
        onCopy(shareText);
        onNotify?.('Copied greeting to clipboard instead!', 'sparkle');
      }
    } finally {
      setIsSharing(false);
    }
  };

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -y * 12, rotateY: x * 14 });
  };

  return (
    <section id="generator" className="relative px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/30 bg-purple-400/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-purple-200">
            <Wand2 className="h-3.5 w-3.5" />
            Personalized Wishes Studio
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Craft &amp; Share a <span className="text-gradient-luxury">Custom Card</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300/80 sm:text-base">
            Enter a name, pick a luxury theme, and instantly download a high-resolution keepsake
            card or share directly on WhatsApp.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Controls Form */}
          <motion.form
            onSubmit={handleGenerateSpark}
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="glass-panel-strong rounded-[2rem] border-white/12 p-6 sm:p-8 lg:col-span-6"
          >
            <div className="space-y-5">
              {/* Recipient Name */}
              <div>
                <label
                  htmlFor="recipient-name"
                  className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-200/90"
                >
                  <User className="h-3.5 w-3.5" />
                  Recipient Name
                </label>
                <input
                  id="recipient-name"
                  type="text"
                  maxLength={36}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Enter a name (e.g., Aarav, Maya, Mom)…"
                  className="w-full rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3.5 text-sm text-white placeholder-slate-400/70 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20 sm:text-base"
                />
              </div>

              {/* Sender Name */}
              <div>
                <label
                  htmlFor="sender-name"
                  className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-300/85"
                >
                  Your Name <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="sender-name"
                  type="text"
                  maxLength={32}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="From…"
                  className="w-full rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-slate-400/70 outline-none transition focus:border-sky-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-sky-300/20"
                />
              </div>

              {/* Tone Selector */}
              <div>
                <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-300/85">
                  Tone / Relationship
                </span>
                <div className="flex flex-wrap gap-2">
                  {RELATIONSHIP_TONES.map((tone) => {
                    const active = toneId === tone.id;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => handleToneSelect(tone)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'bg-amber-300 text-midnight-950 shadow-[0_0_20px_rgba(251,191,36,0.35)]'
                            : 'border border-white/12 bg-white/[0.04] text-slate-200 hover:border-white/30'
                        }`}
                      >
                        {tone.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Message */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="wish-message"
                    className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300/85"
                  >
                    Greeting Message
                  </label>
                  <span className="text-[11px] text-slate-400">{customMessage.length}/220</span>
                </div>
                <textarea
                  id="wish-message"
                  rows={3}
                  maxLength={220}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full resize-none rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm leading-relaxed text-white outline-none transition focus:border-purple-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-purple-300/20"
                />
              </div>

              {/* Theme Picker */}
              <div>
                <span className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-300/85">
                  Card Aesthetic
                </span>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {CARD_THEMES.map((theme) => {
                    const active = theme.id === themeId;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setThemeId(theme.id)}
                        className={`flex flex-col items-center gap-2 rounded-2xl border p-2.5 text-center transition ${
                          active
                            ? 'border-amber-300/70 bg-white/[0.1] shadow-[0_0_24px_rgba(251,191,36,0.18)]'
                            : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                        }`}
                      >
                        <span
                          className={`h-7 w-full rounded-xl bg-gradient-to-r ${theme.swatch} shadow-inner`}
                        />
                        <span className="text-[11px] font-medium text-slate-200">
                          {theme.name.split(' ')[1] || theme.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Generate Sparkle CTA */}
              <button
                type="submit"
                className="btn-celebrate flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 font-display text-sm font-bold uppercase tracking-[0.15em] text-midnight-950"
              >
                <Sparkles className="h-4 w-4" />
                <span>Generate Magic Card</span>
              </button>
            </div>
          </motion.form>

          {/* Live Animated Greeting Card Preview + Sharing Suite */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="flex flex-col items-center lg:col-span-6"
          >
            {/* 3D Tilt Wrapper */}
            <div
              onMouseMove={handleCardMove}
              onMouseLeave={() => setTilt({ rotateX: 0, rotateY: 0 })}
              className="w-full max-w-[460px]"
              style={{ perspective: '1100px' }}
            >
              <motion.div
                key={pulseKey}
                initial={pulseKey > 0 ? { scale: 0.94, opacity: 0.8 } : false}
                animate={{
                  scale: 1,
                  opacity: 1,
                  rotateX: tilt.rotateX,
                  rotateY: tilt.rotateY,
                }}
                transition={{ type: 'spring', stiffness: 170, damping: 18 }}
                className={`relative overflow-hidden rounded-[2rem] border bg-gradient-to-br p-7 text-center shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)] sm:p-9 ${activeTheme.bgClass} ${activeTheme.borderClass}`}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Decorative glowing orbs inside card */}
                <div
                  className={`pointer-events-none absolute -left-16 -top-16 h-52 w-52 rounded-full blur-[65px] ${activeTheme.orbOne}`}
                />
                <div
                  className={`pointer-events-none absolute -bottom-16 -right-16 h-52 w-52 rounded-full blur-[65px] ${activeTheme.orbTwo}`}
                />

                {/* Top specular edge */}
                <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />

                {/* Inner framed card */}
                <div className="relative z-10 flex min-h-[410px] flex-col items-center justify-between rounded-[1.4rem] border border-white/12 bg-white/[0.03] px-5 py-7 backdrop-blur-md sm:px-7">
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.26em] ${activeTheme.badgeClass}`}
                  >
                    <Sparkles className="h-3 w-3" />
                    New Year Edition • 2027
                  </div>

                  <div className="my-4">
                    <p className="font-serif text-sm italic text-slate-300/85">
                      Goodbye 2026 • Welcome
                    </p>
                    <p className="mt-1 font-display text-6xl font-bold tracking-tight text-gradient-luxury drop-shadow-[0_0_28px_rgba(251,191,36,0.28)] sm:text-7xl">
                      2027
                    </p>

                    <div className="mx-auto my-4 h-px w-24 bg-gradient-to-r from-transparent via-amber-200/70 to-transparent" />

                    <h3 className="text-sm font-medium text-slate-200/90 sm:text-base">
                      Happy New Year 2027,
                    </h3>
                    <p
                      className={`mt-1 break-words font-serif text-2xl font-semibold italic sm:text-3xl ${activeTheme.accentText}`}
                    >
                      {displayName}!
                    </p>

                    <p className="mt-4 text-xs leading-relaxed text-slate-200/88 sm:text-sm">
                      {customMessage || 'Wishing you a joyful, bright, and extraordinary 2027!'}
                    </p>
                  </div>

                  <div className="w-full border-t border-white/10 pt-3.5">
                    <p className="font-serif text-xs italic text-amber-100/90 sm:text-sm">
                      {senderName.trim()
                        ? `Warmest wishes, ${senderName.trim()}`
                        : 'With sparkling wishes for your brightest year'}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Sharing & Export Buttons */}
            <div className="mt-6 grid w-full max-w-[460px] grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleDownloadCard}
                disabled={isDownloading}
                className="btn-celebrate col-span-2 inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 font-display text-sm font-bold text-midnight-950 disabled:opacity-70"
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Rendering PNG…</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Download Card (HD PNG)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-xs font-semibold text-emerald-200 transition hover:border-emerald-300/60 hover:bg-emerald-500/25 sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleWebShare}
                disabled={isSharing}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-sky-300/35 bg-sky-500/15 px-4 py-3 text-xs font-semibold text-sky-200 transition hover:border-sky-300/60 hover:bg-sky-500/25 disabled:opacity-70 sm:text-sm"
              >
                {isSharing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Share2 className="h-4 w-4" />
                )}
                <span>Share Card</span>
              </button>

              <button
                type="button"
                onClick={handleCopyGreeting}
                className="glass-panel col-span-2 inline-flex items-center justify-center gap-2 rounded-2xl border-white/15 px-4 py-3 text-xs font-medium text-slate-100 transition hover:border-amber-300/40 hover:bg-white/[0.08] sm:text-sm"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-300" />
                    <span>Greeting Message Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-amber-300" />
                    <span>Copy Greeting Message</span>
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
