// Login local (sem servidor): a conta fica no localStorage e a senha é
// comparada por hash SHA-256. O fluxo de criar/entrar/esquecer/sair é o
// mesmo do login.js original.

import { $ } from './util.js';
import { janelaAtual } from './api.js';

export function initLogin() {
  let conta = null;
  try {
    conta = JSON.parse(localStorage.conta || 'null');
  } catch (e) {
    conta = null;
  }

  // Hash determinístico simples (FNV-1a 32 bits com salt), usado APENAS
  // quando crypto.subtle não existe: em contexto http não-seguro fora de
  // localhost (preview pela LAN). No APK (https://localhost) e em localhost
  // o SHA-256 abaixo é usado normalmente. O formato salvo pode diferir
  // entre os dois; como é conta local do próprio navegador, está ok.
  const fnv1a = (texto) => {
    const bytes = new TextEncoder().encode('visionmusic::' + texto);
    let h = 0x811c9dc5;
    for (const b of bytes) {
      h ^= b;
      h = Math.imul(h, 0x01000193);
    }
    return ('00000000' + (h >>> 0).toString(16)).slice(-8);
  };

  const resumo = async (t) => {
    if (globalThis.crypto?.subtle) {
      const digest = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(t),
      );
      return [
        ...new Uint8Array(digest),
      ]
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return 'fnv1a-' + fnv1a(t);
  };

  function preparar() {
    $('login-titulo').textContent = conta
      ? `Olá, ${conta.nome}`
      : 'Criar acesso';
    $('nome').hidden = !!conta;
    $('nome').required = !conta;
    $('entrar').textContent = conta ? 'Entrar' : 'Criar e entrar';
    $('esqueci').hidden = !conta;
    $('senha').value = '';
    $('erro').textContent = '';
  }

  $('form-login').onsubmit = async (e) => {
    e.preventDefault();
    try {
      const hash = await resumo($('senha').value);
      if (conta && hash !== conta.hash) {
        $('erro').textContent = 'Senha incorreta.';
        return;
      }
      if (!conta)
        localStorage.conta = JSON.stringify({
          nome: $('nome').value.trim(),
          hash,
        });
      $('login').hidden = true;
      $('janela').inert = false;
    } catch (err) {
      $('erro').textContent = 'Não foi possível entrar: ' + err;
    }
  };

  $('esqueci').onclick = () => {
    conta = null;
    try {
      localStorage.removeItem('conta');
    } catch (e) {
      /* ignore */
    }
    preparar();
  };

  $('sair').onclick = () => janelaAtual().close();

  // Enquanto o login não for concluído, a janela inteira fica inerte.
  $('janela').inert = true;
  preparar();
}
