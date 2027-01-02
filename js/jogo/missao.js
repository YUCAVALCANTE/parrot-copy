// Parrot.copy: uma missão inteira em tela focada.
// Abertura (o caso e a ideia) → etapas → situação nova (transferência) → regra para o caderno → resultado e próxima missão.
import { t, tx, L, nomeMundo } from './i18n.js';
import { h, rico, ricoBlocos, fala, anunciar, limpar, cena, bicho } from './ui.js';
import * as E from './estado.js';
import { lerRascunho, guardarRascunho } from './rascunho.js';
import { abrirFoco } from './foco.js';
import { montarExercicio, contexto } from './exercicios.js';
import { guia } from './mascote.js';
import { falaDoParrot } from './falas.js';
import { nomeLeitor, exemplos } from './escrita.js';
import { quadrinho } from './tela.js';
import { som, vozDoBicho } from './sons.js';
import { ev } from './metricas.js';
import { dominio, liberada } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const TENTAR = ['tira', 'montar', 'cortar', 'banca']; // onde tentar é jogar, errar não tira a marca máxima
const XP_ETAPA = 10, XP_TRANSF = 20, XP_MISSAO = 25, BONUS = { marca: 15, desafio: 20 };

const nivelNovo = nv => L(`Nível ${nv.n}: ${t(`nivelNome${nv.n}`)}!`, `Level ${nv.n}: ${t(`nivelNome${nv.n}`)}!`);
/** A barra do nível no fim da missão e do projeto; quando sobe, o nome do nível aparece em festa. */
export function barraNivel(nv, subiu) {
  const xp = E.estado().xp || 0, barra = h('i'), frac = nv.prox ? Math.min(1, (xp - nv.atual) / (nv.prox - nv.atual)) : 1, falta = nv.prox ? L(`Faltam ${nv.prox - xp} XP para o nível ${nv.n + 1}`, `${nv.prox - xp} XP to level ${nv.n + 1}`) : L('Nível máximo', 'Top level');
  barra.style.width = `${Math.max(3, frac * 100).toFixed(0)}%`;
  return h('div', { class: `fim-nivel${subiu ? ' subiu' : ''}` }, h('p', { class: 'fn-nome' }, subiu ? nivelNovo(nv) : L(`Nível ${nv.n} · ${t(`nivelNome${nv.n}`)}`, `Level ${nv.n} · ${t(`nivelNome${nv.n}`)}`)), h('div', { class: 'regua', 'aria-hidden': 'true' }, barra), h('p', { class: 'small' }, falta));
}
// três quadros que fecham cada ato: o primeiro dia, a mudança e hoje
const tirinhaDoAto = (ato, n) => h('section', { class: 'tirinha', 'aria-labelledby': 'tirinha-t' }, h('h2', { id: 'tirinha-t' }, L(`Fim do ato ${n}: ${tx(ato.nome)}`, `End of act ${n}: ${tx(ato.nome)}`)), h('div', { class: 'tirinha-qs' }, ato.tirinha.map(q => quadrinho(q))));

export function telaMissao(C, raiz, id) {
  const mi = Object.hasOwn(C.missoes, id || '') && C.missoes[id];
  if (!mi) { location.hash = '#/'; return; }
  if (!liberada(C, id)) { guardarRascunho('fechada', tx(mi.titulo)); location.hash = '#/'; return; }
  const mundo = C.mundos[mi.mundo - 1], nn = String(mundo.numero).padStart(2, '0');
  const reg = E.missao(id);
  const passos = ['abertura', ...mi.etapas.map((_, i) => i), 'transf', 'regra'], total = passos.length;
  let passo = Math.min(reg.passo || 0, total - 1), xpGanho = 0;
  const xpAntes = E.estado().xp || 0, retomou = passo > 0, ganhasAntes = idsGanhas(C, E.estado());
  const F = abrirFoco(raiz, { fechar: `#/mundo/${mundo.numero}` });
  const G = guia(limpar, rico), dizer = G.dizer, reagir = G.reagir;
  const palavras = mi.termos?.length ? h('details', { class: 'palavras' }, h('summary', {}, t('termos')), h('dl', {}, mi.termos.map(x => h('div', {}, h('dt', {}, tx(x.t)), h('dd', {}, rico(x.d, 'span')))))) : null;
  F.lado.append(G.el, palavras || '');
  const largo = () => matchMedia('(min-width: 1021px)').matches;
  ev('licao_inicio', { licao: id });

  const kicker = extra => h('p', { class: 'kicker' }, `${t('mundo', { n: nn })} · ${nomeMundo(mundo.numero)} · ${extra || tx(mi.titulo)}${mi.desafio ? ` · ${t('desafioAto')}` : ''}`);
  const botao = (rot, cls, fn) => h('button', { type: 'button', class: `btn ${cls}`, onclick: fn }, rot);
  const focarTitulo = () => { F.corpo.querySelector('h1')?.focus({ preventScroll: true }); scrollTo({ top: 0 }); };
  const mostrar = el => el.scrollIntoView({ block: 'nearest', behavior: document.documentElement.classList.contains('sem-movimento') ? 'auto' : 'smooth' });

  function ir(n) {
    passo = n; E.salvarPasso(id, Math.min(passo, total - 1));
    F.progresso(passo / total, { atual: passo + 1, total }); som.pagina();
    const p = passos[passo];
    F.pedirConfirmacao(p !== 'abertura');
    if (palavras) palavras.open = p === 'abertura' || largo();
    if (p === 'abertura') abertura(); else if (p === 'transf') exercicio(mi.transf, true); else if (p === 'regra') regra(); else exercicio(mi.etapas[p], false, p);
  }

  function abertura() {
    limpar(F.corpo).append(h('div', { class: 'cena-topo' }, cena(mundo.numero, 'pronto')), kicker(L(`missão ${mundo.missoes.indexOf(id) + 1}`, `mission ${mundo.missoes.indexOf(id) + 1}`)), h('h1', { tabindex: '-1', class: 'letreiro' }, tx(mi.titulo)),
      fala(mi.quem, rico(mi.abertura)), mi.aparte ? fala(mi.aparte.quem, rico(mi.aparte.texto)) : null,
      h('section', { class: 'ideia' }, h('h2', {}, t('ideia')), ricoBlocos(mi.ideia)));
    dizer(retomou ? t('retomando') : L('Leia o caso com calma. Quando quiser, comece.', 'Read the case at your own pace. Start when you like.'));
    limpar(F.botoes).append(botao(t('comecarMissao'), 'tinta', () => ir(1)));
    focarTitulo();
  }

  function exercicio(ex, transf, indice) {
    const gaveta = `${id}.${transf ? 'T' : indice}`, x = montarExercicio(ex.tipo === 'tira' ? { ...ex, rascunho: { ler: () => lerRascunho(gaveta), guardar: v => guardarRascunho(gaveta, v) } } : ex), lab = ['tira', 'montar', 'banca'].includes(ex.tipo);
    const retorno = h('div', { class: 'retorno', hidden: true });
    let pista = 0, pedidas = 0, errou = 0, demo = false, resolvido = false, certeza = null;
    const n = ex.pistas.length, leitor = ['tira', 'montar'].includes(ex.tipo) ? nomeLeitor(ex) : null;
    const certezaEl = lab ? null : h('fieldset', { class: 'certeza', hidden: true }, h('legend', {}, t('certeza')),
      [1, 2, 3].map(k => { const i = `cz-${k}`; return h('label', { for: i, class: 'cz' }, h('input', { type: 'radio', name: 'certeza', id: i, value: String(k), class: 'visualmente-oculto', onchange: () => { certeza = k; } }), h('span', {}, t(`certeza${k}`))); })), marcou = h('p', { class: 'cz-marcou', hidden: true });
    limpar(F.corpo).append(kicker(transf ? t('casoNovo') : null), rico(ex.enunciado, 'h1', { tabindex: '-1' }), transf ? h('p', { class: 'sub' }, t('casoNovoTx')) : null,
      ex.apoio ? rico(ex.apoio, 'p', { class: 'apoio' }) : null, (ex.contexto || []).map(contexto), x.el,
      certezaEl, marcou, retorno);
    // a pergunta de certeza só aparece depois que a pessoa mexe na resposta (uma coisa de cada vez)
    if (certezaEl) ['change', 'input', 'click'].forEach(e => x.el.addEventListener(e, () => { if (!resolvido) { certezaEl.hidden = false; marcou.hidden = true; } }));
    reagir(null);
    dizer(transf ? L('Situação nova, mesma ideia. Você consegue.', 'New situation, same idea. You can do it.') : ex.tipo === 'tira' ? L('Escreva e rode a tira. Pode rodar quantas vezes quiser.', 'Write and run the strip. Run it as many times as you like.') : ex.tipo === 'montar' ? L('Troque os textos e veja como a história termina.', 'Swap the words and see how the story ends.')
      : ex.tipo === 'cortar' ? L('Tire até doer. Se fizer falta, a Lia vai sentir.', 'Cut until it hurts. If it was needed, Lia will notice.') : ex.tipo === 'banca' ? L('Pergunte, escute e só depois conclua.', 'Ask, listen, and only then conclude.') : ex.tipo === 'achar' ? L('Se você lesse só isto, o que faria?', 'If you read only this, what would you do?') : L('Leia com calma. A dica está logo abaixo, se precisar.', 'Take your time. There\'s a hint just below if you need it.'));

    const rotDica = () => (pista < n ? `${t('pedirDica')} ${pista + 1}/${n + 1}` : t('exemplo'));
    const dica = k => h('div', { class: 'retorno-dica' }, h('b', {}, L(`Dica ${k + 1}: `, `Hint ${k + 1}: `)), rico(ex.pistas[k], 'span'));
    const caixaDicas = h('div', { class: 'dicas', role: 'status' }); retorno.before(caixaDicas);
    const bDica = botao(rotDica(), 'vazado', () => {
      if (pista < n) { caixaDicas.append(dica(pista)); pista++; pedidas++; bDica.textContent = rotDica(); }
      else { demo = true; caixaDicas.append(h('div', { class: 'raciocinio' }, h('p', { class: 'rac-tit' }, t('exemplo')), ricoBlocos(ex.explica), ex.tipo === 'tira' ? exemplos(ex, []) : null)); bDica.disabled = true; caixaDicas.lastElementChild.tabIndex = -1; caixaDicas.lastElementChild.focus({ preventScroll: true }); }
      mostrar(caixaDicas.lastElementChild);
    });
    const bVer = botao(['tira', 'montar'].includes(ex.tipo) ? L('Rodar a tira', 'Run the strip') : t('verificar'), 'tinta', conferir); bVer.dataset.verificar = '';
    x.el.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat && e.target.matches('input[type=text]')) { e.preventDefault(); bVer.click(); } });
    limpar(F.botoes).append(bDica, x.recomecar || null, bVer);
    focarTitulo();

    let conferindo = false;
    async function conferir() {
      if (resolvido || conferindo) return;
      conferindo = true; bVer.disabled = true;
      let r; try { r = await x.conferir(); } finally { conferindo = false; bVer.disabled = false; }
      if (!retorno.isConnected) return; // a pessoa saiu enquanto a resposta era conferida
      retorno.hidden = false;
      if (r.vazio) { limpar(retorno).append(h('p', { class: 'retorno-tit' }, r.vazio)); retorno.className = 'retorno aviso'; anunciar(r.vazio); mostrar(retorno); return; }
      ev('resposta', { licao: id, exercicio: `${id}.${transf ? 'T' : indice + 1}`, acertou: !!r.ok, detalhe: r.detalhe });
      if (certeza) E.registrarPrevisao(id, transf ? 'transf' : indice, { certeza, acertou: !!r.ok });
      // depois de verificar, a pergunta de certeza vira um registro; ela volta quando a resposta muda
      if (certezaEl) { certezaEl.hidden = true; marcou.hidden = !certeza; if (certeza) marcou.textContent = `${L('Você marcou', 'You marked')}: ${t(`certeza${certeza}`)}`; }
      if (r.ok) {
        resolvido = true; x.travar(); if (ex.tipo === 'tira') guardarRascunho(gaveta, null);
        const primeira = transf ? !reg.transf : !reg.etapas[indice];
        E.registrarEtapa(id, indice, { pista: pedidas, demo, transf, erro: errou });
        if (primeira) { const g = (transf ? XP_TRANSF : XP_ETAPA) / (demo ? 2 : 1); xpGanho += g; E.ganharXp(g); }
        retorno.className = 'retorno ok';
        limpar(retorno).append(h('p', { class: 'retorno-tit' }, t('certo')), certeza === 3 ? h('p', { class: 'calibra' }, t('calibrou')) : null, r.porque ? rico(r.porque) : null, ricoBlocos(ex.explica), r.extra || null);
        dizer(falaDoParrot(true, leitor)); reagir('feliz'); som.certo();
        limpar(F.botoes).append(botao(t('seguir'), 'tinta', () => ir(passo + 1)));
        F.botoes.querySelector('button').focus({ preventScroll: true });
      } else {
        E.registrarErro(id, r.detalhe || ''); if (!TENTAR.includes(ex.tipo)) errou++;
        retorno.className = 'retorno nao';
        limpar(retorno).append(h('p', { class: 'retorno-tit' }, r.quase ? t('quase') : t('ainda')), certeza === 3 ? h('p', { class: 'calibra' }, t('surpresa')) : null,
          r.porque ? rico(r.porque) : null, r.msg ? h('p', {}, r.msg) : null, r.extra || null);
        dizer(falaDoParrot(false, leitor)); reagir('preocupa'); som.erro();
      }
      if (r.ok && lab && !largo()) x.el.querySelector('.venceu .tq-4')?.append(h('button', { type: 'button', class: 'btn mini vazado tq-pq', onclick: () => { retorno.tabIndex = -1; retorno.focus({ preventScroll: true }); retorno.scrollIntoView({ block: 'start' }); } }, L('Por que funciona?', 'Why does it work?'), h('span', { 'aria-hidden': 'true' }, ' ▼')));
      if (!r.ok && r.alvo && !largo()) r.alvo.scrollIntoView({ block: 'center' }); else mostrar(r.ok && lab && x.el.querySelector('.venceu .tq-4') || retorno);
      anunciar(retorno.innerText);
    }
  }

  function regra() {
    limpar(F.corpo).append(kicker(), h('h1', { tabindex: '-1', class: 'letreiro' }, t('regraDiario')), h('div', { class: 'regra-cartao' }, h('p', { class: 'rc-tit' }, tx(mi.titulo)), rico(mi.regra, 'p', { class: 'rc-regra' })));
    dizer(L('Esta vai para o guia. Serve para os seus textos também.', 'This one goes in the guide. It works for your own writing too.')); reagir('feliz');
    limpar(F.botoes).append(botao(L('Anotar e concluir', 'Write it down and finish'), 'tinta', concluir));
    focarTitulo();
  }

  function concluir() {
    const primeira = !E.estado().missoes[id]?.concluida;
    E.concluirMissao(id); F.pedirConfirmacao(false);
    const d = dominio(C, id), bonus = primeira ? [d === 3 && [BONUS.marca, L('marca máxima', 'top mark')], mi.desafio && [BONUS.desafio, L('desafio', 'challenge')]].filter(Boolean) : [];
    if (primeira) { const g = XP_MISSAO + bonus.reduce((s, [v]) => s + v, 0); xpGanho += g; E.ganharXp(g); }
    ev('licao_fim', { licao: id });
    const nv = E.nivel(), subiu = xpGanho > 0 && nv.n > E.nivel(xpAntes).n;
    F.progresso(1, { atual: total, total, fim: true }); som.fim();
    setTimeout(() => { if (F.corpo.isConnected && F.corpo.querySelector('.fim')) vozDoBicho(); }, 2100); // depois da música, o bicho comemora
    const r0 = E.missao(id), soNova = d < 3 && r0.transf?.demo && mi.etapas.every((_, i) => r0.etapas[i] && !r0.etapas[i].demo), atoPronto = C.mundos.filter(m => m.ato === mundo.ato).every(m => m.missoes.every(x => E.estado().missoes[x]?.concluida));
    const novas = novasDesde(C, E.estado(), ganhasAntes);
    const prox = C.ordem[C.ordem.indexOf(id) + 1], feitas = mundo.missoes.filter(m => E.estado().missoes[m]?.concluida).length;
    const pronto = feitas === mundo.missoes.length, falta = mundo.missoes.length - feitas;
    if (primeira && pronto) guardarRascunho('impresso', String(mundo.numero));
    const quem = mi.quem === 'parrot' ? ['lia', 'tatu'][mundo.numero % 2] : mi.quem;
    limpar(F.corpo).append(h('div', { class: 'fim' },
      h('figure', { class: 'fim-cena', 'aria-hidden': 'true' }, cena(mundo.numero, pronto ? 'pronto' : 'traco'), bicho(quem, 'fim-bicho'), h('span', { class: 'pingos' }, [...'PARROTCOPY'].map(x => h('i', {}, x)))),
      kicker(), h('h1', { tabindex: '-1', class: 'letreiro' }, pronto ? L(`Quadro impresso: ${nomeMundo(mundo.numero)}`, `Panel printed: ${nomeMundo(mundo.numero)}`) : t('fimTitulo')),
      h('p', { class: 'fim-xp' }, xpGanho ? t('fimXp', { n: xpGanho }) : L('Sem XP novo: esta você já tinha feito.', 'No new XP: you had done this one before.'), bonus.map(([v, r]) => h('small', {}, L(` ${r}: +${v}`, ` ${r}: +${v}`)))), xpGanho ? barraNivel(nv, subiu) : null, avisoNovas(novas),
      h('p', {}, pronto ? L('As três missões estão feitas, e o quadro ganhou cor.', 'All three missions are done, and the panel is now in colour.') : L(`${falta === 1 ? 'Falta uma missão' : `Faltam ${falta} missões`} para este quadro ganhar cor. Por enquanto ele está só no nanquim.`, `${falta} more mission${falta > 1 ? 's' : ''} until this panel gets its colours. For now it is just ink.`)),
      h('div', { class: `marca-missao d${d}` }, h('b', {}, t('fimNivel', { n: t(`nivel${d}`) })), h('p', {}, soNova ? L('Você fez as etapas sem abrir o raciocínio; faltou só a situação nova. Refaça sem ele e a marca sobe.', 'You did the steps without opening the worked example; only the new situation needed it. Redo it without and the mark goes up.') : t(`nivelExp${d}`))),
      primeira && atoPronto ? tirinhaDoAto(C.atos[mundo.ato - 1], mundo.ato) : null));
    if (palavras) palavras.open = false;
    dizer(prox ? L(`A próxima: “${tx(C.missoes[prox].titulo)}”`, `Up next: “${tx(C.missoes[prox].titulo)}”`) : L('Os dez quadros estão coloridos. Falta a edição especial!', 'All ten panels are in colour. Only the special edition is left!')); reagir('feliz');
    limpar(F.botoes).append(botao(t('paraEstante'), 'vazado', () => { location.hash = '#/'; }),
      prox ? botao(t('proxima'), 'tinta', () => { location.hash = `#/missao/${prox}`; }) : C.projeto ? botao(t('projeto'), 'tinta', () => { location.hash = '#/projeto'; }) : null);
    focarTitulo(); anunciar(`${t('fimTitulo')}. ${xpGanho ? t('fimXp', { n: xpGanho }) : ''}${subiu ? ` ${nivelNovo(nv)}` : ''}`);
  }
  ir(passo);
}
