// Tema do app: papel de parede, modo claro/escuro/automático, cor de
// destaque, densidade e transparência (vidro). Toda a lógica foi movida
// do app.js original; a única troca é invoke('tema') -> api.tema().

import { $ } from './util.js';
import { api } from './api.js';

export function initTema() {
  const root = document.documentElement;
  let cfg = {};
  try {
    cfg = JSON.parse(localStorage.tema || '{}');
  } catch (e) {
    /* tema inválido: usa o padrão */
  }
  let base = {};
  let vidroPadrao = false;

  const sistemaClaro = matchMedia('(prefers-color-scheme: light)');
  sistemaClaro.onchange = () => aplicar();

  $('tema').onchange = (e) => {
    cfg.parede = e.target.value;
    delete cfg.accent;
    aplicar();
  };
  $('modo').onchange = (e) => {
    cfg.modo = e.target.value;
    delete cfg.accent;
    aplicar();
  };

  function aplicar() {
    for (const [k, v] of Object.entries(base)) root.style.setProperty(k, v);
    const parede = cfg.parede || 'floresta';
    const modo = cfg.modo || 'escuro';
    const claro =
      modo === 'claro' || (modo === 'auto' && sistemaClaro.matches);
    root.dataset.wall = parede;
    root.dataset.mode = claro ? 'claro' : 'escuro';

    // Variáveis que o tema do sistema pode sobrescrever são soltas antes
    // de reaplicar o que o usuário escolheu.
    const soltar = [];
    if (parede !== 'floresta')
      soltar.push('--bg', '--bg-glass', '--accent');
    if (claro)
      soltar.push(
        '--bg',
        '--bg-glass',
        '--accent',
        '--fg',
        '--fg-muted',
        '--line',
        '--hover',
        '--bg-side',
        '--side-glass',
      );
    soltar.forEach((k) => root.style.removeProperty(k));

    $('tema').value = parede;
    $('modo').value = modo;
    if (cfg.accent) root.style.setProperty('--accent', cfg.accent);

    root.dataset.density = cfg.densidade || 'compacta';
    if (cfg.densidade === 'ampla')
      root.style.setProperty('--row', `calc(${base['--row']} * 1.25)`);

    const vidro = cfg.vidro ?? vidroPadrao;
    root.classList.toggle('vidro', vidro);

    $('accent').value =
      cfg.accent ||
      getComputedStyle(root).getPropertyValue('--accent').trim();
    $('densidade').value = root.dataset.density;
    $('vidro').checked = vidro;

    try {
      localStorage.tema = JSON.stringify(cfg);
    } catch (e) {
      /* armazenamento indisponível */
    }
  }

  // O backend informa as variáveis do tema nativo (Linux) e se o vidro é padrão.
  api
    .tema()
    .then(([v, vars]) => {
      vidroPadrao = v;
      base = Object.fromEntries(vars);
      aplicar();
    });

  $('accent').oninput = (e) => {
    cfg.accent = e.target.value;
    aplicar();
  };
  $('densidade').onchange = (e) => {
    cfg.densidade = e.target.value;
    aplicar();
  };
  $('vidro').onchange = (e) => {
    cfg.vidro = e.target.checked;
    aplicar();
  };
}
