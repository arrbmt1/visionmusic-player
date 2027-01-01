// Estatísticas de audição: tempo ouvido, contagem de reproduções (após
// 30s ou metade da duração) e rankings por música/artista, agregados por
// mês. Os dados continuam no localStorage.stats, no mesmo formato.

import { $, span } from './util.js';
import { audio, estado } from './estado.js';

export function initStats() {
  let dados = {};
  let faixa = null;
  let ultimo = 0;
  let ouvido = 0;
  let contou = false;
  let salvoEm = 0;

  try {
    dados = JSON.parse(localStorage.stats || '{}');
  } catch (e) {
    dados = {};
  }

  const main = document.querySelector('main');
  const mes = () => {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}`;
  };
  const salvar = () => {
    try {
      localStorage.stats = JSON.stringify(dados);
    } catch (e) {
      /* armazenamento indisponível */
    }
  };
  const novo = () => {
    ouvido = 0;
    contou = false;
    ultimo = audio.currentTime;
  };

  audio.addEventListener('loadedmetadata', () => {
    faixa = estado.fila[estado.indice];
    novo();
  });
  audio.addEventListener('ended', novo);
  audio.addEventListener('pause', salvar);
  audio.addEventListener('timeupdate', () => {
    const delta = audio.currentTime - ultimo;
    ultimo = audio.currentTime;
    if (!faixa || delta <= 0 || delta > 2) return;

    const m = (dados[mes()] ??= {});
    const r = (m[faixa.caminho] ??= {
      t: faixa.titulo,
      a: faixa.artista,
      s: 0,
      n: 0,
    });
    r.s += delta;
    ouvido += delta;

    // Conta uma reprodução após 30s ou metade da faixa (o que for menor).
    if (!contou && ouvido >= Math.min(30, audio.duration / 2)) {
      r.n++;
      contou = true;
    }
    if (Date.now() - salvoEm > 5000) {
      salvoEm = Date.now();
      salvar();
    }
  });

  const duracao = (s) =>
    s < 3600
      ? `${(s / 60) | 0} min`
      : `${(s / 3600) | 0} h ${((s % 3600) / 60) | 0} min`;

  function ranking(titulo, itens) {
    const h = document.createElement('h2');
    h.textContent = titulo;
    return [
      h,
      ...itens
        .sort((x, y) => y.n - x.n || y.s - x.s)
        .slice(0, 10)
        .map((r, k) => {
          const l = document.createElement('div');
          l.className = 'linha';
          l.append(
            span('num', k + 1),
            span('', r.nome),
            span('num', r.n + '×'),
            span('num', duracao(r.s)),
          );
          return l;
        }),
    ];
  }

  function mostrar() {
    const meses =
      $('periodo').value === 'mes'
        ? [dados[mes()] || {}]
        : Object.values(dados);
    const musicas = {};
    const artistas = {};
    let total = 0;
    let toques = 0;

    for (const m of meses)
      for (const [c, r] of Object.entries(m)) {
        total += r.s;
        toques += r.n;
        for (const [mapa, chave, nome] of [
          [musicas, c, `${r.t} · ${r.a}`],
          [artistas, r.a, r.a],
        ]) {
          const x = (mapa[chave] ??= { nome, n: 0, s: 0 });
          x.n += r.n;
          x.s += r.s;
        }
      }

    $('resumo').textContent = total
      ? `${duracao(total)} ouvidos · ${toques} reproduções`
      : 'Ainda sem dados. Toque uma música.';
    $('rankings').replaceChildren(
      ...(total
        ? [
            ...ranking('Músicas mais tocadas', Object.values(musicas)),
            ...ranking('Artistas mais ouvidos', Object.values(artistas)),
          ]
        : []),
    );
  }

  $('verstats').onclick = () => {
    main.classList.add('em-stats');
    $('stats').hidden = false;
    $('verstats').className = 'ativa';
    mostrar();
  };
  $('periodo').onchange = mostrar;

  // Clicar na navegação principal, em importar ou em nova playlist sai da tela de stats.
  for (const id of ['listas', 'abrir', 'nova-playlist'])
    $(id).addEventListener('click', () => {
      main.classList.remove('em-stats');
      $('stats').hidden = true;
      $('verstats').className = '';
    });
}
