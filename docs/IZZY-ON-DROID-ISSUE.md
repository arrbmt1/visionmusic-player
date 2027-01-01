# Pedido de inclusão no IzzyOnDroid — #1303 (RECUSADO)

- **Issue:** <https://codeberg.org/IzzyOnDroid/repodata/issues/1303>
- **Título:** `[AppRequest] VisionMusic (com.visionmusic.player)`
- **Data do envio:** 2027-01-01
- **Data da decisão:** 2027-01-01 (comentário de `sidhant`, membro da equipe)
- **Status:** **fechado / recusado** — labels: `app-request`, `status/declined`, `llm/substantial`.

## Resultado da análise

> “Upon review of your application, we regret to inform you that the project does not meet our requirements for inclusion. Our evaluation found that the level of LLM assistance used in the development of this application significantly exceeds our acceptable thresholds.
>
> Consequently, the application does not comply with the standards outlined in our [App Inclusion AI Policy](https://izzyondroid.org/docs/general/AppInclusionPolicy/). …”

### Política de IA do IzzyOnDroid (resumo do trecho “AI policy”)

- O projeto é **fortemente contrário a apps criados total ou parcialmente por IA generativa** (argumentos de licença/copyright, ética, meio ambiente e infraestrutura).
- **Apps “vibe-coded” são rejeitados.**
- Apps que são front-end para LLMs ou integram tais serviços também são rejeitados.
- **README, changelogs e documentação podem ter texto gerado por LLM**, mas **o código do app deve ser isento** disso.
- Uso de LLM para pesquisa, brainstorm, inspiração, debug, consultas e tarefas “somente leitura” é aceitável, desde que o resultado **não seja incorporado ao código**.
- **Falta de transparência** pode levar o projeto a ser rebaixado para “rejeitado”.

### Interpretação para o VisionMusic

A classificação `llm/substantial` indica que a equipe considerou substancial a parcela de código gerada com assistência de IA — condizente com a forma como o aplicativo foi construído (agentes de IA geraram a maior parte do código, com direcionamento, testes e revisão do desenvolvedor). Não se trata de um problema de licença, segurança ou qualidade técnica do APK: o app segue distribuído normalmente pelo GitHub.

**Caminho possível (não garantido):** para uma nova tentativa no IzzyOnDroid no futuro, o código precisaria ser reescrito/revisado a ponto de o desenvolvedor humano ser o autor efetivo e capaz de manter cada parte, com transparência sobre o processo — e ainda assim a decisão final seria da equipe. Tentar ocultar o uso de IA contraria a política de transparência e não é recomendado.

**Distribuição atual:** GitHub Releases (APK assinado) e atualizações via Obtainium; espelho no GitLab. A F-Droid oficial não possui, até esta data, cláusula explícita sobre IA em sua Inclusion Policy, mas uma submissão futura deve ser reavaliada.

---

## Conteúdo enviado na issue (arquivado para referência)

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
