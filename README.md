# SonicWave

SonicWave is a cross-platform offline music player built with React Native and TypeScript for **Android** and **iOS**. It scans local audio files on your device (and lets iOS users import songs directly from the Files app), caches your library locally for instant startup, and supports background playback with lock-screen controls.

## Features

- **Offline Audio Library** – Scans local folders for `MP3`, `M4A`, `AAC`, `FLAC`, `WAV`, `OGG`, and `OPUS` files, reads ID3v2 tags, and caches metadata locally with MMKV.
- **iOS Files & iCloud Importer** – Import audio tracks directly from the Apple Files app or iCloud Drive into your offline library.
- **Background Playback & Media Controls** – Works with Android notification controls, iOS Lock Screen / Control Center, Bluetooth/headset buttons, and call audio-focus interruptions.
- **Now Playing Experience** – Dynamic artwork gradients, interactive waveform seek slider, playback speed (`0.5x`–`2x`), sleep timer, shuffle, repeat modes, and queue manager.
- **Smart & Custom Playlists** – Auto-generated *Favorites*, *Recently Added*, and *Most Played* collections alongside custom playlists.
- **Themes & Search** – Dark mode, Light mode, 5 accent color presets, alphabetical A–Z library scroller, and instant search with sorting.

## Project Structure

```text
src/
├── components/     # Reusable UI, mini-player, modals, and track rows
├── hooks/          # Theme, player controls, and library scanner hooks
├── navigation/     # Bottom tabs and stack navigation
├── screens/        # Home, Library, Playlists, Search, Now Playing, Settings
├── services/       # TrackPlayer service, local audio scanner, permissions, MMKV cache
├── store/          # Zustand state stores (player, library, settings)
├── theme/          # Colors, typography, and spacing tokens
├── types/          # TypeScript interfaces
└── utils/          # Duration/size formatters and ID3v2 parser
```

## Tech Stack

- **Framework:** React Native (`0.89.0`) & TypeScript
- **Audio Engine:** `react-native-track-player`
- **Navigation:** `@react-navigation/native`, `@react-navigation/bottom-tabs`, `@react-navigation/native-stack`
- **State & Storage:** `zustand`, `react-native-mmkv`
- **UI & Gestures:** `react-native-reanimated`, `react-native-gesture-handler`, `lucide-react-native`
- **Permissions & File Access:** `react-native-permissions`, `@dr.pogodin/react-native-fs`, `@react-native-documents/picker`

---

## How to Run Locally

### 1. Prerequisites

- **Node.js** `>= 20`
- **JDK 17 or 21** (`JAVA_HOME` configured)
- **Android:** Android SDK Platform 35, Build-Tools `35.0.0`, and NDK `27.1.12297006` (`ANDROID_HOME` configured)
- **iOS (macOS only):** Xcode `16.1+` and CocoaPods

### 2. Clone & Install

```bash
git clone https://github.com/akib-dabgar/sonicwave-music-app.git
cd sonicwave-music-app
npm install
```

### 3. Run on Android (Phone or Emulator)

1. Start Metro bundler:
   ```bash
   npm start
   ```
2. In a second terminal, build and launch on your connected Android device (with USB Debugging enabled) or emulator:
   ```bash
   npm run android
   ```

### 4. Run on iOS (macOS)

```bash
cd ios && bundle exec pod install && cd ..
npm run ios
```

---

## Download Android APK via GitHub Actions (No Local SDK Required)

This repository includes `.github/workflows/build-apk.yml` to build the Android APK automatically in the cloud:

1. Open the **Actions** tab on GitHub and select **Build SonicWave Android APK** (triggers automatically on push to `main`, or click **Run workflow**).
2. After the build completes, download **`SonicWave-release-apk`** from the **Artifacts** section.
3. Extract the `.zip` file on your Android phone and install `app-release.apk`.

---

## Useful Scripts

```bash
npm run typecheck   # Run TypeScript compiler check
npm run lint        # Run ESLint
npm test            # Run Jest unit tests
```
