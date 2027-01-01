# VisionMusic (Android)

Player de música local para Android, com playlists, letras (Agora e Palco da letra),
temas e reprodução em segundo plano. Interface web (HTML/CSS/JS sem bundler)
empacotada com **Capacitor 6** e plugins nativos próprios em Java.

> Projeto local do usuário. O app NÃO envia músicas ou dados pessoais para servidores;
> a única requisição de rede é a busca de letras em `https://lrclib.net` (sob demanda).

## Baixar / instalar

- APK assinado (release): `VisionMusic-1.2-release.apk` (ou `VisionMusic-Celular.apk`).
- AAB para a Play Store: `VisionMusic-1.2-release.aab`.
- Copie o APK para o celular e permita “instalar apps desconhecidos”.

No primeiro uso: crie um acesso local (nome/senha ficam só no aparelho), toque em
**Importar pasta…** e conceda a permissão de **música/áudio**.

## Estrutura

```
app/                     Interface web (webDir do Capacitor)
  index.html
  mobile.css mobile-v2.css
  scripts/               Lógica (módulos ES) + ponte mobile/nativa
android/                 Projeto Android (Capacitor + plugins Java)
  app/src/main/java/com/visionmusic/player/
    MainActivity.java
    MusicFolderPlugin.java     MediaStore -> músicas/capas
    PlaybackPlugin.java        Ponte JS <-> serviço de mídia
    PlaybackService.java       Foreground service + MediaSession + notificação
release/                 Chave de assinatura (NÃO publicar; ver backup privado)
LEIA-ME-ANDROID.md       Guia do usuário
F-DROID-VIABILIDADE.md   Análise para F-Droid/IzzyOnDroid
SEGURANCA.md             Notas de segurança e privacidade
```

## Compilar do zero

Pré-requisitos: **Node 18+**, **JDK 17**, **Android SDK 34** (build-tools 34.0.0).

```bash
npm install
npx cap sync android
# APK debug:
(cd android && ./gradlew assembleDebug)
# APK release assinado (leia release/LEIA-CHAVE.txt / android/keystore.properties):
(cd android && ./gradlew assembleRelease bundleRelease)
```

O `android/keystore.properties` (local, ignorado pelo git) aponta para
`release/visionmusic-release.jks`. Sem ele, o release sai sem assinatura.

## Licença

**Apache License 2.0** — veja [LICENSE](LICENSE). A marca/nome “VisionMusic” pode
precisar de verificação antes de publicar em lojas (há outros projetos com nome similar).
