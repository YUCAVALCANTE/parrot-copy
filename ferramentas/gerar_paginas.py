"""Gera as páginas do Parrot.copy a partir do conteúdo: index.html (a casca do jogo), ementa/, aulas/ e 404.html.
As páginas estáticas trazem português e inglês (data-l); js/pagina.js mostra o idioma escolhido. Sem JavaScript, fica o português.
Uso: python3 ferramentas/gerar_paginas.py [--conferir]"""
import html, json, re, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
C = json.loads((RAIZ / "conteudo/jogo.json").read_text(encoding="utf-8"))
S = json.loads((RAIZ / "conteudo/site.json").read_text(encoding="utf-8"))["mundos"]
V = 3  # versão do CSS: suba ao mudar css/
URL = "https://yucavalcante.com/parrot-copy/"
HORAS = 14
CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://*.goatcounter.com; font-src 'self'; "
       "connect-src 'self' https://mssudkzjvzbbdnlwnxso.supabase.co https://*.goatcounter.com; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'")
e = lambda s: html.escape(str(s), quote=False)
def neg(s): return re.sub(r"`(.+?)`", r"<code>\1</code>", re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", e(s))).replace("R$ ", "R$\u00a0")
def rico(s):
    sai, lista = [], []
    for l in s.split("\n") + [""]:
        if l.startswith("- "): lista.append(f"<li>{neg(l[2:])}</li>"); continue
        if lista: sai.append("<ul>" + "".join(lista) + "</ul>"); lista = []
        if l.strip(): sai.append(f"<p>{neg(l)}</p>")
    return "".join(sai)
def duas(tag, pt, en, cls="", f=neg):
    c = f' class="{cls}"' if cls else ""
    return f'<{tag}{c} data-l="pt">{f(pt)}</{tag}><{tag}{c} data-l="en" lang="en" hidden>{f(en)}</{tag}>'
def d(tag, o, cls="", f=neg):
    if isinstance(o, str): return f"<{tag}>{f(o)}</{tag}>"
    return duas(tag, o["pt"], o["en"], cls, f)
vai = lambda pt, en: f'<span data-l="pt">{neg(pt)}</span><span data-l="en" lang="en" hidden>{neg(en)}</span>'
FRASES = {"ave": ("O papagaio de verdade", "The real parrot"), "fontes": ("Fontes e limites", "Sources and limits"), "codigo": ("Código no GitHub", "Code on GitHub")}
QUEM = {"parrot": ("Parrot", "Parrot"), "lia": ("Lia", "Lia"), "tatu": ("Seu Protocolo", "Seu Protocolo"), "garca": ("Dona Vírgula", "Dona Vírgula")}
ATO = [(a["nome"]["pt"], a["nome"]["en"], a["frase"]["pt"], a["frase"]["en"]) for a in C["atos"]]
img = lambda r, nome, w, h, cls="", extra=' loading="lazy"': f'<img{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} src="{r}img/{nome}" alt="" width="{w}" height="{h}"{extra}>'
PROV = {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"}

def cabeca(r, cam, titulo, desc, ld, tipo="website", jogo=False):
    assert len(titulo) <= 60 and len(desc) <= 155, (titulo, len(titulo), len(desc))
    u = URL + cam
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{e(titulo)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="theme-color" content="#fffaf0">
<link rel="canonical" href="{u}">
<link rel="alternate" hreflang="pt-BR" href="{u}">
<link rel="icon" href="{r}img/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="{r}img/apple-touch-icon.png">
<link rel="manifest" href="{r}manifest.webmanifest">
<meta property="og:type" content="{tipo}">
<meta property="og:site_name" content="Code Fauna">
<meta property="og:title" content="{html.escape(titulo)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{u}">
<meta property="og:image" content="{URL}img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="pt_BR">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<link rel="preload" href="{r}fontes/bangers.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="{r}fontes/nunito.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}css/base.css?v={V}">
<link rel="stylesheet" href="{r}css/jogo.css?v={V}">{"" if jogo else f'<link rel="stylesheet" href="{r}css/paginas.css?v={V}">'}
{"".join(f'<link rel="preload" href="img/{i}.webp" as="image">' for i in ("logo", "capa", "bichos/parrot")) if jogo else ""}{f'<link rel="modulepreload" href="{r}js/jogo/app.js">' if jogo else f'<script src="{r}js/pagina.js" type="module"></script>'}
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
'''
def topo(r):
    return f'''<body>
<a class="pular" href="#conteudo">{vai("Pular para o conteúdo", "Skip to content")}</a>
<header class="topo"><div class="topo-in">
  <a class="voltar-cf" href="/code-fauna/" aria-label="Code Fauna"><span aria-hidden="true">‹</span><span class="vt">Code Fauna</span></a>
  <a class="marca" href="{r}">Parrot.copy</a>
  <div class="lang" role="group" aria-label="Idioma / Language"><button type="button" data-lang="pt" aria-pressed="true" aria-label="PT, português">PT</button><button type="button" data-lang="en" aria-pressed="false" aria-label="EN, English">EN</button></div>
</div></header>
<main id="conteudo" tabindex="-1">
'''
def pe(r):
    return f'''</main>
<footer class="rodape">
  <p>{vai("Parrot.copy faz parte da Code Fauna. Gratuito e de código aberto. Os personagens, os serviços e as telas são fictícios; os problemas são de verdade.", "Parrot.copy is part of Code Fauna. Free and open source. The characters, services and screens are fictional; the problems are real.")}</p>
  <p class="links"><a href="/code-fauna/">{vai("Todos os jogos", "All games")}</a><a href="{r}ementa/">{vai("Ementa", "Syllabus")}</a><a href="{r}aulas/">{vai("Aulas para ler", "Lessons to read")}</a><a href="{r}#/ave">{vai(*FRASES["ave"])}</a><a href="{r}#/fontes">{vai(*FRASES["fontes"])}</a><a href="https://github.com/YUCAVALCANTE/parrot-copy">{vai(*FRASES["codigo"])}</a><a href="/code-fauna/privacidade/">{vai("Privacidade", "Privacy")}</a><a href="/code-fauna/termos/">{vai("Termos de uso", "Terms of use")}</a></p>
</footer>
</body>
</html>
'''
def curso(u):
    return {"@context": "https://schema.org", "@type": "Course", "name": "Parrot.copy · Curso de UX writing", "url": u, "image": URL + "img/og.jpg",
      "description": "UX writing e linguagem simples na prática: botões, rótulos, formulários, mensagens de erro, avisos, tom de voz, acessibilidade, consentimento, guia de escrita e teste de compreensão.",
      "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "educationalLevel": "Iniciante", "coursePrerequisites": "Nenhum.",
      "teaches": ["UX writing", "linguagem simples", "microtexto", "mensagens de erro", "rótulos e glossário", "textos de formulário", "voz e tom", "texto alternativo", "padrões enganosos", "consentimento", "guia de escrita", "teste de compreensão"],
      "provider": PROV, "author": {"@type": "Person", "name": "Yury Cavalcante", "url": "https://yucavalcante.com/"},
      "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": f"PT{HORAS}H"},
      "offers": {"@type": "Offer", "price": 0, "priceCurrency": "BRL", "category": "Free"},
      "syllabusSections": [{"@type": "Syllabus", "name": f"Mundo {m['numero']} · {S[m['numero'] - 1]['nome_pt']}", "description": m["tema"]["pt"]} for m in C["mundos"]]}
LARG = [660, 600, 600, 660, 740, 580, 620, 580, 620, 740]  # largura de cada quadro do mapa; todos têm 480 de altura
def quadro(r, n, estado="pronto", extra=' loading="lazy"'):
    """O quadro do mundo. Os de número 3 e 8 têm texto desenhado, então existem nos dois idiomas."""
    if n not in (3, 8): return img(r, f"cena-{n:02d}-{estado}.webp", LARG[n - 1], 480, "cena", extra)
    return f'<span data-l="pt">{img(r, f"cena-{n:02d}-{estado}.webp", LARG[n - 1], 480, "cena", extra)}</span><span data-l="en" hidden>{img(r, f"cena-{n:02d}-en-{estado}.webp", LARG[n - 1], 480, "cena", extra)}</span>'
NM, NQ = len(C["mundos"]), len(C["ordem"])
saida = {}
# ---------- o jogo
lista = "\n".join(f'      <li><a href="aulas/{m["numero"]:02d}/">{e(S[m["numero"] - 1]["nome_pt"])}: {e(m["tema"]["pt"])}</a> ' + "; ".join(e(C["missoes"][i]["titulo"]["pt"]) for i in m["missoes"]) + "</li>" for m in C["mundos"])
saida["index.html"] = cabeca("", "", "Curso de UX writing grátis em quadrinhos · Parrot.copy", "Aprenda UX writing escrevendo botões, erros, formulários e avisos, e veja o que a pessoa entende. Jogo gratuito, em português e inglês.", curso(URL), jogo=True) + f'''<body>
<a class="pular" href="#app">Pular para o conteúdo / Skip to content</a>
<div id="anuncio" class="visualmente-oculto" aria-live="polite"></div>
<header id="topo" class="topo"></header>
<main id="app" tabindex="-1">
  <div class="carregando">
    <h1>Parrot.copy: curso gratuito de UX writing</h1>
    <p>UX writing é escrever os textos que aparecem nas telas: o nome do botão, a ajuda do campo, a mensagem de erro, o aviso. Numa cidade em quadrinhos, você escreve esses textos e vê, no quadro seguinte, o que a pessoa entendeu. São {NM} mundos, {NQ} missões, um projeto final e certificado gratuito, em português e inglês, sem instalar nada.</p>
    <p>Apontando os lápis…</p>
    <ol>
{lista}
    </ol>
    <p><a href="ementa/">Ver a ementa completa</a></p>
  </div>
</main>
<noscript><p class="carregando">O jogo precisa de JavaScript. As <a href="aulas/">aulas para ler</a> funcionam sem ele.</p></noscript>
<script type="module" src="js/jogo/app.js"></script>
</body>
</html>
'''
# ---------- a ementa: a capa do gibi, os três atos em quadros, a pergunta e a turma
def trecho(m):
    n = m["numero"]; w = S[n - 1]
    itens = "".join(f"<li>{d('span', C['missoes'][i]['titulo'])}</li>" for i in m["missoes"])
    return f"""<li class="trecho-em" id="mundo-{n}">
  <div class="te-arte">{quadro("../", n)}</div>
  <article><h3>{vai(f"{n:02d}. " + w["nome_pt"], f"{n:02d}. " + w["nome"])}</h3>
    {duas("p", m["tema"]["pt"], m["tema"]["en"], "te-tema")}
    <ul class="te-missoes">{itens}</ul>
    <p class="te-sabe"><b>{vai("Você sai sabendo:", "You'll be able to:")}</b> {d("span", m["sabe"])}</p>
    <a class="te-aula" href="../aulas/{n:02d}/">{vai(f"Ler a aula: {w['nome_pt']}", f"Read the lesson: {w['nome']}")}</a>
  </article></li>"""
partes = ""
for a in range(1, len(ATO) + 1):
    ms = [m for m in C["mundos"] if m["ato"] == a]; x = ATO[a - 1]
    partes += f'<section class="ato parte" aria-labelledby="parte-{a}"><h2 id="parte-{a}" class="ato-nome"><span>{vai(f"Ato {a}", f"Act {a}")}</span> <b>{vai(x[0], x[1])}</b> <small>{vai(x[2], x[3])}</small></h2><ol start="{ms[0]["numero"]}">{"".join(trecho(m) for m in ms)}</ol></section>'
gente = [("parrot-feliz", 420, 520, "Parrot", "Parrot", "Papagaio-verdadeiro e chefe da redação. Lê tudo em voz alta, e é assim que os textos ruins se entregam.", "A turquoise-fronted parrot and head of the newsroom. He reads everything out loud, which is how bad copy gives itself away."),
 ("lia-confusa", 330, 450, "Lia", "Lia", "A cutia apressada que usa os serviços da cidade. O que ela faz no último quadro depende do que você escreveu.", "The agouti in a hurry who uses the city's services. What she does in the last panel depends on what you wrote."),
 ("tatu-feliz", 376, 450, "Seu Protocolo", "Seu Protocolo", "O tatu do balcão. Escreve “mediante” com orgulho e guarda uma exceção importante em cada aviso comprido.", "The armadillo at the counter. He is proud of writing “pursuant to”, and hides an important exception in every long notice."),
 ("garca-normal", 370, 526, "Dona Vírgula", "Dona Vírgula", "A garça revisora. Não briga por vírgula: briga para cada coisa ter um nome só.", "The heron who proofreads. She doesn't fight over commas: she fights for each thing to have a single name.")]
poleiro = lambda g, i: f'<span class="com-haste">{i}</span>' if g[0].startswith("parrot") else i  # o papagaio pousa num poleiro com base
cast = "".join(f'<li>{poleiro(g, img("../", f"bichos/{g[0]}.webp", g[1], g[2]))}<div><h3>{vai(g[3], g[4])}</h3>{duas("p", g[5], g[6])}</div></li>' for g in gente)
perg = [("Preciso saber desenhar ou programar?", "Do I need to know how to design or code?", "Não. O curso começa do zero e trata só do texto. Para aprender a desenhar as telas, existe o Morpho.ux, também gratuito.", "No. The course starts from scratch and is only about the text. To learn how to design the screens, there is Morpho.ux, also free."),
 ("É um curso de gramática?", "Is it a grammar course?", "Não. Aqui o texto está certo quando a pessoa entende e consegue agir. Um aviso sem nenhum erro de português pode não servir para nada.", "No. Here a text is right when people understand it and can act. A notice without a single grammar mistake can still be useless."),
 ("Como o jogo corrige o que eu escrevo?", "How does the game check what I write?", "Ele procura as ideias que não podem faltar, como prazo, motivo e saída, e aceita vários jeitos de dizer. Ele não entende o texto como uma pessoa. Se recusar algo que já está lá, na segunda tentativa a palavra final é sua.", "It looks for the ideas that can't be missing, such as the deadline, the reason and the way out, and accepts many ways of saying them. It doesn't understand text the way a person does. If it turns down something that is already there, on the second try you have the last word."),
 ("Serve para quem já trabalha com isso?", "Is it useful if I already do this for work?", "Serve, sobretudo do mundo 5 em diante: tom em notícia difícil, texto alternativo, consentimento, preço, guia de escrita, plural e variáveis, tradução e teste com leitores. Na oficina, dá para reescrever um serviço seu e sair com o antes, o depois e um guia.", "Yes, above all from world 5 on: tone in difficult news, alt text, consent, pricing, style guides, plurals and variables, translation and testing with readers. In the workshop you can rewrite a service of your own and leave with the before, the after and a guide."),
 ("O que eu escrevo vai para algum lugar?", "Does what I write go anywhere?", "Não. Os textos ficam no seu aparelho. Com a conta, só o progresso é guardado: as missões feitas, as tentativas e os pontos.", "No. What you write stays on your device. With an account, only your progress is saved: missions done, attempts and points."),
 ("Tem certificado?", "Is there a certificate?", f"Tem, gratuito, de {HORAS} horas, depois das {NQ} missões e do projeto final. Com a sua conta, ele ganha um código de verificação.", f"Yes, a free {HORAS}-hour one, after the {NQ} missions and the final project. With your account it gets a verification code.")]
bruto = lambda s: s
LINHAS = [("a", "Cancelar", "Cancel", "Ela queria manter a entrega e tocou em “Cancelar” para sair do aviso. A entrega foi cancelada. Metade da cidade lê “cancelar o aviso”; a outra metade, “cancelar a entrega”.", "She wanted to keep the delivery and tapped “Cancel” to leave the message. The delivery was cancelled. Half the city reads “cancel the message”; the other half, “cancel the delivery”."),
 ("b", "OK", "OK", "“OK” para quê? Para cancelar ou para deixar como está? Ela tocou porque parecia o botão de fechar, e a entrega sumiu.", "“OK” to what? To cancelling, or to leaving it as it is? She tapped it because it looked like the close button, and the delivery was gone."),
 ("c", "Manter a entrega", "Keep the delivery", "Isso. O botão diz o que vai acontecer, e dá para entender sem ler a pergunta. O par dele seria “Cancelar a entrega”. É a primeira lição do jogo.", "That's it. The button says what will happen, and it makes sense even without reading the question. Its pair would be “Cancel the delivery”. This is the first lesson of the game.")]
linhas = "".join(f'<label><input type="radio" name="linha" value="{v}" class="visualmente-oculto"><span class="tl-b tl-b2">{vai(p, i)}</span></label>' for v, p, i, _, _ in LINHAS)
porques = "".join(f'<p data-porque="{v}" data-l="pt" hidden>{neg(p)}</p><p data-porque="{v}" data-l="en" lang="en" hidden>{neg(i)}</p>' for v, _, _, p, i in LINHAS)
saida["ementa/index.html"] = cabeca("../", "ementa/", "Ementa: curso de UX writing · Parrot.copy", "Os 10 mundos do Parrot.copy: botões, rótulos, formulários, erros, voz e tom, honestidade, guia de escrita e teste de compreensão.", curso(URL + "ementa/")) + topo("../") + f"""<section class="entrada">
  <div class="entrada-tx">
    <p class="capa-selo"><span>{vai("Ementa", "Syllabus")}</span><span>{vai("Edição 53", "Issue 53")}</span><span>{vai("R$ 0,00", "Free")}</span></p>
    <h1>{img("../", "logo.webp", 1307, 340, "", "").replace('alt=""', 'alt="Parrot.copy"')}<span class="visualmente-oculto">: {vai("curso de UX writing em quadrinhos", "a UX writing course in comics")}</span></h1>
    {duas("p", "Um curso para aprender a escrever os textos das telas: o nome do botão, a ajuda do campo, a mensagem de erro, a notícia ruim. Você escreve, e o quadro seguinte mostra o que a pessoa entendeu.", "A course on writing the words on screens: the button's name, the field's hint, the error message, the bad news. You write, and the next panel shows what the person understood.", "lead")}
    <p class="acoes"><a class="btn tinta grande" href="../">{vai("Começar a jogar", "Start playing")}</a><a class="btn" href="#rolo">{vai("Ver os 10 mundos", "See the 10 worlds")}</a></p>
  </div>
  <div class="capa-parrot">{img("../", "bichos/parrot-feliz.webp", 420, 520, "no-cartaz", "")}<p class="placa">{vai("Diga. Corte. Teste.", "Say it. Cut it. Test it.")}</p><span class="placa-pe" aria-hidden="true"></span></div>
</section>
<ul class="fatos"><li><b>{NQ}</b> {vai("missões", "missions")}</li><li><b>{HORAS} h</b> {vai("de curso", "course")}</li><li><b>PT · EN</b> {vai("nos dois idiomas", "in both languages")}</li><li data-l="pt"><b>R$ 0</b> com certificado</li><li data-l="en" lang="en" hidden><b>Free</b> certificate included</li></ul>
<section class="papel prova" aria-labelledby="prova-t">
  <div class="prova-cena"><figure class="quadrinho" data-fundo="rua">{img("../", "fundos/rua.webp", 900, 560, "qd-fundo")}<p class="qd-fala treme">{vai("“Deseja cancelar a entrega?” Não! Quero receber. Onde eu toco?", "“Do you want to cancel the delivery?” No! I want it. Where do I tap?")}</p><div class="qd-gente" aria-hidden="true">{img("../", "bichos/lia-confusa.webp", 330, 450, "qd-b qd-lia")}</div></figure></div>
  <div><h2 id="prova-t">{vai("Experimente: que botão salva a entrega?", "Try it: which button saves the delivery?")}</h2>
  <div data-prova class="pv-duas"><div class="celular"><p class="tl-st" aria-hidden="true">9:41<i></i></p><p class="tl-app">{vai("Entregas", "Deliveries")}</p><div class="tl-corpo"><p class="tl-h">{vai("Deseja cancelar a entrega?", "Do you want to cancel the delivery?")}</p><fieldset class="linhas"><legend class="visualmente-oculto">{vai("Escolha o botão", "Choose the button")}</legend>{linhas}</fieldset></div></div><div class="porques" aria-live="polite">{duas("p", "Toque em um botão para ver o que acontece.", "Tap a button to see what happens.", "toque")}{porques}</div></div></div>
</section>
<div id="rolo" class="rolo">{partes}</div>
<section class="papel projeto-em"><div>
  <p class="kicker">{vai("Projeto final", "Final project")}</p><h2>{d("span", C["projeto"]["titulo"])}</h2>
  {duas("p", "Um serviço inteiro para reescrever, sem dica: a entrada, o formulário, o erro, a espera, a confirmação, a notícia difícil, o guia e o teste com leitores. No meio do trabalho, uma regra do serviço muda, e você precisa achar todos os lugares onde ela aparece.", "A whole service to rewrite, with no hints: the entrance, the form, the error, the wait, the confirmation, the difficult news, the guide and the test with readers. Halfway through, one of the service's rules changes, and you have to find every place where it appears.")}
  {duas("p", "Com **75 pontos** e os dois passos essenciais certos, você sai com a edição pronta, com o antes e o depois, e com o certificado.", "With **75 points** and the two essential steps right, you leave with the finished edition, before and after, and with the certificate.")}</div>
  {img("../", "selos/projeto.webp", 160, 160)}
</section>
<section class="turma" aria-labelledby="turma-t"><h2 id="turma-t">{vai("Quem vive na Cidade Balão", "Who lives in Balloon City")}</h2><ul>{cast}</ul></section>
<section class="papel perguntas"><h2>{vai("Perguntas antes de começar", "Questions before you start")}</h2>{"".join(f"<details><summary>{vai(q[0], q[1])}</summary>{duas('p', q[2], q[3], f=bruto)}</details>" for q in perg)}
  <p class="acoes"><a class="btn tinta grande" href="../">{vai("Começar pelo mundo\u00a01", "Start with world\u00a01")}</a></p></section>
""" + pe("../")

# ---------- aulas para ler
def pergunta(x):
    """A pergunta de revisão da missão, com as três respostas e a explicação fechada."""
    q = x["revisao"][0]
    return f'''<div class="aula-pergunta"><p class="ap-q">{d("span", q["enunciado"])}</p><ol type="A">{"".join(f"<li>{d('span', o['texto'])}</li>" for o in q["opcoes"])}</ol><details><summary>{vai("Pense antes de abrir a resposta", "Think before opening the answer")}</summary>{"".join(f"<p><strong>{'ABC'[k]}.</strong> {d('span', o['texto'])}</p>" for k, o in enumerate(q["opcoes"]) if o.get("certa"))}{d("div", q["explica"], "", rico)}</details></div>'''
def aula(m):
    n = m["numero"]; w = S[n - 1]; nome = w["nome_pt"]; corpo = ""
    for k, i in enumerate(m["missoes"], 1):
        x = C["missoes"][i]; q = x["quem"]
        termos = "".join(f'<dt>{d("span", t["t"])}</dt><dd>{d("span", t["d"])}</dd>' for t in x["termos"])
        corpo += f'''<section class="papel aula-parte" id="{i}">
  <p class="kicker">{vai(f"Parte {k} de {len(m['missoes'])}", f"Part {k} of {len(m['missoes'])}")}</p><h2>{d("span", x["titulo"])}</h2>
  <div class="fala"><img class="fala-ret" src="../../img/retrato-{q}.webp" alt="" width="240" height="240" loading="lazy"><div class="fala-papel"><p class="fala-quem">{vai(*QUEM[q])}</p>{d("div", x["abertura"], "", rico)}</div></div>
  {d("div", x["ideia"], "aula-ideia", rico)}
  {pergunta(x)}
  <div class="aula-termos"><h3>{vai("Palavras novas", "New words")}</h3><dl>{termos}</dl></div>
  <p class="aula-regra"><b>{vai("Para o seu guia", "For your guide")}</b> {d("span", x["regra"])}</p>
  <p><a class="btn vazado mini" href="../../#/missao/{i}">{vai("Praticar no jogo", "Practise in the game")}</a></p>
</section>'''
    ant = f'<a class="btn vazado" href="../{n-1:02d}/">{vai("‹ " + S[n-2]["nome_pt"], "‹ " + S[n-2]["nome"])}</a>' if n > 1 else ""
    prox = f'<a class="btn tinta" href="../{n+1:02d}/">{vai(S[n]["nome_pt"] + " ›", S[n]["nome"] + " ›")}</a>' if n < NM else f'<a class="btn tinta" href="../../">{vai("Começar a jogar", "Start playing")}</a>'
    u = f"aulas/{n:02d}/"
    ld = {"@context": "https://schema.org", "@type": "LearningResource", "name": f"{nome}: {m['tema']['pt']}", "url": URL + u, "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "learningResourceType": "Aula", "teaches": m["tema"]["pt"], "image": URL + "img/og.jpg",
          "isPartOf": {"@type": "Course", "name": "Parrot.copy · Curso de UX writing", "url": URL, "description": "Curso gratuito de UX writing.", "provider": PROV}, "provider": PROV}
    tit = f"{nome}: {m['tema']['pt'].rstrip('.')} · Parrot.copy"
    if len(tit) > 60: tit = f"{nome} · UX writing · Parrot.copy"
    desc = f"Aula grátis de UX writing, {n} de {NM}. {m['tema']['pt']}. " + w["missao"]["pt"].replace("**", "")
    saida[u + "index.html"] = cabeca("../../", u, tit, desc[:155], ld, "article") + topo("../../") + f'''<div class="pagina larga">
  <a class="voltar" href="../">{vai("‹ Todas as aulas", "‹ All lessons")}</a>
  <header class="aula-capa papel"><div><p class="kicker">{vai(f"Aula {n} de {NM}", f"Lesson {n} of {NM}")}</p><h1>{vai(nome, w["nome"])}</h1>{duas("p", m["tema"]["pt"], m["tema"]["en"], "lead")}{d("p", w["missao"])}</div><div class="te-arte">{quadro("../../", n, "pronto", "")}</div></header>
{corpo}
  <p class="acoes aula-nav">{ant}{prox}</p>
</div>''' + pe("../../")
for m in C["mundos"]: aula(m)
indice = "".join(f'<li><a href="{m["numero"]:02d}/">{quadro("../", m["numero"])}<b>{m["numero"]}. {vai(S[m["numero"]-1]["nome_pt"], S[m["numero"]-1]["nome"])}</b>{duas("small", m["tema"]["pt"], m["tema"]["en"])}</a></li>' for m in C["mundos"])
saida["aulas/index.html"] = cabeca("../", "aulas/", "Aulas para ler: UX writing · Parrot.copy", "As 10 aulas do Parrot.copy em texto: botões, corte, rótulos, formulários, erros, voz e tom, honestidade, guia e teste.",
    {"@context": "https://schema.org", "@type": "ItemList", "name": "Aulas do Parrot.copy", "itemListElement": [{"@type": "ListItem", "position": m["numero"], "name": S[m["numero"]-1]["nome_pt"], "url": f"{URL}aulas/{m['numero']:02d}/"} for m in C["mundos"]]}) + topo("../") + f'''<div class="pagina larga"><header class="papel"><picture><source media="(max-width: 760px)" srcset="../img/vinheta-aulas-cel.webp">{img("../", "vinheta-aulas.webp", 1100, 340, "vinheta", "")}</picture><h1>{vai("Para ler com calma", "To read at your own pace")}</h1>{duas("p", "As mesmas lições do jogo, para ler ou imprimir. A prática, em que você escreve e vê o que a pessoa entendeu, fica no jogo.", "The same lessons as the game, to read or print. The practice, where you write and see what the person understood, is in the game.", "lead")}<p class="acoes"><a class="btn tinta" href="../">{vai("Começar a jogar", "Start playing")}</a><a class="btn vazado" href="../ementa/">{vai("Ver a ementa", "See the syllabus")}</a></p></header>
<ol class="indice">{indice}</ol></div>''' + pe("../")
# ---------- 404 (caminhos absolutos: ela aparece em qualquer endereço)
B = "/parrot-copy/"
saida["404.html"] = cabeca(B, "404.html", "Página não encontrada · Parrot.copy", "Esta página não existe.", {"@context": "https://schema.org", "@type": "WebPage", "name": "404"}).replace('<link rel="canonical" href="' + URL + '404.html">', '<meta name="robots" content="noindex">') + topo(B) + f'''<div class="pagina"><section class="papel perdida">{img(B, "bichos/parrot-preocupa.webp", 420, 520, "", "")}<div><p class="kicker">404</p><h1>{vai("Esta página não existe", "This page doesn't exist")}</h1>{duas("p", "O endereço pode ter um erro de digitação, ou a página mudou de lugar. O jogo e as aulas continuam onde estavam.", "There may be a typo in the address, or the page has moved. The game and the lessons are still where they were.")}<p class="acoes"><a class="btn tinta" href="{B}">{vai("Ir para o jogo", "Go to the game")}</a><a class="btn vazado" href="{B}aulas/">{vai("Ver as aulas", "See the lessons")}</a></p></div></section></div>''' + pe(B)

errado = []
for cam, txt in saida.items():
    f = RAIZ / cam
    if "--conferir" in sys.argv:
        if not f.exists() or f.read_text(encoding="utf-8") != txt: errado.append(cam)
    else:
        f.parent.mkdir(parents=True, exist_ok=True); f.write_text(txt, encoding="utf-8")
if errado: sys.exit("fora de dia (rode python3 ferramentas/gerar_paginas.py): " + ", ".join(errado))
print(f"{len(saida)} páginas " + ("em dia" if "--conferir" in sys.argv else "geradas"))
