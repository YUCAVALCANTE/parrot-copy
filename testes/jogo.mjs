// Joga o Parrot.copy inteiro pela interface, no Chromium: as 30 missões em ordem (cada tipo de exercício), erra de propósito para ver o retorno, usa as dicas,
// confere o mapa, o caderno, a oficina livre, os selos, a revisão, o "Já sei um pouco", o projeto final e o certificado; também PT/EN e celular. Uso: node testes/jogo.mjs http://localhost:8765/ [1/3]
// Com 1/3, 2/3 ou 3/3, joga só aquele terço das missões (com as anteriores já feitas): os três podem correr ao mesmo tempo. Sem isso, joga tudo.
import fs from 'fs';
import { createRequire } from 'module';
import { C, CHAVE, jogarMissao, fazerProjeto, responder, botao, tem } from './ajudante.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
const [PARTE, PARTES] = (process.argv[3] || '1/1').split('/').map(Number), TAM = Math.ceil(C.ordem.length / PARTES), MINHAS = C.ordem.slice((PARTE - 1) * TAM, PARTE * TAM), FIM = PARTE === PARTES;
const pronta = () => ({ etapas: { 0: { pista: 0 } }, transf: null, concluida: true, concluidaEm: Date.now(), passo: 0, previsoes: {}, erros: [] });
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } };

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' });
const p = await ctx.newPage(); p.setDefaultTimeout(8000);
const erros = [];
p.on('pageerror', e => erros.push(e.message));
p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) erros.push(m.text()); });

// início
if (PARTE === 1) {
await p.goto(BASE);
await p.locator('.entrada h1').waitFor();
ok(await p.locator('.trecho-mapa').count() === 10, 'o mapa tem os 10 quadros');
ok(await p.locator('.trecho-mapa.fechado').count() === 9, 'só o primeiro quadro aberto no começo');
ok(await p.locator('.volta-casa:not(.aberta)').count() === 1, 'projeto final fechado no começo');
await p.goto(`${BASE}#/projeto`); await p.locator('main .papel h1').waitFor();
ok(/30/.test(await p.locator('main .papel').textContent()), 'o projeto fechado diz quanto falta');
await p.goto(`${BASE}#/`); await p.locator('.entrada h1').waitFor();
ok(await p.locator('.voltar-cf[href="/code-fauna/"]').count() === 1, 'botão de voltar à Code Fauna no topo');
ok(await p.locator('a[href="/code-fauna/privacidade/"]').count() === 1, 'link de privacidade no rodapé');

// primeira missão: errar, pedir dica, depois acertar
const m1 = C.missoes.m01a;
await p.goto(`${BASE}#/missao/m01a`);
await botao(p, 'Começar a missão').click();
await p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click();
ok(await p.locator('.retorno.aviso').count() === 1, 'rodar com o texto original avisa');
await responder(p, m1.etapas[0], false);
await p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click();
ok(await p.locator('.retorno.nao').count() === 1, 'resposta errada mostra o retorno de erro');
ok((await p.locator('.balao').textContent()).length > 10, 'o Parrot fala depois do erro');
for (let k = 0; k < m1.etapas[0].pistas.length; k++) await p.locator('.piso-botoes:not([data-novo]) .btn').first().click();
await p.locator('.piso-botoes:not([data-novo]) .btn').first().click();
ok(await p.locator('.foco-corpo .raciocinio > .rac-tit').count() === 1 && (await p.locator('.raciocinio').textContent()).length > 40, 'a última dica mostra o raciocínio inteiro na folha');
// sair no meio da missão pede confirmação; "continuar" fica na missão
await p.locator('.foco-fechar').click();
ok(await p.locator('dialog.sair-dialogo[open]').count() === 1, 'o ✕ no meio da missão pede confirmação');
await p.locator('dialog.sair-dialogo button', { hasText: 'Continuar na missão' }).click();
ok(await p.locator('dialog.sair-dialogo[open]').count() === 0 && /#\/missao\/m01a/.test(p.url()), 'continuar fecha o diálogo e fica na missão');

}
// as missões, em ordem
if (PARTE > 1) await ctx.addInitScript(([k, m]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ v: 1, xp: 1200, missoes: m })); }, [CHAVE, Object.fromEntries(C.ordem.slice(0, (PARTE - 1) * TAM).map(i => [i, pronta()]))]), await p.goto(BASE);
const tipos = new Set();
for (const id of MINHAS) {
  await jogarMissao(p, BASE, id, { aoExercicio: ex => tipos.add(ex.tipo) });
  const t1 = await p.locator('.fim h1').textContent();
  ok(t1.length > 4, `${id} concluída (${t1})`);
  ok(await tem(p, id === C.ordem.at(-1) ? 'Projeto final' : 'Próxima missão').count() === 1, `${id}: botão para seguir`);
}
if (PARTES === 1) ok(['escolha', 'multipla', 'classificar', 'ordenar', 'numero', 'tira', 'montar', 'cortar', 'achar', 'banca'].every(t => tipos.has(t)), `todos os tipos jogados (${[...tipos].join(', ')})`);
if (FIM) {
const st = await p.evaluate(k => JSON.parse(localStorage.getItem(k)), CHAVE);
ok(C.ordem.length === 30 && C.ordem.every(id => st.missoes[id]?.concluida), 'progresso salvo com as 30 missões');
ok(st.xp > 1000, `XP acumulado (${st.xp})`);

// mapa pronto, mundo, caderno
await p.goto(BASE); await p.locator('.entrada h1').waitFor();
ok(await p.locator('.trecho-mapa.pronto').count() === 10, 'os 10 quadros coloridos');
ok(await p.locator('.volta-casa.aberta').count() === 1, 'projeto final aberto');
await p.goto(`${BASE}#/mundo/5`); await p.locator('.sumario li').first().waitFor();
ok(await p.locator('.sumario li.concluida').count() === 3, 'mundo 5 com as 3 missões concluídas');
await p.goto(`${BASE}#/diario`); await p.locator('.regra-mundo').first().waitFor();
ok(await p.locator('.regra-mundo').count() === 10, 'guia com as regras dos 10 mundos');

// projeto final e certificado
await fazerProjeto(p, BASE);
ok(/está na rua/.test(await p.locator('.foco-corpo h1').textContent()) && /100 de 100/.test(await p.locator('.fim-xp').first().textContent()), 'projeto final aprovado com 100');
ok(await p.locator('.par-cena .qd-fala').count() === 8 && await p.locator('.pj-festa').count() === 1, 'no parecer, a cidade lê cada texto, e a vitória tem festa');
ok((await p.evaluate(k => JSON.parse(localStorage.getItem(k)).xp, CHAVE)) >= 2300, 'o projeto soma XP e o último nível fica ao alcance');
// a regra mudou de 7 para 14 dias: se um texto antigo escapou, o fecho ainda pede a troca
await p.evaluate(() => { const k = 'parrot-copy:rascunho', r = JSON.parse(localStorage.getItem(k)); r.edicao.t[0].b = 'É grátis, por 7 dias, para quem mora no bairro.'; localStorage.setItem(k, JSON.stringify(r)); });
await botao(p, 'Ver a minha edição').click(); ok(await p.locator('.foco-corpo textarea').count() === 1, 'antes de fechar, pede para atualizar o prazo antigo');
await botao(p, 'Fechar a edição').click(); ok(await p.locator('.retorno.nao').isVisible(), 'não fecha com a regra antiga');
for (const a of await p.locator('.foco-corpo textarea').all()) await a.fill('É grátis, por 14 dias, para quem mora no bairro. Devolva até 19 de agosto.');
await botao(p, 'Fechar a edição').click(); await p.locator('.edicao').waitFor(); ok(await p.locator('.ed-quadro').count() === 7 && /por 14 dias/.test(await p.locator('.edicao').textContent()), 'a edição mostra as sete telas, antes e depois');
{ const [d] = await Promise.all([p.waitForEvent('download'), p.locator('button', { hasText: '(.md)' }).click()]); const txt = fs.readFileSync(await d.path(), 'utf8'); ok(/\.md$/.test(d.suggestedFilename()) && /## Entrada/.test(txt) && /Antes:/.test(txt) && !/undefined|\[object/.test(txt), 'baixa a edição em texto'); }
await p.goto(`${BASE}#/conquistas`);
ok(await p.locator('.selos li.ganho').count() >= 6, 'selos ganhos');
await p.goto(`${BASE}#/certificado`);
await p.locator('.certificado').waitFor();
ok((await p.locator('.cert-texto').textContent()).includes('30 missões'), 'certificado com as 30 missões');

// oficina livre: a régua, a tira e a edição de um serviço seu
await p.goto(`${BASE}#/oficina`); await p.locator('#of-rg').fill('Solicitação indeferida mediante análise.'); await p.locator('#of-li').fill('20'); await p.waitForTimeout(500);
ok(/solicitação/.test(await p.locator('.of-res').textContent()) && /Passou 20 do limite/.test(await p.locator('.of-res').textContent()), 'a régua aponta palavras e limite');
await p.locator('#of-b0').fill('OLÁ!'); await p.waitForTimeout(300); { const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.oficina button', { hasText: 'PNG' }).click()]); ok(/\.png$/.test(d.suggestedFilename()), 'baixa a tira em PNG'); }
await p.locator('.oficina button', { hasText: 'Montar a edição' }).click(); ok(await p.locator('.of-folha .aviso').count() === 1, 'edição vazia avisa');
await p.locator('#of-nm').fill('Salão *da* <b>Nair</b>'); await p.locator('#of-a-entrada').fill('Efetue seu agendamento'); await p.locator('#of-d-entrada').fill('Marque um horário'); await p.locator('.oficina button', { hasText: 'Trazer as regras' }).click(); await p.locator('.oficina button', { hasText: 'Montar a edição' }).click();
ok(await p.locator('.of-folha .ed-guia li').count() === 30 && await p.locator('.of-folha b').count() === 0, 'a edição traz as 30 regras, e o texto da pessoa não vira HTML');
{ const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.of-folha button', { hasText: '(.md)' }).click()]); ok(/Depois: Marque um horário/.test(fs.readFileSync(await d.path(), 'utf8')), 'baixa a edição própria'); }
await p.waitForTimeout(400); await p.reload(); await p.locator('#of-nm').waitFor(); ok(await p.locator('#of-d-entrada').inputValue() === 'Marque um horário', 'a edição própria fica guardada no aparelho');
for (const r of ['ave', 'fontes']) { await p.goto(`${BASE}#/${r}`); await p.locator('.papel h1').waitFor(); ok(await p.locator('.papel a[href^="https://"]').count() >= 2, `${r}: página com fontes`); }

}
if (PARTE === 1) {
// falha ao baixar o conteúdo: avisa e deixa tentar de novo
{ const c3 = await b.newContext({ locale: 'pt-BR' }), f = await c3.newPage(); p.setDefaultTimeout(6000); let cai = true;
  await f.route('**/conteudo/jogo.json*', r => cai ? r.abort() : r.continue());
  await f.goto(BASE); await f.locator('.erro-carga').waitFor(); cai = false; await f.locator('.erro-carga button').click();
  ok(await f.locator('.mapa').waitFor({ timeout: 5000 }).then(() => true, () => false), 'tentar de novo carrega o jogo'); await c3.close(); }

}
if (FIM) {
// revisão (fichas vencidas: volta a data de conclusão em 2 dias)
await p.evaluate(k => { const e = JSON.parse(localStorage.getItem(k)); for (const m of Object.values(e.missoes)) if (m.concluidaEm) m.concluidaEm -= 2 * 86400000; localStorage.setItem(k, JSON.stringify(e)); }, CHAVE);
await p.goto(`${BASE}#/revisao`); await p.reload();
await p.locator('.foco-corpo h1').waitFor();
ok(await p.locator('.foco-corpo .fichas label').count() >= 3, 'revisão mostra uma ficha');

}
if (PARTE === 1) {
// "Já sei um pouco" num navegador limpo libera o ato 2
const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', isMobile: true, hasTouch: true });
const q = await ctx2.newPage(); p.setDefaultTimeout(6000);
q.on('pageerror', e => erros.push(e.message));
await q.goto(`${BASE}#/diagnostico/2`);
const ato2 = C.mundos.filter(m => m.ato === 2);
for (const id of [0, 1, 2, 3].map(k => ato2[k % ato2.length].missoes[k % 2 ^ (k >= ato2.length && !(ato2.length % 2) ? 1 : 0)])) {
  const ex = C.missoes[id].revisao[0];
  await q.locator('.foco-corpo .fichas label').filter({ hasText: ex.opcoes.find(o => o.certa).texto.pt.replace(/\*/g, '') }).click();
  await q.locator('.piso-botoes:not([data-novo]) .btn').click();
}
await q.goto(BASE);
await q.locator('.entrada h1').waitFor();
ok(await q.locator('.mapa a[href="#/mundo/5"]').count() === 1, 'diagnóstico liberou o ato 2');
ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'celular sem rolagem lateral');

// inglês
await q.goto(`${BASE}?lang=en`);
await q.locator('.entrada h1').waitFor();
ok(/Start|Continue/.test(await q.locator('.entrada .btn').textContent()), 'inglês pelo ?lang=en');
ok(await q.evaluate(() => document.documentElement.lang) === 'en', 'lang="en" no html');

}
ok(!erros.length, 'sem erros de JavaScript: ' + erros.join(' | '));
await b.close();
console.log(`jogo ${PARTE}/${PARTES}: ${oks} verificações certas, ${falhas} falhas`);
process.exit(falhas ? 1 : 0);
