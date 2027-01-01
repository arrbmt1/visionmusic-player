// Camada de acesso a dados/plataforma.
//
// Este é o ÚNICO módulo (junto com motor.js) que toca em
// window.__TAURI__, e apenas dentro de funções chamadas em tempo de
// execução (nunca no topo do módulo), para que os módulos de lógica pura
// possam ser importados pelos testes Node.
//
// Existem duas implementações com a MESMA superfície (mesmos nomes de
// método e mesmos formatos de retorno):
//   - tauriApi: comandos Rust via invoke (desktop original);
//   - mobileApi: biblioteca via MediaStore/seletor web e playlists no
//     localStorage (APK Capacitor / navegador).
// O objeto exportado `api` é uma das duas, escolhida na carga.

import { temTauri, TEMA_MOBILE } from './plataforma.js';
import {
  listarBiblioteca,
  importarMusicas,
} from './biblioteca-mobile.js';
import * as playlistsMobile from './playlists-mobile.js';

// ---------------------------------------------------------------------------
// Implementação Tauri (desktop) — comportamento original preservado.
// ---------------------------------------------------------------------------

const invoke = (comando, args) => window.__TAURI__.core.invoke(comando, args);

const tauriApi = {
  // Biblioteca / reprodução
  biblioteca: () => invoke('biblioteca'),
  importar: (dir) => invoke('importar', { dir }),
  ler: (caminho) => invoke('ler', { caminho }),
  capa: (caminho) => invoke('capa', { caminho }),
  tema: () => invoke('tema'),

  // Playlists (nomes de comando e chaves de args exatos do contrato)
  listarPlaylists: () => invoke('listar_playlists'),
  criarPlaylist: (nome) => invoke('criar_playlist', { nome }),
  renomearPlaylist: (id, nome) =>
    invoke('renomear_playlist', { id, nome }),
  excluirPlaylist: (id) => invoke('excluir_playlist', { id }),
  adicionarFaixa: (id, caminho) =>
    invoke('adicionar_faixa', { id, caminho }),
  removerFaixa: (id, caminho) =>
    invoke('remover_faixa', { id, caminho }),
};

// ---------------------------------------------------------------------------
// Implementação Mobile (Capacitor / navegador)
// ---------------------------------------------------------------------------

const mobileApi = {
  // No mobile a biblioteca é reconstruída via MediaStore (nativo) ou
  // arquivos da sessão (web); o scan é cacheado dentro do módulo.
  biblioteca: () => listarBiblioteca(),

  // Sem argumento `dir`: abre scan nativo ou seletor de arquivos.
  importar: () => importarMusicas(),

  // No mobile o fluxo de tocar usa a URL direta da faixa; estes dois
  // métodos (bytes via Rust) não devem ser chamados.
  ler: async () => {
    throw new Error('ler() não é usado no mobile: a faixa já tem URL.');
  },
  capa: async () => {
    throw new Error('capa() não é usado no mobile: a capa já tem URL.');
  },

  // O Rust devolve [vidroPadrao, vars]; o mobile usa o tema Floresta fixo.
  tema: async () => [false, TEMA_MOBILE],

  // Playlists no localStorage, mesmo formato/retorno do backend.
  listarPlaylists: () => playlistsMobile.listarPlaylists(),
  criarPlaylist: (nome) => playlistsMobile.criarPlaylist(nome),
  renomearPlaylist: (id, nome) =>
    playlistsMobile.renomearPlaylist(id, nome),
  excluirPlaylist: (id) => playlistsMobile.excluirPlaylist(id),
  adicionarFaixa: (id, caminho) =>
    playlistsMobile.adicionarFaixa(id, caminho),
  removerFaixa: (id, caminho) =>
    playlistsMobile.removerFaixa(id, caminho),
};

/** API única usada por todo o app. */
export const api = temTauri ? tauriApi : mobileApi;

/** Abre o seletor nativo de pastas (diálogo do Tauri). Só no desktop. */
export const escolherPasta = () =>
  window.__TAURI__.dialog.open({ directory: true });

/**
 * Janela atual (fechar/minimizar/maximizar). No mobile os botões de
 * janela ficam ocultos, mas o binding do main/login não pode quebrar:
 * devolvemos um stub seguro com as mesmas três funções.
 */
export const janelaAtual = () => {
  if (temTauri) return window.__TAURI__.window.getCurrentWindow();
  return {
    close() {},
    minimize() {},
    toggleMaximize() {},
  };
};
