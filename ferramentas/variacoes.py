"""Segunda leva do conferidor de texto livre: outras formas de dizer a mesma coisa, colhidas em testes com 300 respostas escritas
como as pessoas escrevem, e frases que dizem o contrário da notícia. Entra por cima das regras de ato1.py a ato3.py e do projeto."""
# exercício: {regra: (mais formas em português, mais formas em inglês)}
MAIS = {
 "m01a.1": {"acao": (["~peg*", "~aceit* & porteir*", "~fica*"], ["~take", "~accept* & doorman", "~accept*", "~pass"])},
 "m01a.3": {"v1": (["pode* & contar", "pode* & esper*", "vou sim", "eu vou", "estou dentro", "la estarei"], ["can go", "make it", "be there", "count me in", "i can"]),
   "v2": (["nao consigo", "nao da", "nao vai dar", "outro dia", "outra data", "outro horario", "nao poderei", "nao estarei"], ["another", "different day", "different time", "new date", "find & date", "not able", "unable"])},
 "m01b.2": {"perde": (["passa para"], ["spot", "place"]), "sai": (["abr* & mao", "quero sair", "liber* & vaga"], ["leaving", "release"]), "fica": (["guard* & vaga", "nao quero sair", "quero a vaga", "nao largar"], ["save & place", "save & spot", "hold & place", "im staying", "i want & place"])},
 "m01c.2": {"muda": (["para +na", "parando", "parada & transferid*", "transferid*", "caminh*", "nao para mais", "fica +na", "fica +em"], ["walk", "find it", "no longer", "head to", "get it", "pick it up"])},
 "m02a.2": {"isento": (["mais velh*"], ["over #65", "65s"]), "multa": (["acrescimo", "mais caro"], ["extra", "goes up"])},
 "m02b.2": {"quem": (["a gente", "instalador*", "encanador*"], ["were", "plumber*", "someone", "well", "a fitter"]), "hora": (["8", "12"], ["8am", "12pm", "8-12"]), "fazer": (["adulto & porta", "ter & adulto", "adulto & abrir", "tenha & adulto", "deix* & adulto"], ["adult* & home", "someone & in", "let us in", "someone at home"])},
 "m03a.2": {"a": (["fatura*", "conta de novo", "minha conta", "emitir & conta", "pegar & conta", "2 via"], ["bill copies", "copies & bill*", "past bill*", "my bill", "bill again"]), "c": (["outro nome", "novo titular", "novo dono", "outro titular", "passar & conta", "titularidade"], ["someone else", "new name", "another name", "new owner", "new holder", "bill & name"])},
 "m03b.3": {"equipe": (["tecnico*", "pessoal da"], ["crew", "workers", "engineer*", "technician*"])},
 "m03c.2": {"busca": (["essas palavras", "essa palavra", "esse nome", "esse termo", "essa busca"], ["hole", "those words", "that word", "that name", "that search"])},
 "m04a.2": {"quem": (["menino", "menina"], ["nephew*", "niece*", "boy", "girl"])},
 "m04b.2": {"opc": (["nao precisa", "pode pular", "pode deixar em branco", "so se quiser"], ["can skip", "skip this", "if you wish", "dont need", "no need", "leave & blank"]), "so": (["sem +spam", "mais nada", "so isso"], ["dont send", "only if", "not for ads", "dont & ads"])},
 "m04c.2": {"foto": (["print", "imagem"], ["snapshot", "pic", "snap", "scan"]), "btn": (["preench* & inscr*", "abrir & inscr*", "inscr* & agora", "garantir & vaga"], ["form", "start & form", "enrol*", "enroll*", "application"])},
 "m05a.2": {"causa": (["faltando", "falta 1", "falta um"], ["one character", "one digit", "1 digit"]), "acao": (["coloqu*", "tente de novo", "tent* & outra vez", "falta* & digit*", "conferida", "coloc*"], ["another go", "try again", "put in", "retype", "look at it again"])},
 "m05b.2": {"cob": (["dinheiro & na sua conta", "nao & pago", "dinheiro continua", "nao & feito", "antes do pagamento", "antes da cobranca"], ["havent paid", "not paid", "didnt go through", "did not go through", "before charging", "still have your money"]), "nossa": (["tivemos", "a culpa foi da gente", "nosso site"], ["ours", "on our end", "our site", "our fault"])},
 "m05c.3": {"min": (["para cima", "nao & menos", "minimo"], ["no fewer", "no less", "not & less", "not & fewer", "or longer", "and up"])},
 "m06a.2": {"btn": (["conhec*", "quero ver", "olhar"], ["show me", "discover*", "all recipes"])},
 "m06b.2": {"volta": (["nao & recuperar", "de vez", "perde & fotos"], ["no undo", "gone for good", "no getting them back"])},
 "m06b.3": {"marc": (["tudo certo & terca", "esperamos", "ate terca", "te vemos", "confirmad*"], ["all set for", "expecting you", "confirmed", "we will see"])},
 "m06c.2": {"am": (["ficou para", "virou", "fica para", "nao & mais amanha", "sera na", "sexta & em vez"], ["now", "friday this week", "instead", "friday & not", "not & thursday"])},
 "m07b.2": {"fim": (["deix* de", "so +roda", "so +vai", "so +circula", "roda ate", "vai ate", "acab*", "para em", "vai acabar"], ["going away", "last", "is ending", "runs until", "only until"]), "data": (["31 julho", "31/7", "fim de julho"], ["31 july", "july 31", "end of july", "31/7"])},
 "m07c.2": {"f": (["sua barraca", "ser feirante", "particip* & feira", "trabalh* & feira"], ["own stall", "have a stall", "your stall", "become a", "run a stall", "trade"])},
 "m07c.4": {"queda": (["despenc*", "encolh*", "so +#300", "apenas +#300", "perdeu"], ["just +#300", "only +#300", "went from", "shrank", "shrink*", "plummet*", "sank"])},
 "m08a.2": {"parar": (["de graca", "nao & paga*", "nao & gasta", "custa nada"], ["owe nothing", "its free", "it is free", "dont owe", "stays free", "wont cost"]), "btq": (["gratis", "comecar & dias"], ["try", "start & days", "start my free"])},
 "m08b.2": {"livre": (["nada muda", "nao muda", "nao & piora", "sem diferenca"], ["nothing changes", "doesnt change", "no difference", "wont change", "fine without"])},
 "m08c.2": {"cob": (["cobranca* & para", "sem mais cobranca*", "nao & cobranca*", "ultima cobranca"], ["no more payments", "no more charges", "payments stop", "billing stops", "nothing more to pay", "last payment"]), "sai": (["cancel*", "quero sair", "~sair"], ["cancel*", "leave", "quit"]), "fic": (["nao cancelar", "nao sair", "quero ficar"], ["dont cancel", "not now", "carry on"])},
 "m09b.1": {"z2": (["em dia", "tudo lido"], ["all caught up", "up to date", "all read"]), "u1": ([], [])},
 "m09c.3": {"res": (["espera", "outro leitor", "mais alguem"], ["another person", "another reader", "waiting list"])},
 "m10a.2": {"cas": ([], ["fixed", "desex*", "snip"]), "bt": (["fazer & inscricao", "comecar & inscricao", "quero & castr*", "inscricao"], ["sign*", "enrol*", "put & name"])},
 "m10b.1": {"apr": (["chute", "nao precisa ser & exato", "nao precisa ser & peso", "de cabeca", "no olho"], ["guess", "not exact", "no need to be exact", "ballpark", "or so"])},
 "m10b.2": {"ja": (["ja esta", "so esperar", "ja recebemos", "ja foi", "nao precisa & de novo", "nao toque"], ["already", "signed up", "already have", "dont press", "just wait", "no need to press"])},
 "m10c.1": {"com": (["guard* & racao", "ultima comida", "ultima racao", "nao & comida", "nao & alimente", "tir* & pote"], ["not & food", "take & bowl", "no meals", "last food", "nothing after", "empty & bowl", "not & feed"])},
 "m10c.2": {"cas": ([], ["booked", "operation", "op"]), "mud": (["nao mais", "em vez de", "e nao +mais"], ["moves", "moving", "move", "instead"])},
 "projeto.1": {"emp": (["leva", "levam", "retir*", "usa", "use"], ["pick up", "use", "yours for"])},
 "projeto.2": {"mot": (["dizer que", "so para dizer", "contar que", "ligar quando", "falar quando"], ["so we can tell", "say when", "call you", "contact you"])},
 "projeto.3": {"ac": (["fique com", "esper*", "volte & depois", "qual & sair", "abr* & mao", "fica com"], ["unselect*", "wait", "which", "take out", "keep two", "keep 2", "put & back"])},
 "projeto.4": {"inc": (["nao temos & resposta", "pode & ou nao", "ainda & resposta", "nao chegou", "ainda sem"], ["waiting to", "may not", "cant say yet", "cant tell yet", "no word yet", "hasnt replied", "havent heard"]),
   "nao2": (["so esper*", "basta esperar", "espere & mensagem", "nao faca", "nao peca", "duas reservas", "reservar & duas"], ["twice", "just wait", "please wait", "double book*", "do not reserve", "dont reserve", "please dont"])},
 "projeto.8": {"pq": (["outro jeito", "diferente*", "leit*", "le* & errado"], ["different*", "elsewhere", "read & other", "other places", "two ways", "abroad"])},
}
AJUSTE_EX = {"m05c.3": {"contra": (["valem", "vale", "pode*", "tambem", "opciona*", "nao +precisa"], ["fine", "ok", "allowed", "can", "welcome", "optional", "no +need"])}}
# terceira leva: 121 respostas novas do QA
for _o, _rs in {
 "m01a.1": {"acao": (["assin*", "fal* & porteir*"], ["sign", "ask"])},
 "m01b.2": {"perde": (["de novo & fila"], ["queue*", "join & again"])},
 "m01c.2": {"muda": (["ate la", "volta & parar", "enquanto isso"], ["until then", "meanwhile"])},
 "m02b.2": {"fazer": (["#18 anos", "alguem & receb*", "maior de #18", "precisa & receb*"], ["open the door", "let them in"]), "quem": (["trocaremos"], ["getting a new"])},
 "m03a.2": {"a": (["reimprim*", "reemit*"], ["resend & bill"])},
 "m05b.2": {"prazo": (["proxima hora", "durante 1 hora"], ["next hour", "60 minutes"])},
 "m06c.2": {"am": (["sai quinta", "entra sexta", "no lugar de quinta", "troc*"], ["swap*"])},
 "m07a.2": {"como": (["quando passar", "quando vier", "quando puder"], ["next time", "whenever"])},
 "m07b.2": {"fim": (["adeus", "despedida"], ["goodbye"]), "mot": (["menos gente", "pouco uso", "menos passageir*"], ["fewer", "not many", "hardly used"])},
 "m07c.2": {"f": (["pedir & barraca", "quero & barraca", "ter & barraca"], ["start selling", "get & stall", "ask & stall"])},
 "m07c.4": {"visitas": (["recebeu & pessoas", "foram & pessoas"], ["people came", "people & museum", "people went"]), "queda": (["de +#900 para #300", "de +#900 & para +#300", "#900 & foram #300"], ["from +#900"])},
 "m09a.2": {"quem": (["a gente", "voce", "eu"], ["somebody", "no one", "you", "we"])},
 "m10b.2": {"ja": (["chegou", "esta com a gente", "temos sua"], ["we got your", "is in", "we have it", "nothing else to do"])},
 "m08a.2": {"parar": (["centavo*"], ["penny", "pence"])},
 "projeto.1": {"sete": (["#14", "quatorze", "catorze", "duas semanas", "2 semanas"], ["#14", "fourteen", "two weeks", "2 weeks", "fortnight"])},
 "projeto.5": {"dev": (["#19 agosto", "19/8", "19/08", "devol* & dia #19"], ["#19 august", "august #19", "19/8", "#19 aug", "aug #19", "return* & !19th", "back & !19th"])},
 "m10c.2": {"mud": (["ficou para", "fica para", "sera na terca", "foi para"], ["new day", "is on tuesday", "will be on tuesday"])},
}.items():
    for _r, (_p, _e) in _rs.items():
        a, b = MAIS.setdefault(_o, {}).get(_r, ([], [])); MAIS[_o][_r] = ([*a, *_p], [*b, *_e])
# exercício: {regra que evita: (padrões que saem, {padrões que entram}, frases que liberam a regra)}
AJUSTE = {
 "m05a.2": {"contra": ([], [[], []], [["falt*", "#11", "onze", "a menos"], ["missing", "#9", "nine", "short"]])},
 "m08a.2": {"mes": ([], [[], []], [["358,80 ano 29,90"], ["358.80 year 29.90", "358.80 annual* 29.90"]])},
 "m08b.2": {"exp": ([], [[], []], [["nao & piora", "igual", "nada muda"], ["same", "nothing changes"]])},
 "m08c.2": {"drama": (["perder", "perdera", "lose", "losing"], [["~perder", "~perdera"], ["~lose", "~losing"]], [[], []])},
 "m10a.2": {"menos": ([], [[], []], [["esper*", "crescer", "ainda nao"], ["wait", "too young", "not yet", "cant"]])},
 "m10b.2": {"nome": (["pedido*", "application"], [[], []], [[], []])},
 "projeto.4": {"fals": (["garantida", "sucesso"], [["~garantida", "~sucesso", "^furadeira confirmada", "^ferramenta confirmada"], ["^drill confirmed"]], [[], []]), "fals2": (["garantida", "sucesso"], [["~garantida", "~sucesso"], []], [[], []])},
}
# frases que dizem o contrário da notícia: exercício: [(id, tipo de erro, português, inglês, mensagem pt, mensagem en)]
CONTRA = {
 "m05c.3": [("contra", "inventa", ["maiuscula*", "simbolo*", "caracter* +especia*", "letra* +e +numero*", "com +numero*", "ao +menos +um +numero", "pelo +menos +um +numero", "um +numero", "um +deles +numero", "#1 +numero"], ["capital*", "uppercase", "special +character*", "letters +and +numbers", "one +number", "a +number", "a +symbol", "one +symbol"], "Essa exigência não existe. A regra são só 8 caracteres ou mais, e você acabou de inventar um erro novo.", "That requirement doesn't exist. The only rule is 8 characters or more, and you've just invented a new error.")],
 "m01c.2": [("contra", "inventa", ["nao +para +mais +na +rua", "nao +para +na +rua", "nao +passa +na +rua", "nao +passa +mais +na +rua"], ["not +stop +on +flores", "longer +stops +on +flores", "not +stop +at +flores", "longer +stops +at +flores"], "O 12 para, sim, na rua das Flores. O aviso está dizendo o contrário.", "The 12 does stop on Flores Street. The notice says the opposite.")],
 "m05a.2": [("contra", "inventa", ["cpf +tem +10"], ["number +has +8", "number +is +8", "#10", "#11"], "Parece que o certo são 10 números. Diga quantos o CPF tem, ou que falta um.", "The situation says 8 typed and 9 needed. Say how many it should have, or that one is missing.")],
 "projeto.3": [("contra", "inventa", ["pelo +menos +#2", "pelo +menos +duas", "no +minimo +#2", "no +minimo +duas"], ["at +least +#2", "at +least +two"], "Duas é o máximo, não o mínimo.", "Two is the maximum, not the minimum.")],
 "m01b.2": [("contra", "inventa", ["vaga +fica +guardada", "vaga +continua", "nao +perde"], ["place +is +saved", "keep +your +place", "wont +lose"], "Quem sai do curso perde a vaga. O aviso está dizendo o contrário.", "People who leave the course lose their place. The notice says the opposite.")],
 "m02a.2": [("contra", "inventa", ["idosos +pagam", "idoso +paga", "so +quem +tem", "pagam +o +dobro", "paga +o +dobro"], ["seniors +pay", "only +over", "only +people +over", "pay +double", "pay +more"], "Quem tem mais de 65 anos não paga. Do jeito que está, parece que só essa pessoa paga.", "People over 65 don't pay. As written, it sounds as if only they do.")],
 "m02b.2": [("contra", "inventa", ["equipe +nao", "nao +vamos", "nao +vem", "ninguem +precisa", "nao +precisa +ter"], ["team +wont", "not +coming", "nobody +needs", "no +one +needs", "no +need +to +be"], "A equipe vai, sim, na quinta. O aviso está dizendo o contrário.", "The team is coming on Thursday. The notice says the opposite.")],
 "m03b.3": [("contra", "inventa", ["negad*", "recusad*", "equipe +nao", "nao +aprovad*"], ["denied", "rejected", "turned +down", "team +wont", "not +approved"], "O pedido foi aceito e a equipe vai. O aviso está dizendo o contrário.", "The request was accepted and the team is going. The notice says the opposite.")],
 "m05b.2": [("contra", "inventa", ["~cobramos", "~foi +cobrado", "~foi +cobrada", "~nao +devolvemos", "cancelou", "nao +conseguimos +guardar", "nao +deu +para +guardar", "perdeu +a +vaga", "perdeu +sua +vaga"], ["~we +charged", "~been +charged", "~was +charged", "~were +charged", "couldnt +hold", "couldnt +keep", "lost +your +place"], "Nada foi cobrado, e a vaga está guardada. O aviso está dizendo outra coisa.", "Nothing was charged, and the place is held. The notice says something else.")],
 "m06b.3": [("contra", "inventa", ["~cancelad*", "sem +documento", "nao +precisa +levar", "nao +precisa +de +documento", "nao +precisa +trazer"], ["~cancelled", "~canceled", "without +id", "no +need +to +bring", "dont +need +id", "dont +need +to +bring"], "A consulta está marcada, e o documento é obrigatório. O aviso está dizendo outra coisa.", "The appointment is booked and ID is required. The notice says something else.")],
 "m06c.2": [("contra", "inventa", ["~para +quinta", "~para +amanha", "~virou +quinta"], ["~to +thursday", "~to +tomorrow"], "A aula sai de quinta e vai para sexta. O aviso trocou os dias.", "The class moves from Thursday to Friday. The notice swapped the days.")],
 "m07b.2": [("contra", "inventa", ["nao +vai +mais +acabar", "nao +acaba", "nao +vai +acabar"], ["not +ending", "wont +end", "wont +stop"], "A linha 31 vai acabar. O aviso está dizendo o contrário.", "Bus 31 is ending. The notice says the opposite.")],
 "m07c.4": [("contra", "inventa", ["#300 +para +#900", "#300 +a +#900", "de +#300", "#300 +em +janeiro", "#900 +em +julho"], ["#300 +to +#900", "from +#300", "#300 +in +january", "#900 +in +july"], "Os números estão trocados: eram 900 e ficaram 300.", "The numbers are swapped: it was 900 and became 300.")],
 "m09a.2": [("contra", "inventa", ["remov* +some +para", "remov* +some +de", "apag* +so +sai", "apag* +so +tira", "remov* quando +some", "remov* quando +nao +volta", "remov* quando +nao +tem +volta", "apag* quando +so"], ["remov* +is +gone", "delet* +only +takes", "delet* +just +takes", "remov* when +it +is +gone", "remov* when +its +gone", "delet* when +it +just", "delet* when +it +only"], "Os dois verbos estão trocados: “Apagar” é o que não tem volta.", "The two verbs are swapped: “Delete” is the one that can't be undone.")],
 "projeto.5": [("contra", "inventa", ["devol* +em +5/8", "devol* +ate +5/8", "retir* +em +12/8", "retir* +dia +12"], ["return +by +5", "collect* +on +12", "pick +up +on +12"], "As datas estão trocadas: retira em 5 de agosto e devolve até 12.", "The dates are swapped: pick up on 5 August, return by 12.")],
 "projeto.7": [("contra", "inventa", ["nao +tem +outra", "nao +ha +outra", "sem +outra"], ["no +other", "isnt +another", "not +another"], "Há outra furadeira na Vila Nova. O aviso está dizendo o contrário.", "There is another drill at Vila Nova. The notice says the opposite.")],
 "projeto.11": [("contra", "inventa", ["depois +de +19/8", "depois +de +#19", "partir +de +#19", "partir +de +19/8", "partir +do +dia +#19"], ["after +19", "after +august", "from +#19", "from +august +#19"], "O dia 19 é o último dia, não o primeiro.", "The 19th is the last day, not the first.")],
}
def aplicar(onde, regras, fim):
    """Acrescenta as formas novas às regras de um exercício (uma vez só, na geração do conteúdo)."""
    for cid, erro, pt, en, mpt, men in CONTRA.get(onde, []):
        regras.insert(0, {**{k: v for k, v in fim.items()}, "id": cid, "tipo": "evita", "p": {"pt": pt, "en": en}, "erro": erro, "msg": {"pt": mpt, "en": men}})
    R = {r["id"]: r for r in regras}
    for rid, (pt, en) in AJUSTE_EX.get(onde, {}).items(): R[rid]["ex"] = {"pt": pt, "en": en}
    for rid, (pt, en) in MAIS.get(onde, {}).items():
        assert R[rid]["tipo"] == "quer", (onde, rid)
        R[rid]["p"] = {l: [*R[rid]["p"][l], *[x for x in novos if x not in R[rid]["p"][l]]] for l, novos in (("pt", pt), ("en", en))}
    for rid, (sai, entra, livra) in AJUSTE.get(onde, {}).items():
        assert R[rid]["tipo"] == "evita", (onde, rid)
        R[rid]["p"] = {l: [*[x for x in R[rid]["p"][l] if x not in sai], *entra[i]] for i, l in enumerate(("pt", "en"))}
        if any(livra): R[rid]["ex"] = {"pt": livra[0], "en": livra[1]}
