// Tela "Tocando agora" (abre ao clicar na capa) e letras.
import { $, tempo } from './util.js';
import { audio, estado } from './estado.js';
import { janelaAtual } from './api.js';

const tela = $('tela-agora');
let faixa = null, linhas = [], atual = -1;

const faixaAtual = () => estado.fila[estado.indice];

/** Converte LRC em [{t, texto}]; letra sem tempo fica com t = null. */
export function interpretar(texto) {
  const marcadas = [];
  for (const linha of texto.split(/\r?\n/)) {
    const tempos = [...linha.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
    const limpo = linha.replace(/\[[^\]]*\]/g, '').trim();
    for (const [, m, s] of tempos) marcadas.push({ t: +m * 60 + +s, texto: limpo || '♪' });
  }
  if (marcadas.length) return marcadas.sort((a, b) => a.t - b.t);
  return texto.trim().split(/\r?\n/).map((l) => ({ t: null, texto: l }));
}

function mostrarLetra(texto) {
  linhas = texto ? interpretar(texto) : [];
  atual = -1;
  $('letra-linhas').replaceChildren(...linhas.map((l) => {
    const p = document.createElement('p');
    p.textContent = l.texto;
    if (l.t !== null) p.onclick = () => { audio.currentTime = l.t; };
    else p.className = 'simples';
    return p;
  }));
  $('letra-aviso').hidden = $('letra-online').hidden = linhas.length > 0;
  $('letra-aviso').textContent = 'Sem letra salva para esta música.';
  $('letra').scrollTop = 0;
}

/** Procura no arquivo .lrc, na tag do áudio e no cache. */
async function carregarLetra(f) {
  mostrarLetra('');
  let texto = '';
  try { texto = await window.__TAURI__.core.invoke('letra', { caminho: f.caminho }); } catch (e) { /* sem letra local */ }
  try { texto ||= localStorage['letra:' + f.caminho] || ''; } catch (e) { /* sem cache */ }
  if (f === faixaAtual()) mostrarLetra(texto);
}

/** Só roda quando a pessoa pede: envia título e artista ao LRCLIB. */
async function buscarOnline() {
  const f = faixaAtual();
  if (!f) return;
  $('letra-aviso').textContent = 'Buscando…';
  try {
    const q = new URLSearchParams({ track_name: f.titulo, artist_name: f.artista });
    const r = await fetch('https://lrclib.net/api/search?' + q);
    if (!r.ok) throw new Error('resposta ' + r.status);
    const lista = await r.json();
    const perto = lista.filter((x) => Math.abs(x.duration - f.segundos) <= 5);
    const achada = perto.find((x) => x.syncedLyrics) || perto.find((x) => x.plainLyrics);
    if (f !== faixaAtual()) return;
    if (!achada) { $('letra-aviso').textContent = 'Nenhuma letra encontrada.'; return; }
    const texto = achada.syncedLyrics || achada.plainLyrics;
    try { localStorage['letra:' + f.caminho] = texto; } catch (e) { /* sem cache */ }
    mostrarLetra(texto);
  } catch (e) {
    $('letra-aviso').textContent = 'Não foi possível buscar. Verifique a internet.';
  }
}

function atualizar() {
  const f = faixaAtual();
  $('agora-titulo').textContent = f ? f.titulo : 'Nada tocando';
  $('agora-artista').textContent = f ? f.artista : '';
  // Aspas obrigatórias: no mobile a URL da capa pode conter espaços/parênteses
  // (caminhos reais do dispositivo), e url(...) sem aspas quebraria.
  const imagem = estado.capaUrl ? `url("${estado.capaUrl}")` : '';
  $('agora-capa').style.backgroundImage = $('agora-fundo').style.backgroundImage = imagem;
  $('agora-capa').textContent = imagem ? '' : '♪';
  $('agora-play').textContent = audio.paused ? '▶' : '⏸';
  $('agora-volume').value = audio.volume;
  if (f && f !== faixa && !tela.hidden) { faixa = f; carregarLetra(f); }
}

function andamento() {
  const d = audio.duration || 0;
  $('agora-t').textContent = tempo(audio.currentTime);
  $('agora-resto').textContent = '−' + tempo(Math.max(0, d - audio.currentTime));
  if (!estado.arrastando) $('agora-scrub').value = (audio.currentTime / d) * 1000 || 0;
  let n = -1;
  while (n + 1 < linhas.length && linhas[n + 1].t !== null && linhas[n + 1].t <= audio.currentTime) n++;
  if (n === atual) return;
  const itens = $('letra-linhas').children;
  itens[atual]?.classList.remove('cantando');
  atual = n;
  itens[n]?.classList.add('cantando');
  // No modo leve, rolagem instantânea (evita animação contínua a cada verso).
  const suave = document.documentElement.dataset.lite !== '1';
  itens[n]?.scrollIntoView({ block: 'center', behavior: suave ? 'smooth' : 'auto' });
}

const fechar = () => { tela.hidden = true; };
const abrir = () => { tela.hidden = false; atualizar(); andamento(); };

$('capa').onclick = abrir;
$('capa').onkeydown = (e) => { if (e.key === 'Enter') abrir(); };
$('agora-fechar').onclick = fechar;
$('letra-barra').onclick = () => {
  tela.classList.add('com-letra');
  $('ver-letra').classList.add('ligado');
  abrir();
};
addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
$('ver-letra').onclick = () => {
  const ligada = tela.classList.toggle('com-letra');
  $('ver-letra').classList.toggle('ligado', ligada);
};
$('letra-online').onclick = buscarOnline;
$('agora-ant').onclick = () => $('ant').click();
$('agora-play').onclick = () => $('play').click();
$('agora-prox').onclick = () => $('prox').click();
$('agora-scrub').oninput = (e) => { if (audio.duration) audio.currentTime = (e.target.value / 1000) * audio.duration; };
$('agora-volume').oninput = (e) => { audio.volume = $('volume').value = +e.target.value; };
$('sair-app').onclick = () => janelaAtual().close();
for (const evento of ['loadedmetadata', 'play', 'pause', 'emptied']) audio.addEventListener(evento, atualizar);
audio.addEventListener('timeupdate', andamento);
