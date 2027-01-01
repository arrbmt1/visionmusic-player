// Navegação mobile: a lateral <nav> vira uma gaveta fora da tela, aberta
// pelo botão flutuante #menu-mobile e fechada pelo fundo #gaveta-fundo,
// por clique em um item de navegação ou por Escape.
//
// Este módulo NÃO altera nenhum comportamento do desktop: os elementos
// só existem/aparecem abaixo de 860px (ver mobile.css) e os listeners
// aqui são inofensivos com a gaveta fechada em telas largas.

import { $ } from './util.js';

let iniciado = false;

export function initMobile() {
  if (iniciado) return;
  const botao = $('menu-mobile');
  const fundo = $('gaveta-fundo');
  const nav = document.querySelector('#janela > nav') || document.querySelector('nav');
  if (!botao || !fundo || !nav) return;
  iniciado = true;

  const estaAberta = () => nav.classList.contains('aberta');

  const abrirGaveta = () => {
    // O login cobre a janela inteira no primeiro acesso; não deixe a
    // gaveta flutuar por cima do formulário.
    if ($('login') && !$('login').hidden) return;
    nav.classList.add('aberta');
    fundo.hidden = false;
    botao.setAttribute('aria-expanded', 'true');
    botao.setAttribute('aria-label', 'Fechar menu');
  };

  const fecharGaveta = () => {
    nav.classList.remove('aberta');
    fundo.hidden = true;
    botao.setAttribute('aria-expanded', 'false');
    botao.setAttribute('aria-label', 'Abrir menu');
  };

  const alternar = () => (estaAberta() ? fecharGaveta() : abrirGaveta());

  botao.addEventListener('click', alternar);
  fundo.addEventListener('click', fecharGaveta);

  // Clique em qualquer botão de navegação da gaveta fecha-a depois de um
  // curto delay (o diálogo de nova playlist, por exemplo, abre em seguida).
  // Controles de tema são <select>/<input> dentro de <label>, não botões;
  // os botões de janela do header ficam ocultos no mobile.
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !nav.contains(b)) return;
    if (b.closest('label') || b.closest('header')) return;
    // Itens de #listas, #verstats, #ver-palco, #nova-playlist, #abrir,
    // #sair-app e quaisquer outros botões da gaveta: todos encerram a navegação.
    setTimeout(fecharGaveta, 140);
  });

  // Escape fecha a gaveta apenas quando nenhuma outra camada modal está
  // aberta (diálogo de playlist, menu flutuante, Tocando agora, Palco ou
  // login). Os próprios módulos dessas camadas também tratam Escape.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !estaAberta()) return;
    const algumaCamadaAberta =
      !$('dialogo').hidden ||
      !$('menu-playlist').hidden ||
      !$('tela-agora').hidden ||
      !$('palco').hidden ||
      !$('login').hidden;
    if (algumaCamadaAberta) return;
    fecharGaveta();
  });

  // Se a tela girar/redimensionar para largura de desktop, recolhe a gaveta
  // para não deixar o fundo escuro preso.
  window.addEventListener('resize', () => {
    if (window.innerWidth > 860 && estaAberta()) fecharGaveta();
  });
}

// Auto-inicialização quando carregado como módulo ao final do body
// (módulos são deferred, então o DOM já está disponível).
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobile, { once: true });
  } else {
    initMobile();
  }
}
