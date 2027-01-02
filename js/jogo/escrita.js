// Parrot.copy: os exercícios de escrever e testar.
//   tira     escrever os textos de uma tela e rodar a tira: o final depende do que a pessoa entende
//   montar   escolher o texto de cada parte da tela; cada combinação dá um final
//   cortar   riscar o que sobra de um texto sem perder obrigação, prazo e exceção
//   achar    apontar na tela a parte que causa o problema
//   banca    teste de compreensão: escolher a pergunta, ler as respostas dos leitores e concluir
import { t, tx, L, getLang } from './i18n.js';
import { h, rico } from './ui.js';
import { montarTela, quadrinho } from './tela.js';
import { pendentes, achado, casa } from './checador.js';
import { medir } from './regua.js';

let serie = 0;
const novoId = p => `${p}-e${++serie}`;
const ERROS = { falta: ['Falta informação', 'Something is missing'], sobra: ['Sobra texto', 'Too much text'], ambigua: ['Ação ambígua', 'Ambiguous action'], tom: ['O tom não combina', 'The tone is off'], inventa: ['Certeza sem prova', 'Certainty without proof'] };
export const nomeErro = k => L(...(ERROS[k] || ERROS.falta));
const vira = (el, cls) => { el.classList.remove('entra'); void el.offsetWidth; el.className = cls; el.classList.add('entra'); };

// ---------- a régua, ao lado de cada campo ----------
export function regua(termos) {
  const el = h('p', { class: 'regua-tx' });
  return { el, medir(txt, max) {
    const m = medir(txt, getLang(), termos), av = [];
    if (max && m.caracteres > max) av.push(L(`passou ${m.caracteres - max} do espaço da tela`, `${m.caracteres - max} over the space on screen`));
    if (m.longa > 20) av.push(L(`uma frase tem ${m.longa} palavras`, `one sentence has ${m.longa} words`));
    m.dificeis.slice(0, 2).forEach(d => av.push(L(`“${d.p}” pode virar “${d.v}”`, `“${d.p}” could be “${d.v}”`)));
    m.termos.filter(d => !m.dificeis.slice(0, 2).some(x => x.p === d.usado)).slice(0, 1).forEach(d => av.push(L(`“${d.usado}” tem outro nome nas outras telas: “${d.certo}”`, `“${d.usado}” goes by another name on other screens: “${d.certo}”`)));
    el.replaceChildren(h('b', {}, `${m.caracteres}${max ? `/${max}` : ''}`), ` ${L('caracteres', 'characters')} · ${m.palavras} ${m.palavras === 1 ? L('palavra', 'word') : L('palavras', 'words')}`, av.length ? h('span', { class: 'rg-av' }, ` ${av.join('; ')}.`) : '');
    return m;
  } };
}
const campoDe = (c, rg, aoMudar, ini) => {
  const id = novoId('tx'), linhas = c.linhas || 1;
  const inp = linhas > 1 ? h('textarea', { id, rows: String(linhas), class: 'campo-tx', autocomplete: 'off' }) : h('input', { id, type: 'text', class: 'campo-tx', autocomplete: 'off' });
  inp.value = ini ?? tx(c.ini) ?? ''; inp.setAttribute('aria-describedby', `${id}-r`); rg.el.id = `${id}-r`;
  inp.addEventListener('input', () => { rg.medir(inp.value, c.max); aoMudar(); }); rg.medir(inp.value, c.max);
  return { c, inp, el: h('div', { class: 'campo' }, h('label', { for: id }, tx(c.rot)), c.nota ? h('p', { class: 'small campo-nota' }, tx(c.nota)) : null, inp, rg.el) };
};
// o quarto quadrinho: a pessoa da história depois de ler a tela
const FINAL = { ok: ['raios-vd', 'feliz'], falta: ['raios-az', 'confusa'], sobra: ['raios-am', 'neutra'], ambigua: ['raios-co', 'susto'], tom: ['raios-co', 'brava'], inventa: ['raios-co', 'susto'] };
const MODO = { ok: 'macio', falta: 'treme', sobra: 'treme', ambigua: 'grito', tom: 'grito', inventa: 'grito' }; // a forma do balão acompanha o tom
const ROSTO = { lia: { feliz: 'feliz', confusa: 'confusa', neutra: 'neutra', susto: 'susto', brava: 'brava', triste: 'triste' }, tatu: { feliz: 'feliz', confusa: 'preocupa', neutra: 'normal', susto: 'preocupa', brava: 'preocupa', triste: 'preocupa' }, garca: { feliz: 'feliz', confusa: 'severa', neutra: 'normal', susto: 'severa', brava: 'severa', triste: 'severa' } };
const NOME = { lia: 'Lia', tatu: 'Seu Protocolo', garca: 'Dona Vírgula' };
// quando a regra não tem fala própria, quem leu a tela reage do seu jeito; a instrução fica só no retorno
const REAGE = {
  falta: [['Li tudo e ainda não sei o que eu preciso saber.', 'I read it all and I still don\'t know what I need to know.'], ['Hum. Falta um pedaço dessa história.', 'Hm. Part of this story is missing.'], ['E o resto? Vou ter de ligar para perguntar.', 'And the rest? I\'ll have to call and ask.']],
  sobra: [['Espera, me perdi no meio. Começo de novo?', 'Wait, I got lost halfway. Do I start again?'], ['Quanta palavra! O que era importante mesmo?', 'So many words! Which bit mattered?'], ['Já chega. Leio depois. Ou nunca.', 'That\'s enough. I\'ll read it later. Or never.']],
  ambigua: [['Entendi de dois jeitos. Qual deles vale?', 'I can read that two ways. Which one is it?'], ['Hã? Isso quer dizer o quê?', 'Huh? What does that mean?'], ['Li três vezes e continuo sem saber o que fazer.', 'I\'ve read it three times and I still don\'t know what to do.']],
  tom: [['Nossa. É assim que vocês falam comigo?', 'Wow. Is that how you talk to me?'], ['Eu só queria uma resposta, não isso.', 'I only wanted an answer, not that.'], ['Perdi a vontade de continuar.', 'I don\'t feel like going on.']],
  inventa: [['Disseram que era certo. E não era!', 'They said it was certain. And it wasn\'t!'], ['Confiei nisso e perdi a viagem.', 'I trusted that and wasted a trip.'], ['De onde tiraram essa certeza?', 'Where did they get that certainty from?']],
};
// a fala da regra cita o texto original: se a palavra já saiu do campo, entra a outra fala. “$x” procura o trecho letra por letra
export function falaDe(r, valores, l = getLang()) {
  if (!r?.se) return r?.fim;
  const txt = (r.onde ? [].concat(r.onde) : Object.keys(valores)).map(c => valores[c] ?? '').join(' \n ');
  return r.se[l].some(p => (p[0] === '$' ? txt.includes(p.slice(1)) : casa(txt, p, { exata: true }))) ? r.fim : r.fim2;
}
// o quadrinho do fim: quem leu, no lugar da história, com a cara e a fala que o texto provocou
export function quadroFinal(ex, tipo, falaTx, vez = 0) {
  const leitor = ex.leitor || 'lia', cena = ex.cena, [raios, humor] = FINAL[tipo] || FINAL.falta, fundo = tipo === 'ok' && cena?.depois ? cena.depois : cena?.fundo && !/^raios/.test(cena.fundo) ? cena.fundo : raios;
  const quem = tipo === 'ok' && ex.sobrio && leitor === 'lia' ? 'lia-sobria-1' : `${leitor}-${ROSTO[leitor][humor]}-${vez % 3 + 1}`; // notícia ruim bem dada: a pessoa entende e segue, sem festa
  return quadrinho({ fundo, final: true, quem: [quem], falas: [{ de: NOME[leitor], t: falaTx || L(...(REAGE[tipo] || REAGE.falta)[vez % 3]), modo: MODO[tipo] || 'treme' }] });
}
export const nomeLeitor = ex => NOME[ex?.leitor || 'lia'];
// o final acontece no lugar da história, e a pose muda a cada tentativa
export function painelFinal(ex) {
  let vez = ex.pose || 0;
  const el = h('div', { class: 'final espera' }, h('p', { class: 'final-pergunta' }, h('b', { 'aria-hidden': 'true' }, '?'), ex.depois ? L('A cidade lê no fim.', 'The city reads it at the end.') : L('O final depende do seu texto.', 'The ending depends on your text.')));
  return { el, mostrar(tipo, falaTx) {
    vira(el, `final ${tipo}`); el.closest('.tira')?.classList.toggle('venceu', tipo === 'ok'); vez = (vez + 1) % 3;
    el.replaceChildren(quadroFinal(ex, tipo, falaTx, vez));
  } };
}
const painel = (n, tit, ...k) => h('section', { class: `tq tq-${n}`, 'aria-label': `${L('Quadro', 'Panel')} ${n}: ${tit}` }, h('p', { class: 'tq-n' }, h('b', {}, String(n)), ' ', tit), ...k);

// ---------- tira ----------
export function tira(ex) {
  const fim = painelFinal(ex), v = () => Object.fromEntries(campos.map(c => [c.c.id, c.inp.value]));
  let vezes = ex.segunda ? 1 : 0, travado = false, ultima = null; const confirmadas = new Set();
  const tela = montarTela(ex.tela), previas = (ex.previas || []).map(p => ({ p, el: h('span', {}) }));
  const pinta = () => { const x = v(); tela.atualizar(x); previas.forEach(({ p, el }) => { let s = x[p.campo] || ''; for (const [k, w] of Object.entries(p.vars || {})) s = s.replaceAll(`{${k}}`, tx(w)); el.textContent = s || '—'; }); guarda?.(x); };
  const guardado = ex.rascunho?.ler?.(), guarda = ex.rascunho && (x => ex.rascunho.guardar(x));
  const campos = ex.campos.map(c => campoDe(c, regua(ex.termos), () => pinta(), guardado?.[c.id]));
  pinta();
  const el = h('div', { class: 'tira' },
    painel(1, L('A situação', 'The situation'), quadrinho(ex.cena)),
    painel(2, L('A tela', 'The screen'), tela.el),
    painel(3, L('A prancheta', 'The drawing board'), h('div', { class: 'prancheta' }, h('span', { class: 'pr-clipe', 'aria-hidden': 'true' }), campos.map(c => c.el), previas.length ? h('div', { class: 'previas' }, h('p', { class: 'small' }, L('Como fica com dados de verdade:', 'How it looks with real data:')), h('dl', {}, previas.map(({ p, el: e }) => h('div', {}, h('dt', {}, tx(p.rot)), h('dd', {}, e))))) : null)),
    painel(4, L('O final', 'The ending'), fim.el));
  return { el, focar: () => campos[0].inp, recomecar: h('button', { type: 'button', class: 'btn vazado', onclick: () => { if (travado) return; campos.forEach(c => { c.inp.value = tx(c.c.ini) || ''; c.inp.dispatchEvent(new Event('input')); }); campos[0].inp.focus(); } }, L('Recomeçar', 'Start over')),
    conferir() {
      const x = v(), l = getLang();
      if (Object.values(x).some(s => !s.trim())) return { vazio: L('Preencha todos os textos antes de rodar.', 'Fill in every text before running it.') };
      if (campos.every(c => c.inp.value.trim() === (tx(c.c.ini) || '').trim())) return { vazio: L('O texto ainda é o original. Mude e rode de novo.', 'The text is still the original. Change it and run it again.') };
      vezes++;
      const pend = pendentes(ex.regras, x, l, confirmadas);
      if (!pend.length) {
        fim.mostrar('ok', ex.fimOk);
        return { ok: true, porque: confirmadas.size ? L('Parte da conferência ficou por sua conta: o jogo não reconheceu as palavras, e você disse que a ideia está lá. Compare com os exemplos abaixo.', 'Part of the check was down to you: the game didn\'t recognise the words, and you said the idea is there. Compare with the examples below.') : null, extra: exemplos(ex, Object.values(x)), valores: x };
      }
      const r = pend[0], soIdeias = pend.every(p => p.tipo === 'quer' || p.tipo === 'evita');
      const disse = falaDe(r, x, l); fim.mostrar(r.erro, disse === ultima ? null : disse); ultima = disse === ultima ? null : disse; // a mesma fala não sai duas vezes seguidas
      const lista = h('ul', { class: 'pendencias' }, juntar(pend, p => p.tipo === 'evita' && achado(p, x, l)));
      const duvida = vezes >= 2 && soIdeias ? h('div', { class: 'duvida' }, h('p', {}, L('O jogo procura ideias, mas não conhece todas as formas de dizer. Releia: se o seu texto já resolve isso, a palavra final é sua.', 'The game looks for ideas, but it doesn\'t know every way of saying them. Read it again: if your text already handles this, you have the last word.')),
        h('button', { type: 'button', class: 'btn mini vazado', onclick: e => { pend.forEach(p => confirmadas.add(p.id)); e.currentTarget.closest('.foco')?.querySelector('[data-verificar]')?.click(); } }, L('Meu texto já diz isso', 'My text already says this'))) : null;
      return { ok: false, quase: pend.length === 1, extra: h('div', {}, lista, duvida), detalhe: `pendentes ${pend.map(p => p.id).join(',')}`, valores: x, pend: pend.map(p => p.id) };
    },
    travar() { travado = true; campos.forEach(c => { c.inp.readOnly = true; }); } };
}
// pendências do mesmo tipo saem debaixo de um título só
export const juntar = (pend, viu = () => null) => [...new Set(pend.map(p => p.erro))].map(e => { const g = pend.filter(p => p.erro === e); return h('li', {}, h('b', {}, `${nomeErro(e)}: `), ...g.flatMap((p, i) => [i ? ' ' : null, rico(p.msg, 'span'), viu(p) ? L(` O que pesou: “${viu(p)}”.`, ` What triggered this: “${viu(p)}”.`) : null])); });
export const exemplos = (ex, meu) => h('div', { class: 'exemplos' }, h('p', { class: 'rac-tit' }, L('Outras respostas que funcionam', 'Other answers that work')), h('ul', {}, ex.exemplos.filter(e => [].concat(tx(e.t)).join('|').toLowerCase() !== meu.map(s => s.trim()).join('|').toLowerCase()).map(e => h('li', {}, h('q', {}, [].concat(tx(e.t)).join(' / ')), ' ', rico(e.nota, 'span', { class: 'small' })))));

// ---------- montar ----------
export function montar(ex) {
  const fim = painelFinal(ex), sel = {}, tela = montarTela(ex.tela);
  const grupos = ex.partes.map(p => {
    const nome = novoId('mt');
    return h('fieldset', { class: 'mt-parte' }, h('legend', {}, tx(p.rot)), p.ops.map((o, i) => { const id = novoId('mo'); return h('label', { class: 'mt-op', for: id }, h('input', { type: 'radio', id, name: nome, value: String(i), onchange: () => { sel[p.id] = i; pinta(); } }), h('span', {}, tx(o.t))); }));
  });
  const pinta = () => tela.atualizar(Object.fromEntries(ex.partes.map(p => [p.id, sel[p.id] == null ? '…' : tx(p.ops[sel[p.id]].t)])));
  pinta();
  const el = h('div', { class: 'tira' }, painel(1, L('A situação', 'The situation'), quadrinho(ex.cena)), painel(2, L('A tela', 'The screen'), tela.el), painel(3, L('A prancheta', 'The drawing board'), h('div', { class: 'prancheta' }, h('span', { class: 'pr-clipe', 'aria-hidden': 'true' }), grupos)), painel(4, L('O final', 'The ending'), fim.el));
  return { el, focar: () => el.querySelector('input'),
    conferir() {
      if (ex.partes.some(p => sel[p.id] == null)) return { vazio: L('Escolha um texto para cada parte da tela.', 'Choose a text for each part of the screen.') };
      const ruins = ex.partes.map(p => p.ops[sel[p.id]]).filter(o => o.erro), briga = (ex.combina || []).find(c => Object.entries(c.se).every(([k, i]) => sel[k] === i));
      if (!ruins.length && !briga) { fim.mostrar('ok', ex.fimOk); return { ok: true }; }
      const r = ruins[0] || briga; fim.mostrar(r.erro, r.fim);
      return { ok: false, quase: ruins.length + (briga ? 1 : 0) === 1, extra: h('ul', { class: 'pendencias' }, [...ruins, !ruins.length && briga].filter(Boolean).map(o => h('li', {}, h('b', {}, `${nomeErro(o.erro)}: `), rico(o.msg, 'span')))), detalhe: `montar ${ex.partes.map(p => sel[p.id]).join('-')}` };
    },
    travar() { el.querySelectorAll('input').forEach(i => { i.disabled = true; }); } };
}

// a explicação continua a frase que começou no trecho citado: “até 10 de março” é o prazo
const emenda = s => (/^(Lia|Seu|Dona|Parrot|[A-ZÀ-Ý]{2,}|I\b)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
// ---------- cortar ----------
export function cortar(ex) {
  const fora = new Set(), conta = h('p', { class: 'ct-conta', role: 'status' });
  const bs = ex.trechos.map((p, i) => h('button', { type: 'button', class: 'ct-t', 'aria-pressed': 'false', onclick: () => { fora.has(i) ? fora.delete(i) : fora.add(i); pinta(); } }, tx(p.t)));
  const n = s => s.trim().split(/\s+/).filter(Boolean).length;
  const pinta = () => { bs.forEach((b, i) => { b.setAttribute('aria-pressed', String(fora.has(i))); b.classList.remove('certo', 'errado'); }); const tot = ex.trechos.reduce((s, p) => s + n(tx(p.t)), 0), fica = ex.trechos.reduce((s, p, i) => s + (fora.has(i) ? 0 : n(tx(p.t))), 0); conta.textContent = L(`${fica} de ${tot} palavras ficaram.`, `${fica} of ${tot} words are left.`); };
  pinta();
  return { el: h('div', { class: 'corte' }, h('p', { class: 'instrucao' }, L('Toque nos trechos que podem sair. Toque de novo para trazer de volta.', 'Tap the parts that can go. Tap again to bring them back.')), h('div', { class: 'ct-folha', role: 'group', 'aria-label': L('Trechos do texto', 'Parts of the text') }, bs.flatMap(b => [b, ' '])), conta), focar: () => bs[0],
    conferir() {
      if (!fora.size) return { vazio: L('Risque pelo menos um trecho antes de verificar.', 'Strike out at least one part before checking.') };
      const perdeu = ex.trechos.map((p, i) => ({ p, i })).filter(({ p, i }) => p.fica === true && fora.has(i)), sobrou = ex.trechos.map((p, i) => ({ p, i })).filter(({ p, i }) => p.fica === false && !fora.has(i));
      bs.forEach(b => b.classList.remove('certo', 'errado'));
      if (!perdeu.length && !sobrou.length) { bs.forEach((b, i) => { if (fora.has(i)) b.classList.add('certo'); }); return { ok: true }; }
      perdeu.forEach(({ i }) => bs[i].classList.add('errado'));
      const li = ({ p }) => { const pq = tx(p.porque), liga = /^(É |That's |It's )/.test(pq); return h('li', {}, `“${tx(p.t).trim().replace(/[.,;:]$/, '')}”${liga ? '' : ':'} `, rico(liga ? pq.replace(/^É /, 'é ').replace(/^(That's|It's) /, 'is ') : emenda(pq), 'span')); };
      // o que foi cortado e faz falta aparece inteiro; do que ainda sobra, só um por vez
      return { ok: false, quase: perdeu.length + sobrou.length === 1, extra: h('div', {}, perdeu.length ? h('p', {}, h('b', {}, L('Você cortou o que a pessoa precisa saber:', 'You cut something people need to know:'))) : null, h('ul', { class: 'pendencias' }, perdeu.map(li), perdeu.length ? null : h('li', {}, h('b', {}, `${nomeErro('sobra')}: `), L(`ainda dá para tirar ${sobrou.length === 1 ? 'um trecho' : `${sobrou.length} trechos`}. `, `there ${sobrou.length === 1 ? 'is still one part' : `are still ${sobrou.length} parts`} you can take out. `), rico(sobrou[0].p.porque, 'span')))), detalhe: `perdeu ${perdeu.length} sobrou ${sobrou.length}` };
    },
    travar() { bs.forEach(b => { b.disabled = true; }); } };
}

// ---------- achar ----------
export function achar(ex) {
  const nome = novoId('ac'), varios = ex.tela.partes.filter(p => p.alvo).length > 1, caixas = [];
  const tela = montarTela(ex.tela, { parte(el, p, i) { if (p.fixo) return el; const id = novoId('ap'), inp = h('input', { type: varios ? 'checkbox' : 'radio', name: nome, id, class: 'visualmente-oculto' }); caixas.push({ inp, p, i }); const lab = h('label', { class: 'ac-p', for: id }, inp, el, h('span', { class: 'ac-m', 'aria-hidden': 'true' })); return lab; } });
  tela.el.addEventListener('change', () => caixas.forEach(c => c.inp.parentElement.classList.remove('certa', 'errada')));
  return { el: h('div', { class: 'achar' }, ex.instrucao && !tx(ex.instrucao) ? null : h('p', { class: 'instrucao' }, ex.instrucao ? tx(ex.instrucao) : varios ? L('Toque em todas as partes da tela que têm o problema.', 'Tap every part of the screen with the problem.') : L('Toque na parte da tela que causa o problema.', 'Tap the part of the screen that causes the problem.')), h('div', { class: 'ac-cena' }, ex.cena ? quadrinho(ex.cena) : null, tela.el)), focar: () => caixas[0].inp,
    conferir() {
      const m = caixas.filter(c => c.inp.checked);
      if (!m.length) return { vazio: L('Toque em uma parte da tela antes de verificar.', 'Tap a part of the screen before checking.') };
      const erradas = m.filter(c => !c.p.alvo), faltam = caixas.filter(c => c.p.alvo && !c.inp.checked);
      m.forEach(c => c.inp.parentElement.classList.add(c.p.alvo ? 'certa' : 'errada'));
      if (!erradas.length && !faltam.length) return { ok: true };
      return { ok: false, quase: erradas.length + faltam.length === 1, porque: erradas[0]?.p.porque, msg: faltam.length && !erradas.length ? L(`Certo até aqui. Falta ${faltam.length === 1 ? 'uma parte' : `${faltam.length} partes`}.`, `Right so far. ${faltam.length === 1 ? 'One part is' : `${faltam.length} parts are`} missing.`) : null, detalhe: `erradas ${erradas.length} faltam ${faltam.length}` };
    },
    travar() { caixas.forEach(c => { c.inp.disabled = true; }); } };
}

// ---------- banca: o teste de compreensão ----------
export function banca(ex) {
  const nq = novoId('bq'), nc = novoId('bc'); let q = null, c = null;
  const respostas = h('div', { class: 'bn-resp', role: 'status' }), conclui = h('fieldset', { class: 'mt-parte', hidden: true }, h('legend', { tabindex: '-1' }, L('2. O que essas respostas permitem dizer?', '2. What do these answers let you say?')), ex.conclusoes.map((o, i) => { const id = novoId('bo'); return h('label', { class: 'mt-op', for: id }, h('input', { type: 'radio', name: nc, id, onchange: () => { c = i; limpa(conclui); } }), rico(o.t, 'span')); }));
  const LEITORES = [['Lia', '24'], ['Ivo', '67'], ['Jana', '41'], ['Téo', '15'], ['Nair', '58']];
  const roda = h('button', { type: 'button', class: 'btn mini', disabled: true, onclick: () => { respostas.replaceChildren(h('p', { class: 'q-tit' }, ex.leitores ? L(`O que responderam ${tx(ex.leitores)}`, `What ${tx(ex.leitores)} answered`) : L('O que cinco pessoas responderam', 'What five people answered')), h('ul', {}, ex.perguntas[q].r.map((r, i) => h('li', {}, h('b', {}, `${LEITORES[i][0]}, ${LEITORES[i][1]} ${L('anos', '')}`.trim()), h('span', { class: 'bn-balao' }, tx(r)))))); conclui.hidden = false; rodou = q; } }, L('Chamar os cinco leitores', 'Call in the five readers'));
  let rodou = null; const limpa = b => b.querySelectorAll('.mt-op').forEach(x => x.classList.remove('certa', 'errada'));
  const el = h('div', { class: 'banca' }, ex.tela ? montarTela(ex.tela).el : null, h('div', { class: 'bn-corpo' }, h('fieldset', { class: 'mt-parte' }, h('legend', { tabindex: '-1' }, L('1. Que pergunta você faz depois que a pessoa lê?', '1. What do you ask once the person has read it?')), ex.perguntas.map((p, i) => { const id = novoId('bp'); return h('label', { class: 'mt-op', for: id }, h('input', { type: 'radio', name: nq, id, onchange: () => { q = i; limpa(el); roda.disabled = false; if (rodou !== null && rodou !== i) { respostas.replaceChildren(); conclui.hidden = true; } } }), rico(p.t, 'span')); })), roda, respostas, conclui));
  return { el, focar: () => el.querySelector('input'),
    conferir() {
      if (q == null) return { vazio: L('Escolha a pergunta do teste.', 'Choose the test question.') };
      if (rodou !== q) return { vazio: L('Chame os leitores para ver o que eles respondem.', 'Call in the readers to see what they answer.') };
      if (c == null) return { vazio: L('Escolha o que as respostas permitem dizer.', 'Choose what the answers let you say.') };
      const okQ = !!ex.perguntas[q].boa, okC = !!ex.conclusoes[c].certa, [b1, b2] = el.querySelectorAll('.mt-parte');
      [[b1, q, okQ], [b2, c, okC]].forEach(([b, i, ok]) => { limpa(b); b.querySelectorAll('.mt-op')[i].classList.add(ok ? 'certa' : 'errada'); });
      const volta = (b, n) => h('button', { type: 'button', class: 'volta-a', onclick: () => { b.scrollIntoView({ block: 'start' }); b.querySelector('legend').focus({ preventScroll: true }); } }, L(`Pergunta ${n}`, `Question ${n}`), ':');
      if (okQ && okC) return { ok: true, porque: ex.conclusoes[c].porque };
      return { ok: false, quase: okQ || okC, extra: h('p', {}, okQ ? volta(b2, 2) : volta(b1, 1), ' ', rico(okQ ? ex.conclusoes[c].porque : ex.perguntas[q].porque, 'span')), detalhe: `pergunta ${q} conclusao ${c}` };
    },
    travar() { el.querySelectorAll('input, button').forEach(i => { i.disabled = true; }); } };
}
