// Palco: a letra numa roda 3D, com karaokê, repetição de trecho e ajuste de tempo.
import { $ } from './util.js';
import { audio, estado } from './estado.js';
import { interpretar } from './agora.js';

const palco = $('palco');
let faixa = null, linhas = [], atual = -1, espiando = 0, voltar = 0, ajuste = 0, trecho = -1;
// Estado do loop de karaokê em requestAnimationFrame: ele só fica ativo com
// o Palco visível e a aba em primeiro plano (economia de CPU/bateria).
let loopAtivo = false;
let frameId = 0;

const faixaAtual = () => estado.fila[estado.indice];
const guardado = (chave) => { try { return localStorage[chave] || ''; } catch (e) { return ''; } };
const guardar = (chave, valor) => { try { localStorage[chave] = valor; } catch (e) { /* sem armazenamento */ } };
const sincronizada = () => linhas.length > 0 && linhas[0].t !== null;

function montar(texto) {
  linhas = texto ? interpretar(texto) : [];
  atual = -1; espiando = 0; trecho = -1;
  $('palco-trecho').classList.remove('ligado');
  palco.classList.toggle('sem-tempo', !sincronizada());
  $('palco-roda').replaceChildren(...linhas.map((l, n) => {
    const p = document.createElement('p');
    for (const [k, palavra] of l.texto.split(' ').entries()) {
      const s = document.createElement('span');
      s.textContent = palavra + ' ';
      s.style.setProperty('--w', k);
      p.append(s);
    }
    if (l.t !== null) p.onclick = () => { audio.currentTime = Math.max(0, l.t + ajuste); espiando = 0; audio.play(); if (trecho >= 0) trecho = n; };
    return p;
  }));
  $('palco-vazio').hidden = linhas.length > 0;
}

async function carregar() {
  faixa = faixaAtual();
  $('palco-nome').textContent = faixa ? `${faixa.titulo} · ${faixa.artista}` : 'Toque uma música';
  $('palco-fundo').style.backgroundImage = estado.capaUrl ? `url("${estado.capaUrl}")` : '';
  $('palco-aviso').textContent = 'Sem letra para esta música.';
  montar('');
  if (!faixa) return;
  const f = faixa;
  ajuste = +guardado('ajuste:' + f.caminho) || 0;
  mostrarAjuste();
  let texto = '';
  try { texto = await window.__TAURI__.core.invoke('letra', { caminho: f.caminho }); } catch (e) { /* sem letra local */ }
  if (f === faixa) montar(texto || guardado('letra:' + f.caminho));
}

/** Só a pedido: envia título e artista ao LRCLIB. */
async function procurar() {
  const f = faixa;
  if (!f) return;
  $('palco-aviso').textContent = 'Buscando…';
  try {
    const q = new URLSearchParams({ track_name: f.titulo, artist_name: f.artista });
    const lista = await (await fetch('https://lrclib.net/api/search?' + q)).json();
    const perto = lista.filter((x) => Math.abs(x.duration - f.segundos) <= 5);
    const achada = perto.find((x) => x.syncedLyrics) || perto.find((x) => x.plainLyrics);
    if (f !== faixa) return;
    if (!achada) { $('palco-aviso').textContent = 'Nenhuma letra encontrada.'; return; }
    const texto = achada.syncedLyrics || achada.plainLyrics;
    guardar('letra:' + f.caminho, texto);
    montar(texto);
  } catch (e) {
    $('palco-aviso').textContent = 'Não foi possível buscar. Verifique a internet.';
  }
}

function quadro() {
  // Palco fechado ou aba em segundo plano: NÃO reagenda (o loop para de
  // consumir CPU). iniciarLoop()/visibilitychange o religam.
  if (!loopAtivo || palco.hidden || document.hidden) {
    loopAtivo = false;
    frameId = 0;
    return;
  }
  frameId = requestAnimationFrame(quadro);
  if (faixaAtual() !== faixa) { carregar(); return; }
  if (!sincronizada()) return;
  let agora = audio.currentTime - ajuste;
  const fim = (n) => linhas[n + 1]?.t ?? audio.duration;
  if (trecho >= 0 && (agora >= fim(trecho) - 0.05 || audio.ended)) {
    audio.currentTime = Math.max(0, linhas[trecho].t + ajuste);
    agora = linhas[trecho].t;
  }
  let n = -1;
  while (n + 1 < linhas.length && linhas[n + 1].t <= agora) n++;
  atual = n;
  const centro = Math.max(0, n) + espiando;
  const parte = n < 0 ? 0 : (agora - linhas[n].t) / Math.max(0.5, fim(n) - linhas[n].t);
  [...$('palco-roda').children].forEach((p, k) => {
    const d = k - centro;
    p.style.setProperty('--d', d);
    p.style.setProperty('--longe', Math.abs(d));
    p.hidden = Math.abs(d) > 3;
    p.classList.toggle('cantando', k === n);
    if (p.hidden) return;
    const total = linhas[k].texto.length || 1;
    let antes = 0;
    for (const s of p.children) {
      s.classList.toggle('aceso', k === n && antes / total < parte);
      antes += s.textContent.length;
    }
  });
}

/** Liga o loop do Palco uma única vez (evita vários rAFs concorrentes). */
function iniciarLoop() {
  if (loopAtivo || palco.hidden || document.hidden) return;
  loopAtivo = true;
  if (!frameId) frameId = requestAnimationFrame(quadro);
}

/** Para o loop e cancela o quadro pendente (fecha Palco / aba em background). */
function pararLoop() {
  loopAtivo = false;
  if (frameId) {
    cancelAnimationFrame(frameId);
    frameId = 0;
  }
}

function mostrarAjuste() {
  $('palco-ajuste').textContent = (ajuste > 0 ? '+' : '') + ajuste.toFixed(1) + ' s';
}
function ajustar(delta) {
  if (!faixa) return;
  ajuste = Math.round((ajuste + delta) * 10) / 10;
  guardar('ajuste:' + faixa.caminho, ajuste);
  mostrarAjuste();
}
const fechar = () => { palco.hidden = true; trecho = -1; pararLoop(); };

$('ver-palco').onclick = () => { palco.hidden = false; carregar(); iniciarLoop(); };
$('palco-fechar').onclick = fechar;
addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });

// Aba em segundo plano: pausa o loop; ao voltar, religa se o Palco estiver
// aberto (rAF já pausa sozinho em background, mas o guard explícito garante
// que nenhum quadro remanescente continue após fechar).
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pararLoop();
  else if (!palco.hidden) iniciarLoop();
});
$('palco-buscar').onclick = procurar;
$('palco-play').onclick = () => $('play').click();
$('palco-antes').onclick = () => ajustar(-0.5);
$('palco-depois').onclick = () => ajustar(0.5);
$('palco-trecho').onclick = () => {
  trecho = trecho >= 0 || atual < 0 ? -1 : atual;
  $('palco-trecho').classList.toggle('ligado', trecho >= 0);
};
// A rolagem do mouse espia os versos; depois de 3 s volta para o verso cantado.
$('palco-roda').addEventListener('wheel', (e) => {
  if (!sincronizada()) return;
  e.preventDefault();
  const base = Math.max(0, atual);
  espiando = Math.min(linhas.length - 1 - base, Math.max(-base, espiando + Math.sign(e.deltaY)));
  clearTimeout(voltar);
  voltar = setTimeout(() => { espiando = 0; }, 3000);
}, { passive: false });
