// Parrot.copy: projeto final, "A edição da cidade". Dez passos sem dica: bancadas, Python, marcação e decisões. No meio, chegam cartas de outra origem.
// No fim, o parecer por dimensão da rubrica (dá para refazer só os passos que voltaram) e a página que a pessoa escreve e imprime.
// Aprovado, entra em missoes['projeto-final'] = { concluida, nota } (o banco confere no certificado).
import { t, tx, L } from './i18n.js';
import { h, rico, ricoBlocos, fala, anunciar, limpar, rodape, cena } from './ui.js';
import * as E from './estado.js';
import { lerRascunho, guardarRascunho } from './rascunho.js';
import { abrirFoco } from './foco.js';
import { contexto, montarExercicio } from './exercicios.js';
import { guia } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { totalFeitas, proximaMissao } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const DIM = () => ({ preparacao: L('Preparação', 'Preparation'), modelo: L('Modelo', 'Model'), erros: L('Erros', 'Mistakes'), decisao: L('Decisão', 'Decision') });
const BANCADA = () => L('na mesa', 'hands-on');

export function telaProjeto(C, raiz) {
  const P = C.projeto, N = P.decisoes.length;
  if (totalFeitas(C) < C.ordem.length) { fechado(C, raiz); return; }
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o projeto', 'Close the project') });
  const G = guia(limpar, rico), dizer = G.dizer; F.lado.append(G.el);
  const escolhas = []; let antes = idsGanhas(C, E.estado());
  // os passos já registrados ficam guardados neste aparelho até o parecer: dá para sair e continuar depois
  const guardado = () => { const g = lerRascunho('projeto'), serve = (x, k) => (P.decisoes[k].lab ? typeof x?.ok === 'boolean' : !!P.decisoes[k].opcoes[x]);
    return Array.isArray(g?.e) && Array.isArray(g.fila) && g.fila.length && g.e.length && g.fila.every(k => P.decisoes[k]) && P.decisoes.every((_, k) => g.fila.includes(k) || serve(g.e[k], k)) ? g : null; };
  let fila = []; // os passos que faltam: os dez, ou só os que voltaram do parecer
  const todos = () => P.decisoes.map((_, k) => k), guardar = () => guardarRascunho('projeto', fila.length ? { e: escolhas, fila } : null);
  const foco = () => { F.corpo.querySelector('h1').focus({ preventScroll: true }); scrollTo({ top: 0 }); };
  function abertura() {
    F.progresso(0, { atual: 0, total: N });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)), fala('parrot', rico(P.cenario)),
      h('section', { class: 'ideia' }, h('h2', {}, L('Como funciona', 'How it works')), ricoBlocos(P.como), h('ol', { class: 'pf-passos' }, P.decisoes.map(d => h('li', {}, tx(d.tema), d.lab ? h('small', {}, BANCADA()) : null)))));
    dizer(L('Hoje a prensa é sua. Eu só repito o que você imprimir.', 'Today the press is yours. I only repeat what you print.')); G.reagir('feliz');
    const g = guardado(), zero = () => { guardarRascunho('projeto', null); escolhas.length = 0; fila = todos(); passo(); };
    limpar(F.botoes).append(E.estado().missoes['projeto-final']?.concluida ? h('button', { type: 'button', class: 'btn vazado', onclick: pagina }, L('Escrever a página', 'Write the page')) : null, g ? h('button', { type: 'button', class: 'btn vazado', onclick: zero }, L('Começar de novo', 'Start over')) : null,
      h('button', { type: 'button', class: 'btn tinta', onclick: g ? () => { escolhas.splice(0, escolhas.length, ...g.e); fila = g.fila; passo(); } : zero }, g ? L(`Continuar do passo ${g.fila[0] + 1}`, `Continue from step ${g.fila[0] + 1}`) : L('Começar o projeto', 'Start the project'))); foco();
  }
  function passo() {
    const i = fila[0]; F.progresso((N - fila.length) / N, { atual: i + 1, total: N }); F.pedirConfirmacao(true); G.reagir(null);
    const d = P.decisoes[i], x = montarExercicio(d.lab || { tipo: 'escolha', enunciado: d.enunciado, opcoes: d.opcoes });
    const aviso = h('p', { class: 'retorno aviso', hidden: true, role: 'status' });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('projeto')} · ${tx(d.tema)}`), rico(d.enunciado, 'h1', { tabindex: '-1' }), (d.contexto || []).map(contexto), x.el, aviso);
    x.el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input[type=text]')) { e.preventDefault(); F.botoes.querySelector('.tinta').click(); } });
    dizer(d.lab ? L('Aqui não tem dica. Registre quando achar que está pronto.', 'No hints here. Record it when you think it\'s ready.') : L('Pense em quem escreveu a carta e em quem vai ler a página.', 'Think of who wrote the letter and who will read the page.'));
    limpar(F.botoes).append(d.lab ? x.recomecar : null, h('button', { type: 'button', class: 'btn tinta', onclick: async e => {
      const bt = e.currentTarget; bt.disabled = true; let r; try { r = await x.conferir(); } finally { bt.disabled = false; } if (!x.el.isConnected) return;
      if (r.vazio) { aviso.hidden = false; aviso.textContent = r.vazio; anunciar(r.vazio); return; }
      escolhas[i] = d.lab ? { ok: !!r.ok } : [...F.corpo.querySelectorAll('input[type=radio]')].findIndex(y => y.checked);
      fila = fila.slice(1); guardar(); fila.length ? passo() : parecer();
    } }, L('Registrar', 'Record'))); foco();
  }
  function parecer() {
    F.progresso(1, { atual: N, total: N, fim: true, concluido: L('Edição pronta', 'Edition finished') }); F.pedirConfirmacao(false);
    const max = d => d.pontos || Math.max(...d.opcoes.map(o => o.pontos)), pts = (d, k) => (d.lab ? (escolhas[k].ok ? d.pontos : 0) : d.opcoes[escolhas[k]].pontos);
    const nota = P.decisoes.reduce((s, d, k) => s + pts(d, k), 0), essenciais = P.decisoes.every((d, k) => !d.essencial || pts(d, k) === max(d)), ok = nota >= P.minimo && essenciais;
    ev('resposta', { licao: 'projeto-final', acertou: ok, detalhe: `nota ${nota}` });
    if (ok) { const m = E.missao('projeto-final'); m.nota = Math.max(m.nota || 0, nota); E.concluirMissao('projeto-final'); E.registrarAtividade(); E.salvar(); som.fim(); }
    const voltam = P.decisoes.map((d, k) => k).filter(k => pts(P.decisoes[k], k) < max(P.decisoes[k]));
    if (!ok) guardarRascunho('projeto', { e: escolhas, fila: voltam }); // quem sai daqui também pode voltar só ao que faltou
    G.reagir(ok ? 'feliz' : 'preocupa');
    const novas = novasDesde(C, E.estado(), antes), D = DIM(); antes = idsGanhas(C, E.estado());
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, ok ? L('A edição está na rua!', 'The edition is out!') : L('Quase: a prova volta para a bancada', 'Almost: the proof goes back to the bench')),
      h('p', { class: 'fim-xp' }, L(`Nota: ${nota} de 100 (mínimo ${P.minimo})`, `Score: ${nota} out of 100 (minimum ${P.minimo})`)),
      essenciais ? null : h('p', { class: 'retorno aviso' }, L('Um dos passos essenciais ficou com problema. Eles não se compensam com outros acertos: um nome publicado ou uma medida inflada chega a pessoas de verdade.', 'One of the essential steps has a problem. Other right answers don\'t offset it: a published name or an inflated score reaches real people.')), avisoNovas(novas),
      h('ul', { class: 'rubrica' }, Object.keys(D).map(dim => { const ds = P.decisoes.map((d, k) => [d, k]).filter(([d]) => d.dimensao === dim); return h('li', {}, h('span', {}, D[dim]), h('b', {}, `${ds.reduce((s, [d, k]) => s + pts(d, k), 0)}/${ds.reduce((s, [d]) => s + max(d), 0)}`)); })),
      h('ol', { class: 'parecer' }, P.decisoes.map((d, k) => { const p = pts(d, k), m = max(d); return h('li', { class: p === m ? 'cheio' : 'parcial' }, h('p', { class: 'par-tit' }, h('b', {}, tx(d.tema)), h('span', {}, `${p === m ? '✓ ' : ''}${p}/${m}`)), rico(d.lab ? (p === m ? d.porque_ok : d.porque_nao) : d.opcoes[escolhas[k]].porque)); })));
    dizer(ok ? L('Você leu, mediu, conferiu os erros e disse o que não sabe. Agora escreva a página: a diretora está esperando.', 'You read, measured, checked the mistakes and said what you don\'t know. Now write the page: the director is waiting.') : L('Leia o parecer e refaça só os passos que voltaram. Vale a melhor nota.', 'Read the verdict and redo just the steps that came back. Your best score counts.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn vazado', onclick: () => { guardarRascunho('projeto', null); escolhas.length = 0; abertura(); } }, L('Refazer tudo', 'Redo everything')),
      voltam.length ? h('button', { type: 'button', class: ok ? 'btn vazado' : 'btn tinta', onclick: () => { fila = voltam; guardar(); passo(); } }, voltam.length === 1 ? L(`Refazer só o passo ${voltam[0] + 1}`, `Redo just step ${voltam[0] + 1}`) : L(`Refazer só os ${voltam.length} que faltaram`, `Redo just the ${voltam.length} that fell short`)) : null, ok ? h('button', { type: 'button', class: 'btn tinta', onclick: pagina }, L('Escrever a página', 'Write the page')) : null);
    foco(); anunciar(F.corpo.querySelector('h1').textContent);
  }
  // O fecho: a pessoa escolhe o que entra na página, a oficina devolve o que não serve, e a folha sai da prensa.
  const mostrar = el => el.scrollIntoView({ block: 'nearest', behavior: document.documentElement.classList.contains('sem-movimento') ? 'auto' : 'smooth' });
  function pagina() {
    F.progresso(1, { atual: N, total: N, fim: true, concluido: L('Edição pronta', 'Edition finished') }); F.pedirConfirmacao(false); G.reagir(null);
    const Q = P.pagina, v = {}, volta = h('div', { class: 'retorno', hidden: true, role: 'status' });
    const campos = Q.campos.map(c => h('fieldset', { class: 'ms-campo um pg-campo' }, h('legend', {}, tx(c.rot)), c.apoio ? contexto(c.apoio) : null,
      c.ops.map((o, k) => { const id = `pg-${c.id}-${k}`; return h('div', { class: 'ms-op' }, h('input', { type: 'radio', name: `pg-${c.id}`, id, onchange: () => { v[c.id] = k; volta.hidden = true; } }), h('label', { for: id }, rico(o.t, 'span'))); })));
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, L('A página da diretora', 'The director\'s page')), h('p', { class: 'sub' }, L('O parecer já está dado. Falta responder à pergunta dela: três escolhas, e a prensa roda.', 'The verdict is in. What\'s left is her question: three choices, and the press rolls.')), campos, volta);
    dizer(L('Ela vai ler isto de pé, em um minuto.', 'She\'ll read this standing up, in one minute.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn tinta', onclick: () => {
      const falta = Q.campos.filter(c => v[c.id] == null), ruim = Q.campos.filter(c => v[c.id] != null && !c.ops[v[c.id]].ok); volta.hidden = false;
      if (falta.length) { volta.className = 'retorno aviso'; limpar(volta).append(h('p', { class: 'retorno-tit' }, L('Falta escolher antes de imprimir.', 'Choose all three before printing.')), h('ul', {}, falta.map(c => h('li', {}, tx(c.rot))))); }
      else if (ruim.length) { volta.className = 'retorno nao'; limpar(volta).append(h('p', { class: 'retorno-tit' }, L('O Bento devolveu a prova', 'Bento sent the proof back')), ruim.map(c => rico(c.ops[v[c.id]].porque))); G.reagir('preocupa'); som.erro(); }
      else { impressa(Object.fromEntries(Q.campos.map(c => [c.id, tx(c.ops[v[c.id]].linha)]))); return; }
      anunciar(volta.textContent); mostrar(volta);
    } }, L('Imprimir', 'Print'))); foco();
  }
  function impressa(linhas) {
    const Q = P.pagina, folha = tx(Q.folha).replace(/\{(\w+)\}/g, (_, k) => linhas[k]), [tit, sub, ...resto] = folha.split('\n');
    som.fim(); G.reagir('feliz');
    limpar(F.corpo).append(h('div', { class: 'fim-cena' }, cena(12, 'pronto')), h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, L('Saiu da prensa', 'Off the press')),
      h('article', { class: 'folha-final' }, h('p', { class: 'ff-tit' }, tit), h('p', { class: 'ff-sub' }, sub), resto.join('\n').trim().split('\n\n').map(b => { const [c, ...ls] = b.split('\n'); return h('section', {}, h('h2', {}, c), ls.map(l => h('p', {}, l))); })),
      h('section', { class: 'despedida', 'aria-label': L('A despedida', 'The farewell') }, Q.cena.map(([q, x]) => fala(q, rico(x)))));
    dizer(L('A chave está no gancho. A oficina livre não fecha.', 'The key is on the hook. The open workshop never closes.'));
    limpar(F.botoes).append(h('a', { class: 'btn vazado', href: '#/oficina' }, t('oficina')), h('a', { class: 'btn tinta', href: '#/certificado' }, t('certificado'))); foco(); anunciar(L('Página impressa.', 'Page printed.'));
  }
  abertura();
}

function fechado(C, raiz) {
  const P = C.projeto, falta = C.ordem.length - totalFeitas(C), prox = proximaMissao(C);
  limpar(raiz).append(h('div', { class: 'pagina' }, h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')), h('section', { class: 'papel' }, h('div', { class: 'cena-topo' }, cena(12, 'traco')), h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)),
    h('p', { class: 'lead' }, L(`Abre quando as ${C.ordem.length} missões estiverem prontas. ${falta === 1 ? 'Falta 1' : `Faltam ${falta}`}.`, `Opens when all ${C.ordem.length} missions are done. ${falta} to go.`)), fala('parrot', rico(P.cenario)),
    h('ol', { class: 'pf-passos' }, P.decisoes.map(d => h('li', {}, tx(d.tema), d.lab ? h('small', {}, BANCADA()) : null))),
    prox ? h('p', { class: 'acoes' }, h('a', { class: 'btn tinta', href: `#/missao/${prox}` }, L('Ir para a próxima missão', 'Go to the next mission'))) : null), rodape()));
  raiz.querySelector('h1').focus();
}
