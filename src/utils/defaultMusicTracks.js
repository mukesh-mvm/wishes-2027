/**
 * Royalty-free, procedurally synthesized New Year 2027 music tracks.
 * Rendered locally in the browser to real stereo WAV Blob URLs so they work
 * 100% offline, support Play/Pause/Preview/Seek, and cleanly mux into exported videos.
 */

export const DEFAULT_MUSIC_TRACKS = [
  {
    id: 'midnight-champagne',
    title: 'Midnight Champagne Waltz',
    mood: 'Warm & Cinematic',
    bpm: 108,
    durationSec: 42,
    tag: 'Signature',
    chords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [146.83, 220.0, 261.63, 349.23], // Dm7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
    ],
    melody: [523.25, 659.25, 783.99, 659.25, 987.77, 783.99, 1046.5, 783.99],
    bassPulse: false,
    shimmer: 0.9,
  },
  {
    id: 'golden-fireworks-anthem',
    title: 'Golden Fireworks Anthem',
    mood: 'Uplifting & Grand',
    bpm: 120,
    durationSec: 42,
    tag: 'Celebration',
    chords: [
      [130.81, 196.0, 261.63, 329.63], // C
      [196.0, 246.94, 293.66, 392.0], // G
      [220.0, 261.63, 329.63, 440.0], // Am
      [174.61, 220.0, 261.63, 349.23], // F
    ],
    melody: [523.25, 587.33, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25],
    bassPulse: true,
    shimmer: 1.1,
  },
  {
    id: 'starlight-memories',
    title: 'Starlight Memories',
    mood: 'Emotional & Romantic',
    bpm: 84,
    durationSec: 42,
    tag: 'Heartfelt',
    chords: [
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
      [146.83, 220.0, 261.63, 329.63], // D9sus
    ],
    melody: [587.33, 739.99, 783.99, 659.25, 587.33, 493.88, 659.25, 783.99],
    bassPulse: false,
    shimmer: 0.72,
  },
  {
    id: 'neon-countdown-pulse',
    title: 'Neon Countdown Pulse',
    mood: 'Modern & Futuristic',
    bpm: 124,
    durationSec: 42,
    tag: 'Energy',
    chords: [
      [110.0, 164.81, 220.0, 261.63], // Am
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [130.81, 196.0, 261.63, 329.63], // C
      [196.0, 246.94, 293.66, 392.0], // G
    ],
    melody: [440.0, 523.25, 659.25, 880.0, 783.99, 659.25, 523.25, 987.77],
    bassPulse: true,
    shimmer: 1.25,
  },
];

const wavUrlCache = new Map();

function writeString(view, offset, str) {
  for (let i = 0; i < str.length; i += 1) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function encodeWavFromAudioBuffer(buffer) {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  const channels = [];
  for (let ch = 0; ch < numChannels; ch += 1) {
    channels.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < numFrames; i += 1) {
    for (let ch = 0; ch < numChannels; ch += 1) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export async function getDefaultTrackUrl(trackId) {
  if (wavUrlCache.has(trackId)) {
    return wavUrlCache.get(trackId);
  }

  const track =
    DEFAULT_MUSIC_TRACKS.find((t) => t.id === trackId) || DEFAULT_MUSIC_TRACKS[0];

  const sampleRate = 22050; // Fast rendering + crisp warm sound + tiny memory footprint
  const duration = track.durationSec;
  const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const ctx = new OfflineCtx(2, sampleRate * duration, sampleRate);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, 0);
  master.gain.linearRampToValueAtTime(0.68, 1.2);
  master.gain.setValueAtTime(0.68, duration - 2.6);
  master.gain.exponentialRampToValueAtTime(0.001, duration);

  const masterFilter = ctx.createBiquadFilter();
  masterFilter.type = 'lowpass';
  masterFilter.frequency.setValueAtTime(3400, 0);
  masterFilter.connect(master);
  master.connect(ctx.destination);

  const beatSec = 60 / track.bpm;
  const barSec = beatSec * 4;
  const numBars = Math.ceil(duration / barSec);

  for (let bar = 0; bar < numBars; bar += 1) {
    const start = bar * barSec;
    if (start >= duration) break;
    const chord = track.chords[bar % track.chords.length];
    const barEnd = Math.min(start + barSec, duration);

    // Warm lush stereo pad chord
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      osc.detune.setValueAtTime((idx - 1.5) * 4.5, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.065, start + Math.min(0.65, barSec * 0.25));
      gain.gain.setValueAtTime(0.055, Math.max(start + 0.7, barEnd - 0.5));
      gain.gain.exponentialRampToValueAtTime(0.0008, barEnd + 0.35);

      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (panner) {
        panner.pan.setValueAtTime((idx - 1.5) * 0.35, start);
        osc.connect(gain);
        gain.connect(panner);
        panner.connect(masterFilter);
      } else {
        osc.connect(gain);
        gain.connect(masterFilter);
      }

      osc.start(start);
      osc.stop(barEnd + 0.4);
    });

    // Optional uplifting pulse kick / warm sub
    if (track.bassPulse) {
      for (let b = 0; b < 4; b += 1) {
        const beatTime = start + b * beatSec;
        if (beatTime >= duration) break;

        const kick = ctx.createOscillator();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(118, beatTime);
        kick.frequency.exponentialRampToValueAtTime(42, beatTime + 0.14);

        const kGain = ctx.createGain();
        kGain.gain.setValueAtTime(0.22, beatTime);
        kGain.gain.exponentialRampToValueAtTime(0.001, beatTime + 0.26);

        kick.connect(kGain);
        kGain.connect(master);
        kick.start(beatTime);
        kick.stop(beatTime + 0.28);
      }
    }

    // Sparkling New Year celesta / bell arpeggio
    const stepsPerBar = 4;
    for (let s = 0; s < stepsPerBar; s += 1) {
      const noteTime = start + s * (barSec / stepsPerBar);
      if (noteTime >= duration - 0.4) break;

      const melIdx = (bar * 2 + s) % track.melody.length;
      const freq = track.melody[melIdx];

      const bell = ctx.createOscillator();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq, noteTime);

      const overtone = ctx.createOscillator();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, noteTime);

      const bGain = ctx.createGain();
      bGain.gain.setValueAtTime(0.0001, noteTime);
      bGain.gain.linearRampToValueAtTime(0.07 * track.shimmer, noteTime + 0.02);
      bGain.gain.exponentialRampToValueAtTime(0.0006, noteTime + 1.45);

      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(0.018 * track.shimmer, noteTime);
      oGain.gain.exponentialRampToValueAtTime(0.0002, noteTime + 0.65);

      bell.connect(bGain);
      overtone.connect(oGain);
      oGain.connect(bGain);
      bGain.connect(masterFilter);

      bell.start(noteTime);
      overtone.start(noteTime);
      bell.stop(noteTime + 1.5);
      overtone.stop(noteTime + 0.7);
    }

    // Midnight sparkle sweep on every 4th bar
    if (bar % 2 === 1) {
      const sweepTime = start + barSec * 0.75;
      if (sweepTime < duration - 1) {
        const highNote = track.melody[(bar * 3) % track.melody.length] * 1.5;
        const sparkle = ctx.createOscillator();
        sparkle.type = 'sine';
        sparkle.frequency.setValueAtTime(highNote, sweepTime);

        const sGain = ctx.createGain();
        sGain.gain.setValueAtTime(0.0001, sweepTime);
        sGain.gain.linearRampToValueAtTime(0.04, sweepTime + 0.03);
        sGain.gain.exponentialRampToValueAtTime(0.0005, sweepTime + 1.2);

        sparkle.connect(sGain);
        sGain.connect(masterFilter);
        sparkle.start(sweepTime);
        sparkle.stop(sweepTime + 1.3);
      }
    }
  }

  const rendered = await ctx.startRendering();
  const wavBlob = encodeWavFromAudioBuffer(rendered);
  const url = URL.createObjectURL(wavBlob);
  wavUrlCache.set(trackId, url);
  return url;
}

export function clearDefaultTrackCache() {
  wavUrlCache.forEach((url) => URL.revokeObjectURL(url));
  wavUrlCache.clear();
}
