import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Film,
  Maximize2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  computeVideoTimeline,
  getSceneLabel,
  renderVideoFrame,
} from '../../utils/videoRenderer';
import { getDefaultTrackUrl } from '../../utils/defaultMusicTracks';

const SPEEDS = [0.75, 1, 1.25, 1.5];

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export default function VideoPreview({
  photos,
  template,
  wishConfig,
  aspectRatio, // '16:9' | '9:16'
  musicSource,
  selectedTrack,
  selectedTrendingTrack,
  customSong,
  volume,
  isExporting,
  onPauseOtherAudio,
  previewRef,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const audioRef = useRef(null);
  const rafRef = useRef(null);
  const currentTimeRef = useRef(0);
  const lastFrameRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [resolvedAudioUrl, setResolvedAudioUrl] = useState('');

  const width = aspectRatio === '9:16' ? 720 : 1280;
  const height = aspectRatio === '9:16' ? 1280 : 720;

  const timeline = useMemo(() => computeVideoTimeline(photos.length), [photos.length]);
  const images = useMemo(() => photos.map((p) => p.img).filter(Boolean), [photos]);

  const activeSongName =
    musicSource === 'trending' && selectedTrendingTrack
      ? `${selectedTrendingTrack.title}`
      : musicSource === 'custom' && customSong
      ? customSong.name
      : selectedTrack?.title || 'Default Track';

  useEffect(() => {
    if (previewRef) {
      previewRef.current = {
        pause() {
          setIsPlaying(false);
          if (audioRef.current) audioRef.current.pause();
        },
        jumpTo(time) {
          const clamped = Math.max(0, Math.min(time, timeline.totalDuration));
          currentTimeRef.current = clamped;
          setCurrentTime(clamped);
          paintFrame(clamped);
        },
      };
    }
  });

  useEffect(() => {
    let active = true;
    const loadAudio = async () => {
      if (musicSource === 'trending' && selectedTrendingTrack?.url) {
        setResolvedAudioUrl(selectedTrendingTrack.url);
      } else if (musicSource === 'custom' && customSong?.url) {
        setResolvedAudioUrl(customSong.url);
      } else if (selectedTrack?.id) {
        try {
          const url = await getDefaultTrackUrl(selectedTrack.id);
          if (active) setResolvedAudioUrl(url);
        } catch {
          if (active) setResolvedAudioUrl('');
        }
      }
    };
    loadAudio();
    return () => {
      active = false;
    };
  }, [musicSource, selectedTrendingTrack?.url, customSong?.url, selectedTrack?.id]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [volume, playbackSpeed]);

  useEffect(() => {
    if (isExporting && isPlaying) {
      setIsPlaying(false);
      audioRef.current?.pause();
    }
  }, [isExporting, isPlaying]);

  const paintFrame = (time) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    renderVideoFrame({
      ctx,
      width,
      height,
      t: Math.min(time, timeline.totalDuration),
      timeline,
      template,
      images,
      wishConfig,
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const safeT = Math.min(currentTimeRef.current, timeline.totalDuration - 0.05);
    currentTimeRef.current = Math.max(0, safeT);
    setCurrentTime(currentTimeRef.current);
    paintFrame(currentTimeRef.current);
  }, [width, height, template, images, wishConfig, timeline]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return undefined;
    }

    lastFrameRef.current = performance.now();

    const loop = (now) => {
      const dt = Math.min((now - lastFrameRef.current) / 1000, 0.1) * playbackSpeed;
      lastFrameRef.current = now;

      const nextT = currentTimeRef.current + dt;
      if (nextT >= timeline.totalDuration) {
        currentTimeRef.current = timeline.totalDuration;
        setCurrentTime(timeline.totalDuration);
        paintFrame(timeline.totalDuration);
        setIsPlaying(false);
        if (audioRef.current) audioRef.current.pause();
        return;
      }

      currentTimeRef.current = nextT;
      setCurrentTime(nextT);
      paintFrame(nextT);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, playbackSpeed, timeline, template, images, wishConfig, width, height]);

  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
      audioRef.current?.pause();
      return;
    }

    onPauseOtherAudio?.();

    if (currentTimeRef.current >= timeline.totalDuration - 0.15) {
      currentTimeRef.current = 0;
      setCurrentTime(0);
      if (audioRef.current) audioRef.current.currentTime = 0;
    }

    setIsPlaying(true);

    const el = audioRef.current;
    if (el && resolvedAudioUrl) {
      if (el.src !== resolvedAudioUrl) el.src = resolvedAudioUrl;
      el.volume = volume;
      el.playbackRate = playbackSpeed;
      const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : timeline.totalDuration;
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

  const handleJump = (val) => {
    const clamped = Math.max(0, Math.min(val, timeline.totalDuration));
    currentTimeRef.current = clamped;
    setCurrentTime(clamped);
    paintFrame(clamped);
    const el = audioRef.current;
    if (el && Number.isFinite(el.duration) && el.duration > 0) {
      el.currentTime = clamped % el.duration;
    }
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(playbackSpeed);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setPlaybackSpeed(next);
  };

  const total = Math.max(0.01, timeline.totalDuration);
  const progressPct = (currentTime / total) * 100;

  const segments = [
    { label: 'Opening', start: 0, dur: timeline.openingEnd, color: 'bg-amber-400/55', active: currentTime < timeline.openingEnd },
    { label: '2027', start: timeline.celebrationStart, dur: timeline.celebrationEnd - timeline.celebrationStart, color: 'bg-[#FFD700]', active: currentTime >= timeline.celebrationStart && currentTime < timeline.celebrationEnd },
    { label: 'Photos', start: timeline.slideshowStart, dur: timeline.slideshowEnd - timeline.slideshowStart, color: 'bg-sky-400/75', active: currentTime >= timeline.slideshowStart && currentTime < timeline.slideshowEnd },
    { label: 'Finale', start: timeline.finalStart, dur: timeline.finalEnd - timeline.finalStart, color: 'bg-purple-400/80', active: currentTime >= timeline.finalStart },
  ];

  return (
    <div className="space-y-4">
      <audio ref={audioRef} crossOrigin="anonymous" loop className="hidden" />

      {/* Top Info Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#FFD700]/35 bg-[#FFD700]/12 text-[#FFD700]"
            style={{ boxShadow: `0 0 18px ${template.glowColor}` }}
          >
            <Film className="h-4 w-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-display text-sm font-bold text-white">Live Studio Preview</p>
              {isPlaying && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
                  Live
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#FFD700]/90">{getSceneLabel(currentTime, timeline)}</p>
          </div>
        </div>

        {/* Active Song + Equalizer Pill */}
        <span className="inline-flex max-w-[215px] items-center gap-2 rounded-full border border-white/12 bg-black/55 px-3 py-1.5 text-[11px] text-slate-200">
          {isPlaying ? (
            <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
              <span className="eq-bar h-3 w-[2px] rounded-full bg-[#FFD700]" style={{ animationDelay: '0s' }} />
              <span className="eq-bar h-3 w-[2px] rounded-full bg-[#FFB700]" style={{ animationDelay: '0.22s' }} />
              <span className="eq-bar h-3 w-[2px] rounded-full bg-white" style={{ animationDelay: '0.44s' }} />
            </span>
          ) : (
            <Music className="h-3 w-3 shrink-0 text-[#FFD700]" />
          )}
          <span className="truncate">{activeSongName}</span>
        </span>
      </div>

      {/* Preview Canvas Frame with Dynamic Template Backlight */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 -z-10 rounded-[2rem] opacity-65 blur-2xl transition-colors duration-500"
          style={{ backgroundColor: template.glowColor }}
        />

        <div
          ref={containerRef}
          className={`relative mx-auto overflow-hidden rounded-3xl border border-[#FFD700]/35 bg-[#050507] shadow-[0_24px_80px_rgba(0,0,0,0.9)] ${
            aspectRatio === '9:16' ? 'max-w-[295px]' : 'w-full'
          }`}
        >
          <div className={aspectRatio === '9:16' ? 'aspect-[9/16]' : 'aspect-video'}>
            <canvas
              ref={canvasRef}
              onClick={handlePlayPause}
              className="h-full w-full cursor-pointer object-contain"
            />
          </div>

          {/* Center play button when paused */}
          {!isPlaying && (
            <button
              type="button"
              onClick={handlePlayPause}
              aria-label="Play video preview"
              className="group absolute inset-0 flex items-center justify-center bg-black/20 transition hover:bg-black/30"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#FFD700]/75 bg-black/70 text-[#FFD700] shadow-[0_0_45px_rgba(255,215,0,0.45)] backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                <Play className="ml-1 h-7 w-7 fill-[#FFD700]" />
              </span>
            </button>
          )}

          {/* Fullscreen Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleFullscreen();
            }}
            aria-label="Toggle fullscreen preview"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/60 text-slate-200 backdrop-blur-md transition hover:border-[#FFD700]/60 hover:text-[#FFD700]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          {/* Subtle badge when no photos uploaded yet */}
          {photos.length === 0 && (
            <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#FFD700]/40 bg-black/75 px-3 py-1 text-[10px] font-semibold text-[#FFD700] backdrop-blur-md">
              <Sparkles className="h-3 w-3" />
              Add photos or try demo
            </div>
          )}
        </div>
      </div>

      {/* Pro Controls Deck */}
      <div className="rounded-2xl border border-white/12 bg-gradient-to-b from-white/[0.04] to-black/65 p-3.5 sm:p-4">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={handlePlayPause}
            disabled={isExporting}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FFF3B0] via-[#FFD700] to-[#D4AF37] text-black shadow-[0_0_24px_rgba(255,215,0,0.45)] transition hover:scale-105 disabled:opacity-50"
            aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
          >
            {isPlaying ? <Pause className="h-4 w-4 fill-black" /> : <Play className="ml-0.5 h-4 w-4 fill-black" />}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            disabled={isExporting}
            aria-label="Restart preview"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 transition hover:border-[#FFD700]/55 hover:text-[#FFD700] disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {/* Proportional Visual Timeline Scrubber */}
          <div className="flex-1 space-y-2">
            <div className="relative flex h-4 items-center">
              {/* Background segmented track */}
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10 p-[1px]">
                {segments.map((seg) => (
                  <div
                    key={seg.label}
                    className={`h-full first:rounded-l-full last:rounded-r-full transition-opacity ${seg.color} ${
                      seg.active ? 'opacity-95' : 'opacity-30'
                    }`}
                    style={{ width: `${(seg.dur / total) * 100}%` }}
                  />
                ))}
              </div>
              {/* Invisible range overlay for buttery scrubbing */}
              <input
                type="range"
                min="0"
                max={timeline.totalDuration}
                step="0.05"
                value={currentTime}
                onChange={(e) => handleJump(parseFloat(e.target.value))}
                disabled={isExporting}
                aria-label="Seek video timeline"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
              {/* Glowing playhead thumb */}
              <span
                className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-black bg-[#FFD700] shadow-[0_0_12px_rgba(255,215,0,0.95)]"
                style={{ left: `${progressPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] font-semibold tabular-nums text-slate-400">
              <span className="text-white">{formatTime(currentTime)}</span>
              <span className="hidden text-[#D4AF37] sm:inline">
                {aspectRatio} HD • {Math.round(progressPct)}%
              </span>
              <span>{formatTime(timeline.totalDuration)}</span>
            </div>
          </div>

          {/* Speed Toggle */}
          <button
            type="button"
            onClick={cycleSpeed}
            disabled={isExporting}
            title="Change preview playback speed"
            className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5 font-display text-[11px] font-bold text-[#FFD700] transition hover:border-[#FFD700]/55 hover:bg-[#FFD700]/10 disabled:opacity-40"
          >
            {playbackSpeed}x
          </button>
        </div>

        {/* Scene Jump Pills */}
        <div className="mt-3 grid grid-cols-4 gap-1.5 text-center text-[10px] font-semibold">
          {segments.map((scene) => (
            <button
              key={scene.label}
              type="button"
              disabled={isExporting}
              onClick={() => handleJump(scene.start)}
              className={`rounded-xl border py-1.5 transition ${
                scene.active
                  ? 'border-[#FFD700]/70 bg-[#FFD700]/15 text-[#FFD700] shadow-[0_0_14px_rgba(255,215,0,0.18)]'
                  : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white'
              }`}
            >
              {scene.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
