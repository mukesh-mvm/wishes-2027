# Happy New Year 2027 — Interactive Celebration Website

A luxury, futuristic, Apple-inspired **Happy New Year 2027** celebration experience built with React, Vite, Tailwind CSS, Framer Motion, Lucide React, HTML5 Canvas fireworks & confetti, and a synthesized Web Audio celebration soundtrack.

## ✨ Highlights

- **Cinematic Loading Intro & Welcome Screen** — Custom radial progress intro, *"Goodbye 2026, Welcome 2027!"*, 3D-tilting glowing **2027** monument, live animated countdown to January 1, 2027, and a magical **Start Celebration** transition.
- **Interactive Fireworks & Confetti Engine** — Full-screen high-DPI Canvas engine with twinkling stars, physics-based comet rockets, double-ring/willow/chrysanthemum bursts, tumbling golden confetti, and tap-anywhere fireworks in the midnight sky.
- **Heartfelt Wishes Gallery** — Filterable glassmorphic wish cards (`Happiness`, `Success`, `Love`, `Health`, `New Beginnings`) with cursor-tracking spotlight glows, one-click copy, and direct handoff to the greeting card studio.
- **"2027 is Your Year!" Manifesto** — Bento showcase paired with an interactive Word of the Year affirmation selector.
- **Personalized Wishes Generator & Share Studio** — Live 3D-tilting greeting card with custom recipient/sender names, relationship tone presets, 4 luxury card themes (`Midnight Gold`, `Neon Aurora`, `Royal Amethyst`, `Frosted Silver`), **HD PNG card download** (`1200×1500`), **WhatsApp sharing**, **Copy Greeting**, and **Web Share API** (with image attachment when supported).
- **Surprise Wish Reveal & Quote Generator** — Animated celestial gift capsule revealing hidden 2027 blessings plus a random motivational quote generator.
- **Ambient Celebration Audio** — Built-in Web Audio soundtrack (warm pad chords + sparkling bell chimes + firework SFX) with mute/unmute equalizer controls — zero broken external MP3 links.

## 🛠️ Tech Stack

- **React 18** + **Vite 6**
- **Tailwind CSS 3**
- **Framer Motion**
- **Lucide React**
- **HTML5 Canvas API** (fireworks, confetti, HD PNG greeting card exporter)
- **Web Audio API** (ambient soundtrack & SFX)

## 🚀 Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview production build
npm run preview
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## 📁 Project Structure

```text
src/
├── components/
│   ├── CelebrationCanvas.jsx   # Starfield, fireworks physics & confetti canvas
│   ├── CelebrationHero.jsx     # Main celebration stage with 3D 2027 & actions
│   ├── CountdownDisplay.jsx    # Animated Days/Hours/Minutes/Seconds pods
│   ├── Footer.jsx              # Replay welcome & grand finale controls
│   ├── HeroYear3D.jsx          # Interactive 3D-tilting luminous "2027"
│   ├── LoadingScreen.jsx       # Custom radial progress intro
│   ├── Navbar.jsx              # Floating glass navbar, audio & mobile drawer
│   ├── SurpriseSection.jsx     # Mystery wish reveal & quote generator
│   ├── Toast.jsx               # Floating glass feedback notification
│   ├── WelcomeScreen.jsx       # Goodbye 2026, Welcome 2027 welcome screen
│   ├── WishGenerator.jsx       # Personalized card studio & sharing suite
│   ├── WishesSection.jsx       # Filterable glassmorphic wish gallery
│   └── YourYearSection.jsx     # 2027 manifesto & Word of the Year picker
├── data/
│   └── wishesData.js           # Wishes, themes, blessings, tones & quotes
├── hooks/
│   ├── useCelebrationAudio.js  # Web Audio soundtrack & firework SFX hook
│   └── useCountdown.js         # Live countdown targeting Jan 1, 2027 00:00:00
├── utils/
│   └── cardExporter.js         # High-res 1200x1500 PNG Canvas card exporter
├── App.jsx
├── index.css
└── main.jsx
```
