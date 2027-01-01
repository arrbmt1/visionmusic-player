// Reproducao em segundo plano no APK Android (Capacitor).
//
// No navegador/Tauri este modulo nao faz nada (so existe ponte nativa no APK).
// No APK ele:
//   1) sobe o servico de primeiro plano + notificacao de midia no primeiro play;
//   2) envia titulo/artista/estado tocando para a notificacao e a MediaSession;
//   3) recebe os comandos da notificacao ("play","pause","prox","ant") e aciona
//      os MESMOS botoes do player, reaproveitando toda a logica de fila.

import { audio, estado } from './estado.js';

const Playback =
  (typeof window !== 'undefined' &&
    window.Capacitor &&
    window.Capacitor.Plugins &&
    window.Capacitor.Plugins.Playback) ||
  null;

if (Playback && audio) {
  let iniciado = false;
  let ultimoEnvio = 0;

  const faixaAtual = () =>
    (estado && estado.fila && estado.fila[estado.indice]) || null;

  const estaTocando = () =>
    !!audio && !audio.paused && !audio.ended && audio.readyState > 2;

  function sincronizar(forcar) {
    try {
      const agora = Date.now();
      if (!forcar && agora - ultimoEnvio < 400) return;
      ultimoEnvio = agora;
      const f = faixaAtual();
      Playback.atualizar({
        titulo: (f && f.titulo) || 'VisionMusic',
        artista: (f && f.artista) || '',
        tocando: estaTocando(),
      }).catch(() => {});
    } catch (e) {
      /* ponte indisponivel: segue sem notificacao */
    }
  }

  async function iniciarServico() {
    if (iniciado) return;
    iniciado = true;
    try {
      await Playback.iniciar({
        titulo: (faixaAtual() || {}).titulo || 'VisionMusic',
        artista: (faixaAtual() || {}).artista || '',
        tocando: true,
      });
    } catch (e) {
      iniciado = false; // tenta de novo no proximo play
    }
  }

  // Sobe o servico no primeiro play (gesto do usuario) e mantem estado.
  audio.addEventListener('play', () => {
    iniciarServico().then(() => sincronizar(true));
  });
  audio.addEventListener('playing', () => sincronizar(true));
  audio.addEventListener('pause', () => sincronizar(true));
  audio.addEventListener('ended', () => sincronizar(true));
  audio.addEventListener('loadedmetadata', () => sincronizar(true));
  // Algumas trocas de faixa disparam timeupdate antes de loadedmetadata.
  audio.addEventListener('timeupdate', () => {
    if (Date.now() - ultimoEnvio > 5000) sincronizar(false);
  });

  // Comandos vindos da notificacao / MediaSession.
  Playback.addListener('acao', (dados) => {
    const acao = dados && dados.acao;
    const clicar = (id) => {
      const b = document.getElementById(id);
      if (b) b.click();
    };
    if (acao === 'play') {
      if (audio.paused) clicar('play');
    } else if (acao === 'pause') {
      if (!audio.paused) clicar('play');
    } else if (acao === 'prox') {
      clicar('prox');
    } else if (acao === 'ant') {
      clicar('ant');
    }
  });

  // Se o app abrir com audio ja ativo (raro), garante o servico.
  if (!audio.paused) iniciarServico().then(() => sincronizar(true));
}
