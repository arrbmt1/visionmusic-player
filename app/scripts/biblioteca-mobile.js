// Biblioteca no mobile.
//
// Duas origens possíveis, escolhidas em tempo de execução:
//
// 1. NATIVO (APK Capacitor): o plugin MusicFolder.scan() lê o MediaStore
//    e devolve metadados + caminhos absolutos. Os caminhos são convertidos
//    com Capacitor.convertFileSrc para URLs https://localhost/_capacitor_file_/
//    reproduzíveis pelo <audio>. O scan é cacheado em memória: o boot chama
//    listarBiblioteca() (uma vez) e o botão Importar chama importarMusicas(),
//    que força um scan novo.
//
// 2. WEB (navegador comum, inclusive preview LAN): um <input type="file"
//    accept="audio/*" multiple> (com webkitdirectory quando disponível e
//    solicitado) gera ObjectURLs para os arquivos escolhidos. As faixas
//    ficam apenas em memória/sessão (não há IndexedDB obrigatório).

import { MusicFolder, arquivoUrl } from './plataforma.js';

// Cache do scan nativo (MediaStore é rápido, mas o boot não deve repetir).
let cacheNativo = null;

// Faixas escolhidas via seletor web nesta sessão.
let faixasWeb = [];

// Biblioteca nativa persistida (as URLs convertidas são estáveis entre
// aberturas no mesmo aparelho). Assim o boot não precisa pedir permissão.
const CHAVE_BIBLIOTECA = 'visionmusic.biblioteca.v1';

function lerBibliotecaPersistida() {
  try {
    const raw = localStorage.getItem(CHAVE_BIBLIOTECA);
    const lista = raw ? JSON.parse(raw) : null;
    return Array.isArray(lista) ? lista : null;
  } catch (e) {
    return null;
  }
}

function persistirBiblioteca(lista) {
  try {
    localStorage.setItem(CHAVE_BIBLIOTECA, JSON.stringify(lista));
  } catch (e) {
    /* cota cheia ou modo privado: segue apenas em memória */
  }
}

// Extensões de áudio aceitas quando o navegador entrega uma pasta inteira
// (webkitdirectory ignora o atributo accept em alguns navegadores).
const EXT_AUDIO = /\.(mp3|flac|wav|ogg|oga|m4a|aac|opus|webm|3gp|amr|aiff?)$/i;

/** Mapeia o registro cru do plugin para o formato Faixa do app. */
function normalizarNativo(x) {
  return {
    id: x.id ?? '',
    titulo: x.titulo || 'Sem título',
    artista: x.artista || 'Artista desconhecido',
    album: x.album || '',
    // O agrupamento lateral do app usa `pasta`; o plugin manda o nome da
    // pasta (ou do álbum); cai para "Músicas" quando não houver.
    pasta: x.pasta || x.album || 'Músicas',
    segundos: Math.round(Number(x.segundos) || 0),
    // URL reproduzível (estável entre launches para o mesmo arquivo).
    caminho: arquivoUrl(x.caminho),
    uri: x.uri || '',
    capa: x.capa ? arquivoUrl(x.capa) : '',
    // URI original do MediaStore (content://...), usada pela notificacao nativa.
    capaUri: x.capa || '',
    // Campos que o desktop obtém via tags/análise e o mobile não tem.
    kbps: 0,
    bpm: '',
  };
}

/**
 * Scan nativo via MusicFolder. Em caso de permissão negada, o erro é
 * repassado (a UI de importação mostra a mensagem em português).
 */
export async function escanearNativo() {
  if (!MusicFolder || typeof MusicFolder.scan !== 'function') {
    throw new Error('Plugin MusicFolder indisponível neste dispositivo.');
  }
  const resultado = await MusicFolder.scan();
  const brutas = Array.isArray(resultado?.faixas) ? resultado.faixas : [];
  cacheNativo = brutas.map(normalizarNativo);
  persistirBiblioteca(cacheNativo);
  return cacheNativo;
}

/**
 * Descobre a duração de um arquivo/ObjectURL com um <audio> temporário.
 * Tolerante a falhas: devolve 0 se os metadados não vierem em até 4 s.
 */
function probeDuracao(url) {
  return new Promise((resolve) => {
    let audio = null;
    let terminou = false;
    const concluir = (valor) => {
      if (terminou) return;
      terminou = true;
      clearTimeout(timer);
      try {
        if (audio) {
          audio.removeAttribute('src');
          audio.load();
        }
      } catch (e) {
        /* ignore */
      }
      resolve(Number.isFinite(valor) && valor > 0 ? Math.round(valor) : 0);
    };
    const timer = setTimeout(() => concluir(0), 4000);
    try {
      audio = new Audio();
      audio.preload = 'metadata';
      audio.onloadedmetadata = () => concluir(audio.duration);
      audio.onerror = () => concluir(0);
      audio.src = url;
    } catch (e) {
      concluir(0);
    }
  });
}

/**
 * Abre o seletor de arquivos do navegador.
 *
 * @param {object} [opcoes]
 * @param {boolean} [opcoes.pasta=false] Quando true e o navegador suportar,
 *   usa webkitdirectory para escolher uma pasta inteira (o caminho relativo
 *   vira o nome da pasta/álbum).
 * @returns {Promise<Array<object>|null>} Faixas; null se o usuário cancelou.
 */
export function escolherArquivosWeb(opcoes = {}) {
  const { pasta = false } = opcoes;
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'audio/*';
    input.multiple = true;
    // webkitdirectory é uma extensão não-padrão (desktop Chrome/Edge/Firefox
    // recente). Em navegadores mobile geralmente não existe; o seletor
    // múltiplo comum continua funcionando.
    if (pasta) {
      try {
        if ('webkitdirectory' in input) input.webkitdirectory = true;
      } catch (e) {
        /* atributo não suportado: segue como seletor de arquivos */
      }
    }

    // `resolvido` garante que a Promise resolva uma única vez; `processando`
    // impede reentrância do `change` enquanto as durações são probeadas.
    let resolvido = false;
    let processando = false;
    const responder = (valor) => {
      if (resolvido) return;
      resolvido = true;
      // Remove o input temporário (alguns WebViews preferem que ele esteja
      // no DOM durante o clique; depois do uso ele não precisa ficar).
      try {
        input.remove();
      } catch (e) {
        /* já removido */
      }
      resolve(valor);
    };

    input.addEventListener('change', async () => {
      if (processando || resolvido) return;
      const arquivos = Array.from(input.files || []).filter((f) => {
        if (f.type && f.type.startsWith('audio/')) return true;
        return EXT_AUDIO.test(f.name);
      });
      if (!arquivos.length) {
        responder([]);
        return;
      }
      // Marca processando para um segundo `change` (ou dispatch manual)
      // não rodar os probes duas vezes.
      processando = true;
      const faixas = [];
      for (const file of arquivos) {
        const caminho = URL.createObjectURL(file);
        const rel = file.webkitRelativePath || '';
        // Em seleção de pasta (webkitdirectory), o 1º segmento do caminho
        // relativo é o nome da pasta/álbum; arquivos avulsos vão para "Músicas".
        const pastaFaixa = rel.includes('/') ? rel.split('/')[0] : 'Músicas';
        const titulo = file.name.replace(/\.[^.]+$/, '');
        const segundos = await probeDuracao(caminho);
        faixas.push({
          id: '',
          titulo,
          artista: 'Artista desconhecido',
          album: '',
          pasta: pastaFaixa || 'Músicas',
          segundos,
          caminho,
          uri: '',
          capa: '',
          kbps: 0,
          bpm: '',
        });
      }
      faixasWeb = faixas;
      responder(faixas);
    });

    // Cancelamento do seletor não dispara `change`. Quando a janela volta
    // ao foco sem arquivos, tratamos como cancelado (null) para a UI não
    // trocar a biblioteca à toa. O pequeno delay deixa o `change` vencer
    // quando o usuário escolhe arquivos.
    window.addEventListener(
      'focus',
      () => {
        setTimeout(() => {
          if (!resolvido && !processando && (!input.files || input.files.length === 0)) {
            responder(null);
          }
        }, 400);
      },
      { once: true },
    );

    // Anexa ao DOM de forma invisível (necessário em alguns WebViews e
    // permite automação/testes), depois aciona o seletor.
    input.style.position = 'fixed';
    input.style.width = '1px';
    input.style.height = '1px';
    input.style.opacity = '0';
    input.style.pointerEvents = 'none';
    input.style.left = '-9999px';
    document.body.appendChild(input);

    // Alguns navegadores disparam cancel em vez de foco; por segurança,
    // clicar no input novamente não deve travar a Promise.
    try {
      input.click();
    } catch (e) {
      responder(null);
    }
  });
}

/**
 * Importa músicas: scan nativo no APK, seletor web no navegador.
 * No nativo, erros de permissão são convertidos em mensagem em português.
 * @returns {Promise<Array<object>>}
 */
export async function importarMusicas() {
  if (MusicFolder) {
    try {
      return await escanearNativo();
    } catch (e) {
      const detalhe = e?.message ? ` (${e.message})` : '';
      throw new Error(
        'Não foi possível ler as músicas do dispositivo. ' +
          'Conceda a permissão de áudio/mídia e tente novamente.' +
          detalhe,
      );
    }
  }
  const escolhidas = await escolherArquivosWeb();
  // null = cancelado; [] = nenhum áudio válido. Em ambos os casos a UI
  // decide se mantém a biblioteca atual; aqui só devolvemos o que veio.
  return escolhidas || [];
}

/**
 * Biblioteca do boot.
 * - Nativo: usa o cache do primeiro scan; se ainda não houver cache, tenta
 *   um scan leve. Falhas (ex.: permissão ainda não concedida) viram [] para
 *   o boot nunca quebrar; o botão Importar tenta de novo e mostra o erro.
 * - Web: as faixas da sessão (array em memória).
 */
export async function listarBiblioteca() {
  if (MusicFolder) {
    if (cacheNativo) return cacheNativo;
    // Primeiro usa a biblioteca salva no scan anterior (instantâneo e sem
    // diálogo de permissão). O scan que pede permissão acontece apenas no
    // botão "Importar pasta…" (importarMusicas -> escanearNativo).
    const salvas = lerBibliotecaPersistida();
    if (salvas && salvas.length) {
      cacheNativo = salvas;
      return cacheNativo;
    }
    return [];
  }
  return faixasWeb;
}
