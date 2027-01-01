# Segurança e privacidade — VisionMusic Android

Resumo da verificação feita antes de publicar o código-fonte (31/12/2026).

## O que o app faz

- Lê arquivos de áudio **locais** do aparelho via `MediaStore` (permissão
  `READ_MEDIA_AUDIO` no Android 13+ / `READ_EXTERNAL_STORAGE` até o 12).
- Reproduz no WebView do próprio app; o serviço de primeiro plano
  (`PlaybackService`, tipo `mediaPlayback`) mantém a reprodução e a notificação.
- Busca letras **somente** quando o usuário toca em “Buscar na internet”, em
  `https://lrclib.net` (HTTPS). Nenhuma outra telemetria, analytics, ads,
  Firebase ou SDK proprietário.

## Pontos verificados

- **Sem segredos no código-fonte:** varredura por chaves de API/tokens/chaves
  privadas no JS e Java não encontrou credenciais. Os únicos segredos são a
  **keystore de release** e `android/keystore.properties`, que estão no
  `.gitignore` e **não** entram no repositório público; guarde cópia no backup
  privado (`~/Downloads/VisionMusic-BACKUP-PRIVADO/`).
- **Tráfego:** apenas `https://lrclib.net` e o servidor interno do Capacitor
  (`https://localhost`). `usesCleartextTraffic` não está habilitado (padrão
  seguro: sem HTTP claro).
- **Componentes Android:** apenas `MainActivity` (launcher) é exportada, como
  exigido; `PlaybackService` e `FileProvider` estão `exported="false"`.
- **Permissões:** INTERNET, leitura de mídia, POST_NOTIFICATIONS,
  FOREGROUND_SERVICE(_MEDIA_PLAYBACK) e WAKE_LOCK — todas justificadas pelo
  player. Nenhuma permissão de contatos, localização, SMS, câmera ou microfone.
- **WebView:** `webContentsDebuggingEnabled` fica **desligado** no build de
  release. O conteúdo é todo local (não carrega código remoto); foi adicionada
  uma CSP em `app/index.html` restringindo scripts à origem do app.
- **Entrada de dados:** letras e metadados são inseridos via `textContent`
  (não `innerHTML`), reduzindo XSS.

## Ressalvas importantes (honestidade)

1. **Login local é uma barreira de conveniência, não criptografia.** A senha
   fica como hash (SHA-256; com fallback FNV-1a em contextos sem
   `crypto.subtle`) no `localStorage` do WebView. Qualquer pessoa com acesso
   físico desbloqueado ao aparelho ou aos dados do app pode contornar essa
   tela. **Não reutilize uma senha importante** — ela protege apenas a entrada
   casual no player, não as músicas.
2. **Assinatura:** o APK release é assinado com a chave
   `visionmusic-release.jks`. Quem tiver essa chave pode publicar atualizações
   do app; faça backup e não a compartilhe. Na Play Store, o Google gerencia a
   chave do app (Play App Signing); a chave local vira a chave de *upload*.
3. **Capa de álbum:** vem do MediaStore / proxy de conteúdo do Capacitor; se
   alguma ROM limitar o proxy, a capa apenas não aparece (o `♪` permanece),
   sem risco ao áudio.
4. **Background em ROMs agressivas (Samsung/One UI):** o serviço de mídia em
   primeiro plano + WakeLock ajudam; se o sistema matar o app com a tela
   apagada, conceda “Bateria sem restrições” ao VisionMusic.

## Como reportar

Não há servidor de contato. Para problemas de segurança, abra uma issue no
repositório público (quando publicado) descrevendo o problema sem explorar
dados de terceiros.
