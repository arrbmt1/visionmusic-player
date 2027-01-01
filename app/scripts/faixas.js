// Componente de linha de faixa.
//
// A linha continua sendo o mesmo <button class="faixa"> com os mesmos 6
// <span> (o último ganha a classe extra `dur`), preservando a grade.
// O que muda é que o botão de tocar passa a ser irmão de um botão de ação
// (.acao-faixa) dentro de um wrapper .linha-faixa; o botão de ação fica
// invisível em repouso e só aparece no hover/foco (ver playlists.css).

import { tempo, span } from './util.js';

/**
 * Cria uma linha de faixa.
 *
 * @param {object} f Faixa do backend.
 * @param {number} n Posição na lista visível (0-based).
 * @param {object} opts
 * @param {boolean} opts.ativa Se a faixa é a que está tocando.
 * @param {boolean} opts.modoPlaylist Se a lista atual é uma playlist.
 * @param {Function} opts.aoTocar Chamado ao clicar na faixa.
 * @param {Function} opts.aoAcao Chamado ao clicar no botão de ação; recebe o botão.
 * @returns {HTMLDivElement}
 */
export function criarLinha(f, n, opts) {
  const linha = document.createElement('div');
  linha.className = 'linha-faixa';

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'faixa' + (opts.ativa ? ' ativa' : '');
  // Mesmos 6 spans, mesma ordem e classes do app original.
  botao.append(
    span('pos', n + 1),
    span('nome', f.titulo),
    span('', f.artista),
    span('num', f.kbps >= 32 ? f.kbps + ' kbps' : ''),
    span('num', f.bpm || ''),
    span('num dur', tempo(f.segundos)),
  );
  botao.addEventListener('click', () => opts.aoTocar());

  const acao = document.createElement('button');
  acao.type = 'button';
  acao.className = 'acao-faixa';
  if (opts.modoPlaylist) {
    acao.textContent = '✕';
    acao.title = 'Remover desta playlist';
    acao.setAttribute('aria-label', 'Remover desta playlist');
  } else {
    acao.textContent = '＋';
    acao.title = 'Adicionar à playlist';
    acao.setAttribute('aria-label', 'Adicionar à playlist');
  }
  acao.addEventListener('click', (e) => {
    e.stopPropagation();
    opts.aoAcao(acao);
  });

  linha.append(botao, acao);
  return linha;
}
