"""As outras peças: bichos soltos, cenários das tiras, letreiro, capa, selos, ícones, molduras e favicon.
Uso: python3 ferramentas/arte/pecas.py [grupos]; grupos: bichos retratos fundos logo capa selos mesa miudos og"""
import sys
from cenas import *
from PIL import Image
from bichos import _CM as _CMAP
def salva(o, w, h, nome, esc=1.5, q=80, alfa=True, seed=3):
    r, a = imprime(J(*o) if isinstance(o, list) else o, w, h, esc, seed=seed, alfa=True); p = IMG/nome; p.parent.mkdir(parents=True, exist_ok=True); grava(r, str(p), a if alfa else None, q)
def pov(a, b): return (a, b)
BICHOS = {'parrot': (lambda: papagaio('normal'), 420, 520), 'parrot-feliz': (lambda: papagaio('feliz'), 420, 520), 'parrot-pisca': (lambda: papagaio('pisca'), 420, 520), 'parrot-preocupa': (lambda: papagaio('preocupa'), 420, 520), 'parrot-voa': (lambda: G(papagaio('feliz', True, False, 'aberta'), 90, 0), 620, 520),
  **{f'lia-{m}': (lambda m=m: cutia(m), 320, 440) for m in ('feliz', 'neutra', 'confusa', 'susto', 'triste', 'brava')}, **{f'tatu-{m}': (lambda m=m: tatu(m), 340, 440) for m in ('normal', 'feliz', 'preocupa')}, **{f'garca-{m}': (lambda m=m: garca(m), 320, 520) for m in ('normal', 'feliz', 'severa')}}
def bicho_(n): f, w, h = BICHOS[n]; salva(f(), w, h, f'bichos/{n}.webp', 1.5, 82)
RETRATOS = {'parrot': ('parrot', AMC, AM, -8, -14, .8), 'parrot-feliz': ('parrot-feliz', AMC, AM, -8, -14, .8), 'parrot-preocupa': ('parrot-preocupa', COC, CO, -8, -14, .8), 'lia': ('lia-neutra', AZC, AZ, -52, -8, .86), 'lia-feliz': ('lia-feliz', AZC, AZ, -52, -8, .86), 'lia-confusa': ('lia-confusa', COC, CO, -52, -8, .86), 'tatu': ('tatu-normal', VDC, VD3, -66, -6, .86), 'garca': ('garca-normal', COC, CO, -6, -2, .86)}
def retrato(n):
    b, c1, c2, x, y, s = RETRATOS[n]; f = BICHOS[b][0]; w = 240; P = [(8,8,1),(232,8,1),(232,232,1),(8,232,1)]; forma = f'<path d="{d(curva(P, True, 2), True)}"/>'
    salva(J(recorte(J(fundo(w, w, c2, c1, 120, 130), G(f(), x, y, s)), forma, 'r'+n.replace('-', '')), N_(f'<path d="{d(curva(P, True, 30), True)}" fill="none" stroke="#000" stroke-width="7"/>')), w, w, f'retrato-{n}.webp', 1.1, 80)
# ---------- cenários das tiras (900 x 560, piso em y = 470) ----------
def janelas(x, y, n, w, h, cor, vao=16): return J(*[J(R_(x+i*(w+vao), y, w, h, cor, 4), K_([(x+i*(w+vao)+w/2, y),(x+i*(w+vao)+w/2, y+h)], 3)) for i in range(n)])
def f_rua(): return [fundo(900, 560, AZC, '#dff1fa', 450, 420), predio(-20, 170, 150, 320, CO, telha=AZ), predio(150, 230, 130, 260, AM, telha=VD2), predio(620, 200, 130, 290, VD3, telha=CO), predio(770, 130, 160, 360, '#f5a892', telha=AZ), chao(900, 470, CIN), N_(Lx([(-20,520),(920,520)], '#000', 3.4)), *[R_(60+i*190, 534, 90, 12, BR, 2.6) for i in range(5)]]
def f_balcao(): return [fundo(900, 560, '#dfe9c6'), *[R_(i*110-20, 60, 54, 260, '#cfdcae', .1) for i in range(9)], placa(450, 66, 'Nº 1' if ord('º') in _CMAP else '1', AZ, 60, 0, tc='#fffaf0', lw=5), *[J(R_(40+i*94, 150, 76, 100, '#a8612f', 4), *[R_(50+i*94, 160+j*30, 56, 22, '#fffaf0', 3) for j in range(3)]) for i in range(2)], J(B_(800,180,44,44,BR,5), K_([(800,180),(800,150)],5), K_([(800,180),(822,190)],5)), chao(900, 470, '#e9d5a8'), R_(-30, 336, 960, 26, '#7a4320', 5), R_(-30, 362, 960, 112, '#a8612f', 5), *[R_(20+i*178, 382, 148, 72, '#8a4726', 4) for i in range(5)]]
def f_quarto(): return [fundo(900, 560, '#33508a'), *[S_(el(40+i*90+(j%2)*45, 40+j*90, 9, 9, '#3d5d9c'), None) if 0 else (el(40+i*90+(j%2)*45, 40+j*90, 9, 9, '#3f5f9f'), '') for i in range(11) for j in range(5)], R_(560, 60, 230, 210, '#16264a', 6), B_(720,130,34,34,AMC,4), *[(el(x,y,3.4,3.4,'#fff7d8'),'') for x,y in ((596,100),(640,160),(610,220),(680,230),(760,210))], K_([(675,60),(675,270)],5), K_([(560,165),(790,165)],5), chao(900, 470, '#8a6a4f'), O([(-30,360,1),(330,350),(380,392),(384,486,1),(-30,486,1)], CO, 5, 8), O([(-30,330,1),(90,322),(120,344),(104,378),(-30,386,1)], '#fffaf0', 4.4, 8), K_([(140,392),(150,484)],3.4), K_([(260,384),(276,484)],3.4), R_(452, 380, 110, 96, '#7a4320', 4.4), K_([(452,426),(562,426)],4), B_(507,404,6,6,AM,3), O([(470,330,1),(544,330,1),(526,272,1),(488,272,1)], AM, 4.4, 3), R_(502, 330, 10, 50, '#9aa3ad', 3.4)]
def f_onibus(): return [fundo(900, 560, '#f2c84b'), janelas(30, 90, 4, 196, 180, AZC, 18), *[(x[0], x[1]) for x in (predio(70, 190, 70, 76, '#a9cbe0', cols=2, lins=2), predio(290, 170, 80, 96, '#a9cbe0', cols=2, lins=2), predio(520, 200, 60, 66, '#a9cbe0', cols=2, lins=1), predio(740, 176, 80, 90, '#a9cbe0', cols=2, lins=2))], R_(-20, 40, 940, 16, '#9aa3ad', 4), *[J(K_([(110+i*170,56),(110+i*170,84)],4), O([(92+i*170,84,1),(128+i*170,84,1),(122+i*170,116,1),(98+i*170,116,1)], CO, 4, 4)) for i in range(5)], R_(-20, 300, 940, 14, '#c9a032', 4), chao(900, 470, '#8f97a3'), *[J(O([(x,318),(x+110,318),(x+118,404,1),(x-8,404,1)], AZ, 4.4, 8), O([(x-12,404,1),(x+122,404,1),(x+122,430,1),(x-12,430,1)], '#1d4f86', 4.4, 4), R_(x+10,430,12,44,'#9aa3ad',3.4), R_(x+88,430,12,44,'#9aa3ad',3.4)) for x in (40, 200, 640)], R_(560, 56, 12, 418, '#c9ced6', 4)]
def f_loja(): return [fundo(900, 560, '#fbd9c9'), *[J(R_(40, 130+j*110, 820, 14, '#7a4320', 4), *[G(J(R_(-26,-60,52,60,(AM,AZ,VD3,CO,'#fffaf0')[(i*2+j) % 5],4), K_([(-14,-38),(14,-38)],3.4), K_([(-14,-26),(6,-26)],3.4)), 90+i*80, 130+j*110, 1+.12*((i+j) % 3)) for i in range(10) if (i*3+j) % 7]) for j in range(3)], chao(900, 470, CIN), *[O([(i*100-10,-10,1),(i*100+50,-10,1),(i*100+46,40,1),(i*100-6,40,1)], CO if i % 2 else '#fffaf0', 3.4, 2) for i in range(10)], N_(Lx([(-20,42),(920,42)], '#000', 5))]
def f_casa(): return [fundo(900, 560, '#cfe3ee'), *[R_(i*80-10, 0, 30, 400, '#c0d8e6', .1) for i in range(12)], R_(70, 70, 200, 190, '#fff3c4', 6), K_([(170,70),(170,260)],5), K_([(70,165),(270,165)],5), G(R_(-60,-44,120,88,AM,5), 640, 130), G(papagaio('normal', False, False), 612, 88, .17), chao(900, 470, '#d9b98a'), O([(430,330),(470,296),(800,296),(838,330),(846,470,1),(424,470,1)], VD3, 5, 10), R_(470, 380, 330, 62, VDC, 4.4), K_([(635,380),(635,442)],4), R_(300, 300, 12, 176, '#7a4320', 4), O([(262,300,1),(350,300,1),(330,236,1),(282,236,1)], CO, 4.4, 3), R_(276, 466, 60, 12, '#7a4320', 4)]
def f_banca(): return [fundo(900, 560, VDC, '#e9f4d2', 450, 300), chao(900, 470, CIN), R_(150, 130, 600, 344, VD2, 5), O([(120,130,1),(780,130,1),(740,60,1),(160,60,1)], CO, 5, 2), *[O([(120+i*60,130,1),(150+i*60,130,1),(184+i*52.5,60,1),(160+i*52.5,60,1)], BR, 3, 2) for i in range(1, 11, 2)], R_(176, 156, 548, 160, '#3a2415', 4.4), *[G(J(R_(-34,-54,68,108,'#fffaf0',4), (f'<rect x="-30" y="-50" width="60" height="22" fill="{c}"/>', ''), R_(-24,-20,48,34,c,3), K_([(-22,28),(22,28)],3.4), K_([(-22,40),(10,40)],3.4)), 230+i*88, 236) for i, c in enumerate((AM, CO, AZ, VD3, AM, CO))], R_(140, 340, 620, 26, '#7a4320', 5)]
FUNDOS = {'rua': f_rua, 'balcao': f_balcao, 'quarto': f_quarto, 'onibus': f_onibus, 'loja': f_loja, 'casa': f_casa, 'banca': f_banca, 'raios-am': lambda: [fundo(900, 560, AM, AMC, 450, 300)], 'raios-az': lambda: [fundo(900, 560, AZ, '#7fb4e3', 450, 300)], 'raios-co': lambda: [fundo(900, 560, CO, COC, 450, 300)], 'raios-vd': lambda: [fundo(900, 560, VD3, VDC, 450, 300)]}
def fundo_(n): salva(FUNDOS[n](), 900, 560, f'fundos/{n}.webp', 1.1, 68, False)
def logo(s=150):
    a, b = 'PARROT', '.COPY'; wa, wb = largura(a, s, 4), largura(b, s, 4); w = int(wa+wb+60); o = []
    for i in range(12, 0, -1): o += [letreiro(a, 24+i, 164+i, s, '#1c1a1a', False, 4, 7), letreiro(b, 24+wa+i, 164+i, s, '#1c1a1a', False, 4, 7)]
    return [J(*o), letreiro(a, 24, 164, s, AM, False, 4, 7), letreiro(b, 24+wa, 164, s, CO, False, 4, 7)], w, 200
def capa(cel=False):
    w, h = (900, 1120) if cel else (1600, 900); p = h-150; o = [fundo(w, h, AM, AMC, w*(.5 if cel else .68), h*(.62 if cel else .5), 20)]
    xs = [(-30,200,300,CO,AZ),(180,160,210,AZC,VD2),(w-360,170,250,VD3,CO),(w-180,220,360,'#f5a892',AZ)] if cel else [(-30,190,300,CO,AZ),(170,160,220,AZC,VD2),(350,170,300,VD3,CO),(540,150,180,'#f5a892',AZ),(700,180,260,AZC,CO),(890,150,200,CO,VD2),(1050,170,280,VD3,AZ),(1230,170,210,AZC,CO),(1410,220,330,'#f5a892',VD2)]
    o += [predio(x, p-a, l, a+10, c, telha=t, lins=5) for x, l, a, c, t in xs]+[chao(w, p, CIN, 400)]
    return o, w, h
# ---------- selos: um estouro com um desenho dentro ----------
def estouro(cor, n=14, r=96, k=.78, cor2=None): q = [(math.cos(i*math.pi/n)*(r if i % 2 else r*k), math.sin(i*math.pi/n)*(r if i % 2 else r*k), 1) for i in range(2*n)]; return J(O(q, cor, 5, 2), *( [O([(x*.82, y*.82, 1) for x, y, _ in q], cor2, 3.4, 2)] if cor2 else []))
def ok_(): return N_(Lx([(-30,2,1),(-8,26,1),(34,-28,1)], '#000', 13, n=2))
def folha_(c='#fffaf0', k=3): return J(R_(-34,-44,68,88,c,4.4), *[K_([(-22,-24+i*18),(22 if i % 2 else 8,-24+i*18)],4) for i in range(k+1)])
def taca(): return J(O([(-34,-44,1),(34,-44,1),(26,4),(8,20),(8,30,1),(-8,30,1),(-8,20),(-26,4)], AM, 4.4), R_(-24,30,48,12,'#7a4320',4), N_(Lx([(-34,-36),(-52,-28),(-46,-4),(-26,0)], '#000', 5)+Lx([(34,-36),(52,-28),(46,-4),(26,0)], '#000', 5)))
def relogio(): return J(B_(0,0,40,40,BR,5), K_([(0,0),(0,-26)],5), K_([(0,0),(16,10)],5))
def alvo(): return J(B_(0,0,44,44,CO,4.4), B_(0,0,29,29,BR,3.4), B_(0,0,14,14,CO,3.4))
def raio_(): return O([(8,-50,1),(-30,8,1),(-4,8,1),(-12,50,1),(30,-12,1),(4,-12,1),(20,-50,1)], AM, 4.4, 2)
def cab(f, x, y, s): return recorte(G(f, x, y, s), '<circle cx="0" cy="0" r="62"/>', f'c{abs(hash((x,y,s)))%9999}')
def balao_ok(): return J(balao(0,-6,96,70,(-34,46),BR), G(ok_(), 0, -6, .62))
SELOS = {'primeira': (AM, lambda: balao_ok()), 'ato-1': (AZ, lambda: J(balao(0,-6,98,72,(-34,46),BR), *[B_(x,-6,6,6,'#1c1a1a',1) for x in (-22,0,22)])), 'ato-2': (VD3, lambda: G(folha_(), 0, 0, 1, -6)), 'ato-3': (CO, lambda: J(G(folha_(AZC), 12, 2, .9, 12), G(folha_(), -8, 0, .95, -6))), 'tira': (VD3, lambda: J(*[G(J(R_(-20,-34,40,68,BR,4), B_(0,-10,10,10,c,3), K_([(-10,16),(10,16)],3.4)), x, 0) for x, c in ((-44,AM),(0,CO),(44,AZ))])), 'tesoura': (AM, lambda: G(tesoura(), -6, 20, .95, 18)), 'transferir': (AZ, raio_), 'calibrado': (AM, alvo), 'revisao': (VD3, relogio), 'sequencia': (CO, lambda: J(*[G(J(R_(-18,-20,36,40,BR,4), R_(-18,-20,36,12,AZ,3.4)), x, y) for x, y in ((-40,14),(0,-6),(40,-26))])), 'projeto': (AM, taca), 'oficina': (AZ, lambda: G(lapis(), -11, 13, .78, 40))}
def selo_(n): c, f = SELOS[n]; salva(J(G(J(estouro(c, 14, 96, .8), G(f(), 0, 0, .92)), 100, 100)), 200, 200, f'selos/{n}.webp', 1.5, 82)
MESA = {'oficina': lambda: J(G(folha_(), -14, 6, 1.35, -8), G(lapis(), -6, -8, 1.0, 40)), 'revisao': lambda: J(G(relogio(), 0, 0, 1.6)), 'diario': lambda: J(G(J(R_(-46,-60,92,120,AZ,5), R_(-34,-48,68,40,'#fffaf0',4), K_([(-22,-34),(22,-34)],4), K_([(-22,-22),(8,-22)],4), R_(-46,-60,14,120,'#1d4f86',4)), 0, 0, 1, 6)), 'conquistas': lambda: G(taca(), 0, 4, 1.45), 'diagnostico': lambda: J(G(J(balao(0,-14,150,104,(-50,66),BR), letreiro('!?', 0, 14, 76, CO, contorno=3)), 0, 4)), 'certificado': lambda: J(R_(-74,-50,148,96,'#fffaf0',5), R_(-62,-38,124,72,'#fffaf0',2.6), K_([(-44,-18),(44,-18)],5), K_([(-32,0),(20,0)],4), G(estouro(CO, 10, 30, .78), 50, 34), G(ok_(), 50, 34, .34))}
def mesa_(n): salva(G(MESA[n](), 100, 100, 1), 200, 200, f'mesa/{n}.webp', 1.3, 82)
def miudos():
    w, h, esc = 480, 480, 1; r = np.ones((h, w, 3), np.float32)*hexa('#f7edd3'); r *= (1+(ruido((h, w), 2.2, 5, 3)-.5)*.05)[..., None]; r[:, -40:] = r[:, -40:]; grava(np.clip(r, 0, 1), str(IMG/'papel.webp'), None, 60)
    for i in range(3):  # moldura de nanquim, em 9 partes (border-image)
        rr = random.Random(20+i); f = lambda a: [(a+rr.uniform(-1.6, 1.6)) for _ in range(9)]; W = 180
        def lado(m): a, b, c, e = f(m), f(W-m), f(W-m), f(m); k = [m+(W-2*m)*j/8 for j in range(9)]; return [(x, y) for x, y in zip(k, a)]+[(x, y) for x, y in zip(b, k)]+[(x, y) for x, y in zip(k[::-1], c)]+[(x, y) for x, y in zip(e, k[::-1])]
        g = lambda L: 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x, y in L)+'Z'; (IMG/f'moldura-{i+1}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{W}" viewBox="0 0 {W} {W}"><path fill="#1c1a1a" fill-rule="evenodd" d="{g(lado(2.4))}{g(lado(9.4))}"/></svg>\n')
    salva(J(G(estouro(AM, 16, 96, .74), 200, 120, 1.0) if 0 else O([(200+math.cos(i*math.pi/16)*(192 if i % 2 else 150), 120+math.sin(i*math.pi/16)*(112 if i % 2 else 84), 1) for i in range(32)], AM, 5, 2)), 400, 240, 'estouro.webp', 1.3, 78)
    cabec = lambda s: J(R_(6, 6, 244, 244, AM, 10), recorte(J((raios(128, 140, 400, 12, AMC, .1), ''), G(papagaio('normal', False, False), -58, -22, 1.0)), '<rect x="10" y="10" width="236" height="236"/>', 'fav'), N_(f'<rect x="8" y="8" width="240" height="240" fill="none" stroke="#000" stroke-width="12"/>'))
    for px, nome in ((512, 'icone-512.png'), (192, 'icone-192.png'), (180, 'apple-touch-icon.png'), (32, 'favicon-32.png')):
        r, _ = imprime(cabec(1), 256, 256, 2, seed=3, alfa=True); Image.fromarray((np.clip(r, 0, 1)*255).astype('uint8')).resize((px, px), Image.LANCZOS).save(IMG/nome, optimize=True)
    salva(J(G(J(estouro(CO, 18, 96, .88), B_(0,0,66,66,BR,4.4), G(papagaio('normal', False, False), -52, -44, .25)), 100, 100)), 200, 200, 'carimbo.webp', 1.6, 82)
def og():
    o, w, h = capa(); lg, lw, lh = logo(150); o = [J(*o), R_(1060, 722, 200, 92, '#a8612f', 5), K_([(1060,768),(1260,768)], 4), G(papagaio('feliz', True, False, 'aberta'), 930, 250, 1.1), G(cutia('feliz'), 1290, 330, .98), G(J(*lg), 70, 130, .98), G(placa(0, 0, 'DIGA. CORTE. TESTE.', BR, 62, -2), 470, 420)]
    r, _ = imprime(J(*o), w, h, 1, seed=3, alfa=True); Image.fromarray((np.clip(r, 0, 1)*255).astype('uint8')).crop((0, 30, 1600, 870)).resize((1200, 630), Image.LANCZOS).save(IMG/'og.jpg', quality=84, optimize=True)
def trab(a):
    g, n = a
    if g == 'bichos': bicho_(n)
    elif g == 'retratos': retrato(n)
    elif g == 'fundos': fundo_(n)
    elif g == 'selos': selo_(n)
    elif g == 'mesa': mesa_(n)
    elif g == 'logo': o, w, h = logo(); salva(o, w, h, 'logo.webp', 1.7, 84); print('logo', w, h)
    elif g == 'capa': o, w, h = capa(n == 'cel'); salva(o, w, h, f'capa{"-cel" if n == "cel" else ""}.webp', 1, 66, False)
    else: globals()[g]()
if __name__ == '__main__':
    G_ = {'bichos': BICHOS, 'retratos': RETRATOS, 'fundos': FUNDOS, 'selos': SELOS, 'mesa': MESA, 'logo': [0], 'capa': ['lar', 'cel'], 'miudos': [0], 'og': [0]}
    with ProcessPoolExecutor() as p: list(p.map(trab, [(g, n) for g in (sys.argv[1:] or G_) for n in G_[g]]))
