import { Motor } from './motor.js';
import { temTauri } from './plataforma.js';
// Estado compartilhado do player.
// Um único objeto `estado` é a fonte de verdade da UI; o elemento de áudio
// também é um singleton compartilhado (stats e controles usam o mesmo).

// Desktop/Tauri: o Motor imita a superfície do <audio> mas quem toca é o
// Rust (som.rs). Mobile/navegador: usamos o HTMLAudioElement nativo do
// WebView, que tem a mesma superfície (src, play, pause, currentTime,
// volume, duration, paused, ended e os mesmos eventos).
// Em ambiente Node (testes de lógica) não existe window/Audio: fica null.
export const audio = temTauri
  ? new Motor()
  : typeof window !== 'undefined'
    ? new Audio()
    : null;

export const estado = {
  todas: [],        // Faixa[] do backend (biblioteca completa)
  visiveis: [],     // Faixa[] após filtro de pasta/playlist + busca
  fila: [],         // Faixa[] da fila atual
  original: [],     // Faixa[] antes do shuffle (para reembaralhar)
  indice: -1,       // índice atual em fila (era `i`)
  url: '',          // ObjectURL do áudio atual
  capaUrl: '',      // URL da capa atual (ObjectURL no desktop; https/blob no mobile)
  capaUri: '',      // URI original (content://) da capa no Android, para a notificacao
  pedido: 0,        // guard de race de carregamento (era `pedido`)
  arrastando: false, // usuário arrastando o scrub?
  pasta: '',        // filtro de pasta atual (era `lista`); '' = Todas
  playlistId: null, // id da playlist aberta; null = visão de biblioteca/pasta
  playlists: [],    // Playlist[] do backend
  aleatorio: false, // modo aleatório ligado?
  repetir: 0,       // 0 = não, 1 = tudo, 2 = uma
};
