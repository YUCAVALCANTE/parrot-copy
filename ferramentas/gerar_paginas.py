"""Gera as páginas do Parrot.copy a partir do conteúdo: index.html (a casca do jogo), ementa/, aulas/ e 404.html.
As páginas estáticas trazem português e inglês (data-l); js/pagina.js mostra o idioma escolhido. Sem JavaScript, fica o português.
Uso: python3 ferramentas/gerar_paginas.py [--conferir]"""
import html, json, re, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
C = json.loads((RAIZ / "conteudo/jogo.json").read_text(encoding="utf-8"))
S = json.loads((RAIZ / "conteudo/site.json").read_text(encoding="utf-8"))["mundos"]
V = 1  # versão do CSS: suba ao mudar css/
URL = "https://yucavalcante.com/parrot-copy/"
HORAS = 16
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
QUEM = {"parrot": ("Parrot", "Parrot"), "caixa": ("Dona Caixa-Alta", "Mistress Uppercase"), "bento": ("Bento", "Bento")}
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
<meta name="theme-color" content="#f5ecd9">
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
<link rel="preload" href="{r}fontes/alfaslabone.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="{r}fontes/zillaslab-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}css/base.css?v={V}">
<link rel="stylesheet" href="{r}css/{"jogo" if jogo else "paginas"}.css?v={V}">
{"".join(f'<link rel="preload" href="img/{i}.webp" as="image">' for i in ("logo", "cartaz", "parrot")) if jogo else ""}{f'<link rel="modulepreload" href="{r}js/jogo/app.js">' if jogo else f'<script src="{r}js/pagina.js" type="module"></script>'}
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
  <p>{vai("Parrot.copy faz parte da Code Fauna: jogos educacionais gratuitos e de código aberto, por Yury Cavalcante.", "Parrot.copy is part of Code Fauna: free, open source educational games by Yury Cavalcante.")}</p>
  <p class="links"><a href="{r}">{vai("Jogar", "Play")}</a><a href="{r}ementa/">{vai("Ementa", "Syllabus")}</a><a href="{r}aulas/">{vai("Aulas para ler", "Lessons to read")}</a><a href="/code-fauna/">{vai("Todos os jogos", "All games")}</a><a href="https://github.com/YUCAVALCANTE/parrot-copy">GitHub</a><a href="/code-fauna/privacidade/">{vai("Privacidade", "Privacy")}</a><a href="/code-fauna/termos/">{vai("Termos", "Terms")}</a></p>
</footer>
</body>
</html>
'''
def curso(u):
    return {"@context": "https://schema.org", "@type": "Course", "name": "Parrot.copy · Curso de NLP e text mining", "url": u, "image": URL + "img/og.jpg",
      "description": "Processamento de linguagem natural (NLP) com Python: expressões regulares, tokenização, TF-IDF, busca, classificação de textos, análise de sentimento, entidades (NER), temas com NMF e LDA, Word2Vec e BERT, com medida e limites.",
      "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "educationalLevel": "Intermediário", "coursePrerequisites": "Python básico: variáveis, listas e funções.",
      "teaches": ["processamento de linguagem natural (NLP)", "text mining", "expressões regulares", "tokenização e BPE", "stemming e lematização", "TF-IDF", "similaridade de cosseno", "Naive Bayes", "análise de sentimento", "reconhecimento de entidades (NER)", "anonimização", "LDA e NMF", "Word2Vec", "BERT"],
      "provider": PROV, "author": {"@type": "Person", "name": "Yury Cavalcante", "url": "https://yucavalcante.com/"},
      "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": f"PT{HORAS}H"},
      "offers": {"@type": "Offer", "price": 0, "priceCurrency": "BRL", "category": "Free"},
      "syllabusSections": [{"@type": "Syllabus", "name": f"Mundo {m['numero']} · {S[m['numero'] - 1]['nome_pt']}", "description": m["tema"]["pt"]} for m in C["mundos"]]}
NM, NQ = len(C["mundos"]), len(C["ordem"])
saida = {}
# ---------- o jogo
lista = "\n".join(f'      <li><a href="aulas/{m["numero"]:02d}/">{e(S[m["numero"] - 1]["nome_pt"])}: {e(m["tema"]["pt"])}</a> ' + "; ".join(e(C["missoes"][i]["titulo"]["pt"]) for i in m["missoes"]) + "</li>" for m in C["mundos"])
saida["index.html"] = cabeca("", "", "Curso de NLP e text mining grátis · Parrot.copy", "Aprenda processamento de linguagem natural com Python: TF-IDF, sentimento, NER, LDA, Word2Vec e BERT. Jogo gratuito, em português e inglês.", curso(URL), jogo=True) + f'''<body>
<a class="pular" href="#app">Pular para o conteúdo / Skip to content</a>
<header id="topo" class="topo"></header>
<main id="app" tabindex="-1">
  <div class="carregando">
    <h1>Parrot.copy: curso gratuito de NLP e text mining</h1>
    <p>Processamento de linguagem natural (NLP) é ensinar o computador a contar, separar e comparar textos. A cidade mandou 325 cartas para a Tipografia Eco, e você usa Python de verdade para descobrir o que ela pede, onde cada método erra e quando um modelo grande como o BERT vale a pena. São {NM} mundos, {NQ} missões, um projeto final e certificado gratuito, em português e inglês, sem instalar nada.</p>
    <p>Entintando os tipos…</p>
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
# ---------- a ementa: as doze gravuras impressas
def trecho(m):
    n = m["numero"]; w = S[n - 1]
    itens = "".join(f"<li>{d('span', C['missoes'][i]['titulo'])}</li>" for i in m["missoes"])
    return f'''<li class="trecho-em" id="mundo-{n}">
  <div class="te-arte">{img("../", f"cena-{n:02d}-pronto.webp", 620, 446)}</div>
  <article><h3>{vai(f"{n:02d}. " + w["nome_pt"], f"{n:02d}. " + w["nome"])}</h3>
    {duas("p", m["tema"]["pt"], m["tema"]["en"], "te-tema")}
    <ul class="te-missoes">{itens}</ul>
    <p class="te-sabe"><b>{vai("Você sai sabendo", "You'll be able to")}</b> {d("span", m["sabe"])}</p>
    <a class="te-aula" href="../aulas/{n:02d}/">{vai(f"Ler a aula de {w['nome_pt']}", f"Read the {w['nome']} lesson")}</a>
  </article></li>'''
partes = ""
for a in range(1, len(ATO) + 1):
    ms = [m for m in C["mundos"] if m["ato"] == a]; x = ATO[a - 1]
    partes += f'<section class="parte" aria-labelledby="parte-{a}"><h2 id="parte-{a}">{vai(f"Parte {a} · {x[0]}", f"Part {a} · {x[1]}")}</h2>{duas("p", x[2], x[3], "parte-frase")}<ol start="{ms[0]["numero"]}">{"".join(trecho(m) for m in ms)}</ol></section>'
gente = [("parrot", 500, 552, "Parrot", "Parrot", "Uma ave-lira feita de letras. Repete qualquer carta com a voz certa, e é a primeira a dizer que repetir não é entender.", "A parrot made of letters. She repeats any letter in the right voice, and is the first to say that repeating isn't understanding."),
 ("caixa", 320, 440, "Dona Caixa-Alta", "Mistress Uppercase", "A coruja que compõe. Confere letra por letra e nunca joga fora a carta original.", "The owl who sets the type. She checks letter by letter and never throws the original away."),
 ("bento", 480, 205, "Bento", "Bento", "O tatu do balcão. Recebe as cartas, tem pressa de resolver e faz as perguntas que a cidade faria.", "The armadillo at the counter. He takes in the letters, is in a hurry to fix things and asks what the city would ask.")]
cast = "".join(f'<li>{img("../", f"{g[0]}.webp", g[1], g[2])}<div><h3>{vai(g[3], g[4])}</h3>{duas("p", g[5], g[6])}</div></li>' for g in gente)
perg = [("Preciso saber programar?", "Do I need to know how to program?", "Um pouco de Python: variáveis, listas e funções. Se ainda não tem, comece pelo Coral.py, também gratuito.", "A little Python: variables, lists and functions. If you're not there yet, start with Coral.py, also free."),
 ("O que dá para fazer com isso no trabalho?", "What can I do with this at work?", "Ler avaliações de clientes, separar chamados por setor, achar reclamações parecidas, tirar dados pessoais de um texto antes de publicar e saber quando um método simples basta.", "Read customer reviews, route tickets, find similar complaints, remove personal data from a text before publishing and know when a simple method is enough."),
 ("Os textos são em português?", "Are the texts in Portuguese?", "São, com acento, gíria, ironia e jeitos de falar de quatro bairros. A maioria dos cursos usa textos em inglês, e muita regra pronta falha quando o texto é nosso.", "Yes, with accents, slang, irony and the ways of speaking of four neighbourhoods. In English, each letter comes with a translation beside it. Many ready-made rules fail outside English, and here you see it happen."),
 ("O BERT roda no navegador?", "Does BERT run in the browser?", "Não. Ele pesa mais de 400 MB, então os resultados foram calculados antes e aparecem com esse aviso. O TF-IDF, os classificadores e os temas você roda de verdade, com o scikit-learn. Há também cadernos do Colab para repetir o ajuste fino.", "No. It weighs over 400 MB, so its results were computed beforehand and are labelled that way. TF-IDF, the classifiers and the topics you run for real, with scikit-learn. There are also Colab notebooks to repeat the fine-tuning."),
 ("Preciso instalar ou pagar alguma coisa?", "Do I have to install or pay for anything?", "Não. O Python roda no navegador. Os textos que você colar na oficina livre ficam no aparelho.", "No. Python runs in your browser. Texts you paste into the free workshop stay on your device."),
 ("Tem certificado?", "Is there a certificate?", f"Tem, gratuito, de {HORAS} horas, depois das {NQ} missões e do projeto final. Com a sua conta, ele ganha um código de verificação.", f"Yes, a free {HORAS}-hour one, after the {NQ} missions and the final project. With your account it gets a verification code.")]
bruto = lambda s: s
LINHAS = [("a", "“Cheguei ao posto às seis e a médica não veio.”", "“I got to the clinic at six and the doctor didn't come.” (the original says médica, a woman doctor)", "Era a que servia, e nem entrou entre as cinco primeiras. Para a contagem, “médica” e “médico” são palavras sem nenhuma relação. No mundo 4 você conserta isso.", "That was the useful one, and it didn't even make the top five. To the count, “médica” and “médico” are words with no relation at all. In world 4 you fix that."),
 ("b", "“O médico não foi atencioso e não explicou nada.”", "“The doctor wasn't caring and didn't explain anything.”", "Foi esta, com semelhança 0,396! Ela tem a palavra “médico”, mas fala de outra coisa. Palavra igual não é assunto igual, e o curso é sobre essa diferença.", "It was this one, at similarity 0.396! It has the word “médico”, but it is about something else. Same word isn't same subject, and the course is about that difference."),
 ("c", "“Recepção rápida e médico atencioso. Obrigado!”", "“Quick reception and a caring doctor. Thank you!”", "Quase: veio em terceiro, com 0,359. Um elogio, na busca por falta de médico. A conta só vê a palavra “médico”.", "Close: it came third, at 0.359. A compliment, in a search for a missing doctor. The sum only sees the word “médico”.")]
linhas = "".join(f'<label><input type="radio" name="linha" value="{v}">{vai(p, i)}</label>' for v, p, i, _, _ in LINHAS)
porques = "".join(f'<p data-porque="{v}" data-l="pt" hidden>{neg(p)}</p><p data-porque="{v}" data-l="en" lang="en" hidden>{neg(i)}</p>' for v, _, _, p, i in LINHAS)
saida["ementa/index.html"] = cabeca("../", "ementa/", "Ementa: NLP e text mining · Parrot.copy", "Os 12 mundos do Parrot.copy: regex, tokenização, TF-IDF, classificação, sentimento, NER, temas, Word2Vec e BERT, com Python de verdade.", curso(URL + "ementa/")) + topo("../") + f'''<section class="capa">
  <div class="capa-tx">
    <h1>{img("../", "logo.webp", 1306, 228, "capa-logo", "")}<span class="visualmente-oculto">Parrot.copy: </span><span class="capa-h1">{vai("Processamento de linguagem natural, letra por letra", "Natural language processing, letter by letter")}</span></h1>
    {duas("p", "Escute. Conte. Entenda.", "Hear it. Count it. Mean it.", "slogan")}
    {duas("p", "A cidade mandou 325 cartas para uma tipografia. Em 12 mundos, você ensina o computador a contar, separar e comparar o que elas dizem, da expressão regular ao BERT, e descobre onde cada método se engana.", "The city sent 325 letters to a print shop. Across 12 worlds, you teach the computer to count, sort and compare what they say, from regular expressions to BERT, and find out where each method goes wrong.", "lead")}
    <p class="acoes"><a class="btn tinta grande" href="../">{vai("Começar a jogar", "Start playing")}</a><a class="btn" href="#rolo">{vai("Ver os 12 mundos", "See the 12 worlds")}</a></p>
    <ul class="fatos"><li><b>{NQ}</b> {vai("missões", "missions")}</li><li><b>{HORAS} h</b> {vai("de curso", "of course")}</li><li><b>PT · EN</b> {vai("nos dois idiomas", "in both languages")}</li><li><b>R$ 0</b> {vai("com certificado", "certificate included")}</li></ul>
  </div>
  <div class="cartaz">{img("../", "cartaz.webp", 1024, 1280, "cartaz-papel", "")}{img("../", "parrot-feliz.webp", 500, 552, "no-cartaz", "")}</div>
</section>
<section class="papel prova" aria-labelledby="prova-t">
  <h2 id="prova-t">{vai("Experimente: qual carta veio em segundo?", "Try it: which letter came second?")}</h2>
  {duas("p", "Procuramos “posto sem médico” nas 325 cartas, com TF-IDF. A primeira foi certeira: “O posto do Alto está sem médico desde março.” E a segunda, qual foi?", "We searched the 325 letters for “posto sem médico” (clinic without a doctor), with TF-IDF. The first was spot on: “The Alto clinic has had no doctor since March.” Which came second?")}
  <div data-prova><fieldset class="linhas"><legend class="visualmente-oculto">{vai("Escolha a carta", "Choose the letter")}</legend>{linhas}</fieldset><div class="porques" aria-live="polite">{duas("p", "Toque em uma carta para ver a conta.", "Tap a letter to see the sum.", "toque")}{porques}</div></div>
</section>
<div id="rolo" class="rolo">{partes}</div>
<section class="papel projeto-em"><div>
  <p class="kicker">{vai("Projeto final", "Final project")}</p><h2>{d("span", C["projeto"]["titulo"])}</h2>
  {duas("p", "As 325 cartas, uma página para fechar e nenhuma dica: preparar os textos sem apagar o que importa, comparar modelos do jeito justo, ler os erros, abrir o resultado por bairro e escrever uma conclusão que aguenta uma revisão.", "The 325 letters, a page to close and no hints: prepare the texts without erasing what matters, compare models fairly, read the mistakes, break the result down by neighbourhood and write a conclusion that survives a review.")}
  {duas("p", "Com **75 pontos** e os quatro passos essenciais certos, o certificado é seu.", "With **75 points** and the four essential steps right, the certificate is yours.")}</div>
  {img("../", "selos/projeto.webp", 240, 240)}
</section>
<section class="turma" aria-labelledby="turma-t"><h2 id="turma-t">{vai("Quem trabalha na tipografia", "Who works at the print shop")}</h2><ul>{cast}</ul></section>
<section class="papel perguntas"><h2>{vai("Perguntas antes de começar", "Questions before you start")}</h2>{"".join(f"<details><summary>{vai(q[0], q[1])}</summary>{duas('p', q[2], q[3], f=bruto)}</details>" for q in perg)}
  <p class="acoes"><a class="btn tinta grande" href="../">{vai("Começar pelo mundo 1", "Start with world 1")}</a></p></section>
''' + pe("../")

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
  <div class="fala"><img class="fala-ret" src="../../img/retrato-{q}.webp" alt="" width="200" height="200" loading="lazy"><div class="fala-papel"><p class="fala-quem">{vai(*QUEM[q])}</p>{d("div", x["abertura"], "", rico)}</div></div>
  {d("div", x["ideia"], "aula-ideia", rico)}
  {pergunta(x)}
  <div class="aula-termos"><h3>{vai("Palavras novas", "New words")}</h3><dl>{termos}</dl></div>
  <p class="aula-regra"><b>{vai("Para o caderno", "For the notebook")}</b> {d("span", x["regra"])}</p>
  <p><a class="btn vazado mini" href="../../#/missao/{i}">{vai("Praticar no jogo", "Practise in the game")}</a></p>
</section>'''
    ant = f'<a class="btn vazado" href="../{n-1:02d}/">{vai("‹ " + S[n-2]["nome_pt"], "‹ " + S[n-2]["nome"])}</a>' if n > 1 else ""
    prox = f'<a class="btn tinta" href="../{n+1:02d}/">{vai(S[n]["nome_pt"] + " ›", S[n]["nome"] + " ›")}</a>' if n < NM else f'<a class="btn tinta" href="../../">{vai("Começar a jogar", "Start playing")}</a>'
    cad = next((f.stem for f in (RAIZ / "cadernos").glob(f"{n:02d}-*.ipynb")), None)
    colab = f'<section class="papel"><h2>{vai("Fora do jogo", "Outside the game")}</h2><p><a href="https://colab.research.google.com/github/YUCAVALCANTE/parrot-copy/blob/main/cadernos/{cad}.ipynb">{vai("Abrir o caderno deste mundo no Google Colab", "Open the notebook for this world in Google Colab")}</a></p></section>' if cad else ""
    u = f"aulas/{n:02d}/"
    ld = {"@context": "https://schema.org", "@type": "LearningResource", "name": f"{nome}: {m['tema']['pt']}", "url": URL + u, "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "learningResourceType": "Aula", "teaches": m["tema"]["pt"], "image": URL + "img/og.jpg",
          "isPartOf": {"@type": "Course", "name": "Parrot.copy · Curso de NLP e text mining", "url": URL, "description": "Curso gratuito de NLP e text mining.", "provider": PROV}, "provider": PROV}
    tit = f"{nome}: {m['tema']['pt'].rstrip('.')} · Parrot.copy"
    if len(tit) > 60: tit = f"{nome} · NLP · Parrot.copy"
    desc = f"Aula grátis, {n} de 12: NLP com Python. " + w["missao"]["pt"].replace("**", "")
    saida[u + "index.html"] = cabeca("../../", u, tit, desc[:155], ld, "article") + topo("../../") + f'''<div class="pagina larga">
  <a class="voltar" href="../">{vai("‹ Todas as aulas", "‹ All lessons")}</a>
  <header class="aula-capa papel"><div><p class="kicker">{vai(f"Aula {n} de {NM}", f"Lesson {n} of {NM}")}</p><h1>{vai(nome, w["nome"])}</h1>{duas("p", m["tema"]["pt"], m["tema"]["en"], "lead")}{d("p", w["missao"])}</div>{img("../../", f"cena-{n:02d}-pronto.webp", 620, 446, "", "")}</header>
{corpo}
  {colab}<p class="acoes aula-nav">{ant}{prox}</p>
</div>''' + pe("../../")
for m in C["mundos"]: aula(m)
indice = "".join(f'<li><a href="{m["numero"]:02d}/">{img("../", f"cena-{m['numero']:02d}-pronto.webp", 620, 446)}<b>{m["numero"]}. {vai(S[m["numero"]-1]["nome_pt"], S[m["numero"]-1]["nome"])}</b>{duas("small", m["tema"]["pt"], m["tema"]["en"])}</a></li>' for m in C["mundos"])
saida["aulas/index.html"] = cabeca("../", "aulas/", "Aulas para ler: NLP · Parrot.copy", "As 12 aulas do Parrot.copy em texto: regex, tokenização, TF-IDF, classificação, sentimento, NER, temas, Word2Vec e BERT.",
    {"@context": "https://schema.org", "@type": "ItemList", "name": "Aulas do Parrot.copy", "itemListElement": [{"@type": "ListItem", "position": m["numero"], "name": S[m["numero"]-1]["nome_pt"], "url": f"{URL}aulas/{m['numero']:02d}/"} for m in C["mundos"]]}) + topo("../") + f'''<div class="pagina larga"><header class="papel"><h1>{vai("O caderno de papel", "The paper notebook")}</h1>{duas("p", "As mesmas lições do jogo, para ler com calma ou imprimir. A prática, com os tipos, as bancadas e o Python, fica no jogo.", "The same lessons as the game, to read at your own pace or print. The practice, with the type, the benches and Python, is in the game.", "lead")}<p class="acoes"><a class="btn tinta" href="../">{vai("Começar a jogar", "Start playing")}</a><a class="btn vazado" href="../ementa/">{vai("Ver a ementa", "See the syllabus")}</a></p></header>
<ol class="indice">{indice}</ol></div>''' + pe("../")
# ---------- 404 (caminhos absolutos: ela aparece em qualquer endereço)
B = "/parrot-copy/"
saida["404.html"] = cabeca(B, "404.html", "Página não encontrada · Parrot.copy", "Esta página não existe.", {"@context": "https://schema.org", "@type": "WebPage", "name": "404"}).replace('<link rel="canonical" href="' + URL + '404.html">', '<meta name="robots" content="noindex">') + topo(B) + f'''<div class="pagina"><section class="papel perdida">{img(B, "parrot-preocupa.webp", 500, 552, "", "")}<div><p class="kicker">404</p><h1>{vai("Faltou um tipo nesta linha", "A piece of type is missing here")}</h1>{duas("p", "O endereço pode ter um erro de digitação. Procuramos em todas as gavetas.", "There may be a typo in the address. We looked in every drawer.")}<p class="acoes"><a class="btn tinta" href="{B}">{vai("Voltar à tipografia", "Back to the print shop")}</a><a class="btn vazado" href="{B}aulas/">{vai("Ver as aulas", "See the lessons")}</a></p></div></section></div>''' + pe(B)

errado = []
for cam, txt in saida.items():
    f = RAIZ / cam
    if "--conferir" in sys.argv:
        if not f.exists() or f.read_text(encoding="utf-8") != txt: errado.append(cam)
    else:
        f.parent.mkdir(parents=True, exist_ok=True); f.write_text(txt, encoding="utf-8")
if errado: sys.exit("fora de dia (rode python3 ferramentas/gerar_paginas.py): " + ", ".join(errado))
print(f"{len(saida)} páginas " + ("em dia" if "--conferir" in sys.argv else "geradas"))
