// Cuidados que não aparecem jogando certo: endereço de mundo fechado, chute até acertar, toque duplo, apagar sem querer e aparelho sem espaço.
// Uso: node testes/cuidados.mjs http://localhost:8765/
import { createRequire } from 'module';
import { C, CHAVE, responder, registrarPasso, botao, tem } from './ajudante.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
let falhas = 0, oks = 0, n = 0;
const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } };
const b = await chromium.launch(), feita = { etapas: {}, transf: null, concluida: true, concluidaEm: Date.now(), passo: 0, previsoes: {}, erros: [] }, erros = [];
const pagina = async ms => { const c = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' }); await c.addInitScript(([k, e]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(e)); }, [CHAVE, { v: 1, xp: 0, missoes: Object.fromEntries(ms.map(i => [i, feita])) }]); const p = await c.newPage(); p.setDefaultTimeout(10000); p.on('pageerror', e => erros.push(e.message)); p.va = h => p.goto(`${BASE}?n=${n++}${h}`); return p; };
const verificar = p => p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click(), seguir = async p => { await p.locator('.piso-botoes:not([data-novo]) .btn.tinta').last().click(); };

// endereço de mundo ou missão que ainda não abriu: volta ao mapa e diz por quê
let p = await pagina([]);
await p.va('#/mundo/5'); await p.locator('.nota-fechada').waitFor(); ok(/fechado/.test(await p.locator('.nota-fechada').textContent()), 'mundo fechado explica');
await p.va('#/missao/m04a'); await p.locator('.nota-fechada').waitFor(); ok((await p.locator('.nota-fechada').textContent()).includes(C.missoes.m04a.titulo.pt), 'missão fechada explica e diz qual');
await p.va('#/'); await p.locator('.entrada h1').waitFor(); ok(await p.locator('.nota-fechada').count() === 0, 'o aviso aparece uma vez só');

// chutar até acertar não dá a marca máxima; errar num texto, sim
const jogar = async (p, id, errar) => {
  const m = C.missoes[id], passos = [...m.etapas, m.transf]; await p.va(`#/missao/${id}`); await botao(p, /^Começar/).click();
  for (const ex of passos) { if (await p.locator('[data-verificar]').count() === 0) await seguir(p);
    if (errar(ex)) for (let k = 0; k < 2; k++) { await responder(p, ex, false); await verificar(p); await p.locator('.retorno.nao').waitFor(); }
    await responder(p, ex); await verificar(p); await p.locator('.retorno.ok').waitFor(); await seguir(p); }
  for (let k = 0; k < 4 && !await p.locator('.marca-missao').count(); k++) { await seguir(p); await p.waitForTimeout(250); }
  return p.locator('.marca-missao').getAttribute('class');
};
const tentar = ['tira', 'montar', 'cortar', 'banca'], id = C.ordem.find(i => [...C.missoes[i].etapas, C.missoes[i].transf].some(e => e.tipo === 'tira') && [...C.missoes[i].etapas, C.missoes[i].transf].some(e => e.tipo === 'escolha')), antes = C.ordem.slice(0, C.ordem.indexOf(id));
p = await pagina(antes); ok(/d2/.test(await jogar(p, id, e => e.tipo === 'escolha')), 'chutar até acertar não dá a marca máxima');
p = await pagina(antes); ok(/d3/.test(await jogar(p, id, e => tentar.includes(e.tipo))), 'errar um texto e reescrever não tira a marca máxima');

// quem travou num texto acha respostas que funcionam dentro do raciocínio
p = await pagina(antes); await p.va(`#/missao/${id}`); await botao(p, /^Começar/).click(); for (let k = 0; k < 9 && !await p.locator('.campo-tx').count(); k++) { const ex = C.missoes[id].etapas[k]; if (await p.locator('[data-verificar]').count()) { await responder(p, ex); await verificar(p); await p.locator('.retorno.ok').waitFor(); } await seguir(p); await p.waitForTimeout(450); }
for (let k = 0; k < 6 && !await p.locator('.raciocinio').count(); k++) await p.locator('.piso-botoes:not([data-novo]) .btn').first().click(); ok(await p.locator('.raciocinio .exemplos li').count() > 0, 'o raciocínio de um texto traz respostas prontas');

// toque duplo em Verificar não pula a explicação; aparelho sem espaço avisa na hora
p = await pagina([]); await p.va(`#/missao/${C.ordem[0]}`); await botao(p, /^Começar/).click(); while (!await p.locator('[data-verificar]').count()) { await seguir(p); await p.waitForTimeout(450); }
await responder(p, C.missoes[C.ordem[0]].etapas[0]); await p.waitForTimeout(500); await p.locator('[data-verificar]').dblclick(); ok(await p.locator('.retorno.ok').isVisible(), 'toque duplo em Verificar deixa ler a explicação');
await p.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('cheio', 'QuotaExceededError'); }; }); await p.waitForTimeout(450); await seguir(p); await p.waitForTimeout(300); ok(/não (está|consegue)|espaço|guard/i.test(await p.locator('body').innerText()), 'aparelho sem espaço avisa no meio da missão');

// apagar o progresso: o segundo toque de um toque duplo não confirma
p = await pagina(C.ordem); await p.va('#/'); await p.locator('.entrada h1').waitFor(); await p.getByRole('button', { name: /Ajustes/ }).first().click(); await p.getByRole('button', { name: /^Apagar/ }).first().dblclick();
ok(await p.evaluate(k => Object.keys(JSON.parse(localStorage.getItem(k)).missoes).length, CHAVE) === C.ordem.length, 'toque duplo em apagar não apaga nada');

// projeto: recomeçar pergunta antes, e a saída segura guarda os passos
await p.va('#/projeto'); await botao(p, 'Começar').click(); for (let k = 0; k < 2; k++) await registrarPasso(p, k); await p.va('#/projeto');
await botao(p, 'Começar de novo').dblclick(); ok(/os 2 passos/.test(await p.locator('dialog h2').last().textContent()), 'recomeçar o projeto pergunta e diz quanto some');
await p.getByRole('button', { name: 'Guardar os textos' }).click(); ok(await tem(p, 'Continuar do passo 3').count() === 1, 'guardar os textos mantém os passos');
await botao(p, 'Começar de novo').click(); await p.getByRole('button', { name: 'Apagar e recomeçar' }).click(); await p.locator('[data-verificar]').waitFor(); ok(/1/.test(await p.locator('.foco-corpo .kicker').first().textContent() + await p.locator('body').innerText()), 'apagar e recomeçar volta ao primeiro passo');

ok(!erros.length, `sem erro de JavaScript: ${erros.join(' | ')}`);
console.log(`${falhas ? 'FALHOU' : 'ok'}: ${oks} certos, ${falhas} errados`); await b.close(); process.exit(falhas ? 1 : 0);
