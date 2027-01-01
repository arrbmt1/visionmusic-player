// Lógica pura da biblioteca: chaves, deduplicação, filtros, busca,
// resolução de playlists e montagem de fila.
// NÃO acessa window/document no topo — pode ser importada por testes Node.

import { embaralhar, limpa } from './util.js';

/**
 * Chave de identidade de uma faixa, igual à usada no app original:
 * título + artista + duração.
 */
export function chaveFaixa(f) {
  return JSON.stringify([f.titulo, f.artista, f.segundos]);
}

/** Remove duplicatas pela chave, preservando a primeira ocorrência. */
export function deduplicar(faixas) {
  const vistas = new Set();
  const saida = [];
  for (const f of faixas) {
    const chave = chaveFaixa(f);
    if (vistas.has(chave)) continue;
    vistas.add(chave);
    saida.push(f);
  }
  return saida;
}

/**
 * Faixas de uma pasta ('' = todas), já deduplicadas como no render original.
 */
export function dePasta(todas, pasta) {
  const filtradas = pasta ? todas.filter((f) => f.pasta === pasta) : todas;
  return deduplicar(filtradas);
}

/** Filtra por termo de busca em título + artista (acentos ignorados). */
export function buscar(faixas, termo) {
  const t = limpa(String(termo ?? '').trim());
  if (!t) return faixas;
  return faixas.filter((f) =>
    limpa(`${f.titulo} ${f.artista}`).includes(t),
  );
}

/** Índice caminho -> Faixa para resolver playlists por caminho. */
export function indicePorCaminho(todas) {
  return new Map(todas.map((f) => [f.caminho, f]));
}

/**
 * Converte os caminhos salvos na playlist em faixas reais, na ordem salva,
 * pulando caminhos que não existem mais na biblioteca.
 */
export function resolverPlaylist(playlist, porCaminho) {
  const mapa = porCaminho instanceof Map ? porCaminho : new Map();
  return playlist.faixas
    .map((caminho) => mapa.get(caminho))
    .filter(Boolean);
}

/**
 * Monta a fila de reprodução exatamente como o `definirFila` original.
 *
 * - Sem aleatório: fila = cópia de faixas; índice = n.
 * - Com aleatório: a faixa n vai primeiro e o resto é embaralhado;
 *   índice = 0.
 *
 * Retorna { original, fila, indice }.
 */
export function montarFila(faixas, n, aleatorio) {
  const original = faixas.slice();
  const escolhida = original[n];
  const fila =
    aleatorio && escolhida
      ? [
          escolhida,
          ...embaralhar(original.filter((f) => f !== escolhida)),
        ]
      : original.slice();
  return { original, fila, indice: aleatorio ? 0 : n };
}
