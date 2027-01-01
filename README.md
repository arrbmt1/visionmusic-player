<div align="center">

<img src="docs/images/icon.png" alt="Ícone do VisionMusic" width="112" height="112">

# VisionMusic

### Player de música local para Android

**Playlists, letras sincronizadas, Palco da letra em vários modos visuais e reprodução em segundo plano — tudo no seu aparelho, sem contas, anúncios ou rastreamento.**

[![Release](https://img.shields.io/github/v/release/arrbmt1/visionmusic-player?label=release&color=2ea043)](https://github.com/arrbmt1/visionmusic-player/releases/latest)
[![Android](https://img.shields.io/badge/Android-5.1%2B%20(API%2022%2B)-3DDC84?logo=android&logoColor=white)](https://github.com/arrbmt1/visionmusic-player/releases/latest)
[![Target SDK](https://img.shields.io/badge/target%20SDK-34-3DDC84?logo=android&logoColor=white)](https://developer.android.com/about/versions/14)
[![Capacitor](https://img.shields.io/badge/Capacitor-6-117EFF?logo=capacitor&logoColor=white)](https://capacitorjs.com)
[![Licença](https://img.shields.io/badge/Licen%C3%A7a-Apache--2.0-blue)](LICENSE)

[🇧🇷 Português](README.md) &nbsp;·&nbsp; [🇺🇸 English](README.en.md)

[**Baixar o APK**](https://github.com/arrbmt1/visionmusic-player/releases/latest) &nbsp;·&nbsp;
[Release 1.2](https://github.com/arrbmt1/visionmusic-player/releases/tag/v1.2) &nbsp;·&nbsp;
[Espelho no GitLab](https://gitlab.com/arrbmt1/visionmusic) &nbsp;·&nbsp;
[Instalar com Obtainium](#download)

</div>

---

## Sobre

O **VisionMusic** é um player de música **100% local** para Android. Ele organiza as faixas do dispositivo a partir do índice de mídia do sistema (MediaStore), reproduz em segundo plano com controles na notificação e na tela de bloqueio, e oferece uma experiência de letras e visualização musical — o **Palco da letra** — com modos como Roda, Órbita, Palavra a palavra e Letra 3D.

O aplicativo é construído com [Capacitor 6](https://capacitorjs.com) e uma interface web em HTML/CSS/JavaScript puros (módulos ES, sem *bundler*), com uma pequena camada nativa em Java para acesso à mídia, capas de álbum e serviço de reprodução.

> **Privacidade em primeiro lugar:** o VisionMusic não possui contas, anúncios, analytics, rastreadores, Firebase ou Google Play Services. A única requisição de rede do aplicativo é a busca de letras no [LRCLIB](https://lrclib.net) (HTTPS), feita apenas quando a pessoa usuária toca em “Buscar na internet”.

## Capturas de tela

| Biblioteca | Playlists | Palco da letra | Palavra a palavra | Temas e ajustes |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/biblioteca.png" alt="Biblioteca de músicas" width="150"> | <img src="docs/screenshots/playlist.png" alt="Tela de playlist" width="150"> | <img src="docs/screenshots/palco-orbita.png" alt="Palco da letra com linhas sincronizadas" width="150"> | <img src="docs/screenshots/palco-palavra.png" alt="Modo Palavra a palavra" width="150"> | <img src="docs/screenshots/gaveta.png" alt="Gaveta de navegação e temas" width="150"> |

## Recursos

### Biblioteca e reprodução
- **Biblioteca local** lida do MediaStore: título, artista, álbum, duração e pasta, com busca instantânea por título ou artista.
- **Capas de álbum** obtidas do acervo de mídia do sistema.
- **Playlists** pessoais: criar, renomear, excluir e tocar tudo; fila de reprodução (“Próximas”).
- **Modos de reprodução:** aleatório, repetir tudo, repetir uma faixa ou não repetir.
- **Tela Tocando agora:** capa, título, artista, barra de progresso, tempo decorrido/restante, volume e controles anterior / play-pause / próxima.
- **Miniplayer** persistente com atalhos para letra e fila.

### Letras e Palco
- **Letras sincronizadas** com destaque da linha ativa e rolagem automática.
- Busca de letras sob demanda no **LRCLIB**, com **cache local** do resultado.
- **Palco da letra**, uma tela imersiva com quatro modos de visualização:
  - **Roda** — versos em círculo;
  - **Órbita** — lista vertical em profundidade;
  - **Palavra a palavra** — destaque palavra por palavra, com dimensionamento adaptado a telas estreitas;
  - **Letra 3D (Relevo)** — versos em profundidade.
- **Repetir verso** e ajuste de tamanho do texto (+/−) diretamente no Palco.

### Aparência
- Cinco temas: **Floresta, Oceano, Pôr do sol, Uva e Grafite**.
- Modos **escuro, claro e automático** (segue o sistema).
- Densidade de linhas **compacta/ampla**, transparência do efeito de vidro e cor de destaque personalizável.
- Layout responsivo pensado para celulares, incluindo telas estreitas.

### Estatísticas
- **Tempo de audição**, contagem de execuções e **ranking** de faixas, artistas e playlists.
- Filtro por período (ex.: mês atual).
- Todos os dados de estatística permanecem **apenas no aparelho**.

### Segundo plano e desempenho
- **Reprodução em segundo plano** por meio de um serviço de primeiro plano do tipo `mediaPlayback`, com **MediaSession**, notificação de mídia no estilo do sistema (anterior / play-pause / próxima) e **WakeLock**.
- Controles também disponíveis na **tela de bloqueio** e na central de mídia do Android.
- **Modo leve** ativado automaticamente em aparelhos com recursos limitados, além de um interruptor manual “Efeitos leves”.
- Listas longas com `content-visibility`, efeitos de desfoque/saturação reduzidos no mobile e loop de animação do Palco pausado quando a tela não está visível.

## Download

| Canal | Conteúdo | Link |
|---|---|---|
| **GitHub Releases** | APK assinado (release) e AAB | [Baixar na última release](https://github.com/arrbmt1/visionmusic-player/releases/latest) |
| **Obtainium** | Atualizações automáticas do APK direto do GitHub | [Guia de instalação](INSTALACAO.md) — adicione `https://github.com/arrbmt1/visionmusic-player` |
| **GitLab (espelho)** | Código e release 1.2 | [gitlab.com/arrbmt1/visionmusic](https://gitlab.com/arrbmt1/visionmusic/-/releases) |

> O APK tem cerca de **3 MB**, é assinado com a chave de release do projeto e funciona no Android **5.1 (API 22) ou superior**. O arquivo `.aab` é destinado ao envio à Play Store.

### IzzyOnDroid e F-Droid

O pedido de inclusão no **IzzyOnDroid** ([issue #1303](https://codeberg.org/IzzyOnDroid/repodata/issues/1303)) foi **recusado e fechado** em janeiro de 2027. A equipe aplicou a [política de IA do IzzyOnDroid](https://izzyondroid.org/docs/general/AppInclusionPolicy/) e classificou o projeto como `llm/substantial` — uso substancial de ferramentas de IA generativa no código do aplicativo. O registro completo da decisão está em [docs/IZZY-ON-DROID-ISSUE.md](docs/IZZY-ON-DROID-ISSUE.md).

Por isso, no momento o VisionMusic **não está disponível em repositórios F-Droid**; a forma recomendada de instalação é o APK do GitHub (com atualizações automáticas pelo [Obtainium](https://obtainium.imranr.dev/)). A [política de inclusão da F-Droid oficial](https://f-droid.org/en/docs/Inclusion_Policy/) não menciona IA explicitamente até esta data, mas uma eventual submissão futura será reavaliada à luz das regras vigentes e da autoria efetiva do código. A análise técnica de build permanece registrada em [F-DROID-VIABILIDADE.md](F-DROID-VIABILIDADE.md).

### Instalação no celular
1. Baixe o **APK** pela release do GitHub.
2. Abra o arquivo baixado e permita a instalação de apps de fontes desconhecidas quando solicitado.
3. No primeiro uso, crie um acesso local (nome e senha) — essas informações ficam apenas no aparelho.
4. Toque em **Importar pasta…** e conceda a permissão de **música/áudio**; a biblioteca é montada a partir do MediaStore.
5. Para buscar uma letra, abra **Letra** ou o **Palco** e use **Buscar na internet** (opcional).

> 🔄 **Quer receber atualizações automáticas?** Use o [Obtainium](https://obtainium.imranr.dev/) para acompanhar as releases do GitHub — veja o [guia completo de instalação e atualização](INSTALACAO.md).

## Permissões do Android

| Permissão | Finalidade |
|---|---|
| `READ_MEDIA_AUDIO` (Android 13+) / `READ_EXTERNAL_STORAGE` (até Android 12, `maxSdkVersion=32`) | Ler as faixas de áudio e metadados do dispositivo. |
| `POST_NOTIFICATIONS` (Android 13+) | Exibir a notificação de mídia com controles de reprodução. |
| `FOREGROUND_SERVICE` e `FOREGROUND_SERVICE_MEDIA_PLAYBACK` | Manter a reprodução viva em segundo plano. |
| `WAKE_LOCK` | Evitar que o processador suspenda a reprodução com a tela apagada. |
| `INTERNET` | Usada **apenas** para a busca opcional de letras no LRCLIB. |

O serviço de reprodução e o provedor de arquivos **não são exportados**; apenas a Activity principal possui *intent-filter* de lançamento.

## Privacidade e segurança

- **Sem telemetria, sem rastreadores e sem SDKs de publicidade.**
- O histórico, playlists, estatísticas e a senha local ficam no armazenamento local do WebView.
- A senha do aplicativo é uma **barreira de conveniência** no próprio aparelho, não um mecanismo de criptografia de dados — não reutilize uma senha importante.
- O **WebView Debugging é desativado** nos builds de release e uma **Política de Segurança de Conteúdo (CSP)** restringe a execução de scripts e as origens de rede.
- Não há tráfego HTTP claro: o app usa `https://` e o esquema `https` do Capacitor.

Detalhes técnicos e auditoria: [SEGURANCA.md](SEGURANCA.md).

## Tecnologia e arquitetura

- **[Capacitor 6](https://capacitorjs.com)** empacotando o diretório `app/` (webDir) em um WebView Android.
- Interface em **HTML + CSS + JavaScript (ES Modules)** sem etapa de build para a web.
- **HTMLAudio** continua sendo o motor de reprodução dentro do WebView; a camada nativa mantém o processo vivo e integra a mídia ao sistema.
- Plugins nativos próprios (Java, dentro do próprio app):
  - `MusicFolderPlugin` — varredura do MediaStore, metadados e URI de capa de álbum;
  - `PlaybackPlugin` — ponte JavaScript ↔ serviço de mídia (`iniciar`, `atualizar`, `parar`, eventos de ação);
  - `PlaybackService` — *foreground service*, MediaSession, notificação e WakeLock.

## Compilar a partir do código-fonte

**Pré-requisitos:** [Node.js 18+](https://nodejs.org), **JDK 17**, **Android SDK** com Platform 34 e Build-Tools 34.0.0.

```bash
# 1. Dependências do Capacitor
npm ci

# 2. Copia a interface app/ para o projeto Android
npx cap sync android

# 3a. APK de debug
(cd android && ./gradlew :app:assembleDebug)
#    saída: android/app/build/outputs/apk/debug/app-debug.apk

# 3b. APK/AAB de release (requer keystore; veja abaixo)
(cd android && ./gradlew :app:assembleRelease :app:bundleRelease)
```

Há também o helper `./gerar-apk.sh`, que executa o `cap sync` + `assembleDebug` e copia o APK para `~/Downloads`.

### Assinatura de release

O arquivo `android/keystore.properties` é **ignorado pelo Git** e deve conter:

```properties
storeFile=/caminho/absoluto/para/sua-chave.jks
storePassword=senha_da_keystore
keyAlias=alias_da_chave
keyPassword=senha_da_chave
```

Sem esse arquivo, o build de release não é assinado — gere sua própria keystore (`keytool -genkey ...`) para distribuir. **Nunca envie a keystore ou suas senhas para o repositório.**

## Estrutura do projeto

```
VisionMusic-Celular/
├── app/                        # Interface web (webDir do Capacitor)
│   ├── index.html
│   ├── styles.css theme.css mobile.css mobile-v2.css
│   ├── agora.css palco.css modos.css playlists.css
│   └── scripts/                # ES Modules: player, playlists, letras, Palco, stats, ponte nativa
├── android/                    # Projeto Android (Capacitor + Java)
│   └── app/src/main/java/com/visionmusic/player/
│       ├── MainActivity.java
│       ├── MusicFolderPlugin.java   # MediaStore + capas
│       ├── PlaybackPlugin.java      # Ponte JS <-> serviço
│       └── PlaybackService.java     # FGS + MediaSession + notificação
├── assets/icon.png             # Ícone-fonte (512×512)
├── docs/screenshots/           # Capturas usadas neste README
├── capacitor.config.json
├── gerar-apk.sh
├── LEIA-ME-ANDROID.md          # Guia do usuário (PT-BR)
├── SEGURANCA.md                # Notas de segurança e privacidade
├── F-DROID-VIABILIDADE.md      # Análise técnica para F-Droid/IzzyOnDroid
└── RELATORIO-MOBILE.md         # Relatório das adaptações mobile
```

## Documentação adicional

- [Guia de instalação e atualização (APK e Obtainium)](INSTALACAO.md)
- [Guia do usuário para Android](LEIA-ME-ANDROID.md)
- [Segurança e privacidade](SEGURANCA.md)
- [Viabilidade F-Droid / IzzyOnDroid](F-DROID-VIABILIDADE.md)
- [Registro do pedido IzzyOnDroid #1303 — recusado pela política de IA](docs/IZZY-ON-DROID-ISSUE.md)

## Contribuindo

Contribuições são bem-vindas! Abra uma [issue](https://github.com/arrbmt1/visionmusic-player/issues) para relatar bugs, sugerir recursos ou tirar dúvidas; pull requests são bem-vindos. Para mudanças maiores, abra uma issue antes para alinhar a abordagem.

- A interface web usa **JavaScript vanilla em módulos ES** — não há *bundler* nem framework web.
- Mudanças no Android ficam em `android/` (Java) e na configuração do Capacitor.
- Commits e issues podem ser em **português ou inglês**.

## Licença

Distribuído sob a [Licença Apache 2.0](LICENSE).

“VisionMusic” é o nome do projeto; a licença de código **não concede direitos de marca**. Antes de uma publicação oficial em lojas, recomenda-se uma verificação de colisão de nome/marca (há outros projetos com nomes similares — veja a [análise F-Droid](F-DROID-VIABILIDADE.md)).
