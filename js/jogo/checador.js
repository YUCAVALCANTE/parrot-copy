// Parrot.copy: o conferidor de texto livre. Sem tela e sem rede: testes/escrita.mjs roda este mesmo arquivo com as respostas
// boas e ruins de cada exercício. Ele procura ideias, não frases: cada regra aceita várias formas de dizer a mesma coisa,
// ignora maiúsculas, acentos e pequenos erros de digitação, e reconhece quando há um “não” antes do verbo.
//
// Um padrão é uma sequência de palavras, com até três outras no meio: "nao cobr*".
//   cobr*     qualquer palavra que começa assim        cobr* & entrega   as duas partes, em qualquer ordem
//   ~cobr*    sem negação antes                        "=ok"             o texto inteiro é só isso
//   !mensagem  a palavra exata, sem aceitar erro de digitação (singular e plural são coisas diferentes)
//   #7        um número, sozinho ou com unidade (7, 7h, R$ 7)
const NEGA = new Set(['nao', 'nunca', 'jamais', 'sem', 'nem', 'not', 'no', 'never', 'without', 'dont', 'doesnt', 'wont', 'cant', 'cannot', 'isnt', 'arent', 'didnt', 'hasnt', 'havent', 'nothing', 'nobody', 'nenhum', 'nenhuma', 'nada', 'wasnt', 'werent']);
export const semAcento = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function palavras(s) {
  return semAcento(s).toLowerCase().replace(/[’'`´]/g, '').replace(/r\$\s*/g, ' ').replace(/[$€£]/g, ' ')
    .replace(/[^a-z0-9{}%.,:/@-]+/g, ' ').split(' ').map(p => p.replace(/^[.,:/-]+|[.,:/-]+$/g, '')).filter(Boolean);
}
export function distancia(a, b, teto = 2) {
  if (Math.abs(a.length - b.length) > teto) return teto + 1;
  let ant = Array.from({ length: b.length + 1 }, (_, i) => i), ante = null;
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const k = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(ant[j] + 1, cur[j - 1] + 1, ant[j - 1] + k);
      if (ante && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], ante[j - 2] + 1); // letras trocadas
    }
    ante = ant; ant = cur;
  }
  return ant[b.length];
}
function palavraCasa(p, alvo) {
  if (alvo.startsWith('!')) return p === alvo.slice(1);
  if (alvo.startsWith('#')) { const n = alvo.slice(1); return p === n || p.replace(/(h|hs|min|dias?|%|s|st|nd|rd|th|am|pm|hr)$/, '') === n || p.replace(/^0+(?=\d)/, '') === n || p.replace(/[,.]00$/, '') === n; }
  if (alvo.endsWith('*')) {
    const r = alvo.slice(0, -1);
    if (p.startsWith(r)) return true;
    if (r.length >= 6 && distancia(p.slice(0, r.length), r, 1) <= 1 && p[0] === r[0]) return true;
    if (r.length < 4 || p[0] !== r[0] || p.length < 6) return false; // raiz curta: só letra sobrando ou duas trocadas
    for (let i = 1; i <= r.length; i++) if ((p.slice(0, i) + p.slice(i + 1)).startsWith(r) || (p.slice(0, i) + (p[i + 1] ?? '') + p[i] + p.slice(i + 2)).startsWith(r)) return true;
    return false;
  }
  if (p === alvo) return true;
  return alvo.length >= 6 && p[0] === alvo[0] && distancia(p, alvo, 1) <= 1;
}
function trechoCasa(ps, trecho) {
  let seq = trecho.trim().split(/\s+/), semNao = false;
  if (seq[0].startsWith('~')) { semNao = true; seq = [seq[0].slice(1), ...seq.slice(1)]; }
  for (let i = 0; i < ps.length; i++) {
    if (!palavraCasa(ps[i], seq[0])) continue;
    if (semNao && ps.slice(Math.max(0, i - 3), i).some(x => NEGA.has(x))) continue;
    let j = i, bom = true;
    for (const alvo of seq.slice(1)) {
      let k = -1;
      for (let m = j + 1; m <= Math.min(ps.length - 1, j + 4); m++) if (palavraCasa(ps[m], alvo)) { k = m; break; }
      if (k < 0) { bom = false; break; }
      j = k;
    }
    if (bom) return true;
  }
  return false;
}
export function casa(texto, padrao) {
  const ps = Array.isArray(texto) ? texto : palavras(texto);
  if (padrao.startsWith('=')) return ps.join(' ') === palavras(padrao.slice(1)).join(' ');
  if (padrao.startsWith('^')) return trechoCasa(ps.slice(0, padrao.slice(1).trim().split(/\s+/).length), padrao.slice(1));
  return padrao.split('&').every(t => trechoCasa(ps, t));
}
const daLingua = (o, l) => (Array.isArray(o) ? o : o?.[l] ?? o?.pt ?? []);
// Uma regra: {id, tipo, onde?, p?, n?, erro}. Devolve true quando está cumprida.
export function cumpre(r, valores, l) {
  const campos = r.onde ? [].concat(r.onde) : Object.keys(valores), junto = campos.map(c => valores[c] ?? '').join(' \n ');
  if (r.tipo === 'quer') return daLingua(r.p, l).some(p => casa(junto, p));
  if (r.tipo === 'evita') return !daLingua(r.p, l).some(p => casa(junto, p));
  if (r.tipo === 'max') return campos.every(c => [...(valores[c] ?? '').trim()].length <= r.n);
  if (r.tipo === 'maxPalavras') return campos.every(c => palavras(valores[c] ?? '').length <= r.n);
  if (r.tipo === 'minPalavras') return campos.every(c => palavras(valores[c] ?? '').length >= r.n);
  if (r.tipo === 'diferentes') return new Set(campos.map(c => palavras(valores[c] ?? '').join(' '))).size === campos.length;
  if (r.tipo === 'grito') return campos.every(c => { const s = (valores[c] ?? '').replace(/[^A-Za-zÀ-ÿ]/g, ''); return s.length < 6 || s !== s.toUpperCase(); });
  if (r.tipo === 'contem') return campos.every(c => (valores[c] ?? '').includes(r.n));
  throw new Error(`regra desconhecida: ${r.tipo}`);
}
// pendentes, na ordem em que o exercício as lista; confirmadas = regras de ideia que a pessoa disse já cumprir com outras palavras
export const pendentes = (regras, valores, l, confirmadas = new Set()) => regras.filter(r => !confirmadas.has(r.id) && !cumpre(r, valores, l));
