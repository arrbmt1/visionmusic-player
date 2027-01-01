// Playlists no frontend: menu flutuante de "adicionar à playlist",
// diálogo de nome/confirmação (Promise), toasts e os fluxos de
// criar/renomear/excluir/adicionar/remover/tocar tudo.
//
// O módulo NÃO renderiza a lista de playlists da lateral (isso é do
// main.js), apenas reage a ações e pede re-render via deps.aoAlterar.

import { $ } from './util.js';
import { api } from './api.js';
import { estado } from './estado.js';

// Callbacks injetados pelo main.js (render e tocarTudo).
let deps = { aoAlterar: () => {}, tocarTudo: () => {} };

// Caminho da faixa pendente enquanto o menu de adicionar está aberto.
let caminhoPendente = null;
let ancoraAtual = null;

// Resolvedor do diálogo Promise atual e seu modo ('nome' | 'confirmar').
let dialogoResolver = null;
let dialogoModo = 'nome';

// Timers do toast.
let toastEntrada = 0;
let toastSaida = 0;

/** Feedback rápido no toast inferior. */
function toast(mensagem) {
  const el = $('toast');
  el.textContent = mensagem;
  el.hidden = false;
  // Força o estado inicial (opacidade 0) antes de adicionar a classe.
  void el.offsetWidth;
  el.classList.add('mostrar');
  clearTimeout(toastEntrada);
  clearTimeout(toastSaida);
  toastEntrada = setTimeout(() => {
    el.classList.remove('mostrar');
    toastSaida = setTimeout(() => {
      el.hidden = true;
    }, 180);
  }, 2400);
}

// ---------------------------------------------------------------------------
// Diálogo modal por Promise
// ---------------------------------------------------------------------------

function resolverDialogo(valor) {
  const resolver = dialogoResolver;
  dialogoResolver = null;
  $('dialogo').hidden = true;
  if (resolver) resolver(valor);
}

function mostrarErroDialogo(mensagem) {
  const msg = $('dialogo-msg');
  msg.textContent = mensagem;
  msg.hidden = false;
}

/** Pede um nome (criar/renomear). Resolve com o nome trimado ou null. */
function pedirNome(titulo, valor = '') {
  return new Promise((resolve) => {
    dialogoModo = 'nome';
    dialogoResolver = resolve;
    $('dialogo-titulo').textContent = titulo;
    const input = $('dialogo-input');
    input.hidden = false;
    input.value = valor;
    const msg = $('dialogo-msg');
    msg.hidden = true;
    msg.textContent = '';
    $('dialogo').hidden = false;
    input.focus();
    input.select();
  });
}

/** Pede confirmação (excluir). Resolve true/false. */
function confirmar(mensagem) {
  return new Promise((resolve) => {
    dialogoModo = 'confirmar';
    dialogoResolver = resolve;
    // A mensagem vai no título do cartão; o campo some.
    $('dialogo-titulo').textContent = mensagem;
    const input = $('dialogo-input');
    input.hidden = true;
    input.value = '';
    const msg = $('dialogo-msg');
    msg.hidden = true;
    msg.textContent = '';
    $('dialogo').hidden = false;
    $('dialogo-ok').focus();
  });
}

// ---------------------------------------------------------------------------
// Menu flutuante "Adicionar à playlist"
// ---------------------------------------------------------------------------

function fecharMenu() {
  $('menu-playlist').hidden = true;
  ancoraAtual = null;
}

/**
 * Abre o menu ancorado no botão de ação da linha.
 * @param {string} caminho Caminho absoluto da faixa.
 * @param {HTMLElement} ancoraEl Botão que originou o menu.
 */
export function abrirMenuAdicionar(caminho, ancoraEl) {
  caminhoPendente = caminho;
  ancoraAtual = ancoraEl;

  const itens = $('menu-itens');
  itens.replaceChildren(
    ...estado.playlists.map((p) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.dataset.id = p.id;
      const contida = p.faixas.includes(caminho);
      botao.textContent = p.nome + (contida ? ' ✓' : '');
      botao.title = p.nome;
      return botao;
    }),
  );

  const menu = $('menu-playlist');
  menu.hidden = false;

  // Posiciona abaixo/ acima do âncora, com clamp na viewport.
  const r = ancoraEl.getBoundingClientRect();
  const largura = menu.offsetWidth;
  const altura = menu.offsetHeight;
  const margem = 8;
  let left = r.left;
  let top = r.bottom + 4;
  if (left + largura > window.innerWidth - margem)
    left = Math.max(margem, window.innerWidth - largura - margem);
  if (top + altura > window.innerHeight - margem) {
    const acima = r.top - altura - 4;
    top = acima >= margem ? acima : Math.max(margem, window.innerHeight - altura - margem);
  }
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;
}

// ---------------------------------------------------------------------------
// Ações de playlist
// ---------------------------------------------------------------------------

/** Seleciona a playlist aberta (e limpa o filtro de pasta). */
function selecionar(id) {
  estado.playlistId = id;
  estado.pasta = '';
  fecharMenu();
  deps.aoAlterar();
}

/** Remove a faixa da playlist atualmente aberta; idempotente no backend. */
export async function removerDaAtual(caminho) {
  const playlist = estado.playlists.find((p) => p.id === estado.playlistId);
  if (!playlist) return;
  try {
    estado.playlists = await api.removerFaixa(playlist.id, caminho);
    deps.aoAlterar();
  } catch (e) {
    toast('Não foi possível remover: ' + e);
  }
}

/** Cria playlist a partir do botão lateral (sem faixa pendente). */
async function criarPelaLateral() {
  const nome = await pedirNome('Nova playlist');
  if (nome == null) return;
  try {
    const lista = await api.criarPlaylist(nome);
    estado.playlists = lista;
    const nova = lista[lista.length - 1];
    $('busca').value = '';
    selecionar(nova.id);
  } catch (e) {
    toast('Não foi possível criar a playlist: ' + e);
  }
}

/** Cria playlist pelo menu de adicionar e já inclui a faixa pendente. */
async function criarPeloMenu() {
  const caminho = caminhoPendente;
  fecharMenu();
  const nome = await pedirNome('Nova playlist');
  if (nome == null) return;
  try {
    let lista = await api.criarPlaylist(nome);
    const nova = lista[lista.length - 1];
    if (caminho) lista = await api.adicionarFaixa(nova.id, caminho);
    estado.playlists = lista;
    $('busca').value = '';
    selecionar(nova.id);
    toast(`“${nova.nome}” criada e faixa adicionada.`);
  } catch (e) {
    toast('Não foi possível criar a playlist: ' + e);
  }
}

async function renomearAtual() {
  const playlist = estado.playlists.find((p) => p.id === estado.playlistId);
  if (!playlist) return;
  const nome = await pedirNome('Renomear playlist', playlist.nome);
  if (nome == null) return;
  try {
    estado.playlists = await api.renomearPlaylist(playlist.id, nome);
    deps.aoAlterar();
  } catch (e) {
    toast('Não foi possível renomear: ' + e);
  }
}

async function excluirAtual() {
  const playlist = estado.playlists.find((p) => p.id === estado.playlistId);
  if (!playlist) return;
  const ok = await confirmar(
    `Excluir a playlist "${playlist.nome}"? As músicas não são apagadas da biblioteca.`,
  );
  if (!ok) return;
  try {
    estado.playlists = await api.excluirPlaylist(playlist.id);
    estado.playlistId = null;
    deps.aoAlterar();
    toast('Playlist excluída.');
  } catch (e) {
    toast('Não foi possível excluir: ' + e);
  }
}

// ---------------------------------------------------------------------------
// Inicialização (uma única vez)
// ---------------------------------------------------------------------------

export function initPlaylists(callbacks) {
  deps = callbacks;

  // Botões da fileira de ações da playlist aberta.
  $('nova-playlist').addEventListener('click', criarPelaLateral);
  $('tocar-playlist').addEventListener('click', () => deps.tocarTudo());
  $('renomear-playlist').addEventListener('click', renomearAtual);
  $('excluir-playlist').addEventListener('click', excluirAtual);

  // Delegação dos itens do menu (um botão por playlist).
  $('menu-itens').addEventListener('click', async (e) => {
    const botao = e.target.closest('button[data-id]');
    if (!botao) return;
    const id = botao.dataset.id;
    const caminho = caminhoPendente;
    // Se a playlist já contém a faixa, não há escrita a fazer: apenas
    // fecha o menu e dá feedback correto (a operação do backend é idempotente,
    // mas chamá-la aqui geraria um toast de "adicionada" enganoso).
    const ja = estado.playlists.find((p) => p.id === id && p.faixas.includes(caminho));
    fecharMenu();
    if (!caminho) return;
    if (ja) {
      toast(`“${ja.nome}” já continha esta música.`);
      return;
    }
    try {
      const lista = await api.adicionarFaixa(id, caminho);
      estado.playlists = lista;
      const playlist = lista.find((p) => p.id === id);
      toast(`Adicionada a “${playlist ? playlist.nome : 'playlist'}”.`);
      deps.aoAlterar();
    } catch (err) {
      toast('Não foi possível adicionar: ' + err);
    }
  });
  $('menu-nova').addEventListener('click', criarPeloMenu);

  // Diálogo: submit, cancelar, clique no fundo.
  $('dialogo-cartao').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!dialogoResolver) return;
    if (dialogoModo === 'nome') {
      const nome = $('dialogo-input').value.trim();
      if (!nome) {
        mostrarErroDialogo('Dê um nome para a playlist.');
        return;
      }
      if ([...nome].length > 80) {
        mostrarErroDialogo('Nome muito longo (máximo 80 caracteres).');
        return;
      }
      resolverDialogo(nome);
    } else {
      resolverDialogo(true);
    }
  });
  $('dialogo-cancelar').addEventListener('click', () =>
    resolverDialogo(dialogoModo === 'confirmar' ? false : null),
  );
  $('dialogo').addEventListener('click', (e) => {
    if (e.target === $('dialogo'))
      resolverDialogo(dialogoModo === 'confirmar' ? false : null);
  });

  // Fechar menu/diálogo com Esc.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('dialogo').hidden) {
      resolverDialogo(dialogoModo === 'confirmar' ? false : null);
    } else if (!$('menu-playlist').hidden) {
      fecharMenu();
    }
  });

  // Fechar o menu ao clicar fora.
  document.addEventListener('pointerdown', (e) => {
    const menu = $('menu-playlist');
    if (menu.hidden) return;
    if (menu.contains(e.target)) return;
    if (ancoraAtual && ancoraAtual.contains(e.target)) return;
    fecharMenu();
  });

  // Fechar o menu ao rolar qualquer área (captura pega scroll de filhos).
  document.addEventListener(
    'scroll',
    (e) => {
      const menu = $('menu-playlist');
      if (menu.hidden) return;
      if (e.target === menu || menu.contains(e.target)) return;
      fecharMenu();
    },
    true,
  );
}
