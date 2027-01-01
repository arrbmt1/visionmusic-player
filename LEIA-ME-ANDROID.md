# VisionMusic no Android — guia rápido

O **VisionMusic-Celular.apk** (em `~/Downloads/`) é o mesmo VisionMusic do desktop,
com o visual preservado e o layout adaptado para telas de celular (toque).

## Como instalar no celular

1. Copie o arquivo **`VisionMusic-Celular.apk`** para o celular (USB, WhatsApp,
   Google Drive, e-mail etc.).
2. No celular, toque no APK.
3. Se o Android pedir, permita **“Instalar apps desconhecidos”** para o app que
   você usou para abrir o arquivo (Arquivos, Chrome, WhatsApp…).
4. Se aparecer o aviso do **Google Play Protect**, escolha **“Mais detalhes” →
   “Instalar assim mesmo”**. É um app local assinado com uma chave de release gerada no seu PC (fora da Play Store).

## Primeiro uso

1. Crie um acesso: nome e senha **ficam só neste aparelho** (não há servidor/conta).
2. Toque em **“Importar pasta…”** (na gaveta ☰ ou na tela vazia) e **permita o
   acesso a músicas/áudio** quando o Android pedir.
3. As músicas da pasta **Música** do aparelho aparecem organizadas por pasta.
   Da próxima vez, o app lembra a biblioteca (não precisa importar de novo; use
   “Importar pasta…” para atualizar após adicionar músicas).

## O que funciona

- Tocar, pausar, anterior/próxima, embaralhar e repetir; barra de progresso e volume.
- **Playlists**: botão **＋** na faixa → escolher/criar playlist; ou **＋ Nova playlist**
  na gaveta. Renomear, excluir, tocar tudo e remover faixa. Tudo salvo no celular.
- Busca por título/artista, estatísticas de audição e temas (Floresta/Oceano/
  Pôr do sol/Uva/Grafite, escuro/claro) — mesmos do desktop.
- Tela **Tocando agora** (capa, letra online via lrclib) e **Palco da letra**
  (modos Roda/Órbita/Palavra/Letra 3D), adaptados ao toque.
- A gaveta ☰ concentra biblioteca, playlists, Palco, Estatísticas e Aparência.

## Detalhes técnicos (para quem quiser mexer)

- Projeto em `~/Downloads/VisionMusic-Celular/`:
  - `app/` — interface web (HTML/CSS/JS sem build; `mobile.css` e
    `scripts/plataforma.js`, `biblioteca-mobile.js`, `playlists-mobile.js`, `mobile.js`).
  - `android/` — projeto Capacitor 6 + plugin nativo
    `MusicFolderPlugin.java` (MediaStore → pasta Música).
  - `gerar-apk.sh` — sincroniza `app/` no Android e gera o APK em
    `~/Downloads/VisionMusic-Celular.apk`.
- O áudio no Android é decodificado pelo próprio WebView/Android (não usa o motor
  Rust/rodio do desktop).
- Limitação conhecida desta versão: a capa embutida das músicas no mobile ainda
  aparece como o ícone padrão (o plugin não extrai arte; pode ser adicionado depois).

## Verificação feita

- Interface mobile testada em viewport 390×844: 24/24 checagens (login, importar,
  playback no `<audio>`, playlists, gaveta, Agora, Palco), sem overflow horizontal
  em 390/360/320 px; layout desktop (≥861 px) sem regressão.
- APK compila, instala e abre no Waydroid (Android do PC); permissões e pacote
  conferidos no APK. O fluxo de permissão/MediaStore do aparelho físico é o único
  ponto que vale confirmar no seu celular.

---

## Versão release e Play Store (gerada em 31/12/2026)

Arquivos em `~/Downloads/`:

- **`VisionMusic-Celular.apk`** — APK **release assinado** (o recomendado para instalar no celular).
- **`VisionMusic-1.0-release.apk`** — mesma build release com nome de versão.
- **`VisionMusic-1.0-release.aab`** — Android App Bundle para envio à Play Store.

Chave de assinatura (GUARDE EM BACKUP SEGURO):

- Keystore: `VisionMusic-Celular/release/visionmusic-release.jks`
- Alias: `visionmusic`
- Senhas: estão em `VisionMusic-Celular/release/LEIA-CHAVE.txt` e em
  `VisionMusic-Celular/android/keystore.properties`.
- Sem essa mesma chave não é possível publicar atualizações do APK. Para a Play,
  o Google gerencia a chave do app (Play App Signing); essa chave local é a chave
  de *upload*.

Play Store: o AAB está pronto, mas publicar exige sua conta de desenvolvedor
(US$ 25), e pode ser necessário elevar o `targetSdk` (hoje 34) conforme a regra
vigente, além de ícones/screenshots/descrição/política de privacidade.

---

## v1.1 — layout de letras, leveza e segundo plano (31/12/2026)

- **Letras/Agora/Palco:** tela Agora em tela cheia no celular, letra com fonte
  e espaçamento confortáveis, linha ativa destacada e centralizada, máscara de
  fade e rolagem interna; Palco com modos 3D/Órbita/Palavra contidos no celular
  e modo lista rolável; controles e barras respeitam a área segura (entalhe).
- **Leveza:** `content-visibility` nas listas, blur/sombras mais baratos no
  celular, e **Modo leve** automático em aparelhos com pouca RAM/CPU (ou ligue
  manualmente em ☰ → Aparência → “Efeitos leves”). O loop do Palco para quando
  a tela/aba fecha.
- **Capas:** o plugin nativo agora envia a arte do álbum (MediaStore); o app
  a exibe quando o sistema disponibiliza.
- **Segundo plano:** ao tocar a primeira música sobe um serviço de mídia em
  primeiro plano com **notificação e controles** (anterior / play-pause /
  próxima) e MediaSession (tela de bloqueio). O áudio continua com o app em
  segundo plano/tela apagada em aparelhos que não matam o app; se o seu
  celular interromper, conceda “Bateria sem restrições” / “Permitir segundo
  plano” ao VisionMusic nas configurações do sistema.
- Artefatos: `VisionMusic-Celular.apk` (release assinado, recomendado),
  `VisionMusic-1.1-release.apk` (cópia versionada) e
  `VisionMusic-1.1-release.aab` (Play Store).

## v1.2 (31/12/2026) — refinamento Palco + background
- Modo **Órbita** no celular vira arco vertical centralizado (legível, sem estouro).
- Modo **Palavra a palavra** dimensionado para caber (palavras longas quebram em sílabas).
- Barra inferior do Palco mais compacta.
- Serviço de background ganha **WakeLock parcial** durante a reprodução (tela apagada).
- Testado no Samsung SM-A176B (Android 17): instala, abre, lista 35+ faixas do MediaStore,
  toca, e HOME + tela apagada mantiveram MediaSession/PLAYING e o serviço em primeiro plano.
