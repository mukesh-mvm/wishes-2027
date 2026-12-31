import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  ImagePlus,
  Trash2,
  Upload,
  X,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { generateDemoPhotos } from '../../utils/demoPhotos';

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ACCEPTED_EXT = /\.(jpe?g|png|webp)$/i;
const MAX_PHOTOS = 15;
const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15 MB per image

export default function PhotoUploader({ photos, onAddPhotos, onRemovePhoto, onReorderPhotos }) {
  const fileInputRef = useRef(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [draggedIdx, setDraggedIdx] = useState(null);
  const [loadingDemo, setLoadingDemo] = useState(false);

  const handleLoadDemo = async () => {
    if (photos.length >= MAX_PHOTOS || loadingDemo) return;
    setError('');
    setLoadingDemo(true);
    try {
      const demos = await generateDemoPhotos();
      const remaining = MAX_PHOTOS - photos.length;
      const slice = demos.slice(0, remaining);
      demos.slice(remaining).forEach((d) => URL.revokeObjectURL(d.url));
      if (slice.length > 0) onAddPhotos(slice);
    } catch {
      setError('Could not generate demo photos. Try uploading an image instead.');
    } finally {
      setLoadingDemo(false);
    }
  };

  const loadImageElement = (url) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not decode image'));
      img.src = url;
    });

  const processFiles = async (fileList) => {
    setError('');
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) {
      setError(`Maximum of ${MAX_PHOTOS} photos reached. Remove a photo to add another.`);
      return;
    }

    const validFiles = [];
    const rejected = [];

    for (const file of incoming) {
      const isValidType = ACCEPTED_TYPES.includes(file.type) || ACCEPTED_EXT.test(file.name);
      if (!isValidType) {
        rejected.push(`${file.name} (unsupported format)`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        rejected.push(`${file.name} (over 15MB)`);
        continue;
      }
      validFiles.push(file);
    }

    if (rejected.length > 0) {
      setError(`Skipped: ${rejected.slice(0, 2).join(', ')}${rejected.length > 2 ? '…' : ''}. Use JPG, PNG, or WEBP under 15MB.`);
    }

    const toProcess = validFiles.slice(0, remaining);
    if (validFiles.length > remaining) {
      setError(`Only ${remaining} more photo${remaining === 1 ? '' : 's'} allowed (max ${MAX_PHOTOS}).`);
    }
    if (!toProcess.length) return;

    setIsUploading(true);
    setUploadProgress(5);

    const newItems = [];
    for (let i = 0; i < toProcess.length; i += 1) {
      const file = toProcess[i];
      const url = URL.createObjectURL(file);
      try {
        const img = await loadImageElement(url);
        newItems.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${i}`,
          name: file.name,
          size: file.size,
          url,
          img,
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      } catch {
        URL.revokeObjectURL(url);
        setError(`Could not read ${file.name}. Please try another image.`);
      }
      setUploadProgress(Math.round(((i + 1) / toProcess.length) * 100));
    }

    if (newItems.length > 0) {
      onAddPhotos(newItems);
    }

    setTimeout(() => {
      setIsUploading(false);
      setUploadProgress(0);
    }, 450);

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDropZone = (e) => {
    e.preventDefault();
    setIsDraggingOver(false);
    processFiles(e.dataTransfer.files);
  };

  const movePhoto = (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= photos.length || fromIdx === toIdx) return;
    const next = [...photos];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onReorderPhotos(next);
  };

  const handleThumbDragStart = (idx) => setDraggedIdx(idx);
  const handleThumbDrop = (e, targetIdx) => {
    e.preventDefault();
    if (draggedIdx !== null && draggedIdx !== targetIdx) {
      movePhoto(draggedIdx, targetIdx);
    }
    setDraggedIdx(null);
  };

  return (
    <div className="space-y-5">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-white sm:text-xl">
            Step 1 — Upload Your Photos
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Add 1 to 15 favorite photos (JPG, JPEG, PNG, WEBP • max 15MB each). Processed privately in your browser.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {photos.length < MAX_PHOTOS && (
            <button
              type="button"
              onClick={handleLoadDemo}
              disabled={loadingDemo}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD700]/45 bg-[#FFD700]/12 px-3.5 py-1.5 text-xs font-semibold text-[#FFD700] shadow-[0_0_20px_rgba(255,215,0,0.16)] transition hover:bg-[#FFD700]/22 disabled:opacity-60"
            >
              {loadingDemo ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>Try Demo Photos</span>
            </button>
          )}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              photos.length > 0
                ? 'border-[#FFD700]/40 bg-[#FFD700]/10 text-[#FFD700]'
                : 'border-white/15 bg-white/5 text-slate-300'
            }`}
          >
            {photos.length > 0 && <CheckCircle2 className="h-3.5 w-3.5" />}
            {photos.length} / {MAX_PHOTOS}
          </span>
        </div>
      </div>

      {/* Slim Golden Photo Capacity Meter */}
      <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFD700] to-[#FFF3B0] transition-all duration-300"
          style={{ width: `${Math.min(100, (photos.length / MAX_PHOTOS) * 100)}%` }}
        />
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDropZone}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-8 text-center transition-all duration-300 ${
          isDraggingOver
            ? 'scale-[1.01] border-[#FFD700] bg-[#FFD700]/10 shadow-[0_0_35px_rgba(255,215,0,0.2)]'
            : 'border-white/15 bg-black/35 hover:border-[#D4AF37]/60 hover:bg-[#FFD700]/[0.04]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => processFiles(e.target.files)}
          className="hidden"
        />
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#FFD700]/30 bg-gradient-to-br from-[#FFD700]/20 to-[#D4AF37]/5 text-[#FFD700] transition-transform duration-300 group-hover:scale-110">
          {photos.length === 0 ? <ImagePlus className="h-6 w-6" /> : <Upload className="h-6 w-6" />}
        </div>
        <p className="mt-3 font-display text-sm font-semibold text-white sm:text-base">
          Drag &amp; drop photos here, or <span className="text-[#FFD700] underline decoration-[#FFD700]/40 underline-offset-4">browse files</span>
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Portrait &amp; landscape both look cinematic with auto-blur framing
        </p>

        {/* Upload Progress Bar */}
        {isUploading && (
          <div className="mt-4 w-full max-w-xs">
            <div className="mb-1 flex justify-between text-[11px] font-medium text-[#FFD700]">
              <span>Processing photos locally…</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFD700] to-[#FFB700] transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-start gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Thumbnail Grid with Drag & Button Reorder */}
      {photos.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-slate-400">
            Drag thumbnails or use arrows to reorder slideshow sequence
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            <AnimatePresence>
              {photos.map((photo, idx) => (
                <motion.div
                  key={photo.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  draggable
                  onDragStart={() => handleThumbDragStart(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleThumbDrop(e, idx)}
                  className={`group relative overflow-hidden rounded-2xl border bg-[#0d0d10] transition ${
                    draggedIdx === idx
                      ? 'border-[#FFD700] opacity-60 ring-2 ring-[#FFD700]/40'
                      : 'border-white/12 hover:border-[#D4AF37]/60'
                  }`}
                >
                  <div className="relative aspect-square w-full overflow-hidden">
                    <img
                      src={photo.url}
                      alt={photo.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-2 top-2 rounded-full bg-black/75 px-2 py-0.5 font-display text-[10px] font-bold text-[#FFD700] backdrop-blur-md">
                      #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemovePhoto(photo.id);
                      }}
                      title="Remove photo"
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-slate-200 backdrop-blur-md transition hover:bg-rose-500 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Quick controls bar (great for mobile reorder & preview!) */}
                  <div className="flex items-center justify-between border-t border-white/10 bg-black/60 px-2 py-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePhoto(idx, idx - 1)}
                        aria-label="Move photo earlier"
                        className="rounded-lg p-1 text-slate-300 transition hover:bg-white/10 hover:text-[#FFD700] disabled:opacity-25"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === photos.length - 1}
                        onClick={() => movePhoto(idx, idx + 1)}
                        aria-label="Move photo later"
                        className="rounded-lg p-1 text-slate-300 transition hover:bg-white/10 hover:text-[#FFD700] disabled:opacity-25"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewPhoto(photo)}
                      aria-label="Preview image"
                      className="rounded-lg p-1 text-slate-300 transition hover:bg-white/10 hover:text-[#FFD700]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Full-size Preview Modal */}
      <AnimatePresence>
        {previewPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewPhoto(null)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[88vh] max-w-3xl overflow-hidden rounded-3xl border border-[#FFD700]/35 bg-[#080808] p-3 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/80 text-white hover:bg-[#FFD700] hover:text-black"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={previewPhoto.url}
                alt={previewPhoto.name}
                className="max-h-[76vh] w-auto rounded-2xl object-contain"
              />
              <p className="mt-2.5 truncate px-2 text-center text-xs text-slate-300">
                {previewPhoto.name} • {previewPhoto.width}×{previewPhoto.height}px
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
