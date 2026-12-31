import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import CelebrationCanvas from './components/CelebrationCanvas';
import LoadingScreen from './components/LoadingScreen';
import WelcomeScreen from './components/WelcomeScreen';
import Navbar from './components/Navbar';
import CelebrationHero from './components/CelebrationHero';
import WishesSection from './components/WishesSection';
import YourYearSection from './components/YourYearSection';
import WishGenerator from './components/WishGenerator';
import VideoCreator from './components/video/VideoCreator';
import FireworksWishStudio from './components/video/FireworksWishStudio';
import SurpriseSection from './components/SurpriseSection';
import Footer from './components/Footer';
import Toast from './components/Toast';
import { useCountdown } from './hooks/useCountdown';
import { useCelebrationAudio } from './hooks/useCelebrationAudio';

export default function App() {
  const [stage, setStage] = useState('loading'); // 'loading' | 'welcome' | 'celebration'
  const [flashBurst, setFlashBurst] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [externalCardMessage, setExternalCardMessage] = useState('');

  const canvasRef = useRef(null);
  const toastTimerRef = useRef(null);
  const celebratedMidnightRef = useRef(false);

  const timeLeft = useCountdown();
  const { isPlaying, isMuted, startMusic, pauseMusic, toggleMute, playFireworkSfx, playSparkleChime } =
    useCelebrationAudio();

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast({ message: '', type: 'success' });
    }, 2800);
  }, []);

  const handleCopyText = useCallback(
    async (text) => {
      try {
        await navigator.clipboard.writeText(text);
        notify('Copied to clipboard!', 'success');
      } catch {
        // Fallback for restricted clipboard contexts
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        notify('Copied to clipboard!', 'success');
      }
    },
    [notify]
  );

  // Trigger grand finale automatically if the live countdown crosses midnight into 2027
  useEffect(() => {
    if (timeLeft.isNewYear && !celebratedMidnightRef.current && stage !== 'loading') {
      celebratedMidnightRef.current = true;
      canvasRef.current?.launchFinale();
      playSparkleChime();
      notify('Happy New Year 2027!', 'sparkle');
    }
  }, [timeLeft.isNewYear, stage, notify, playSparkleChime]);

  // Allow tapping/clicking the midnight background anywhere to spawn fireworks
  const handleSkyClick = useCallback((e) => {
    const interactive = e.target.closest('button, a, input, textarea, select, form, [role="button"]');
    if (interactive) return;
    canvasRef.current?.launchBurst(e.clientX, e.clientY, 1.05);
  }, []);

  const handleStartCelebration = useCallback(() => {
    setFlashBurst(true);
    canvasRef.current?.launchFinale();
    playSparkleChime();
    startMusic();

    setTimeout(() => {
      setStage('celebration');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, 260);

    setTimeout(() => {
      setFlashBurst(false);
    }, 950);
  }, [playSparkleChime, startMusic]);

  const handleUseWishInCard = useCallback(
    (wishMessage) => {
      setExternalCardMessage(wishMessage);
      const section = document.getElementById('generator');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      notify('Wish loaded into your card!', 'sparkle');
    },
    [notify]
  );

  const handleLaunchBurst = useCallback(() => {
    canvasRef.current?.launchBurst(undefined, undefined, 1.15);
    playSparkleChime();
  }, [playSparkleChime]);

  const handleLaunchFinale = useCallback(() => {
    canvasRef.current?.launchFinale();
    playSparkleChime();
    notify('Igniting the 2027 sky!', 'sparkle');
  }, [notify, playSparkleChime]);

  const handleLaunchConfetti = useCallback(() => {
    canvasRef.current?.launchConfetti(140);
    playSparkleChime();
    notify('Golden confetti launched!', 'sparkle');
  }, [notify, playSparkleChime]);

  const handleLoadingComplete = useCallback(() => {
    setStage('welcome');
  }, []);

  const handleBackToWelcome = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setStage('welcome');
    canvasRef.current?.launchBurst(undefined, undefined, 1);
  }, []);

  return (
    <div
      onClick={handleSkyClick}
      className="relative min-h-screen overflow-x-hidden bg-midnight-950 text-white"
    >
      {/* Drifting Midnight Aurora Orbs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="animate-aurora-slow absolute -left-32 -top-28 h-[520px] w-[520px] rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="animate-aurora-slower absolute -right-28 top-16 h-[480px] w-[480px] rounded-full bg-amber-400/14 blur-[120px]" />
        <div className="animate-aurora-slow absolute bottom-[-160px] left-1/3 h-[560px] w-[560px] rounded-full bg-purple-600/18 blur-[130px]" />
        <div className="noise-overlay absolute inset-0 opacity-45" />
      </div>

      {/* Global High-DPI Fireworks & Confetti Canvas */}
      <CelebrationCanvas
        ref={canvasRef}
        ambientRate={stage === 'celebration' ? 0.017 : 0.011}
        onBurst={playFireworkSfx}
      />

      {/* Magical Transition Burst Overlay */}
      <AnimatePresence>
        {flashBurst && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.55, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 z-[80] bg-[radial-gradient(circle_at_center,rgba(254,243,199,0.9),rgba(56,189,248,0.35)_45%,transparent_75%)]"
          />
        )}
      </AnimatePresence>

      {/* Loading → Welcome → Celebration Stages */}
      <AnimatePresence mode="wait">
        {stage === 'loading' && (
          <LoadingScreen key="loading" onComplete={handleLoadingComplete} />
        )}

        {stage === 'welcome' && (
          <WelcomeScreen
            key="welcome"
            timeLeft={timeLeft}
            onStartCelebration={handleStartCelebration}
            onLaunchBurst={handleLaunchBurst}
            isPlaying={isPlaying}
            isMuted={isMuted}
            onToggleAudio={toggleMute}
          />
        )}

        {stage === 'celebration' && (
          <motion.div
            key="celebration"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10"
          >
            <Navbar
              isPlaying={isPlaying}
              isMuted={isMuted}
              onToggleAudio={toggleMute}
              onFireworks={handleLaunchFinale}
              onBackToWelcome={handleBackToWelcome}
            />

            <main>
              <CelebrationHero
                timeLeft={timeLeft}
                onLaunchFinale={handleLaunchFinale}
                onLaunchConfetti={handleLaunchConfetti}
                onLaunchBurst={handleLaunchBurst}
              />

              <VideoCreator
                onPauseAmbientMusic={pauseMusic}
                onNotify={notify}
              />

              <FireworksWishStudio
                onPauseAmbientMusic={pauseMusic}
                onNotify={notify}
              />

              <WishesSection onCopy={handleCopyText} onUseInCard={handleUseWishInCard} />

              <YourYearSection onCelebrateWord={handleLaunchBurst} />

              <WishGenerator
                externalMessage={externalCardMessage}
                onClearExternalMessage={() => setExternalCardMessage('')}
                onCopy={handleCopyText}
                onNotify={notify}
                onCelebrateGenerate={() => {
                  canvasRef.current?.launchConfetti(90);
                  canvasRef.current?.launchBurst(undefined, undefined, 1.1);
                  playSparkleChime();
                }}
              />

              <SurpriseSection
                onRevealSurprise={() => {
                  canvasRef.current?.launchConfetti(80);
                  canvasRef.current?.launchBurst(undefined, undefined, 1.15);
                  playSparkleChime();
                }}
                onCopy={handleCopyText}
              />
            </main>

            <Footer
              onReplayWelcome={handleBackToWelcome}
              onLaunchFinale={handleLaunchFinale}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Toast message={toast.message} type={toast.type} />
    </div>
  );
}
