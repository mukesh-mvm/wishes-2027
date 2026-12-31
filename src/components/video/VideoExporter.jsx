import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Video,
} from 'lucide-react';
import { computeVideoTimeline, getSceneLabel, renderVideoFrame } from '../../utils/videoRenderer';
import { getDefaultTrackUrl } from '../../utils/defaultMusicTracks';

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
    if (MediaRecorder.isTypeSupported(item.mime)) {
      return item;
    }
  }
  return { mime: '', ext: 'webm' };
}

export default function VideoExporter({
  photos,
  template,
  wishConfig,
  aspectRatio,
  musicSource,
  selectedTrack,
  selectedTrendingTrack,
  customSong,
  volume,
  isExporting,
  onExportStateChange,
  onBeforeExport,
  onNotify,
}) {
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [error, setError] = useState('');
  const [exportedVideo, setExportedVideo] = useState(null); // { url, ext, sizeMb, mime }

  const activeCleanupRef = useRef(null);

  useEffect(() => {
    return () => {
      if (activeCleanupRef.current) activeCleanupRef.current();
    };
  }, []);

  // Revoke old exported URL on unmount or regenerate
  useEffect(() => {
    return () => {
      if (exportedVideo?.url) URL.revokeObjectURL(exportedVideo.url);
    };
  }, [exportedVideo?.url]);

  const triggerDownload = (videoObj) => {
    if (!videoObj?.url) return;
    const cleanName = (wishConfig.recipientName || '2027')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'wishes';

    const a = document.createElement('a');
    a.href = videoObj.url;
    a.download = `happy-new-year-2027-${cleanName}.${videoObj.ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onNotify?.(`Downloading .${videoObj.ext.toUpperCase()} video!`, 'success');
  };

  const handleWhatsAppShare = () => {
    const rec = wishConfig.recipientName?.trim() || 'Dear Friend';
    const text = encodeURIComponent(
      `✨ Happy New Year 2027, ${rec}! 🎆\n\nI created a personalized New Year 2027 video wish just for you!\n\n${
        wishConfig.message || ''
      }\n\nMade with love ❤️`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
    onNotify?.('WhatsApp opened! Attach your downloaded video to send.', 'sparkle');
  };

  const handleGenerateVideo = async () => {
    setError('');
    if (photos.length === 0) {
      setError('Please upload at least 1 photo in Step 1 before generating your video.');
      return;
    }

    const format = chooseBestMimeType();
    if (!format) {
      setError(
        'Your browser does not support in-browser video encoding (MediaRecorder). Please use Chrome, Edge, or Safari.'
      );
      return;
    }

    onBeforeExport?.();
    onExportStateChange?.(true);
    setProgress(2);
    setStatusLabel('Preparing canvas & soundtrack…');

    let audioCtx = null;
    let sourceNode = null;
    let rafId = null;

    try {
      // Ensure webfonts are loaded before rendering video frames
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // ignore
        }
      }

      const width = aspectRatio === '9:16' ? 720 : 1280;
      const height = aspectRatio === '9:16' ? 1280 : 720;
      const timeline = computeVideoTimeline(photos.length);
      const images = photos.map((p) => p.img).filter(Boolean);

      // Prepare offscreen high-res recording canvas
      const recCanvas = document.createElement('canvas');
      recCanvas.width = width;
      recCanvas.height = height;
      const ctx = recCanvas.getContext('2d');

      // Render opening frame immediately so stream starts clean
      renderVideoFrame({ ctx, width, height, t: 0, timeline, template, images, wishConfig });

      // Prepare synchronized Web Audio soundtrack
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      const audioUrl =
        musicSource === 'trending' && selectedTrendingTrack?.url
          ? selectedTrendingTrack.url
          : musicSource === 'custom' && customSong?.url
          ? customSong.url
          : await getDefaultTrackUrl(selectedTrack.id);

      setProgress(6);
      setStatusLabel(
        musicSource === 'trending' && selectedTrendingTrack
          ? `Downloading "${selectedTrendingTrack.title}"…`
          : 'Decoding audio track…'
      );

      let decodedBuffer;
      try {
        const resp = await fetch(audioUrl, { mode: 'cors' });
        if (!resp.ok) throw new Error('Track stream unavailable');
        const arrayBuf = await resp.arrayBuffer();
        decodedBuffer = await audioCtx.decodeAudioData(arrayBuf.slice(0));
      } catch {
        throw new Error(
          musicSource === 'trending'
            ? 'This trending track could not be encoded by your browser due to codec/network restrictions. Try an Audius (Full MP3) track, a Default Track, or upload an MP3.'
            : 'Could not decode the selected audio file. Please try another MP3 or WAV track.'
        );
      }

      const audioDest = audioCtx.createMediaStreamDestination();
      const masterGain = audioCtx.createGain();
      const safeVol = Math.max(0.001, Math.min(1, volume));
      masterGain.gain.setValueAtTime(safeVol, audioCtx.currentTime);
      // Smooth fade-out on final 1.8s
      const fadeStart = audioCtx.currentTime + Math.max(0, timeline.totalDuration - 1.8);
      masterGain.gain.setValueAtTime(safeVol, fadeStart);
      masterGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + timeline.totalDuration);

      sourceNode = audioCtx.createBufferSource();
      sourceNode.buffer = decodedBuffer;
      sourceNode.loop = true;
      sourceNode.connect(masterGain);
      masterGain.connect(audioDest);

      // Combine Canvas video track + Web Audio track
      const videoStream = recCanvas.captureStream(30);
      const combinedStream = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...audioDest.stream.getAudioTracks(),
      ]);

      const recorderOptions = {
        videoBitsPerSecond: 4_500_000, // Crisp HD bitrate
        audioBitsPerSecond: 128_000,
      };
      if (format.mime) {
        recorderOptions.mimeType = format.mime;
      }

      const recorder = new MediaRecorder(combinedStream, recorderOptions);
      const chunks = [];

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      const recordingDone = new Promise((resolve, reject) => {
        recorder.onstop = () => resolve();
        recorder.onerror = (evt) => reject(evt.error || new Error('Video recording failed.'));
      });

      const startAudioTime = audioCtx.currentTime;
      const startPerfTime = performance.now();

      recorder.start(250);
      sourceNode.start(startAudioTime);

      let stopped = false;
      activeCleanupRef.current = () => {
        stopped = true;
        if (rafId) cancelAnimationFrame(rafId);
        try {
          if (recorder.state !== 'inactive') recorder.stop();
        } catch {
          // ignore
        }
        try {
          sourceNode?.stop();
        } catch {
          // ignore
        }
        audioCtx?.close().catch(() => {});
      };

      const renderLoop = () => {
        if (stopped) return;
        const elapsed = Math.max(
          audioCtx.currentTime - startAudioTime,
          (performance.now() - startPerfTime) / 1000
        );
        const clampedT = Math.min(elapsed, timeline.totalDuration);

        renderVideoFrame({
          ctx,
          width,
          height,
          t: clampedT,
          timeline,
          template,
          images,
          wishConfig,
        });

        const pct = Math.min(98, Math.round((clampedT / timeline.totalDuration) * 92) + 6);
        setProgress(pct);
        setStatusLabel(getSceneLabel(clampedT, timeline));

        if (elapsed >= timeline.totalDuration) {
          stopped = true;
          setProgress(99);
          setStatusLabel('Finalizing your video file…');
          try {
            sourceNode.stop();
          } catch {
            // ignore
          }
          recorder.stop();
          return;
        }

        rafId = requestAnimationFrame(renderLoop);
      };

      rafId = requestAnimationFrame(renderLoop);
      await recordingDone;

      const blobMime = format.mime || recorder.mimeType || `video/${format.ext}`;
      const finalBlob = new Blob(chunks, { type: blobMime });
      if (finalBlob.size < 1000) {
        throw new Error('Generated video was empty. Please keep this tab visible while exporting.');
      }

      const url = URL.createObjectURL(finalBlob);
      const resultObj = {
        url,
        ext: format.ext,
        mime: blobMime,
        sizeMb: (finalBlob.size / (1024 * 1024)).toFixed(2),
      };

      setExportedVideo((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return resultObj;
      });
      setProgress(100);
      setStatusLabel('Your New Year 2027 video is ready!');
      onNotify?.('Your New Year 2027 video is ready to download!', 'sparkle');
    } catch (err) {
      setError(err?.message || 'Failed to generate video. Please try again.');
    } finally {
      if (rafId) cancelAnimationFrame(rafId);
      activeCleanupRef.current = null;
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => {});
      }
      onExportStateChange?.(false);
    }
  };

  const estimatedSec = Math.round(computeVideoTimeline(photos.length).totalDuration);

  const handleCancelRender = () => {
    if (activeCleanupRef.current) {
      activeCleanupRef.current();
      activeCleanupRef.current = null;
    }
    setProgress(0);
    setStatusLabel('');
    onExportStateChange?.(false);
    onNotify?.('Video rendering cancelled.', 'success');
  };

  return (
    <div className="space-y-4">
      {/* Live Export Summary Strip */}
      <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
        <div className="rounded-xl border border-white/10 bg-black/45 px-2 py-2">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Length</p>
          <p className="mt-0.5 font-display font-bold text-[#FFD700]">~{estimatedSec}s</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/45 px-2 py-2">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Photos</p>
          <p className="mt-0.5 font-display font-bold text-white">{photos.length} / 15</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/45 px-2 py-2">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Output</p>
          <p className="mt-0.5 font-display font-bold text-sky-300">
            {aspectRatio} HD
          </p>
        </div>
      </div>

      {/* Main Prominent CTA */}
      <button
        type="button"
        onClick={handleGenerateVideo}
        disabled={isExporting}
        className="group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#FFD700] to-[#FFB700] px-6 py-4 font-display text-sm font-extrabold uppercase tracking-[0.14em] text-[#080808] shadow-[0_14px_45px_-8px_rgba(255,215,0,0.55)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_55px_-6px_rgba(255,215,0,0.75)] disabled:cursor-not-allowed disabled:opacity-75 sm:text-base"
      >
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/55 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
        {isExporting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Rendering Video… {progress}%</span>
          </>
        ) : (
          <>
            <Sparkles className="h-5 w-5" />
            <span>Generate My New Year Video</span>
          </>
        )}
      </button>

      {/* Privacy & Format Info */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#FFD700]" />
          100% private local browser rendering
        </span>
        <span className="text-slate-400">
          {aspectRatio === '9:16' ? '720×1280 Vertical HD' : '1280×720 Landscape HD'} • 30 FPS + Audio
        </span>
      </div>

      {/* Live Generation Progress */}
      <AnimatePresence>
        {isExporting && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl border border-[#FFD700]/35 bg-[#FFD700]/[0.06] p-4"
          >
            <div className="mb-2 flex items-center justify-between text-xs font-semibold">
              <span className="truncate text-[#FFD700]">{statusLabel}</span>
              <span className="tabular-nums text-white">{progress}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/60">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFD700] to-[#FFF3B0] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <p className="text-[11px] text-slate-300/80">
                Keep this tab open while encoding fireworks, photos &amp; audio.
              </p>
              <button
                type="button"
                onClick={handleCancelRender}
                className="shrink-0 rounded-full border border-rose-400/40 bg-rose-500/15 px-3 py-1 text-[10px] font-semibold text-rose-200 transition hover:bg-rose-500/25"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Box */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-start gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/10 p-4 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Export Success Screen */}
      <AnimatePresence>
        {exportedVideo && !isExporting && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4 rounded-3xl border border-[#FFD700]/50 bg-gradient-to-br from-[#171204] via-[#0b0b0e] to-[#060608] p-5 shadow-[0_0_50px_rgba(255,215,0,0.18)]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <div>
                  <h4 className="font-display text-sm font-bold text-white sm:text-base">
                    Video Ready!
                  </h4>
                  <p className="text-[11px] text-[#FFD700]">
                    {exportedVideo.ext.toUpperCase()} • {exportedVideo.sizeMb} MB • With Audio
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-200">
                <Video className="mr-1 inline h-3 w-3 text-[#FFD700]" />
                HD
              </span>
            </div>

            {/* Exported Video Playback Preview */}
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-black">
              <video
                src={exportedVideo.url}
                controls
                playsInline
                className="max-h-[340px] w-full bg-black object-contain"
              />
            </div>

            {/* Export Actions */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => triggerDownload(exportedVideo)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FFD700] px-4 py-3 font-display text-xs font-bold uppercase tracking-wider text-black transition hover:bg-[#FFB700] sm:col-span-2 sm:text-sm"
              >
                <Download className="h-4 w-4" />
                <span>Download Video (.{exportedVideo.ext.toUpperCase()})</span>
              </button>

              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Share on WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => triggerDownload(exportedVideo)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 transition hover:border-[#FFD700]/45 hover:text-[#FFD700]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Download Again</span>
              </button>
            </div>

            {exportedVideo.ext === 'webm' && (
              <p className="text-[11px] leading-relaxed text-slate-400">
                Note: Your browser encoded this video natively as <strong className="text-slate-200">.WEBM</strong> (with full audio). For direct <strong className="text-slate-200">.MP4</strong> export, use the latest Chrome, Edge, or Safari.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
