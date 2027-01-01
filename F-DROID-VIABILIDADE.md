# Viabilidade de publicar o **VisionMusic** na F-Droid

Relatório técnico e de processo — pesquisado em **31/12/2026** a partir da documentação oficial da F-Droid, do código-fonte do `fdroidserver`/`fdroiddata` (branch `master`) e da wiki do IzzyOnDroid. Não alterou nenhum arquivo do projeto; apenas leu o código e a documentação pública.

> **Atualização em 01/01/2027 — IzzyOnDroid recusado por política de IA.**
> O pedido de inclusão no IzzyOnDroid ([#1303](https://codeberg.org/IzzyOnDroid/repodata/issues/1303)) foi fechado como `status/declined` + `llm/substantial`: a equipe considerou que o uso de IA generativa no código excede os limites da [App Inclusion AI Policy](https://izzyondroid.org/docs/general/AppInclusionPolicy/) deles (código deve ser isento de IA; documentação pode usar). Isso **não invalida a análise técnica de build** abaixo, mas bloqueia o caminho IzzyOnDroid no estado atual. A F-Droid oficial não menciona IA explicitamente na Inclusion Policy consultada em 01/01/2027; ainda assim, qualquer submissão futura deve considerar a questão de autoria/transparência. O registro da decisão está em [`docs/IZZY-ON-DROID-ISSUE.md`](docs/IZZY-ON-DROID-ISSUE.md).

---

## 1. Resumo executivo

**Veredito geral: VIABILIDADE MÉDIA** — sendo **ALTA a viabilidade técnica do build** (o app é essencialmente compatível e existem receitas reais de apps Capacitor/Ionic na F-Droid), mas com pendências **administrativas, legais e de processo** que precisam ser resolvidas antes da submissão. Para um desenvolvedor iniciante, o maior trabalho não é "convencer a política": é (a) publicar o código com licença, (b) limpar segredos/binários da pasta, (c) resolver ícone e nome, e (d) validar a receita de build no ambiente da F-Droid (especialmente a versão do JDK).

O VisionMusic **não usa SDKs proprietários, ads, analytics, Firebase ou GMS**, carrega apenas assets HTML/JS empacotados (não baixa código remoto), tem duas plugins nativas próprias e um serviço de reprodução de mídia — ou seja, **não é um mero "atalho de site"**: ele integra MediaStore, foreground service, MediaSession e notificação. Isso atende à cláusula de qualidade da F-Droid para apps híbridos. As dependências são AndroidX (Apache-2.0), Capacitor 6 (MIT, via npm) e Gradle/AGP do Google Maven — todas aceitas.

**Impedimentos atuais (nenhum é fatal; todos corrigíveis):**

1. **Não existe repositório público** — a pasta ainda nem é um repositório Git. A F-Droid constrói a partir de código público.
2. **Não existe arquivo `LICENSE`** — sem licença FOSS reconhecida, o app não pode entrar.
3. **O ícone (nota verde brilhante) tem origem/licença não documentada** — a política exige que todos os assets tenham licença válida; o mais seguro é substituí-lo.
4. **O nome "VisionMusic" colide com outros apps/projetos existentes**, incluindo um app Android "Vision Music" (Flutter/Firebase, com site de privacidade e vídeo de testadores). Há risco de confusão e de marca; o ID `com.visionmusic.player` **não** existe no `fdroiddata`, então não há colisão de ID na F-Droid, mas o nome precisa de verificação.
5. **A pasta contém segredos e lixo de build que não podem ir para o GitHub**: `android/keystore.properties` (com senhas), `release/visionmusic-release.jks` (chave de assinatura), APK debug na raiz (4 MB), `node_modules/` (37 MB), `android/app/build/` (68 MB). Não há `.gitignore` na raiz, e o `.gitignore` do Android deixa `keystore.properties` de fora e tem `*.jks` comentado.
6. **Detalhe de toolchain**: o projeto usa Gradle 8.2.1 + AGP 8.2.1 (que exigem JDK 17). O ambiente atual do `fdroidserver` (imagem Debian **trixie**) vem com **JDK 21** e o pacote `openjdk-17-jdk-headless` **não existe no trixie** (existe no bookworm). A receita precisa fixar JDK 17 ou o projeto precisa ter Gradle/AGP atualizados para rodar no JDK 21. Isso é ajustável, mas vai exigir um teste real de build.
7. **Regra dos 6 meses**: a política da F-Droid espera que o app tenha ~6 meses de desenvolvimento público, ou usuários comprovados, ou autor com outro app na F-Droid. Como o repo ainda não é público, esse relógio ainda não começou. Não é impedimento automático (revisores têm discricionariedade), mas é o maior fator de espera/negociação.

**Caminho recomendado:**

- **Curto prazo (dias):** publicar no GitHub com licença, `.gitignore` correto, sem segredos, ícone substituído (ou licenciado), nome verificado, tag `v1.0` e metadados Fastlane.
- **Paralelamente, considerar o IzzyOnDroid como primeira vitrine**: ele aceita o **APK assinado pelo próprio desenvolvedor** anexado a uma release no GitHub, tem critérios mais simples, limite de ~30 MB (o APK debug do VisionMusic tem 4,0 MB) e, uma vez incluído, detecta novas releases em ~24 h. É um repositório F-Droid-compatível legítimo, e permite que usuários do APK atual continuem recebendo updates com a mesma chave.
- **Médio prazo (semanas):** preparar e validar a receita `metadata/com.visionmusic.player.yml` (modelo neste relatório, baseado em apps Capacitor reais como **CountForMe**, **Voyager**, **Trailence** e **C64 Commander**), abrir o MR no `fdroiddata` e acompanhar a revisão.

**Estimativa de esforço:** parte técnica de "deixar pronto" ~**1,5 a 3 dias de trabalho** (incluindo a curva de aprendizado do `fdroid build`); tempo de calendário para revisão da F-Droid: **semanas** (ida e volta de revisores + fila de build). IzzyOnDroid: ~**1 a 3 horas** + espera de dias.

---

## 2. Fontes oficiais consultadas

- Política de Inclusão da F-Droid: <https://f-droid.org/docs/Inclusion_Policy/>
- Guia rápido de submissão: <https://f-droid.org/docs/Submitting_to_F-Droid_Quick_Start_Guide/>
- Referência de metadados (YAML): <https://f-droid.org/docs/Build_Metadata_Reference/>
- Construindo aplicações (repo próprio): <https://f-droid.org/docs/Building_Applications/>
- Builds reproduzíveis: <https://f-droid.org/docs/Reproducible_Builds/>
- FAQ de desenvolvedores (nota sobre Cordova/HTML apps): <https://f-droid.org/docs/FAQ_-_App_Developers/>
- Repositório de metadados `fdroiddata`: <https://gitlab.com/fdroid/fdroiddata>
- Categorias oficiais: <https://gitlab.com/fdroid/fdroiddata/-/blob/master/config/categories.yml>
- Ferramenta de build `fdroidserver` (código do `build.py`/`scanner.py`): <https://gitlab.com/fdroid/fdroidserver>
- Launcher Gradle da F-Droid: <https://gitlab.com/fdroid/gradlew-fdroid>
- IzzyOnDroid — Política de Inclusão: <https://gitlab.com/IzzyOnDroid/repo/-/wikis/Inclusion-Policy>
- IzzyOnDroid — FAQ (diferenças para a F-Droid): <https://gitlab.com/IzzyOnDroid/repo/-/wikis/FAQ>
- IzzyOnDroid — documentação inicial: <https://gitlab.com/IzzyOnDroid/repo/-/wikis/home>
- IzzyOnDroid — informações do repositório: <https://apt.izzysoft.de/fdroid/index/info>

---

## 3. O que é o VisionMusic (fatos relevantes para a análise)

- App de música local para Android, **Capacitor 6.2.4** (core/android/cli, todos **MIT**), interface web estática em `app/` (HTML/CSS/JS ES Modules, **sem bundler nem build de frontend**; `webDir: "app"` no `capacitor.config.json`).
- Código nativo próprio em Java: `MainActivity`, `MusicFolderPlugin` (MediaStore/capas), `PlaybackPlugin` e `PlaybackService` (foreground service + MediaSession + notificação).
- Gradle: AGP **8.2.1**, wrapper Gradle **8.2.1**, `compileSdk 34`, `minSdk 22`, `targetSdk 34`; versões AndroidX declaradas no `android/variables.gradle`: appcompat 1.6.1, coordinatorlayout 1.2.0, core-splashscreen 1.0.1, fragment 1.6.2, webkit 1.9.0.
- `applicationId`/namespace `com.visionmusic.player`, `versionCode 1`, `versionName "1.0"`.
- Permissões no `AndroidManifest.xml`: `INTERNET`, `READ_MEDIA_AUDIO`, `READ_EXTERNAL_STORAGE` (`maxSdkVersion=32`), `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, `POST_NOTIFICATIONS`, `WAKE_LOCK`.
- Único endpoint de rede do frontend (verificado no código): `https://lrclib.net/api/search`, chamado **somente quando o usuário pede** para buscar letra (`app/scripts/agora.js`, `app/scripts/palco.js`). O servidor LRCLIB é open source (MIT): <https://github.com/tranxuanthang/lrclib>.
- O app **não carrega URL remota como interface**: não há `server.url` no Capacitor; o conteúdo vem dos assets locais via esquema `https://localhost`; `cleartext: false`, `allowMixedContent: false`.
- O projeto Android gerado pelo Capacitor está em `android/` (workflow padrão do Capacitor de versionar o projeto nativo), mas o `.gitignore` do Android exclui: `app/src/main/assets/public` (cópia do frontend), `app/src/main/assets/capacitor.config.json`, `app/src/main/assets/capacitor.plugins.json`, `app/src/main/res/xml/config.xml` e o módulo `capacitor-cordova-android-plugins/`. Todos são **regenerados por `npx cap sync android`**.
- O `android/settings.gradle` inclui `:capacitor-android` com `projectDir = ../node_modules/@capacitor/android/capacitor` — ou seja, **o Gradle depende do `node_modules` instalado**.
- Há um `classpath 'com.google.gms:google-services:4.4.0'` no `android/build.gradle` e um bloco `try/catch` para `google-services.json` no `android/app/build.gradle`, mas **não existe `google-services.json`** e o app não usa Firebase. É resíduo de template.
- Assinatura local: `android/keystore.properties` (com `storePassword`/`keyPassword`) e `release/visionmusic-release.jks` (+ `release/LEIA-CHAVE.txt`). O `.gitignore` do Android **não** ignora `keystore.properties` e tem as linhas `*.jks`/`*.keystore` **comentadas**. Não há `.gitignore` na raiz.
- Ícone: `assets/icon.png` 512×512 (nota musical branca sobre quadrado verde brilhante com cantos arredondados), sem arquivo de licença ou crédito de origem.

---

## 4. Critérios de inclusão da F-Droid × situação do app

A Política de Inclusão (<https://f-droid.org/docs/Inclusion_Policy/>) exige, em resumo:

1. **Software Livre/Open Source**, com licença reconhecida (DFSG/FSF/OSI/SPDX).
2. **Código-fonte público e completo**, construído pela infraestrutura da F-Droid.
3. **Sem binários proprietários**; dependências binárias só de fontes confiáveis (a política cita explicitamente **Maven Central, Google Maven, OSS Sonatype, JitPack** etc.), e elas também devem ser livres.
4. **Assets (arte, fontes) com licença válida** ou domínio público; arte não comercial é tolerada se permitir redistribuição.
5. **Sem SDKs de rastreamento/propaganda/analytics** (Google Play Services, Firebase, Crashlytics e afins são proibidos; se o app funcionar sem, deve haver um flavor/variante sem eles).
6. **Transparência de build**: a F-Droid compila do código publicado; ferramentas proprietárias de build são proibidas; Node.js atual e dependências npm são aceitáveis (a política cita Node.js entre as fontes de binários pré-compilados aceitáveis).
7. **Não baixar binários/executáveis adicionais** (add-ons, auto-update) sem consentimento explícito e opt-in.
8. **Qualidade/mérito**: apps que apenas embrulham um site devem entregar recursos nativos; apps de demo não entram; deve haver valor único; e o app deve ter ~6 meses de desenvolvimento público, **ou** usuários comprovados, **ou** autor com outro app na F-Droid, **ou** app de evento.
9. **IDs únicos**: ID de aplicação duplicado com outro domínio é rejeição automática; violação de marca/direito autoral também é.

### Tabela de conformidade

| Requisito | Situação do VisionMusic | Ação |
|---|---|---|
| Código público | ❌ Pasta local, sem Git remoto (a pasta nem é repo Git) | Criar repo público (GitHub/GitLab/Codeberg) e enviar o código-fonte real |
| Licença FOSS | ❌ Sem `LICENSE` | Adicionar licença (sugestão: **GPL-3.0-or-later** ou Apache-2.0; ver seção 7.2) |
| Dependências livres | ✅ AndroidX (Apache-2.0), Capacitor (MIT), AGP/Gradle (Apache-2.0); sem GMS/Firebase de fato | Remover resíduo do plugin `google-services` para reduzir atrito |
| Binários no repo | ⚠️ `gradle-wrapper.jar` (o scanner da F-Droid remove/substitui automaticamente — ver seção 5.3); APK debug na raiz e `build/` não devem ser commitados | `.gitignore` + não enviar APKs/build |
| Assets/ícone licenciados | ❌ Ícone sem origem/licença documentada | Substituir por ícone próprio ou de conjunto licenciado (Material Icons, Apache-2.0), ou documentar licença do original |
| Trackers/ads | ✅ Nenhum (verificado no manifest, Gradle e JS) | Manter assim |
| Download de código remoto | ✅ Não há; só assets locais e JSON de letras | Nenhuma |
| Recursos nativos (não é só "web wrapper") | ✅ MediaStore, foreground service, MediaSession, notificação, FileProvider | Destacar na descrição |
| Mérito/unicidade | ⚠️ Existem muitos players locais na F-Droid; o diferencial (interface web customizável? letras? modo "palco"/karaokê?) precisa ficar claro | Escrever descrição focada no que é único |
| Maturidade pública (6 meses) | ❌ Repo ainda não existe | Publicar e manter; ou pedir inclusão mesmo assim com argumento de app completo/funcional; ou passar antes pelo Izzy |
| ID único na F-Droid | ✅ `com.visionmusic.player` não existe no `fdroiddata` (verificado no clone do master) | Nenhuma |
| Nome/marca | ⚠️ Existem outros "Vision Music"/"VisionMusic" (ver seção 7.4) | Verificar e considerar renomear |
| Versionamento | ⚠️ `versionCode 1`/`versionName 1.0` OK para estreia, mas precisa de tag e disciplina de bump | Tag `v1.0`; bump a cada release |
| Metadados Fastlane | ❌ Não há | Criar descrições, ícone, screenshots e changelog no próprio repo |

---

## 5. Apps Capacitor/Cordova na F-Droid: como o build funciona (com exemplos reais)

### 5.1 A F-Droid aceita apps híbridos?

Sim. O FAQ de desenvolvedores (<https://f-droid.org/docs/FAQ_-_App_Developers/>) tem uma nota antiga sobre Cordova/PhoneGap/HTML apps: historicamente a F-Droid não construía um projeto Cordova "cru", mas aceitava o **código de plataforma exportado** (o projeto Android gerado) presente e atualizado no repositório, construído via Gradle. O fluxo do Capacitor é exatamente esse: o projeto `android/` gerado é versionado junto com o código web. Além disso, receitas modernas **rodam `npm`/`npx` durante o build** para instalar dependências e regenerar o que for necessário.

A política de inclusão também deixa claro que o que é proibido é **baixar código/binários executáveis remotos no app em execução**, não o uso de HTML/JS local. Apps Capacitor/Ionic já estão publicados na F-Droid — esta pesquisa encontrou e leu as receitas de:

- **CountFor Me** (`com.al.countforme`, GPL-3.0-or-later) — o exemplo mais próximo do VisionMusic: Capacitor, `npm ci` + `npx cap sync android` no `init`, `subdir: android/app`, `gradle: yes`, `scandelete: node_modules`.
  <https://gitlab.com/fdroid/fdroiddata/-/blob/master/metadata/com.al.countforme.yml>
- **Voyager** (`app.vger.voyager`, AGPL-3.0-only) — app Ionic/React+Capacitor grande; instala Node via tarball com checksum, roda build do frontend e `cap sync`, e remove `google-services` do Gradle com `sed`.
  <https://gitlab.com/fdroid/fdroiddata/-/blob/master/metadata/app.vger.voyager.yml>
- **Trailence** (`trailence.org`, Apache-2.0) — Ionic+Capacitor com `ionic capacitor sync android`.
  <https://gitlab.com/fdroid/fdroiddata/-/blob/master/metadata/trailence.org.yml>
- **C64 Commander** (`uk.gleissner.c64commander`, GPL-3.0-or-later) — Capacitor com receita complexa (npm, patches, assets).
  <https://gitlab.com/fdroid/fdroiddata/-/blob/master/metadata/uk.gleissner.c64commander.yml>

### 5.2 O problema específico do `node_modules` referenciado pelo Gradle

No VisionMusic, o `android/capacitor.settings.gradle` aponta o módulo `:capacitor-android` para `../node_modules/@capacitor/android/capacitor`. Logo, **o Gradle sozinho não configura o projeto sem o `npm install` prévio**. Como o `package-lock.json` existe (lockfileVersion 3), o comando reproduzível é `npm ci`.

Além disso, o `.gitignore` do Android exclui `app/src/main/assets/public` e o módulo `capacitor-cordova-android-plugins/`. Em um clone limpo do GitHub, esses caminhos **não existem** até rodar `npx cap sync android` (que copia o frontend de `app/` para os assets do Android e regenera o módulo de plugins). Portanto, a receita da F-Droid precisa, antes do Gradle:

```bash
cd ../..            # a partir de android/app, sobe para a raiz do repo
npm ci
npx cap sync android
```

Isso é exatamente o que a receita do CountForMe faz no bloco `init`.

### 5.3 Como o `fdroidserver` trata Gradle, wrapper e `node_modules`

Detalhes verificados no código do `fdroidserver` (branch master):

- O build roda a partir de `subdir`; todos os comandos (`init`, `prebuild`, `build`, Gradle) têm esse diretório como base. Com `subdir: android/app`, um `cd ../..` chega à raiz do repositório — padrão das receitas Capacitor.
- A tarefa Gradle executada é `assemble<Flavor>Release` (no caso, `assembleRelease`), e o APK é procurado em `android/app/build/outputs/apk/release/` (aceita `*-release-unsigned.apk`, `*-unsigned.apk` ou `*.apk`). Não é necessário `output:` para o layout padrão.
- O `fdroidserver` **remove `gradlew`, `gradlew.bat` e `gradle-wrapper.jar`** da árvore antes do scan/build (`scanner.py`), e usa o **`gradlew-fdroid`** (<https://gitlab.com/fdroid/gradlew-fdroid>), um reimplementação do wrapper que baixa e verifica (via transparência/checksum) o Gradle oficial indicado pelo `gradle-wrapper.properties` do projeto. Ou seja: o wrapper jar versionado no repo **não é impedimento**; a versão do Gradle 8.2.1 do projeto será respeitada.
- `scandelete: - node_modules` **não apaga o `node_modules` inteiro**: o scanner remove apenas arquivos problemáticos (binários não permitidos) encontrados dentro daquele prefixo; o grosso do `node_modules` permanece para o Gradle. Isso foi confirmado no `scanner.py` (`removeproblem` aplica `os.remove` ao arquivo específico). É o padrão usado por Voyager e CountForMe.
- O scanner também remove automaticamente APKs encontrados na árvore (por isso o APK debug na raiz não deve ser enviado).
- Dependências do Google Maven/Maven Central são permitidas para binários FLOSS (política de inclusão). AndroidX é Apache-2.0; o Capacitor vem como **código-fonte npm** (módulo Gradle incluso via `node_modules`), não como AAR fechado.

### 5.4 O ponto de atenção do JDK (o maior risco técnico do build)

- O projeto usa **Gradle 8.2.1 + AGP 8.2.1**, que exigem **JDK 17** (o próprio `gerar-apk.sh` do usuário aponta para um JDK17 em `~/.local/opt/android/jdk17`).
- O ambiente atual do `fdroidserver` (arquivos `buildserver/Dockerfile` e `buildserver/Vagrantfile` no master) é **Debian trixie** com `default-jdk-headless` (JDK 21). O Gradle 8.2.1 **não roda em JDK 21** (suporte a Java 21 só chegou no Gradle 8.5).
- Verificado em `packages.debian.org`: o pacote `openjdk-17-jdk-headless` **não existe no trixie** ("Package not available in this suite"); existe no **bookworm**. (Muitas receitas no `fdroiddata` ainda instalam `openjdk-17` via apt — podem ser blocos de versões anteriores ou ambientes de produção com base diferente; por isso a receita final deve ser validada no container oficial.)

**Duas formas de resolver:**

- **(A) Recomendada e mais limpa:** atualizar a toolchain no próprio projeto — `gradle-wrapper.properties` para Gradle ≥ 8.7 (sugestão: 8.9/8.10) e o AGP no `android/build.gradle` para versão compatível com JDK 21 (AGP ≥ 8.5, idealmente 8.7+), testando `./gradlew assembleRelease` com JDK 17 e, se possível, JDK 21. Isso também ajuda na Play Store no futuro. O Capacitor 6 em geral continua compilando, pois o módulo Android do Capacitor usa o AGP do projeto; mas **é preciso testar**.
- **(B) Manter Gradle/AGP atuais:** fazer a receita instalar um JDK 17 no `sudo`, por exemplo adicionando a suíte bookworm para o pacote `openjdk-17-jdk-headless` (padrão de "misturar" suítes usado por outras receitas, como Trailence/C64 Commander que adicionam trixie/forky), ou um tarball Temurin (JDK GPLv2+CE) com checksum. O revisor da F-Droid costuma ajudar a ajustar esse ponto no MR.

De qualquer forma, **não envie o MR sem antes rodar o build no container oficial** (seção 7.6).

### 5.5 Resíduo do Google Services

O `classpath 'com.google.gms:google-services:4.4.0'` no `android/build.gradle` é apenas o plugin de build (não o Play Services no app), e o `google-services.json` não existe. Mesmo assim, recomenda-se **remover essa linha e o bloco `try/catch` do `android/app/build.gradle`** antes de publicar — é dependência de build desnecessária e fonte de pergunta na revisão. O Voyager faz remoção equivalente via `prebuild: sed -i -e '/google-services/d' ../build.gradle`; no VisionMusic é mais simples remover direto no código.

---

## 6. Políticas que podem afetar este app

### 6.1 Permissões de mídia, notificação e foreground service

Todas são compatíveis e esperadas para um player de música:

- `READ_MEDIA_AUDIO` (Android 13+) e `READ_EXTERNAL_STORAGE` com `maxSdkVersion=32` (Android ≤12): leitura da biblioteca local via MediaStore. É o uso central do app.
- `FOREGROUND_SERVICE` + `FOREGROUND_SERVICE_MEDIA_PLAYBACK`: tipo `mediaPlayback` declarado no serviço; é o modelo exigido pelo Android para reprodução em segundo plano.
- `POST_NOTIFICATIONS`: necessária para a notificação de mídia no Android 13+; permissão runtime, concedida pelo usuário.
- `WAKE_LOCK`: para manter reprodução/processamento; uso normal em players.

A F-Droid **não proíbe** essas permissões; elas são exibidas ao usuário e a revisão verifica se há justificativa funcional — há.

### 6.2 INTERNET apenas para letras

A permissão `INTERNET` existe, mas o único tráfego identificado é a consulta ao LRCLIB, **iniciada pelo usuário** (o código deixa explícito: "Só roda quando a pessoa pede"). Não há analytics, crash report, ads ou telemetria. O LRCLIB é serviço público sem chave de API e o servidor é MIT.

- A F-Droid tem o anti-feature **NonFreeNet** para apps que dependem de serviços de rede não-livres, e **TetheredNet** para apps que dependem de um serviço específico. Aqui a função de letras é opcional, o serviço é livre/auto-hospedável e o app funciona 100% offline para o propósito principal. **Tende a não receber anti-feature**, mas o revisor pode comentar; se receber `NonFreeNet`, isso **não impede** a inclusão (anti-features são avisos, não vetos).
- O app não faz streaming de música; não há dependência de catálogo remoto.

### 6.3 Código JavaScript local e WebView

- O app executa JS empacotado no APK (assets do Capacitor). Isso é permitido: o que a política proíbe é **baixar e executar código/binários remotos** sem consentimento. Não há `server.url` remoto, e o único `fetch` é para dados (JSON de letras).
- Apps híbridos (Cordova/Capacitor) são aceitos, como mostram as receitas citadas. A cláusula "deve fornecer recursos nativos quando embrulha um site" é atendida pelas plugins Java e pelo serviço de mídia.
- Recomendação de higiene: `webContentsDebuggingEnabled: true` no `capacitor.config.json` deve ser `false` (ou removido) em release. Isso não define `android:debuggable` (o APK release continua sem a flag de debug do manifest), mas deixa o WebView inspecionável em produção — revisores e scans podem apontar.

### 6.4 Nome, ícone e marca

- **ID do pacote:** `com.visionmusic.player` não consta no `fdroiddata` (verificação local no master). A rejeição automática por ID duplicado se aplica a IDs já existentes na F-Droid; não é o caso.
- **Nome:** uma busca na web encontrou projetos de terceiros com o mesmo nome:
  - `Birra3324/visionmusicapp` — descrito nos resultados como app Android "Vision Music" em Flutter/Firebase, com site de privacidade (`https://visionmusic.et/privacy.html`, `.../delete-account.html`) e vídeo "Vision Music App - Android testers wanted!". No momento desta pesquisa, a API do GitHub não retornou detalhes do repositório (possível rate limit; o link de busca e as páginas do site existem). **Verifique manualmente** o ID do pacote e a situação na Play Store.
  - `chriz239/VisionMusic` ("Music Server / App") e `tantk/visionmusic` no GitHub.
  - A política da F-Droid exige que apps não infrinjam marcas e o IzzyOnDroid pede `packageName` único e **displayName próprio**. Como o VisionMusic do usuário é um player local (não o app Firebase etíope), não há cópia de código, mas o nome idêntico em categoria idêntica gera risco de confusão e possível objeção de marca. **Recomendação forte: considerar um nome mais distintivo** antes de publicar (e, se renomear, ajustar `appName`, `strings.xml`, ícone e descrição). Se optar por manter "VisionMusic", documente que é projeto independente, sem afiliação, e verifique marcas registradas (INPI no Brasil, USPTO/EUIPO no exterior).
- **Ícone:** a nota musical em si é um símbolo genérico, mas o render glossy (gradiente verde, quadrado interno com contorno claro, sombra) é um asset específico de origem desconhecida — possivelmente herdado de um projeto anterior, gerado por ferramenta ou retirado de um pacote de ícones. A política exige licença válida para assets não-código; a revisão inspeciona recursos não-fonte. O caminho mais seguro é **substituir** por um ícone 100% próprio (e registrar que foi criado para o projeto, licença CC0/Apache-2.0) ou usar um conjunto reconhecidamente livre, como **Material Symbols/Icons (Apache-2.0)**, mantendo o aviso de licença. O mesmo vale para os vetores em `res/drawable*` e qualquer outro asset gráfico.

---

## 7. O que é necessário na prática (passo a passo)

### 7.1 Repositório público e higiene da pasta

1. Criar um repositório público (GitHub é o mais simples para releases e Izzy; GitLab/Codeberg também servem).
2. Criar um `.gitignore` na raiz do projeto, no mínimo:

   ```gitignore
   node_modules/
   android/.gradle/
   android/build/
   android/app/build/
   android/local.properties
   android/keystore.properties
   *.jks
   *.keystore
   release/
   *.apk
   *.aab
   *.log
   .DS_Store
   ```

   Observações:
   - O `.gitignore` existente em `android/` já cobre `build/`, `.gradle/`, `local.properties` e `*.apk` dentro de `android/`, mas **não** ignora `keystore.properties` e deixa `*.jks`/`*.keystore` comentados. O `.gitignore` da raiz acima cobre a raiz e o `release/`.
   - **Nunca envie `android/keystore.properties` nem `release/visionmusic-release.jks`**: eles contêm a chave e as senhas de assinatura. Como ainda não há repositório, basta não adicioná-los no primeiro commit. Se já tiverem sido enviados a algum lugar, **gere uma chave nova** (a antiga deve ser considerada comprometida).
   - O APK `VisionMusic-Celular-debug.apk` (raiz, 4 MB) e `android/app/build/` (68 MB) não devem ir para o Git.
3. O que **deve** ser versionado: `app/` (frontend), `android/` (projeto nativo, incluindo `gradle/wrapper/gradle-wrapper.properties`; o jar do wrapper pode ficar, a F-Droid o substitui), `package.json`, `package-lock.json`, `capacitor.config.json`, `assets/` (fonte do ícone, se quiser), `README.md`, `LICENSE` e os metadados Fastlane.
4. Simular um clone limpo antes de taggear:

   ```bash
   git clone <seu-repo> /tmp/vm-teste && cd /tmp/vm-teste
   npm ci
   npx cap sync android
   cd android && ./gradlew :app:assembleRelease
   ```

   Isso garante que o build não depende de `node_modules`/`build` locais pré-existentes.

### 7.2 Licença do código

- Hoje não há `LICENSE`. Sem ela, ninguém tem permissão legal para redistribuir o app — e a F-Droid não pode incluir.
- **Sugestão: GPL-3.0-or-later** (ou `GPL-3.0-only`), alinhada a outros players e apps Capacitor (CountForMe e C64 Commander usam GPL-3.0-or-later; Voyager usa AGPL-3.0-only).
- Compatibilidade: as dependências são **MIT** (Capacitor) e **Apache-2.0** (AndroidX/AGP). MIT é compatível com GPLv3; Apache-2.0 é compatível com GPLv3 (não com GPLv2). Logo, publicar o código próprio sob GPL-3.0-or-later e combinar com essas dependências é legalmente compatível. Referências:
  - <https://www.apache.org/licenses/GPL-compatibility.html>
  - <https://www.gnu.org/licenses/license-list.html#apache2>
  - Lista de IDs SPDX: <https://spdx.org/licenses/>
- Alternativa mais permissiva: **Apache-2.0** para o código próprio (o app inteiro pode ficar Apache-2.0, já que não há dependência copyleft). A F-Droid aceita ambas; a escolha é do autor.
- Inclua o texto completo da licença em `LICENSE` na raiz. Se usar ícones Material (Apache-2.0), mantenha um arquivo de avisos/NOTICE com a atribuição.

### 7.3 Versionamento, tag e metadados na raiz do app

- A F-Droid espera que cada release tenha uma **tag**; para `versionName 1.0`, a tag recomendada é `v1.0` (o guia rápido dá esse exemplo).
- `versionCode 1`/`versionName "1.0"` no `android/app/build.gradle` batem com o primeiro build. A cada release, **aumente o `versionCode`** (inteiro) e o `versionName`, e crie a tag correspondente; a F-Droid confere se o APK resultante tem os mesmos valores dos metadados.
- Crie a estrutura Fastlane **no próprio repositório do app** (o guia rápido recomenda que já exista na submissão):

  ```text
  fastlane/metadata/android/en-US/short_description.txt   # até 80 caracteres, sem ponto final
  fastlane/metadata/android/en-US/full_description.txt
  fastlane/metadata/android/en-US/changelogs/1.txt        # até 500 caracteres (versionCode 1)
  fastlane/metadata/android/en-US/images/icon.png
  fastlane/metadata/android/en-US/images/phoneScreenshots/1.png
  fastlane/metadata/android/en-US/images/phoneScreenshots/2.png
  fastlane/metadata/android/pt-BR/...                     # opcional, mas natural para o autor
  ```

  Dica de conteúdo: descrever como player **local/offline** de músicas do dispositivo, com letras via LRCLIB (opcional), serviço de reprodução em segundo plano, e os diferenciais de interface. Capturas de tela do app em funcionamento (com músicas reais no emulador/aparelho) são necessárias.

### 7.4 Nome e ícone (decisão de identidade)

- **Ícone:** substitua antes da submissão. Se criar um novo, exporte em 512×512 para o Fastlane e gere os mipmaps do Android (o Capacitor tem o `@capacitor/assets`, ou o Android Studio Image Asset). Guarde uma nota no README ou em `CREDITS.md` dizendo que o ícone é próprio (e sob qual licença) ou de qual conjunto livre veio.
- **Nome:** verifique na Play Store e na web se o app `Birra3324/visionmusicapp` ou outro "Vision Music" usa o mesmo ID ou tem marca registrada. Considere um nome distintivo (ex.: algo que remeta à interface/letras/palco do app). Se renomear, altere `appName` no `capacitor.config.json`, `app_name`/`title_activity_main` em `strings.xml`, o ícone, o Fastlane e o ID? **O ID do pacote não precisa mudar** se `com.visionmusic.player` for mantido (ele é único na F-Droid); mas se a preocupação com marca for grande, mudar o ID antes do primeiro lançamento público é o momento mais barato (depois, usuários não recebem update entre IDs diferentes).

### 7.5 A receita da F-Droid (rascunho comentado)

Arquivo no fork do `fdroiddata`: `metadata/com.visionmusic.player.yml`.

> **Atenção:** isto é um **ponto de partida baseado em receitas reais**, não uma receita testada para este app. Valide com `fdroid lint`, `fdroid rewritemeta` e `fdroid build` no container oficial antes de abrir o MR (seção 7.6). Os campos e a sintaxe estão em <https://f-droid.org/docs/Build_Metadata_Reference/>.

```yaml
Categories:
  - Local Media Player        # categoria oficial: "Play offline audio and video..."
  - Multimedia
  - Lyrics                    # opcional, já que há busca de letras

License: GPL-3.0-or-later     # ou Apache-2.0, se essa for a licença escolhida

AuthorName: <Seu Nome ou Pseudônimo>
AuthorEmail: <seu-email-opcional>
SourceCode: https://github.com/<usuario>/VisionMusic
IssueTracker: https://github.com/<usuario>/VisionMusic/issues
Changelog: https://github.com/<usuario>/VisionMusic/releases
# WebSite: https://...        # se houver site

AutoName: VisionMusic

RepoType: git
Repo: https://github.com/<usuario>/VisionMusic.git

Builds:
  - versionName: '1.0'
    versionCode: 1
    commit: v1.0                       # pode ser o hash completo do commit da tag
    subdir: android/app

    # O build roda com JDK do ambiente (hoje Debian trixie + JDK 21).
    # O projeto em 1.0 usa Gradle 8.2.1/AGP 8.2.1 -> precisa de JDK 17.
    #
    # Opcao A (recomendada): atualizar o projeto para Gradle >= 8.7 e
    # AGP >= 8.5/8.7 e testar; entao nenhum JDK extra e necessario aqui.
    #
    # Opcao B: manter a toolchain e instalar JDK 17 no sudo, por exemplo
    # via suite bookworm (ou tarball Temurin com checksum), e ajustar
    # alternativas. Confirme a receita no container e com o revisor.
    sudo:
      # Node 22 com checksum exatamente como nas receitas atuais do
      # fdroiddata (Voyager/Trailence). Se o Capacitor 6 der problema no
      # Node 22, use Node 20/18 e troque URL+hash (sha256sum do tarball).
      - curl -Lo node.tar.gz https://nodejs.org/download/release/v22.20.0/node-v22.20.0-linux-x64.tar.gz
      - echo "eeaccb0378b79406f2208e8b37a62479c70595e20be6b659125eb77dd1ab2a29  node.tar.gz" | sha256sum -c -
      - tar xzf node.tar.gz --strip-components=1 -C /usr/local/

    # init roda antes do scan; a partir de android/app, voltamos a raiz.
    init:
      - cd ../..
      - npm ci
      - npx cap sync android

    gradle:
      - yes

    # Escopo para o scanner remover binarios problematicos do node_modules
    # (nao apaga a pasta inteira; so arquivos que violam as regras).
    scandelete:
      - node_modules

AutoUpdateMode: Version %v
UpdateCheckMode: Tags
CurrentVersion: '1.0'
CurrentVersionCode: 1
```

Notas sobre a receita:

- `subdir: android/app` + `gradle: yes` + `init` com `cd ../..` é o padrão exato de **CountForMe** e **Voyager**.
- Não há `output:` porque o APK sai no caminho padrão do Gradle (`android/app/build/outputs/apk/release/`). Sem `keystore.properties` no ambiente da F-Droid, o release é gerado **unsigned** e a F-Droid o assina com a chave dela.
- `AutoUpdateMode`/`UpdateCheckMode: Tags` fazem o robô da F-Droid abrir MRs de novas versões quando você criar tags; mantenha versionCode/versionName no `build.gradle`.
- Se o scanner reclamar do `node_modules/@capacitor/cli/assets/capacitor-cordova-android-plugins.tar.gz`, veja como o C64 Commander usa `scanignore` para esse arquivo (no VisionMusic o `cap sync` já o utilizou antes do scan, então `scandelete` costuma bastar).
- Builds reproduzíveis (`Binaries:` + `AllowedAPKSigningKeys:`) são **opcionais**; o guia rápido descreve como funcionam e apps como Voyager/C64 Commander têm os campos. Para a estreia, não precisa.

### 7.6 Validar localmente antes de submeter

O guia rápido (<https://f-droid.org/docs/Submitting_to_F-Droid_Quick_Start_Guide/>) documenta o fluxo com o container oficial `registry.gitlab.com/fdroid/fdroidserver:buildserver`. Em resumo, dentro do container, no clone do `fdroiddata`:

```bash
fdroid readmeta
fdroid rewritemeta com.visionmusic.player
fdroid lint com.visionmusic.player
fdroid checkupdates --allow-dirty com.visionmusic.player
fdroid build com.visionmusic.player
```

Fora do container, o `sudo` da receita é apenas avisado (não executado), então o teste mais fiel é dentro do container/Docker. Se o `fdroid build` passar, o MR tem chance muito maior de ser aprovado rapidamente. Depois:

1. Fazer fork do `fdroiddata`, branch `com.visionmusic.player`, adicionar `metadata/com.visionmusic.player.yml`.
2. Commit no estilo "New App: com.visionmusic.player" e abrir o MR.
3. Acompanhar os comentários dos empacotadores — eles podem pedir ajustes de licença, descrição, remoção de binários ou da toolchain.
4. Alternativamente/paralelamente, pode-se abrir um pedido na fila de submissão (RFP) da F-Droid: <https://gitlab.com/fdroid/rfp/issues> (o guia rápido linka essa fila; o caminho do MR direto no `fdroiddata` é o recomendado pelo próprio guia).
5. Após o merge, o app costuma aparecer no repositório em ~24–48 h (assinatura manual do build).

**Importante para usuários atuais:** a F-Droid assina o APK com a **chave da F-Droid**, diferente da sua chave auto-gerada. Quem instalou o APK do projeto não consegue atualizar "por cima" para a versão F-Droid — precisa desinstalar e reinstalar (o que pode limpar dados locais do app, como cache de letras). No IzzyOnDroid o APK é o **seu**, assinado com a sua chave, permitindo update in-place para quem já usa seu APK.

---

## 8. Veredito e plano ordenado de tarefas

### Veredito: MÉDIA (técnico: ALTA; processo/identidade: MÉDIO)

O app **não fere a arquitetura de regras da F-Droid**: não tem dependência proprietária, tracker, ads ou download de código; é um player local com código nativo próprio e há precedentes diretos de Capacitor. O que torna a nota "média" é o conjunto de pendências de publicação (repo, licença, ícone, nome), o detalhe do JDK no build e a regra de maturidade de 6 meses. Nenhum ponto é bloqueador de natureza técnica ou política insanável.

### Lista ordenada (do mais barato/urgente ao envio)

1. **Proteger segredos (15 min):** criar `.gitignore` na raiz ignorando `node_modules/`, `build/`, `release/`, `*.jks`, `keystore.properties`, `*.apk`, `local.properties`. Confirmar que `android/keystore.properties` e `release/visionmusic-release.jks` **não** serão commitados. Se já vazaram em algum lugar, gerar chave nova.
2. **Escolher e adicionar a licença (30 min):** `LICENSE` com GPL-3.0-or-later (recomendado) ou Apache-2.0.
3. **Resolver o ícone (1–3 h):** criar ícone próprio ou trocar por asset livre (Material Icons, Apache-2.0) e regenerar mipmaps + `assets/icon.png` do Fastlane; documentar origem.
4. **Verificar o nome (30–60 min):** checar Play Store, os repositórios "VisionMusic" citados e marcas; decidir se renomeia. Se renomear, alterar `appName`, `strings.xml`, ícone e descrição antes da primeira tag.
5. **Limpar o projeto para build público (1–2 h):** remover do código o classpath/plugin `google-services` não usado (ou deixar ciente do `sed` na receita), colocar `webContentsDebuggingEnabled: false`, remover APKs da raiz do que for para o Git.
6. **Criar o repo público e o primeiro commit (1 h):** README com descrição, instruções de build (`npm ci && npx cap sync android && cd android && ./gradlew assembleRelease`), capturas.
7. **Fastlane (2–4 h):** `short_description`, `full_description`, `changelogs/1.txt`, ícone e 2–5 screenshots (pt-BR e/ou en-US).
8. **Tag `v1.0`** no commit que corresponde ao `versionCode 1`.
9. **Validar build limpo localmente (1–2 h):** clone em pasta nova, `npm ci`, `cap sync`, `assembleRelease` com JDK 17.
10. **Decidir o JDK da F-Droid (2–6 h):** ou atualizar Gradle/AGP para JDK 21 (recomendado no médio prazo) ou preparar instalação de JDK 17 na receita.
11. **Escrever e testar a receita (3–8 h para iniciante):** usar o rascunho da seção 7.5 como base; rodar `fdroid lint`/`fdroid build` no container; iterar.
12. **Abrir o MR no `fdroiddata`** e responder à revisão (calendário: dias a semanas).

**Esforço total do passo a passo:** ~**1,5–3 dias de trabalho efetivo** (a maior parte é aprendizado do fluxo F-Droid e do build containerizado); **tempo de calendário** até ver o app no repositório principal: tipicamente **2–8 semanas**, dependendo da fila e das rodadas de revisão.

### Atalho recomendado: IzzyOnDroid primeiro

Se a fila da F-Droid ou a regra dos 6 meses travar, o IzzyOnDroid é um repositório F-Droid-compatível (o cliente F-Droid adiciona o repositório por URL) com:

- Critérios alinhados aos da F-Droid (código público + licença FOSS, sem trackers abusivos, sem download de binários, ID/nome próprios), mas **quem constrói e assina o APK é o desenvolvedor** — o Izzy não compila o app do zero no fluxo comum; ele audita o APK enviado (scans, VirusTotal, checagens de biblioteca e, opcionalmente, builds reproduzíveis).
- APK assinado com a **sua chave** (bom para usuários que já instalam seus APKs); atualização em ~24 h após a release (uma vez incluído).
- Limite prático de ~30 MB por APK (o APK release local mede 3,0 MB e o debug 4,0 MB — tranquilo).
- Não aceita jogos com frequência; players de mídia são bem-vindos.
- Processo: publicar uma **release no GitHub/GitLab com APK assinado anexado** (não pode ser debuggable/testOnly), ter o repo com licença e descrição, e sugerir a inclusão pelos canais do projeto — o issue tracker é <https://gitlab.com/IzzyOnDroid/repo/-/issues> (ou pelos contatos na página <https://apt.izzysoft.de/fdroid/index/info>); a política detalhada está em <https://gitlab.com/IzzyOnDroid/repo/-/wikis/Inclusion-Policy> e o comparativo com a F-Droid no <https://gitlab.com/IzzyOnDroid/repo/-/wikis/FAQ>.
- Fastlane no repo do app também é usado por eles para descrição/imagens.

### Outras alternativas

- **GitHub/GitLab Releases + Obtainium:** publicar o APK assinado na página de releases e deixar usuários adicionarem no [Obtainium](https://obtainium.imranr.dev/), que acompanha releases do GitHub. É a distribuição mais simples possível, sem revisão de terceiros (mas sem a curadoria/visibilidade da F-Droid).
- **Repositório F-Droid próprio (self-hosted):** o `fdroidserver` permite criar e assinar seu próprio repositório (`fdroid update`/`fdroid publish`), conforme <https://f-droid.org/docs/Building_Applications/>, hospedando o índice e os APKs no GitHub Pages, VPS ou similar; usuários adicionam a URL do repo no cliente F-Droid. Dá mais trabalho de manutenção (índice, assinatura, hospedagem) do que usar Releases + Obtainium, mas mantém a experiência de repositório F-Droid.
- **Coexistência:** é comum apps estarem no IzzyOnDroid e depois na F-Droid; só lembre que as chaves de assinatura diferem (Izzy: sua chave; F-Droid: chave da F-Droid, salvo build reproduzível com `AllowedAPKSigningKeys`), então usuários de uma fonte não atualizam automaticamente para a outra sem reinstalação.

---

## 9. Respostas diretas às perguntas do briefing

1. **Critérios de inclusão:** o app atende aos critérios de dependências, trackers e conteúdo; faltam **repo público, LICENSE, licença do ícone e resolução de nome/marca**, além da maturidade pública (6 meses/usuários). Detalhes na seção 4.
2. **Capacitor/npm/Gradle:** a F-Droid lida com `npm ci` e `npx cap sync` em `init`/`prebuild`; há receitas reais (CountForMe, Voyager, Trailence, C64 Commander). O módulo Capacitor em `node_modules` é resolvido com o `npm ci` prévio. AndroidX/Capacitor (Apache/MIT) são aceitos; Google Maven é fonte confiável. Build reproduzível **não** é obrigatório. O ponto técnico real é o **JDK 17 vs 21/trixie** (seção 5.4).
3. **Políticas:** permissões de mídia/serviço/notificação são as padrão de um player e aceitas; INTERNET só para LRCLIB (opcional, serviço MIT) não deve gerar anti-feature relevante; JS local em assets é permitido (o que é proibido é baixar código remoto); apps híbridos são aceitos e o app tem recursos nativos.
4. **Prática:** estrutura do YAML na seção 7.5; tag `v1.0`; licença sugerida GPL-3.0-or-later (compatível com MIT/Apache-2.0); ícone precisa ser livre/substituído; nome precisa de verificação de marca; Fastlane com screenshots/changelog.
5. **Veredito:** **MÉDIA** (técnico ALTA), com plano ordenado na seção 8 e esforço de ~1,5–3 dias de trabalho + semanas de calendário.
6. **Alternativas:** **IzzyOnDroid** (APK do próprio dev, critérios mais simples, ~24 h, ~30 MB, ideal como primeira vitrine), **Releases + Obtainium** e **repo F-Droid self-hosted** via `fdroidserver`.
