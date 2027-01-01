# Relatório — Agente Web/Mobile · VisionMusic

**Status: DONE** ✅

Adaptação responsiva do site estático em `app/` para celulares (WebView do APK
Capacitor e navegador mobile), **sem redesign** e **sem quebrar o desktop/Tauri**.
Nenhum build, `npm install`, Capacitor, Gradle ou Android foi executado — o
entregável é o site estático com ES modules puros.

---

## 1. Arquivos

### Criados (em `app/`)
- `scripts/plataforma.js` — detecção de Tauri/Capacitor/plugin, `arquivoUrl()` e o tema Floresta mobile (14 variáveis fiéis ao `temaVars` do stub/Rust).
- `scripts/biblioteca-mobile.js` — scan nativo via `MusicFolder`, seletor web (`<input type="file" multiple accept="audio/*">` + `webkitdirectory` opcional), probe de duração com `<audio>`, cache em memória.
- `scripts/playlists-mobile.js` — playlists em `localStorage` na chave `visionmusic.playlists.v1`, mesmo formato/retorno do backend.
- `scripts/mobile.js` — gaveta lateral, fundo, Escape, fechar ao navegar; exporta `initMobile()` e auto-inicializa.
- `mobile.css` — **toda** a responsividade em `@media (max-width:860px)` (mais um media aninhado de 420 px para o volume).

### Modificados (mudanças mínimas, caminho Tauri preservado)
- `index.html` — viewport `width=device-width, initial-scale=1, viewport-fit=cover`; novos `#menu-mobile` e `#gaveta-fundo` logo após `<body>`; `<link mobile.css>` por último; `<script mobile.js>` por último. Nenhum ID/elemento antigo removido.
- `scripts/estado.js` — `audio = temTauri ? new Motor() : (window ? new Audio() : null)` (import do `Motor` mantido).
- `scripts/api.js` — separação explícita `tauriApi` / `mobileApi` exportando o **mesmo** objeto `api` com os 11 métodos; `tema()` mobile devolve `[false, TEMA_MOBILE]`; `janelaAtual()` mobile é stub seguro (`close/minimize/toggleMaximize` no-op).
- `scripts/main.js` — `abrir()` com branch mobile (`api.importar()` sem `dir`); `tocar()` mobile atribui `audio.src = f.caminho` direto (sem `ler/capa`), usa `f.capa` como URL e trata erro no `#agora`; `mostrar()` chama `audio.load?.()`; capas em `url("…")` com aspas.
- `scripts/agora.js` — `#sair-app` usa `janelaAtual()` (antes acessava `__TAURI__` direto); capa com `url("…")`.
- `scripts/palco.js` e `scripts/modos.js` — capa/disco com `url("…")`.
- `scripts/modos.js` — tilt 3D por `pointermove` habilitado só com `matchMedia('(pointer: fine)')`; no touch os modos/animações CSS continuam.
- `scripts/login.js` — fallback de hash FNV-1a (com salt) quando `crypto.subtle` não existe (HTTP não-seguro fora de localhost); SHA-256 permanece no APK (`https://localhost`) e em localhost.

### Não alterados
Todos os demais CSS (`theme/styles/playlists/agora/palco/modos`) e módulos
(`biblioteca.js`, `util.js`, `faixas.js`, `stats.js`, `tema.js`, `playlists.js`,
`motor.js`) e `package.json`. O diretório de referência
`/home/arrbmt/Downloads/player-local/ui` não foi tocado.

---

## 2. Como a plataforma é detectada

`scripts/plataforma.js`:

```js
export const temTauri   = typeof window !== 'undefined' && !!window.__TAURI__;
export const capacitor  = (typeof window !== 'undefined' && window.Capacitor) || null;
export const MusicFolder = capacitor?.Plugins?.MusicFolder || null;
export function arquivoUrl(p) { /* capacitor.convertFileSrc(p) com try/catch */ }
```

- **Tauri (desktop):** `temTauri=true` → `Motor` + `invoke` + diálogo de pasta + fluxo de bytes/ObjectURL (inalterado).
- **APK Capacitor:** existe `window.Capacitor.Plugins.MusicFolder` → biblioteca via MediaStore; áudio é o `HTMLAudioElement` nativo.
- **Navegador comum:** sem `MusicFolder` → seletor de arquivos; playlists e conta no `localStorage`.

O acesso a `window.__TAURI__` fora de `api.js`/`motor.js`/`plataforma.js`
permanece apenas nos `try/catch` de letra local de `agora.js` e `palco.js`
(a linha do botão Sair do `agora.js` foi movida para `janelaAtual()`).

---

## 3. Contrato esperado do plugin nativo (a ser implementado no APK)

```ts
window.Capacitor.Plugins.MusicFolder.scan(): Promise<{
  faixas: Array<{
    id: string | number;
    titulo: string;
    artista: string;
    album: string;
    pasta: string;      // nome da pasta/álbum (agrupa por f.pasta)
    segundos: number;   // pode ser fracionário; o app arredonda
    caminho: string;    // caminho ABSOLUTO: /storage/emulated/0/Music/x.mp3
    uri?: string;
    capa?: string;      // caminho absoluto de imagem de capa em cache
  }>;
}>;

window.Capacitor.convertFileSrc(caminhoAbsoluto): string;
// /storage/... -> https://localhost/_capacitor_file_/storage/...
```

O app:
- converte `caminho` e `capa` com `convertFileSrc`;
- usa a URL convertida como `Faixa.caminho` (é estável entre launches para o mesmo arquivo) e como chave das playlists;
- `pasta` cai para `album` e depois `"Músicas"`;
- se `scan()` rejeitar por permissão, o botão Importar mostra mensagem em português orientando conceder permissão de áudio/mídia;
- o boot (`biblioteca()`) é tolerante: se o scan falhar no boot, começa com `[]` e o Importar tenta de novo (forçando scan).

---

## 4. Áudio, biblioteca e playlists no mobile

- **Áudio:** `new Audio()` nativo — mesma superfície usada pelo app (`src`, `play`, `pause`, `currentTime`, `volume`, `duration`, eventos `play/pause/ended/loadedmetadata/timeupdate`, `onplay=`, `addEventListener`).
- **Biblioteca nativa:** scan cacheado em memória (boot chama uma vez); `importar()` força scan novo.
- **Biblioteca web:** arquivos da sessão com `URL.createObjectURL`, duração via probe tolerante (timeout de 4 s → 0); sem IndexedDB (o APK reconstrói via MediaStore).
- **Playlists:** `localStorage["visionmusic.playlists.v1"]` = `[{ id, nome, criada_em, faixas: [caminho,...] }]`; IDs `pl-<base36 do tempo>-<rand>`; métodos assíncronos sempre devolvem o array completo; adicionar é idempotente.

---

## 5. Responsividade (resumo do `mobile.css`)

- `#janela` vira grid de 1 coluna / 3 fileiras (`topo` gaveta, `conteudo`, `player`) em `100dvh` com `env(safe-area-inset-*)`; o footer **continua no grid** (não cobre conteúdo).
- Nav vira gaveta `min(84vw,320px)` com `translateX(-106%)`, fundo escuro e botão ☰; header de dots oculto.
- Footer em 3 fileiras (capa 42 px + nome + Letra/Fila; transporte em grade de 5 colunas com alvos ≥40–52 px; scrub em largura total); `#volume` do footer some ≤420 px (volume físico; o da tela Agora fica).
- Faixas em 2 linhas (posição/nome+artista/duração), kbps/BPM ocultos, duração sempre visível com `padding-right` e ação ＋/✕ sempre visível (opacidade .85) sem sobrepor.
- Agora: cartão `min(94vw,460px)`, capa `clamp(170px,52vw,300px)`, comandos ≥56 px; Palco com barra quebrável e área flexível; Stats com 3 colunas; Fila `left/right:8px`, `bottom:calc(var(--bar)+8px)`, `max-height:46vh`; diálogos/menu/toast/login fluidos.
- `overflow-x:hidden` no body; verificado **sem overflow horizontal a 390/360/320 px**.

---

## 6. Verificação executada

- `for f in scripts/*.js; do node --check "$f"; done` → **todos passam**.
- `node -e "import('./scripts/biblioteca.js')…"` e `…/util.js` → imports OK (7 e 5 exports).
- Auditoria de IDs: os 100 IDs referenciados via `$('id')` existem no HTML (incluindo `menu-mobile`/`gaveta-fundo`).
- `__TAURI__` restrito a `api.js`, `motor.js`, `plataforma.js` e aos try/catch de `agora.js`/`palco.js`.
- **E2E no Chromium/ChromeDriver emulação mobile 390×844 (Android UA, touch):** boot sem `__TAURI__`, tema Floresta aplicado (`--bg #0c2a1f`, `--accent #c8ff7a`), criar conta, estado vazio, importar WAV via seletor (1 faixa, título, artista padrão, duração probeada `0:08`), **play real no `<audio>`** (`#play=⏸`, tempo correndo `0:01→0:05`, duração `0:08`), criar playlist (formato/ID corretos), adicionar faixa (caminho blob salvo), abrir Agora/Palco com LRC injetada (karaokê e roda), gaveta abrir/fechar ao navegar e Escape. **24/24 checks passaram**, sem erros graves de console.
- **Contexto HTTP não-seguro (IP da LAN):** `crypto.subtle` ausente e `isSecureContext=false`; criar conta gerou hash `fnv1a-…` e o login fechou.
- **Regressão desktop:** screenshot 1280×800 com o stub do Tauri visualmente idêntico ao layout original (o `mobile.css` só age ≤860 px; a única regra fora do media é `#menu-mobile{display:none}`).
- Screenshots de inspeção ficaram em `/tmp/opencode/shot-m-*.png`, `real-*.png`, `final-*.png` (fora do entregável).

### Como testar no navegador

```bash
cd /home/arrbmt/Downloads/VisionMusic-Celular/app
python3 -m http.server 8080
# navegador: http://localhost:8080  (localhost = contexto seguro, SHA-256)
# celular na mesma rede / fallback HTTP: http://<IP-da-LAN>:8080
```

Crie um acesso (nome + senha), use **Importar pasta…** (no navegador mobile vira
seletor de áudios; no desktop Chrome/Edge o helper também suporta pasta via
`webkitdirectory`), toque uma faixa, abra a gaveta (☰), playlists, Agora e Palco.

Para simular o plugin nativo no navegador, injete **antes** dos módulos (um
`<script>` no `<head>` ou snippet antes de carregar) algo como:

```js
window.Capacitor = {
  convertFileSrc: (p) => 'file://' + p, // simulação; no APK é https://localhost/_capacitor_file_/...
  Plugins: { MusicFolder: { scan: async () => ({ faixas: [ /* {id,titulo,artista,album,pasta,segundos,caminho,capa} */ ] }) } },
};
```

---

## 7. Decisões e dívidas

1. **Palco — `#palco-roda`:** a regra pedida `#palco-disco,#palco-roda{width/height:min(70vmin,340px)}` foi incluída, mas o `#palco-roda` é a *viewport das letras* (os versos são absolutos dentro dele e os 4 modos dependem da área cheia); uma caixa quadrada estreitaria as linhas no modo Roda e cortaria a Órbita. Um override de maior especificidade (`#palco #palco-roda{width/height:100%}`) preserva os 4 modos; o limite quadrado vale para o `#palco-disco` (e a Órbita mantém as regras próprias do `modos.css`, com recentralização horizontal no mobile).
2. **`--bar`:** o tema injeta `--bar:76px` como estilo inline no `<html>` (os 14 pares do Rust incluem `--bar`), que vence qualquer regra de folha. No media mobile o `--bar` é redefinido com `!important` para `calc(150px + safe-area)` apenas para ancorar `#fila`/`.toast` acima do footer de 3 fileiras.
3. **Identidade nas playlists mobile:** são salvos os URLs convertidos (`https://localhost/_capacitor_file_/…` ou `blob:`), não o caminho absoluto cru, porque é o identificador reproduzível e estável entre launches e é o mesmo `Faixa.caminho` usado na resolução das playlists.
4. **Botão Sair/Fechar:** no mobile `janelaAtual().close()` é no-op seguro (não há janela para fechar). Se o APK quiser, pode plugar `@capacitor/app` (`exitApp`/minimizar) no stub de `janelaAtual`.
5. **Capas no web:** o seletor de arquivos não extrai tags/imagens (capa fica `''`, mostrando ♪); no nativo usa-se `x.capa` do plugin. Extração de capa via jsmediatags pode ser adicionada depois sem mudar contrato.
6. **Persistência web:** faixas `blob:` vivem só na sessão (recarregar limpa); playlists/conta/tema/estatísticas persistem. No APK a biblioteca é reconstruída do MediaStore.
7. **Cancelamento do seletor web:** detectado por retorno de foco sem arquivos (fallback); o input fica anexado de forma invisível durante a escolha e é removido ao concluir.
8. O fluxo **nativo `MusicFolder` não foi exercitado em dispositivo** nesta etapa (sem APK); foi validado por revisão de contrato e o fluxo web equivalente (que compartilha o mesmo `api`/UI). Recomenda-se um smoke test no APK assim que o plugin existir.

---

## Rodada 2 — layout de letras + leveza (mobile)

Refinamento do layout de letras (Agora e Palco), polimento mobile e modo de
desempenho para celulares fracos. **Nenhuma regra visual nova atinge telas
≥861 px**: ou está dentro de `@media (max-width:860px)`, ou no escopo
`html[data-lite="1"]`, ou em `prefers-reduced-motion`. A única regra global
fora desses escopos é o `content-visibility` progressivo (item C1 do pedido).

### Arquivos alterados/criados nesta rodada

- **`scripts/desempenho.js` (novo)** — define `document.documentElement.dataset.lite`
  cedo e faz o binding do checkbox `#efeitos-leves` (persistência em
  `localStorage["visionmusic.efeitosLevs"]`).
- **`index.html`** — adicionado `<label><input type="checkbox" id="efeitos-leves">
  Efeitos leves</label>` logo após "Transparência"; `desempenho.js` incluído como
  **primeiro** módulo (antes de `main.js`). O `<link mobile-v2.css>` já estava
  presente no `<head>` (linha 14, depois de `mobile.css`).
- **`scripts/palco.js`** — loop do karaokê reescrito com estado
  `loopAtivo`/`frameId`: o `requestAnimationFrame` para de se agendar quando o
  Palco fecha ou a aba fica oculta (`document.hidden`), o frame pendente é
  cancelado (`cancelAnimationFrame`), e o loop é religado ao abrir
  (`#ver-palco`) e no `visibilitychange` de volta à aba. O cálculo do karaokê
  (índice/tempo/trecho) não foi alterado.
- **`scripts/agora.js`** — `scrollIntoView` da linha ativa usa
  `behavior:'auto'` quando `data-lite==='1'` (senão `'smooth'`).
- **`mobile-v2.css` (camada visual da Rodada 2, já presente no workspace)** —
  309 linhas com o refinamento completo de Agora/Palco, `content-visibility`,
  blur mais barato, modo lite e `prefers-reduced-motion`; carrega por último e
  foi revisado e **mantido como autoridade visual da Rodada 2**.
- **`mobile.css`** — preservada a Rodada 1 (618 linhas) e anexado apenas um
  bloco curto de **complementos** que o `mobile-v2.css` não cobre (alvos do
  topo do Agora, feedback touch sem hover preso, `overscroll`, ajuste de
  paisagem baixa e fundo sólido dos painéis no lite).
- **`RELATORIO-MOBILE.md`** — esta seção.

> **Reconciliação importante:** durante a Rodada 2 surgiu no diretório uma
> implementação visual paralela em `mobile-v2.css`, já referenciada no
> `index.html`. Para não deixar duas camadas concorrentes (uma em *grid* e
> outra em *flex* no cartão do Agora e na barra do Palco), o bloco duplicado
> de Rodada 2 que eu havia anexado ao `mobile.css` foi removido. O resultado
> final carrega `mobile.css` (base Rodada 1 + complementos) → `mobile-v2.css`
> (refinamento Rodada 2). Toda a parte de JS/performance (loop do Palco,
> detecção/binding do lite, scroll instantâneo) foi implementada por mim em
> `scripts/` e é compartilhada pelas duas camadas.

### Tela "Tocando agora" (resultado final: `mobile-v2.css` + complementos)
- `#tela-agora` perde padding/borda/raio e o `#agora-cartao` vira coluna
  **flex** em `100dvh`, com padding safe-area e gradiente escuro no próprio
  cartão (véu de contraste); o `#agora-fundo` permanece com blur reduzido
  (16 px) e brilho contido.
- `#agora-cartao > *` são itens flex naturais; `#agora-capa` tem
  `margin:auto` e tamanho `clamp(158px,44vw,248px)`; `#letra` é
  `flex:1 1 auto; min-height:0` e é a única área que rola.
- Letra: `#letra-linhas p` com fonte `clamp(15px,4.15vw,18px)`/1.5,
  `.cantando` em `--accent`, negrito 800 e escala 1.045;
  `#letra-linhas{padding-block:clamp(96px,26vh,190px)}` para centralizar a
  linha ativa; máscara de fade fixa de 26 px em cima/baixo;
  `overscroll-behavior:contain`; scrollbar oculta; aviso com respiro vertical
  e `#letra-online` com 46 px de alvo.
- Títulos com `clamp`; comandos 52 px (play 62 px). **Complemento
  `mobile.css`:** `#agora-fechar`/`#ver-letra` do topo com 44 px e regras de
  paisagem `max-height:520/430px` (capa/comandos menores; volume oculto por
  último) com especificidade extra para vencer a camada v2.

### Palco (resultado final: `mobile-v2.css` + base da Rodada 1)
- `#palco` sem raio; `#palco-fundo` com blur 14 e brilho 0.42;
  `#palco #palco-roda` com padding horizontal e `overscroll-behavior`.
- Modo Roda: versos `clamp(17px,4.7vw,24px)` (ativa `20–29px`), com respiro;
  o deslocamento vertical de 14vh do `palco.css` é mantido (ainda cabe no
  `#palco-roda` que ocupa a área central `min-height:0` da Rodada 1).
- **Sem tempo:** parágrafos estáticos em lista rolável,
  `clamp(16px,4.4vw,19px)`, 1.55, alinhados à esquerda e com padding final
  safe-area.
- **Órbita:** versos `width:56vw;left:24%`, `translateX(13vh)` (era 19vh) e
  disco `24vh` com margens centralizadas.
- **Relevo 3D:** linha ativa `clamp(24px,7vw,38px)`, profundidades reduzidas
  (20vh/−18vh/−26deg) e sombra de texto em 2 camadas com `!important`.
- **Palavra:** palavra ativa limitada a `clamp(40px,13vw,84px)` (era 12vh).
- Barra inferior: a base da Rodada 1 já dá `flex-wrap:wrap`; a v2 reduz
  gap/padding e fixa botões ≥42 px, garantindo quebrar em no máximo 2 fileiras
  sem estouro. O `#palco` é `overflow:hidden` e os versos distantes são
  ocultados pelo JS (`|d|>3`), sem scroll horizontal de página.

### Performance / modo leve
- `content-visibility:auto` + `contain-intrinsic-size` em `.linha-faixa`
  (58 px) e `#rankings .linha` (52 px) — regra mobile da v2.
- Mobile: `--blur:12px !important` e `backdrop-filter: blur(...) saturate(1.25)`
  (o desktop mantém `saturate(1.6)` e 24 px).
- **Modo leve (`html[data-lite="1"]`):** a v2 remove `backdrop-filter` de
  tudo, desliga a animação do disco e das letras do Palco, reduz o filtro do
  fundo do Palco e o `scroll-behavior`; o **complemento no `mobile.css`**
  troca os painéis por `background:var(--bg)` sólido (contraste após perder o
  blur) e reduz transições para `.12s`.
- **Detecção automática/manual (`desempenho.js`):** manual em
  `localStorage["visionmusic.efeitosLevs"]` (`"1"`/`"0"`) via checkbox; sem
  preferência manual, automático só em `max-width:860px` se
  `deviceMemory<=3` **ou** `hardwareConcurrency<=4` **ou**
  `navigator.connection.saveData`. `prefers-reduced-motion` tem bloco CSS
  próprio na v2 (animações/transições ~0).

### Seletores da Rodada 2 (resumo)
Na `mobile-v2.css`: `#tela-agora`, `#agora-fundo`, `#agora-cartao` (flex),
`#agora-capa`, `#letra`, `#letra-linhas(p/.cantando/.simples)`,
`#letra-aviso`, `#letra-online`, `#agora-titulo/artista`, `.comandos`,
`#agora-play`, `.volume`, `#palco`, `#palco-fundo`, `#palco-roda(p/.cantando)`,
`#palco.sem-tempo #palco-roda(p)`, `.modo-orbita … p/#palco-disco`,
`.modo-relevo … p/.cantando/.cantando span`,
`.modo-palavra … span.aceso`, `.palco-barra(button)`, `html[data-lite="1"] …`
e `@media (prefers-reduced-motion: reduce)`.
No complemento do `mobile.css`: `.topo button`, `@media (hover:none)` com
`:active`, `html/main/nav` overscroll, media de altura `520/430px` e
painéis/transições lite.

### Verificação desta rodada
- `for f in scripts/*.js; do node --check "$f"; done` → **todos os scripts
  OK** (19 no momento das minhas edições; 20 após o módulo paralelo
  `background-play.js`, que também passa no check). Inclui `desempenho.js` e
  os `palco.js`/`agora.js` editados.
- **Artefato paralelo:** além do `mobile-v2.css`, a sessão concorrente adicionou
  `scripts/background-play.js` (ponte de reprodução em segundo plano/notificação
  do APK via `Capacitor.Plugins.Playback`) e o linkou no `index.html`
  (linha 185). Revisei: é aditivo, só ativa com o plugin nativo, usa o mesmo
  `audio`/`estado` e clica nos botões existentes; **não conflita** com o loop
  do Palco nem com as mudanças desta rodada.
- Chaves balanceadas: `mobile.css` 102/102 e `mobile-v2.css` 52/52.
- IDs: 101 referências via `$()`/`getElementById`, **0 faltando** no HTML;
  `efeitos-leves` presente e `desempenho.js` é o primeiro `<script module>`.
- `index.html` continua linkando `mobile.css` (linha 13) e `mobile-v2.css`
  (linha 14); nenhum ID antigo foi removido.
- Conforme instruído, **nenhum browser foi executado nesta rodada**; a
  verificação visual com letras injetadas fica a cargo do controller.

### Decisões/riscos da Rodada 2
- O cartão do Agora virou tela cheia **só no mobile**; o cartão flutuante do
  desktop (largura/raio/sombra) permanece no `agora.css`.
- No lite, os painéis ficam sólidos (troca explícita de blur por contraste e
  GPU); o wallpaper some atrás dos painéis, mas os fundos de Agora/Palco
  preservam o verde em gradiente.
- A Órbita em retrato é o modo mais apertado: o disco foi reduzido e os versos
  contidos com `overflow:hidden`; pode haver clipe estético de versos muito
  distantes (eles já somem por opacidade/`hidden`). Recomenda-se olhar esse modo
  no smoke visual do controller.
- `content-visibility` pode alterar levemente a estimativa da barra de rolagem
  até as linhas serem renderizadas; é o comportamento esperado da propriedade.
