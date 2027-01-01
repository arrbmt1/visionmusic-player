// Modos do Palco: roda, órbita, palavra a palavra e letra 3D.
import { $ } from './util.js';
import { audio, estado } from './estado.js';

const palco = $('palco');
const MODOS = [['roda', 'Roda'], ['orbita', 'Órbita'], ['palavra', 'Palavra a palavra'], ['relevo', 'Letra 3D']];
const ler = (c) => { try { return localStorage[c] || ''; } catch (e) { return ''; } };
const gravar = (c, v) => { try { localStorage[c] = v; } catch (e) { /* sem espaço: vale só nesta sessão */ } };

let modo = Math.max(0, MODOS.findIndex(([id]) => id === ler('modoPalco')));
function aplicarModo() {
  for (const [id] of MODOS) palco.classList.toggle('modo-' + id, id === MODOS[modo][0]);
  $('palco-modo').textContent = 'Modo: ' + MODOS[modo][1];
  gravar('modoPalco', MODOS[modo][0]);
}
$('palco-modo').onclick = () => { modo = (modo + 1) % MODOS.length; aplicarModo(); };

// Gira o disco da órbita enquanto a música toca.
const sincronizar = () => {
  palco.classList.toggle('tocando', !audio.paused);
  $('palco-disco').style.backgroundImage = estado.capaUrl ? `url("${estado.capaUrl}")` : '';
};
for (const e of ['play', 'pause', 'loadedmetadata']) audio.addEventListener(e, sincronizar);

// A linha em 3D segue o mouse com inércia; o laço para quando alcança o alvo.
const alvo = { x: 0, y: 0 }, pos = { x: 0, y: 0 };
let animando = false;
function inclinar() {
  pos.x += (alvo.x - pos.x) * 0.08;
  pos.y += (alvo.y - pos.y) * 0.08;
  $('palco-roda').style.setProperty('--ry', pos.x.toFixed(2) + 'deg');
  $('palco-roda').style.setProperty('--rx', pos.y.toFixed(2) + 'deg');
  animando = !palco.hidden && Math.abs(alvo.x - pos.x) + Math.abs(alvo.y - pos.y) > 0.05;
  if (animando) requestAnimationFrame(inclinar);
}
// O tilt 3D por movimento do ponteiro só faz sentido com mouse/trackpad
// (ponteiro fino). Em telas touch o pointermove arrasta o dedo e causaria
// inclinações bruscas; os modos visuais e as animações CSS continuam.
if (window.matchMedia('(pointer: fine)').matches) {
  palco.addEventListener('pointermove', (e) => {
    alvo.x = (e.clientX / innerWidth - 0.5) * 22;
    alvo.y = (0.5 - e.clientY / innerHeight) * 16;
    if (!animando) { animando = true; requestAnimationFrame(inclinar); }
  });
}

aplicarModo();
sincronizar();
