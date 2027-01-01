<div align="center">

<img src="docs/images/icon.png" alt="VisionMusic icon" width="112" height="112">

# VisionMusic

### Local music player for Android

**Playlists, synced lyrics, an immersive lyrics stage and background playback — fully on-device, with no accounts, ads or tracking.**

[![Release](https://img.shields.io/github/v/release/arrbmt1/visionmusic-player?label=release&color=2ea043)](https://github.com/arrbmt1/visionmusic-player/releases/latest)
[![Android](https://img.shields.io/badge/Android-5.1%2B%20(API%2022%2B)-3DDC84?logo=android&logoColor=white)](https://github.com/arrbmt1/visionmusic-player/releases/latest)
[![Target SDK](https://img.shields.io/badge/target%20SDK-34-3DDC84?logo=android&logoColor=white)](https://developer.android.com/about/versions/14)
[![Capacitor](https://img.shields.io/badge/Capacitor-6-117EFF?logo=capacitor&logoColor=white)](https://capacitorjs.com)
[![License](https://img.shields.io/badge/License-Apache--2.0-blue)](LICENSE)

[🇧🇷 Português](README.md) &nbsp;·&nbsp; [🇺🇸 English](README.en.md)

[**Download APK**](https://github.com/arrbmt1/visionmusic-player/releases/latest) &nbsp;·&nbsp;
[Release 1.2](https://github.com/arrbmt1/visionmusic-player/releases/tag/v1.2) &nbsp;·&nbsp;
[GitLab mirror](https://gitlab.com/arrbmt1/visionmusic) &nbsp;·&nbsp;
[Install with Obtainium](#download)

</div>

---

## About

**VisionMusic** is a **100% local** music player for Android. It indexes the device's audio through the system MediaStore, plays in the background with notification and lock-screen controls, and offers a dedicated lyrics experience — the **Lyrics Stage** — with Roda (wheel), Órbita (orbit depth list), word-by-word and 3D lyrics modes.

The app is built with [Capacitor 6](https://capacitorjs.com) and a vanilla HTML/CSS/JavaScript interface (ES modules, no bundler), plus a small in-tree Java layer for media access, album art and the playback service.

> **Privacy first:** VisionMusic has no accounts, ads, analytics, trackers, Firebase or Google Play Services. Its only network request is the optional lyrics lookup on [LRCLIB](https://lrclib.net) (HTTPS), triggered explicitly by the user.

## Screenshots

| Library | Playlists | Lyrics Stage | Word-by-word | Themes & settings |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/biblioteca.png" alt="Music library" width="150"> | <img src="docs/screenshots/playlist.png" alt="Playlist screen" width="150"> | <img src="docs/screenshots/palco-orbita.png" alt="Lyrics stage with synced lines" width="150"> | <img src="docs/screenshots/palco-palavra.png" alt="Word-by-word mode" width="150"> | <img src="docs/screenshots/gaveta.png" alt="Navigation drawer and themes" width="150"> |

## Features

### Library & playback
- **Local library** read from the MediaStore: title, artist, album, duration and folder, with instant search by title or artist.
- **Album art** loaded from the system media collection.
- **Playlists:** create, rename, delete and play all; playback queue (“Up next”).
- **Playback modes:** shuffle, repeat all, repeat one or repeat off.
- **Now Playing screen:** artwork, title, artist, seek bar, elapsed/remaining time, volume and previous / play-pause / next controls.
- Persistent **mini player** with shortcuts to lyrics and queue.

### Lyrics & Stage
- **Synced lyrics** with active-line highlighting and automatic scrolling.
- On-demand lyrics lookup from **LRCLIB**, with **local caching** of results.
- **Lyrics Stage**, an immersive screen with four visualization modes:
  - **Roda (Wheel)** — verses arranged in a circle;
  - **Órbita (Orbit)** — vertical depth list;
  - **Word-by-word** — word-level highlighting with sizing adapted to narrow screens;
  - **3D Lyrics (Relief)** — depth-styled verses.
- **Repeat verse** and font-size controls (+/−) right from the Stage.

### Customization
- Five themes: **Forest, Ocean, Sunset, Grape and Graphite**.
- **Dark, light and automatic** modes (follows the system).
- **Compact/comfortable** line density, glass transparency and a customizable accent color.
- Responsive layout designed for phones, including narrow screens.

### Statistics
- **Listening time**, play counts and **rankings** for tracks, artists and playlists.
- Period filtering (e.g. current month).
- All statistics stay **on the device only**.

### Background playback & performance
- **Background playback** through a `mediaPlayback` foreground service with a **MediaSession**, system-style media notification (previous / play-pause / next) and a **WakeLock**.
- Controls available on the **lock screen** and in Android's media center.
- **Lite mode** automatically enabled on low-resource devices, plus a manual “Light effects” switch.
- Long lists use `content-visibility`, mobile blur/saturation effects are reduced, and the Stage animation loop pauses while hidden.

## Download

| Channel | Contents | Link |
|---|---|---|
| **GitHub Releases** | Signed APK and AAB | [Latest release](https://github.com/arrbmt1/visionmusic-player/releases/latest) |
| **Obtainium** | Automatic APK updates straight from GitHub | [Install guide](docs/INSTALL.md) — add `https://github.com/arrbmt1/visionmusic-player` |
| **GitLab (mirror)** | Source code and 1.2 release | [gitlab.com/arrbmt1/visionmusic](https://gitlab.com/arrbmt1/visionmusic/-/releases) |

> The APK is about **3 MB**, signed with the project's release key, and runs on **Android 5.1 (API 22) or newer**. The `.aab` file is intended for Play Store uploads.

### IzzyOnDroid & F-Droid

The **IzzyOnDroid** inclusion request ([issue #1303](https://codeberg.org/IzzyOnDroid/repodata/issues/1303)) was **declined and closed** in January 2027. The team applied the [IzzyOnDroid AI policy](https://izzyondroid.org/docs/general/AppInclusionPolicy/) and labeled the project `llm/substantial` — substantial use of generative AI tools in the app's code. The full decision record is available in [docs/IZZY-ON-DROID-ISSUE.md](docs/IZZY-ON-DROID-ISSUE.md).

VisionMusic is therefore **not available from any F-Droid repository** at this time; the recommended install path is the GitHub APK (with automatic updates via [Obtainium](https://obtainium.imranr.dev/)). The [official F-Droid Inclusion Policy](https://f-droid.org/en/docs/Inclusion_Policy/) does not explicitly mention AI as of this date, but any future submission would be re-evaluated under the rules in force and the effective authorship of the code. The technical build analysis remains documented in [F-DROID-VIABILIDADE.md](F-DROID-VIABILIDADE.md).

### Installing on a phone
1. Download the **APK** from the GitHub release.
2. Open the downloaded file and allow installation from unknown sources if prompted.
3. On first launch, create a local access (name and password) — these details stay on the device only.
4. Tap **Import folder…** and grant the **music/audio** permission; the library is built from the MediaStore.
5. To fetch lyrics, open **Lyrics** or the **Stage** and tap **Search online** (optional).

> 🔄 **Want automatic updates?** Use [Obtainium](https://obtainium.imranr.dev/) to track GitHub releases — see the [full install & update guide](docs/INSTALL.md).

## Android permissions

| Permission | Purpose |
|---|---|
| `READ_MEDIA_AUDIO` (Android 13+) / `READ_EXTERNAL_STORAGE` (up to Android 12, `maxSdkVersion=32`) | Read audio files and metadata from the device. |
| `POST_NOTIFICATIONS` (Android 13+) | Show the media notification with playback controls. |
| `FOREGROUND_SERVICE` and `FOREGROUND_SERVICE_MEDIA_PLAYBACK` | Keep playback alive in the background. |
| `WAKE_LOCK` | Prevent the CPU from suspending playback while the screen is off. |
| `INTERNET` | Used **only** for the optional LRCLIB lyrics lookup. |

The playback service and file provider are **not exported**; only the main Activity has a launcher intent-filter.

## Privacy & security

- **No telemetry, trackers or advertising SDKs.**
- History, playlists, statistics and the local password live in the WebView's local storage.
- The app password is a **convenience gate** on the device, not a data-encryption mechanism — do not reuse an important password.
- **WebView debugging is disabled** in release builds and a **Content Security Policy (CSP)** restricts script execution and network origins.
- No cleartext HTTP traffic: the app uses `https://` and Capacitor's `https` scheme.

Technical details and audit notes: [SEGURANCA.md](SEGURANCA.md) (in Portuguese).

## Tech stack & architecture

- **[Capacitor 6](https://capacitorjs.com)** packaging the `app/` directory (webDir) into an Android WebView.
- **HTML + CSS + vanilla JavaScript (ES Modules)** with no web build step.
- **HTMLAudio** remains the playback engine inside the WebView; the native layer keeps the process alive and integrates media with the system.
- Custom in-tree Java plugins:
  - `MusicFolderPlugin` — MediaStore scan, metadata and album-art content URI;
  - `PlaybackPlugin` — JavaScript ↔ media-service bridge (`start`, `update`, `stop`, action events);
  - `PlaybackService` — foreground service, MediaSession, notification and WakeLock.

## Building from source

**Requirements:** [Node.js 18+](https://nodejs.org), **JDK 17**, **Android SDK** with Platform 34 and Build-Tools 34.0.0.

```bash
# 1. Capacitor dependencies
npm ci

# 2. Copy the app/ web assets into the Android project
npx cap sync android

# 3a. Debug APK
(cd android && ./gradlew :app:assembleDebug)
#    output: android/app/build/outputs/apk/debug/app-debug.apk

# 3b. Release APK/AAB (requires a keystore; see below)
(cd android && ./gradlew :app:assembleRelease :app:bundleRelease)
```

A helper script, `./gerar-apk.sh`, runs `cap sync` + `assembleDebug` and copies the APK to `~/Downloads`.

### Release signing

`android/keystore.properties` is **git-ignored** and must contain:

```properties
storeFile=/absolute/path/to/your-keystore.jks
storePassword=keystore_password
keyAlias=key_alias
keyPassword=key_password
```

Without this file, the release build is unsigned — generate your own keystore (`keytool -genkey ...`) to distribute builds. **Never commit the keystore or its passwords.**

## Project layout

```
VisionMusic-Celular/
├── app/                        # Web UI (Capacitor webDir)
│   ├── index.html
│   ├── styles.css theme.css mobile.css mobile-v2.css
│   ├── agora.css palco.css modos.css playlists.css
│   └── scripts/                # ES modules: player, playlists, lyrics, Stage, stats, native bridge
├── android/                    # Android project (Capacitor + Java)
│   └── app/src/main/java/com/visionmusic/player/
│       ├── MainActivity.java
│       ├── MusicFolderPlugin.java   # MediaStore + album art
│       ├── PlaybackPlugin.java      # JS <-> service bridge
│       └── PlaybackService.java     # FGS + MediaSession + notification
├── assets/icon.png             # Source icon (512×512)
├── docs/screenshots/           # Screenshots used in this README
├── capacitor.config.json
├── gerar-apk.sh
├── LEIA-ME-ANDROID.md          # User guide (Portuguese)
├── SEGURANCA.md                # Security & privacy notes (Portuguese)
├── F-DROID-VIABILIDADE.md      # F-Droid/IzzyOnDroid feasibility report (Portuguese)
└── RELATORIO-MOBILE.md         # Mobile adaptation report (Portuguese)
```

## Documentation

- [Install & update guide (APK/Obtainium)](docs/INSTALL.md)
- [Android user guide](LEIA-ME-ANDROID.md) (Portuguese)
- [Security & privacy](SEGURANCA.md) (Portuguese)
- [F-Droid / IzzyOnDroid feasibility report](F-DROID-VIABILIDADE.md) (Portuguese)
- [IzzyOnDroid request #1303 record — declined under the AI policy](docs/IZZY-ON-DROID-ISSUE.md)

## Contributing

Contributions are welcome! Open an [issue](https://github.com/arrbmt1/visionmusic-player/issues) to report bugs, request features or ask questions; pull requests are welcome. For larger changes, please open an issue first to align on the approach.

- The web UI uses **vanilla JavaScript ES modules** — no bundler or web framework.
- Android changes live in `android/` (Java) and in the Capacitor configuration.
- Issues and commits can be in **English or Portuguese**.

## License

Released under the [Apache License 2.0](LICENSE).

“VisionMusic” is the project name; the code license does **not** grant trademark rights. A name/trademark check is recommended before an official store publication (other projects use similar names — see the [F-Droid report](F-DROID-VIABILIDADE.md)).
