// Parrot.copy: selos. Celebram o que o próprio jogo consegue observar (fechar uma parte, resolver situações novas
// sem ajuda, revisar, ter certeza e acertar). Não liberam nada: XP não substitui domínio (GDD).
import { L } from './i18n.js';
import { h } from './ui.js';

const feitas = (st, ids) => ids.filter(id => st.missoes[id]?.concluida).length;
// exercícios de um tipo resolvidos sem abrir o raciocínio pronto
const resolvidas = (C, st, tipo) => C.ordem.reduce((n, id) => { const m = st.missoes[id], d = C.missoes[id]; if (!m) return n;
  return n + d.etapas.filter((e, i) => e.tipo === tipo && m.etapas?.[i] && !m.etapas[i].demo).length + (d.transf.tipo === tipo && m.transf && !m.transf.demo ? 1 : 0); }, 0);
const doAto = (n, nome) => ({
  id: `ato-${n}`, nome,
  desc: { pt: `Concluir todas as missões do ato\u00a0${n}.`, en: `Complete every mission in act\u00a0${n}.` },
  medir: (C, st) => { const ids = C.mundos.filter(m => m.ato === n).flatMap(m => m.missoes); return [feitas(st, ids), ids.length]; },
});
export const CONQUISTAS = [
  { id: 'primeira', nome: { pt: 'Primeiro balão', en: 'First balloon' }, desc: { pt: 'Concluir a primeira missão.', en: 'Complete the first mission.' },
    medir: (C, st) => [Math.min(1, feitas(st, C.ordem)), 1] },
  doAto(1, { pt: 'Diga', en: 'Say it' }),
  doAto(2, { pt: 'Corte', en: 'Cut it' }),
  doAto(3, { pt: 'Teste', en: 'Test it' }),
  { id: 'tira', nome: { pt: 'Final feliz', en: 'Happy ending' }, desc: { pt: 'Escrever 8 tiras até o final dar certo, sem ver o raciocínio.', en: 'Write 8 strips until the ending works, without seeing the reasoning.' },
    medir: (C, st) => [Math.min(8, resolvidas(C, st, 'tira')), 8] },
  { id: 'tesoura', nome: { pt: 'Tesoura boa', en: 'Sharp scissors' }, desc: { pt: 'Resolver 5 exercícios de cortar, montar ou achar o problema, sem ver o raciocínio.', en: 'Solve 5 exercises of cutting, assembling or finding the problem, without seeing the reasoning.' },
    medir: (C, st) => [Math.min(5, ['cortar', 'montar', 'achar'].reduce((n, x) => n + resolvidas(C, st, x), 0)), 5] },
  { id: 'transferir', nome: { pt: 'Situação nova, sem ajuda', en: 'New situation, no help' }, desc: { pt: 'Resolver 6 situações novas sem pedir dica.', en: 'Solve 6 new situations without a hint.' },
    medir: (C, st) => [Math.min(6, Object.values(st.missoes).filter(m => m.transf && !m.transf.demo && !m.transf.pista).length), 6] },
  { id: 'calibrado', nome: { pt: 'Certeza calibrada', en: 'Calibrated confidence' }, desc: { pt: 'Marcar “Tenho certeza” e acertar 5 vezes.', en: 'Pick “I\'m sure” and be right 5 times.' },
    medir: (C, st) => [Math.min(5, Object.values(st.missoes).flatMap(m => Object.values(m.previsoes || {})).filter(p => p?.certeza === 3 && p.acertou).length), 5] },
  { id: 'revisao', nome: { pt: 'Revisão em dia', en: 'Review up to date' }, desc: { pt: 'Fazer a revisão em 5 dias diferentes.', en: 'Do the review on 5 different days.' },
    medir: (C, st) => [Math.min(5, (st.revisoes || []).length), 5] },
  { id: 'sequencia', nome: { pt: 'Três dias seguidos', en: 'Three days in a row' }, desc: { pt: 'Jogar em 3 dias seguidos.', en: 'Play on 3 days in a row.' },
    medir: (C, st) => { let m = 0, run = 0, ant = null; for (const d of st.dias) { run = ant === d - 1 ? run + 1 : 1; ant = d; m = Math.max(m, run); } return [Math.min(3, m), 3]; } },
  { id: 'projeto', nome: { pt: 'Projeto final aprovado', en: 'Final project passed' }, desc: { pt: 'Publicar a edição especial.', en: 'Publish the special edition.' },
    medir: (C, st) => [st.missoes['projeto-final']?.concluida ? 1 : 0, 1] },
  { id: 'oficina', nome: { pt: 'Edição própria', en: 'Own edition' }, desc: { pt: 'Baixar uma tira ou uma edição sua.', en: 'Download a strip or an edition of your own.' },
    medir: (C, st) => [Math.min(1, st.ajustes.oficina || 0), 1] },
];

export function calcularConquistas(C, st) {
  return CONQUISTAS.map(c => { const [a, b] = c.medir(C, st); return { ...c, a, b, ganha: b > 0 && a >= b }; });
}
export const idsGanhas = (C, st) => new Set(calcularConquistas(C, st).filter(c => c.ganha).map(c => c.id));
export const novasDesde = (C, st, antes) => calcularConquistas(C, st).filter(c => c.ganha && !antes.has(c.id));

// cada selo é um adesivo impresso (img/selos, de ferramentas/arte/pecas.py); o que falta aparece apagado
export const selo = (c, ganha = true) => h('img', { class: `selo${ganha ? ' ganho' : ''}`, src: `img/selos/${c.id}.webp`, alt: '', width: 160, height: 160, loading: 'lazy' });
export function avisoNovas(novas) {
  if (!novas.length) return null;
  return h('div', { class: 'novas' }, h('p', { class: 'retorno-tit' }, L('Selo novo!', 'New badge!')),
    h('ul', { class: 'novas-lista' }, novas.map(c => h('li', {}, h('span', { class: 'carimbo' }, selo(c)), h('span', { class: 'novas-nome' }, h('b', {}, L(c.nome.pt, c.nome.en)), c.desc ? h('small', {}, L(c.desc.pt, c.desc.en)) : null)))));
}
