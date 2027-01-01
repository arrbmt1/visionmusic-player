// Modo de desempenho ("Efeitos leves") do VisionMusic mobile.
//
// Define cedo `document.documentElement.dataset.lite`:
//   - '1' → modo leve (CSS em mobile.css e regras globais html[data-lite="1"]
//           reduzem blur, sombras, animações e transições);
//   - '0' → efeitos completos.
//
// Prioridade:
//   1. Escolha manual persistida em localStorage
//      ('visionmusic.efeitosLevs' = '1' | '0'), controlada pelo checkbox
//      #efeitos-leves na gaveta (mesmo padrão do #vidro).
//   2. Detecção automática APENAS em telas mobile (max-width:860px):
//      pouca memória (deviceMemory <= 3), poucos núcleos
//      (hardwareConcurrency <= 4) ou economia de dados (saveData).
//   3. Caso contrário, efeitos completos.
//
// prefers-reduced-motion é tratado diretamente em CSS (bloco próprio no
// mobile.css) e também reduz o loop do Palco via visibilidade da aba; este
// módulo não precisa forçar lite por causa dele.

const CHAVE = 'visionmusic.efeitosLevs';
const LIMITE_LARGURA_MOBILE = '(max-width: 860px)';

/** Lê a preferência manual ('1' | '0' | null). Nunca lança. */
function preferenciaManual() {
  try {
    const v = localStorage.getItem(CHAVE);
    return v === '1' || v === '0' ? v : null;
  } catch (e) {
    return null;
  }
}

/** Heurística de hardware/rede para celulares fracos. */
function detectarLiteAutomatico() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  if (!window.matchMedia(LIMITE_LARGURA_MOBILE).matches) return false;
  const n = typeof navigator !== 'undefined' ? navigator : {};
  const memoria = Number(n.deviceMemory) || 0;
  const nucleos = Number(n.hardwareConcurrency) || 0;
  const economizaDados = !!(n.connection && n.connection.saveData);
  return (
    (memoria > 0 && memoria <= 3) ||
    (nucleos > 0 && nucleos <= 4) ||
    economizaDados
  );
}

/** Decide o estado inicial (manual tem prioridade). */
function deveAtivarLite() {
  const manual = preferenciaManual();
  if (manual === '1') return true;
  if (manual === '0') return false;
  return detectarLiteAutomatico();
}

function aplicarAtributo(ativo) {
  if (typeof document === 'undefined' || !document.documentElement) return;
  document.documentElement.dataset.lite = ativo ? '1' : '0';
}

function sincronizarCheckbox(ativo) {
  const cb = document.getElementById('efeitos-leves');
  if (cb) cb.checked = !!ativo;
}

function init() {
  const ativo = deveAtivarLite();
  aplicarAtributo(ativo);
  sincronizarCheckbox(ativo);

  const cb = document.getElementById('efeitos-leves');
  if (!cb || cb.dataset.ligado === '1') return;
  cb.dataset.ligado = '1';

  cb.addEventListener('change', () => {
    const ligado = !!cb.checked;
    aplicarAtributo(ligado);
    try {
      localStorage.setItem(CHAVE, ligado ? '1' : '0');
    } catch (e) {
      /* armazenamento indisponível: vale só para a sessão */
    }
  });
}

// Aplica o atributo o mais cedo possível (o módulo é deferred, então o
// <html> já existe; o checkbox pode ainda não estar pronto em casos raros).
aplicarAtributo(deveAtivarLite());

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
}
