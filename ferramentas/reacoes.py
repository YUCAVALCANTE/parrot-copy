"""O que os personagens respondem quando o texto da pessoa já não traz a palavra do original, e o porquê de cada item de
classificar e de ordenar. Entra por cima dos atos e do projeto, na geração do conteúdo."""
from conteudo import L
# exercício: {regra: (palavras que a fala original cita, pt, en, outra fala pt, outra fala en)}. "$x" = o trecho x, letra por letra.
FALA = {
 "m01a.1": {"acao": (["porteir*"], ["doorman"], "Li o botão. Só não sei o que acontece se eu apertar.", "I've read the button. I just don't know what happens if I press it.")},
 "m01a.3": {"v1": (["=sim"], ["=yes"], "Apertei esse aí. Eu disse que vou ou não disse?", "I pressed that one. Did I say I'm going or not?"),
   "v2": (["=nao"], ["=no"], "E se eu não puder ir? Qual eu toco?", "What if I can't make it? Which one do I tap?")},
 "m01b.2": {"canc": (["cancel*"], ["cancel*"], "Esse aí me deixa no curso ou me tira dele?", "Does that one keep me on the course or take me off it?")},
 "m01c.2": {"festa": (["40", "anos", "comemor*", "parabens", "aniversario"], ["40", "years", "celebrat*", "anniversary"], "Quanta cerimônia. E o meu ônibus?", "So much ceremony. And my bus?")},
 "m02a.2": {"que": (["taxa"], ["fee"], "Pagar o quê? Já paguei três coisas este mês.", "Pay what? I've paid three things this month."),
   "prazo": (["prazo"], ["deadline"], "Pagar até quando?", "Pay by when?"),
   "tam": (["mais de"], ["over"], "A mensagem chegou cortada. O que vinha no fim?", "The message arrived cut off. What was at the end?")},
 "m02b.2": {"hora": (["quinta"], ["thursday"], "A que horas? Eu saio às 7h.", "At what time? I leave at 7."),
   "nome": (["hidr*"], ["replac*", "measur*"], "Vão mexer em quê, mesmo?", "They're coming to do what, exactly?")},
 "m02c.4": {"expl": (["comorb*"], ["comorb*"], "Será que isso sou eu? Vou perguntar no balcão.", "Is that me? I'll ask at the counter."),
   "ex": (["doenca*"], ["illness*", "condition*"], "E a minha asma? Conta?", "What about my asthma? Does it count?")},
 "m03a.2": {"b": (["servico*"], ["service*"], "No escuro, com 8% de bateria… e onde eu toco?", "In the dark, 8% battery left… and where do I tap?"),
   "c": (["relaciona*"], ["relationship"], "Quero pôr a conta no meu nome. Onde é isso?", "I want the bill in my name. Where's that?")},
 "m03b.3": {"ped": (["ocorrencia"], ["incident"], "É do meu pedido ou de outra coisa?", "Is this about my request or something else?")},
 "m03c.2": {"maq": (["parametro*"], ["parameter*"], "Isso é uma busca ou o manual de uma máquina?", "Is this a search page or the manual for a machine?")},
 "m04a.2": {"vazio": (["corretamente", "correto"], ["correctly", "correct"], "Isso eu já imaginava. E o que eu ponho?", "I guessed that much. So what do I put?"),
   "exreal": (["dd*", "dia"], ["dd*", "day"], "É para copiar isso ou é só para olhar?", "Do I copy that or just look at it?")},
 "m04b.2": {"opc": (["$*"], ["$*"], "Sou obrigada a dar? Então tchau.", "Do I have to give it? Bye, then."),
   "motivo": (["importante"], ["important"], "E vocês querem o meu número para quê?", "And what do you want my number for?")},
 "m04c.2": {"tempo": (["rapid*"], ["quick", "fast"], "Quanto tempo leva? Meu ponto é daqui a pouco.", "How long does it take? My stop's coming up."),
   "foto": (["pdf"], ["pdf"], "Tenho a conta aqui na bolsa. Mando como?", "I have the bill in my bag. How do I send it?")},
 "m05a.2": {"cod": (["invalid*"], ["invalid*"], "Esse código é para mim ou para quem programa?", "Is that code for me or for the developers?"),
   "causa": (["cpf"], ["number", "id"], "Errado o quê? Digitei sete coisas.", "What's wrong? I typed seven things.")},
 "m05b.2": {"nossa": (["dado", "dados", "verifique"], ["details", "check"], "Foi alguma coisa que eu fiz?", "Was it something I did?"),
   "prazo": (["guard*", "reserv*", "sua vaga"], ["held", "hold*", "sav*", "kept", "keep*", "your place"], "Até quando eu tenho? Dá tempo de achar o cartão?", "How long do I have? Is there time to find my card?"),
   "piada": (["ops", "oops"], ["oops", "whoops"], "Estão brincando? É o dinheiro do meu aluguel!", "Are they joking? That's my rent money!")},
 "m05c.3": {"oito": (["forte"], ["strong"], "Quantas letras tem de ter, afinal?", "So how many characters does it need?")},
 "m06a.2": {"rec": (["item", "itens"], ["item*"], "Guardar o quê aqui? Foto? Música?", "Save what here? Photos? Songs?"),
   "como": (["vazi*"], ["empty"], "Tá. E como eu encho isto?", "Right. So how do I fill this up?")},
 "m06b.2": {"apaga": (["continu*"], ["continue"], "Pergunta curta. Deve ser coisa pouca.", "Short question. Can't be anything big."),
   "seg": (["cancel*"], ["cancel"], "Eu só queria espaço. Qual desses faz isso?", "I only wanted space. Which of these does that?"),
   "cont": (["continu*"], ["continu*"], "Toquei nesse aí. Cadê o casamento da minha filha?", "I tapped that one. Where's my daughter's wedding?")},
 "m06b.3": {"marc": (["sucesso"], ["success*"], "Deu certo… o quê, mesmo?", "It worked… what did?"),
   "quando": (["marcad*", "agendad*"], ["booked", "scheduled"], "Que bom. E é quando?", "Good. And when is it?"),
   "hora": (["terca"], ["tuesday"], "E a que horas eu chego?", "And what time should I be there?")},
 "m06c.2": {"am": (["~sexta"], ["~friday"], "E amanhã? Tem aula ou não tem?", "And tomorrow? Is there a class or not?"),
   "tam": (["seria"], ["was going"], "A tela cortou o fim. Era importante?", "The screen cut off the end. Was it important?")},
 "m07b.2": {"fim": (["readequ*"], ["readjust*"], "Ele some, ou só muda de horário?", "Is it going for good, or just changing times?")},
 "m07c.2": {"aqui": (["clique aqui"], ["click here"], "“Link, saiba mais.” Mais sobre o quê? Meu tio desistiu.", "“Link, learn more.” More about what? My uncle gave up.")},
 "m08a.2": {"total": (["29,90"], ["29.90"], "E quanto sai no total? Isso ninguém me contou.", "And how much is it in total? Nobody told me that."),
   "ano": (["#358,80", "#358"], ["#358.80", "#358"], "Pago uma vez e pronto? Ou cobram de novo?", "I pay once and that's it? Or do they charge again?"),
   "bt": (["comec*"], ["start*"], "Toquei. E o que foi que eu aceitei?", "I tapped it. So what did I agree to?")},
 "m08b.2": {"exp": (["experiencia"], ["experience"], "Certo. Mas servem para quê, afinal?", "Right. But what are they actually for?"),
   "nao": (["gerenci*"], ["manag*"], "E onde se diz não? Eu só queria ler a notícia.", "And where do I say no? I only wanted to read the news.")},
 "m08c.2": {"drama": (["abandon*", "deix*"], ["leav*", "abandon*"], "Quanto drama. Eu tenho uma conta de luz para pagar.", "Such drama. I have an electricity bill to pay."),
   "qual": (["continu*"], ["continu*", "keep*"], "Com esse botão eu saio ou eu fico?", "Does that button take me out or keep me in?")},
 "m09a.2": {"vago": (["adequad*"], ["appropriate", "suitable"], "Isso é uma regra ou um conselho de avó?", "Is that a rule or a grandmother's advice?"),
   "cons": (["consisten*"], ["consisten*"], "Sei. E se eu trocar os dois, quem se machuca?", "I see. And if I swap the two, who gets hurt?")},
 "m09b.1": {"u1": (["$1 mensagens"], ["$1 messages"], "Chegou uma só. E aqui diz o quê?", "I've got just one. And what does this say?")},
 "m09c.3": {"salvo": (["salvo"], ["automatic*"], "Li duas vezes e não achei a exceção.", "I've read it twice and can't find the exception."),
   "dev": (["reserv*"], ["reserv*"], "E quando é que eu tenho de devolver?", "And when do I have to return it?")},
 "m10a.2": {"cas": (["populacional"], ["population"], "Isso é para a Pipoca? Não tenho certeza.", "Is this for Popcorn? I'm not sure.")},
 "m10b.1": {"inv": (["invalid*"], ["invalid*"], "Errei o quê? Só escrevi o peso dela.", "What did I get wrong? I only typed her weight.")},
 "m10b.2": {"proc": (["process*"], ["process*"], "Mais uma tela de espera. Ai, a minha paciência.", "Another waiting screen. Oh, my patience."),
   "nome": (["solicitac*"], ["request*"], "Isso é a minha inscrição ou é outra coisa?", "Is this my sign-up or something else?")},
 "m10c.1": {"def": (["deferid*"], ["grant*"], "Aceitaram ou não aceitaram?", "Did they accept it or not?"),
   "prev": (["observ*"], ["observ*"], "Antes quanto? Uma hora? Um dia?", "Before by how much? An hour? A day?")},
 "m10c.2": {"enr": (["forca maior"], ["force majeure"], "Certo… e a cirurgia vai acontecer ou não?", "Right… so is the surgery happening or not?"),
   "nov": (["adiad*"], ["postponed"], "Mudou para que dia?", "What day is it now?"),
   "com": (["#22", "#10 noite"], ["#10", "10pm"], "E a comida dela? Tiro quando?", "What about her food? When do I take it away?")},
 "projeto.1": {"fer": (["equip*"], ["equip*"], "Aqui emprestam o quê, mesmo?", "What is it they lend here, again?")},
 "projeto.7": {"enr": (["operacion*"], ["operational"], "Bonito. Mas tem furadeira ou não tem?", "Lovely. But is there a drill or not?")},
}
# um porquê por item, na ordem em que os itens aparecem no exercício
PORQUE = {
 "m01a.2": [("o verbo e o valor estão ali: não sobra dúvida", "the verb and the amount are right there: no doubt left"), ("prosseguir para onde? O botão não conta", "proceed where? The button doesn't say"), ("a ação e a coisa, em duas palavras", "the action and the thing, in two words"), ("mais sobre o quê? É preciso voltar ao texto", "more about what? You have to go back to the text"), ("dá para prever o arquivo que vai chegar", "you can predict the file you'll get"), ("“sim” só faz sentido para quem leu a pergunta", "“yes” only makes sense to someone who read the question")],
 "m01c.1": [("quem está no ponto precisa saber primeiro que ele mudou", "people at the stop first need to know it has moved"), ("depois da notícia vem a pergunta: “e para onde eu vou?”", "after the news comes the question: “so where do I go?”"), ("até quando e por quê só interessa a quem já sabe para onde ir", "how long and why only matter once you know where to go"), ("o contato serve a quem leu tudo e ainda tem dúvida", "the contact is for people who read it all and still have a question")],
 "m02b.1": [("retirada por quem? A frase não diz", "removed by whom? The sentence doesn't say"), ("“você leva”: o sujeito está ali", "“you take”: the subject is right there"), ("recusado por quem? E com quem se reclama?", "refused by whom? And who do you complain to?"), ("a escola guarda: dá para saber a quem pedir", "the school keeps them: you know who to ask"), ("quem solicita, e quem apresenta? Nada disso aparece", "who's requesting, and who presents it? Neither is there"), ("“nossa equipe liga”: a pessoa só precisa esperar", "“our team will call”: people only need to wait")],
 "m02c.3": [("quem não pode pedir precisa descobrir antes de ler o resto", "people who can't apply need to find out before reading the rest"), ("a pessoa junta os papéis antes de abrir o formulário", "people gather the papers before opening the form"), ("com os papéis na mão, chega a hora de pedir", "with the papers ready, it's time to apply"), ("só espera resposta quem já pediu", "only people who've applied are waiting for an answer"), ("a recusa só existe depois da resposta", "a refusal only exists after the answer")],
 "m03b.1": [("é o que a Lia pediu, com nome de formulário", "it's what Lia asked for, under a form's name"), ("é o que se anota para consultar depois", "it's what you write down to look things up later"), ("chamado de quem? É o mesmo pedido da Lia", "whose case? It's Lia's same request"), ("é gente que vai até o poste", "it's people who go to the lamp post"), ("“nº” entrega: serve para acompanhar", "“no.” gives it away: it's for tracking"), ("de novo o pedido, agora com nome de polícia", "the request again, now sounding like the police"), ("são pessoas: quem presta o serviço", "they're people: whoever does the job")],
 "m04a.1": [("diz o que é o campo, e fica sempre à vista", "it says what the field is, and always stays visible"), ("mostra a forma, com um número que não é de ninguém", "it shows the shape, with a number that's nobody's"), ("evita o engano antes que ele aconteça", "it prevents the mistake before it happens"), ("explica como digitar: evita um erro", "it explains how to type it: it prevents an error"), ("é o nome do campo, e mais nada", "it's the name of the field, nothing else")],
 "m04b.1": [("o professor age com esta resposta dentro da piscina", "the teacher acts on this answer in the pool"), ("nenhuma aula de natação muda por causa dela", "no swimming lesson changes because of it"), ("só faz falta se houver dinheiro a devolver", "it's only needed if there's money to return"), ("é para este número que se liga se algo acontecer", "it's the number to call if something happens"), ("o que a escola faria com esta resposta? Nada", "what would the school do with this answer? Nothing"), ("só quem ganhou a bolsa precisa responder", "only those who got the grant need to answer")],
 "m04c.3": [("é a pergunta mais fácil: a pessoa pega embalo", "it's the easiest question: it gets people going"), ("peça o contato cedo: dá para avisar quem parar no meio", "ask for contact details early: you can reach people who stop halfway"), ("é a parte boa, e vem antes do que dá trabalho", "it's the fun part, and comes before the chore"), ("o documento vem quando a pessoa já se decidiu", "the document comes once people have made up their minds"), ("só dá para conferir o que já foi respondido", "you can only check what's been answered")],
 "m05b.1": [("a pessoa consegue aumentar a senha agora mesmo", "people can lengthen the password right now"), ("ninguém do lado de cá da tela conserta o banco", "nobody on this side of the screen can fix the bank"), ("dá para tirar outra foto, perto da janela", "they can take another photo, near a window"), ("só resta esperar: diga até quando", "there's nothing to do but wait: say until when"), ("trocar de cartão está nas mãos da pessoa", "switching cards is in the person's hands"), ("o erro foi nosso, e a pessoa digitou certo", "the error was ours, and the person typed it right")],
 "m05c.2": [("quem não vê a tela precisa saber que algo falhou, e quanto", "people who can't see the screen need to know something failed, and how much"), ("a data é o primeiro campo com erro da página", "the date is the first field with an error on the page"), ("o telefone vem depois da data, como nos campos", "the phone comes after the date, just like the fields"), ("o link traz até aqui, e a mensagem explica o conserto", "the link leads here, and the message explains the fix"), ("enviar é a última coisa, com tudo corrigido", "sending is the last thing, with everything fixed")],
 "m06a.1": [("é o primeiro dia: convide a guardar a primeira", "it's day one: invite her to save the first one"), ("as receitas existem, o filtro é que apertou", "the recipes exist, the filter was too tight"), ("nada some quando a internet cai: diga isso", "nothing disappears when the connection drops: say so"), ("pasta nova nasce vazia: mostre como encher", "a new folder starts empty: show how to fill it"), ("ontem eram 40: isso é falha, não começo", "there were 40 yesterday: that's a failure, not a start")],
 "m06b.1": [("arquivar se desfaz num toque: perguntar só cansa", "archiving is undone in one tap: asking only tires people"), ("a lixeira já é o “desfazer”", "the bin is already the “undo”"), ("três meses de espera vão embora num toque errado", "three months of waiting are gone with one wrong tap"), ("atinge 40 pessoas e não volta: peça um gesto pensado", "it hits 40 people and can't be undone: ask for a deliberate gesture"), ("dinheiro que sai não volta com um toque: mostre o valor e pergunte", "money that leaves doesn't come back with a tap: show the amount and ask")],
 "m07b.1": [("a decisão abre: ninguém merece suspense", "the decision goes first: nobody deserves suspense"), ("logo depois do “não”, a pessoa pergunta “por quê?”", "right after the “no”, people ask “why?”"), ("a nova análise tem prazo: vem antes da outra saída", "the new review has a deadline: it comes before the other way out"), ("este caminho não tem prazo: pode vir depois", "this option has no deadline: it can come later"), ("o contato fecha, para quem ainda tem dúvida", "the contact closes, for people who still have questions")],
 "m08c.1": [("o botão põe uma vergonha na boca da pessoa", "the button puts shame in people's mouths"), ("o relógio que recomeça nunca acaba: o prazo é falso", "a clock that restarts never runs out: the deadline is fake"), ("dois “nãos” na mesma frase: ninguém sabe o que marcou", "two negatives in one sentence: nobody knows what they ticked"), ("o prazo existe e ajuda a decidir", "the deadline is real and helps people decide"), ("a mesma palavra para sair e para ficar", "the same word for leaving and for staying"), ("usa a tristeza de alguém para segurar a pessoa", "it uses someone's sadness to hold people back")],
 "m09a.1": [("cada um tem a sua ideia de “próximo”", "everyone has their own idea of “friendly”"), ("dá para olhar o botão e dizer sim ou não", "you can look at the button and say yes or no"), ("são duas partes e uma ordem: dá para conferir", "two parts and an order: you can check it"), ("longo quanto? Falta o número", "how long is long? The number is missing"), ("traz o certo, o errado e o motivo", "it gives the right way, the wrong way and the reason"), ("o bom senso de quem?", "whose common sense?")],
 "m10a.3": [("a cirurgia é diferente, e a pergunta se explica sozinha", "the surgery is different, and the question explains itself"), ("ninguém soube dizer o que faria com a resposta", "nobody could say what they'd do with the answer"), ("é para a anestesia, mas ninguém adivinha: conte", "it's for the anaesthetic, but nobody would guess: tell them"), ("serve para avisar de mudança: diga isso ao lado", "it's for telling them about changes: say so beside it"), ("a castração não muda com ela", "it changes nothing about the surgery"), ("filhote não pode: a resposta decide a vaga", "kittens and puppies can't have it: the answer decides the slot")],
}
# quando o “achar” pede a parte boa, e não a do problema
# fala de regra que nasceu sem uma
FALA_NOVA = {"m05c.3": {"contra": L("Pus a maiúscula, o número… e nem precisava?", "I added the capital, the number… and I didn't need to?")}}
INSTRUCAO = {"projeto.6": {"pt": "", "en": ""}, "m05a.1": L("Toque na parte da tela que ajuda.", "Tap the part of the screen that helps.")}
# notícia ruim bem dada não tem festa: a pessoa entende e segue
SOBRIO = {"m07b.2", "m10c.2", "projeto.7"}
# a tirinha que fecha cada ato: o lugar do primeiro dia, com o texto consertado
TIRINHA = [
 [("onibus", "lia-maquina-1", L("No primeiro dia, todo botão dizia OK.", "On day one, every button said OK."), L("OK… paguei ou apaguei?", "OK… did I pay or delete?")),
  ("rua", "lia-sobria-1", L("Os botões mudaram. E agora?", "The buttons have changed. Now what?"), L("“Pagar passagem.” “Apagar recibo.” “Sair.”", "“Pay fare.” “Delete receipt.” “Exit.”")),
  ("onibus", "lia-maquina-2", L("Hoje, na mesma máquina.", "Today, at the same machine."), L("Toquei uma vez. E era isso mesmo!", "I tapped once. And it did just that!"))],
 [("quarto", "lia-brava-2", L("Antes, a tela dizia “Erro 422”.", "Before, the screen said “Error 422”."), L("Procurei o campo 422. Não existe!", "I looked for field 422. There isn't one!")),
  ("banca", "garca-feliz-4", L("A Dona Vírgula circulou o campo.", "Dona Vírgula circled the field."), L("Diga o que houve. Depois, como resolver.", "Say what happened. Then how to fix it.")),
  ("quarto", "lia-feliz-2", L("Hoje, na mesma tela.", "Today, on the same screen."), L("“Falta um número no CPF.” Ah! Pronto.", "“One character is missing.” Ah! Done."))],
 [("balcao", "tatu-feliz-2", L("O Seu Protocolo escrevia assim.", "Seu Protocolo used to write like this."), L("“Protocolo deferido.” Está claríssimo.", "“Case granted.” Perfectly clear.")),
  ("rua", "lia-confusa-3", L("Cinco leitores. Cinco respostas.", "Five readers. Five answers."), L("Foi aceito ou foi adiado?", "Was it accepted or postponed?")),
  ("balcao", "tatu-feliz-3", L("Hoje, no mesmo balcão.", "Today, at the same counter."), L("“A cirurgia da Pipoca mudou para terça, 16.” Fui eu que escrevi!", "“Popcorn's surgery has moved to Tuesday 16th.” I wrote that!"))],
]
usadas = set()
def aplicar(onde, e):
    """Completa um exercício com as falas alternativas e os porquês."""
    for rid, (pt, en, fpt, fen) in FALA.get(onde, {}).items():
        r = next(r for r in e["regras"] if r["id"] == rid)
        assert r.get("fim"), (onde, rid)
        r["se"] = {"pt": pt, "en": en}; r["fim2"] = {"pt": fpt, "en": fen}
    for rid, f in FALA_NOVA.get(onde, {}).items(): next(r for r in e["regras"] if r["id"] == rid)["fim"] = f
    if onde in PORQUE:
        itens = e["itens"]; assert len(itens) == len(PORQUE[onde]), onde
        pq = [{"pt": a, "en": b} for a, b in PORQUE[onde]]
        if e["tipo"] == "ordenar": e["porques"] = pq
        else:
            for it, p in zip(itens, pq): it["porque"] = p
    if onde in INSTRUCAO: e["instrucao"] = INSTRUCAO[onde]
    if onde in SOBRIO: e["sobrio"] = True
    usadas.add(onde)
def conferir():
    falta = ({*FALA, *PORQUE, *INSTRUCAO, *SOBRIO}) - usadas
    assert not falta, ("exercícios que não existem", falta)
