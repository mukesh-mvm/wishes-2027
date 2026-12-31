import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Flame,
  Loader2,
  Music,
  Pause,
  Play,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DEFAULT_MUSIC_TRACKS, getDefaultTrackUrl } from '../../utils/defaultMusicTracks';
import {
  TRENDING_CATEGORIES,
  fetchTrendingByCategory,
  formatPlayCount,
  searchItunesTracks,
} from '../../utils/trendingMusicApi';

const ACCEPTED_AUDIO_EXT = /\.(mp3|wav|m4a|ogg|aac|flac|webm)$/i;
const MAX_AUDIO_SIZE = 35 * 1024 * 1024; // 35MB

function formatDuration(sec) {
  if (!sec || Number.isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function MusicSelector({
  musicSource, // 'default' | 'trending' | 'custom'
  selectedTrackId,
  selectedTrendingTrack,
  customSong, // { name, url, duration, size } | null
  volume,
  onSelectDefaultTrack,
  onSelectTrendingTrack,
  onUploadCustomSong,
  onRemoveCustomSong,
  onChangeVolume,
  onPauseOtherAudio,
}) {
  const audioInputRef = useRef(null);
  const auditionAudioRef = useRef(null);

  const [activeTab, setActiveTab] = useState(
    musicSource === 'custom' ? 'custom' : 'trending'
  );
  const [auditionKey, setAuditionKey] = useState(null);
  const [isAuditionPlaying, setIsAuditionPlaying] = useState(false);
  const [loadingTrackId, setLoadingTrackId] = useState(null);
  const [error, setError] = useState('');

  // Trending Songs State (defaults to New Year Wishes!)
  const [trendingCategory, setTrendingCategory] = useState('new-year-wishes');
  const [trendingTracks, setTrendingTracks] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchMode, setIsSearchMode] = useState(false);

  const stopAudition = () => {
    const el = auditionAudioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    setIsAuditionPlaying(false);
    setAuditionKey(null);
  };

  useEffect(() => {
    if (auditionAudioRef.current) {
      auditionAudioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      if (auditionAudioRef.current) {
        auditionAudioRef.current.pause();
        auditionAudioRef.current.src = '';
      }
    };
  }, []);

  useEffect(() => {
    stopAudition();
  }, [musicSource, customSong?.url, selectedTrendingTrack?.id]);

  // Load trending songs automatically whenever user opens the Trending tab
  useEffect(() => {
    if (activeTab !== 'trending' || isSearchMode) return;
    let cancelled = false;
    setTrendingLoading(true);
    setError('');
    fetchTrendingByCategory(trendingCategory)
      .then((list) => {
        if (!cancelled) setTrendingTracks(list);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Could not load trending songs.');
      })
      .finally(() => {
        if (!cancelled) setTrendingLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, trendingCategory, isSearchMode]);

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      setIsSearchMode(false);
      return;
    }
    setError('');
    setIsSearchMode(true);
    setTrendingLoading(true);
    try {
      const results = await searchItunesTracks(q, 14);
      setTrendingTracks(results);
      if (results.length === 0) {
        setError(`No songs found for "${q}". Try another artist or song name.`);
      }
    } catch (err) {
      setError(err?.message || 'Search failed. Please check your internet connection.');
    } finally {
      setTrendingLoading(false);
    }
  };

  const handleToggleDefaultPreview = async (track) => {
    setError('');
    const el = auditionAudioRef.current;
    if (!el) return;

    if (auditionKey === track.id && isAuditionPlaying) {
      el.pause();
      setIsAuditionPlaying(false);
      return;
    }

    onPauseOtherAudio?.();
    setLoadingTrackId(track.id);
    try {
      const url = await getDefaultTrackUrl(track.id);
      if (el.src !== url) el.src = url;
      el.volume = volume;
      el.currentTime = 0;
      await el.play();
      setAuditionKey(track.id);
      setIsAuditionPlaying(true);
    } catch {
      setError('Could not play audio preview. Please try again.');
    } finally {
      setLoadingTrackId(null);
    }
  };

  const handleToggleTrendingPreview = async (track) => {
    setError('');
    const el = auditionAudioRef.current;
    if (!el) return;

    if (auditionKey === track.id && isAuditionPlaying) {
      el.pause();
      setIsAuditionPlaying(false);
      return;
    }

    onPauseOtherAudio?.();
    setLoadingTrackId(track.id);
    try {
      if (el.src !== track.url) {
        el.src = track.url;
      }
      el.volume = volume;
      el.currentTime = 0;
      await el.play();
      setAuditionKey(track.id);
      setIsAuditionPlaying(true);
    } catch {
      setError(`Could not preview "${track.title}". Try selecting another track.`);
    } finally {
      setLoadingTrackId(null);
    }
  };

  const handleToggleCustomPreview = async () => {
    if (!customSong?.url || !auditionAudioRef.current) return;
    setError('');
    const el = auditionAudioRef.current;

    if (auditionKey === 'custom' && isAuditionPlaying) {
      el.pause();
      setIsAuditionPlaying(false);
      return;
    }

    onPauseOtherAudio?.();
    try {
      if (el.src !== customSong.url) el.src = customSong.url;
      el.volume = volume;
      await el.play();
      setAuditionKey('custom');
      setIsAuditionPlaying(true);
    } catch {
      setError('Unable to play this audio file in your browser.');
    }
  };

  const handleAudioFile = (file) => {
    setError('');
    if (!file) return;

    const validMime = file.type.startsWith('audio/');
    const validExt = ACCEPTED_AUDIO_EXT.test(file.name);
    if (!validMime && !validExt) {
      setError('Unsupported audio format. Please upload MP3, WAV, M4A, OGG, or AAC.');
      return;
    }
    if (file.size > MAX_AUDIO_SIZE) {
      setError('Audio file is larger than 35MB. Please pick a smaller track.');
      return;
    }

    stopAudition();
    const url = URL.createObjectURL(file);

    const probe = new Audio();
    probe.preload = 'metadata';
    probe.src = url;
    probe.onloadedmetadata = () => {
      onUploadCustomSong({
        name: file.name,
        size: file.size,
        url,
        duration: Number.isFinite(probe.duration) ? probe.duration : 0,
      });
      setActiveTab('custom');
    };
    probe.onerror = () => {
      URL.revokeObjectURL(url);
      setError('This audio file could not be decoded. Please try another MP3 or WAV file.');
    };

    if (audioInputRef.current) audioInputRef.current.value = '';
  };

  const activeBadgeText =
    musicSource === 'trending' && selectedTrendingTrack
      ? `Trending: ${selectedTrendingTrack.title}`
      : musicSource === 'custom' && customSong
      ? `Uploaded: ${customSong.name}`
      : 'Default Soundtrack';

  return (
    <div className="space-y-5">
      {/* Shared single audition audio element — strictly prevents overlapping music */}
      <audio
        ref={auditionAudioRef}
        crossOrigin="anonymous"
        onEnded={() => setIsAuditionPlaying(false)}
        className="hidden"
      />

      <input
        ref={audioInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac"
        onChange={(e) => handleAudioFile(e.target.files?.[0])}
        className="hidden"
      />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-white sm:text-xl">
            Step 2 — Choose Background Music
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Browse live trending songs, use a built-in New Year track, or upload your own MP3.
          </p>
        </div>
        <span className="max-w-[230px] truncate rounded-full border border-[#FFD700]/35 bg-[#FFD700]/10 px-3 py-1 text-[11px] font-semibold text-[#FFD700]">
          Active: {activeBadgeText}
        </span>
      </div>

      {/* 3-Tab Source Switcher */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('trending')}
          className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-3 text-center transition sm:flex-row sm:gap-2 sm:px-3 ${
            activeTab === 'trending'
              ? 'border-[#FFD700] bg-gradient-to-r from-[#FFD700]/20 to-[#FFB700]/10 text-[#FFD700] shadow-[0_0_24px_rgba(255,215,0,0.18)]'
              : 'border-white/12 bg-black/35 text-slate-300 hover:border-white/30 hover:text-white'
          }`}
        >
          <Flame className="h-4 w-4 shrink-0" />
          <span className="text-[11px] font-bold sm:text-xs">Trending Songs</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('default')}
          className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-3 text-center transition sm:flex-row sm:gap-2 sm:px-3 ${
            activeTab === 'default'
              ? 'border-[#FFD700] bg-[#FFD700]/15 text-[#FFD700] shadow-[0_0_24px_rgba(255,215,0,0.15)]'
              : 'border-white/12 bg-black/35 text-slate-300 hover:border-white/30 hover:text-white'
          }`}
        >
          <Music className="h-4 w-4 shrink-0" />
          <span className="text-[11px] font-bold sm:text-xs">Default Tracks</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('custom')}
          className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-3 text-center transition sm:flex-row sm:gap-2 sm:px-3 ${
            activeTab === 'custom'
              ? 'border-[#FFD700] bg-[#FFD700]/15 text-[#FFD700] shadow-[0_0_24px_rgba(255,215,0,0.15)]'
              : 'border-white/12 bg-black/35 text-slate-300 hover:border-white/30 hover:text-white'
          }`}
        >
          <Upload className="h-4 w-4 shrink-0" />
          <span className="text-[11px] font-bold sm:text-xs">Upload Song</span>
        </button>
      </div>

      {/* TAB 1: LIVE TRENDING SONGS API */}
      {activeTab === 'trending' && (
        <div className="space-y-3.5">
          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Hindi or English songs (e.g., Kesariya, Arijit, Punjabi)…"
                className="w-full rounded-2xl border border-white/15 bg-black/50 py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 outline-none transition focus:border-[#FFD700]/70 sm:text-sm"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 rounded-2xl bg-[#FFD700] px-4 py-2.5 text-xs font-bold text-black transition hover:bg-[#FFB700]"
            >
              Search
            </button>
          </form>

          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {TRENDING_CATEGORIES.map((cat) => {
              const active = !isSearchMode && trendingCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setIsSearchMode(false);
                    setSearchQuery('');
                    setTrendingCategory(cat.id);
                  }}
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                    active
                      ? 'border-[#FFD700] bg-[#FFD700]/18 text-[#FFD700]'
                      : 'border-white/12 bg-black/40 text-slate-300 hover:border-white/30'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Tracks Feed */}
          {trendingLoading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/35 py-10 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#FFD700]" />
              <p className="mt-2.5 text-xs text-slate-300">Loading New Year wishes trending songs…</p>
            </div>
          ) : (
            <div className="max-h-[305px] space-y-2 overflow-y-auto pr-1">
              {trendingTracks.map((track) => {
                const isSelected =
                  musicSource === 'trending' && selectedTrendingTrack?.id === track.id;
                const isPreviewing = auditionKey === track.id && isAuditionPlaying;
                const isLoading = loadingTrackId === track.id;

                return (
                  <div
                    key={track.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-2.5 transition ${
                      isSelected
                        ? 'border-[#FFD700]/75 bg-gradient-to-r from-[#FFD700]/15 to-black/50 shadow-[0_0_20px_rgba(255,215,0,0.12)]'
                        : 'border-white/10 bg-black/40 hover:border-[#D4AF37]/45'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {/* Album Artwork + Play Overlay */}
                      <button
                        type="button"
                        onClick={() => handleToggleTrendingPreview(track)}
                        aria-label={isPreviewing ? `Pause ${track.title}` : `Preview ${track.title}`}
                        className="group relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-zinc-900"
                      >
                        {track.artwork ? (
                          <img
                            src={track.artwork}
                            alt={track.title}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center bg-[#FFD700]/15 text-[#FFD700]">
                            <Music className="h-5 w-5" />
                          </span>
                        )}
                        <span
                          className={`absolute inset-0 flex items-center justify-center bg-black/50 transition ${
                            isPreviewing ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'
                          }`}
                        >
                          {isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin text-[#FFD700]" />
                          ) : isPreviewing ? (
                            <Pause className="h-4 w-4 fill-[#FFD700] text-[#FFD700]" />
                          ) : (
                            <Play className="ml-0.5 h-4 w-4 fill-white text-white" />
                          )}
                        </span>
                      </button>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white sm:text-sm">
                          {track.title}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {track.artist}
                          {track.plays ? ` • ${formatPlayCount(track.plays)}` : ''}
                        </p>
                        <span className="mt-0.5 inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                          {track.source} • {track.format}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {isPreviewing && (
                        <span className="hidden h-4 items-end gap-[2px] sm:flex" aria-hidden="true">
                          <span className="eq-bar h-3.5 w-[2px] rounded-full bg-[#FFD700]" style={{ animationDelay: '0s' }} />
                          <span className="eq-bar h-3.5 w-[2px] rounded-full bg-[#FFB700]" style={{ animationDelay: '0.2s' }} />
                          <span className="eq-bar h-3.5 w-[2px] rounded-full bg-white" style={{ animationDelay: '0.4s' }} />
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectTrendingTrack(track)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                          isSelected
                            ? 'bg-[#FFD700] text-black'
                            : 'border border-[#FFD700]/45 bg-[#FFD700]/10 text-[#FFD700] hover:bg-[#FFD700]/25'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="h-3 w-3" />
                            Added
                          </>
                        ) : (
                          'Use Song'
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <p className="text-[10px] text-slate-500">
            Live Hindi, Bollywood, Punjabi &amp; global trending songs ready to preview and add to your video.
          </p>
        </div>
      )}

      {/* TAB 2: BUILT-IN DEFAULT SOUNDTRACKS */}
      {activeTab === 'default' && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {DEFAULT_MUSIC_TRACKS.map((track) => {
            const isSelected = musicSource === 'default' && selectedTrackId === track.id;
            const isPreviewing = auditionKey === track.id && isAuditionPlaying;
            const isLoading = loadingTrackId === track.id;

            return (
              <div
                key={track.id}
                onClick={() => onSelectDefaultTrack(track.id)}
                className={`group flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                  isSelected
                    ? 'border-[#FFD700]/65 bg-gradient-to-r from-[#FFD700]/14 to-transparent'
                    : 'border-white/10 bg-black/35 hover:border-[#D4AF37]/40'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleDefaultPreview(track);
                    }}
                    aria-label={isPreviewing ? `Pause ${track.title}` : `Preview ${track.title}`}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
                      isPreviewing
                        ? 'border-[#FFD700] bg-[#FFD700] text-black'
                        : 'border-white/20 bg-white/5 text-[#FFD700] hover:border-[#FFD700]/70 hover:bg-[#FFD700]/15'
                    }`}
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isPreviewing ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{track.title}</p>
                    <p className="truncate text-[11px] text-slate-400">
                      {track.mood} • {track.bpm} BPM
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  {isPreviewing ? (
                    <span className="flex h-6 items-end gap-[2px] px-1" aria-hidden="true">
                      <span className="eq-bar h-4 w-[2.5px] rounded-full bg-[#FFD700]" style={{ animationDelay: '0s' }} />
                      <span className="eq-bar h-4 w-[2.5px] rounded-full bg-[#FFB700]" style={{ animationDelay: '0.2s' }} />
                      <span className="eq-bar h-4 w-[2.5px] rounded-full bg-white" style={{ animationDelay: '0.4s' }} />
                    </span>
                  ) : isSelected ? (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFD700] text-black shadow-[0_0_12px_rgba(255,215,0,0.45)]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  ) : (
                    <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-slate-400">
                      {track.tag}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: UPLOAD CUSTOM SONG */}
      {activeTab === 'custom' && (
        <div className="rounded-2xl border border-white/12 bg-black/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                Upload Your Own Song
              </p>
              {customSong ? (
                <div className="mt-3 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleCustomPreview}
                    aria-label={auditionKey === 'custom' && isAuditionPlaying ? 'Pause uploaded song' : 'Play uploaded song'}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFD700] text-black transition hover:bg-[#FFB700]"
                  >
                    {auditionKey === 'custom' && isAuditionPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{customSong.name}</p>
                    <p className="text-[11px] text-[#FFD700]">
                      {customSong.duration ? formatDuration(customSong.duration) : 'Audio ready'} •{' '}
                      {musicSource === 'custom' ? 'Active soundtrack' : 'Ready to use'}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  Pick an MP3, WAV, M4A, OGG, or AAC song from your phone or laptop. It replaces any
                  selected trending or default track cleanly so audio never overlaps.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => audioInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD700]/55 bg-[#FFD700]/15 px-4 py-2.5 text-xs font-semibold text-[#FFD700] transition hover:bg-[#FFD700]/25"
              >
                {customSong ? <RefreshCw className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
                <span>{customSong ? 'Replace Song' : 'Choose Audio File'}</span>
              </button>

              {customSong && (
                <button
                  type="button"
                  onClick={onRemoveCustomSong}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Master Music Volume */}
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
        <button
          type="button"
          onClick={() => onChangeVolume(volume > 0 ? 0 : 0.8)}
          aria-label="Toggle music volume"
          className="text-[#FFD700]"
        >
          {volume > 0 ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
        </button>
        <span className="text-xs font-medium text-slate-300">Music Volume</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.02"
          value={volume}
          onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
          className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-[#FFD700]"
        />
        <span className="w-9 text-right font-display text-xs font-semibold tabular-nums text-[#FFD700]">
          {Math.round(volume * 100)}%
        </span>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
