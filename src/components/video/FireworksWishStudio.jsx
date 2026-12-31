import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Flame,
  Loader2,
  Maximize2,
  MessageCircle,
  Monitor,
  Music,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Type,
  Video,
} from 'lucide-react';
import MusicSelector from './MusicSelector';
import { DEFAULT_MUSIC_TRACKS, getDefaultTrackUrl } from '../../utils/defaultMusicTracks';
import { fetchTrendingByCategory } from '../../utils/trendingMusicApi';
import {
  FIREWORKS_BACKDROPS,
  FIREWORKS_VIDEO_DURATION,
  HIGHLIGHT_THEMES,
  KARAOKE_WISH_PRESETS,
  renderFireworksWishFrame,
} from '../../utils/fireworksWishRenderer';
import { TEXT_FONT_OPTIONS } from '../../utils/videoTemplates';

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `0:${String(s).padStart(2, '0')}`;
}

function chooseBestMimeType() {
  const candidates = [
    { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
    { mime: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4' },
    { mime: 'video/mp4', ext: 'mp4' },
    { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mime: 'video/webm', ext: 'webm' },
  ];
  if (typeof MediaRecorder === 'undefined') return null;
  for (const item of candidates) {
    if (MediaRecorder.isTypeSupported(item.mime)) return item;
  }
  return { mime: '', ext: 'webm' };
}

export default function FireworksWishStudio({ onPauseAmbientMusic, onNotify }) {
  const [activeTab, setActiveTab] = useState('style'); // 'style' | 'text' | 'music'
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [backdropId, setBackdropId] = useState(FIREWORKS_BACKDROPS[0].id);
  const [highlightId, setHighlightId] = useState(HIGHLIGHT_THEMES[0].id);
  const [fontFamily, setFontFamily] = useState(TEXT_FONT_OPTIONS[0].family);
  const [badgeText, setBadgeText] = useState('Happy New Year 2027');
  const [linesText, setLinesText] = useState(KARAOKE_WISH_PRESETS[0].lines.join('\n'));

  // Music state (auto-fetches New Year Wishes trending song on mount!)
  const [musicSource, setMusicSource] = useState('default');
  const [selectedTrackId, setSelectedTrackId] = useState(DEFAULT_MUSIC_TRACKS[0].id);
  const [selectedTrendingTrack, setSelectedTrendingTrack] = useState(null);
  const [customSong, setCustomSong] = useState(null);
  const [volume, setVolume] = useState(0.85);
  const [resolvedAudioUrl, setResolvedAudioUrl] = useState('');

  // Preview state
  const canvasRef = useRef(null);
  const previewContainerRef = useRef(null);
  const audioRef = useRef(null);
  const rafRef = useRef(null);
  const lastFrameRef = useRef(0);
  const currentTimeRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  // Export state
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState('');
  const [exportError, setExportError] = useState('');
  const [exportedVideo, setExportedVideo] = useState(null);
  const cancelExportRef = useRef(null);
  const customSongRef = useRef(customSong);
  customSongRef.current = customSong;

  const width = aspectRatio === '9:16' ? 720 : 1280;
  const height = aspectRatio === '9:16' ? 1280 : 720;

  const backdrop = useMemo(
    () => FIREWORKS_BACKDROPS.find((b) => b.id === backdropId) || FIREWORKS_BACKDROPS[0],
    [backdropId]
  );
  const highlightTheme = useMemo(
    () => HIGHLIGHT_THEMES.find((h) => h.id === highlightId) || HIGHLIGHT_THEMES[0],
    [highlightId]
  );
  const selectedTrack = useMemo(
    () => DEFAULT_MUSIC_TRACKS.find((t) => t.id === selectedTrackId) || DEFAULT_MUSIC_TRACKS[0],
    [selectedTrackId]
  );
  const lines = useMemo(
    () => linesText.split('\n').map((l) => l.trim()).filter(Boolean),
    [linesText]
  );

  const activeSongName =
    musicSource === 'trending' && selectedTrendingTrack
      ? selectedTrendingTrack.title
      : musicSource === 'custom' && customSong
      ? customSong.name
      : selectedTrack.title;

  // Auto-fetch New Year Wishes trending song on mount
  const autoFetchedRef = useRef(false);
  useEffect(() => {
    if (autoFetchedRef.current) return;
    autoFetchedRef.current = true;
    let cancelled = false;
    fetchTrendingByCategory('new-year-wishes')
      .then((list) => {
        if (!cancelled && list.length > 0) {
          setSelectedTrendingTrack((prev) => prev || list[0]);
          setMusicSource((prev) => (prev === 'custom' ? prev : 'trending'));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Resolve preview audio URL
  useEffect(() => {
    let active = true;
    const resolve = async () => {
      if (musicSource === 'trending' && selectedTrendingTrack?.url) {
        setResolvedAudioUrl(selectedTrendingTrack.url);
      } else if (musicSource === 'custom' && customSong?.url) {
        setResolvedAudioUrl(customSong.url);
      } else {
        try {
          const url = await getDefaultTrackUrl(selectedTrackId);
          if (active) setResolvedAudioUrl(url);
        } catch {
          if (active) setResolvedAudioUrl('');
        }
      }
    };
    resolve();
    return () => {
      active = false;
    };
  }, [musicSource, selectedTrendingTrack?.url, customSong?.url, selectedTrackId]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (cancelExportRef.current) cancelExportRef.current();
      if (audioRef.current) audioRef.current.pause();
      if (customSongRef.current?.url) URL.revokeObjectURL(customSongRef.current.url);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (exportedVideo?.url) URL.revokeObjectURL(exportedVideo.url);
    };
  }, [exportedVideo?.url]);

  const paintFrame = useCallback(
    (time) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      renderFireworksWishFrame({
        ctx,
        width,
        height,
        t: time,
        backdrop,
        highlightTheme,
        fontFamily,
        lines,
        badgeText,
      });
    },
    [width, height, backdrop, highlightTheme, fontFamily, lines, badgeText]
  );

  // Redraw immediately when any setting changes (show rich climax burst at 6.8s initially if at 0s)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const previewT = currentTimeRef.current === 0 ? 7.2 : currentTimeRef.current;
    paintFrame(previewT);
  }, [width, height, paintFrame]);

  // Playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return undefined;
    }

    lastFrameRef.current = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - lastFrameRef.current) / 1000, 0.1);
      lastFrameRef.current = now;

      const nextT = currentTimeRef.current + dt;
      if (nextT >= FIREWORKS_VIDEO_DURATION) {
        currentTimeRef.current = FIREWORKS_VIDEO_DURATION;
        setCurrentTime(FIREWORKS_VIDEO_DURATION);
        paintFrame(FIREWORKS_VIDEO_DURATION);
        setIsPlaying(false);
        audioRef.current?.pause();
        return;
      }

      currentTimeRef.current = nextT;
      setCurrentTime(nextT);
      paintFrame(nextT);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, paintFrame]);

  const stopPreview = useCallback(() => {
    setIsPlaying(false);
    audioRef.current?.pause();
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPreview();
      return;
    }
    onPauseAmbientMusic?.();
    if (currentTimeRef.current >= FIREWORKS_VIDEO_DURATION - 0.1) {
      currentTimeRef.current = 0;
      setCurrentTime(0);
    }
    setIsPlaying(true);
    const el = audioRef.current;
    if (el && resolvedAudioUrl) {
      if (el.src !== resolvedAudioUrl) el.src = resolvedAudioUrl;
      el.volume = volume;
      const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : FIREWORKS_VIDEO_DURATION;
      el.currentTime = currentTimeRef.current % dur;
      el.loop = true;
      el.play().catch(() => {});
    }
  };

  const handleRestart = () => {
    currentTimeRef.current = 0;
    setCurrentTime(0);
    paintFrame(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      if (isPlaying) audioRef.current.play().catch(() => {});
    }
  };

  const handleScrub = (val) => {
    const clamped = Math.max(0, Math.min(FIREWORKS_VIDEO_DURATION, val));
    currentTimeRef.current = clamped;
    setCurrentTime(clamped);
    paintFrame(clamped);
    const el = audioRef.current;
    if (el && Number.isFinite(el.duration) && el.duration > 0) {
      el.currentTime = clamped % el.duration;
    }
  };

  const handleFullscreen = () => {
    const el = previewContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    else el.requestFullscreen?.().catch(() => {});
  };

  const handleExport30s = async () => {
    setExportError('');
    const format = chooseBestMimeType();
    if (!format) {
      setExportError('Your browser does not support video recording. Try Chrome, Edge, or Safari.');
      return;
    }

    stopPreview();
    onPauseAmbientMusic?.();
    setIsExporting(true);
    setExportProgress(2);
    setExportStatus('Preparing 30-second fireworks engine…');

    let audioCtx = null;
    let sourceNode = null;
    let rafId = null;

    try {
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // ignore
        }
      }

      const recCanvas = document.createElement('canvas');
      recCanvas.width = width;
      recCanvas.height = height;
      const ctx = recCanvas.getContext('2d');
      renderFireworksWishFrame({ ctx, width, height, t: 0, backdrop, highlightTheme, fontFamily, lines, badgeText });

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') await audioCtx.resume();

      const audioUrl =
        musicSource === 'trending' && selectedTrendingTrack?.url
          ? selectedTrendingTrack.url
          : musicSource === 'custom' && customSong?.url
          ? customSong.url
          : await getDefaultTrackUrl(selectedTrackId);

      setExportProgress(6);
      setExportStatus('Loading soundtrack…');

      let decodedBuffer;
      try {
        const resp = await fetch(audioUrl, { mode: 'cors' });
        if (!resp.ok) throw new Error('Audio stream unreachable');
        const buf = await resp.arrayBuffer();
        decodedBuffer = await audioCtx.decodeAudioData(buf.slice(0));
      } catch {
        throw new Error(
          'Could not encode the selected audio stream. Try a Default Track, an Audius MP3, or upload your own MP3.'
        );
      }

      const dest = audioCtx.createMediaStreamDestination();
      const gain = audioCtx.createGain();
      const safeVol = Math.max(0.001, Math.min(1, volume));
      gain.gain.setValueAtTime(safeVol, audioCtx.currentTime);
      gain.gain.setValueAtTime(safeVol, audioCtx.currentTime + FIREWORKS_VIDEO_DURATION - 1.8);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + FIREWORKS_VIDEO_DURATION);

      sourceNode = audioCtx.createBufferSource();
      sourceNode.buffer = decodedBuffer;
      sourceNode.loop = true;
      sourceNode.connect(gain);
      gain.connect(dest);

      const stream = new MediaStream([
        ...recCanvas.captureStream(30).getVideoTracks(),
        ...dest.stream.getAudioTracks(),
      ]);

      const options = { videoBitsPerSecond: 4_800_000, audioBitsPerSecond: 128_000 };
      if (format.mime) options.mimeType = format.mime;

      const recorder = new MediaRecorder(stream, options);
      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data?.size > 0) chunks.push(e.data);
      };

      const done = new Promise((resolve, reject) => {
        recorder.onstop = () => resolve();
        recorder.onerror = (e) => reject(e.error || new Error('Recording failed.'));
      });

      const startAudioTime = audioCtx.currentTime;
      const startPerfTime = performance.now();
      recorder.start(250);
      sourceNode.start(startAudioTime);

      let stopped = false;
      cancelExportRef.current = () => {
        stopped = true;
        if (rafId) cancelAnimationFrame(rafId);
        try {
          if (recorder.state !== 'inactive') recorder.stop();
        } catch {}
        try {
          sourceNode?.stop();
        } catch {}
        audioCtx?.close().catch(() => {});
      };

      const loop = () => {
        if (stopped) return;
        const elapsed = Math.max(
          audioCtx.currentTime - startAudioTime,
          (performance.now() - startPerfTime) / 1000
        );
        const clamped = Math.min(elapsed, FIREWORKS_VIDEO_DURATION);

        renderFireworksWishFrame({
          ctx,
          width,
          height,
          t: clamped,
          backdrop,
          highlightTheme,
          fontFamily,
          lines,
          badgeText,
        });

        setExportProgress(Math.min(98, Math.round((clamped / FIREWORKS_VIDEO_DURATION) * 92) + 6));
        setExportStatus(
          clamped < 6
            ? 'Rendering golden willows…'
            : clamped < 12
            ? 'Rendering fan volley finale…'
            : clamped < 20
            ? 'Rendering peony bursts & water mirror…'
            : clamped < 26
            ? 'Rendering glowing 3D 2027…'
            : 'Rendering grand finale barrage…'
        );

        if (elapsed >= FIREWORKS_VIDEO_DURATION) {
          stopped = true;
          setExportProgress(99);
          setExportStatus('Finalizing 30s video…');
          try {
            sourceNode.stop();
          } catch {}
          recorder.stop();
          return;
        }
        rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);
      await done;

      const mime = format.mime || recorder.mimeType || `video/${format.ext}`;
      const blob = new Blob(chunks, { type: mime });
      if (blob.size < 1000) throw new Error('Generated video was empty. Keep this tab visible while exporting.');

      const url = URL.createObjectURL(blob);
      setExportedVideo((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return { url, ext: format.ext, sizeMb: (blob.size / (1024 * 1024)).toFixed(2) };
      });
      setExportProgress(100);
      setExportStatus('30s fireworks wish video ready!');
      onNotify?.('Your 30s Fireworks Wish Video is ready!', 'sparkle');
    } catch (err) {
      setExportError(err?.message || 'Export failed. Please try again.');
    } finally {
      if (rafId) cancelAnimationFrame(rafId);
      cancelExportRef.current = null;
      if (audioCtx && audioCtx.state !== 'closed') audioCtx.close().catch(() => {});
      setIsExporting(false);
    }
  };

  const downloadExport = () => {
    if (!exportedVideo?.url) return;
    const a = document.createElement('a');
    a.href = exportedVideo.url;
    a.download = `happy-new-year-2027-30s-fireworks.${exportedVideo.ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onNotify?.(`Downloading 30s .${exportedVideo.ext.toUpperCase()} video!`, 'success');
  };

  const shareWhatsApp = () => {
    const msg = encodeURIComponent(
      `🎆 Happy New Year 2027! ✨\n\nI created a 30-second cinematic fireworks wish video for you!\n\n${lines.join('\n')}`
    );
    window.open(`https://wa.me/?text=${msg}`, '_blank', 'noopener,noreferrer');
    onNotify?.('WhatsApp opened! Attach your downloaded video to share.', 'sparkle');
  };

  const pct = (currentTime / FIREWORKS_VIDEO_DURATION) * 100;

  return (
    <section id="fireworks-video" className="relative px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-16 mx-auto h-[460px] max-w-5xl rounded-full bg-gradient-to-r from-cyan-500/10 via-amber-400/12 to-purple-500/10 blur-[140px]"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/35 bg-cyan-400/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.26em] text-cyan-200">
            <Flame className="h-3.5 w-3.5 text-[#FFD700]" />
            30-Second Viral Fireworks Wishes
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Cinematic{' '}
            <span className="bg-gradient-to-r from-cyan-200 via-[#FFD700] to-amber-300 bg-clip-text text-transparent">
              30s Fireworks Video
            </span>{' '}
            Maker
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300/85 sm:text-base">
            Create the exact viral night-sky fireworks video over reflective water with bold
            word-by-word highlighted wishes, your favorite New Year song, and a grand 2027 finale — exported as a real 30-second HD video.
          </p>
        </motion.div>

        {/* Studio Shell */}
        <div className="mt-10 rounded-[2rem] border border-cyan-300/25 bg-[#07080d]/95 p-4 shadow-[0_32px_100px_-20px_rgba(0,0,0,0.92)] backdrop-blur-2xl sm:p-7">
          {/* Top Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'style', label: '1. Scene & Style', icon: Flame },
                { id: 'text', label: '2. Wish Lyrics', icon: Type },
                { id: 'music', label: '3. Trending Song', icon: Music },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    disabled={isExporting}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-cyan-300 bg-cyan-400 text-[#041219] shadow-[0_0_24px_rgba(34,211,238,0.4)]'
                        : 'border-white/12 bg-white/[0.04] text-slate-200 hover:border-white/30'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex rounded-full border border-white/12 bg-black/60 p-1">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setAspectRatio('16:9')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  aspectRatio === '16:9' ? 'bg-cyan-400 text-black' : 'text-slate-300 hover:text-white'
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
                  aspectRatio === '9:16' ? 'bg-cyan-400 text-black' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Smartphone className="h-3 w-3" />
                9:16
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
            {/* Left Controls */}
            <div className="rounded-3xl border border-white/10 bg-[#0b0d14]/90 p-5 sm:p-6 lg:col-span-5">
              <AnimatePresence mode="wait">
                {activeTab === 'style' && (
                  <motion.div
                    key="fw-style"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">Choose Night-Sky Scene</h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Pick your reflective horizon backdrop for the 30-second fireworks show.
                      </p>
                      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {FIREWORKS_BACKDROPS.map((b) => {
                          const active = b.id === backdropId;
                          return (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => setBackdropId(b.id)}
                              className={`rounded-2xl border p-3.5 text-left transition ${
                                active
                                  ? 'border-cyan-300 bg-cyan-400/12 shadow-[0_0_24px_rgba(34,211,238,0.18)]'
                                  : 'border-white/12 bg-black/40 hover:border-white/30'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-display text-sm font-bold text-white">{b.label}</span>
                                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-semibold text-amber-200">
                                  {b.badge}
                                </span>
                              </div>
                              <p className="mt-1 text-[11px] text-slate-400">{b.desc}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="mb-2.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">
                        Word Highlight Box Color
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {HIGHLIGHT_THEMES.map((ht) => {
                          const active = ht.id === highlightId;
                          return (
                            <button
                              key={ht.id}
                              type="button"
                              onClick={() => setHighlightId(ht.id)}
                              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                active
                                  ? 'border-white bg-white/15 text-white'
                                  : 'border-white/12 bg-black/40 text-slate-300 hover:border-white/30'
                              }`}
                            >
                              <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: ht.bg }} />
                              {ht.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">
                        Caption Font
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {TEXT_FONT_OPTIONS.map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setFontFamily(f.family)}
                            className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                              fontFamily === f.family
                                ? 'border-[#FFD700] bg-[#FFD700]/15 text-[#FFD700]'
                                : 'border-white/12 bg-black/40 text-slate-300 hover:border-white/30'
                            }`}
                            style={{ fontFamily: f.family }}
                          >
                            {f.label.split(' ')[0]}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'text' && (
                  <motion.div
                    key="fw-text"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-4"
                  >
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">Karaoke Wish Lines</h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Each line animates word-by-word across the 30-second video with a glowing highlight box.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {KARAOKE_WISH_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setLinesText(preset.lines.join('\n'))}
                          className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-cyan-300/60 hover:text-cyan-200"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFD700]">
                        Top Corner Badge (optional)
                      </label>
                      <input
                        type="text"
                        maxLength={36}
                        value={badgeText}
                        onChange={(e) => setBadgeText(e.target.value)}
                        placeholder="e.g., From Mukesh • 2027"
                        className="w-full rounded-2xl border border-white/15 bg-black/50 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-300/70"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFD700]">
                          Wish Lines (one per row)
                        </label>
                        <span className="text-[11px] text-slate-400">{lines.length} lines</span>
                      </div>
                      <textarea
                        rows={7}
                        value={linesText}
                        onChange={(e) => setLinesText(e.target.value)}
                        className="w-full resize-none rounded-2xl border border-white/15 bg-black/50 px-4 py-3 font-display text-xs leading-relaxed text-white outline-none focus:border-cyan-300/70 sm:text-sm"
                      />
                    </div>
                  </motion.div>
                )}

                {activeTab === 'music' && (
                  <motion.div
                    key="fw-music"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                  >
                    <MusicSelector
                      musicSource={musicSource}
                      selectedTrackId={selectedTrackId}
                      selectedTrendingTrack={selectedTrendingTrack}
                      customSong={customSong}
                      volume={volume}
                      onSelectDefaultTrack={(id) => {
                        setSelectedTrackId(id);
                        setMusicSource('default');
                      }}
                      onSelectTrendingTrack={(track) => {
                        setSelectedTrendingTrack(track);
                        setMusicSource('trending');
                        onNotify?.(`Added song: ${track.title}`, 'sparkle');
                      }}
                      onUploadCustomSong={(song) => {
                        setCustomSong((prev) => {
                          if (prev?.url && prev.url !== song.url) URL.revokeObjectURL(prev.url);
                          return song;
                        });
                        setMusicSource('custom');
                        onNotify?.(`Using uploaded song: ${song.name}`, 'sparkle');
                      }}
                      onRemoveCustomSong={() => {
                        setCustomSong((prev) => {
                          if (prev?.url) URL.revokeObjectURL(prev.url);
                          return null;
                        });
                        setMusicSource('default');
                      }}
                      onChangeVolume={setVolume}
                      onPauseOtherAudio={() => {
                        stopPreview();
                        onPauseAmbientMusic?.();
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Large Live 30s Preview + Export */}
            <div className="space-y-5 lg:col-span-7">
              <audio ref={audioRef} crossOrigin="anonymous" loop className="hidden" />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-bold text-white">30-Second Live Fireworks Preview</p>
                  <p className="text-[11px] text-cyan-200/85">
                    {backdrop.label} • {aspectRatio} HD • Exact 30s duration
                  </p>
                </div>
                <span className="inline-flex max-w-[240px] items-center gap-2 rounded-full border border-white/12 bg-black/60 px-3 py-1.5 text-[11px] text-slate-200">
                  <Music className="h-3 w-3 shrink-0 text-[#FFD700]" />
                  <span className="truncate">{activeSongName}</span>
                </span>
              </div>

              <div
                ref={previewContainerRef}
                className={`relative mx-auto overflow-hidden rounded-3xl border border-cyan-300/35 bg-black shadow-[0_26px_90px_rgba(0,0,0,0.92)] ${
                  aspectRatio === '9:16' ? 'max-w-[310px]' : 'w-full'
                }`}
              >
                <div className={aspectRatio === '9:16' ? 'aspect-[9/16]' : 'aspect-video'}>
                  <canvas
                    ref={canvasRef}
                    onClick={handleTogglePlay}
                    className="h-full w-full cursor-pointer object-contain"
                  />
                </div>

                {!isPlaying && (
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label="Play 30s fireworks preview"
                    className="group absolute inset-0 flex items-center justify-center bg-black/15 transition hover:bg-black/25"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-cyan-300/75 bg-black/65 text-cyan-200 shadow-[0_0_45px_rgba(34,211,238,0.45)] backdrop-blur-md transition group-hover:scale-110">
                      <Play className="ml-1 h-7 w-7 fill-cyan-200" />
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Fullscreen preview"
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/60 text-slate-200 backdrop-blur-md hover:border-cyan-300 hover:text-cyan-200"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Playback Deck */}
              <div className="flex items-center gap-3 rounded-2xl border border-white/12 bg-black/55 p-3.5">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  disabled={isExporting}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-300 to-amber-300 text-black shadow-lg transition hover:scale-105 disabled:opacity-50"
                >
                  {isPlaying ? <Pause className="h-4 w-4 fill-black" /> : <Play className="ml-0.5 h-4 w-4 fill-black" />}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  disabled={isExporting}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:border-cyan-300/60 hover:text-cyan-200 disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <div className="flex-1 space-y-1">
                  <div className="relative flex h-4 items-center">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-[#FFD700] to-rose-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={FIREWORKS_VIDEO_DURATION}
                      step="0.05"
                      value={currentTime}
                      onChange={(e) => handleScrub(parseFloat(e.target.value))}
                      disabled={isExporting}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-semibold tabular-nums text-slate-400">
                    <span className="text-white">{formatTime(currentTime)}</span>
                    <span>0:30</span>
                  </div>
                </div>
              </div>

              {/* Export CTA */}
              <button
                type="button"
                onClick={handleExport30s}
                disabled={isExporting}
                className="group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-300 via-[#FFD700] to-amber-400 px-6 py-4 font-display text-sm font-extrabold uppercase tracking-[0.14em] text-[#05080f] shadow-[0_14px_45px_-8px_rgba(34,211,238,0.45)] transition hover:-translate-y-0.5 disabled:opacity-75 sm:text-base"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Rendering 30s Video… {exportProgress}%</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    <span>Generate 30s Fireworks Video</span>
                  </>
                )}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
                Rendered locally with your chosen song &amp; highlighted wish lyrics
              </p>

              {/* Progress Box */}
              {isExporting && (
                <div className="rounded-2xl border border-cyan-300/35 bg-cyan-400/10 p-4">
                  <div className="mb-2 flex justify-between text-xs font-semibold">
                    <span className="text-cyan-200">{exportStatus}</span>
                    <span className="tabular-nums text-white">{exportProgress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-black/60">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-[#FFD700] to-amber-300 transition-all duration-200"
                      style={{ width: `${exportProgress}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        cancelExportRef.current?.();
                        cancelExportRef.current = null;
                        setIsExporting(false);
                        setExportProgress(0);
                        onNotify?.('Render cancelled.', 'success');
                      }}
                      className="rounded-full border border-rose-400/40 bg-rose-500/15 px-3 py-1 text-[10px] font-semibold text-rose-200"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {exportError && (
                <div className="flex items-start gap-2 rounded-2xl border border-rose-400/35 bg-rose-500/10 p-4 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                  <span>{exportError}</span>
                </div>
              )}

              {exportedVideo && !isExporting && (
                <div className="space-y-4 rounded-3xl border border-cyan-300/45 bg-[#080d16] p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                      <div>
                        <p className="font-display text-sm font-bold text-white">30s Fireworks Video Ready!</p>
                        <p className="text-[11px] text-cyan-200">
                          {exportedVideo.ext.toUpperCase()} • {exportedVideo.sizeMb} MB • With Audio
                        </p>
                      </div>
                    </div>
                    <Video className="h-4 w-4 text-[#FFD700]" />
                  </div>

                  <video
                    src={exportedVideo.url}
                    controls
                    playsInline
                    className="max-h-[340px] w-full rounded-2xl border border-white/10 bg-black object-contain"
                  />

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={downloadExport}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FFD700] px-4 py-3 font-display text-xs font-bold uppercase tracking-wider text-black hover:bg-[#FFB700] sm:col-span-2"
                    >
                      <Download className="h-4 w-4" />
                      Download 30s Video (.{exportedVideo.ext.toUpperCase()})
                    </button>
                    <button
                      type="button"
                      onClick={shareWhatsApp}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Share on WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={downloadExport}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-300/45"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Download Again
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
