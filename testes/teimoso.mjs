// O aluno teimoso: sai do projeto no meio e volta, escreve regex que travaria, para na configuração errada da bancada,
// erra o Python de várias formas, digita número torto, larga o código sem verificar e abre endereço que não existe.
// Uso: node testes/teimoso.mjs http://localhost:8765/
import { createRequire } from 'module';
import { C, CHAVE, responder, botao, cdn } from './ajudante.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } };
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' });
await cdn(ctx);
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
const ver = async () => { await botao(p, 'Verificar').click(); await p.waitForFunction(() => { const r = document.querySelector('.retorno:not([hidden])'); return r && r.textContent; }, null, { timeout: 60000 }); await p.waitForTimeout(150); return p.locator('.retorno').evaluate(e => `${e.className} ${e.textContent}`); };

// projeto final: sair no meio guarda os passos
const P = C.projeto, passo = () => p.locator('.foco-corpo .kicker').first().textContent();
async function registrar(k, pior) {
  const d = P.decisoes[k], antes = await passo();
  if (d.lab) await responder(p, { ...d.lab, enunciado: d.enunciado }, !pior);
  else await p.locator('.foco-corpo .fichas label').nth(d.opcoes.reduce((m, o, i) => (pior ? o.pontos < d.opcoes[m].pontos : o.pontos > d.opcoes[m].pontos) ? i : m, 0)).click();
  await botao(p, 'Registrar').click(); await p.waitForFunction(t => document.querySelector('.foco-corpo .kicker')?.textContent !== t || document.querySelector('.parecer'), antes, { timeout: 60000 });
}
await p.goto(`${BASE}#/projeto`); await botao(p, 'Começar').click();
for (let k = 0; k < 3; k++) await registrar(k);
const quarto = await passo();
await p.goto(`${BASE}?n=${n++}#/projeto`);
await botao(p, 'Continuar do passo 4').click(); ok(await passo() === quarto, 'o projeto continua do passo em que parou');
for (let k = 3; k < P.decisoes.length; k++) await registrar(k);
await p.locator('.parecer').waitFor(); ok(/está na rua/.test(await p.locator('.foco-corpo h1').textContent()), 'projeto retomado é aprovado');
ok(await p.locator('.foco-corpo', { hasText: 'Selo novo' }).count() === 1, 'a aprovação mostra o selo novo');
const escrever = async v => { for (const [i, k] of v.entries()) await p.locator('.pg-campo').nth(i).locator('input').nth(k).check(); await botao(p, 'Imprimir').click(); };
const certas = P.pagina.campos.map(c => c.ops.findIndex(o => o.ok));
await botao(p, 'Escrever a página').click(); await botao(p, 'Imprimir').click(); ok(await p.locator('.retorno.aviso li').count() === 3, 'imprimir sem escolher diz o que falta');
await escrever([0, 0, certas[2]]); ok(await p.locator('.retorno.nao').count() === 1 && await p.locator('.folha-final').count() === 0, 'o Bento devolve a página com problema');
await escrever(certas); ok(/13 das 35/.test(await p.locator('.folha-final').textContent()) && !/[{}[\]]/.test(await p.locator('.folha-final').textContent()), 'a folha sai com as três escolhas'); ok(await p.locator('.despedida .fala').count() === 3, 'os três se despedem');
await p.goto(`${BASE}?n=${n++}#/projeto`); await p.locator('.piso-botoes .btn').first().waitFor(); ok(await botao(p, 'Escrever a página').count() === 1, 'aprovado, dá para voltar à página'); ok(await botao(p, 'Continuar').count() === 0, 'refazer começa do zero'); await botao(p, 'Começar').click();
for (let k = 0; k < P.decisoes.length; k++) await registrar(k, true);
await p.locator('.parecer').waitFor(); ok(await p.locator('.foco-corpo', { hasText: 'Selo novo' }).count() === 0, 'refazer mal não anuncia selo de novo');
await p.goto(`${BASE}?n=${n++}#/projeto`); await botao(p, 'Começar de novo').click(); for (let k = 0; k < P.decisoes.length; k++) await registrar(k, k === 3);
await p.locator('.parecer').waitFor(); ok(/Quase/.test(await p.locator('.foco-corpo h1').textContent()), 'um essencial errado reprova'); await botao(p, 'Refazer só o passo 4').click(); await registrar(3); await p.locator('.parecer').waitFor(); ok(/está na rua/.test(await p.locator('.foco-corpo h1').textContent()), 'refazer só o passo errado aprova');

// regex que travaria a página, longa demais, e a certa depois
const rx = await abrir('m01c', 0), campo = p.locator('.rx-campo');
for (const r of ['(.|\\w)*@', '((.+))+x', '.*.*.*.*.*.*.*.*x']) {
  await campo.fill(r); const t = Date.now(); await p.evaluate(() => 1); ok(Date.now() - t < 700, `a página responde com ${r}`);
  await p.waitForFunction(() => !document.querySelector('.rx-linhas.velha'), null, { timeout: 5000 });
  ok(/retorno aviso|dica|erro|quase/.test(await ver()), `${r} recebe retorno`);
}
for (const ms of [50, 400]) { // troca o padrão lento pelo certo antes de o teste acabar, com e sem Verificar no meio
  await campo.fill('(.|\\w)*@'); await p.waitForTimeout(ms); await responder(p, rx);
  await p.waitForFunction(() => document.querySelectorAll('.rx-linhas .passou').length === document.querySelectorAll('.rx-linhas li').length, null, { timeout: 3000 }).catch(() => ok(false, `padrão certo ${ms} ms depois de um lento`));
  await campo.fill('(.|\\w)*@'); await campo.press('Enter'); await p.waitForTimeout(ms); await campo.fill('zzz'); await p.waitForTimeout(400); ok(await botao(p, 'Verificar').isEnabled(), 'mexer durante a verificação não prende o botão');
}
await campo.fill('a'.repeat(201)); await p.locator('.cp-conta', { hasText: '200 caracteres' }).waitFor(); ok(true, 'padrão longo tem aviso próprio');
await responder(p, rx); ok(/retorno ok/.test(await ver()), 'depois do susto, o padrão certo passa');

// bancada: a configuração final tem de atender ao pedido
for (const [id, i] of C.ordem.flatMap(id => [...C.missoes[id].etapas, C.missoes[id].transf].map((e, i) => [id, i, e])).filter(([, , e]) => e.metas?.some(m => m.com)).map(([id, i]) => [id, i])) {
  const ex = await abrir(id, i), m = ex.metas.find(m => m.com), [k, vs] = Object.entries(m.com)[0], outra = ex.campos.find(c => c.id === k).ops.find(o => !vs.includes(o.v)).v;
  await responder(p, { ...ex, solucao: [...ex.solucao, { ...ex.solucao.at(-1), [k]: outra }] }); ok(!/retorno ok/.test(await ver()), `${id}: terminar em ${k}=${outra} não passa`);
}

// número torto
await abrir('m03b', 0); const num = p.locator('input.num-campo');
for (const v of ['300abc', '1/2', '--3']) { await num.fill(v); ok(/aviso/.test(await ver()), `“${v}” pede um número`); }
await num.fill(String(C.missoes.m03b.etapas[0].resposta).replace('.', ',')); await num.press('Enter'); await p.locator('.retorno.ok').waitFor(); ok(true, 'Enter verifica o número');

// Python: erro explicado em português e código guardado
await abrir('m01b', 1); const ed = p.locator('.ed-area'), ini = await ed.inputValue(), def = ini.match(/def .*:/)[0];
for (const [c, r] of [['    import re\n    return re.findall("[", "a")', /não conseguiu ler este padrão/], ['    return input()', /não há teclado/], ['    import panda', /não está instalado/], ['    exit()', /pediu para sair/], ['    x = x + 1\n    return x', /antes de receber um valor/]]) {
  await ed.fill(`${def}\n${c}\n`); const t = await ver(); ok(r.test(t) || r.test(await p.locator('.foco-corpo').textContent()), `explica em português: ${c.trim().split('\n').at(-1)}`);
}
await abrir('m01b', 1); ok(/x = x \+ 1/.test(await ed.inputValue()), 'o código sem verificar volta ao reabrir');
await responder(p, C.missoes.m01b.etapas[1]); ok(/retorno ok/.test(await ver()), 'e a solução passa'); await abrir('m01b', 1); ok(await ed.inputValue() === ini, 'depois de acertar, o rascunho some');

// endereço que não existe no "Já sei um pouco"
for (const a of ['9', '5', 'x']) { await p.goto(`${BASE}?n=${n++}#/diagnostico/${a}`); await p.locator('main h1, .foco-corpo h1').first().waitFor(); ok((await p.locator('body').innerText()).length > 200, `diagnostico/${a} não fica vazio`); }

ok(!erros.length, `erros no console: ${erros.slice(0, 3).join(' | ')}`);
await b.close(); console.log(`${oks} verificações passaram, ${falhas} falharam.`); process.exit(falhas ? 1 : 0);
