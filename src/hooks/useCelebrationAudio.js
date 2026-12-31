import { useCallback, useEffect, useRef, useState } from 'react';

// Lush cinematic New Year chord progression (Hz): Fmaj7 -> Am7 -> Dm7 -> Cmaj7
const CHORDS = [
  [174.61, 220.0, 261.63, 329.63],
  [220.0, 261.63, 329.63, 392.0],
  [146.83, 220.0, 261.63, 349.23],
  [130.81, 196.0, 246.94, 329.63],
];

// Sparkling celesta arpeggio notes
const CHIMES = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 783.99, 659.25];

export function useCelebrationAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const schedulerRef = useRef(null);
  const stepRef = useRef(0);
  const activeRef = useRef(false);

  const ensureContext = useCallback(() => {
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(ctx.destination);
      ctxRef.current = ctx;
      masterGainRef.current = master;
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const playPadChord = useCallback((ctx, freqs, duration) => {
    const master = masterGainRef.current;
    if (!master) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(920, ctx.currentTime);

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    chordGain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 1.2);
    chordGain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + duration);

    filter.connect(chordGain);
    chordGain.connect(master);

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime((idx - 1.5) * 4, ctx.currentTime);
      osc.connect(filter);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration + 0.15);
    });
  }, []);

  const playChime = useCallback((ctx, freq, delay = 0) => {
    const master = masterGainRef.current;
    if (!master) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.045, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + 1.9);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.015, start);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0002, start + 0.85);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(master);

    osc.start(start);
    overtone.start(start);
    osc.stop(start + 2.0);
    overtone.stop(start + 1.0);
  }, []);

  const scheduleMusicStep = useCallback(() => {
    if (!activeRef.current || !ctxRef.current) return;
    const ctx = ctxRef.current;
    const step = stepRef.current;
    const chordIndex = step % CHORDS.length;

    playPadChord(ctx, CHORDS[chordIndex], 4.2);

    // Sparkly melodic bells
    const noteA = CHIMES[(step * 2) % CHIMES.length];
    const noteB = CHIMES[(step * 2 + 1) % CHIMES.length];
    const noteC = CHIMES[(step * 3 + 2) % CHIMES.length];
    playChime(ctx, noteA, 0.25);
    playChime(ctx, noteB, 1.15);
    playChime(ctx, noteC, 2.25);
    if (step % 2 === 0) {
      playChime(ctx, noteA * 1.5, 3.1);
    }

    stepRef.current = step + 1;
  }, [playChime, playPadChord]);

  const startMusic = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx || !masterGainRef.current) return;

    activeRef.current = true;
    setIsPlaying(true);
    setIsMuted(false);

    const master = masterGainRef.current;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.75, ctx.currentTime + 1.1);

    if (!schedulerRef.current) {
      scheduleMusicStep();
      schedulerRef.current = setInterval(scheduleMusicStep, 3800);
    }
  }, [ensureContext, scheduleMusicStep]);

  const toggleMute = useCallback(() => {
    if (!isPlaying) {
      startMusic();
      return;
    }

    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;

    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
    master.gain.linearRampToValueAtTime(nextMuted ? 0.0001 : 0.75, ctx.currentTime + 0.35);
  }, [isMuted, isPlaying, startMusic]);

  const playFireworkSfx = useCallback(() => {
    if (isMuted || !ctxRef.current || !masterGainRef.current) return;
    const ctx = ctxRef.current;
    if (ctx.state !== 'running') return;

    const bufferSize = ctx.sampleRate * 0.45;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.09));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420 + Math.random() * 380, ctx.currentTime);
    filter.Q.setValueAtTime(0.9, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGainRef.current);
    noise.start();
  }, [isMuted]);

  const playSparkleChime = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx || isMuted || !masterGainRef.current) return;
    const now = ctx.currentTime;
    const targetGain = isPlaying ? 0.75 : 0.55;
    if (!isPlaying) {
      masterGainRef.current.gain.setValueAtTime(targetGain, now);
    }
    [783.99, 1046.5, 1318.5, 1567.98].forEach((freq, i) => {
      playChime(ctx, freq, i * 0.08);
    });
  }, [ensureContext, isMuted, isPlaying, playChime]);

  useEffect(() => {
    return () => {
      activeRef.current = false;
      if (schedulerRef.current) {
        clearInterval(schedulerRef.current);
        schedulerRef.current = null;
      }
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  const pauseMusic = useCallback(() => {
    if (!isPlaying || isMuted) return;
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;
    setIsMuted(true);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
  }, [isMuted, isPlaying]);

  return {
    isPlaying,
    isMuted,
    startMusic,
    pauseMusic,
    toggleMute,
    playFireworkSfx,
    playSparkleChime,
  };
}
