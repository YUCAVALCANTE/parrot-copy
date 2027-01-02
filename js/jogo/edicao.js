// Parrot.copy: a edição que a pessoa leva embora: antes e depois de cada tela, o guia dela, para imprimir ou baixar em .md.
// Vale para o projeto final e para a edição própria da oficina. Nada sai do aparelho: o arquivo é montado aqui.
import { tx, L } from './i18n.js';
import { h, anunciar } from './ui.js';
import { montarTela } from './tela.js';
import * as E from './estado.js';

export function baixar(nome, conteudo, tipo = 'text/markdown;charset=utf-8') {
  const b = conteudo instanceof Blob ? conteudo : new Blob([conteudo], { type: tipo }), a = h('a', { href: URL.createObjectURL(b), download: nome });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); const primeira = !E.estado().ajustes.oficina; E.ajustar('oficina', 1);
  if (primeira) document.dispatchEvent(new CustomEvent('selo-novo', { detail: 'oficina' }));
}
const limpo = s => String(s ?? '').trim();
export const md = s => limpo(s).replace(/([\\`*_[\]<>#|])/g, '\\$1').replace(/\n+/g, ' '); // o texto da pessoa não vira formatação por acidente

// quadros = [{ titulo, campos: [{ id, rot, antes, depois }], tela? }]
export function folhaEdicao({ titulo, sub, quadros, regras = [], extra = null }) {
  return h('article', { class: 'edicao', 'aria-label': titulo }, h('header', { class: 'ed-cab' }, h('p', { class: 'ed-selo' }, L('Edição especial', 'Special edition')), h('h2', {}, titulo), sub ? h('p', {}, sub) : null),
    quadros.map(q => {
      const v = k => Object.fromEntries(q.campos.map(c => [c.id, limpo(c[k])]));
      const lado = (rot, k) => h('div', { class: `ed-lado ed-${k}` }, h('p', { class: 'ed-rot' }, rot), q.tela ? montarTela(q.tela, { valores: v(k) }).el : h('dl', {}, q.campos.map(c => h('div', {}, h('dt', {}, c.rot), h('dd', {}, limpo(c[k]) || '—')))));
      return h('section', { class: 'ed-quadro' }, h('h3', {}, q.titulo), h('div', { class: 'ed-par' }, lado(L('Antes', 'Before'), 'antes'), lado(L('Depois', 'After'), 'depois')));
    }), regras.length ? h('section', { class: 'ed-guia' }, h('h3', {}, L('O guia', 'The guide')), h('ul', {}, regras.map(r => h('li', {}, r)))) : null, extra);
}
export function edicaoMd({ titulo, sub, quadros, regras = [] }) {
  const l = [`# ${md(titulo)}`, '', sub ? `${md(sub)}\n` : ''];
  quadros.forEach(q => { l.push(`## ${md(q.titulo)}`, ''); q.campos.forEach(c => l.push(`**${md(c.rot)}**`, '', `- ${L('Antes', 'Before')}: ${md(c.antes) || '—'}`, `- ${L('Depois', 'After')}: ${md(c.depois) || '—'}`, '')); });
  if (regras.length) l.push(`## ${L('O guia', 'The guide')}`, '', ...regras.map(r => `- ${md(r)}`), '');
  return l.join('\n').replace(/\n{3,}/g, '\n\n');
}
export const botoesEdicao = (dados, arquivo) => [
  h('button', { type: 'button', class: 'btn vazado', onclick: () => { baixar(arquivo, edicaoMd(dados())); anunciar(L('Edição baixada.', 'Edition downloaded.')); } }, L('Baixar em texto (.md)', 'Download as text (.md)')),
  h('button', { type: 'button', class: 'btn vazado', onclick: () => print() }, L('Imprimir ou salvar em PDF', 'Print or save as PDF'))];
// os textos do projeto viram quadros; quem aprovou em outro aparelho vê só as telas que escreveu neste
export function quadrosDoProjeto(P, textos) {
  return P.decisoes.map((d, k) => ({ d, k })).filter(({ d, k }) => d.edicao && textos?.[k]).map(({ d, k }) => ({ titulo: tx(d.tema), tela: d.lab.tela, campos: d.lab.campos.map(c => ({ id: c.id, rot: tx(c.rot), antes: tx(c.ini), depois: textos[k][c.id] })) }));
}
