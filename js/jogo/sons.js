// Parrot.copy: os sons do jogo, calculados na hora com Web Audio, sem nenhum arquivo. Tipos que batem na bancada, a prensa que desce e a ave que imita tudo.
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
  // folha puxada da pilha
  pagina: ({ sopro }, t) => { sopro(t, .16, .34, 2600, { ate: 5200, q: .7, ataque: .05 }); sopro(t + .13, .07, .3, 900, { q: 1.2, ataque: .004 }); return .26; },
  // três tipos encaixam no componedor, e o metal responde
  certo: ({ tom, sopro }, t) => { [0, .09, .18].forEach((d, i) => { sopro(t + d, .03, .5, 1500 + i * 500, { q: 3, ataque: .001 }); tom([330, 415, 494][i], t + d, .16, .22, 'triangle', { ataque: .002 }); }); tom(988, t + .3, .7, .16, 'sine', { ataque: .004 }); tom(1976, t + .3, .4, .05); return 1; },
  // um tipo cai e rola
  erro: ({ tom, sopro }, t) => { [0, .13, .22, .28].forEach((d, i) => { sopro(t + d, .03, .5 - i * .1, 900 - i * 120, { q: 2, ataque: .001 }); tom(196 - i * 14, t + d, .12, .24 - i * .05, 'triangle', { ataque: .002 }); }); return .45; },
  // a prensa: alavanca, batida grave, folha, e a fanfarra
  fim: ({ tom, sopro }, t) => { sopro(t, .5, .2, 300, { ate: 700, q: 3, ataque: .2 }); tom(92, t + .5, .35, .7, 'sine', { ate: 52, ataque: .004 }); sopro(t + .5, .08, .6, 500, { q: .8, ataque: .002 }); sopro(t + .85, .22, .3, 2400, { ate: 5000, q: .7, ataque: .06 }); [392, 494, 587, 784].forEach((f, i) => tom(f, t + 1.1 + i * .11, .8 - i * .08, .2, 'triangle', { ataque: .01 })); tom(1175, t + 1.55, .9, .1, 'sine', { ataque: .03 }); return 2.5; },
  // a ave-lira: assobio, estalos de câmera, uma sirene curta e o assobio de volta
  bicho: ({ tom, sopro }, t) => { tom(2100, t, .22, .3, 'sine', { meio: 3300, ate: 2500, ataque: .03 }); tom(2900, t + .24, .16, .24, 'sine', { ate: 1800 }); [.5, .58].forEach(d => { sopro(t + d, .018, .9, 4200, { q: 1.5, ataque: .001 }); }); sopro(t + .66, .13, .3, 2200, { ate: 3800, q: 2 }); tom(1100, t + .86, .34, .2, 'sine', { meio: 1900, ate: 1100, ataque: .04 }); vezes(6, i => tom(3400 - i * 190, t + 1.24 + i * .055, .05, .24, 'sine', { ate: 2600 - i * 120 })); return 1.65; }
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
