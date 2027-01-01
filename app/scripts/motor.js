// Imita a parte do <audio> que o app usa, mas quem toca é o Rust (som.rs).
const invoke = (comando, args) => window.__TAURI__.core.invoke(comando, args);

export class Motor extends EventTarget {
  caminho = ''; paused = true; ended = false; duration = NaN; duracaoPrevista = 0;
  #volume = 0.8; #posicao = 0; #marca = 0; #fila = Promise.resolve(); #relogio = 0; #versao = 0; #lendo = false;

  #emitir(tipo) { this['on' + tipo]?.(); this.dispatchEvent(new Event(tipo)); }
  // Os comandos vão em ordem, um de cada vez.
  #enviar(comando, args) {
    const resultado = this.#fila.then(() => invoke(comando, args));
    this.#fila = resultado.catch(() => {});
    return resultado;
  }
  #controle(acao, valor = 0) { return this.#enviar('som_controle', { acao, valor }); }

  set src(caminho) {
    this.#parar();
    this.caminho = caminho;
    const versao = this.#versao;
    this.carga = this.#enviar('som_carregar', { caminho, volume: this.#volume }).then((duracao) => {
      if (versao !== this.#versao) return;
      this.duration = duracao || this.duracaoPrevista || NaN;
      this.#emitir('loadedmetadata');
      this.#emitir('durationchange');
    });
    this.carga.catch(() => {});
  }
  get src() { return this.caminho; }
  removeAttribute() { this.#parar(); this.caminho = ''; this.#controle('parar'); this.#emitir('emptied'); }

  #parar() {
    this.#versao++;
    clearInterval(this.#relogio);
    this.paused = true; this.ended = false; this.duration = NaN; this.#posicao = 0;
  }

  async play() {
    if (!this.caminho) return;
    if (this.ended) this.src = this.caminho;
    const versao = this.#versao;
    await this.carga;
    await this.#controle('tocar');
    if (versao !== this.#versao) return;
    this.paused = false; this.#marca = performance.now();
    clearInterval(this.#relogio);
    this.#relogio = setInterval(() => this.#ler(), 150);
    this.#emitir('play');
  }
  pause() {
    if (this.paused) return;
    this.#posicao = this.currentTime;
    this.paused = true;
    clearInterval(this.#relogio);
    this.#controle('pausar');
    this.#emitir('pause');
  }

  async #ler() {
    if (this.#lendo) return;
    this.#lendo = true;
    const versao = this.#versao, marca = this.#marca;
    try {
      const [posicao, fim] = await this.#enviar('som_estado');
      if (versao !== this.#versao || this.paused || marca > this.#marca) return;
      if (fim) {
        clearInterval(this.#relogio);
        this.paused = true; this.ended = true;
        this.#emitir('pause'); this.#emitir('ended');
      } else {
        this.#posicao = posicao; this.#marca = performance.now();
        this.#emitir('timeupdate');
      }
    } finally { this.#lendo = false; }
  }

  // Entre uma leitura e outra, a posição avança pelo relógio.
  get currentTime() {
    const extra = this.paused ? 0 : (performance.now() - this.#marca) / 1000;
    return Math.min(this.#posicao + extra, this.duration || Infinity);
  }
  set currentTime(segundos) {
    this.#posicao = segundos; this.#marca = performance.now();
    if (!this.ended) this.#controle('posicao', segundos).catch(() => {});
    this.#emitir('timeupdate');
  }
  get volume() { return this.#volume; }
  set volume(v) { this.#volume = v; this.#controle('volume', v); }
}
