# Guia de instalação e atualização — VisionMusic no Android

Este guia cobre as duas formas recomendadas de instalar o VisionMusic:

1. **APK direto** pelo GitHub Releases (simples, uma vez);
2. **Obtainium** (recomendado para receber atualizações automaticamente, como numa loja).

> O VisionMusic é distribuído apenas pelo GitHub e GitLab oficiais do projeto. Não existe versão na Play Store nem no F-Droid/IzzyOnDroid no momento — [entenda por quê](docs/IZZY-ON-DROID-ISSUE.md).

---

## 1. Instalar o APK direto (mais simples)

1. No celular, abra a página de releases:
   **<https://github.com/arrbmt1/visionmusic-player/releases/latest>**
2. Em **Assets**, baixe o arquivo **`VisionMusic-1.2-release.apk`** (o nome muda com a versão; escolha sempre o arquivo `.apk`, **não** o `.aab`).
3. Abra o APK baixado (pela notificação de download ou pelo app **Arquivos**).
4. Se o Android bloquear, toque em **Configurações** e permita **instalar apps de fontes desconhecidas** para o navegador/gerenciador de arquivos; volte e confirme a instalação.
5. Abra o **VisionMusic**.

Pronto. Para atualizar no futuro, basta baixar o APK da release mais nova e instalar por cima — o Android mantém seus dados se a assinatura for a mesma (sempre use APKs deste repositório oficial).

---

## 2. Instalar e atualizar com o Obtainium (recomendado)

O [Obtainium](https://obtainium.imranr.dev/) é um gerenciador de apps de código aberto que acompanha releases do GitHub e avisa quando há versão nova — sem precisar de loja nem conta.

### 2.1 Instalar o Obtainium (só na primeira vez)

1. Abra **<https://github.com/ImranR98/Obtainium/releases/latest>**.
2. Em **Assets**, baixe:
   - **`app-arm64-v8a-release.apk`** para a maioria dos celulares Android modernos (Samsung, Xiaomi, Motorola etc. dos últimos anos);
   - se tiver dúvida, baixe **`app-release.apk`** (versão universal, maior).
3. Abra o APK e permita a instalação de fontes desconhecidas quando solicitado.

### 2.2 Adicionar o VisionMusic ao Obtainium

1. Abra o **Obtainium** e toque no botão **+** (**Add App** / adicionar aplicativo).
2. No campo do endereço, cole a URL do repositório:
   ```
   https://github.com/arrbmt1/visionmusic-player
   ```
3. Toque em **Add** / **Adicionar**.
4. Se o Obtainium pedir para escolher o arquivo (**APK picker**), selecione **`VisionMusic-1.2-release.apk`** — nunca o `.aab` (o `.aab` não instala diretamente).
5. Toque em **Install** / **Instalar** e conceda ao Obtainium a permissão de instalar apps desconhecidos, se pedir.

### 2.3 Recebendo atualizações

- O Obtainium verifica novas releases do GitHub automaticamente.
- Quando aparecer uma versão nova, ela fica na aba **Updates**; toque em **Update** → **Install**.
- Como o APK é sempre assinado com a mesma chave do projeto, a atualização preserva playlists, histórico e configurações.

> Dica: mantenha o Obtainium atualizado pelo próprio Obtainium (ele também acompanha o GitHub dele).

---

## 3. Primeiro uso do VisionMusic

1. **Crie o acesso local** (nome e senha). Esses dados ficam apenas no armazenamento do app, no aparelho — não há conta na internet.
2. Toque em **Importar pasta…** (ou no ícone de pasta no menu) e conceda a permissão de **Música e áudio**.
3. O app lê as faixas do dispositivo pelo MediaStore e monta a biblioteca.
4. Toque numa música para tocar. Use **Letra** para ver a letra sincronizada (a busca online no LRCLIB é opcional) e **Palco** para os modos visuais (Roda, Órbita, Palavra a palavra, Letra 3D).
5. Para reproduzir com a tela apagada, apenas minimize o app: a notificação de mídia e os controles da tela de bloqueio ficam disponíveis.

### Samsung / economia de bateria

Se o sistema pausar a música após muito tempo em segundo plano:

**Configurações → Aplicativos → VisionMusic → Bateria → Sem restrições** (ou “Não otimizar”).

---

## 4. Problemas comuns

| Problema | Solução |
|---|---|
| “App não instalado” / conflito de assinatura | Desinstale qualquer versão antiga de outra origem (ex.: APK de teste) e instale o APK oficial. **A desinstalação apaga playlists e dados locais.** |
| O Obtainium não encontra o APK | Confirme que a URL é `https://github.com/arrbmt1/visionmusic-player` e que a release tem um arquivo `.apk` em **Assets**. O `.aab` é ignorado. |
| Música some ao reiniciar | Verifique se a permissão de **Música e áudio** ainda está concedida e se os arquivos continuam no aparelho/cartão. |
| Letra não aparece | Use **Buscar na internet** no painel de letra; a busca envia título/artista ao LRCLIB (HTTPS) apenas quando solicitado. |
| Notificação não aparece | Conceda **Permissão de notificações** ao VisionMusic (Android 13+). |
| Música para com a tela apagada | Ajuste a bateria para **Sem restrições** e permita atividade em segundo plano. |

---

## 5. Para quem publica novas versões (mantenedor)

Para o Obtainium e os usuários do APK receberem atualização, **toda release no GitHub precisa ter um arquivo `.apk` anexado** (o `.aab` é adicional, para a Play Store).

Checklist resumido:

1. Atualizar `versionCode` e `versionName` em `android/app/build.gradle`.
2. Compilar com JDK 17 + Android SDK 34:
   ```bash
   export JAVA_HOME="$HOME/.local/opt/android/jdk17"
   export ANDROID_HOME="$HOME/.local/opt/android/sdk"
   export PATH="$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH"
   npx cap sync android
   (cd android && ./gradlew :app:assembleRelease :app:bundleRelease)
   ```
3. Testar o APK `android/app/build/outputs/apk/release/app-release.apk` no aparelho.
4. Commit, tag `vX.Y` e push (incluindo tags).
5. Publicar a release com os artefatos:
   ```bash
   gh release create vX.Y \
     VisionMusic-X.Y-release.apk \
     VisionMusic-X.Y-release.aab \
     --title "VisionMusic X.Y (Android)" \
     --notes "Notas da versão"
   ```
6. Em instantes o Obtainium detecta a nova release; usuários com atualização automática são notificados.

A chave de assinatura fica **fora do repositório** (backup privado em `~/Downloads/VisionMusic-BACKUP-PRIVADO/`). Sem a mesma chave, usuários não conseguem atualizar por cima.
