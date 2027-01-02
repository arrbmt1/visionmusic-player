// VisionMusic — orquestrador principal.
//
// Mantém o comportamento do app.js original (fila, shuffle, repetir,
// scrub, volume, janela, importação) e integra as playlists. O estado
// compartilhado fica em estado.js; a lógica pura em biblioteca.js;
// as ações de playlist em playlists.js.

import { $, tempo, span } from './util.js';
import { audio, estado } from './estado.js';
import { api, escolherPasta, janelaAtual } from './api.js';
import { temTauri } from './plataforma.js';
import {
  dePasta,
  buscar,
  indicePorCaminho,
  resolverPlaylist,
  montarFila,
} from './biblioteca.js';
import { initTema } from './tema.js';
import { initLogin } from './login.js';
import { initStats } from './stats.js';
import { criarLinha } from './faixas.js';
import {
  initPlaylists,
  abrirMenuAdicionar,
  removerDaAtual,
} from './playlists.js';

// ---------------------------------------------------------------------------
// Fila e reprodução
// ---------------------------------------------------------------------------

/**
 * Monta uma fila a partir de `faixas` e do índice `n`, aplicando ou não
 * o aleatório. Atualiza o estado e retorna o índice inicial na fila.
 */
function iniciarFila(faixas, n) {
  const r = montarFila(faixas, n, estado.aleatorio);
  estado.original = r.original;
  estado.fila = r.fila;
  return r.indice;
}

/**
 * Toca a faixa `n` da fila atual, com guard de corrida (pedido).
 *
 * Desktop/Tauri: lê os bytes do áudio e da capa via comandos Rust e cria
 * ObjectURLs (o Motor do estado.js é quem manda o Rust tocar).
 * Mobile: `f.caminho` já é uma URL reproduzível (https://localhost/
 * _capacitor_file_/... no APK ou blob: no navegador) e `f.capa`, quando
 * existe, também; basta atribuir diretamente ao <audio> nativo.
 */
async function tocar(n) {
  if (!estado.fila[n]) return;
  const meu = ++estado.pedido;
  const f = estado.fila[n];
  estado.indice = n;
  render();
  audio.pause();
  $('agora').textContent = `${f.titulo} · ${f.artista}`;

  if (!temTauri) {
    try {
      // A capa mobile já é URL (nunca um ObjectURL criado aqui), então
      // não passa por revokeObjectURL.
      estado.capaUrl = f.capa || '';
      // URI content:// original para a capa da notificacao/MediaSession.
      estado.capaUri = f.capaUri
        || (typeof f.capa === 'string' && /^(content|file):\/\//.test(f.capa) ? f.capa : '')
        || '';
      $('capa').style.backgroundImage = estado.capaUrl
        ? `url("${estado.capaUrl}")`
        : '';
      $('capa').textContent = estado.capaUrl ? '' : '♪';
      audio.src = f.caminho;
      await audio.play();
    } catch (e) {
      if (meu === estado.pedido)
        $('agora').textContent = 'Não foi possível tocar: ' + e;
    }
    return;
  }

  try {
    const capa = await api.capa(f.caminho);
    if (meu !== estado.pedido) return; // outra troca aconteceu
    estado.capaUri = ''; // desktop/Tauri nao usa a notificacao Android
    URL.revokeObjectURL(estado.capaUrl);
    estado.capaUrl = capa.byteLength
      ? URL.createObjectURL(new Blob([capa]))
      : '';
    $('capa').style.backgroundImage = estado.capaUrl
      ? `url("${estado.capaUrl}")`
      : '';
    $('capa').textContent = estado.capaUrl ? '' : '♪';
    audio.duracaoPrevista = f.segundos;
    audio.src = f.caminho;
    await audio.play();
  } catch (e) {
    if (meu === estado.pedido)
      $('agora').textContent = 'Não foi possível tocar: ' + e;
  }
}

/**
 * Reset completo da biblioteca (usado após importar): troca todas as
 * faixas, derruba a fila/playlists abertas e limpa a busca.
 */
function mostrar(faixas) {
  estado.todas = faixas;
  estado.pedido++;
  audio.pause();
  audio.removeAttribute('src');
  // No <audio> nativo, removeAttribute('src') não dispara o algoritmo de
  // carga; load() garante o reset (o Motor do Tauri não tem load — optional).
  audio.load?.();
  estado.fila = [];
  estado.original = [];
  estado.indice = -1;
  estado.pasta = '';
  estado.playlistId = null;
  $('busca').value = '';
  $('agora').textContent = 'Nada tocando';
  $('aviso').textContent = 'Sua biblioteca está vazia.';
  render();
}

/**
 * Carga inicial da biblioteca SEM resetar a visão: o scan das 228
 * faixas pode demorar, e o usuário já pode ter aberto uma playlist
 * enquanto o playlists.json carregava.
 */
async function carregarBiblioteca() {
  try {
    estado.todas = await api.biblioteca();
    render();
  } catch (e) {
    $('aviso').textContent = 'Erro ao ler a biblioteca: ' + e;
  }
}

/**
 * Importa músicas.
 * Desktop/Tauri: abre o diálogo de pasta e importa o diretório escolhido.
 * Mobile: dispara o scan nativo (MusicFolder) ou o seletor de arquivos.
 */
async function abrir() {
  const botao = $('abrir');
  const textoOriginal = botao.textContent;
  botao.disabled = $('abrir2').disabled = true;
  botao.textContent = 'Importando…';
  try {
    let faixas;
    if (temTauri) {
      const dir = await escolherPasta();
      if (!dir) return; // diálogo cancelado
      faixas = await api.importar(dir);
      mostrar(faixas);
    } else {
      faixas = await api.importar();
      // No web, cancelar o seletor devolve [] (ou null→[]): não trocamos
      // uma biblioteca já carregada por uma lista vazia. Um scan nativo
      // legítimo sem músicas também cai aqui, mas o boot já teria a mesma
      // lista; mostrar([]) é seguro no primeiro uso.
      if (Array.isArray(faixas) && faixas.length) mostrar(faixas);
      else if (faixas && faixas.length === 0 && estado.todas.length === 0)
        render();
    }
  } catch (e) {
    const msg = e?.message ? e.message : String(e);
    $('agora').textContent = $('aviso').textContent =
      'Erro ao importar: ' + msg;
  } finally {
    botao.disabled = $('abrir2').disabled = false;
    botao.textContent = textoOriginal || 'Importar pasta…';
  }
}

/** Toca a playlist inteira (ignora busca), a partir da primeira faixa. */
function tocarTudo() {
  const playlist = estado.playlists.find(
    (p) => p.id === estado.playlistId,
  );
  if (!playlist || !playlist.faixas.length) return;
  const faixas = resolverPlaylist(
    playlist,
    indicePorCaminho(estado.todas),
  );
  if (!faixas.length) return;
  const i = iniciarFila(faixas, 0);
  tocar(i);
}

// ---------------------------------------------------------------------------
// Renderização
// ---------------------------------------------------------------------------

/** Monta os botões de pastas + playlists da lateral. */
function renderListas() {
  const botoes = [];

  // "Todas as músicas" (filtro de pasta vazio).
  const todas = document.createElement('button');
  todas.type = 'button';
  todas.dataset.tipo = 'pasta';
  todas.dataset.pasta = '';
  todas.textContent = 'Todas as músicas';
  todas.title = 'Todas as músicas';
  if (!estado.playlistId && !estado.pasta) todas.className = 'ativa';
  botoes.push(todas);

  // Pastas únicas na mesma ordem do original.
  const pastas = [...new Set(estado.todas.map((f) => f.pasta))];
  for (const p of pastas) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.tipo = 'pasta';
    b.dataset.pasta = p;
    b.textContent = p;
    b.title = p;
    if (!estado.playlistId && estado.pasta === p) b.className = 'ativa';
    botoes.push(b);
  }

  // Playlists (com divisor e contagem).
  if (estado.playlists.length) {
    const divisor = document.createElement('div');
    divisor.className = 'divisor-listas';
    botoes.push(divisor);

    for (const pl of estado.playlists) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.tipo = 'playlist';
      b.dataset.id = pl.id;
      b.title = pl.nome;
      if (estado.playlistId === pl.id) b.className = 'ativa';

      const nome = document.createElement('span');
      nome.className = 'nome-playlist';
      nome.textContent = pl.nome;
      const contagem = document.createElement('span');
      contagem.className = 'contagem';
      contagem.textContent = String(pl.faixas.length);

      b.append(nome, contagem);
      botoes.push(b);
    }
  }

  // O botão #nova-playlist é estático no HTML e não é recriado aqui.
  $('listas').replaceChildren(...botoes);
}

function render() {
  const playlistAtual =
    estado.playlists.find((p) => p.id === estado.playlistId) || null;

  // Base da lista: playlist resolvida na ordem salva, ou pasta/biblioteca.
  const base = playlistAtual
    ? resolverPlaylist(playlistAtual, indicePorCaminho(estado.todas))
    : dePasta(estado.todas, estado.pasta);

  estado.visiveis = buscar(base, $('busca').value);

  $('vazia').hidden = estado.todas.length > 0;
  $('conteudo').hidden = estado.todas.length === 0;

  $('titulo').textContent = playlistAtual
    ? playlistAtual.nome
    : estado.pasta || 'Todas as músicas';

  $('acoes-playlist').hidden = !playlistAtual;

  // Linhas de faixa.
  const faixasEl = $('faixas');
  if (estado.visiveis.length) {
    faixasEl.replaceChildren(
      ...estado.visiveis.map((f, n) =>
        criarLinha(f, n, {
          ativa: estado.fila[estado.indice] === f,
          modoPlaylist: !!playlistAtual,
          aoTocar: () => {
            const i = iniciarFila(estado.visiveis, n);
            tocar(i);
          },
          aoAcao: (botaoAcao) =>
            playlistAtual
              ? removerDaAtual(f.caminho)
              : abrirMenuAdicionar(f.caminho, botaoAcao),
        }),
      ),
    );
  } else if (estado.todas.length) {
    // Mensagens de lista vazia, na prioridade do contrato.
    let mensagem = 'Nenhum resultado.';
    if (playlistAtual) {
      const termo = $('busca').value.trim();
      if (playlistAtual.faixas.length === 0)
        mensagem =
          'Playlist vazia. Passe o mouse sobre uma música e toque em ＋ para adicionar.';
      else if (termo) mensagem = 'Nenhum resultado na busca.';
      else
        mensagem =
          'Algumas músicas desta playlist não foram encontradas na biblioteca.';
    }
    faixasEl.replaceChildren(span('num', mensagem));
  } else {
    faixasEl.replaceChildren();
  }

  renderListas();

  // Próximas da fila (até 20).
  $('proximas').replaceChildren(
    ...estado.fila
      .slice(estado.indice + 1, estado.indice + 21)
      .map((f) =>
        Object.assign(document.createElement('li'), {
          textContent: f.titulo,
        }),
      ),
  );
}

// ---------------------------------------------------------------------------
// Controles de transporte, busca, volume e janela
// ---------------------------------------------------------------------------

function wireControles() {
  $('abrir').onclick = $('abrir2').onclick = abrir;

  $('ant').onclick = () => tocar(estado.indice - 1);
  $('prox').onclick = () =>
    tocar(
      estado.repetir && estado.indice === estado.fila.length - 1
        ? 0
        : estado.indice + 1,
    );

  audio.onended = () => {
    if (estado.repetir === 2) {
      audio.currentTime = 0;
      audio.play();
    } else if (estado.indice < estado.fila.length - 1) {
      tocar(estado.indice + 1);
    } else if (estado.repetir === 1) {
      tocar(0);
    }
  };

  $('busca').oninput = render;

  // Delegação única da lateral (os botões são recriados a cada render,
  // mas o elemento #listas permanece; o listener vive aqui).
  $('listas').addEventListener('click', (e) => {
    const botao = e.target.closest('button[data-tipo]');
    if (!botao) return;
    if (botao.dataset.tipo === 'pasta') {
      estado.pasta = botao.dataset.pasta || '';
      estado.playlistId = null;
      render();
    } else if (botao.dataset.tipo === 'playlist') {
      estado.playlistId = botao.dataset.id;
      estado.pasta = '';
      render();
    }
  });

  $('alea').onclick = () => {
    estado.aleatorio = !estado.aleatorio;
    $('alea').classList.toggle('ligado', estado.aleatorio);
    $('alea').setAttribute('aria-pressed', estado.aleatorio);
    if (estado.indice >= 0) {
      const atual = estado.fila[estado.indice];
      estado.indice = iniciarFila(
        estado.original,
        estado.original.indexOf(atual),
      );
      render();
    }
  };

  $('rep').onclick = () => {
    estado.repetir = (estado.repetir + 1) % 3;
    $('rep').textContent =
      'Repetir: ' + ['não', 'tudo', 'uma'][estado.repetir];
    $('rep').classList.toggle('ligado', estado.repetir > 0);
  };

  $('play').onclick = () => {
    if (estado.indice < 0)
      return tocar(
        iniciarFila(
          estado.visiveis,
          estado.aleatorio
            ? (Math.random() * estado.visiveis.length) | 0
            : 0,
        ),
      );
    audio.paused ? audio.play() : audio.pause();
  };

  audio.onplay = () => ($('play').textContent = '⏸');
  audio.onpause = () => ($('play').textContent = '▶');
  audio.onloadedmetadata = () => {
    $('scrub').disabled = false;
    $('dur').textContent = tempo(audio.duration);
  };
  // O WebKit às vezes só informa a duração depois dos metadados.
  audio.ondurationchange = () => {
    if (Number.isFinite(audio.duration)) $('dur').textContent = tempo(audio.duration);
  };
  audio.ontimeupdate = () => {
    if (estado.arrastando) return;
    $('t').textContent = tempo(audio.currentTime);
    $('scrub').value =
      (audio.currentTime / audio.duration) * 1000 || 0;
  };
  $('scrub').oninput = (e) => {
    estado.arrastando = true;
    $('t').textContent =
      tempo((e.target.value / 1000) * audio.duration || 0);
  };
  $('scrub').onchange = (e) => {
    estado.arrastando = false;
    if (audio.duration)
      audio.currentTime = (e.target.value / 1000) * audio.duration;
  };

  $('volume').oninput = (e) => (audio.volume = +e.target.value);
  audio.volume = 0.8;

  $('verfila').onclick = () =>
    ($('fila').hidden = !$('fila').hidden);
}

function wireJanela() {
  const win = janelaAtual();
  $('fechar').onclick = () => win.close();
  $('mini').onclick = () => win.minimize();
  $('maxi').onclick = () => win.toggleMaximize();
}

// ---------------------------------------------------------------------------
// Boot — ordem fixa conforme o plano
// ---------------------------------------------------------------------------

function boot() {
  initLogin();
  initTema();
  initStats();
  initPlaylists({ aoAlterar: render, tocarTudo });
  wireControles();
  wireJanela();
  render();
  carregarBiblioteca();
  api
    .listarPlaylists()
    .then((lista) => {
      estado.playlists = lista;
      render();
    })
    .catch(() => {
      /* sem playlists ou arquivo inacessível: segue com lista vazia */
    });
}

boot();
