# Install & update guide (Android)

Two supported installation paths:

1. **Direct APK** from GitHub Releases (one-time install);
2. **Obtainium** (recommended for automatic updates, like an app store).

> VisionMusic is distributed only through the project's official GitHub/GitLab channels. It is **not** on the Play Store, F-Droid or IzzyOnDroid at this time — see the [IzzyOnDroid decision record](IZZY-ON-DROID-ISSUE.md).

## 1. Direct APK

1. On the phone, open **<https://github.com/arrbmt1/visionmusic-player/releases/latest>**.
2. Under **Assets**, download **`VisionMusic-1.2-release.apk`** (the name changes with the version; always pick the `.apk`, **not** the `.aab`).
3. Open the downloaded file and allow installs from unknown sources for your browser/file manager if prompted.
4. Launch **VisionMusic**.

To update later, download the newest APK and install it over the current app. Data is preserved because every official APK is signed with the same release key.

## 2. Obtainium (automatic updates)

[Obtainium](https://obtainium.imranr.dev/) is an open-source app manager that tracks GitHub releases.

### Install Obtainium (once)

1. Open **<https://github.com/ImranR98/Obtainium/releases/latest>**.
2. Under **Assets**, download:
   - **`app-arm64-v8a-release.apk`** for most modern Android phones;
   - or **`app-release.apk`** (universal, larger) if unsure.
3. Open the APK and allow unknown-source installs.

### Add VisionMusic

1. Open Obtainium and tap **+** (**Add App**).
2. Paste the repository URL:
   ```
   https://github.com/arrbmt1/visionmusic-player
   ```
3. Tap **Add**.
4. If the APK picker appears, choose **`VisionMusic-1.2-release.apk`** — never the `.aab`.
5. Tap **Install** and grant Obtainium permission to install apps if asked.

### Updates

Obtainium checks GitHub releases automatically. New versions appear under **Updates**; tap **Update → Install**. Playlists, history and settings are preserved (same signing key).

## 3. First run

1. Create the local access (name/password) — stored only on the device; there is no online account.
2. Tap **Import folder…** and grant the **Music/audio** permission.
3. Pick a track and use **Lyrics** or **Stage** for synced lyrics and the visual modes.
4. Background playback works via the media notification and lock-screen controls.

On Samsung devices, if playback is killed after long background use: **Settings → Apps → VisionMusic → Battery → Unrestricted**.

## Troubleshooting

| Issue | Fix |
|---|---|
| “App not installed” / signature conflict | Uninstall any older build from another source first. **This deletes local playlists/data.** |
| Obtainium finds no APK | Make sure the URL is exactly `https://github.com/arrbmt1/visionmusic-player` and the release has an `.apk` asset (the `.aab` is ignored). |
| No notification controls | Allow **Notifications** for VisionMusic (Android 13+). |
| Playback stops with the screen off | Set battery usage to **Unrestricted** and allow background activity. |
| Lyrics missing | Use **Search online** in the lyrics panel; it queries LRCLIB over HTTPS only on demand. |

## For maintainers: publishing a release

Every GitHub release **must include an `.apk` asset** (the `.aab` is optional, for the Play Store) so Obtainium and sideloaded users can update.

1. Bump `versionCode` / `versionName` in `android/app/build.gradle`.
2. Build with JDK 17 + Android SDK 34:
   ```bash
   npx cap sync android
   (cd android && ./gradlew :app:assembleRelease :app:bundleRelease)
   ```
3. Test `android/app/build/outputs/apk/release/app-release.apk` on a device.
4. Commit, tag `vX.Y`, push commits and tags.
5. Create the release with both artifacts:
   ```bash
   gh release create vX.Y \
     VisionMusic-X.Y-release.apk VisionMusic-X.Y-release.aab \
     --title "VisionMusic X.Y (Android)" --notes "Release notes"
   ```
6. Obtainium picks up the new release automatically.

The signing keystore is kept **outside** the repository in the private backup folder; updates cannot be installed over an app signed with a different key.
