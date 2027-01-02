// Parrot.copy: a tela do celular dentro dos quadrinhos. É HTML limpo (o leitor de tela lê e a fonte grande cresce junto).
// tela = { app, partes: [{ k, t, id, ... }] }; um texto que começa com “@” vem do campo que a pessoa está escrevendo.
import { h } from './ui.js';
import { tx, L } from './i18n.js';

const LUGAR = () => L('(vazio)', '(empty)');
export function montarTela(tela, { valores = {}, parte: envolve } = {}) {
  const pontas = [];
  const alvo = (el, o) => { // liga o elemento ao texto fixo ou ao campo
    const s = tx(o);
    if (/^@/.test(s)) { const c = s.slice(1); pontas.push(v => { const x = (v[c] ?? '').trim(); el.textContent = x || LUGAR(); el.classList.toggle('sem-texto', !x); }); } else el.append(s);
    return el;
  };
  const um = p => {
    const t = (tag, cls, o = p.t) => alvo(h(tag, { class: cls }), o);
    switch (p.k) {
      case 'h': return t('p', 'tl-h');
      case 'p': return t('p', 'tl-p');
      case 'mini': return t('p', 'tl-mini');
      case 'botao': return t('span', 'tl-b');
      case 'sec': return t('span', 'tl-b tl-b2');
      case 'perigo': return t('span', 'tl-b tl-bp');
      case 'link': return t('span', 'tl-a');
      case 'alerta': return h('p', { class: 'tl-al' }, h('span', { 'aria-hidden': 'true' }, '!'), t('span', ''));
      case 'ok': return h('p', { class: 'tl-al tl-ok' }, h('span', { 'aria-hidden': 'true' }, '✓'), t('span', ''));
      case 'gira': return h('p', { class: 'tl-gira' }, h('i', { 'aria-hidden': 'true' }), t('span', ''));
      case 'vazio': return h('span', { class: 'tl-vazio', 'aria-hidden': 'true' });
      case 'item': return h('p', { class: 'tl-item' }, t('span', ''), h('b', {}, tx(p.v)));
      case 'checa': return h('p', { class: 'tl-ch' }, h('i', { class: p.on ? 'on' : '', 'aria-hidden': 'true' }, p.on ? '✓' : ''), t('span', ''), h('span', { class: 'visualmente-oculto' }, p.on ? L(' (já vem marcada)', ' (ticked by default)') : L(' (desmarcada)', ' (not ticked)')));
      case 'campo': return h('div', { class: `tl-c${p.erro ? ' com-erro' : ''}` }, p.rot ? t('span', 'tl-rot', p.rot) : null, p.ajuda ? t('span', 'tl-aj', p.ajuda) : null, h('span', { class: `tl-in${p.dica ? ' dica' : ''}` }, p.dica ? t('span', '', p.dica) : p.val ? t('span', '', p.val) : '\u00a0'), p.erro ? t('span', 'tl-erro', p.erro) : null);
      case 'sms': return h('div', { class: 'tl-sms' }, h('b', {}, tx(p.de)), t('p', ''));
      default: throw new Error(`parte de tela desconhecida: ${p.k}`);
    }
  };
  const corpo = h('div', { class: 'tl-corpo' }, tela.partes.map((p, i) => { const el = um(p); return envolve ? envolve(el, p, i) : el; }));
  const el = h('div', { class: `celular${tela.modal ? ' com-modal' : ''}`, role: 'group', 'aria-label': L(`Tela do celular: ${tx(tela.app)}`, `Phone screen: ${tx(tela.app)}`) }, h('p', { class: 'tl-st', 'aria-hidden': 'true' }, '9:41', h('i', {})), h('p', { class: 'tl-app' }, tx(tela.app)), corpo);
  const atualizar = v => pontas.forEach(f => f(v));
  atualizar(valores);
  return { el, atualizar };
}
// Um quadrinho: fundo impresso, quem está em cena, legenda amarela em cima e balões. O texto é HTML e o quadro cresce com ele.
// q = { fundo, quem: ['lia-neutra', ...], legenda, falas: [{ de, t }], alt }
export const quadrinho = (q, ...dentro) => h('figure', { class: `quadrinho${q.grande ? ' grande' : ''}`, 'data-fundo': q.fundo }, h('img', { class: 'qd-fundo', src: `img/fundos/${q.fundo}.webp`, alt: '', width: 900, height: 560 }),
  q.legenda ? h('figcaption', { class: 'qd-leg' }, tx(q.legenda)) : null,
  (q.falas || []).map(f => h('p', { class: `qd-fala${f.modo ? ` ${f.modo}` : f.grito ? ' grito' : ''}${f.lado === 'd' ? ' direita' : ''}` }, h('span', { class: 'visualmente-oculto' }, `${tx(f.de)}: `), tx(f.t))),
  dentro, q.quem?.length ? h('div', { class: 'qd-gente', 'aria-hidden': 'true' }, q.quem.map(b => h('img', { class: `qd-b qd-${b.split('-')[0]}`, src: `img/bichos/${b}.webp`, alt: '', width: { p: 420, t: 376, g: 370, l: 330 }[b[0]], height: { p: 520, t: 450, g: 526, l: 450 }[b[0]] }))) : null);
