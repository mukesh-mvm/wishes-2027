import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  HelpCircle,
  ImagePlus,
  Monitor,
  Music,
  Palette,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Type,
  Wand2,
} from 'lucide-react';
import PhotoUploader from './PhotoUploader';
import MusicSelector from './MusicSelector';
import WishCustomizer from './WishCustomizer';
import TemplateSelector from './TemplateSelector';
import VideoPreview from './VideoPreview';
import VideoExporter from './VideoExporter';
import { DEFAULT_MUSIC_TRACKS } from '../../utils/defaultMusicTracks';
import { fetchTrendingByCategory } from '../../utils/trendingMusicApi';
import {
  DEFAULT_WISH_EXAMPLE,
  TEXT_FONT_OPTIONS,
  VIDEO_TEMPLATES,
} from '../../utils/videoTemplates';
import { generateDemoPhotos, QUICK_MOOD_PRESETS } from '../../utils/demoPhotos';

const STEPS = [
  { id: 1, title: 'Photos', icon: ImagePlus },
  { id: 2, title: 'Music', icon: Music },
  { id: 3, title: 'Greeting', icon: Type },
  { id: 4, title: 'Style', icon: Palette },
];

const INITIAL_WISH_CONFIG = {
  senderName: '',
  recipientName: '',
  message: DEFAULT_WISH_EXAMPLE,
  textColor: '#FFD700',
  textFont: TEXT_FONT_OPTIONS[0].family,
  textPosition: 'bottom',
};

export default function VideoCreator({ onPauseAmbientMusic, onNotify }) {
  const [activeStep, setActiveStep] = useState(1);
  const [photos, setPhotos] = useState([]);
  const [aspectRatio, setAspectRatio] = useState('16:9');

  // Music state — auto-selects first default track on open
  const [musicSource, setMusicSource] = useState('default');
  const [selectedTrackId, setSelectedTrackId] = useState(DEFAULT_MUSIC_TRACKS[0].id);
  const [selectedTrendingTrack, setSelectedTrendingTrack] = useState(null);
  const [customSong, setCustomSong] = useState(null);
  const [volume, setVolume] = useState(0.8);

  const [wishConfig, setWishConfig] = useState(INITIAL_WISH_CONFIG);
  const [selectedTemplateId, setSelectedTemplateId] = useState(VIDEO_TEMPLATES[0].id);
  const [isExporting, setIsExporting] = useState(false);
  const [showGuide, setShowGuide] = useState(true);

  const previewRef = useRef(null);
  const photosRef = useRef(photos);
  const customSongRef = useRef(customSong);
  photosRef.current = photos;
  customSongRef.current = customSong;

  // Clean up object URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => {
        if (p.url) URL.revokeObjectURL(p.url);
      });
      if (customSongRef.current?.url) {
        URL.revokeObjectURL(customSongRef.current.url);
      }
    };
  }, []);

  // Automatically fetch & select the first New Year Wishes trending song on studio open
  const autoPickedRef = useRef(false);
  useEffect(() => {
    if (autoPickedRef.current) return;
    autoPickedRef.current = true;
    let cancelled = false;
    fetchTrendingByCategory('new-year-wishes')
      .then((list) => {
        if (!cancelled && list.length > 0) {
          setSelectedTrendingTrack((prev) => prev || list[0]);
          setMusicSource((prev) => (prev === 'custom' ? prev : 'trending'));
        }
      })
      .catch(() => {
        // Silently keep built-in default track if offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedTemplate = useMemo(
    () => VIDEO_TEMPLATES.find((t) => t.id === selectedTemplateId) || VIDEO_TEMPLATES[0],
    [selectedTemplateId]
  );

  const selectedTrack = useMemo(
    () => DEFAULT_MUSIC_TRACKS.find((t) => t.id === selectedTrackId) || DEFAULT_MUSIC_TRACKS[0],
    [selectedTrackId]
  );

  const handleAddPhotos = useCallback(
    (items) => {
      setPhotos((prev) => [...prev, ...items]);
      onNotify?.(`Added ${items.length} photo${items.length === 1 ? '' : 's'} to your video!`, 'sparkle');
    },
    [onNotify]
  );

  const handleRemovePhoto = useCallback((id) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.url) URL.revokeObjectURL(target.url);
      return prev.filter((p) => p.id !== id);
    });
  }, []);

  const handleReorderPhotos = useCallback((nextPhotos) => {
    setPhotos(nextPhotos);
  }, []);

  const handleSelectDefaultTrack = useCallback((trackId) => {
    setSelectedTrackId(trackId);
    setMusicSource('default');
  }, []);

  const handleSelectTrendingTrack = useCallback(
    (track) => {
      setSelectedTrendingTrack(track);
      setMusicSource('trending');
      onNotify?.(`Added trending song: ${track.title}`, 'sparkle');
    },
    [onNotify]
  );

  const handleUploadCustomSong = useCallback(
    (songObj) => {
      // Replace previous uploaded song URL if different
      setCustomSong((prev) => {
        if (prev?.url && prev.url !== songObj.url) {
          URL.revokeObjectURL(prev.url);
        }
        return songObj;
      });
      setMusicSource('custom');
      onNotify?.(`Using your song: ${songObj.name}`, 'sparkle');
    },
    [onNotify]
  );

  const handleRemoveCustomSong = useCallback(() => {
    setCustomSong((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
    setMusicSource('default');
    onNotify?.('Switched back to default celebration music.', 'success');
  }, [onNotify]);

  const handlePauseAllOtherAudio = useCallback(() => {
    onPauseAmbientMusic?.();
    previewRef.current?.pause();
  }, [onPauseAmbientMusic]);

  const handleApplyMoodPreset = useCallback(
    async (preset) => {
      setSelectedTemplateId(preset.templateId);
      setSelectedTrackId(preset.trackId);
      setMusicSource('default');
      setWishConfig((prev) => ({
        ...prev,
        textColor: preset.textColor,
        textFont: preset.fontFamily,
      }));
      // Jump preview to the jaw-dropping 3D 2027 burst scene so the user sees the style instantly!
      previewRef.current?.jumpTo?.(5.2);
      onNotify?.(`${preset.emoji} ${preset.label} preset applied!`, 'sparkle');
    },
    [onNotify]
  );

  const handleQuickDemoLaunch = useCallback(async () => {
    try {
      const demos = await generateDemoPhotos();
      setPhotos((prev) => {
        if (prev.length >= 15) {
          demos.forEach((d) => URL.revokeObjectURL(d.url));
          return prev;
        }
        const room = 15 - prev.length;
        const slice = demos.slice(0, room);
        demos.slice(room).forEach((d) => URL.revokeObjectURL(d.url));
        return [...prev, ...slice];
      });
      previewRef.current?.jumpTo?.(9.4);
      onNotify?.('3 luxury demo photos loaded! Hit Play to preview.', 'sparkle');
    } catch {
      onNotify?.('Could not load demo photos.', 'sparkle');
    }
  }, [onNotify]);

  const readinessPct =
    (photos.length > 0 ? 40 : 0) +
    20 + // Music auto-selected
    (wishConfig.message.trim().length > 0 ? 20 : 0) +
    20; // Template auto-selected

  const handleResetProject = useCallback(() => {
    previewRef.current?.pause();
    photos.forEach((p) => {
      if (p.url) URL.revokeObjectURL(p.url);
    });
    if (customSong?.url) URL.revokeObjectURL(customSong.url);

    setPhotos([]);
    setCustomSong(null);
    setSelectedTrendingTrack(null);
    setMusicSource('default');
    setSelectedTrackId(DEFAULT_MUSIC_TRACKS[0].id);
    setVolume(0.8);
    setWishConfig(INITIAL_WISH_CONFIG);
    setSelectedTemplateId(VIDEO_TEMPLATES[0].id);
    setAspectRatio('16:9');
    setActiveStep(1);
    onNotify?.('Video project reset cleanly.', 'success');
  }, [customSong?.url, onNotify, photos]);

  return (
    <section
      id="video-studio"
      className="relative px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      {/* Luxury #080808 + Gold Backdrop Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 mx-auto h-[520px] max-w-6xl rounded-full bg-gradient-to-r from-[#FFD700]/10 via-[#D4AF37]/12 to-[#FFB700]/10 blur-[140px]"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD700]/40 bg-[#FFD700]/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.26em] text-[#FFD700]">
            <Clapperboard className="h-3.5 w-3.5" />
            New Year 2027 Video Studio
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Create Your Own{' '}
            <span className="bg-gradient-to-r from-[#FFF3B0] via-[#FFD700] to-[#D4AF37] bg-clip-text text-transparent">
              2027 Video Wishes
            </span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300/85 sm:text-base">
            Turn your favorite photos, a custom song or built-in soundtrack, and heartfelt message
            into a cinematic fireworks greeting video — rendered 100% locally in your browser.
          </p>
        </motion.div>

        {/* Quick One-Click Mood Presets Bar */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
        >
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
            <Wand2 className="h-3.5 w-3.5" />
            Instant Vibe:
          </span>
          {QUICK_MOOD_PRESETS.map((preset) => {
            const active = selectedTemplateId === preset.templateId && selectedTrackId === preset.trackId && musicSource === 'default';
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isExporting}
                onClick={() => handleApplyMoodPreset(preset)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-[#FFD700] bg-[#FFD700]/18 text-[#FFD700] shadow-[0_0_22px_rgba(255,215,0,0.28)]'
                    : 'border-white/12 bg-black/50 text-slate-200 hover:border-[#D4AF37]/55 hover:text-white'
                }`}
              >
                <span>{preset.emoji}</span>
                <span>{preset.label}</span>
              </button>
            );
          })}

          {photos.length === 0 && (
            <button
              type="button"
              disabled={isExporting}
              onClick={handleQuickDemoLaunch}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-4 py-1.5 text-xs font-bold text-emerald-200 shadow-[0_0_20px_rgba(52,211,153,0.2)] transition hover:bg-emerald-500/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Try Demo Photos
            </button>
          )}
        </motion.div>

        {/* Studio Main Shell */}
        <div className="mt-6 rounded-[2rem] border border-[#FFD700]/30 bg-[#080808]/94 p-4 shadow-[0_32px_100px_-20px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,215,0,0.18)] backdrop-blur-2xl sm:p-7">
          {/* Studio Readiness Progress Bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/50 px-4 py-2.5">
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className={`h-4 w-4 ${readinessPct === 100 ? 'text-emerald-300' : 'text-[#FFD700]'}`}
              />
              <span className="text-xs font-semibold text-white">
                {readinessPct === 100
                  ? 'All set! Ready to generate your HD video'
                  : 'Add at least 1 photo to unlock video export'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-2 w-28 overflow-hidden rounded-full bg-white/10 sm:w-40">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    readinessPct === 100
                      ? 'bg-gradient-to-r from-emerald-400 via-[#FFD700] to-[#FFF3B0]'
                      : 'bg-gradient-to-r from-[#D4AF37] to-[#FFD700]'
                  }`}
                  style={{ width: `${readinessPct}%` }}
                />
              </div>
              <span className="font-display text-xs font-bold tabular-nums text-[#FFD700]">
                {readinessPct}%
              </span>
            </div>
          </div>

          {/* Top Toolbar: Aspect Ratio, Guide Toggle, Reset */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            {/* Step Progress Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {STEPS.map((step) => {
                const Icon = step.icon;
                const active = activeStep === step.id;
                const done =
                  (step.id === 1 && photos.length > 0) ||
                  (step.id === 2) ||
                  (step.id === 3 && wishConfig.message.trim().length > 0) ||
                  (step.id === 4);

                return (
                  <button
                    key={step.id}
                    type="button"
                    disabled={isExporting}
                    onClick={() => setActiveStep(step.id)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:px-4 ${
                      active
                        ? 'border-[#FFD700] bg-gradient-to-r from-[#FFD700] to-[#D4AF37] text-[#080808] shadow-[0_0_24px_rgba(255,215,0,0.35)]'
                        : done
                        ? 'border-[#FFD700]/30 bg-[#FFD700]/[0.07] text-[#FDE68A] hover:border-[#FFD700]/60'
                        : 'border-white/12 bg-white/[0.03] text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>
                      {step.id}. {step.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Controls */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Aspect Ratio Toggle */}
              <div className="inline-flex rounded-full border border-white/12 bg-black/60 p-1">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setAspectRatio('16:9')}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    aspectRatio === '16:9'
                      ? 'bg-[#FFD700] text-black'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Monitor className="h-3 w-3" />
                  16:9
                </button>
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setAspectRatio('9:16')}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    aspectRatio === '9:16'
                      ? 'bg-[#FFD700] text-black'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Smartphone className="h-3 w-3" />
                  9:16
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide((g) => !g)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-[#FFD700]/40 hover:text-[#FFD700]"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Guide
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={handleResetProject}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-rose-400/50 hover:text-rose-200 disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* First-time User Quick Guide */}
          {showGuide && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FFD700]/20 bg-gradient-to-r from-[#FFD700]/[0.07] via-black/40 to-transparent px-4 py-3 text-xs text-slate-200">
              <div className="flex flex-wrap items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-[#FFD700]" />
                <span>
                  <strong className="text-[#FFD700]">Quick Start:</strong> Upload 1–15 photos → Keep default music or upload your own MP3 → Customize names &amp; style → Hit <strong>Generate My New Year Video</strong> to export!
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Photos &amp; songs never leave your device
              </span>
            </div>
          )}

          {/* Editor Split Layout: Left Steps, Right Live Preview + Export */}
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
            {/* Left Step Panel */}
            <div className="overflow-hidden rounded-3xl border border-white/12 bg-[#0d0d10]/88 p-5 shadow-inner sm:p-6 lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep}
                  initial={{ opacity: 0, x: 14, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, x: -14, filter: 'blur(4px)' }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  {activeStep === 1 && (
                    <PhotoUploader
                      photos={photos}
                      onAddPhotos={handleAddPhotos}
                      onRemovePhoto={handleRemovePhoto}
                      onReorderPhotos={handleReorderPhotos}
                    />
                  )}

                  {activeStep === 2 && (
                    <MusicSelector
                      musicSource={musicSource}
                      selectedTrackId={selectedTrackId}
                      selectedTrendingTrack={selectedTrendingTrack}
                      customSong={customSong}
                      volume={volume}
                      onSelectDefaultTrack={handleSelectDefaultTrack}
                      onSelectTrendingTrack={handleSelectTrendingTrack}
                      onUploadCustomSong={handleUploadCustomSong}
                      onRemoveCustomSong={handleRemoveCustomSong}
                      onChangeVolume={setVolume}
                      onPauseOtherAudio={handlePauseAllOtherAudio}
                    />
                  )}

                  {activeStep === 3 && (
                    <WishCustomizer config={wishConfig} onChange={setWishConfig} />
                  )}

                  {activeStep === 4 && (
                    <TemplateSelector
                      selectedTemplateId={selectedTemplateId}
                      onSelectTemplate={(id) => {
                        setSelectedTemplateId(id);
                        previewRef.current?.jumpTo?.(5.2);
                      }}
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Step Navigation Footer */}
              <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                <button
                  type="button"
                  disabled={activeStep === 1 || isExporting}
                  onClick={() => setActiveStep((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/35 disabled:opacity-30"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous Step
                </button>

                <span className="text-[11px] font-medium text-slate-400">
                  Step {activeStep} of {STEPS.length}
                </span>

                <button
                  type="button"
                  disabled={activeStep === STEPS.length || isExporting}
                  onClick={() => setActiveStep((s) => Math.min(STEPS.length, s + 1))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD700]/50 bg-[#FFD700]/15 px-4 py-2 text-xs font-semibold text-[#FFD700] transition hover:bg-[#FFD700]/25 disabled:opacity-30"
                >
                  Next Step
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right Sticky Preview + Video Exporter Panel */}
            <div className="space-y-6 rounded-3xl border border-[#FFD700]/20 bg-[#0b0b0e]/90 p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
              <VideoPreview
                photos={photos}
                template={selectedTemplate}
                wishConfig={wishConfig}
                aspectRatio={aspectRatio}
                musicSource={musicSource}
                selectedTrack={selectedTrack}
                selectedTrendingTrack={selectedTrendingTrack}
                customSong={customSong}
                volume={volume}
                isExporting={isExporting}
                onPauseOtherAudio={handlePauseAllOtherAudio}
                previewRef={previewRef}
              />

              <div className="border-t border-white/10 pt-5">
                <VideoExporter
                  photos={photos}
                  template={selectedTemplate}
                  wishConfig={wishConfig}
                  aspectRatio={aspectRatio}
                  musicSource={musicSource}
                  selectedTrack={selectedTrack}
                  selectedTrendingTrack={selectedTrendingTrack}
                  customSong={customSong}
                  volume={volume}
                  isExporting={isExporting}
                  onExportStateChange={setIsExporting}
                  onBeforeExport={handlePauseAllOtherAudio}
                  onNotify={onNotify}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
