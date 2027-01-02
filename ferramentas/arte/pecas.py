"""As outras peças: bichos soltos, cenários das tiras, letreiro, capa, selos, ícones, molduras e favicon.
Uso: python3 ferramentas/arte/pecas.py [grupos]; grupos: bichos retratos fundos logo capa selos mesa miudos og"""
import sys
from cenas import *
from PIL import Image
from bichos import _CM as _CMAP
def salva(o, w, h, nome, esc=1.5, q=80, alfa=True, seed=3):
    r, a = imprime(J(*o) if isinstance(o, list) else o, w, h, esc, seed=seed, alfa=True); p = IMG/nome; p.parent.mkdir(parents=True, exist_ok=True); grava(r, str(p), a if alfa else None, q)
def pov(a, b): return (a, b)
BICHOS = {'parrot': (lambda: papagaio('normal'), 420, 520), 'parrot-feliz': (lambda: papagaio('feliz'), 420, 520), 'parrot-pisca': (lambda: papagaio('pisca'), 420, 520), 'parrot-preocupa': (lambda: papagaio('preocupa'), 420, 520), 'parrot-voa': (lambda: G(papagaio('feliz', True, False, 'aberta'), 60, 24), 560, 560),
  **{f'lia-{m}': (lambda m=m: J(sombra(104, 438, 80, 8), G(cutia(m), 0, 4)), 330, 450) for m in ('feliz', 'neutra', 'confusa', 'susto', 'triste', 'brava')}, **{f'tatu-{m}': (lambda m=m: J(sombra(180, 438, 90, 8), G(tatu(m), 34, 4)), 376, 450) for m in ('normal', 'feliz', 'preocupa')}, **{f'garca-{m}': (lambda m=m: J(sombra(212, 512, 62, 8), G(garca(m), 20, 0)), 370, 526) for m in ('normal', 'feliz', 'severa')}}
def bicho_(n): f, w, h = BICHOS[n]; salva(f(), w, h, f'bichos/{n}.webp', 1.5, 82)
RETRATOS = {'parrot': ('parrot', AMC, AM, -8, -14, .8), 'parrot-feliz': ('parrot-feliz', AMC, AM, -8, -14, .8), 'parrot-preocupa': ('parrot-preocupa', COC, CO, -8, -14, .8), 'lia': ('lia-neutra', AZC, AZ, -52, -8, .86), 'lia-feliz': ('lia-feliz', AZC, AZ, -52, -8, .86), 'lia-confusa': ('lia-confusa', COC, CO, -52, -8, .86), 'tatu': ('tatu-normal', VDC, VD3, -66, -6, .86), 'garca': ('garca-normal', COC, CO, -6, -2, .86)}
def retrato(n):
    b, c1, c2, x, y, s = RETRATOS[n]; f = BICHOS[b][0]; w = 240; P = [(8,8,1),(232,8,1),(232,232,1),(8,232,1)]; forma = f'<path d="{d(curva(P, True, 2), True)}"/>'
    salva(J(recorte(J(fundo(w, w, c2, c1, 120, 130), G(f(), x, y, s)), forma, 'r'+n.replace('-', '')), N_(f'<path d="{d(curva(P, True, 30), True)}" fill="none" stroke="#000" stroke-width="7"/>')), w, w, f'retrato-{n}.webp', 1.1, 80)
# ---------- cenários das tiras (900 x 560, piso em y = 470) ----------
def janelas(x, y, n, w, h, cor, vao=16): return J(*[J(R_(x+i*(w+vao), y, w, h, cor, 4), K_([(x+i*(w+vao)+w/2, y),(x+i*(w+vao)+w/2, y+h)], 3)) for i in range(n)])
_RETO = R_; _ACASO = random.Random(5)
def RT(x, y, w, h, c, lw=3.4):
    """Retângulo à mão: cada canto sai um pouco do lugar e o lado faz barriga."""
    j = lambda k=min(3.4, h*.09+.4): _ACASO.uniform(-k, k); P = [(x+j(),y+j(),1),(x+w*.5,y+j()),(x+w+j(),y+j(),1),(x+w+j(),y+h*.5),(x+w+j(),y+h+j(),1),(x+w*.5,y+h+j()),(x+j(),y+h+j(),1),(x+j(),y+h*.5)]; return O(P, c, lw, 6)
def janelas(x, y, n, w, h, cor, vao=16): return J(*[RT(x+i*(w+vao), y, w, h, cor, 4) for i in range(n)])
def luz(P, c): return (F(P, c, n=2), '')
def planta(x, y, s=1): return G(J(*[O(tubo([(0,-30),(a*.5,-60-b*.4),(a,-60-b)], 5, 2), VD2, 2.6) for a, b in ((-34,14),(-16,40),(8,50),(28,26))], *[O([(a,-60-b),(a-15,-74-b),(a-4,-92-b,1),(a+11,-76-b)], VD, 3) for a, b in ((-34,14),(-16,40),(8,50),(28,26))], O([(-24,-32,1),(24,-32,1),(17,4,1),(-17,4,1)], CO, 4, 4), RT(-28,-40,56,12,CO,4)), x, y, s)
def f_rua(): return [fundo(900, 560, AZC, '#dff1fa', 450, 420), predio(-20, 170, 150, 320, CO, telha=AZ), predio(150, 230, 130, 260, AM, telha=VD2), predio(620, 200, 130, 290, VD3, telha=CO), predio(770, 130, 160, 360, '#f5a892', telha=AZ), chao(900, 458, CIN), luz([(-20,458,1),(900,458,1),(900,474,1),(-20,478,1)], '#b9b09d'), N_(Lx([(-20,518),(300,521),(920,517)], '#000', 3.4)), *[RT(60+i*190, 536, 90, 10, BR, 2.6) for i in range(5)], O([(470,466,1),(480,412),(512,396),(546,410),(560,466,1)], VD2, 4), L_([(498,452),(506,428),(514,452)],1,1,3)]
def f_balcao(): return [fundo(900, 560, '#dfe9c6'), *[luz([(i*110-20,0,1),(i*110+36,0,1),(i*110+34,470,1),(i*110-18,470,1)], '#cfdcae') for i in range(9)], RT(-20, 300, 940, 12, '#a8612f', 4), G(J(RT(-92,-36,184,72,AZ,5), letreiro('38', 0, 20, 58, '#fffaf0')), 440, 70, 1, -1.5), K_([(384,0),(384,34)],3.4), K_([(498,0),(498,32)],3.4), *[J(RT(40+i*94, 150, 76, 106, '#a8612f', 4), *[RT(50+i*94, 160+j*31, 56, 22, '#fffaf0', 3) for j in range(3)], *[K_([(58+i*94, 167+j*31),(92+i*94, 167+j*31)], 2.6) for j in range(3)]) for i in range(2)], J(B_(790,170,46,46,BR,5), K_([(790,170),(790,138)],5), K_([(790,170),(814,182)],5), *[K_([(790+38*math.cos(t),170+38*math.sin(t)),(790+32*math.cos(t),170+32*math.sin(t))],3) for t in np.arange(0, 6.28, math.pi/2)]), planta(660, 304, 1.05), chao(900, 470, '#e9d5a8'), luz([(-20,478,1),(900,478,1),(900,500,1),(-20,500,1)], '#cdb888'), RT(-30, 336, 960, 26, '#7a4320', 5), RT(-30, 362, 960, 116, '#a8612f', 5), *[RT(20+i*178, 382, 148, 74, '#8a4726', 4) for i in range(5)], *[L_([(34+i*178,402),(90+i*178,406),(154+i*178,401)],1,1,2.6) for i in range(5)], G(folha_('#fffaf0', 2), 180, 318, .62, 82), G(J(RT(-16,-20,32,24,CO,3.4), B_(0,-26,8,9,'#7a4320',3)), 560, 334)]
def f_quarto(): return [fundo(900, 560, '#33508a'), *[(F([(x,y-9,1),(x+4,y-3),(x+9,y,1),(x+4,y+3),(x,y+9,1),(x-4,y+3),(x-9,y,1),(x-4,y-3)], '#4467a8', n=3), '') for i in range(11) for j in range(5) for x, y in [(40+i*90+(j%2)*45, 40+j*90)]], RT(560, 60, 230, 210, '#16264a', 6), B_(720,130,34,34,AMC,4), *[(F([(x,y-6,1),(x+2,y-2,1),(x+6,y,1),(x+2,y+2,1),(x,y+6,1),(x-2,y+2,1),(x-6,y,1),(x-2,y-2,1)],'#fff7d8',n=2),'') for x,y in ((596,100),(640,160),(610,220),(730,230),(760,200))], K_([(675,60),(675,270)],5), K_([(560,165),(790,165)],5), *[O([(x,44,1),(x+62,44,1),(x+50*k,170),(x+58,292,1),(x-4,292,1)], CO, 4, 8) for x, k in ((520,.9),(776,1.1))], RT(500, 34, 356, 12, '#7a4320', 4), chao(900, 470, '#8a6a4f'), *[K_([(x,474),(x-20,560)],2.4) for x in range(60, 960, 120)], luz([(452,476,1),(560,476,1),(660,540,1),(380,540,1)], '#b08a5e'), O([(-30,360,1),(330,350),(380,392),(384,486,1),(-30,486,1)], CO, 5, 8), O([(-30,330,1),(90,322),(120,344),(104,378),(-30,386,1)], '#fffaf0', 4.4, 8), L_([(70,346),(88,352),(92,366)],1,1,3), K_([(140,392),(150,484)],3.4), K_([(260,384),(276,484)],3.4), L_([(150,370),(220,364),(300,372)],1,1,3), RT(452, 380, 110, 96, '#7a4320', 4.4), K_([(452,426),(562,426)],4), B_(507,404,6,6,AM,3), B_(507,450,6,6,AM,3), RT(472, 362, 66, 18, CO, 4), RT(480, 346, 54, 16, AZ, 4)]
def f_onibus():
    def banco(x): return J(RT(x+12, 430, 10, 44, '#9aa3ad', 3.4), RT(x+76, 430, 10, 44, '#9aa3ad', 3.4), O([(x-6,304,1),(x+16,300),(x+26,312,1),(x+32,404,1),(x+4,410,1)], '#1d4f86', 4.4, 6), O([(x+2,404,1),(x+98,400,1),(x+106,414),(x+98,430,1),(x+6,432,1)], AZ, 4.4, 6), L_([(x+40,412),(x+70,410),(x+92,412)],1,1,2.6), N_(Lx([(x-2,308),(x+6,288),(x+22,300)], '#000', 9)), (Lx([(x-2,308),(x+6,288),(x+22,300)], '#c9ced6', 4), ''), N_(Lx([(x-2,308),(x+6,288),(x+22,300)], '#fff', 4)))
    return [fundo(900, 560, '#f2c84b'), janelas(30, 90, 4, 196, 180, AZC, 18), *[(x[0], x[1]) for x in (predio(70, 196, 70, 72, '#a9cbe0', cols=2, lins=2), predio(290, 176, 80, 92, '#a9cbe0', cols=2, lins=2), predio(500, 200, 60, 68, '#a9cbe0', cols=2, lins=1), predio(740, 180, 80, 88, '#a9cbe0', cols=2, lins=2))], *[L_([(x,y),(x+34,y-38)],2,2,4,) for x, y in ((50,170),(262,160),(476,172),(690,166))], RT(-20, 34, 940, 16, '#9aa3ad', 4), *[J(O([(x-5,46,1),(x+5,46,1),(x+4,82,1),(x-4,82,1)], '#5b6470', 3, 2), N_(Lx([(x-16,104,1),(x+16,104,1),(x,80,1)], '#000', 11, fechada=True, n=2)), (Lx([(x-16,104,1),(x+16,104,1),(x,80,1)], CO, 6, fechada=True, n=2), ''), N_(Lx([(x-16,104,1),(x+16,104,1),(x,80,1)], '#fff', 5.5, fechada=True, n=2))) for x in (236, 450, 664)], RT(-20, 292, 940, 14, '#c9a032', 4), chao(900, 470, '#8f97a3'), luz([(-20,472,1),(900,472,1),(900,488,1),(-20,488,1)], '#737b87'), *[banco(x) for x in (40, 190, 640, 790)], RT(566, 50, 12, 424, '#c9ced6', 4)]
def f_loja(): return [fundo(900, 560, '#fbd9c9'), *[luz([(20,146+j*110,1),(880,146+j*110,1),(860,160+j*110,1),(40,160+j*110,1)], '#e9b7a4') for j in range(3)], *[J(RT(40, 130+j*110, 820, 14, '#7a4320', 4), *[O([(x,144+j*110,1),(x+26,144+j*110,1),(x,172+j*110,1)], '#7a4320', 3, 2) for x in (70, 800)], *[G([lambda c: J(RT(-26,-60,52,60,c,4), K_([(-14,-38),(14,-38)],3.4), K_([(-14,-26),(6,-26)],3.4)), lambda c: J(O([(-15,0,1),(15,0,1),(17,-34),(7,-48,1),(7,-62,1),(-7,-62,1),(-7,-48,1),(-17,-34)],c,4), RT(-16,-30,32,16,'#fffaf0',3)), lambda c: J(O([(-24,0,1),(24,0,1),(26,-40,1),(-26,-40,1)],c,4,3), RT(-29,-50,58,12,'#fffaf0',3.4))][(i+2*j) % 3]((AM,AZ,VD3,CO,'#fffaf0')[(i*2+j) % 5]), 90+i*80, 130+j*110, 1+.12*((i+j) % 3)) for i in range(10) if (i*3+j) % 7]) for j in range(3)], chao(900, 470, CIN), luz([(-20,472,1),(900,472,1),(900,486,1),(-20,486,1)], '#b9b09d'), *[O([(i*100-10,-10,1),(i*100+50,-10,1),(i*100+46,40,1),(i*100-6,40,1)], CO if i % 2 else '#fffaf0', 3.4, 2) for i in range(10)], N_(Lx([(-20,42),(300,45),(920,41)], '#000', 5))]
def f_casa(): return [fundo(900, 560, '#cfe3ee'), *[luz([(i*80-10,0,1),(i*80+20,0,1),(i*80+19,470,1),(i*80-9,470,1)], '#c0d8e6') for i in range(12)], RT(70, 70, 200, 190, '#fff3c4', 6), predio(96, 176, 60, 82, '#f5d9a0', cols=2, lins=2), K_([(170,70),(170,260)],5), K_([(70,165),(270,165)],5), *[O([(x,54,1),(x+54,54,1),(x+44,160),(x+50,284,1),(x-6,284,1)], AM, 4, 8) for x in (40, 250)], RT(20, 44, 304, 12, '#7a4320', 4), G(RT(-60,-44,120,88,AM,5), 640, 130, 1, 2), G(grosso(papagaio('normal', False, False), 2.4), 612, 88, .17), RT(-20, 446, 940, 22, '#fffaf0', 4), chao(900, 470, '#d9b98a'), O([(360,500),(620,486),(880,500),(900,530),(620,544),(340,530)], CO, 4), O([(410,505),(620,496),(840,505),(850,522),(620,532),(396,522)], COC, 3), luz([(420,470,1),(860,470,1),(872,484,1),(408,484,1)], '#b8966a'), O([(430,330),(470,296),(800,296),(838,330),(846,474,1),(424,474,1)], VD3, 5, 10), RT(470, 380, 330, 62, VDC, 4.4), K_([(635,380),(635,442)],4), L_([(486,324),(630,318),(786,324)],1,1,3), G(RT(-34,-30,68,60,AM,4), 760, 356, 1, 12), RT(330, 300, 12, 176, '#7a4320', 4), O([(292,300,1),(380,300,1),(360,236,1),(312,236,1)], CO, 4.4, 3), RT(306, 466, 60, 12, '#7a4320', 4)]
def f_banca(): return [fundo(900, 560, VDC, '#e9f4d2', 450, 300), chao(900, 470, CIN), luz([(120,478,1),(800,478,1),(830,498,1),(110,498,1)], '#b9b09d'), RT(150, 130, 600, 350, VD2, 5), O([(120,130,1),(780,130,1),(740,60,1),(160,60,1)], CO, 5, 2), *[O([(120+i*60,130,1),(150+i*60,130,1),(184+i*52.5,60,1),(160+i*52.5,60,1)], BR, 3, 2) for i in range(1, 11, 2)], RT(176, 156, 548, 160, '#3a2415', 4.4), *[G(J(RT(-34,-54,68,108,'#fffaf0',4), (f'<rect x="-30" y="-50" width="60" height="22" fill="{c}"/>', ''), RT(-24,-20,48,34,c,3), K_([(-22,28),(22,28)],3.4), K_([(-22,40),(10,40)],3.4)), 230+i*88, 236, 1, (i*37 % 5)-2) for i, c in enumerate((AM, CO, AZ, VD3, AM, CO))], RT(140, 340, 620, 26, '#7a4320', 5), *[RT(180+i*190, 386, 160, 74, '#256b35', 4) for i in range(3)]]
def piso(c): return J(chao(900, 470, c), luz([(-20,474,1),(900,474,1),(900,486,1),(-20,486,1)], '#00000022'))
FUNDOS = {'rua': f_rua, 'balcao': f_balcao, 'quarto': f_quarto, 'onibus': f_onibus, 'loja': f_loja, 'casa': f_casa, 'banca': f_banca, 'raios-am': lambda: [fundo(900, 560, AM, AMC, 450, 300), piso(CR)], 'raios-az': lambda: [fundo(900, 560, AZ, '#7fb4e3', 450, 300), piso(CR)], 'raios-co': lambda: [fundo(900, 560, CO, COC, 450, 300), piso(CR)], 'raios-vd': lambda: [fundo(900, 560, VD3, VDC, 450, 300), piso(CR)]}
def fundo_(n): salva(FUNDOS[n](), 900, 560, f'fundos/{n}.webp', 1.1, 68, False)
def logo(s=150):
    a, b = 'PARROT', '.COPY'; wa, wb = largura(a, s, 4), largura(b, s, 4); w = int(wa+wb+60); o = []
    for i in range(12, 0, -1): o += [letreiro(a, 24+i, 164+i, s, '#1c1a1a', False, 4, 7), letreiro(b, 24+wa+i, 164+i, s, '#1c1a1a', False, 4, 7)]
    return [J(*o), letreiro(a, 24, 164, s, AM, False, 4, 7), letreiro(b, 24+wa, 164, s, CO, False, 4, 7)], w, 200
def capa(cel=False):
    w, h = (900, 1120) if cel else (1600, 900); p = h-150; o = [fundo(w, h, AM, AMC, w*(.5 if cel else .68), h*(.62 if cel else .5), 20)]
    xs = [(-30,200,300,CO,AZ),(180,160,210,AZC,VD2),(w-180,220,235,'#f5a892',AZ),(w-360,200,300,VD3,CO)] if cel else [(-30,190,300,CO,AZ),(170,160,220,AZC,VD2),(350,170,300,VD3,CO),(540,150,180,'#f5a892',AZ),(700,180,260,AZC,CO),(890,150,200,CO,VD2),(1050,170,280,VD3,AZ),(1230,170,210,AZC,CO),(1410,220,330,'#f5a892',VD2)]
    o += [predio(x, p-a, l, a+10, c, telha=t, lins=5) for x, l, a, c, t in xs]+[chao(w, p, CIN, 400)]
    return o, w, h
# ---------- o final da tira: três poses por emoção (460 x 520, piso em y = 500) ----------
def marca(m, x, y, s=90, c=AM, r=0): return letreiro(m, x, y, s, c, contorno=6, r=r)
def raio_d(x, y, r0, r1, angs, e=6): return N_(''.join(afina([(x+r0*math.cos(math.radians(a)), y+r0*math.sin(math.radians(a))), (x+r1*math.cos(math.radians(a)), y+r1*math.sin(math.radians(a)))], e, 2, '#000', e, n=2) for a in angs))
def rabisco(x, y, r=26): return L_([(x+r*k/40*math.cos(k*.9), y+r*k/40*math.sin(k*.9)*.75) for k in range(2, 42)], 3, 4, 4)
def rolo_(x, y): return J(O([(x-30,y-6,1),(x+34,y-10,1),(x+36,y+110),(x+20,y+190),(x+60,y+236),(x+130,y+232,1),(x+128,y+262,1),(x+44,y+266),(x-22,y+214),(x-32,y+120)], BR, 4, 8), *[K_([(x-18,y+14+i*18),(x+(22 if i % 3 else 8),y+12+i*18)], 3) for i in range(9)], K_([(x+40,y+248),(x+110,y+246)], 3))
L_A = lambda hum, pose, x=40, y=62, r=0, **k: G(cutia(hum, False, pose, **k), x, y, 1, r)
T_A = lambda hum, pose, x=52, y=62, r=0: G(tatu(hum, pose is None, pose), x, y, 1, r)
V_A = lambda hum, tes, x=70, y=-14, r=0: G(garca(hum, tes), x, y, 1, r)
so = lambda x=150, a=84: sombra(x, 503, a, 9)
conf = lambda s, x0=20, x1=440, y0=14, y1=190, n=16: J(*[G(O([(-9,-5,1),(9,-6,1),(8,6,1),(-9,5,1)], (AM, CO, VD3, AZ)[i % 4], 2.4, 2), x, y, 1.1, r_) for i, (x, y, r_) in enumerate((random.Random(s+i).uniform(x0, x1), random.Random(s*7+i).uniform(y0, y1), random.Random(s*13+i).uniform(0, 180)) for i in range(n))])
FINAIS = {
 'lia-feliz-1': lambda: J(conf(3), so(150, 60), L_A('feliz', 'alto', 40, 34, -4), raio_d(150, 490, 76, 104, (160, 178, 2, 20), 6)),
 'lia-feliz-2': lambda: J(so(), L_A('feliz', 'celular', tela_ok=True), raio_d(300, 288, 62, 88, (-70, -38, -6, 26), 6)),
 'lia-feliz-3': lambda: J(so(170), *[K_([(18, y), (18+w, y)], 5) for y, w in ((262, 62), (300, 40), (338, 56))], L_A('feliz', 'aponta', 66, 62, 5)),
 'lia-confusa-1': lambda: J(so(), L_A('confusa', 'boca'), marca('?', 378, 130, 120, AM, 8)),
 'lia-confusa-2': lambda: J(so(), L_A('confusa', 'celular', r=3), marca('?', 340, 110, 84, AM, -8), marca('?', 400, 160, 60, CO, 12)),
 'lia-confusa-3': lambda: J(so(), L_A('confusa', 'alto', r=-3), rabisco(376, 90, 40)),
 'lia-neutra-1': lambda: J(so(), sombra(350, 503, 80, 7), rolo_(296, 236), L_A('neutra', 'guarda', -4)),
 'lia-neutra-2': lambda: J(so(), L_A('neutra', 'baixo', r=4), marca('Z', 360, 150, 54, BR, 6), marca('Z', 400, 100, 72, BR, 10)),
 'lia-neutra-3': lambda: J(so(), L_A('neutra', 'celular'), G(relogio(), 380, 96, 1.15, 6)),
 'lia-susto-1': lambda: J(so(150, 56), L_A('susto', 'alto', 40, 30, -6), marca('!', 384, 120, 130, CO, 10), raio_d(232, 150, 128, 156, (-150, -128, -106, -84, -62), 6)),
 'lia-susto-2': lambda: J(so(), L_A('susto', 'boca'), suor(380, 110, -30), suor(412, 152, -40), suor(360, 66, -18)),
 'lia-susto-3': lambda: J(so(150, 62), L_A('susto', 'guarda', 30, 42, -3), G(celular_(), 392, 420, .9, 64), raio_d(392, 420, 58, 80, (-140, -110, -80, -50), 5), marca('!', 372, 110, 96, CO, 8)),
 'lia-brava-1': lambda: J(so(), L_A('brava', 'aponta', r=3), marca('#!', 372, 116, 78, CO, 6)),
 'lia-brava-2': lambda: J(so(), L_A('brava', 'celular'), G(raio_(), 380, 96, 1.05, 14), G(raio_(), 426, 150, .7, 30)),
 'lia-brava-3': lambda: J(so(), L_A('brava', 'baixo', r=5), rabisco(372, 104, 42), raio_d(372, 104, 56, 76, (-150, -90, -30), 6)),
 'tatu-feliz-1': lambda: J(conf(5), so(200, 92), T_A('feliz', 'alto', r=-3)), 'tatu-feliz-2': lambda: J(so(200, 92), T_A('feliz', None), raio_d(362, 350, 54, 78, (-40, -10, 20), 6)), 'tatu-feliz-3': lambda: J(so(200, 92), T_A('feliz', 'mesa', r=4), G(folha_(), 356, 322, .95, 8)),
 'tatu-preocupa-1': lambda: J(so(200, 92), T_A('preocupa', 'alto', r=-3), marca('?', 400, 120, 100, AM, 8)), 'tatu-preocupa-2': lambda: J(so(200, 92), T_A('preocupa', 'mesa'), rabisco(390, 110, 38)), 'tatu-preocupa-3': lambda: J(so(200, 92), T_A('preocupa', None, r=3), marca('!', 410, 130, 104, CO, 10)),
 'tatu-normal-1': lambda: J(so(200, 92), T_A('normal', 'mesa'), G(relogio(), 392, 96, 1.1, 6)), 'tatu-normal-2': lambda: J(so(200, 92), sombra(390, 503, 60, 7), rolo_(330, 236), T_A('normal', 'mesa', 20)), 'tatu-normal-3': lambda: J(so(200, 92), T_A('normal', 'alto', r=3), marca('Z', 400, 130, 66, BR, 8)),
 'garca-feliz-1': lambda: J(conf(8, 250, 440, 20, 200), so(264, 62), V_A('feliz', True)), 'garca-feliz-2': lambda: J(so(264, 62), V_A('feliz', False, r=-3), raio_d(86, 110, 30, 54, (120, 155, 190, 225), 6)), 'garca-feliz-3': lambda: J(so(264, 62), V_A('feliz', True, r=3), G(J(R_(-44,-56,88,112,BR,4.4), G(ok_(), 0, 0, .9)), 60, 146, .96, -5)),
 'garca-severa-1': lambda: J(so(264, 62), V_A('severa', True), marca('?', 66, 250, 110, AM, -8)), 'garca-severa-2': lambda: J(so(264, 62), V_A('severa', True, r=-3), marca('!', 64, 250, 120, CO, -8)), 'garca-severa-3': lambda: J(so(264, 62), V_A('severa', False, r=3), G(J(R_(-44,-56,88,112,BR,4.4), N_(Lx([(-24,-28,1),(24,28,1)], '#000', 12, n=2)+Lx([(24,-28,1),(-24,28,1)], '#000', 12, n=2))), 60, 146, .96, -5)),
 'garca-normal-1': lambda: J(so(264, 62), V_A('normal', True), G(relogio(), 70, 240, 1.1, -6)), 'garca-normal-2': lambda: J(so(264, 62), sombra(90, 503, 60, 7), rolo_(40, 232), V_A('normal', False, 84)), 'garca-normal-3': lambda: J(so(264, 62), V_A('normal', True, r=3), marca('Z', 70, 230, 60, BR, -8))}
def final_(n): salva(FINAIS[n](), 460, 520, f'finais/{n}.webp', 1.15, 76)
# ---------- haste do poleiro e as vinhetas das telas de leitura ----------
def haste_(): salva(J(R_(56, 0, 18, 96, '#7a4320', 4), O([(20,118,1),(32,92,1),(98,92,1),(110,118,1)], '#7a4320', 4.4, 2)), 130, 122, 'haste.webp', 1.5, 82)
def ponto_(): salva(G(J(O([(0,-34),(34,0),(0,34),(-34,0)], AZ, 5), R_(-20,-16,40,26,AM,3.4), R_(-15,-11,13,11,'#fffaf0',2.2), R_(2,-11,13,11,'#fffaf0',2.2), B_(-10,12,5,5,'#1c1a1a',2), B_(10,12,5,5,'#1c1a1a',2)), 42, 40), 84, 80, 'ponto.webp', 1, 84)
def v_fontes(): return [fundo(1100, 340, AZC, '#e4f4fb', 300, 200, 18), chao(1100, 282, CR), sombra(770, 306, 190), *[J(R_(600+(i*23 % 17)-8, 268-i*26, 190, 26, c, 4), R_(612+(i*23 % 17)-8, 275-i*26, 60, 11, BR, 2.4)) for i, c in enumerate((CO, AZ))], R_(842, 176, 130, 118, '#fffaf0', 5), R_(856, 190, 102, 26, CO, 3), *[K_([(856, 232+i*14),(956-(i % 2)*26, 232+i*14)], 3.4) for i in range(4)], G(grosso(papagaio('normal', True, False), 1.5), 604, 30, .48), sombra(150, 314, 66), C_(56, 30, .64, 'neutra', False, 'aponta'), G(J(R_(-5,26,10,80,'#7a4320',3.4), B_(0,0,32,32,'#e4f4fb',6), L_([(-14,-10),(-4,-18)],2,2,4)), 318, 130, 1.1, 200), sombra(420, 314, 44, 7), V_(360, 6, .595, 'normal')]
def v_parecer(): return [fundo(1100, 340, CO, COC, 520, 220, 18), chao(1100, 282, CR), sombra(176, 314, 62), vira(grosso(garca('severa', False), PESO/.585), 300, 12, .585), G(J(R_(-96,-118,192,236,'#fffaf0',5), R_(-78,-100,156,44,AZC,3.4), *[K_([(-78,-36+i*22),(78-(i*37 % 60),-36+i*22)], 4) for i in range(6)], N_(Lx([(-90,-18),(-60,-30),(20,-26),(88,-16),(60,-2),(-40,-4),(-90,-18)], '#b92a1a', 5))), 470, 168, 1, -4), (Lx([(374,150),(404,138),(484,142),(552,152),(524,166),(424,164),(374,150)], CO, 6), ''), sombra(800, 314, 92), G(grosso(papagaio('normal', True, False), 1.5), 826, 24, .5), R_(800, 246, 200, 18, '#a8612f', 4.4), R_(890, 264, 20, 44, '#7a4320', 4), sombra(690, 314, 66), C_(596, 30, .64, 'feliz', False, 'boca')]
def v_aulas(): return [fundo(1100, 340, VD3, VDC, 560, 200, 18), chao(1100, 282, CR), R_(330, 34, 440, 218, '#7a4320', 5), R_(346, 50, 408, 186, '#23503a', 4), letreiro('OK', 446, 178, 104, '#fffaf0', contorno=2), N_(Lx([(368,146),(528,136)], '#fff', 10)), (Lx([(368,146),(528,136)], CO, 10), ''), balao(640, 122, 176, 104, (586, 212), BR), *[K_([(580, 102+i*20),(700-i*26, 101+i*20)], 5) for i in range(3)], G(ok_(), 704, 160, .62), R_(380, 236, 14, 66, '#7a4320', 4), R_(706, 236, 14, 66, '#7a4320', 4), sombra(200, 314, 70), C_(96, 30, .64, 'feliz', False, 'aponta'), sombra(880, 314, 76), vira(grosso(tatu('normal', False, 'mesa'), PESO/.62), 1010, 40, .62)]
def K2(P): return Lx([p+(1,) for p in P], '#fffaf0', 6, n=2), N_(Lx([p+(1,) for p in P], '#fff', 6, n=2))[1]
VINHETAS = {'fontes': v_fontes, 'parecer': v_parecer, 'aulas': v_aulas}
def vinheta_(n):
    P = [(6,16,1),(1094,6,1),(1086,334,1),(14,326,1)]; forma = f'<path d="{d(curva(P, True, 2), True)}"/>'
    salva(J((f'<path d="{d(curva(P, True, 2), True)}" fill="{CR}"/>', ''), recorte(J(*VINHETAS[n]()), forma, 'v'+n), N_(f'<path d="{d(curva(P, True, 30), True)}" fill="none" stroke="#000" stroke-width="7"/>')), 1100, 340, f'vinheta-{n}.webp', 1.5, 78)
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
def base(f, c):
    if f == 'estouro': return estouro(c, 14, 94, .8)
    if f == 'onda': return J(O([((94 if i % 2 else 82)*math.cos(i*math.pi/11), (94 if i % 2 else 82)*math.sin(i*math.pi/11)) for i in range(22)], c, 5), N_(anel(0, 0, 72, '#000', 2.6)))
    if f == 'quadro': return J(G(R_(-82,-74,164,148,'#1c1a1a',4), 5, 7, 1, -4), G(R_(-82,-74,164,148,c,6), 0, 0, 1, -4))
    return O([(-80,-76,1),(-40,-84),(0,-76,1),(40,-84),(80,-76,1),(84,0),(54,58),(0,92,1),(-54,58),(-84,0)], c, 6)  # escudo
SELOS = {'primeira': ('estouro', CO, balao_ok), 'ato-1': ('quadro', AZ, lambda: J(balao(0,-6,98,72,(-34,46),BR), *[N_(el(x,-6,6.5,6.5)) for x in (-22,0,22)])), 'ato-2': ('quadro', VD3, lambda: G(folha_(), 0, 0, 1, -6)), 'ato-3': ('quadro', CO, lambda: J(G(folha_(AZC), 14, 2, .9, 12), G(folha_(), -8, 0, .95, -6))), 'tira': ('onda', VD3, lambda: G(J(*[G(J(R_(-20,-34,40,68,BR,4), B_(0,-10,10,10,c,3), K_([(-10,16),(10,16)],3.4)), x, 0) for x, c in ((-44,AM),(0,CO),(44,AZ))]), 0, 0, .9)), 'tesoura': ('escudo', AM, lambda: G(tesoura(), -8, 26, .78, 18)), 'transferir': ('estouro', AZ, raio_), 'calibrado': ('escudo', AZC, alvo), 'revisao': ('onda', CO, relogio), 'sequencia': ('onda', AM, lambda: J(*[G(J(R_(-18,-20,36,40,BR,4), R_(-18,-20,36,12,AZ,3.4)), x, y) for x, y in ((-38,18),(0,0),(38,-18))])), 'projeto': ('escudo', AZ, lambda: G(taca(), 0, 2, 1)), 'oficina': ('onda', AZC, lambda: G(lapis(), -8, 10, .62, 40))}
def selo_(n): f, c, d_ = SELOS[n]; salva(G(J(base(f, c), G(d_(), 0, 0, .92)), 100, 100), 200, 200, f'selos/{n}.webp', 1.5, 82)
MESA = {'lapis': lambda: G(lapis(), 14, 16, .86, 44), 'oficina': lambda: J(G(folha_(), -10, 12, 1.25, -8), G(lapis(), 0, 2, .82, 40)), 'revisao': lambda: J(G(relogio(), 0, 0, 1.6)), 'diario': lambda: J(G(J(R_(-46,-60,92,120,AZ,5), R_(-34,-48,68,40,'#fffaf0',4), K_([(-22,-34),(22,-34)],4), K_([(-22,-22),(8,-22)],4), R_(-46,-60,14,120,'#1d4f86',4)), 0, 0, 1, 6)), 'conquistas': lambda: G(taca(), 0, 4, 1.45), 'diagnostico': lambda: J(G(J(balao(0,-14,150,104,(-50,66),BR), letreiro('!?', 0, 14, 76, CO, contorno=3)), 0, 4)), 'certificado': lambda: J(R_(-74,-50,148,96,'#fffaf0',5), R_(-62,-38,124,72,'#fffaf0',2.6), K_([(-44,-18),(44,-18)],5), K_([(-32,0),(20,0)],4), G(estouro(CO, 10, 30, .78), 50, 34), G(ok_(), 50, 34, .34))}
def mesa_(n): salva(G(MESA[n](), 100, 100, 1), 200, 200, f'mesa/{n}.webp', 1.3, 82)
def miudos():
    w, h, esc = 480, 480, 1; r = np.ones((h, w, 3), np.float32)*hexa('#f7edd3'); r *= (1+(ruido((h, w), 2.2, 5, 3)-.5)*.05)[..., None]; r[:, -40:] = r[:, -40:]; grava(np.clip(r, 0, 1), str(IMG/'papel.webp'), None, 60)
    for i in range(3):  # moldura de nanquim, em 9 partes (border-image)
        rr = random.Random(20+i); f = lambda a: [(a+rr.uniform(-1.6, 1.6)) for _ in range(9)]; W = 180
        def lado(m): a, b, c, e = f(m), f(W-m), f(W-m), f(m); k = [m+(W-2*m)*j/8 for j in range(9)]; return [(x, y) for x, y in zip(k, a)]+[(x, y) for x, y in zip(b, k)]+[(x, y) for x, y in zip(k[::-1], c)]+[(x, y) for x, y in zip(e, k[::-1])]
        g = lambda L: 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x, y in L)+'Z'; (IMG/f'moldura-{i+1}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{W}" viewBox="0 0 {W} {W}"><path fill="#1c1a1a" fill-rule="evenodd" d="{g(lado(2.4))}{g(lado(9.4))}"/></svg>\n')
    W = 200; rr = random.Random(8)
    def anelado(pts, e): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{W}" viewBox="0 0 {W} {W}"><path fill="#fff" d="{d(pts, True)}"/><path fill="none" stroke="#1c1a1a" stroke-linejoin="round" stroke-width="{e}" d="{d(pts, True)}"/><path fill="none" stroke="#1c1a1a" stroke-width="{e*.55:.1f}" d="{d(pts+np.array([e*.3, e*.42]), True)}"/></svg>\n'
    def caixa(m, r, n, f):
        q = [(x, y, 1) for x, y in ((m+r,m),(W-m-r,m),(W-m,m+r),(W-m,W-m-r),(W-m-r,W-m),(m+r,W-m),(m,W-m-r),(m,m+r))]; c = []
        for i in range(8):
            a, b = np.array(q[i][:2]), np.array(q[(i+1) % 8][:2]); cen = np.array(((W-m-r,m+r),(W-m-r,W-m-r),(m+r,W-m-r),(m+r,m+r))[i//2])
            for k in range(n if i % 2 == 0 else n//2):
                t = k/(n if i % 2 == 0 else n//2); z = a+(b-a)*t
                if i % 2: z = cen+(z-cen)/np.linalg.norm(z-cen)*r
                c.append(z)
        c = np.array(c); nrm = np.roll(c, -1, 0)-np.roll(c, 1, 0); nrm = np.c_[nrm[:, 1], -nrm[:, 0]]/np.linalg.norm(nrm, axis=1)[:, None]; return c+nrm*np.array([f(i) for i in range(len(c))])[:, None]
    suav = lambda c: curva([tuple(z) for z in c], True, 5)
    for nome, dd, e in (('normal', suav(caixa(12, 40, 6, lambda i: rr.uniform(-1.8, 1.8))), 7), ('treme', suav(caixa(15, 38, 10, lambda i: 4 if i % 2 else -4)), 6), ('grito', caixa(20, 26, 10, lambda i: 14 if i % 2 else -5), 7), ('macio', suav(caixa(10, 58, 6, lambda i: rr.uniform(-1, 1))), 6)): (IMG/f'balao-{nome}.svg').write_text(anelado(dd, e))
    salva(J(G(estouro(AM, 16, 96, .74), 200, 120, 1.0) if 0 else O([(200+math.cos(i*math.pi/16)*(192 if i % 2 else 150), 120+math.sin(i*math.pi/16)*(112 if i % 2 else 84), 1) for i in range(32)], AM, 5, 2)), 400, 240, 'estouro.webp', 1.3, 78)
    cabec = lambda s: J(R_(6, 6, 244, 244, AM, 10), recorte(J((raios(128, 140, 400, 12, AMC, .1), ''), G(papagaio('normal', False, False), -58, -22, 1.0)), '<rect x="10" y="10" width="236" height="236"/>', 'fav'), N_(f'<rect x="8" y="8" width="240" height="240" fill="none" stroke="#000" stroke-width="12"/>'))
    for px, nome in ((512, 'icone-512.png'), (192, 'icone-192.png'), (180, 'apple-touch-icon.png'), (32, 'favicon-32.png')):
        r, _ = imprime(cabec(1), 256, 256, 2, seed=3, alfa=True); Image.fromarray((np.clip(r, 0, 1)*255).astype('uint8')).resize((px, px), Image.LANCZOS).save(IMG/nome, optimize=True)
    salva(J(G(J(estouro(CO, 18, 96, .88), B_(0,0,68,68,AZC,4.4), recorte(G(grosso(papagaio('normal', False, False), 1.5), -92, -56, .5), '<circle cx="0" cy="0" r="66"/>', 'car'), N_(anel(0,0,68,'#000',4.4))), 100, 100)), 200, 200, 'carimbo.webp', 1.6, 82)
def og():
    o, w, h = capa(); lg, lw, lh = logo(150); o = [J(*o), R_(1060, 722, 200, 92, '#a8612f', 5), K_([(1060,768),(1260,768)], 4), G(papagaio('feliz', True, False, 'aberta'), 930, 250, 1.1), G(cutia('feliz'), 1290, 330, .98), G(J(*lg), 70, 130, .98), G(placa(0, 0, 'DIGA. CORTE. TESTE.', BR, 62, -2), 470, 420)]
    r, _ = imprime(J(*o), w, h, 1, seed=3, alfa=True); Image.fromarray((np.clip(r, 0, 1)*255).astype('uint8')).crop((0, 30, 1600, 870)).resize((1200, 630), Image.LANCZOS).save(IMG/'og.jpg', quality=84, optimize=True)
def trab(a):
    g, n = a
    if g == 'bichos': bicho_(n)
    elif g == 'retratos': retrato(n)
    elif g == 'fundos': fundo_(n)
    elif g == 'selos': selo_(n)
    elif g == 'finais': final_(n)
    elif g == 'haste': haste_(); ponto_()
    elif g == 'vinhetas': vinheta_(n)
    elif g == 'mesa': mesa_(n)
    elif g == 'logo': o, w, h = logo(); salva(o, w, h, 'logo.webp', 1.7, 84); print('logo', w, h)
    elif g == 'capa': o, w, h = capa(n == 'cel'); salva(o, w, h, f'capa{"-cel" if n == "cel" else ""}.webp', 1, 66, False)
    else: globals()[g]()
if __name__ == '__main__':
    G_ = {'bichos': BICHOS, 'retratos': RETRATOS, 'fundos': FUNDOS, 'selos': SELOS, 'finais': FINAIS, 'haste': [0], 'vinhetas': VINHETAS, 'mesa': MESA, 'logo': [0], 'capa': ['lar', 'cel'], 'miudos': [0], 'og': [0]}
    with ProcessPoolExecutor() as p: list(p.map(trab, [(g, n) for g in (sys.argv[1:] or G_) for n in G_[g]]))
