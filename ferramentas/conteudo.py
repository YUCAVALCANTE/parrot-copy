"""Parrot.copy: peças para escrever o conteúdo das missões em Python (PT e EN lado a lado).
Os arquivos ato1.py … ato3.py usam estas funções; gerar_conteudo.py junta tudo em conteudo/jogo.json.

Português e inglês não são tradução um do outro: cada idioma tem o seu texto de tela, os seus padrões de conferência e os
seus exemplos. As respostas boas e ruins de cada exercício de escrita vão para testes/escrita.json, e testes/escrita.mjs
confere, com o mesmo código do jogo, se as boas passam e se as ruins param na regra certa."""

def L(pt, en): return {"pt": pt, "en": en}

# ---------- telas e quadrinhos ----------
def tela(app, *partes): return {"app": app, "partes": list(partes)}
def _p(k): return lambda t, **e: {"k": k, "t": t, **e}
H, P, MINI, BOTAO, SEC, PERIGO, LINK, ALERTA, CERTO, GIRA = (_p(k) for k in ("h", "p", "mini", "botao", "sec", "perigo", "link", "alerta", "ok", "gira"))
VAZIO = {"k": "vazio", "fixo": True}
def ITEM(t, v, **e): return {"k": "item", "t": t, "v": v, **e}
def CHECA(t, on=False, **e): return {"k": "checa", "t": t, "on": on, **e}
def CAMPO(rot, **e): return {"k": "campo", "rot": rot, **e}
def SMS(de, t, **e): return {"k": "sms", "de": de, "t": t, **e}
def cena(fundo, quem, legenda, *falas, depois=None): return {"fundo": fundo, **({"depois": depois} if depois else {}), "quem": [quem] if isinstance(quem, str) else quem, "legenda": legenda, **({"falas": list(falas)} if falas else {})}
NOMES = {"lia": "Lia", "tatu": "Seu Protocolo", "garca": "Dona Vírgula", "parrot": "Parrot"}
def fala(de, t, **e): return {"de": NOMES.get(de, de), "t": t, **e}

# ---------- contextos ----------
def ctela(t): return {"tipo": "tela", "tela": t}
def ctelas(*pares): return {"tipo": "telas", "telas": [{"rot": r, "tela": t} for r, t in pares]}
def cquadro(q): return {"tipo": "quadrinho", "q": q}
def leitor(linhas, titulo=None): return {"tipo": "leitor", "linhas": linhas, **({"titulo": titulo} if titulo else {})}
def tabela(colunas, linhas, legenda=None): return {"tipo": "tabela", "colunas": colunas, "linhas": linhas, **({"legenda": legenda} if legenda else {})}
def nota(texto, titulo=None): return {"tipo": "nota", "texto": texto, **({"titulo": titulo} if titulo else {})}

# ---------- exercícios ----------
def _base(tipo, enunciado, explica, pistas, contexto=None, **extra):
    assert len(pistas) == 2, enunciado
    d = {"tipo": tipo, "enunciado": enunciado, "explica": explica, "pistas": pistas}
    if contexto: d["contexto"] = contexto if isinstance(contexto, list) else [contexto]
    d.update({k: v for k, v in extra.items() if v is not None})
    return d

_giro = [0]
def _girar(opcoes, certa_de=lambda o: o[1]):
    """Põe a certa numa posição que gira (A, B, C, A...), mantendo a ordem das erradas."""
    certa = next(o for o in opcoes if certa_de(o)); erradas = [o for o in opcoes if not certa_de(o)]
    alvo = _giro[0] % len(opcoes); _giro[0] += 1
    return erradas[:alvo] + [certa] + erradas[alvo:]

def escolha(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa, porque)]: exatamente uma certa; o porquê aparece quando a pessoa escolhe aquela ficha."""
    assert sum(1 for o in opcoes if o[1]) == 1, enunciado
    return _base("escolha", enunciado, explica, pistas, contexto, apoio=apoio, opcoes=[{"texto": t, "certa": c, "porque": p} for t, c, p in _girar(opcoes)])

def multipla(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    assert any(c for _, c in opcoes) and not all(c for _, c in opcoes), enunciado
    return _base("multipla", enunciado, explica, pistas, contexto, apoio=apoio, opcoes=[{"texto": t, "certa": c} for t, c in opcoes])

def classificar(enunciado, categorias, itens, explica, pistas, contexto=None, apoio=None, desenho=None):
    ids = {c[0] for c in categorias}; assert all(i[1] in ids for i in itens), enunciado
    return _base("classificar", enunciado, explica, pistas, contexto, apoio=apoio, desenho=desenho, categorias=[{"id": i, "nome": n} for i, n in categorias], itens=[{"texto": t, "cat": c} for t, c in itens])

def ordenar(enunciado, itens, explica, pistas, contexto=None, apoio=None, desenho=None):
    return _base("ordenar", enunciado, explica, pistas, contexto, apoio=apoio, desenho=desenho, itens=itens)

def numero(enunciado, resposta, explica, pistas, contexto=None, unidade=None, tolerancia=0.05, rotulo=None, dica_erro=None, apoio=None):
    return _base("numero", enunciado, explica, pistas, contexto, apoio=apoio, resposta=resposta, unidade=unidade, tolerancia=tolerancia, rotulo=rotulo, dicaErro=dica_erro)

# ---- escrever: campos, regras e a tira ----
def campo(id, rot, ini, max=None, linhas=1, nota=None): return {"id": id, "rot": rot, "ini": ini, **({"max": max} if max else {}), "linhas": linhas, **({"nota": nota} if nota else {})}
def _r(tipo, id, erro, msg, fim, onde, **e):
    assert erro in ("falta", "sobra", "ambigua", "tom", "inventa"), id
    return {"id": id, "tipo": tipo, "erro": erro, "msg": msg, **({"fim": fim} if fim else {}), **({"onde": onde} if onde else {}), **e}
def quer(id, pt, en, erro, msg, fim=None, onde=None): return _r("quer", id, erro, msg, fim, onde, p={"pt": pt, "en": en})
def evita(id, pt, en, erro, msg, fim=None, onde=None): return _r("evita", id, erro, msg, fim, onde, p={"pt": pt, "en": en})
def maximo(id, n, msg, fim=None, onde=None): return _r("max", id, "sobra", msg, fim, onde, n=n)
def max_palavras(id, n, msg, fim=None, onde=None): return _r("maxPalavras", id, "sobra", msg, fim, onde, n=n)
def sem_grito(msg, onde=None, fim=None): return _r("grito", "grito", "tom", msg, fim, onde)
def diferentes(id, onde, msg, fim=None): return _r("diferentes", id, "ambigua", msg, fim, onde)
def contem(id, t, msg, onde=None, fim=None): return _r("contem", id, "falta", msg, fim, onde, n=t)
def termo(t, d): return {"t": t, "d": d}
def termo_casa(certo, evitar_pt, evitar_en): return {"certo": certo, "evitar": {"pt": evitar_pt, "en": evitar_en}}

def tira(enunciado, cena, tela, campos, regras, ok, exemplos, boas, ruins, explica, pistas, termos=None, previas=None, leitor=None, contexto=None, apoio=None):
    """exemplos = [(pt, en, nota)]; com mais de um campo, pt e en são tuplas na ordem dos campos.
    boas = {"pt": [...], "en": [...]}; ruins = {"pt": [(texto, id da regra que tem de parar)], ...}."""
    ids = [c["id"] for c in campos]
    val = lambda t: dict(zip(ids, (t,) if isinstance(t, str) else t, strict=True))
    for l in ("pt", "en"):
        assert len(boas[l]) >= 3 and len(ruins[l]) >= 2, ("poucos casos de teste", enunciado["pt"], l)
    teste = {l: {"boas": [val(b) for b in boas[l]] + [val(e[0] if l == "pt" else e[1]) for e in exemplos], "ruins": [[val(t), r] for t, r in ruins[l]]} for l in ("pt", "en")}
    return _base("tira", enunciado, explica, pistas, contexto, apoio=apoio, cena=cena, tela=tela, campos=campos, regras=regras, fimOk=ok,
                 exemplos=[{"t": {"pt": a, "en": b}, "nota": n} for a, b, n in exemplos], termos=termos, previas=previas, leitor=leitor, _teste=teste)

def op(t, erro=None, msg=None, fim=None): return {"t": t, **({"erro": erro, "msg": msg, **({"fim": fim} if fim else {})} if erro else {})}
def montar(enunciado, cena, tela, partes, ok, explica, pistas, combina=None, leitor=None, contexto=None, apoio=None):
    """partes = [(id, rótulo, [op(...)])]; uma op sem erro é boa. combina = [({id: índice}, erro, msg)] para textos que brigam entre si."""
    ps = []
    for i, r, ops in partes:
        boas = [o for o in ops if "erro" not in o]; assert boas, enunciado
        if len(boas) == 1 and not combina: ops = _girar(ops, lambda o: "erro" not in o)
        ps.append({"id": i, "rot": r, "ops": ops})
    return _base("montar", enunciado, explica, pistas, contexto, apoio=apoio, cena=cena, tela=tela, partes=ps, fimOk=ok, leitor=leitor, combina=[{"se": s, "erro": e, "msg": m} for s, e, m in combina] if combina else None)

def fica(t, porque): return {"t": t, "fica": True, "porque": porque}
def sai(t, porque): return {"t": t, "fica": False, "porque": porque}
def tanto(t): return {"t": t}
def cortar(enunciado, trechos, explica, pistas, contexto=None, apoio=None): return _base("cortar", enunciado, explica, pistas, contexto, apoio=apoio, trechos=trechos)
def achar(enunciado, tela, explica, pistas, cena=None, contexto=None, apoio=None):
    assert any(p.get("alvo") for p in tela["partes"]) and all(p.get("alvo") or p.get("fixo") or p.get("porque") for p in tela["partes"]), enunciado
    return _base("achar", enunciado, explica, pistas, contexto, apoio=apoio, tela=tela, cena=cena)
def perg(t, r, boa=False, porque=None): assert len(r) == 5 and (boa or porque); return {"t": t, "r": r, **({"boa": True} if boa else {"porque": porque})}
def conc(t, certa, porque): return {"t": t, "certa": certa, "porque": porque}
def banca(enunciado, perguntas, conclusoes, explica, pistas, tela=None, leitores=None, contexto=None, apoio=None):
    assert sum(1 for p in perguntas if p.get("boa")) == 1 and sum(1 for c in conclusoes if c["certa"]) == 1, enunciado
    return _base("banca", enunciado, explica, pistas, contexto, apoio=apoio, tela=tela, leitores=leitores, perguntas=_girar(perguntas, lambda p: p.get("boa")), conclusoes=_girar(conclusoes, lambda c: c["certa"]))

def missao(id, titulo, quem, abertura, ideia, termos, etapas, transf, regra, revisao, desafio=False, aparte=None):
    assert quem in ("parrot", "tatu", "lia", "garca")
    assert 2 <= len(etapas) <= 4 and all(r["tipo"] == "escolha" for r in revisao) and revisao, id
    d = {"id": id, "mundo": int(id[1:3]), "titulo": titulo, "quem": quem, "abertura": abertura, "ideia": ideia, "termos": termos, "etapas": etapas, "transf": transf, "regra": regra, "revisao": revisao}
    if aparte: d["aparte"] = {"quem": aparte[0], "texto": aparte[1]}
    if desafio: d["desafio"] = True
    return d

# ---------- mundos e atos (a ordem e os atos vêm do GDD e de conteudo/site.json) ----------
ATOS = [
    {"nome": L("Balão", "Balloon"), "frase": L("Dizer o que vai acontecer, com as palavras que bastam.", "Say what will happen, in just enough words.")},
    {"nome": L("Página", "Page"), "frase": L("Escrever para a hora do erro, da espera e da notícia ruim.", "Write for the moment of error, waiting and bad news.")},
    {"nome": L("Edição", "Edition"), "frase": L("Ser honesto, escrever em equipe e provar que funciona.", "Be honest, write as a team and prove that it works.")},
]
MUNDOS = [
    (1, "Balloon", L("Leitor, contexto, objetivo e o verbo no botão", "Reader, context, goal and the verb on the button")),
    (2, "Eraser", L("Cortar palavras sem cortar a regra", "Cutting words without cutting the rule")),
    (3, "Labels", L("Nomes, termos, menus e busca", "Names, terms, menus and search")),
    (4, "Form", L("Perguntas, ajuda, formatos e motivo do pedido", "Questions, help, formats and why you ask")),
    (5, "Oops", L("Mensagens de erro que ajudam", "Error messages that help")),
    (6, "Moments", L("Tela vazia, espera, sucesso e ação sem volta", "Empty screens, waiting, success and actions you can't undo")),
    (7, "Voice", L("Voz, tom, inclusão e texto alternativo", "Voice, tone, inclusion and alt text")),
    (8, "Honest", L("Preço, consentimento e padrões enganosos", "Price, consent and deceptive patterns")),
    (9, "Second Edition", L("Guia de escrita, variáveis, tradução e teste", "Style guide, variables, translation and testing")),
    (10, "Front Page", L("Um serviço inteiro, do começo ao fim", "A whole service, from start to finish")),
]
