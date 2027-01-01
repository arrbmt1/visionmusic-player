# Pedido de inclusão no IzzyOnDroid

- **Issue:** <https://codeberg.org/IzzyOnDroid/repodata/issues/1303>
- **Título:** `[AppRequest] VisionMusic (com.visionmusic.player)`
- **Data do envio:** 2027-01-01
- **Status:** aberto / aguardando análise da equipe do IzzyOnDroid.

Conteúdo enviado na issue (arquivado aqui para referência):

---

### App

VisionMusic — local music player for Android (Capacitor 6 + a small native Java layer).

- Package: `com.visionmusic.player`
- Source: https://github.com/arrbmt1/visionmusic-player (mirror: https://gitlab.com/arrbmt1/visionmusic)
- License: Apache-2.0
- APK (developer-signed release, ~3 MB): https://github.com/arrbmt1/visionmusic-player/releases/download/v1.2/VisionMusic-1.2-release.apk
- Release page: https://github.com/arrbmt1/visionmusic-player/releases/tag/v1.2

### Description

Plays on-device audio through the MediaStore, with playlists, synced lyrics and an animated lyrics stage ("Agora"/"Palco": Roda, Orbita, Palavra-a-palavra, Relevo 3D), themes, a lightweight mode for low-end devices, and background playback with a media notification (foreground service + MediaSession).

No ads, no analytics/trackers, no Firebase/Google Play Services. The only network use is optional, user-initiated lyrics lookup via `https://lrclib.net` (HTTPS).

### Permissions

`INTERNET` (lyrics lookup only), `READ_MEDIA_AUDIO` (Android 13+) / `READ_EXTERNAL_STORAGE` (<=12), `POST_NOTIFICATIONS`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, `WAKE_LOCK`.

### Technical

- minSdk 22, targetSdk 34, versionName 1.2 / versionCode 2.
- Build: `npm ci` -> `npx cap sync android` -> `./gradlew assembleRelease` (JDK 17 + Android SDK 34). Web app is plain ES modules (no frontend bundler).
- Original icon/assets. "VisionMusic" is the working name; glad to rename if there is a listing/trademark conflict.

Thanks for reviewing!
