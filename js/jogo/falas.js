// Parrot.copy: o que o Parrot diz depois de cada resposta. As falas saem de um monte embaralhado: nenhuma volta antes de todas passarem.
// {q} é quem leu a tela na história (a Lia, o Seu Protocolo ou a Dona Vírgula).
import { L } from './i18n.js';
const CERTO = [
  ['Isso. E você sabe dizer por quê, que é a parte que conta.', 'That\'s it. And you can say why, which is the part that counts.'],
  ['Leia em voz alta. Ficou parecido com alguém falando?', 'Read it out loud. Does it sound like someone talking?'],
  ['Essa eu repito com gosto.', 'I\'ll happily repeat that one.'],
  ['Nem uma palavra a mais. Fiquei sem o que bicar.', 'Not one word too many. Nothing left for me to peck at.'],
  ['Pode imprimir. A tinta já está quente.', 'Print it. The ink\'s already warm.'],
  ['Repeti três vezes e não enjoei. Bom sinal.', 'I repeated it three times and didn\'t tire of it. Good sign.'],
  ['Anotei. Vou usar e fingir que a ideia foi minha.', 'Noted. I\'ll use it and pretend it was my idea.'],
  ['Alguém nesta cidade vai ligar menos para o 156.', 'Someone in this city will be calling 156 a lot less.'],
];
const TIRA_CERTO = [
  ['{q} leu uma vez só. É isso.', '{q} read it just once. That\'s the one.'],
  ['{q} nem percebeu que leu. Melhor elogio não há.', '{q} didn\'t even notice the reading. There\'s no higher praise.'],
  ['Viu a cara no último quadro? Foi o seu texto que fez.', 'See that face in the last panel? Your words did that.'],
];
const ERRADO = [
  ['Meu balão amassou. Leia o motivo e tente outra versão.', 'My balloon crumpled. Read the reason and try another version.'],
  ['Até eu, que repito tudo, não repetiria essa.', 'Even I, who repeat everything, wouldn\'t repeat that.'],
  ['Todo texto bom já foi ruim. Mais uma versão?', 'Every good text was once a bad one. Another version?'],
  ['Rasguei uma pena. Calma, nasce outra. O motivo está aí embaixo.', 'I dropped a feather. Don\'t worry, it grows back. The reason is just below.'],
  ['Ainda não vai para a banca. Veja o que falta.', 'Not ready for the newsstand yet. See what\'s missing.'],
  ['Já errei essa também, e em voz alta.', 'I got that one wrong too, and out loud.'],
];
const TIRA_ERRADO = [
  ['Li em voz alta e engasguei.', 'I read it out loud and choked.'],
  ['Quase. Falta uma palavra, sobra uma dúvida.', 'Almost. One word short, one doubt too many.'],
  ['{q} leu até o fim e coçou a cabeça. Veja por quê.', '{q} read to the end and looked puzzled. See why.'],
];
const montes = new Map();
function tirar(nome, lista) {
  let m = montes.get(nome);
  if (!m?.fila.length) { const ult = m?.ult, f = lista.map((_, i) => i).sort(() => Math.random() - 0.5); if (f.length > 1 && f.at(-1) === ult) f.unshift(f.pop()); montes.set(nome, m = { fila: f, ult }); }
  m.ult = m.fila.pop(); return lista[m.ult];
}
// quem = o nome do leitor da cena, quando o exercício tem um
export function falaDoParrot(ok, quem) {
  const nome = `${ok}${quem ? '-tira' : ''}`, [pt, en] = tirar(nome, ok ? [...CERTO, ...(quem ? TIRA_CERTO : [])] : [...ERRADO, ...(quem ? TIRA_ERRADO : [])]);
  const artigo = { Lia: 'A Lia', 'Seu Protocolo': 'O Seu Protocolo', 'Dona Vírgula': 'A Dona Vírgula' }[quem] || quem;
  return L(pt.replace('{q}', artigo), en.replace('{q}', quem));
}
