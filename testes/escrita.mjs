// Confere o conferidor: para cada exercício de escrita, nos dois idiomas, as respostas boas passam em todas as regras e as
// ruins param na regra certa. Usa o mesmo js/jogo/checador.js do jogo. Não precisa de navegador: node testes/escrita.mjs
import { readFileSync } from 'node:fs';
import { pendentes } from '../js/jogo/checador.js';
const lista = JSON.parse(readFileSync(new URL('./escrita.json', import.meta.url), 'utf8')), falhas = []; let n = 0;
for (const e of lista) for (const l of ['pt', 'en']) {
  for (const b of e[l].boas) { n++; const p = pendentes(e.regras, b, l); if (p.length) falhas.push(`${e.onde} ${l}: boa recusada por ${p.map(x => x.id)}: ${Object.values(b).join(' | ')}`); }
  for (const [r, id] of e[l].ruins) { n++; const p = pendentes(e.regras, r, l).map(x => x.id); if (!p.includes(id)) falhas.push(`${e.onde} ${l}: ruim devia parar em ${id}, parou em [${p}]: ${Object.values(r).join(' | ')}`); }
  const ini = Object.fromEntries(Object.entries(e.ini).map(([k, v]) => [k, typeof v === 'string' ? v : v[l]]));
  n++; if (!pendentes(e.regras, ini, l).length) falhas.push(`${e.onde} ${l}: o texto original já passa`);
}
// respostas escritas por quem jogou sem ver o gabarito: [exercício, idioma, um texto por campo]
const gente = JSON.parse(readFileSync(new URL('./escrita-gente.json', import.meta.url), 'utf8'));
for (const [grupo, boa] of [['boas', true], ['ruins', false]]) for (const [onde, l, ...v] of gente[grupo]) {
  const e = lista.find(x => x.onde === onde), p = pendentes(e.regras, Object.fromEntries(Object.keys(e.ini).map((c, i) => [c, v[i]])), l); n++;
  if (!p.length !== boa) falhas.push(`${onde} ${l}: ${boa ? `boa recusada por ${p.map(x => x.id)}` : 'ruim aceita'}: ${v.join(' | ')}`);
}
if (falhas.length) { console.error(falhas.join('\n')); console.error(`${falhas.length} de ${n} falharam`); process.exit(1); }
console.log(`ok: ${n} respostas conferidas em ${lista.length} exercícios de escrita, nos dois idiomas`);
