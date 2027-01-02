// Ajudante dos testes do Parrot.copy: responde cada tipo de exercício pela interface, usando a resposta certa do conteúdo.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
export const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const C = JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/jogo.json'), 'utf8'));
export const ESCRITA = JSON.parse(fs.readFileSync(path.join(RAIZ, 'testes/escrita.json'), 'utf8'));
// cada exercício sabe o próprio endereço na lista de respostas (m01a.1, projeto.3)
for (const m of Object.values(C.missoes)) [...m.etapas, m.transf].forEach((e, i) => { e.onde = `${m.id}.${i + 1}`; });
C.projeto.decisoes.forEach((d, i) => { d.lab.onde = `projeto.${i + 1}`; });
export const tx = (o, l = 'pt') => typeof o === 'string' ? o : o[l];
const limpa = s => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

export async function responder(p, ex, certo = true) {
  const corpo = p.locator('.foco-corpo');
  if (ex.tipo === 'escolha') {
    const i = ex.opcoes.findIndex(o => o.certa === certo);
    await corpo.locator('.fichas label').nth(i).click();
  } else if (ex.tipo === 'multipla') {
    for (const [i, o] of ex.opcoes.entries()) if (o.certa) await corpo.locator('.fichas label').nth(i).click();
  } else if (ex.tipo === 'classificar') {
    for (const [i, it] of ex.itens.entries()) {
      let k = ex.categorias.findIndex(c => c.id === it.cat);
      if (!certo && i === 0) k = (k + 1) % ex.categorias.length; // erra de propósito o primeiro item
      await corpo.locator('fieldset.item-cl').nth(i).locator('.gaveta-op').nth(k).click();
    }
  } else if (ex.tipo === 'ordenar') {
    const lg = (await p.evaluate(() => document.documentElement.lang)).slice(0, 2), certos = ex.itens.map(o => limpa(tx(o, lg)));
    for (let pos = 0; pos < certos.length; pos++) {
      for (let g = 0; g < 20; g++) {
        const atuais = (await corpo.locator('.ord-item .ft').allTextContents()).map(limpa);
        const onde = atuais.indexOf(certos[pos]);
        if (onde === pos) break;
        await corpo.locator('.ord-item').nth(onde).locator('.ord-btn').first().click();
      }
    }
  } else if (ex.tipo === 'tira') {
    // escreve uma resposta boa (ou uma ruim) da lista que testes/escrita.mjs também confere
    const l = await p.evaluate(() => document.documentElement.lang === 'en' ? 'en' : 'pt'), e = ESCRITA.find(x => x.onde === ex.onde), v = certo ? e[l].boas[0] : e[l].ruins[0][0];
    for (const c of ex.campos) await corpo.getByLabel(tx(c.rot, l), { exact: true }).fill(v[c.id]);
  } else if (ex.tipo === 'montar') {
    for (const [i, q] of ex.partes.entries()) { const k = q.ops.findIndex(o => certo ? !o.erro : o.erro); await corpo.locator('fieldset.mt-parte').nth(i).locator('input').nth(Math.max(0, k)).check(); }
  } else if (ex.tipo === 'cortar') {
    for (const [i, x] of ex.trechos.entries()) { const b = corpo.locator('.ct-t').nth(i), quer = certo ? x.fica === false : x.fica === true; if ((await b.getAttribute('aria-pressed') === 'true') !== quer) await b.click(); }
  } else if (ex.tipo === 'achar') {
    const ps = ex.tela.partes.filter(x => !x.fixo);
    for (const [i, x] of ps.entries()) if (certo ? x.alvo : i === ps.findIndex(y => !y.alvo)) await corpo.locator('.ac-p').nth(i).click();
  } else if (ex.tipo === 'banca') {
    await corpo.locator('.banca fieldset').first().locator('input').nth(ex.perguntas.findIndex(q => !!q.boa === certo)).check();
    await corpo.locator('.banca button').click();
    await corpo.locator('.banca fieldset').nth(1).locator('input').nth(ex.conclusoes.findIndex(o => o.certa)).check();
  } else if (ex.tipo === 'numero') {
    await corpo.locator('input.num-campo').fill(String(ex.resposta).replace('.', ','));
  } else throw new Error('tipo ' + ex.tipo);
}

export const CHAVE = 'parrot-copy:v1';
export const tem = (p, nome) => p.locator('.piso-botoes .btn', { hasText: nome });
export const botao = (p, nome) => p.locator('.piso-botoes:not([data-novo]) .btn', { hasText: nome }) /* o botão recém-criado recusa o clique duplo por 0,4 s */;

// Joga uma missão inteira; devolve a página na tela de fim
export async function jogarMissao(p, base, id, { aoExercicio } = {}) {
  const mi = C.missoes[id];
  // começa do início da missão (sem retomar de onde parou) e recarrega a página
  await p.evaluate(([m, k]) => { try { const e = JSON.parse(localStorage.getItem(k)); if (e?.missoes?.[m]) { e.missoes[m].passo = 0; localStorage.setItem(k, JSON.stringify(e)); } } catch { /* nada */ } }, [id, CHAVE]).catch(() => {});
  await p.goto(`${base}?m=${id}#/missao/${id}`);
  await botao(p, 'Começar a missão').click();
  for (const [k, ex] of [...mi.etapas, mi.transf].entries()) {
    await p.locator('.foco-corpo h1').waitFor();
    if (aoExercicio) await aoExercicio(ex, k);
    await responder(p, ex);
    await p.locator('.piso-botoes:not([data-novo]) [data-verificar]').click();
    await p.locator('.retorno.ok').waitFor({ timeout: 60000 }).catch(async () => {
      throw new Error(`${id} exercício ${k + 1} (${ex.tipo}) não ficou certo: ${await p.locator('.retorno').textContent().catch(() => '')}`);
    });
    await botao(p, 'Seguir').click();
  }
  await botao(p, 'Anotar e concluir').click();
  await p.locator('.fim').waitFor();
}

export async function registrarPasso(p, k, certo = true) {
  const d = C.projeto.decisoes[k], antes = await p.locator('.foco-corpo .kicker').first().textContent();
  await responder(p, d.lab, certo);
  await botao(p, /Registrar|Save this step/).click();
  await p.waitForFunction(t => document.querySelector('.parecer') || document.querySelector('.foco-corpo .kicker')?.textContent !== t, antes, { timeout: 8000 });
  if (d.lab.tipo === 'achar') await trocarRegra(p);
}
// depois da notícia do passo 6, os textos da pessoa com o prazo antigo voltam para a prancheta
export async function trocarRegra(p) {
  if (!await p.locator('#pj-r0').count()) return false;
  for (const a of await p.locator('.foco-corpo textarea').all()) await a.fill('É grátis, por 14 dias, para quem mora no bairro. Devolva até 19 de agosto.');
  await botao(p, 'Trocar a regra').click(); await p.locator('#pj-r0').waitFor({ state: 'detached' });
  return true;
}
export async function fazerProjeto(p, base) {
  await p.goto(`${base}#/projeto`);
  await botao(p, 'Começar').click();
  for (const k of C.projeto.decisoes.keys()) await registrarPasso(p, k);
  await p.locator('.parecer').waitFor();
}
