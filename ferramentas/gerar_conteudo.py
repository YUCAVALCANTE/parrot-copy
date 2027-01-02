"""Gera conteudo/jogo.json e testes/escrita.json a partir de ferramentas/ato1.py … ato3.py e projeto_final.py.
Uso: python3 ferramentas/gerar_conteudo.py [--conferir] [--rascunho]"""
import importlib, json, os, sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from conteudo import ATOS, MUNDOS
import variacoes
import reacoes
RAIZ = AQUI.parent
SITE = json.loads((RAIZ / "conteudo" / "site.json").read_text(encoding="utf-8"))
missoes = []
for n in (1, 2, 3):
    if (AQUI / f"ato{n}.py").exists(): missoes += importlib.import_module(f"ato{n}").M
PROJETO = importlib.import_module("projeto_final").PROJETO if (AQUI / "projeto_final.py").exists() else None
ids = [m["id"] for m in missoes]
assert len(ids) == len(set(ids)), "ids repetidos"
mundos = []
for n, nome, tema in MUNDOS:
    ms = [m["id"] for m in missoes if m["mundo"] == n]
    if not ms: continue
    assert len(ms) == 3 or "--rascunho" in sys.argv, (n, ms)
    s = SITE["mundos"][n - 1]
    mundos.append({"numero": n, "nome": nome, "tema": tema, "ato": int(s["ato"]), "missao": s["missao"], "sabe": s["sabe"], "missoes": ms})
# as respostas de teste saem do jogo e vão para o CI
escrita = []
vez = 0
def separa(onde, e):
    global vez
    if e["tipo"] in ("tira", "montar"): e["pose"] = vez % 3; vez += 1  # a pose do final muda de um exercício para o outro
    if e.get("regras"): variacoes.aplicar(onde, e["regras"], {})
    reacoes.aplicar(onde, e)
    t = e.pop("_teste", None)
    if t: escrita.append({"onde": onde, "regras": e["regras"], "campos": [c["id"] for c in e["campos"]], "ini": {c["id"]: c["ini"] for c in e["campos"]}, **t})
for m in missoes:
    for k, e in enumerate([*m["etapas"], m["transf"]]): separa(f"{m['id']}.{k + 1}", e)
if PROJETO:
    for k, d in enumerate(PROJETO["decisoes"]):
        if d.get("lab"): separa(f"projeto.{k + 1}", d["lab"])
reacoes.conferir()
atos = [{**a, "tirinha": [{"fundo": f, "quem": [q], "final": True, "legenda": l, "falas": [{"de": {"lia": "Lia", "tatu": "Seu Protocolo", "garca": "Dona Vírgula"}[q.split("-")[0]], "t": t}]} for f, q, l, t in reacoes.TIRINHA[i]]} for i, a in enumerate(ATOS)]
dados = {"versao": 1, "atos": atos, "mundos": mundos, "ordem": [x for mu in mundos for x in mu["missoes"]], "missoes": {m["id"]: m for m in missoes}}
if PROJETO: dados["projeto"] = PROJETO
elif "--rascunho" in sys.argv: dados["projeto"] = {"id": "projeto-final", "titulo": {"pt": "Edição especial", "en": "Special edition"}, "minimo": 75, "decisoes": []}
saidas = {RAIZ / "conteudo/jogo.json": json.dumps(dados, ensure_ascii=False, separators=(",", ":")), RAIZ / "testes/escrita.json": json.dumps(escrita, ensure_ascii=False, indent=0)}
for arq, texto in saidas.items():
    if "--conferir" in sys.argv:
        if not arq.exists() or arq.read_text(encoding="utf-8") != texto: sys.exit(f"{arq.name} desatualizado: rode python3 ferramentas/gerar_conteudo.py")
    else: arq.write_text(texto, encoding="utf-8")
print(f"{'em dia' if '--conferir' in sys.argv else 'gerado'}: {len(mundos)} mundos, {len(missoes)} missões, {len(escrita)} exercícios de escrita, {len(saidas[RAIZ / 'conteudo/jogo.json']) // 1024} KB.")
