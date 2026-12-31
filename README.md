<div align="center">

<img src="public/pwa-192x192.png" alt="Kinetix Coach" width="84" height="84" />

# Kinetix Coach

**Universal Custom Gym Planner & Interactive 3D Exercise Studio**

Bilingual (**English LTR** & **Persian RTL**) · **81 Coached 3D Moves** · **Offline-First Web PWA & Android APK**

[![Web App — Vercel](https://img.shields.io/badge/Web_App-Live_on_Vercel-C8F135?style=for-the-badge&logo=vercel&logoColor=08090C&labelColor=0B0D12)](https://gym-planner-seven-lemon.vercel.app/)
[![Android APK — Latest Release](https://img.shields.io/badge/Android_APK-Download_Latest-2DD4BF?style=for-the-badge&logo=android&logoColor=08090C&labelColor=0B0D12)](https://github.com/IAbolfazlmhm/kinetix-coach/releases/tag/latest)
[![Build Android APK](https://github.com/IAbolfazlmhm/kinetix-coach/actions/workflows/build-apk.yml/badge.svg)](https://github.com/IAbolfazlmhm/kinetix-coach/actions/workflows/build-apk.yml)

</div>

---

## Quick Access

| Platform | Open / Download | Notes |
| :--- | :--- | :--- |
| **Web App (Live)** | **[Open Kinetix Coach on Vercel](https://gym-planner-seven-lemon.vercel.app/)** | Always up to date; works offline as a PWA once opened |
| **Android App (`.apk`)** | **[Download `kinetix-coach.apk`](https://github.com/IAbolfazlmhm/kinetix-coach/releases/latest/download/kinetix-coach.apk)** | Direct public `.apk` download (signed release, no `.zip` needed) |
| **Release Notes & History** | **[View Latest Release](https://github.com/IAbolfazlmhm/kinetix-coach/releases/tag/latest)** | Shows exact version, build number, commit, and changelog |
| **Cloud Build Status** | **[GitHub Actions — Build Android APK](https://github.com/IAbolfazlmhm/kinetix-coach/actions/workflows/build-apk.yml)** | Automatically builds signed APKs on every push to `main` |

---

## Install the Android APK

1. Tap **[Download `kinetix-coach.apk`](https://github.com/IAbolfazlmhm/kinetix-coach/releases/latest/download/kinetix-coach.apk)** on your Android phone (no GitHub login needed).
2. Open the downloaded file from your **Files / Downloads** app and tap **Install**.
   - If Android asks about unknown sources: **Settings → Allow from this source**.
   - If Google Play Protect shows *"Unrecognized developer"*: **More details → Install anyway** (normal for apps installed outside Google Play).
3. Done — **Kinetix Coach** runs 100% offline in the gym with all 81 3D exercises, coaching guides, warm-ups, and workout logging.
4. **Automatic in-app updates:** Whenever a new version ships, opening the Android app automatically checks for updates and lets you download & install the new APK right inside the app without losing your workouts (signed with a permanent release key).

> **Moving data between Web and APK:** Browser storage and Android app storage are separate sandboxes. To transfer your split and history, go to **Profile → Data & Guide → Export JSON** on one, then **Import JSON** on the other.
>
> **One-time note for older debug APKs:** If you previously installed an older random debug build, Android will ask you to uninstall it once before installing the permanently-signed release APK. Export JSON first, uninstall once, install the new APK, and import JSON back — every update after that installs smoothly in place.

---

## One Codebase → Web & Android

Every change is written **once** in TypeScript, React, and Three.js. When code is pushed to `main`, both platforms update automatically from the exact same `dist/` bundle:

```mermaid
flowchart LR
  A["Push to main\n(React + TypeScript + Three.js)"] --> B["Vercel"]
  A --> C["GitHub Actions\n(Node 22 + Java 21 + Capacitor)"]
  B --> D["Live Web App / PWA\n(gym-planner-seven-lemon.vercel.app)"]
  C --> E["Android APK Release\n(kinetix-coach.apk)"]
```

- **App logic & UI:** TypeScript, React 19, Tailwind CSS v4, Motion (`motion/react`), bespoke geometric SVGs
- **3D Biomechanics Engine:** Three.js with procedural 2-bone IK solver & 40+ gym stations
- **Android Wrapper:** [Capacitor](https://capacitorjs.com/) (`com.kinetixcoach.app`) — a minimal Java shell (`MainActivity.java`, 6 lines) hosting the offline `dist/` bundle inside Android's Chromium WebView
- **Storage & Offline:** Local JSON persistence + Workbox PWA service worker (no backend, no login required)

---

## Key Features

- **81 Interactive 3D Exercises** — Rotate 360°, switch camera angles (`3/4`, `Side`, `Front`, `Top`), adjust speed, inspect primary/secondary muscle highlights, form cues, tempos, common mistakes, and safety notes.
- **Guided 3D Warm-Up Studio** — Serene studio-photo hero, animated mobility routines with countdown timers, smart ramp-up load suggestions, commute-aware cardio skipping, and `+25 XP` completion tracking.
- **Calm 3-Step Home Flow** — Editorial dark gym photography hero with one primary CTA, clear `1. Warm-Up → 2. Train → 3. Progress` flow cards, compact weekly split rows, and collapsible Coach / PR / Momentum insights.
- **60fps Mobile-First Performance** — Zero `background-attachment: fixed` repaints, touch-device GPU-blur elimination, flat matte obsidian cards, and progressive batching (`16 + 20`) in the Moves Library for instant scrolling even on budget Android phones.
- **Custom Split & Plan Builder** — Build any weekly split from scratch or start from proven templates (`PPL`, `Upper/Lower`, etc.), reorder days/moves, customize sets/reps/rest, and audit volume with a live muscle-balance radar.
- **Live Workout Tracker** — Timestamp-based rest timer (survives screen lock), stopwatch with pause/resume, warm-up sets, one-tap exercise swap, optional Simple/RIR effort modes, and victory recap with PR detection.
- **Smart Progression & Calibration** — Automatic next-weight recommendations, dumbbell-per-hand volume math, assisted counterweight support, and first-time starting-weight calculator.
- **Editorial Dark Studio (EN & FA RTL)** — Unified Kinetix brand emblem across header, favicon, PWA, and Android launcher, 10 custom offline WebP studio photos (`181 KB` total), RTL-aware photo scrims & horizontal mirroring, balanced button grids, native Persian numerals, custom gym SVGs, and permanently signed Android APK with direct in-app updates.

---

## Local Development

```bash
# Install dependencies
npm install

# Run local dev server
npm run dev

# Type-check & run all 39 unit + 3D kinematics tests
npm run lint
node --import tsx --test src/utils/*.test.ts src/components/three/kinematics.test.ts

# Build production web bundle
npm run build

# Build & sync web bundle into the Android project
npm run cap:sync

# Build Android debug APK locally (requires Java 21 + Android SDK)
cd android && ./gradlew assembleDebug
```

---

## Project Structure

```text
├── src/
│   ├── components/         # Views, modals, Obsidian UI, and bespoke KinetixIcons
│   ├── components/three/   # Three.js renderer, 2-bone IK solver, 81 3D motion configs
│   ├── data/               # 81 exercise guides, templates, i18n (EN / FA)
│   ├── utils/              # Coaching engine, progression, motivation, search, storage
│   └── types/              # Shared TypeScript domain types
├── public/images/          # 10 compressed offline WebP studio photos (181 KB total)
├── android/                # Capacitor Android wrapper, AppUpdaterPlugin, icons & splash theme
├── .github/workflows/      # Signed Release APK builder & GitHub Release publisher
├── capacitor.config.ts     # Capacitor app ID, webDir, and dark background config
└── vite.config.ts          # Vite 8 + Tailwind v4 + PWA service worker configuration
```
