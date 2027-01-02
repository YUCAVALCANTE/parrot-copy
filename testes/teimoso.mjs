// O aluno teimoso: sai do projeto no meio e volta, registra passos errados e refaz, escreve vazio, HTML, texto enorme e sem acento,
// insiste que o texto já diz aquilo, digita número torto e abre endereço que não existe.
// Uso: node testes/teimoso.mjs http://localhost:8765/
import { createRequire } from 'module';
import { C, CHAVE, ESCRITA, tx, responder, registrarPasso, botao, tem } from './ajudante.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } };
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' });
const feita = { etapas: {}, transf: null, concluida: true, concluidaEm: Date.now(), passo: 0, previsoes: {}, erros: [] };
await ctx.addInitScript(([k, e]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(e)); }, [CHAVE, { v: 1, xp: 900, missoes: Object.fromEntries(C.ordem.map(i => [i, feita])) }]);
const p = await ctx.newPage(); p.setDefaultTimeout(10000);
const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) erros.push(m.text()); });
let n = 0;
async function abrir(id, i) {
  await p.goto(`${BASE}?n=${n++}#/`); await p.locator('.entrada h1').waitFor();
  await p.evaluate(([k, id, i]) => { const e = JSON.parse(localStorage.getItem(k)); e.missoes[id].passo = i + 1; localStorage.setItem(k, JSON.stringify(e)); }, [CHAVE, id, i]);
  await p.goto(`${BASE}?n=${n++}#/missao/${id}`); await p.locator('.foco-corpo h1').waitFor();
  const m = C.missoes[id]; return [...m.etapas, m.transf][i];
}
const ver = async () => { await p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click(); await p.waitForFunction(() => { const r = document.querySelector('.retorno:not([hidden])'); return r && r.textContent; }, null, { timeout: 60000 }); await p.waitForTimeout(150); return p.locator('.retorno').evaluate(e => `${e.className} ${e.textContent}`); };

// projeto final: sair no meio guarda os passos e os textos
const P = C.projeto, N = P.decisoes.length, passo = () => p.locator('.foco-corpo .kicker').first().textContent(), titulo = () => p.locator('.foco-corpo h1').textContent();
await p.goto(`${BASE}#/projeto`); await botao(p, 'Começar').click();
for (let k = 0; k < 3; k++) await registrarPasso(p, k);
await p.locator('.campo-tx').first().fill('Meio texto'); const quarto = await passo();
await p.goto(`${BASE}?n=${n++}#/projeto`);
await botao(p, 'Continuar do passo 4').click(); ok(await passo() === quarto, 'o projeto continua do passo em que parou'); ok(await p.locator('.campo-tx').first().inputValue() === 'Meio texto', 'o texto pela metade continua lá');
for (let k = 3; k < N; k++) await registrarPasso(p, k);
await p.locator('.parecer').waitFor(); ok(/está na rua/.test(await titulo()), 'projeto retomado é aprovado'); ok(await p.locator('.foco-corpo', { hasText: 'Selo novo' }).count() === 1, 'a aprovação mostra o selo novo');
await p.goto(`${BASE}?n=${n++}#/projeto`); await p.locator('.piso-botoes:not([data-novo]) .btn').first().waitFor(); ok(await tem(p, 'Ver a minha edição').count() === 1, 'aprovado, dá para voltar à edição'); ok(await tem(p, 'Continuar').count() === 0, 'refazer começa do zero');
// tudo errado: reprova, guarda a nota antiga e mostra o que faltou em cada passo
await botao(p, 'Refazer o projeto').click(); for (let k = 0; k < N; k++) await registrarPasso(p, k, false);
await p.locator('.parecer').waitFor(); ok(/Quase/.test(await titulo()) && await p.locator('.parecer .parcial').count() === N, 'tudo errado reprova os doze passos'); ok(await p.locator('.parecer .pendencias li').count() >= 8, 'o parecer diz o que faltou em cada texto'); ok(await p.locator('.foco-corpo', { hasText: 'Selo novo' }).count() === 0, 'refazer mal não anuncia selo de novo');
ok(await p.evaluate(k => JSON.parse(localStorage.getItem(k)).missoes['projeto-final'].nota, CHAVE) === 100, 'a melhor nota continua valendo');
// só o essencial errado também reprova; ao refazer, o jogo diz na hora o que falta
await p.goto(`${BASE}?n=${n++}#/projeto`); await botao(p, 'Começar de novo').click(); await p.getByRole('button', { name: 'Apagar e recomeçar' }).click(); for (let k = 0; k < N; k++) await registrarPasso(p, k, k !== 3);
await p.locator('.parecer').waitFor(); ok(/Quase/.test(await titulo()) && /90 de 100/.test(await p.locator('.fim-xp').first().textContent()), 'um essencial errado reprova, mesmo com 90 pontos');
await p.goto(`${BASE}?n=${n++}#/projeto`); await botao(p, 'Continuar do passo 4').click(); ok(await p.locator('.pj-volta').count() === 1, 'quem sai do parecer volta só ao que faltou');
await p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click(); ok(await p.locator('.retorno.nao').isVisible(), 'na volta, o retorno aparece antes de registrar'); ok(await tem(p, 'Deixar assim').count() === 1, 'dá para seguir sem acertar');
await registrarPasso(p, 3); await p.locator('.parecer').waitFor(); ok(/está na rua/.test(await titulo()), 'refazer só o passo que voltou aprova');

// escrita: vazio, original, HTML, texto enorme, sem acento e em maiúsculas
const tira = C.missoes.m02a.etapas[1], e = ESCRITA.find(x => x.onde === 'm02a.2').pt; await abrir('m02a', 1);
const campos = tira.campos.map(c => p.getByLabel(tx(c.rot), { exact: true })), por = async v => { for (const [i, c] of tira.campos.entries()) await campos[i].fill(v[c.id]); };
ok(/aviso/.test(await ver()), 'o texto original não roda'); await campos[0].fill('   '); ok(/aviso/.test(await ver()), 'espaço em branco não roda');
await campos[0].fill('<img src=x onerror=alert(1)> <b>oi</b>'); ok(/retorno nao/.test(await ver()) && await p.locator('.celular img').count() === 0 && (await p.locator('.celular').first().textContent()).includes('<b>oi</b>'), 'HTML aparece como texto');
await campos[0].fill('palavra '.repeat(800)); ok(/retorno nao/.test(await ver()) && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'texto enorme não quebra a tela');
await campos[0].fill('🦜🦜🦜'); ok(/retorno nao/.test(await ver()), 'só emoji não passa');
await por(Object.fromEntries(Object.entries(e.boas[0]).map(([k, v]) => [k, v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()]))); ok(/retorno ok/.test(await ver()), 'sem acento e em maiúsculas também vale');
// a palavra final é da pessoa, mas só quando falta uma ideia, e nunca na primeira tentativa
for (const [id, i, ex] of C.ordem.flatMap(id => C.missoes[id].etapas.map((x, i) => [id, i, x])).filter(([, , x]) => x.tipo === 'tira').slice(0, 4)) {
  const l = ESCRITA.find(x => x.onde === ex.onde).pt, quer = l.ruins.find(([, r]) => ex.regras.find(g => g.id === r)?.tipo === 'quer'); if (!quer) continue;
  await abrir(id, i); for (const c of ex.campos) await p.getByLabel(tx(c.rot), { exact: true }).fill(quer[0][c.id]);
  await ver(); ok(await p.locator('.duvida').count() === 0, `${id}: na primeira tentativa não há atalho`); await ver(); const ha = await p.locator('.duvida button').count(); if (ha) { await p.locator('.duvida button').click(); await p.locator('.retorno.ok').waitFor(); ok(await p.locator('.retorno .exemplos li').count() >= 1, `${id}: “Meu texto já diz isso” mostra exemplos para comparar`); }
}

// número torto
const [nid, ni] = C.ordem.flatMap(id => C.missoes[id].etapas.map((x, i) => [id, i, x])).find(([, , x]) => x.tipo === 'numero'), nx = await abrir(nid, ni), num = p.locator('input.num-campo');
for (const v of ['300abc', '1/2', '--3']) { await num.fill(v); ok(/aviso/.test(await ver()), `“${v}” pede um número`); }
await num.fill(String(nx.resposta).replace('.', ',')); await num.press('Enter'); await p.locator('.retorno.ok').waitFor(); ok(true, 'Enter verifica o número');

// endereço que não existe no "Já sei um pouco"
for (const a of ['9', '4', 'x']) { await p.goto(`${BASE}?n=${n++}#/diagnostico/${a}`); await p.locator('main h1, .foco-corpo h1').first().waitFor(); ok((await p.locator('body').innerText()).length > 200, `diagnostico/${a} não fica vazio`); }

// clique duplo, atalho de teclado, avisos para o leitor de tela e apagar o progresso
{ const ex = await abrir('m01a', 0); await responder(p, ex); await p.waitForTimeout(450); await p.locator('[data-verificar]').dblclick(); await p.waitForTimeout(300);
  ok(await p.locator('.retorno.ok').count() === 1, 'clique duplo em verificar não pula a explicação'); ok(/Isso/.test(await p.locator('#anuncio').textContent()), 'o retorno chega ao leitor de tela');
  const onde = p.url(); await p.locator('.pular').focus(); await p.keyboard.press('Enter'); ok(p.url() === onde && await p.evaluate(() => document.activeElement.matches('h1')), '“Pular para o conteúdo” fica na mesma tela');
  await p.goto(`${BASE}?n=${n++}#/`); await p.getByRole('button', { name: /Ajustes/ }).first().click(); await p.locator('dialog[open] .perigo').first().dblclick(); await p.waitForTimeout(200); ok(await p.evaluate(k => Object.keys(JSON.parse(localStorage.getItem(k)).missoes).length, CHAVE) >= 30, 'clique duplo não apaga o progresso');
  await p.goto(`${BASE}?n=${n++}#/certificado`); await p.locator('#cert-nome').fill('Ana Souza'); await p.emulateMedia({ media: 'print' }); ok(await p.evaluate(() => [...document.querySelectorAll('.topo, .cert-nome-bloco, .cert-emitir, .rodape')].every(e => !e.getClientRects().length) && document.querySelector('.certificado').getClientRects().length), 'só o certificado vai para o papel'); await p.emulateMedia({ media: 'screen' });
  const s = await b.newContext({ locale: 'pt-BR' }), q = await s.newPage(); await q.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('cheio'); }; }); await q.goto(BASE); ok(await q.locator('.sem-arm').waitFor().then(() => true, () => false), 'sem espaço para guardar, o aviso aparece'); await s.close(); }

ok(!erros.length, `erros no console: ${erros.slice(0, 3).join(' | ')}`);
await b.close(); console.log(`teimoso: ${oks} verificações certas, ${falhas} falhas`); process.exit(falhas ? 1 : 0);
