// Parrot.copy: peças de tela (HTML e SVG sem innerHTML; o texto do conteúdo nunca vira HTML).
import { t, tx, L, getLang } from './i18n.js';

export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...filhos) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) el.setAttribute(k, v === true ? '' : v);
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}

let vivo;
export function anunciar(msg) {
  vivo = vivo || document.getElementById('anuncio');
  if (!vivo) return;
  vivo.textContent = '';
  setTimeout(() => { vivo.textContent = msg; }, 50);
}

// Ação sem volta: o primeiro clique só pergunta e quem confirma é outro clique, separado.
// Duplo clique, toque duplo e tecla segurada contam como um clique só.
export function cliqueSeparado() {
  let ultimo = -1e9;
  return e => { const colado = e.detail > 1 || e.timeStamp - ultimo < 600; ultimo = e.timeStamp; return !colado; };
}

export const limpar = el => {
  el.replaceChildren();
  return { append: (...k) => { el.append(...k.flat(Infinity).filter(x => x != null && x !== false)); return el; } };
};

// Texto do conteúdo com **destaque**, *itálico* e `código` (nada de HTML vindo do JSON)
export function rico(o, tag = 'p', attrs = {}) {
  const el = h(tag, attrs);
  let colar = null; // código seguido de pontuação: os dois ficam juntos, sem a vírgula órfã no começo da linha
  String(tx(o)).split(/(\*\*[^*]+\*\*|(?<![\w*])\*[^*\s][^*]*\*(?![\w*])|`[^`]+`)/).forEach(p => {
    if (colar && p) {
      const m = p.match(/^[,.;:!?)\]]+/);
      if (m) { colar.append(m[0]); colar.classList.add('com-pont'); p = p.slice(m[0].length); }
    }
    colar = null;
    if (/^\*\*[^*]+\*\*$/.test(p)) el.append(h('strong', {}, p.slice(2, -2)));
    else if (/^\*[^*\s][^*]*\*$/.test(p)) el.append(h('em', {}, p.slice(1, -1)));
    else if (/^`[^`]+`$/.test(p)) { colar = h('span', { class: 'sem-quebra' }, h('code', {}, p.slice(1, -1))); el.append(colar); }
    else if (p) el.append(p);
  });
  return el;
}

// Texto em blocos: linhas que começam com "- " viram uma lista; as outras, parágrafos
export function ricoBlocos(o, attrs = {}) {
  const linhas = String(tx(o)).split('\n'), el = h('div', attrs);
  let ul = null;
  for (const ln of linhas) {
    if (/^- /.test(ln)) { if (!ul) el.append(ul = h('ul', { class: 'lista-ideia' })); ul.append(rico(ln.slice(2), 'li')); }
    else if (ln.trim()) { ul = null; el.append(rico(ln, 'p')); }
  }
  return el;
}

const QUEM = { parrot: 'quemParrot', tatu: 'quemTatu', lia: 'quemLia', garca: 'quemGarca' };
export const nomeQuem = q => t(QUEM[q] || 'quemParrot');
export const BICHOS = { parrot: [420, 520], tatu: [340, 440], lia: [320, 440], garca: [320, 520] };
export const bicho = (q, classe = '') => h('img', { class: `bicho ${classe}`, src: `img/bichos/${{ tatu: 'tatu-feliz', lia: 'lia-feliz', garca: 'garca-feliz' }[q] || q}.webp`, alt: '', width: BICHOS[q][0], height: BICHOS[q][1] });
// Fala de um personagem: o retrato no quadro dele e a fala no balão
export function fala(quem, ...conteudo) {
  const q = QUEM[quem] ? quem : 'parrot';
  return h('div', { class: `fala fala-${q}` }, h('img', { class: 'fala-ret', src: `img/retrato-${q}.webp`, alt: '', width: 240, height: 240 }), h('div', { class: 'fala-papel' }, h('p', { class: 'fala-quem' }, nomeQuem(q)), ...conteudo));
}
export const numeroBR = n => String(n).replace('.', L(',', '.'));
const LARGURA = [660, 600, 600, 660, 740, 580, 620, 580, 620, 740];
export const cena = (n, estado = 'pronto', classe = '') => h('img', { class: `cena ${classe}`, src: `img/cena-${String(n).padStart(2, '0')}${getLang() === 'en' && (n === 3 || n === 8) ? '-en' : ''}-${estado}.webp`, alt: '', width: LARGURA[n - 1], height: 480, decoding: 'sync' });

export const rodape = () => h('footer', { class: 'rodape' }, h('p', {}, t('rodape')),
  h('p', { class: 'links' }, h('a', { href: '/code-fauna/' }, L('Todos os jogos', 'All games')), h('a', { href: L('ementa/', 'ementa/?lang=en') }, t('ementa')), h('a', { href: L('aulas/', 'aulas/?lang=en') }, L('Aulas para ler', 'Lessons to read')),
    h('a', { href: '#/ave' }, t('ave')), h('a', { href: '#/fontes' }, t('fontes')), h('a', { href: 'https://github.com/YUCAVALCANTE/parrot-copy' }, t('codigo')),
    h('a', { href: '/code-fauna/privacidade/' }, t('privacidade')), h('a', { href: '/code-fauna/termos/' }, t('termosUso'))));
