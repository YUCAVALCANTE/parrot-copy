// Parrot.copy: textos fixos da interface em PT e EN. tx() lê os textos {pt, en} do conteúdo.
const CHAVE_IDIOMA = 'code-fauna-idioma';
let lang = 'pt';
export const getLang = () => lang;
export function setLang(l, guardar = false) {
  lang = l === 'en' ? 'en' : 'pt';
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  if (guardar) { try { localStorage.setItem(CHAVE_IDIOMA, lang); } catch { /* sem armazenamento */ } }
}
// Idioma: ?lang= na URL, depois o escolhido em qualquer jogo da Code Fauna, depois o do navegador.
export function idiomaInicial() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'pt') return q;
  try { const g = localStorage.getItem(CHAVE_IDIOMA); if (g === 'en' || g === 'pt') return g; } catch { /* nada */ }
  return /^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en';
}
const real = s => typeof s === 'string' ? s.replaceAll('R$ ', 'R$\u00a0') : s; // o valor nunca se separa do cifrão; listas passam direto
export const tx = o => real(o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.pt ?? ''));
export const L = (pt, en) => lang === 'en' ? en : pt;
// Dicas e metas dos laboratórios no celular/tablet (pointer: coarse): "toque" no lugar de "clique" e sem o caminho
// pelo teclado (Enter, Tab, setas), que lá não existe. Os textos que ensinam mouse e teclado (lições) não passam por aqui.
const TROCAS_TOQUE = [
  [/\s*Se preferir o teclado:[^.]*\./g, ''], [/\s*If you prefer the keyboard:[^.]*\./g, ''],
  [/\s*\((?:ou )?Tab até [^)]*\)/g, ''], [/\s*\(Tab to [^)]*\)/g, ''],
  [/\s*\(ou (?:escolher e apertar )?Enter\)/g, ''], [/\s*\(or (?:choose it and press )?Enter\)/g, ''],
  [/e aperte Enter/g, 'e toque em ✓'], [/and press Enter/g, 'and tap ✓'],
  [/clique com o botão direito/g, 'toque e segure'], [/Clique com o botão direito/g, 'Toque e segure'],
  [/[Rr]ight-click(?:ing)?/g, m => (m[0] === 'R' ? 'Long-press' : 'long-press') + (m.endsWith('ing') ? 'ing' : '')],
  [/duplo clique/g, 'toque duplo'], [/Duplo clique/g, 'Toque duplo'], [/double-click/g, 'double-tap'], [/Double-click/g, 'Double-tap'],
  [/\bClique\b/g, 'Toque'], [/\bclique\b/g, 'toque'], [/\bclicar\b/g, 'tocar'], [/\bClicar\b/g, 'Tocar'],
  [/\bClick\b/g, 'Tap'], [/\bclick\b/g, 'tap'], [/\bclicking\b/g, 'tapping'],
];
export const ehToque = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
export const praToque = o => { if (!ehToque() || o == null) return o; let s = tx(o); for (const [a, b] of TROCAS_TOQUE) s = s.replace(a, b); return s; };

const T = {
  pt: {
    tentarDeNovo: 'Tentar de novo',
    titulo: 'UX writing, jogando · Parrot.copy',
    voltarCf: 'Voltar para a Code Fauna', ajustes: 'Ajustes', fechar: 'Fechar', idioma: 'Idioma', inicio: 'Início',
    lead: 'Na Cidade Balão, todo botão diz OK e ninguém sabe o que acontece depois. Ajude o Parrot a escrever telas que as pessoas entendem: botões, erros, formulários, avisos e pedidos de consentimento.', entrada: 'Não precisa saber programar nem desenhar. Para aprender a desenhar as telas, existe o',
    comecar: 'Começar a jornada', continuar: 'Continuar', continuarMissao: 'Continuar: {m}', proximaMissao: 'Próxima missão:', primeiraVez: 'A primeira missão leva uns cinco minutos.',
    xp: 'XP', nivel: 'Nível', sequencia: 'Dias seguidos', meta: 'Meta da semana', metaDias: '{a} de {b} dias', semMeta: 'Definir meta',
    slogan: 'Diga. Corte. Teste.', estante: 'A Cidade Balão em três atos', estanteTx: 'Cada quadro é um mundo com três missões. Ele começa a lápis, ganha nanquim quando abre e cor quando você termina.',
    ato: 'Ato {n}', mundo: 'Mundo {n}', missoesDe: '{a} de {b} missões', travado: 'Conclua o mundo {n} para abrir', aberto: 'Aberto', completo: 'Completo',
    gavetas: 'Na redação', revisao: 'Revisão', revisaoTx: '{n} perguntas para hoje', revisaoNada: 'Nada para hoje', diario: 'Guia', diarioTx: '{n} regras no seu guia',
    conquistas: 'Selos', conquistasTx: '{a} de {b} selos', certificado: 'Certificado', certificadoTx: '{a}/{b} missões + projeto final', jaSei: 'Já sei um pouco', jaSeiTx: 'Teste rápido por ato',
    projeto: 'Projeto final', projetoTx: 'Edição especial',
    sumario: 'Sumário', vaiSaber: 'Ao fim deste mundo você sabe', desafioAto: 'Desafio', nova: 'Nova', emAndamento: 'Em andamento', concluida: 'Concluída', pulada: 'Liberada pelo teste',
    jogar: 'Jogar', jogarDeNovo: 'Jogar de novo', retomar: 'Retomar', voltarEstante: 'Voltar ao mapa',
    passo: 'Passo {a} de {b}', verificar: 'Verificar', seguir: 'Seguir', pedirDica: 'Dica', dicaN: 'Dica {a} de {b}', exemplo: 'Ver o raciocínio', comecarMissao: 'Começar a missão',
    certo: 'Isso!', quase: 'Quase', ainda: 'Ainda não', escolhaUma: 'Escolha uma opção antes de verificar.', escolhaAlgo: 'Marque pelo menos uma opção.', classifiqueTodos: 'Escolha um grupo para cada item.', preenchaTudo: 'Preencha todas as células.', digiteNumero: 'Escreva um número, como 12 ou 12,5.',
    certeza: 'Antes de verificar: quanta certeza você tem?', certeza1: 'Chute', certeza2: 'Acho que sim', certeza3: 'Tenho certeza',
    calibrou: 'Você tinha certeza e acertou: confiança bem calibrada.', surpresa: 'Você tinha certeza e não era isso. Ótimo: é a surpresa que mais ensina.',
    casoNovo: 'Situação nova', casoNovoTx: 'Agora sem a explicação: use o que a missão mostrou.', regraDiario: 'Para o seu guia', ideia: 'A ideia', termos: 'Palavras novas',
    fimTitulo: 'Missão concluída', fimXp: '+{n} XP', fimNivel: 'Marca da missão: {n}', nivel1: 'Feita com o exemplo', nivel2: 'Feita sem o exemplo', nivel3: 'Sem dica e sem chute',
    nivelExp1: 'Você chegou até o fim, e com o exemplo isso também vale. Quando quiser, refaça sem ele e a marca sobe.', nivelExp2: 'Você resolveu as etapas sem abrir o raciocínio pronto. Para a marca máxima, jogue de novo sem pedir dica e com no máximo um erro nas perguntas de marcar. Nos textos, tente quantas vezes quiser.', nivelExp3: 'Marca máxima: resolveu tudo sem pedir dica e sem chutar, até o caso novo.',
    proxima: 'Próxima missão', paraEstante: 'Voltar ao mapa', retomando: 'Você parou aqui da última vez.',
    ordemCima: 'Subir', ordemBaixo: 'Descer', posicao: 'posição {a} de {b}',
    textoMaior: 'Texto maior', contraste: 'Mais contraste', animacoes: 'Animações', sons: 'Sons', metricas: 'Métricas anônimas', metricasTx: 'Ajudam a descobrir onde as pessoas travam. Nada que você digita sai do aparelho.',
    apagar: 'Apagar meu progresso neste aparelho', apagarQ: 'Apagar todo o progresso?', apagarTx: 'As missões, o projeto, os rascunhos e os selos somem. Não dá para desfazer.', apagado: 'Progresso apagado.', sim: 'Ligado', nao: 'Desligado', auto: 'Seguir o sistema',
    rodape: 'Parrot.copy faz parte da Code Fauna. Gratuito e de código aberto. Os personagens, os serviços e as telas são fictícios; os problemas são de verdade.', privacidade: 'Privacidade', termosUso: 'Termos de uso', ementa: 'Ementa', codigo: 'Código no GitHub',
    erroCarregar: 'O jogo não terminou de baixar. Pode ter sido a internet.', semArmazenamento: 'Não deu para guardar o progresso neste navegador. Dá para jogar, mas o que você fizer agora some ao fechar.',
    oficina: 'Oficina livre', oficinaTx: 'Régua, tiras e o seu guia', fontes: 'Fontes e limites', ave: 'O papagaio de verdade', quemParrot: 'Parrot', quemTatu: 'Seu Protocolo', quemLia: 'Lia', quemGarca: 'Dona Vírgula',
    nivelNome1: 'Quem lê em voz alta', nivelNome2: 'Lápis apontado', nivelNome3: 'Quem corta', nivelNome4: 'Quem dá nome', nivelNome5: 'Quem explica o erro', nivelNome6: 'Voz da casa', nivelNome7: 'Quem testa com gente', nivelNome8: 'Olho de edição', nivelNome9: 'Chefe da redação', nivelNome10: 'Lenda da primeira página',
  },
  en: {
    tentarDeNovo: 'Try again',
    titulo: 'UX writing, as a game · Parrot.copy',
    voltarCf: 'Back to Code Fauna', ajustes: 'Settings', fechar: 'Close', idioma: 'Language', inicio: 'Home',
    lead: 'In Balloon City, every button says OK and nobody knows what happens next. Help Parrot write screens that people understand: buttons, errors, forms, notices and consent requests.', entrada: 'You don\'t need to code or design. To learn how to design the screens, there is',
    comecar: 'Start the journey', continuar: 'Continue', continuarMissao: 'Continue: {m}', proximaMissao: 'Next mission:', primeiraVez: 'The first mission takes about five minutes.',
    xp: 'XP', nivel: 'Level', sequencia: 'Day streak', meta: 'Weekly goal', metaDias: '{a} of {b} days', semMeta: 'Set a goal',
    slogan: 'Say it. Cut it. Test it.', estante: 'Balloon City in three acts', estanteTx: 'Each panel is a world with three missions. It starts in pencil, gets its ink when it opens and its colours when you finish.',
    ato: 'Act {n}', mundo: 'World {n}', missoesDe: '{a} of {b} missions', travado: 'Finish world {n} to open', aberto: 'Open', completo: 'Complete',
    gavetas: 'In the newsroom', revisao: 'Review', revisaoTx: '{n} questions for today', revisaoNada: 'Nothing for today', diario: 'Guide', diarioTx: '{n} rules in your guide',
    conquistas: 'Badges', conquistasTx: '{a} of {b} badges', certificado: 'Certificate', certificadoTx: '{a}/{b} missions + final project', jaSei: 'I know a bit', jaSeiTx: 'Quick test per act',
    projeto: 'Final project', projetoTx: 'Special edition',
    sumario: 'Contents', vaiSaber: 'By the end of this world you can', desafioAto: 'Challenge', nova: 'New', emAndamento: 'In progress', concluida: 'Completed', pulada: 'Unlocked by the test',
    jogar: 'Play', jogarDeNovo: 'Play again', retomar: 'Resume', voltarEstante: 'Back to the map',
    passo: 'Step {a} of {b}', verificar: 'Check', seguir: 'Continue', pedirDica: 'Hint', dicaN: 'Hint {a} of {b}', exemplo: 'See the reasoning', comecarMissao: 'Start the mission',
    certo: 'That\'s it!', quase: 'Almost', ainda: 'Not yet', escolhaUma: 'Pick an option before checking.', escolhaAlgo: 'Mark at least one option.', classifiqueTodos: 'Pick a group for each item.', preenchaTudo: 'Fill in every cell.', digiteNumero: 'Type a number, such as 12 or 12.5.', 
    certeza: 'Before checking: how sure are you?', certeza1: 'Guess', certeza2: 'I think so', certeza3: 'I\'m sure',
    calibrou: 'You were sure and you were right: well-calibrated confidence.', surpresa: 'You were sure and it wasn\'t that. Great: this is the surprise that teaches most.',
    casoNovo: 'New situation', casoNovoTx: 'Now without the explanation: use what the mission showed.', regraDiario: 'For your guide', ideia: 'The idea', termos: 'New words',
    fimTitulo: 'Mission complete', fimXp: '+{n} XP', fimNivel: 'Mission mark: {n}', nivel1: 'Done with the example', nivel2: 'Done without the example', nivel3: 'No hints, no guessing',
    nivelExp1: 'You made it to the end, and with the example that counts too. Whenever you like, redo it without it and the mark goes up.', nivelExp2: 'You solved the steps without opening the worked example. For the top mark, play again without asking for a hint and with one wrong pick at most. When writing, try as often as you like.', nivelExp3: 'Top mark: you solved everything without hints or guessing, even the new case.',
    proxima: 'Next mission', paraEstante: 'Back to the map', retomando: 'You stopped here last time.',
    ordemCima: 'Move up', ordemBaixo: 'Move down', posicao: 'position {a} of {b}',
    textoMaior: 'Larger text', contraste: 'More contrast', animacoes: 'Animations', sons: 'Sounds', metricas: 'Anonymous metrics', metricasTx: 'They help find where people get stuck. Nothing you type leaves your device.',
    apagar: 'Delete my progress on this device', apagarQ: 'Delete all your progress?', apagarTx: 'Missions, project, drafts and badges will be gone. This can\'t be undone.', apagado: 'Progress deleted.', sim: 'On', nao: 'Off', auto: 'Follow the system',
    rodape: 'Parrot.copy is part of Code Fauna. Free and open source. The characters, services and screens are fictional; the problems are real.', privacidade: 'Privacy', termosUso: 'Terms of use', ementa: 'Syllabus', codigo: 'Code on GitHub',
    erroCarregar: 'The game didn\'t finish downloading. It may have been the connection.', semArmazenamento: 'We couldn\'t save your progress in this browser. You can play, but anything you do now is lost when you close it.',
    oficina: 'Open workshop', oficinaTx: 'Ruler, strips and your guide', fontes: 'Sources and limits', ave: 'The real parrot', quemParrot: 'Parrot', quemTatu: 'Seu Protocolo', quemLia: 'Lia', quemGarca: 'Dona Vírgula',
    nivelNome1: 'Reads out loud', nivelNome2: 'Sharp pencil', nivelNome3: 'Cutter', nivelNome4: 'Namer', nivelNome5: 'Error explainer', nivelNome6: 'House voice', nivelNome7: 'Tests with people', nivelNome8: 'Editor\'s eye', nivelNome9: 'Head of the newsroom', nivelNome10: 'Front page legend',
  },
};

export function t(chave, vars) {
  let s = T[lang][chave] ?? T.pt[chave] ?? chave;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

// nomes dos mundos (os mesmos da ementa, em conteudo/site.json)
export const NOME_MUNDO = [['Balão', 'Balloon'], ['Borracha', 'Eraser'], ['Rótulos', 'Labels'], ['Formulário', 'Form'], ['Ops', 'Oops'], ['Momentos', 'Moments'], ['Voz', 'Voice'], ['Honesto', 'Honest'], ['Segunda edição', 'Second Edition'], ['Primeira página', 'Front Page']];
export const nomeMundo = n => L(...NOME_MUNDO[n - 1]);
