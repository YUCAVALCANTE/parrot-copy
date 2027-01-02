// Parrot.copy: "Já sei um pouco". Quatro fichas de um ato; com 3 certas, as missões do ato ficam liberadas
// (não contam como concluídas: o certificado continua pedindo cada missão).
import { t, tx, L, nomeMundo } from './i18n.js';
import { h, rico, anunciar, limpar, cena } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { montarExercicio } from './exercicios.js';
import { guia } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';

// a certa não pode cair sempre na mesma letra: as opções giram a cada vez
function embaralhar(ex) { if (!ex.opcoes) return ex; const o = [...ex.opcoes]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { ...ex, opcoes: o }; }

export function telaDiagnostico(C, raiz, ato) {
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o teste', 'Close the test') });
  const vivo = guia(limpar, rico), dizer = vivo.dizer;
  F.lado.append(vivo.el);
  if (!ato) {
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('jaSei')), h('h1', { tabindex: '-1' }, L('Por qual parte você quer começar?', 'Which part do you want to start from?')),
      h('p', { class: 'sub' }, L('Quatro perguntas da parte. Com três certas, as missões dela ficam abertas para você ir direto ao que não sabe. O certificado continua pedindo cada missão.', 'Four questions from the part. Get three right and its missions open, so you can go straight to what you don\'t know. The certificate still asks for every mission.')),
      h('ul', { class: 'lista-atos' }, C.atos.map((a, i) => { const ms = C.mundos.filter(m => m.ato === i + 1); return h('li', {}, h('a', { class: 'ato-placa', href: `#/diagnostico/${i + 1}` },
        h('span', { class: 'ato-vinhetas', 'aria-hidden': 'true' }, ms.map(m => h('img', { src: `img/cena-${String(m.numero).padStart(2, '0')}-pronto.webp`, alt: '', width: 120, height: 86 }))),
        h('span', { class: 'ato-tx' }, h('b', {}, `${t('ato', { n: i + 1 })} · ${tx(a.nome)}`), h('small', {}, ms.map(m => nomeMundo(m.numero)).join(' · '))),
        h('span', { class: 'btn mini' }, L('Fazer 4 perguntas', 'Take 4 questions')))); })));
    dizer(L('Ninguém precisa recomeçar do zero.', 'Nobody needs to start from scratch.'));
    { F.corpo.querySelector('h1').focus({ preventScroll: true }); scrollTo({ top: 0 }); }
    return;
  }
  const mundos = C.mundos.filter(m => m.ato === ato);
  const ids = mundos.flatMap(m => m.missoes);
  // quatro perguntas espalhadas pelo ato: uma de cada mundo, alternando a missão, e a quarta volta ao primeiro mundo
  const fila = [0, 1, 2, 3].map(k => mundos[k % mundos.length].missoes[k % 2 ^ (k >= mundos.length && !(mundos.length % 2) ? 1 : 0)]).map(id => ({ id, ex: embaralhar(C.missoes[id].revisao[0]) }));
  let i = 0, certas = 0; const erradas = [];
  function mostrar() {
    F.progresso(i / fila.length, { atual: i + 1, total: fila.length });
    const it = fila[i], x = montarExercicio(it.ex);
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('jaSei')} · ${t('ato', { n: ato })} · ${i + 1}/${fila.length}`), rico(it.ex.enunciado, 'h1', { tabindex: '-1' }), x.el);
    dizer(L('Responda o que você acha. Aqui não há dica.', 'Answer what you think. No hints here.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn tinta', onclick: async () => {
      const r = await x.conferir();
      if (r.vazio) { anunciar(r.vazio); dizer(r.vazio); return; }
      if (r.ok) certas++; else erradas.push({ ...it, k: i });
      i++; i < fila.length ? mostrar() : fim();
    } }, t('seguir')));
    { F.corpo.querySelector('h1').focus({ preventScroll: true }); scrollTo({ top: 0 }); }
  }
  function fim() {
    F.progresso(1, { atual: fila.length, total: fila.length, fim: true, faltam: erradas.map(e => e.k), concluido: L('Certas', 'Right') });
    const passou = certas >= 3;
    ev('resposta', { licao: `diag-${ato}`, acertou: passou, detalhe: `${certas}/4` });
    if (passou) ids.forEach(id => { if (!E.estado().missoes[id]?.concluida) E.marcarPulada(id); });
    E.registrarAtividade(); E.salvar();
    passou ? (som.fim(), vivo.reagir('feliz')) : vivo.reagir('preocupa');
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('jaSei')} · ${t('ato', { n: ato })}`), h('h1', { tabindex: '-1' }, L(`${certas} de 4 certas`, `${certas} of 4 right`)),
      h('p', { class: 'sub' }, passou ? L('As missões desta parte estão abertas. Vá direto ao que parecer novo.', 'This part\'s missions are open. Go straight to whatever looks new.')
        : L('Melhor fazer as missões desta parte na ordem; elas são curtas no começo.', 'Better to play this part\'s missions in order; they start short.')),
      erradas.length ? h('section', { class: 'diag-erradas' }, h('h2', {}, L('O que escapou', 'What slipped by')), h('ul', {}, erradas.map(({ id, ex }) => h('li', {}, rico(ex.enunciado, 'p', { class: 'de-q' }), h('p', {}, h('b', {}, L('Resposta: ', 'Answer: ')), rico(ex.opcoes.find(o => o.certa).texto, 'span')), rico(ex.explica, 'p'), h('p', { class: 'small' }, L('Quem ensina isto: ', 'Taught in: '), h('b', {}, tx(C.missoes[id].titulo)), ` · ${nomeMundo(C.missoes[id].mundo)}`))))) : null);
    dizer(passou ? L('Pode pular o que já sabe.', 'Skip what you already know.') : L('Sem problema. Vamos juntos.', 'No problem. We\'ll go together.'));
    limpar(F.botoes).append(h('a', { class: 'btn tinta', href: '#/' }, t('paraEstante')));
    { F.corpo.querySelector('h1').focus({ preventScroll: true }); scrollTo({ top: 0 }); }
  }
  mostrar();
}
