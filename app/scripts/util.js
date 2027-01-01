// Utilidades gerais do VisionMusic.
// Funções puras de formatação e pequenos auxiliares de DOM.

/** Atalho para getElementById. */
export const $ = (id) => document.getElementById(id);

/** Remove acentos, coloca em minúsculas (para busca/comparação). */
export const limpa = (t) =>
  t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Formata segundos como m:ss (igual ao app original). */
export const tempo = (s) =>
  `${(s / 60) | 0}:${String((s | 0) % 60).padStart(2, '0')}`;

/**
 * Embaralha o próprio array (Fisher–Yates) e o retorna.
 * Preserva o comportamento do `embaralhar` original.
 */
export function embaralhar(a) {
  for (let k = a.length - 1; k > 0; k--) {
    const r = (Math.random() * (k + 1)) | 0;
    [a[k], a[r]] = [a[r], a[k]];
  }
  return a;
}

/** Cria um <span> com classe e texto. */
export function span(classe, texto) {
  return Object.assign(document.createElement('span'), {
    className: classe,
    textContent: texto,
  });
}
