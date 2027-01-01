// Detecção de plataforma e constantes específicas do mobile.
//
// O app original fala com o backend Rust/Tauri (comandos via
// window.__TAURI__). No APK Capacitor e no navegador comum NÃO existe
// Tauri: o áudio é o HTMLAudioElement nativo, a biblioteca vem do plugin
// MusicFolder (MediaStore) ou de um seletor de arquivos, e as playlists
// ficam no localStorage.
//
// Este módulo não acessa nenhuma API nativa no topo além de ler flags
// globais com guarda de typeof, então pode ser importado em qualquer
// ambiente (inclusive Node, para checagem de sintaxe).

/** true quando rodando dentro do Tauri (desktop original). */
export const temTauri =
  typeof window !== 'undefined' && !!window.__TAURI__;

/** Objeto Capacitor injetado pelo WebView do APK, ou null no navegador. */
export const capacitor =
  (typeof window !== 'undefined' && window.Capacitor) || null;

/** Plugin nativo de pastas/músicas do APK, quando disponível. */
export const MusicFolder = capacitor?.Plugins?.MusicFolder || null;

/**
 * Converte um caminho absoluto de arquivo do dispositivo em URL
 * reproduzível/exibível no WebView (`https://localhost/_capacitor_file_/...`).
 * Fora do Capacitor (navegador), devolve o próprio caminho/URL.
 * Nunca lança: em caso de falha do conversor, devolve o valor original.
 */
export function arquivoUrl(p) {
  try {
    return capacitor?.convertFileSrc ? capacitor.convertFileSrc(p) : p;
  } catch (e) {
    return p;
  }
}

/**
 * Tema padrão "Floresta" injetado pelo Rust no desktop
 * (transcrição fiel de src-tauri/src/theme.rs, o mesmo array `temaVars`
 * do stub de testes). O `api.tema()` mobile devolve estes pares no
 * mesmo contrato do comando Rust: `[vidroPadrao, vars]`.
 */
export const TEMA_MOBILE = [
  ['--bg', '#0c2a1f'],
  ['--bg-glass', 'rgba(12,42,31,0.588)'],
  ['--bg-side', 'rgba(255,255,255,0.118)'],
  ['--side-glass', 'rgba(255,255,255,0.118)'],
  ['--hover', 'rgba(255,255,255,0.141)'],
  ['--fg', '#ffffff'],
  ['--fg-muted', '#dceee4'],
  ['--line', 'rgba(255,255,255,0.149)'],
  ['--accent', '#c8ff7a'],
  ['--radius-win', '22px'],
  ['--radius-art', '16px'],
  ['--radius', '14px'],
  ['--row', '44px'],
  ['--bar', '76px'],
];
