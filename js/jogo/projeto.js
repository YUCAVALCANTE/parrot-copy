// Parrot.copy: projeto final, "Edição especial". Doze passos sem dica: a pessoa reescreve um serviço inteiro, uma regra muda no meio
// e o texto passa por um teste com leitores. No parecer, cada passo que voltou mostra o que faltou, e dá para refazer só ele.
// Aprovado, entra em missoes['projeto-final'] = { concluida, nota } (o banco confere no certificado). Os textos ficam só neste aparelho.
import { t, tx, L } from './i18n.js';
import { h, rico, ricoBlocos, fala, anunciar, limpar, rodape, cena } from './ui.js';
import * as E from './estado.js';
import { lerRascunho, guardarRascunho } from './rascunho.js';
import { abrirFoco } from './foco.js';
import { montarExercicio } from './exercicios.js';
import { juntar, regua, falaDe, quadroFinal } from './escrita.js';
import { barraNivel } from './missao.js';
import { folhaEdicao, botoesEdicao, quadrosDoProjeto } from './edicao.js';
import { guia } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { totalFeitas, proximaMissao } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const XP_PROJETO = 300; // uma vez só, na aprovação
const DIM = () => ({ clareza: L('Clareza', 'Clarity'), honestidade: L('Honestidade', 'Honesty'), consistencia: L('Consistência', 'Consistency'), teste: L('Teste', 'Testing') });
const ESCREVE = d => (d.lab.tipo === 'tira' ? L('você escreve', 'you write') : null);

export function telaProjeto(C, raiz) {
  const P = C.projeto, N = P.decisoes.length;
  if (totalFeitas(C) < C.ordem.length) { fechado(C, raiz); return; }
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o projeto', 'Close the project') });
  const G = guia(limpar, rico), dizer = G.dizer; F.lado.append(G.el);
  let feitos = [], textos = [], fila = [], segunda = false, antes = idsGanhas(C, E.estado()); // fila: os passos que faltam, todos ou só os que voltaram
  // o que já foi registrado e escrito fica neste aparelho até o parecer: dá para sair e continuar depois
  const guardado = () => { const g = lerRascunho('projeto');
    return Array.isArray(g?.e) && Array.isArray(g.fila) && g.fila.length && g.fila.every(k => P.decisoes[k]) && P.decisoes.every((_, k) => g.fila.includes(k) || typeof g.e[k]?.ok === 'boolean') && (g.e.length || g.t?.some(Boolean)) ? g : null; };
  const todos = () => P.decisoes.map((_, k) => k), guardar = () => guardarRascunho('projeto', fila.length ? { e: feitos, t: textos, fila, segunda } : null);
  const foco = () => { F.corpo.querySelector('h1').focus({ preventScroll: true }); scrollTo({ top: 0 }); };
  const aprovado = () => !!E.estado().missoes['projeto-final']?.concluida;
  function abertura() {
    aprovado() ? F.progresso(1, { atual: N, total: N, fim: true, concluido: L('Aprovado', 'Passed') }) : F.progresso(0, { atual: 0, total: N }); F.pedirConfirmacao(false);
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)), aprovado() ? h('p', { class: 'pj-aprovado' }, `${L('Aprovado', 'Passed')}${E.estado().missoes['projeto-final'].nota ? ` · ${E.estado().missoes['projeto-final'].nota} ${L('de', 'out of')} 100` : ''}`) : null, fala('parrot', aprovado() ? h('p', {}, L('Você reescreveu o serviço inteiro, da entrada à mensagem difícil. A biblioteca já está usando.', 'You rewrote the whole service, from the entrance to the difficult message. The library is already using it.')) : rico(P.cenario)),
      h('section', { class: 'ideia' }, h('h2', {}, aprovado() ? L('O que você fez', 'What you did') : L('Como funciona', 'How it works')), aprovado() ? null : ricoBlocos(P.como), h('ol', { class: `pf-passos${aprovado() ? ' feitos' : ''}` }, P.decisoes.map(d => h('li', {}, tx(d.tema), !aprovado() && ESCREVE(d) ? h('small', {}, ESCREVE(d)) : null)))));
    dizer(aprovado() ? L('Li a sua edição em voz alta. Duas vezes!', 'I read your edition out loud. Twice!') : L('Hoje a edição é sua. Eu só leio em voz alta.', 'Today the edition is yours. I just read it out loud.')); G.reagir('feliz');
    const g = guardado(), zero = () => { guardarRascunho('projeto', null); feitos = []; textos = []; segunda = false; fila = todos(); passo(); };
    const pronto = aprovado() && !g;
    limpar(F.botoes).append(g ? h('button', { type: 'button', class: 'btn vazado', onclick: () => perguntar(g, zero) }, L('Começar de novo', 'Start over')) : null,
      h('button', { type: 'button', class: `btn ${pronto ? 'vazado' : 'tinta'}`, onclick: g ? () => { feitos = g.e; textos = g.t || []; fila = g.fila; segunda = !!g.segunda; if (fila[0] > VIRA && !segunda && velhos(textos).length) atualizar(textos, guardar, passo, { a: N - fila.length, sai: true }); else passo(); } : zero }, g ? L(`Continuar do passo ${g.fila[0] + 1}`, `Continue from step ${g.fila[0] + 1}`) : pronto ? L('Refazer o projeto', 'Redo the project') : L('Começar o projeto', 'Start the project')),
      !aprovado() ? null : lerRascunho('edicao') ? h('button', { type: 'button', class: `btn ${pronto ? 'tinta' : 'vazado'}`, onclick: fechar }, L('Ver a minha edição', 'See my edition')) : h('a', { class: `btn ${pronto ? 'tinta' : 'vazado'}`, href: '#/certificado' }, t('certificado'))); foco();
  }
  // apagar o que a pessoa escreveu não tem volta: a pergunta diz o quê e quanto, e o foco cai na saída segura
  function perguntar(g, apagar) {
    const n = N - (g.segunda === false || !g.segunda && g.e.length < N ? g.fila.length : 0), voltar = document.activeElement, fecha = () => { dlg.close(); dlg.remove(); };
    const dlg = h('dialog', { class: 'ajustes sair-dialogo', 'aria-labelledby': 'pj-ap' }, h('h2', { id: 'pj-ap' }, L(`Apagar ${!n ? 'o texto que você começou' : n === 1 ? 'o passo que você escreveu' : `os ${n} passos que você escreveu`}?`, `Delete the ${!n ? 'text you started?' : n === 1 ? 'step' : `${n} steps`}${n ? ' you wrote?' : ''}`)), h('p', {}, L('Os textos somem deste aparelho e não voltam.', 'The texts disappear from this device and can\'t be recovered.')),
      h('p', { class: 'acoes' }, h('button', { type: 'button', class: 'btn tinta', onclick: () => { fecha(); voltar?.focus(); } }, L('Guardar os textos', 'Keep the texts')), h('button', { type: 'button', class: 'btn vazado perigo', onclick: () => { fecha(); apagar(); } }, L('Apagar e recomeçar', 'Delete and start over'))));
    dlg.addEventListener('cancel', e => { e.preventDefault(); fecha(); voltar?.focus(); });
    document.body.append(dlg); dlg.showModal(); dlg.querySelector('button').focus();
  }
  const VIRA = P.decisoes.findIndex(d => d.lab.tipo === 'achar'); // o passo em que a regra do serviço muda
  const regraNova = o => Object.fromEntries(Object.entries(o).map(([l, x]) => [l, x.replace(/\b7 (dias|days)\b/, '14 $1').replace(/\b12 (de agosto|August)\b/, '19 $1')])); // na volta, a situação já conta a regra de agora
  function passo() {
    const i = fila[0]; F.progresso((N - fila.length) / N, { atual: i + 1, total: N }); F.pedirConfirmacao(true); G.reagir(null);
    const d = P.decisoes[i], lab = { ...d.lab, segunda, depois: !segunda, ...(segunda && i < VIRA && d.lab.cena ? { cena: { ...d.lab.cena, legenda: regraNova(d.lab.cena.legenda) } } : {}), ...(d.lab.tipo === 'tira' ? { rascunho: { ler: () => textos[i], guardar: v => { textos[i] = v; guardar(); } } } : {}) }, x = montarExercicio(lab);
    const ret = h('div', { class: 'retorno aviso', hidden: true });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('projeto')} · ${tx(d.tema)}`), i === VIRA ? h('p', { class: 'extra-extra' }, L('Extra! Extra!', 'Extra! Extra!')) : null, rico(d.enunciado, 'h1', { tabindex: '-1' }), segunda ? h('div', { class: 'pj-volta' }, h('p', { class: 'retorno-tit' }, L('O que voltou do parecer', 'What came back from the review')), faltou(d, i), d.edicao && i < VIRA ? h('p', {}, h('b', {}, L('A regra de agora: ', 'The rule now: ')), L('o empréstimo é de 14 dias. Retirada em 5 de agosto, devolução até 19.', 'loans last 14 days. Pick up on 5 August, return by the 19th.')) : null) : null, x.el, ret);
    x.el.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat && e.target.matches('input[type=text]')) { e.preventDefault(); F.botoes.querySelector('.tinta').click(); } });
    dizer(segunda ? L('Agora eu digo na hora o que ainda falta.', 'This time I\'ll tell you right away what\'s still missing.') : d.lab.tipo === 'tira' ? L('Aqui não tem dica. Leia em voz alta antes de registrar.', 'No hints here. Read it out loud before you record it.') : L('Pense em quem vai ler sem você por perto.', 'Think of who will read it without you around.'));
    const registrar = r => { feitos[i] = { ok: !!r.ok, pend: r.pend }; if (r.valores) textos[i] = r.valores; fila = fila.slice(1); guardar();
      const segue = () => (fila.length ? passo() : parecer());
      if (i === VIRA && !segunda && velhos(textos).length) atualizar(textos, guardar, segue, { a: N - fila.length, sai: true }); else segue(); };
    limpar(F.botoes).append(x.recomecar, h('button', { type: 'button', class: 'btn tinta', 'data-verificar': '', onclick: async e => {
      const bt = e.currentTarget; bt.disabled = true; let r; try { r = await x.conferir(); } finally { bt.disabled = false; } if (!x.el.isConnected) return;
      if (r.vazio) { ret.hidden = false; ret.className = 'retorno aviso'; limpar(ret).append(h('p', { class: 'retorno-tit' }, r.vazio)); anunciar(r.vazio); return; }
      if (!segunda || r.ok) { if (segunda) som.certo(); registrar(r); return; }
      ret.hidden = false; ret.className = 'retorno nao'; limpar(ret).append(h('p', { class: 'retorno-tit' }, t(r.quase ? 'quase' : 'ainda')), r.porque ? rico(r.porque) : null, r.msg ? h('p', {}, r.msg) : null, r.extra);
      G.reagir('preocupa'); som.erro(); anunciar(ret.innerText);
      if (!F.botoes.querySelector('.pj-assim')) F.botoes.prepend(h('button', { type: 'button', class: 'btn vazado pj-assim', onclick: async () => registrar(await x.conferir()) }, L('Deixar assim', 'Leave it as it is')));
    } }, L('Registrar', 'Save this step'))); foco();
  }
  // as regras que o texto não cumpriu, com a explicação de cada uma; nos outros exercícios, a explicação geral
  function faltou(d, k) {
    const pend = (d.lab.regras || []).filter(r => feitos[k]?.pend?.includes(r.id));
    return pend.length ? h('ul', { class: 'pendencias' }, juntar(pend)) : rico(d.porque_nao);
  }
  // a cidade lê: quem estava na cena do passo, com a cara e a fala que aquele texto provocou
  function reacao(d, k) {
    if (d.lab.tipo !== 'tira' || !textos[k]) return null;
    const r = feitos[k].ok ? null : d.lab.regras.find(x => feitos[k].pend?.includes(x.id));
    return h('div', { class: 'par-cena' }, quadroFinal(d.lab, r ? r.erro : 'ok', r ? falaDe(r, textos[k]) : d.lab.fimOk, k));
  }
  function parecer() {
    const faltam = todos().filter(k => !feitos[k].ok);
    F.progresso(1, { atual: N, total: N, fim: true, faltam, concluido: L('Passos certos', 'Steps right') }); F.pedirConfirmacao(false);
    const pts = (d, k) => (feitos[k].ok ? d.pontos : 0), nota = P.decisoes.reduce((s, d, k) => s + pts(d, k), 0), essenciais = P.decisoes.every((d, k) => !d.essencial || feitos[k].ok), ok = nota >= P.minimo && essenciais;
    ev('resposta', { licao: 'projeto-final', acertou: ok, detalhe: `nota ${nota}` });
    const xpAntes = E.estado().xp || 0;
    if (ok) { const m = E.missao('projeto-final'); if (!m.concluida) E.ganharXp(XP_PROJETO); m.nota = Math.max(m.nota || 0, nota); E.concluirMissao('projeto-final'); E.registrarAtividade(); E.salvar(); guardarRascunho('edicao', { t: textos }); som.fim(); }
    const voltam = faltam, xpGanho = (E.estado().xp || 0) - xpAntes;
    guardarRascunho('projeto', voltam.length ? { e: feitos, t: textos, fila: voltam, segunda: true } : null); // quem sai daqui também pode voltar só ao que faltou
    G.reagir(ok ? 'feliz' : 'preocupa');
    const novas = novasDesde(C, E.estado(), antes), D = DIM(); antes = idsGanhas(C, E.estado());
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, ok ? L('A edição está na rua!', 'The edition is out!') : L('Quase: a prova voltou para a prancheta', 'Almost: the proof is back on the drawing board')),
      h('p', { class: 'fim-xp' }, L(`Nota: ${nota} de 100`, `Score: ${nota} out of 100`), ' ', h('small', {}, L(`(mínimo ${P.minimo})`, `(minimum ${P.minimo})`))),
      ok ? null : h('p', { class: 'pj-falta' }, essenciais ? L(`Ainda não aprovado: faltam ${P.minimo - nota} pontos.`, `Not passed yet: ${P.minimo - nota} points to go.`) : (n => L(`Ainda não aprovado: ${n.length > 1 ? `faltam os passos ${n.join(' e ')}, que são essenciais` : `falta o passo ${n[0]}, que é essencial`}.`, `Not passed yet: ${n.length > 1 ? `steps ${n.join(' and ')} are essential` : `step ${n[0]} is essential`} and came back.`))(P.decisoes.map((d, k) => (d.essencial && !feitos[k].ok ? k + 1 : 0)).filter(Boolean))),
      ok ? h('figure', { class: 'fim-cena pj-festa', 'aria-hidden': 'true' }, cena(10, 'pronto'), h('span', { class: 'pingos' }, [...'PARROTCOPY'].map(x => h('i', {}, x)))) : null,
      xpGanho ? h('p', { class: 'fim-xp' }, `+${xpGanho} XP`) : null, xpGanho ? barraNivel(E.nivel(), E.nivel().n > E.nivel(xpAntes).n) : null,
      ok ? null : h('picture', {}, h('source', { media: '(max-width: 760px)', srcset: 'img/vinheta-parecer-cel.webp' }), h('img', { class: 'vinheta', src: 'img/vinheta-parecer.webp', alt: '', width: 1100, height: 340 })),
      essenciais ? null : h('p', { class: 'retorno aviso' }, L('Um passo essencial ficou com problema. Os outros acertos não compensam: um “reservado” que não aconteceu ou uma regra antiga esquecida faz a pessoa perder a viagem.', 'An essential step has a problem. Other right answers don\'t make up for it: a “reserved” that never happened, or an old rule left behind, sends someone on a wasted trip.')), avisoNovas(novas),
      h('ul', { class: 'rubrica' }, Object.keys(D).map(dim => { const ds = P.decisoes.map((d, k) => [d, k]).filter(([d]) => d.dimensao === dim); return h('li', {}, h('span', {}, D[dim]), h('b', {}, `${ds.reduce((s, [d, k]) => s + pts(d, k), 0)}/${ds.reduce((s, [d]) => s + d.pontos, 0)}`)); })),
      h('ol', { class: 'parecer' }, P.decisoes.map((d, k) => h('li', { class: feitos[k].ok ? 'cheio' : 'parcial' }, h('p', { class: 'par-tit' }, h('b', {}, tx(d.tema), d.essencial ? h('small', {}, ` ${L('essencial', 'essential')}`) : null), h('span', {}, `${feitos[k].ok ? '✓ ' : ''}${pts(d, k)}/${d.pontos}`)), reacao(d, k), feitos[k].ok ? rico(d.porque_ok) : faltou(d, k)))));
    dizer(ok ? L('Leia a edição em voz alta. Se você tropeçar, alguém vai tropeçar também.', 'Read the edition out loud. If you stumble, someone else will too.') : L('Releia o que voltou e refaça só esses passos. O resto já está impresso.', 'Read what came back and redo just those steps. The rest is already printed.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn vazado', onclick: () => { const limpo = () => { guardarRascunho('projeto', null); feitos = []; textos = []; segunda = false; abertura(); }; ok ? limpo() : perguntar({ fila: voltam, e: feitos }, limpo); } }, L('Refazer tudo', 'Redo everything')),
      voltam.length ? h('button', { type: 'button', class: ok ? 'btn vazado' : 'btn tinta', onclick: () => { fila = voltam; segunda = true; guardar(); passo(); } }, voltam.length === 1 ? L(`Refazer só o passo ${voltam[0] + 1}`, `Redo just step ${voltam[0] + 1}`) : L(`Refazer só os ${voltam.length} que voltaram`, `Redo just the ${voltam.length} that came back`)) : null, ok ? h('button', { type: 'button', class: 'btn tinta', onclick: fechar }, L('Ver a minha edição', 'See my edition')) : null);
    foco(); anunciar(F.corpo.querySelector('h1').textContent);
  }
  // A regra mudou no meio do trabalho: antes de fechar, os textos escritos antes da mudança precisam dizer 14 dias
  const VELHA = /(^|[^\d/])(7|sete|seven)[\s-]+(dias|days?)|(uma|1|one|a)\s+(semana|week)\b|\b12\s*\/\s*0?8|\b12 de agosto|\bdia 12\b|\b12(th)?( of)? aug|\baug(ust)? 12/i, NOVA = /14|1[89]|catorze|quatorze|duas semanas|2 semanas|fourteen|nineteen|dezenove|two weeks|fortnight|2 weeks/i;
  const velhos = t => P.decisoes.flatMap((d, k) => (d.edicao && d.edicao !== 'guia' && t?.[k] ? d.lab.campos.filter(c => VELHA.test(t[k][c.id] || '')).map(c => ({ d, k, c })) : []));
  function fechar() {
    const t0 = lerRascunho('edicao')?.t || textos;
    if (!velhos(t0).length) { edicao(); return; }
    atualizar(t0, () => guardarRascunho('edicao', { t: t0 }), edicao, { a: N });
  }
  // logo depois da notícia (ou no fecho, se ainda sobrou algum): os textos da própria pessoa com o prazo antigo
  function atualizar(t0, guarda, segue, { a, sai }) {
    const lista = velhos(t0), resta = lista.length === 1 ? L('Falta revisar 1 texto', '1 text to update') : L(`Falta revisar ${lista.length} textos`, `${lista.length} texts to update`);
    F.progresso(a / N, sai ? { atual: a, total: N } : { atual: N, total: N, fim: true, semConta: true, concluido: resta }); F.pedirConfirmacao(!!sai); G.reagir(null);
    const campos = lista.map(({ d, k, c }, i) => { const rg = regua(), a = h('textarea', { id: `pj-r${i}`, rows: '3', class: 'campo-tx', autocomplete: 'off' }); a.value = t0[k][c.id]; rg.medir(a.value, c.max); a.addEventListener('input', () => rg.medir(a.value, c.max)); return { k, c, a, el: h('div', { class: 'campo' }, h('label', { for: `pj-r${i}` }, `${tx(d.tema)}: ${tx(c.rot)}`), a, rg.el) }; }), ret = h('div', { class: 'retorno nao', hidden: true, role: 'status' });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, L('Falta atualizar os seus textos', 'Your own texts need updating')), h('p', { class: 'sub' }, L('Você escreveu isto quando o empréstimo era de 7 dias. Agora são 14: quem retira na quinta, 5 de agosto, devolve até 19 de agosto. Troque a regra antiga antes de imprimir.', 'You wrote this when loans lasted 7 days. Now it is 14: whoever picks up on Thursday 5 August returns it by 19 August. Replace the old rule before printing.')), campos.map(c => c.el), ret);
    dizer(L('A regra antiga também mora nos textos bons.', 'The old rule lives in good copy too.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn tinta', onclick: () => {
      const falta = campos.filter(c => VELHA.test(c.a.value) || !NOVA.test(c.a.value)); ret.hidden = !falta.length;
      if (falta.length) { limpar(ret).append(h('p', { class: 'retorno-tit' }, t('ainda')), h('ul', { class: 'pendencias' }, falta.map(c => h('li', {}, h('b', {}, `${tx(c.c.rot)}: `), VELHA.test(c.a.value) ? L('ainda traz o prazo antigo.', 'still has the old period.') : L('diga o prazo novo, 14 dias ou 19 de agosto.', 'state the new period, 14 days or 19 August.'))))); G.reagir('preocupa'); som.erro(); anunciar(ret.textContent); return; }
      campos.forEach(c => { t0[c.k][c.c.id] = c.a.value.trim(); }); guarda(); som.certo(); segue();
    } }, sai ? L('Trocar a regra e seguir', 'Replace the rule and go on') : L('Fechar a edição', 'Close the edition'))); foco();
  }
  // O fecho: o serviço inteiro, antes e depois, com os textos da pessoa
  function edicao() {
    F.progresso(1, { atual: N, total: N, fim: true, concluido: L('Edição pronta', 'Edition finished') }); F.pedirConfirmacao(false); G.reagir('feliz');
    const g = lerRascunho('edicao')?.t || textos, guiaK = P.decisoes.findIndex(d => d.edicao === 'guia');
    const dados = () => ({ titulo: L('Biblioteca de ferramentas', 'Tool library'), sub: L('Os textos do serviço, antes e depois.', 'The service\'s copy, before and after.'), quadros: quadrosDoProjeto({ ...P, decisoes: P.decisoes.map(d => (d.edicao === 'guia' ? { ...d, edicao: null } : d)) }, g), regras: g?.[guiaK] ? Object.values(g[guiaK]) : [] });
    limpar(F.corpo).append(h('div', { class: 'fim-cena' }, cena(10, 'pronto')), h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, L('Primeira página', 'Front page')), h('p', { class: 'sub' }, L('O serviço inteiro, com as suas palavras. Serve de portfólio: mostre o antes, o depois e explique uma decisão.', 'The whole service, in your words. It works as a portfolio piece: show the before, the after, and explain one decision.')),
      folhaEdicao(dados()), h('p', { class: 'acoes' }, botoesEdicao(dados, 'parrot-copy-edicao.md')),
      h('section', { class: 'despedida', 'aria-label': L('A despedida', 'The farewell') }, fala('tatu', h('p', {}, L('Li tudo. De pé. E entendi. Não conte a ninguém.', 'I read all of it. Standing up. And I understood. Don\'t tell anyone.'))), fala('garca', h('p', {}, L('Nenhuma vírgula fora do lugar. Quase chorei.', 'Not one comma out of place. I nearly cried.'))), fala('lia', h('p', {}, L('O quadro está na parede. Agora reescreva um serviço de verdade: a oficina tem um modelo em branco.', 'The picture is on the wall. Now rewrite a real service: the workshop has a blank template.')))));
    dizer(L('Diga. Corte. Teste. Depois comece de novo.', 'Say it. Cut it. Test it. Then start again.'));
    limpar(F.botoes).append(h('a', { class: 'btn vazado', href: '#/oficina' }, t('oficina')), h('a', { class: 'btn tinta', href: '#/certificado' }, t('certificado'))); foco(); anunciar(L('Edição pronta.', 'Edition ready.'));
  }
  abertura();
}

function fechado(C, raiz) {
  const P = C.projeto, falta = C.ordem.length - totalFeitas(C), prox = proximaMissao(C);
  limpar(raiz).append(h('div', { class: 'pagina' }, h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')), h('section', { class: 'papel' }, h('div', { class: 'cena-topo' }, cena(10, 'traco')), h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)),
    h('p', { class: 'lead' }, L(`Abre quando as ${C.ordem.length} missões estiverem prontas. ${falta === 1 ? 'Falta 1' : `Faltam ${falta}`}.`, `Opens when all ${C.ordem.length} missions are done. ${falta} to go.`)), fala('parrot', rico(P.cenario)),
    h('ol', { class: 'pf-passos' }, P.decisoes.map(d => h('li', {}, tx(d.tema), ESCREVE(d) ? h('small', {}, ESCREVE(d)) : null))),
    prox ? h('p', { class: 'acoes' }, h('a', { class: 'btn tinta', href: `#/missao/${prox}` }, L('Ir para a próxima missão', 'Go to the next mission'))) : null), rodape()));
  raiz.querySelector('h1').focus();
}
