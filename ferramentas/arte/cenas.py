"""As dez cenas do mapa, uma por mundo, em três estados: a lápis (fechado), em tinta preta (em andamento) e em cores (pronto).
Uso: python3 ferramentas/arte/cenas.py [números]; sem números, faz todas."""
import sys
from bichos import *
from skimage.morphology import skeletonize
from concurrent.futures import ProcessPoolExecutor
IMG = Path(__file__).resolve().parents[2]/'img'
AZC, VDC, COC, AMC, CIN, NOITE = '#bfe3f5', '#cfe8b4', '#fbc7b6', '#fde9a2', '#d9d2c2', '#28406e'
def fundo(w, h, cor, raio=None, cx=None, cy=None, n=14): return S_([(-40,-40,1),(w+40,-40,1),(w+40,h+40,1),(-40,h+40,1)], cor, 2) if not raio else (ret_(w,h,cor)+raios(cx or w/2, cy or h*.55, 1400, n, raio, .1), '')
def ret_(w, h, cor): return f'<rect x="-60" y="-60" width="{w+120}" height="{h+120}" fill="{cor}"/>'
def chao(w, y, cor, h=520): return J((f'<rect x="-60" y="{y}" width="{w+120}" height="{h}" fill="{cor}"/>', f'<rect x="-60" y="{y}" width="{w+120}" height="{h}" fill="#fff"/>'), N_(Lx([(-40,y),(w*.3,y-2),(w*.7,y+2),(w+40,y)], '#000', 4)))
def placa(x, y, t, cor=BR, s=30, r=0, poste=0, w=None, tc='#000', lw=4):
    w = w or largura(t, s)+30; h = s*1.35; o = []
    if poste: o.append(R_(x-5, y, 10, poste, '#8a4726', 3))
    return J(*o, G(J(R_(-w/2, -h/2, w, h, cor, lw), letreiro(t, 0, s*.36, s, tc)), x, y, 1, r))
def riscos(x, y, w, n, passo=14, e=4): return J(*[K_([(x, y+i*passo), (x+w*(.92 if i % 3 else 1)*(.55 if i == n-1 else 1), y+i*passo)], e) for i in range(n)])
def vira(o, x, y, s): a = f'<g transform="translate({x},{y}) scale({-s},{s})">'; return tuple(a+p+'</g>' for p in o)
def gota(x, y, s=1): return G(O([(0,-14,1),(8,2),(0,10),(-8,2)], '#bfe3f5', 2.4), x, y, s)

PESO = .8  # escala em que o traço tem a espessura do cenário
def P_(x, y, s, *a, **k): return G(grosso(papagaio(*a, **k), PESO/s), x, y, s)
def C_(x, y, s, *a, **k): return G(grosso(cutia(*a, **k), PESO/s), x, y, s)
def T_(x, y, s, *a, **k): return G(grosso(tatu(*a, **k), PESO/s), x, y, s)
def V_(x, y, s, *a, **k): return G(grosso(garca(*a, **k), PESO/s), x, y, s)
def sombra(x, y, a, b=9): return (el(x, y, a, b, '#8d8474'), '')
def pedra(x, y, s=1, r=0): return G(J(O([(-18,6,1),(-12,-12,1),(4,-18,1),(19,-6,1),(16,10,1),(-8,13,1)], '#c9ced6', 3.4, 2), K_([(-12,-12),(2,-3),(4,-18)], 2.6), K_([(2,-3),(-2,12)], 2.6)), x, y, s, r)
def c01():  # a cidade em que todo botão diz OK
    w = 660; o = [fundo(w, 480, AM, AMC, 330, 250), predio(6, 150, 126, 300, CO, telha=AZ), predio(520, 120, 150, 330, AZC, telha=VD2), chao(w, 406, CIN), sombra(280, 418, 140), R_(156, 168, 250, 250, '#fffaf0', 5), R_(146, 168, 270, 36, VD2, 4)]
    for i in range(3):
        for j in range(3): o += [R_(174+i*76, 216+j*64, 62, 50, (CO, AZ, VD3)[(i+j) % 3], 4), letreiro('OK', 205+i*76, 252+j*64, 32, '#fffaf0', contorno=3)]
    o += [sombra(474, 452, 70), C_(374, 106, .8, 'confusa'), P_(196, 5, .36, 'preocupa', poleiro=False), balao(586, 88, 84, 70, (566, 164), BR), letreiro('?', 586, 110, 58)]
    return w, o
def c02():  # o aviso comprido do Seu Protocolo e a tesoura da Dona Vírgula
    w = 600; o = [fundo(w, 480, AZ, '#7fb4e3', 300, 200), chao(w, 396, CR)]
    fita = [(182,196,1),(250,176),(330,184),(366,232),(366,320),(384,388),(440,404),(576,410,1),(572,458,1),(430,452),(344,424),(322,340),(322,250),(300,226),(250,222),(186,240,1)]
    o += [O(fita, '#fffaf0', 4.4, 10)]
    for a in ([(204,206),(268,196)], [(206,220),(262,210)], [(334,262),(356,258)], [(334,280),(356,277)], [(334,298),(356,296)], [(335,316),(357,314)], [(338,334),(358,331)], [(341,352),(361,347)], [(346,370),(366,363)], [(354,389),(372,378)], [(366,406),(382,392)], [(408,424),(470,430)], [(412,438),(466,443)], [(484,424),(560,427)], [(484,439),(556,442)]): o.append(K_(a, 3.4))
    o += [T_(-6, 34, .76, 'preocupa', False, 'alto'), R_(-20, 290, 246, 150, '#a8612f', 5), R_(-30, 268, 268, 24, '#7a4320', 5), *[J(R_(4+i*108, 310, 92, 110, '#8a4726', 4), B_(50+i*108, 334, 6, 6, AM, 3)) for i in range(2)]]
    o += [N_(F([(306,170,1),(318,170,1),(313,206,1)], '#000', n=2)), G(tesoura(), 312, 104, .84, 182), V_(314, 12, .8, 'severa', False)]
    return w, o
def c03():  # muitos nomes para a mesma coisa
    w = 600; o = [fundo(w, 480, VDC, '#e9f4d2', 300, 300), predio(-30, 190, 120, 240, '#f5a892', telha=CO), predio(530, 210, 110, 240, AZC, telha=AZ), chao(w, 400, CIN), sombra(384, 438, 34, 7), R_(372, 158, 16, 280, '#8a4726', 4)]
    N = ('INVOICE', 'BILL', 'NOTICE', 'SLIP') if EN else ('BOLETO', 'FATURA', 'CONTA', 'GUIA')
    for y, r, t, c, x in ((216, -4, N[0], CO, 408), (268, 3, N[1], AZC, 350), (320, -2, N[2], AM, 414), (372, 4, N[3], VD3, 354)):
        s = 1 if x > 380 else -1; L = J(O([(-82*s,-23,1),(66*s,-23,1),(96*s,0,1),(66*s,23,1),(-82*s,23,1)], c, 4.4, 2), letreiro(t, -6*s, 12, 34)); o.append(G(L, x, y, 1, r))
    o += [sombra(106, 452, 74), C_(2, 102, .8, 'confusa', pose='boca'), balao(250, 76, 96, 78, (206, 176), BR), letreiro('?', 250, 101, 66), P_(316, 6, .33, 'normal', poleiro=False)]
    return w, o
def c04():  # o formulário sem fim
    w = 660; o = [fundo(w, 480, CO, COC, 330, 260), chao(w, 410, CR), sombra(232, 436, 150, 8), G(J(R_(-130,-196,260,380,'#a8612f',5), R_(-112,-170,224,340,'#fffaf0',4), O([(-50,-204,1),(50,-204,1),(42,-176,1),(-42,-176,1)], '#c9ced6', 4, 2)), 236, 238, 1, -5)]
    campos = [(-96,-150), (-96,-96), (-96,-42), (-96,12), (-96,66)]
    o.append(G(J(*[J(K_([(x,y),(x+(90,130,70,110,86)[i],y)],5), R_(x,y+9,192,26,(AZC,'#fffaf0',COC,AZC,'#fffaf0')[i],3.4)) for i,(x,y) in enumerate(campos)], letreiro('!', 80, 0, 40, CO, contorno=3), R_(-60,124,120,30,VD,4), letreiro('OK', 0, 147, 26, '#fffaf0', contorno=2)), 236, 238, 1, -5))
    o += [sombra(522, 452, 74), vira(J(G(lapis(), 254, 184, .72, 52), grosso(cutia('triste', False, 'alto'), .95)), 636, 84, .85), G(J(O([(-52,-60,1),(52,-60,1),(40,58,1),(-40,58,1)], '#c9ced6', 4.4, 2), K_([(-27,-40),(-20,44)],3), K_([(0,-40),(0,44)],3), K_([(27,-40),(20,44)],3)), 58, 384, .92)]
    for x, y, r in ((40,318,15),(74,314,16),(58,300,14),(116,446,16),(146,454,12)): o.append(G(J(O([(-16,-4,1),(-9,-14,1),(2,-12,1),(9,-16,1),(17,-3,1),(11,4,1),(13,13,1),(-3,16,1),(-15,9,1)], '#fffaf0', 3.4, 2), K_([(-9,-14),(-2,0),(9,-16)],2.4), K_([(-2,0),(11,4)],2.4), K_([(-2,0),(-3,16)],2.4)), x, y, r/16))
    return w, o
def c05():  # erro 422
    w = 740; q = [(370+math.cos(i*math.pi/15)*(330 if i % 2 else 226), 190+math.sin(i*math.pi/15)*(214 if i % 2 else 140), 1) for i in range(30)]
    o = [fundo(w, 480, AZ, '#7fb4e3', 370, 190, 18), O(q, AM, 5, 2), O([(370+(x-370)*.8, 190+(y-190)*.8, 1) for x, y, _ in q], CO, 4, 2), letreiro('422', 388, 238, 152, '#fffaf0', contorno=8, r=-6), chao(w, 410, CR)]
    o += [sombra(616, 448, 44, 8), R_(608, 384, 16, 64, '#7a4320', 4), O([(584,452,1),(592,436,1),(640,436,1),(648,452,1)], '#7a4320', 4, 2), P_(490, 96, .62, 'preocupa'), sombra(110, 454, 78), C_(8, 90, .84, 'susto')]
    o += [pedra(300, 430), pedra(372, 446, 1.25, 30), pedra(440, 428, .8, 160), pedra(498, 452, .9, 70)]
    return w, o
def c06():  # antes de apagar
    w = 580; o = [fundo(w, 480, NOITE, '#33508a', 290, 210), (''.join(el(x, y, 3, 3, '#fff7d8') for x, y in ((40,50),(150,24),(196,60),(470,90),(380,30),(560,150),(20,170))), ''), B_(86,80,36,36,AMC,4), chao(w, 404, '#9db4cf')]
    for x, y, r, c in ((258,62,-16,VD3),(296,134,12,CO),(286,218,-12,AM)): o.append(G(J(R_(-36,-26,72,54,c,4), O([(-36,-26,1),(-30,-38,1),(-6,-38,1),(0,-26,1)], c, 4, 2), K_([(-22,-4),(20,-4)],3), K_([(-22,10),(8,10)],3)), x, y, 1, r))
    for x, y in ((210,96),(262,166),(276,206)): o.append(L_([(x-6,y-16),(x-3,y-4),(x+4,y+8)], 3, 1))
    o += [sombra(318, 446, 76), G(J(L_([(-16,-20),(-12,-36),(12,-36),(16,-20)], 4, 4, 5), B_(0,0,82,22,'#9aa3ad',5), L_([(-58,-4),(0,-13),(58,-4)], 1, 1, 3)), 408, 374, .9, 74), G(J(O([(-70,-88,1),(70,-88,1),(56,92,1),(-56,92,1)], '#c9ced6', 5, 2), *[K_([(x*1.16,-58),(x,74)],4) for x in (-36,-12,12,36)], R_(-78,-98,156,18,'#9aa3ad',4.4)), 318, 352, .98)]
    o += [sombra(94, 456, 74), C_(0, 104, .8, 'susto', False, 'aponta'), sombra(474, 450, 40, 7), V_(350, 124, .635, 'severa')]
    return w, o
def c07():  # a notícia ruim
    w = 620; o = [fundo(w, 480, '#8fa9c6'), predio(20, 90, 120, 340, '#7d93b3', jan='#fde9a2', telha='#5b7196'), predio(500, 120, 130, 310, '#7d93b3', jan='#fde9a2', telha='#5b7196'), chao(w, 400, '#b9c6d3')]
    r = random.Random(4); o.append(N_(''.join(Lx([(x, y), (x-9, y+34)], '#000', 2.2, n=2) for x, y in [(r.uniform(-10, 640), r.uniform(-20, 380)) for _ in range(64)])))
    o += [sombra(320, 430, 210, 10), R_(146, 270, 14, 90, '#7a4320', 4), R_(480, 270, 14, 90, '#7a4320', 4), R_(120, 276, 400, 18, '#a8612f', 4.4), R_(120, 302, 400, 16, '#a8612f', 4.4), R_(146, 350, 16, 78, '#7a4320', 4), R_(478, 350, 16, 78, '#7a4320', 4), R_(112, 334, 416, 20, '#a8612f', 4.4)]
    guarda = J(R_(-4, -10, 8, 142, '#7a4320', 3.4), N_(Lx([(0,130),(2,146),(14,148),(17,136)], '#000', 9)), (Lx([(0,130),(2,146),(14,148),(17,136)], '#7a4320', 4), ''), N_(Lx([(0,130),(2,146),(14,148),(17,136)], '#fff', 3.5)), O([(-196,12,1),(-176,-54),(-110,-112),(0,-136),(110,-112),(176,-54),(196,12,1),(150,-8),(98,10,1),(50,-10),(0,10,1),(-50,-10),(-98,10,1),(-150,-8)], CO, 5), L_([(-98,10),(-70,-70),(0,-136)],2,2,3.6), L_([(98,10),(70,-70),(0,-136)],2,2,3.6), L_([(0,10),(0,-136)],2,2,3.6), B_(0,-142,7,8,'#7a4320',3))
    o += [G(guarda, 332, 138, .95), C_(126, 98, .66, 'triste', False, 'guarda', sentada=True), P_(338, 110, .485, 'preocupa', False, False)]
    return w, o
def c08():  # a isca
    w = 580; o = [fundo(w, 480, '#f6b73c', AMC, 300, 250), chao(w, 396, CIN), R_(24, 60, 532, 344, '#fffaf0', 5), *[K_([(30,y),(550,y)], 2.4) for y in (180, 260, 340)], R_(14, 60, 20, 356, '#a8612f', 4.4), R_(546, 60, 20, 356, '#a8612f', 4.4)]
    o += [O([(0,34,1),(580,34,1),(566,92,1),(14,92,1)], CO, 5, 2)]+[O([(20+i*77.1,34,1),(58+i*77.1,34,1),(56+i*75.5,92,1),(20+i*75.5,92,1)], BR, 3.4, 2) for i in range(7)]
    o += [K_([(160,92),(166,122)], 3.4), K_([(266,92),(260,114)], 3.4), placa(214, 142, '0.00!' if EN else '0,00!', AM, 50, -4, lw=5), *[B_(x, y, 4, 4, '#7a4320', 2.4) for x, y in ((166,126),(260,119))]]
    arco = [(-92,0),(-86,-60),(0,-96),(86,-60),(92,0)]
    o += [sombra(294, 446, 125, 8), G(J(*[O([(-80+i*20,-2,1),(-70+i*20,-26,1),(-60+i*20,-2,1)], '#c9ced6', 3, 2) for i in range(8)], J(R_(-26,-36,52,36,VD,4), R_(-5,-36,10,36,AM,3), O([(0,-36),(-20,-54),(-26,-42)], AM, 3), O([(0,-36),(20,-54),(26,-42)], AM, 3)), N_(Lx(arco, '#000', 11)), (Lx(arco, '#9aa3ad', 6), ''), N_(Lx(arco, '#fff', 5.5)), R_(-118,-2,236,22,'#a8612f',5)), 294, 424, .96)]
    o += [sombra(88, 456, 70), C_(-4, 104, .8, 'feliz', False), G(J(R_(-5,26,10,86,'#7a4320',3.4), B_(0,0,31,31,AZC,6), L_([(-14,-10),(-4,-18)],2,2,4)), 308, 236, .9, 183), sombra(442, 450, 42, 7), V_(300, 92, .69, 'severa', True)]
    return w, o
def c09():  # cinco vozes, um guia só
    w = 620; o = [fundo(w, 480, VD3, VDC, 310, 240)]
    o += [V_(438, 84, .5, 'feliz'), T_(-14, 84, .6, 'feliz', False), C_(128, 104, .56, 'feliz', False), P_(272, 82, .5, 'feliz', True, False)]
    o += [O([(-30,330,1),(650,330,1),(690,372,1),(-70,372,1)], '#a8612f', 5, 2), R_(-70, 372, 760, 130, '#8a4726', 5), L_([(20,410),(160,414),(240,410)], 1, 1, 3), L_([(380,440),(500,444),(600,438)], 1, 1, 3)]
    o += [G(J(O([(-130,10,1),(-120,-60,1),(-10,-46,1),(0,-36,1),(10,-46,1),(120,-60,1),(130,10,1),(8,24,1),(-8,24,1)], AZ, 5, 2), O([(-118,2,1),(-110,-66),(-60,-74),(0,-52,1),(0,14,1),(-60,-6)], '#fffaf0', 4, 8), O([(118,2,1),(110,-66),(60,-74),(0,-52,1),(0,14,1),(60,-6)], '#fffaf0', 4, 8), letreiro('A', -58, -18, 46, CO, contorno=2), K_([(26,-46),(92,-56)],3.6), K_([(26,-32),(94,-42)],3.6), K_([(26,-18),(70,-25)],3.6)), 298, 386, 1.1), G(grosso(garras(), PESO/.5), 272, 82, .5)]
    for x, c in ((70, AM), (510, VD3)): o.append(G(O([(-40,0,1),(-34,-14,1),(36,-20,1),(44,-5,1)], '#fffaf0', 3.4, 2), x, 364, 1)); o.append(G(lapis(), x+22, 350, .34, 62))
    return w, o
def c10():  # a edição especial
    w = 740; o = [fundo(w, 480, AZC, '#e4f4fb', 370, 200, 18), predio(-20, 130, 110, 300, CO, telha=AZ), predio(654, 110, 120, 320, VD3, telha=VD2), chao(w, 404, CIN), sombra(370, 430, 200), R_(190, 120, 360, 310, VD2, 5), O([(168,120,1),(572,120,1),(544,66,1),(196,66,1)], CO, 5, 2)]
    o += [O([(168+i*57.7,120,1),(197+i*57.7,120,1),(213+i*49.7,66,1),(196+i*49.7,66,1)], BR, 3, 2) for i in range(1, 7, 2)]
    o += [R_(208, 140, 324, 150, '#3a2415', 4)]
    for i, c in enumerate((AM, CO, AZ, VD3)): o.append(G(J(R_(-32,-44,64,88,'#fffaf0',3.6), (f'<rect x="-28" y="-40" width="56" height="18" fill="{c}"/>', ''), R_(-24,-16,48,26,c,2.6), K_([(-22,20),(22,20)],3), K_([(-22,31),(10,31)],3)), 252+i*78, 206))
    fp = J(R_(-50,-60,100,120,'#fffaf0',4.4), (f'<rect x="-44" y="-54" width="88" height="28" fill="{CO}"/>', ''), letreiro('EXTRA!', 0, -31, 25, '#fffaf0', contorno=2), G(grosso(papagaio('feliz', False, False), 3), -27, -24, .125), K_([(-38,42),(38,42)],3.4), K_([(-38,51),(18,51)],3.4))
    o += [R_(182, 300, 376, 24, '#7a4320', 4.4), G(fp, 330, 388, .9, -4), P_(262, 78, .5, 'feliz', False, False, 'aberta'), sombra(112, 452, 66), T_(28, 154, .68, 'feliz', False), sombra(646, 452, 40, 7), V_(512, 96, .69, 'feliz'), sombra(436, 454, 56), C_(356, 172, .645, 'feliz', False)]
    r = random.Random(9); papeis = [(r.choice((AM, CO, VD, AZ)), r.uniform(20, 720), r.uniform(10, 120), r.uniform(0, 180)) for _ in range(34)]
    o += [G(O([(-8,-4,1),(8,-5,1),(7,5,1),(-8,4,1)], c, 2.2, 2), x, y, 1, a) for c, x, y, a in papeis if not (255 < x < 410 and y > 78)]  # nada em cima do rosto
    return w, o
# canto de cada quadro: (esq. em cima, dir. em cima, dir. embaixo, esq. embaixo), em px de inclinação; vizinhos combinam
QUADRO = {1: (0, 22, 0, 0), 2: (22, 0, 0, 0), 3: (0, 0, 22, 0), 4: (0, 0, 0, 22), 5: (0, 26, 0, 0), 6: (26, 0, 20, 0), 7: (0, 0, 0, 20), 8: (0, 0, 24, 0), 9: (0, 22, 0, 24), 10: (22, 0, 0, 0)}
def quadro(n):
    w, o = globals()[f'c{n:02d}'](); a, b, c, e = QUADRO[n]; P = [(6+a,6,1),(w-6-b,6,1),(w-6-c,474,1),(6+e,474,1)]
    forma = f'<path d="{d(curva(P, True, 2), True)}"/>'; o = recorte(J(*o), forma, f'q{n}'); borda = N_(f'<path d="{d(curva(P, True, 30), True)}" fill="none" stroke="#000" stroke-width="7" stroke-linejoin="round"/>')
    return w, J((f'<path d="{d(curva(P, True, 2), True)}" fill="{CR}"/>', ''), o, borda), P
def estado(o, w, h, modo, esc=1.6, seed=3, mascara=None):
    """pronto = quatro cores; traco = nanquim com retícula cinza; tracejado = lápis, antes da tinta."""
    if modo == 'pronto': return imprime(o, w, h, esc, seed=seed, alfa=True)
    C_ = raster(w, h, o[0], esc); I = raster(w, h, o[1], esc); H, W = C_.shape[:2]; ink = (1-I[..., 0])*I[..., 3]; pp = hexa('#f7edd3')*(1+(ruido((H, W), 3, seed+4, 3)-.5)*.055)[..., None]
    M = raster(w, h, mascara, esc)[..., 3]
    if modo == 'traco':
        ink = suave(.30, .62, entorta(ink, .9*esc, 13*esc, seed+7)); lum = 1-(C_[..., :3]@np.array([.3, .59, .11], np.float32)); yy, xx = np.mgrid[0:H, 0:W]; u = (xx+yy)*.7071*2*math.pi/(5.6*esc); t = (xx-yy)*.7071*2*math.pi/(5.6*esc); tela = (np.cos(u)+np.cos(t)+2)/4
        k = suave(-.08, .08, lum*.62-(1-tela)*.95); k = np.maximum(ink, k*.34*(C_[..., 3] > .5)); r = pp*(1-k[..., None])+hexa(PR)*k[..., None]
    else:
        cheio = ink > .5; dist = nd.distance_transform_edt(cheio); linha = nd.gaussian_filter(nd.binary_dilation(skeletonize(cheio), iterations=1).astype(np.float32), .55*esc)*1.5  # um traço só, no meio da linha de tinta
        yy, xx = np.mgrid[0:H, 0:W]; onda = ruido((H, W), 60*esc, seed+5, 2)*9*esc; lum = nd.gaussian_filter(1-(C_[..., :3]@np.array([.3, .59, .11], np.float32)), 1.5*esc)
        ris = lambda ang, passo: suave(.55, .95, np.cos(((xx*math.cos(ang)+yy*math.sin(ang))+onda)*2*math.pi/(passo*esc)))
        hach = ris(.8, 7)*suave(.42, .5, lum)*.5+ris(2.3, 7)*suave(.64, .72, lum)*.45+(dist > 4*esc)*ris(.8, 4)*.8
        guia = raster(w, h, ''.join(f'<path d="{p}" fill="none" stroke="#000" stroke-width="1.3"/>' for p in (f'M-10 {h*.5}L{w+10} {h*.5}', f'M{w*.5} -10L{w*.5} {h+10}', f'M0 0L{w} {h}', f'M{w} 0L0 {h}', f'M{w*.33} -5L{w*.33} {h}', f'M{w*.67} -5L{w*.67} {h}')), esc)[..., 3]*.28  # linhas de construção
        gr = ruido((H, W), 1.5, seed+2, 1); k = np.clip(np.maximum(entorta(np.clip(linha, 0, 1), 1.1*esc, 22*esc, seed)*.95, hach)+guia*(1-np.clip(linha, 0, 1)), 0, 1)*(.45+.75*gr)*.78; r = pp*(1-k[..., None])+hexa('#4c4f5c')*k[..., None]
    return np.clip(r, 0, 1), M
EN = False  # as placas dos mundos 3 e 8 têm versão em inglês
def faz(n):
    global EN; EN = n < 0; n = abs(n)
    w, o, P = quadro(n); forma = f'<path d="{d(curva(P, True, 2), True)}" stroke="#000" stroke-width="8" stroke-linejoin="round"/>'
    for m in ('pronto', 'traco', 'tracejado'): a, al = estado(o, w, 480, m, 1.7, n, forma); grava(a, str(IMG/f'cena-{n:02d}{"-en" if EN else ""}-{m}.webp'), al, 76 if m == 'pronto' else 62)
    return n, w
if __name__ == '__main__':
    with ProcessPoolExecutor() as p: print(list(p.map(faz, [int(x) for x in sys.argv[1:]] or [*range(1, 11), -3, -8])))
