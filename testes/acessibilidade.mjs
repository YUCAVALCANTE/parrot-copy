// Auditoria de acessibilidade do Parrot.copy: axe-core (WCAG 2.0, 2.1 e 2.2, A e AA, mais boas práticas) em todas
// as telas (início, mundo, guia, selos, certificado, revisão, diagnóstico, projeto final, cada tipo de exercício), no computador (1280 × 900), no iPhone 13 e em 320 px, em português e inglês; também confere
// rolagem lateral, alvos de toque de pelo menos 24 px e o modo sem movimento. O jogo só entra com zero problemas.
// Uso: node testes/acessibilidade.mjs http://localhost:8765/ [0, 1 ou 2: só computador, iPhone ou 320 px] [pt ou en]
import fs from 'fs';
import { createRequire } from 'module';
import { C, CHAVE, responder, botao, tem } from './ajudante.mjs';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const AXE = fs.readFileSync(process.env.AXE || require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');

// progresso semeado: tudo concluído há dois dias (a revisão tem fichas e todas as telas abrem)
const dia = 86400000;
const SEMENTE = { v: 1, ajustes: { textoMaior: false, contraste: false, animacoes: null, sons: false, metricas: true }, licoes: {}, dias: [], meta: { porSemana: 3 },
  revisao: {}, revisoes: [], antesVisto: true, diagnostico: false, xp: 400,
  missoes: Object.fromEntries(C.ordem.map(id => [id, { etapas: { 0: { pista: 0, demo: false } }, transf: null, concluida: true, concluidaEm: Date.now() - 2 * dia, passo: 0, previsoes: {}, erros: [] }])) };

// uma missão por tipo de exercício, para auditar cada tela de pergunta
const alvos = [];
for (const tipo of ['escolha', 'multipla', 'classificar', 'ordenar', 'numero', 'tira', 'montar', 'cortar', 'achar', 'banca']) {
  for (const id of C.ordem) {
    const k = C.missoes[id].etapas.findIndex(e => e.tipo === tipo);
    if (k >= 0) { alvos.push({ tipo, id, k }); break; }
  }
}
const ULTIMA = C.ordem[C.ordem.length - 1];

let problemas = 0;
async function auditar(p, nome) {
  await p.waitForTimeout(250);
  await p.addScriptTag({ content: AXE });
  const r = await p.evaluate(() => axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
  const extra = await p.evaluate(() => {
    const out = [];
    if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`rolagem lateral (${document.documentElement.scrollWidth}px)`);
    document.querySelectorAll('a, button, select, input:not(.visualmente-oculto), label.ficha, label.gaveta-op, label.cz, label.mt-op, label.ac-p, .ct-t').forEach(el => {
      const q = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (!q.width || !q.height || cs.visibility === 'hidden' || el.closest('p, li.cap-tit, dd, .cert-verifique')) return;
      if (q.width < 24 || q.height < 24) out.push(`alvo pequeno (${Math.round(q.width)}×${Math.round(q.height)}): ${(el.textContent || el.getAttribute('aria-label') || el.className).trim().slice(0, 40)}`);
    });
    return out;
  });
  for (const v of r.violations) { problemas++; console.log(`✗ ${nome}: ${v.id} (${v.impact}) → ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`); }
  for (const x of extra) { problemas++; console.log(`✗ ${nome}: ${x}`); }
  if (!r.violations.length && !extra.length) console.log(`✓ ${nome}`);
}

const b = await chromium.launch();
const telas = [['computador', { viewport: { width: 1280, height: 900 } }], ['iPhone 13', devices['iPhone 13']], ['320 px', { viewport: { width: 320, height: 640 } }]].filter((_, i) => process.argv[3] == null || +process.argv[3] === i);
for (const [rot, disp] of telas) {
  for (const lang of ['pt', 'en'].filter(l => !process.argv[4] || l === process.argv[4])) {
    const ctx = await b.newContext({ ...disp, bypassCSP: true, locale: lang === 'pt' ? 'pt-BR' : 'en-GB', reducedMotion: lang === 'pt' ? 'reduce' : 'no-preference' });
    // a 404 usa caminhos absolutos (/parrot-copy/...), como no GitHub Pages; aqui o servidor serve o repositório na raiz
    await ctx.route(/\/parrot-copy\//, r => r.continue({ url: r.request().url().replace('/parrot-copy/', '/') }));
    const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    await p.addInitScript(([s, l, k]) => { if (!localStorage.getItem(k)) { localStorage.setItem(k, s); localStorage.setItem('code-fauna-idioma', l); } }, [JSON.stringify(SEMENTE), lang, CHAVE]);
    const n = t => `${rot} ${lang} · ${t}`;
    let vez = 0;
    const ir = async hash => { const m = hash.match(/missao\/(\w+)/); if (m) await p.evaluate(([id, k]) => { const e = JSON.parse(localStorage.getItem(k)); if (e?.missoes?.[id]) { e.missoes[id].passo = 0; localStorage.setItem(k, JSON.stringify(e)); } }, [m[1], CHAVE]).catch(() => {}); await p.goto(`${BASE}?a=${++vez}${hash}`); await p.locator('main h1, .foco-corpo h1').first().waitFor(); };
    await ir('#/'); await auditar(p, n('início'));
    await p.locator('.topo-acoes .botao-icone:not(.conta-btn)').first().click(); await p.locator('dialog.ajustes').waitFor(); await p.locator('dialog .perigo').first().click(); await auditar(p, n('ajustes, com a pergunta de apagar')); await p.keyboard.press('Escape');
    await ir('#/mundo/7'); await auditar(p, n('mundo aberto'));
    await ir('#/diario'); await auditar(p, n('guia'));
    await ir('#/conquistas'); await auditar(p, n('selos'));
    for (const r of ['oficina', 'ave', 'fontes']) { await ir(`#/${r}`); await auditar(p, n(r)); }
    await ir('#/certificado'); await auditar(p, n('certificado'));
    await ir('#/revisao'); await auditar(p, n('revisão'));
    await ir('#/diagnostico'); await auditar(p, n('já sei um pouco'));
    await ir('#/projeto'); await auditar(p, n('projeto final'));
    // o projeto passo a passo
    await p.locator('.piso-botoes:not([data-novo]) .btn').last().click(); await p.locator('.foco-corpo .tira').waitFor(); await auditar(p, n('projeto final, passo 1'));
    // reprovado: o parecer diz o que faltou, e o passo refeito traz as pendências
    for (const k of C.projeto.decisoes.keys()) {
      const achar = C.projeto.decisoes[k].lab.tipo === 'achar';
      if (k === 2) { await ir('#/projeto'); await botao(p, /Começar de novo|Start over/).click(); await p.locator('dialog .perigo').waitFor(); await auditar(p, n('projeto, com a pergunta de apagar')); await p.keyboard.press('Escape'); await botao(p, /Continuar do passo|Continue from step/).click(); await p.locator('.foco-corpo [data-verificar], .piso [data-verificar]').first().waitFor(); }
      await responder(p, C.projeto.decisoes[k].lab, k !== 3); const t0 = await p.locator('.foco-corpo .kicker').first().textContent(); await p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click();
      if (achar) { await p.locator('#pj-r0').waitFor(); await auditar(p, n('atualizar o prazo')); for (const a of await p.locator('.foco-corpo textarea').all()) await a.fill('14 · 19/8'); await p.locator('.piso-botoes:not([data-novo]) .tinta').click(); }
      await p.waitForFunction(t => document.querySelector('.parecer') || document.querySelector('.foco-corpo .kicker')?.textContent !== t, t0);
    }
    await auditar(p, n('parecer')); await p.locator('.piso-botoes:not([data-novo]) .tinta').click(); await p.locator('.pj-volta').waitFor(); await p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click(); await auditar(p, n('passo refeito'));
    await responder(p, C.projeto.decisoes[3].lab); await p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click(); await p.locator('.parecer').waitFor(); await auditar(p, n('parecer aprovado')); await p.locator('.piso-botoes:not([data-novo]) .tinta').click(); await p.locator('.edicao').waitFor(); await p.waitForTimeout(700); await auditar(p, n('edição pronta'));
    await p.evaluate(k => { const e = JSON.parse(localStorage.getItem(k)); delete e.missoes['projeto-final']; localStorage.setItem(k, JSON.stringify(e)); }, CHAVE);
    // o projeto ainda fechado: tira uma missão do estado e volta com ela depois
    const marcar = v => p.evaluate(([k, id, v]) => { const e = JSON.parse(localStorage.getItem(k)); e.missoes[id].concluida = v; localStorage.setItem(k, JSON.stringify(e)); }, [CHAVE, ULTIMA, v]);
    await marcar(false); await ir('#/projeto'); await auditar(p, n('projeto fechado'));
    await marcar(true);
    if (lang === 'pt') {
      // páginas estáticas: ementa, aulas e 404 (leitura sem JavaScript, SEO)
      for (const [cam, nome] of [['ementa/', 'ementa'], ['aulas/', 'índice das aulas'], ['aulas/01/', 'aula do mundo 1'], ['aulas/10/', 'aula do mundo 10'], ['404.html', 'página 404']]) {
        await p.goto(BASE + cam); await p.locator('h1').first().waitFor(); await auditar(p, n(nome));
      }
      await ir('#/missao/m01a'); await auditar(p, n('abertura da missão'));
      for (const a of alvos) {
        const mi = C.missoes[a.id], nome = a.tipo;
        await ir(`#/missao/${a.id}`);
        await p.locator('.piso-botoes:not([data-novo]) .btn').last().click();
        for (let k = 0; k < a.k; k++) { await responder(p, mi.etapas[k]); await p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click(); await p.locator('.retorno.ok').waitFor({ timeout: 60000 }).catch(() => { throw new Error(`${a.id} etapa ${k + 1}`); }); await botao(p, 'Seguir').click(); }
        await auditar(p, n(`pergunta (${nome})`));
        // "Verificar" antes de responder: diz o que ainda falta
        await p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click(); await auditar(p, n(`aviso (${nome})`));
        await botao(p, 'Dica').click();
        await responder(p, mi.etapas[a.k]);
        await p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click();
        await p.locator('.retorno.ok').waitFor({ timeout: 60000 });
        await auditar(p, n(`acerto (${nome})`));
      }
      // erro, regra para o diário e fim
      await ir('#/missao/m01a'); await p.locator('.piso-botoes:not([data-novo]) .btn').last().click();
      await responder(p, C.missoes.m01a.etapas[0], false); await p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click(); await auditar(p, n('erro'));
    }
    await ctx.close();
  }
}
await b.close();
console.log(problemas ? `\n${problemas} problema(s).` : '\nNenhum problema encontrado.');
process.exit(problemas ? 1 : 0);
