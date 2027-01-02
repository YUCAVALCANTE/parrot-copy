// Parrot.copy: a oficina livre. Três mesas, sem nota: a régua e a voz para qualquer texto, a tira em quadrinhos (sai em PNG)
// e a edição de um serviço seu, com seis telas, régua de si mesmo, teste com leitores e guia (sai em .md ou impressa).
// O que a pessoa escreve fica guardado só neste aparelho; não vai para a conta nem para as métricas.
import { t, tx, L, getLang } from './i18n.js';
import { h, limpar, rodape, anunciar } from './ui.js';
import { regua } from './escrita.js';
import { medir } from './regua.js';
import { baixar, folhaEdicao, botoesEdicao } from './edicao.js';
import { lerRascunho, guardarRascunho } from './rascunho.js';
import * as E from './estado.js';

const botao = (rot, cls, fn) => h('button', { type: 'button', class: `btn ${cls}`, onclick: fn }, rot);
const campo = (id, rot, el, nota) => { el.id = id; return h('div', { class: 'campo' }, h('label', { for: id }, rot), nota ? h('p', { class: 'small campo-nota' }, nota) : null, el); };
const area = (linhas = 2, v = '') => { const x = h('textarea', { rows: String(linhas), class: 'campo-tx', autocomplete: 'off' }); x.value = v; const cresce = () => { if (!x.scrollHeight) return; x.style.height = 'auto'; x.style.height = `${x.scrollHeight + x.offsetHeight - x.clientHeight}px`; }; x.addEventListener('input', cresce); requestAnimationFrame(cresce); return x; };
const mesa = (n, tit, intro, ...k) => h('section', { class: 'of-mesa', 'aria-labelledby': `of-${n}` }, h('h2', { id: `of-${n}` }, tit), h('p', {}, intro), ...k);

// ---------- mesa 1: a régua e a voz ----------
function mesaRegua() {
  const r0 = lerRascunho('regua'), g0 = typeof r0?.t === 'string' ? r0 : null, tx1 = area(5, g0?.t ?? L('Prezado usuário, informamos que sua solicitação foi indeferida em razão da ausência de documentação comprobatória, devendo o interessado providenciar a regularização mediante novo protocolo.', 'Dear user, please be advised that your application has been declined owing to the absence of supporting documentation, and the applicant must therefore remedy this by means of a new submission.'));
  const lim = h('input', { type: 'text', inputmode: 'numeric', class: 'campo-tx of-num', autocomplete: 'off', value: g0?.l }), saida = h('div', { class: 'of-res', role: 'status' });
  const falar = botao(L('Ouvir em voz alta', 'Hear it out loud'), 'vazado', () => {
    const s = window.speechSynthesis; if (!s) return; if (s.speaking) { s.cancel(); return; }
    const u = new SpeechSynthesisUtterance(tx1.value); u.lang = getLang() === 'en' ? 'en-GB' : 'pt-BR'; const v = s.getVoices().find(x => x.lang.replace('_', '-').startsWith(getLang())); if (v) u.voice = v; s.speak(u);
  });
  if (!('speechSynthesis' in window)) falar.hidden = true;
  const mede = () => {
    const max = Math.max(0, parseInt(lim.value, 10) || 0), m = medir(tx1.value, getLang());
    if (!m.palavras) { limpar(saida).append(h('p', {}, L('Escreva alguma coisa para medir.', 'Write something to measure.'))); return; }
    const d = (r, v) => h('div', {}, h('dt', {}, r), h('dd', {}, v));
    limpar(saida).append(h('dl', { class: 'of-med' }, d(L('Caracteres', 'Characters'), max ? `${m.caracteres}/${max}` : m.caracteres), d(L('Palavras', 'Words'), m.palavras), d(L('Frases', 'Sentences'), m.frases), d(L('Maior frase', 'Longest sentence'), L(`${m.longa} ${m.longa === 1 ? 'palavra' : 'palavras'}`, `${m.longa} ${m.longa === 1 ? 'word' : 'words'}`))),
      h('ul', { class: 'pendencias' }, max && m.caracteres > max ? h('li', {}, L(`Passou ${m.caracteres - max} do limite que você marcou.`, `${m.caracteres - max} over the limit you set.`)) : null, m.longa > 20 ? h('li', {}, L('Há uma frase com mais de 20 palavras. Procure onde cabe um ponto.', 'One sentence has more than 20 words. Look for a place for a full stop.')) : null,
        m.dificeis.map(x => h('li', {}, h('b', {}, x.p), ' ', L('pode virar', 'could be'), ' ', h('b', {}, x.v), '.')), !m.dificeis.length && m.longa <= 20 && !(max && m.caracteres > max) ? h('li', {}, L('A régua não achou nada. Ela não sabe se o texto é verdadeiro nem se faz sentido: isso é com você e com os leitores.', 'The ruler found nothing. It can\'t tell whether the text is true or makes sense: that is up to you and your readers.')) : null));
  };
  let espera; [tx1, lim].forEach(x => x.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(() => { mede(); guardarRascunho('regua', { t: tx1.value, l: lim.value }); }, 350); })); mede();
  return mesa(1, L('A régua e a voz', 'The ruler and the voice'), L('Cole qualquer texto: um aviso do prédio, um e-mail, um botão. A régua mede e aponta palavras que têm outra mais comum. Depois ouça: o que custa a falar costuma custar a ler.', 'Paste any text: a notice from your building, an email, a button. The ruler measures it and points out words that have a more common one. Then listen: what is hard to say is often hard to read.'),
    h('div', { class: 'of-duas' }, h('div', {}, campo('of-rg', L('O texto', 'The text'), tx1), campo('of-li', L('Limite de caracteres, se houver', 'Character limit, if any'), lim), h('p', { class: 'acoes' }, falar)), saida));
}

// ---------- mesa 2: a tira ----------
const FUNDOS = [['raios-am', 'Raios amarelos', 'Yellow rays'], ['raios-az', 'Raios azuis', 'Blue rays'], ['raios-co', 'Raios coral', 'Coral rays'], ['raios-vd', 'Raios verdes', 'Green rays'], ['rua', 'A rua', 'The street'], ['balcao', 'O balcão', 'The counter'], ['quarto', 'O quarto', 'The bedroom'], ['onibus', 'O ônibus', 'The bus'], ['loja', 'A loja', 'The shop'], ['casa', 'A casa', 'The house'], ['banca', 'A banca', 'The newsstand']];
const GENTE = [['parrot', 'Parrot', 'Parrot'], ['parrot-feliz', 'Parrot, feliz', 'Parrot, happy'], ['parrot-preocupa', 'Parrot, com dúvida', 'Parrot, worried'], ['lia-neutra', 'Lia', 'Lia'], ['lia-feliz', 'Lia, feliz', 'Lia, happy'], ['lia-confusa', 'Lia, confusa', 'Lia, confused'], ['lia-brava', 'Lia, brava', 'Lia, angry'], ['lia-susto', 'Lia, de susto', 'Lia, startled'], ['lia-triste', 'Lia, triste', 'Lia, sad'], ['tatu-normal', 'Seu Protocolo', 'Seu Protocolo'], ['tatu-feliz', 'Seu Protocolo, feliz', 'Seu Protocolo, happy'], ['tatu-preocupa', 'Seu Protocolo, preocupado', 'Seu Protocolo, worried'], ['garca-normal', 'Dona Vírgula', 'Dona Vírgula'], ['garca-feliz', 'Dona Vírgula, feliz', 'Dona Vírgula, happy'], ['garca-severa', 'Dona Vírgula, séria', 'Dona Vírgula, stern']];
const TIRA0 = () => [{ f: 'quarto', g: 'lia-confusa', l: L('Terça, 22h.', 'Tuesday, 10 pm.'), b: L('“Erro 409”? O que eu quebrei?', '“Error 409”? What did I break?') }, { f: 'banca', g: 'parrot', l: '', b: L('Diga. Corte. Teste.', 'Say it. Cut it. Test it.') }, { f: 'raios-vd', g: 'lia-feliz', l: L('No dia seguinte…', 'The next day…'), b: L('São duas por vez. Agora entendi!', 'Two at a time. Now I get it!') }];
const imagens = new Map();
const imagem = src => { if (!imagens.has(src)) { const i = new Image(); i.src = src; imagens.set(src, i.decode().then(() => i, () => { imagens.delete(src); return null; })); } return imagens.get(src); };
function linhasDe(g, s, larg) { const sai = []; let l = ''; for (let p of s.split(/\s+/)) { while (g.measureText(p).width > larg && p.length > 1) { let n = p.length - 1; while (n > 1 && g.measureText(p.slice(0, n)).width > larg) n--; if (l) { sai.push(l); l = ''; } sai.push(p.slice(0, n)); p = p.slice(n); } if (!p) continue; const x = l ? `${l} ${p}` : p; if (l && g.measureText(x).width > larg) { sai.push(l); l = p; } else l = x; } if (l) sai.push(l); return sai; }
function mesaTira() {
  const q0 = lerRascunho('tira'), certos = Array.isArray(q0) && q0.length === 3 && q0.every(q => q && FUNDOS.some(f => f[0] === q.f) && GENTE.some(x => x[0] === q.g) && typeof q.l === 'string' && typeof q.b === 'string');
  const quadros = certos ? q0 : TIRA0(), tela = h('canvas', { width: 1860, height: 800, class: 'of-tira', role: 'img' }); let vez = 0;
  // no celular os três quadros aparecem um embaixo do outro; o arquivo baixado sai sempre deitado
  const estreita = matchMedia('(max-width: 760px)'); estreita.addEventListener('change', () => { if (tela.isConnected) desenhar(); });
  async function desenhar(deitada = !estreita.matches) {
    const eu = ++vez, imgs = await Promise.all(quadros.flatMap(q => [imagem(`img/fundos/${q.f}.webp`), imagem(`img/bichos/${q.g}.webp`)])); await document.fonts.load("700 30px 'Nunito'"); if (eu !== vez) return;
    tela.width = deitada ? 1860 : 630; tela.height = deitada ? 800 : 2345; const g = tela.getContext('2d'), INK = '#1c1a1a', W = 600, H = 760; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, tela.width, tela.height);
    quadros.forEach((q, k) => {
      const x = deitada ? 15 + k * 615 : 15, y = deitada ? 20 : 15 + k * 775, fundo = imgs[k * 2], bicho = imgs[k * 2 + 1]; g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip();
      if (fundo) { const e = Math.max(W / fundo.width, H / fundo.height); g.drawImage(fundo, x + (W - fundo.width * e) / 2, y + H - fundo.height * e, fundo.width * e, fundo.height * e); }
      let topo = y + 22; g.textBaseline = 'top'; g.textAlign = 'left';
      if (q.l.trim()) { g.font = "700 27px 'Nunito'"; const ls = linhasDe(g, q.l, W - 90).slice(0, 3), a = ls.length * 35 + 20, w = Math.max(...ls.map(s => g.measureText(s).width)) + 36; g.fillStyle = '#ffd94a'; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(x + 20, topo, w, a); g.strokeRect(x + 20, topo, w, a); g.fillStyle = INK; ls.forEach((s, i) => g.fillText(s, x + 38, topo + 11 + i * 35)); topo += a + 20; }
      const bh = 400, bw = bicho ? bicho.width * bh / bicho.height : 0, bx = x + (W - bw) / 2; if (bicho && q.g.startsWith('parrot')) { g.fillStyle = '#8a4726'; g.strokeStyle = INK; g.lineWidth = 6; g.fillRect(x + W / 2 - 12, y + H - 70, 24, 90); g.strokeRect(x + W / 2 - 12, y + H - 70, 24, 90); } if (bicho) g.drawImage(bicho, bx, y + H - bh - 16, bw, bh);
      if (q.b.trim()) {
        let cf = 34, ls; do { g.font = `700 ${cf}px 'Nunito'`; ls = linhasDe(g, q.b, W - 130); cf -= 2; } while (cf > 20 && ls.length * (cf + 2) * 1.28 + 44 > y + H - bh - 62 - topo); cf += 2;
        const lh = cf * 1.28, a = ls.length * lh + 40, w = Math.max(...ls.map(s => g.measureText(s).width)) + 70, px = x + (W - w) / 2, meio = x + W / 2, fim = topo + a;
        g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; const r = Math.min(36, a / 2); g.beginPath(); g.moveTo(px + r, topo); g.arcTo(px + w, topo + 3, px + w, fim, r); g.arcTo(px + w - 2, fim, px, fim, r); g.lineTo(meio + 26, fim); g.lineTo(meio + 4, fim + 36); g.lineTo(meio - 12, fim); g.arcTo(px, fim - 2, px, topo, r); g.arcTo(px + 2, topo, px + w, topo, r); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = INK; g.textAlign = 'center'; ls.forEach((s, i) => g.fillText(s, meio, topo + 22 + i * lh)); }
      g.restore(); g.strokeStyle = INK; g.lineWidth = 9; g.strokeRect(x, y, W, H);
    });
    tela.setAttribute('aria-label', quadros.map((q, k) => `${L('Quadro', 'Panel')} ${k + 1}: ${[q.l, q.b].filter(Boolean).join(' ')}`).join('. '));
  }
  const sel = (q, k, lista) => { const s = h('select', { class: 'campo-tx', onchange: () => { q[k] = s.value; mudou(); } }, lista.map(([v, pt, en]) => h('option', { value: v, selected: q[k] === v }, L(pt, en)))); return s; };
  const txt = (q, k, max) => { const i = area(2, q[k]); i.maxLength = max; i.addEventListener('input', () => { q[k] = i.value.replace(/\n/g, ' '); mudou(); }); return i; };
  let espera; const mudou = () => { clearTimeout(espera); espera = setTimeout(() => { guardarRascunho('tira', quadros); desenhar(); }, 200); };
  desenhar();
  return mesa(2, L('A sua tira', 'Your strip'), L('Conte em três quadros um texto que deu errado e como você consertou. É um bom jeito de mostrar a um colega por que uma palavra importa.', 'Tell in three panels about a text that went wrong and how you fixed it. It is a good way to show a colleague why a word matters.'),
    h('div', { class: 'of-rolagem', tabindex: '0', role: 'group', 'aria-label': L('A tira pronta', 'The finished strip') }, tela),
    h('div', { class: 'of-tres' }, quadros.map((q, k) => h('fieldset', { class: 'of-qd' }, h('legend', {}, `${L('Quadro', 'Panel')} ${k + 1}`), campo(`of-f${k}`, L('Lugar', 'Place'), sel(q, 'f', FUNDOS)), campo(`of-g${k}`, L('Quem aparece', 'Who appears'), sel(q, 'g', GENTE)), campo(`of-l${k}`, L('Legenda (opcional)', 'Caption (optional)'), txt(q, 'l', 60)), campo(`of-b${k}`, L('Fala', 'Speech'), txt(q, 'b', 110))))),
    h('p', { class: 'acoes' }, botao(L('Baixar a tira (PNG)', 'Download the strip (PNG)'), 'tinta', async e => { const bt = e.currentTarget, rot = bt.textContent; if (bt.getAttribute('aria-disabled')) return; bt.setAttribute('aria-disabled', 'true'); bt.textContent = L('Preparando a tira…', 'Preparing the strip…'); clearTimeout(espera); guardarRascunho('tira', quadros); await desenhar(true); tela.toBlob(b => { baixar('parrot-copy-tira.png', b); anunciar(L('Tira baixada.', 'Strip downloaded.')); bt.textContent = rot; bt.removeAttribute('aria-disabled'); desenhar(); }, 'image/png'); })));
}

// ---------- mesa 3: a edição de um serviço seu ----------
const TELAS = [['entrada', 'A entrada', 'The entrance', 'O que é, para quem, em que condições e o botão.', 'What it is, who for, on what conditions, and the button.'], ['campo', 'Um campo do formulário', 'A form field', 'O nome do campo, a ajuda e o motivo do pedido.', 'The field name, the hint and why you ask.'], ['erro', 'Uma mensagem de erro', 'An error message', 'O que houve e o que fazer agora.', 'What happened and what to do now.'], ['espera', 'A espera', 'The wait', 'O que já aconteceu, o que falta e quando.', 'What has happened, what is left and when.'], ['feito', 'A confirmação', 'The confirmation', 'O que ficou feito e o próximo passo.', 'What is done and the next step.'], ['dificil', 'A mensagem difícil', 'The difficult message', 'A notícia, o efeito e a saída.', 'The news, its effect and the way out.']];
const CONFERE = () => [[L('Clareza', 'Clarity'), L('Quem nunca usou o serviço sabe o que fazer depois de ler uma vez.', 'Someone who has never used the service knows what to do after one read.')], [L('Honestidade', 'Honesty'), L('Preço, prazo, exceção e consequência estão onde a pessoa decide.', 'Price, deadline, exception and consequence are where the person decides.')], [L('Consistência', 'Consistency'), L('Cada coisa tem o mesmo nome em todas as telas.', 'Each thing has the same name on every screen.')], [L('Inclusão', 'Inclusion'), L('O texto funciona lido em voz alta, sem depender de cor, posição ou gênero de quem lê.', 'The text works when read aloud, without relying on colour, position or the reader\'s gender.')], [L('Teste', 'Testing'), L('Pelo menos uma pessoa de fora leu e contou, com as palavras dela, o que ia fazer.', 'At least one outsider read it and said, in their own words, what they would do.')]];
function mesaEdicao(C) {
  const m0 = lerRascunho('minha') || {}, d = { nome: '', teste: '', regras: '', ...Object.fromEntries(['nome', 'teste', 'regras'].filter(k => typeof m0[k] === 'string').map(k => [k, m0[k]])), conf: Array.isArray(m0.conf) ? m0.conf : [], t: Object.fromEntries(TELAS.map(([id]) => [id, { antes: String(m0.t?.[id]?.antes ?? ''), depois: String(m0.t?.[id]?.depois ?? '') }])) }, folha = h('div', { class: 'of-folha' });
  let espera; const guardar = () => { clearTimeout(espera); espera = setTimeout(() => guardarRascunho('minha', d), 250); };
  const nome = h('input', { type: 'text', class: 'campo-tx', maxlength: '80', autocomplete: 'off', oninput: () => { d.nome = nome.value; guardar(); } }); nome.value = d.nome;
  const quadro = ([id, pt, en, npt, nen], k) => {
    const v = d.t[id], rg = regua(), a = area(2, v.antes), b = area(3, v.depois);
    a.addEventListener('input', () => { v.antes = a.value; guardar(); }); b.addEventListener('input', () => { v.depois = b.value; rg.medir(b.value); guardar(); }); rg.medir(b.value);
    const el = h('details', { class: 'of-tela' }, h('summary', {}, `${k + 1}. ${L(pt, en)}`), h('p', { class: 'small' }, L(npt, nen)), h('div', { class: 'of-duas' }, campo(`of-a-${id}`, L('Como está hoje', 'How it is today'), a), h('div', {}, campo(`of-d-${id}`, L('Como fica', 'How it becomes'), b), rg.el)));
    if (!k || v.antes || v.depois) el.open = true; return el;
  };
  const teste = area(4, d.teste), regras = area(5, d.regras); teste.addEventListener('input', () => { d.teste = teste.value; guardar(); }); regras.addEventListener('input', () => { d.regras = regras.value; guardar(); });
  const puxar = botao(L('Trazer as regras das missões que concluí', 'Bring in the rules from missions I completed'), 'vazado mini', () => {
    const novas = C.ordem.filter(id => E.estado().missoes[id]?.concluida).map(id => tx(C.missoes[id].regra).replace(/\*\*|`/g, '')).filter(r => !regras.value.includes(r));
    if (!novas.length) { anunciar(L('Nenhuma regra nova. Cada missão concluída traz uma.', 'No new rules. Each completed mission brings one.')); puxar.nextSibling.textContent = L('Nenhuma regra nova. Cada missão concluída traz uma.', 'No new rules. Each completed mission brings one.'); return; }
    regras.value = [regras.value.trim(), ...novas].filter(Boolean).join('\n'); regras.dispatchEvent(new Event('input')); puxar.nextSibling.textContent = ''; anunciar(L(`${novas.length} regras no guia.`, `${novas.length} rules in the guide.`));
  });
  const dados = () => { const conf = CONFERE().filter((_, i) => d.conf.includes(i)).map(([n]) => n); return { titulo: d.nome.trim() || L('Meu serviço', 'My service'), sub: conf.length ? `${L('Conferido por mim:', 'Checked by me:')} ${conf.join(', ')}.` : '', quadros: TELAS.filter(([id]) => d.t[id].antes.trim() || d.t[id].depois.trim()).map(([id, pt, en]) => ({ titulo: L(pt, en), campos: [{ id: 'x', rot: L('Texto', 'Text'), antes: d.t[id].antes, depois: d.t[id].depois }] })), regras: [...d.regras.split('\n'), ...d.teste.split('\n').filter(x => x.trim()).map(x => `${L('Teste', 'Test')}: ${x}`)].map(x => x.trim()).filter(Boolean) }; };
  const ver = () => { const x = dados(); if (!x.quadros.length && !x.regras.length) { limpar(folha).append(h('p', { class: 'retorno aviso' }, L('Escreva pelo menos uma tela ou uma regra.', 'Write at least one screen or one rule.'))); return; } limpar(folha).append(folhaEdicao(x), h('p', { class: 'acoes' }, botoesEdicao(dados, 'parrot-copy-meu-servico.md'))); folha.scrollIntoView({ block: 'start' }); };
  return mesa(3, L('A edição do seu serviço', 'Your own service\'s edition'), L('Escolha um serviço de verdade: o agendamento do salão, o grupo do condomínio, o sistema do trabalho. Reescreva seis momentos dele e saia com o antes, o depois e um guia. Fica guardado só neste aparelho. Use dados inventados no lugar de nomes, telefones e documentos.', 'Pick a real service: the hairdresser\'s booking, the building\'s group chat, the system at work. Rewrite six moments of it and leave with the before, the after and a guide. It is stored only on this device. Use made-up data instead of names, phone numbers and documents.'),
    campo('of-nm', L('Nome do serviço', 'Name of the service'), nome), TELAS.map(quadro),
    h('fieldset', { class: 'mt-parte of-conf' }, h('legend', {}, L('Confira você mesmo', 'Check it yourself')), CONFERE().map(([n, x], i) => { const id = `of-c${i}`, c = h('input', { type: 'checkbox', id, onchange: () => { d.conf = c.checked ? [...d.conf, i] : d.conf.filter(y => y !== i); guardar(); } }); c.checked = d.conf.includes(i); return h('label', { class: 'mt-op', for: id }, c, h('span', {}, h('b', {}, `${n}. `), x)); })),
    campo('of-ts', L('O que os leitores disseram, um por linha', 'What the readers said, one per line'), teste, L('Peça para a pessoa ler e pergunte: “O que você faria agora?” Anote as palavras dela, não a sua opinião.', 'Ask the person to read, then ask: “What would you do now?” Write down their words, not your opinion.')),
    campo('of-gr', L('O seu guia, uma regra por linha', 'Your guide, one rule per line'), regras), h('p', {}, puxar, h('span', { class: 'small of-aviso', role: 'status' })),
    h('p', { class: 'acoes' }, botao(L('Montar a edição', 'Make up the edition'), 'tinta', ver)), folha);
}

export function telaOficina(C, raiz) {
  limpar(raiz).append(h('div', { class: 'pagina larga' }, h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')), h('article', { class: 'papel oficina' }, h('h1', { tabindex: '-1' }, t('oficina')),
    h('p', { class: 'lead' }, L('Três mesas sem missão e sem nota. Traga os textos da sua vida e leve o resultado com você.', 'Three tables with no mission and no score. Bring the words from your life and take the results with you.')), mesaRegua(), mesaTira(), mesaEdicao(C)), rodape()));
  raiz.querySelector('h1').focus();
}
