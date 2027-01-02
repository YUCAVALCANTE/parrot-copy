// Parrot.copy: os sons do jogo, calculados na hora com Web Audio, sem nenhum arquivo. Som de gibi: balão que estoura, lápis que risca, página que vira e o papagaio que fala.
// Dois controles nos ajustes: os sons do jogo e a voz do bicho. Nada toca antes do primeiro toque da pessoa.
let ligado = true, voz = true, a = null, ultimo = 0;
export const somLigado = () => ligado;
export const vozLigada = () => voz;
export function ligarSons(sons, bicho) { ligado = !!sons; voz = !!bicho; }

const vezes = (n, f) => { for (let i = 0; i < n; i++) f(i); };
const mesa = (a, saida) => {
  const tom = (f, t, d, v, tipo = 'sine', { ate = f, ataque = 0.006, meio = 0 } = {}) => {
    const o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (meio) o.frequency.exponentialRampToValueAtTime(meio, t + d * 0.4);
    o.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(saida); o.start(t); o.stop(t + d + 0.03);
  };
  const sopro = (t, d, v, f, { ate = f, q = 1, ataque = 0.01, tipo = 'bandpass' } = {}) => {
    const n = Math.ceil(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), k = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; k.type = tipo; k.Q.value = q; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(k).connect(g).connect(saida); s.start(t);
  };
  return { tom, sopro, a, saida };
};
const VOLUME = {certo: 0.52, erro: 0.49, pagina: 0.72, fim: 0.27, bicho: 0.37};
const SONS = {
  // a página do gibi vira
  pagina: ({ sopro }, t) => { sopro(t, .2, .3, 1800, { ate: 4600, q: .6, ataque: .09 }); sopro(t + .19, .05, .34, 1100, { q: 1, ataque: .003 }); return .3; },
  // três balões aparecem, cada um mais agudo, e o último brilha
  certo: ({ tom }, t) => { [0, .1, .2].forEach((d, i) => tom([300, 400, 520][i], t + d, .11, .42, 'sine', { ate: [620, 820, 1060][i], ataque: .004 })); tom(1560, t + .32, .5, .16, 'triangle', { ataque: .005 }); tom(2340, t + .32, .32, .06); return .9; },
  // o lápis risca e a borracha passa duas vezes
  erro: ({ sopro, tom }, t) => { sopro(t, .1, .42, 3200, { ate: 1900, q: 2.2, ataque: .02 }); [.16, .31].forEach(d => sopro(t + d, .12, .36, 620, { ate: 420, q: 1.3, ataque: .04 })); tom(233, t + .02, .26, .2, 'triangle', { ate: 174, ataque: .01 }); return .5; },
  // POW: o estouro, a página que cai pronta e a fanfarra
  fim: ({ tom, sopro }, t) => { sopro(t, .16, .8, 900, { ate: 300, q: .6, ataque: .002 }); tom(150, t, .3, .7, 'sine', { ate: 58, ataque: .003 }); sopro(t + .32, .2, .3, 2200, { ate: 5200, q: .7, ataque: .07 }); [[523, 0], [523, .13], [659, .26], [784, .42], [1047, .62]].forEach(([f, d]) => { tom(f, t + .55 + d, .34, .24, 'triangle', { ataque: .008 }); tom(f / 2, t + .55 + d, .3, .12, 'sine'); }); tom(1568, t + 1.3, .8, .08, 'sine', { ataque: .03 }); return 2.2; },
  // o papagaio: dois gritinhos roucos e um “louro” cantado
  bicho: ({ tom, sopro }, t) => { [0, .2].forEach((d, i) => { tom(900 + i * 160, t + d, .15, .2, 'sawtooth', { meio: 1700 + i * 200, ate: 820, ataque: .012 }); sopro(t + d, .15, .34, 2300, { ate: 1500, q: 1.8, ataque: .015 }); }); tom(620, t + .5, .2, .24, 'triangle', { meio: 980, ate: 760, ataque: .02 }); tom(700, t + .7, .3, .22, 'triangle', { meio: 860, ate: 430, ataque: .02 }); sopro(t + .5, .46, .1, 1300, { ate: 800, q: 3, ataque: .03 }); return 1.1; }
};
function tocar(nome) {
  if (document.hidden || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
  try {
    a ||= new (window.AudioContext || window.webkitAudioContext)();
    if (a.state === 'suspended') a.resume();
    const g = a.createGain(); g.gain.value = VOLUME[nome]; g.connect(a.destination);
    SONS[nome](mesa(a, g), a.currentTime + 0.02);
  } catch { /* sem áudio, sem problema */ }
}
// dois sons no mesmo instante viram um só
function efeito(nome) {
  if (!ligado || performance.now() - ultimo < 250) return;
  ultimo = performance.now(); tocar(nome);
}
export const som = { certo: () => efeito('certo'), erro: () => efeito('erro'), pagina: () => efeito('pagina'), fim: () => efeito('fim') };
let falou = 0;
export function vozDoBicho() {
  if (!voz || performance.now() - falou < 900) return;
  falou = performance.now(); tocar('bicho');
}
