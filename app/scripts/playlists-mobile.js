// Playlists no mobile: persistência local em localStorage.
//
// O formato é IDÊNTICO ao do backend Rust (playlists.json):
//   [{ id, nome, criada_em, faixas: [caminho, ...] }]
// e todos os métodos são assíncronos e SEMPRE devolvem o array completo
// de playlists (como os comandos Rust listar_playlists/criar_playlist/...).
// Assim a camada de UI (playlists.js/main.js) não precisa saber se está
// falando com o Rust ou com este store.

const CHAVE = 'visionmusic.playlists.v1';

/** Lê e valida o array do localStorage (nunca lança). */
function ler() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE) || '[]');
    return Array.isArray(dados) ? dados : [];
  } catch (e) {
    return [];
  }
}

/** Persiste o array completo. */
function salvar(lista) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(lista));
  } catch (e) {
    /* armazenamento indisponível: vale só nesta sessão */
  }
}

/** Cópia profunda para não vazar referências internas (como o clone do Rust). */
function clone(lista) {
  return JSON.parse(JSON.stringify(lista));
}

/** ID no mesmo espírito do backend, com sufixo aleatório. */
function novoId() {
  const rand = Math.random().toString(36).slice(2, 8);
  return `pl-${Date.now().toString(36)}-${rand}`;
}

export async function listarPlaylists() {
  return clone(ler());
}

export async function criarPlaylist(nome) {
  const lista = ler();
  lista.push({
    id: novoId(),
    nome: String(nome || 'Nova playlist'),
    criada_em: Date.now(),
    faixas: [],
  });
  salvar(lista);
  return clone(lista);
}

export async function renomearPlaylist(id, nome) {
  const lista = ler();
  const p = lista.find((x) => x.id === id);
  if (p) p.nome = String(nome);
  salvar(lista);
  return clone(lista);
}

export async function excluirPlaylist(id) {
  const lista = ler().filter((x) => x.id !== id);
  salvar(lista);
  return clone(lista);
}

export async function adicionarFaixa(id, caminho) {
  const lista = ler();
  const p = lista.find((x) => x.id === id);
  // Idempotente, igual ao comando Rust.
  if (p && !p.faixas.includes(caminho)) p.faixas.push(caminho);
  salvar(lista);
  return clone(lista);
}

export async function removerFaixa(id, caminho) {
  const lista = ler();
  const p = lista.find((x) => x.id === id);
  if (p) p.faixas = p.faixas.filter((c) => c !== caminho);
  salvar(lista);
  return clone(lista);
}
