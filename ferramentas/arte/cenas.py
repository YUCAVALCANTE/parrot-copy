"""As dez cenas do mapa, uma por mundo, em três estados: a lápis (fechado), em tinta preta (em andamento) e em cores (pronto).
Uso: python3 ferramentas/arte/cenas.py [números]; sem números, faz todas."""
import sys
from bichos import *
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
def braco(): return G(J(O([(150,232),(190,214),(226,196),(234,212),(200,238),(164,262)], '#c06a34', 4), O([(222,192),(246,182),(254,196),(236,216),(224,212)], '#70391f', 3)), 0, -37, 1.047)
def gota(x, y, s=1): return G(O([(0,-14,1),(8,2),(0,10),(-8,2)], '#bfe3f5', 2.4), x, y, s)

def c01():  # a cidade em que todo botão diz OK
    w = 660; o = [fundo(w, 480, AM, AMC, 330, 250), predio(20, 150, 130, 300, CO, telha=AZ), predio(520, 120, 150, 330, AZC, telha=VD2), chao(w, 410, CIN), R_(176, 168, 250, 244, '#fffaf0', 5), R_(166, 168, 270, 36, VD2, 4)]
    for i in range(3):
        for j in range(3): o += [R_(194+i*76, 216+j*64, 62, 50, (CO, AZ, VD3)[(i+j) % 3], 4), letreiro('OK', 225+i*76, 252+j*64, 32, '#fffaf0', contorno=3)]
    o += [G(cutia('confusa'), 398, 122, .82), G(papagaio('preocupa', poleiro=False), 216, 6, .385), balao(534, 70, 92, 74, (532, 142), BR), letreiro('?', 534, 93, 62)]
    return w, o
def c02():  # o aviso comprido do Seu Protocolo e a tesoura da Dona Vírgula
    w = 600; o = [fundo(w, 480, AZ, '#7fb4e3', 300, 200), chao(w, 400, CR), R_(-20, 282, 232, 140, '#a8612f', 5), R_(-30, 264, 256, 24, '#7a4320', 5), G(tatu('preocupa', False), 4, 42, .74)]
    o.append(G(R_(-20, 282, 232, 140, '#a8612f', 5), 0, 0)); o += [R_(-30, 264, 256, 24, '#7a4320', 5), K_([(20,330),(180,330)], 4), K_([(20,360),(180,360)], 4)]
    fita = [(150,252,1),(262,252),(300,276),(300,330),(310,392),(360,412),(470,414),(566,430,1),(566,478,1),(450,464),(340,462),(262,436),(250,380),(252,300),(150,292,1)]
    o += [O(fita, '#fffaf0', 4.4, 10)]
    for a in ([(160,266),(250,266)], [(160,279),(246,280)], [(264,300),(288,302)], [(264,320),(288,321)], [(263,340),(290,341)], [(264,360),(292,360)], [(268,382),(298,378)], [(276,404),(310,394)], [(300,424),(322,408)], [(350,424),(450,430)], [(354,438),(452,444)], [(474,430),(552,440)], [(474,446),(552,456)]): o.append(K_(a, 3.4))
    o += [G(garca('severa'), 318, -16, .86), G(tesoura(), 300, 282, 1.05, -84)]
    return w, o
def c03():  # muitos nomes para a mesma coisa
    w = 600; o = [fundo(w, 480, VDC, '#e9f4d2', 300, 300), predio(-30, 190, 120, 240, '#f5a892', telha=CO), predio(530, 210, 110, 240, AZC, telha=AZ), chao(w, 408, CIN), R_(372, 148, 16, 282, '#8a4726', 4)]
    for y, r, t, c, x in ((190, -4, 'BOLETO', CO, 408), (246, 3, 'FATURA', AZC, 350), (302, -2, 'CONTA', AM, 414), (358, 4, 'GUIA', VD3, 354)):
        s = 1 if x > 380 else -1; L = J(O([(-82*s,-24,1),(66*s,-24,1),(96*s,0,1),(66*s,24,1),(-82*s,24,1)], c, 4.4, 2), letreiro(t, -6*s, 12, 34)); o.append(G(L, x, y, 1, r))
    o += [G(cutia('confusa', False), 6, 96, .86), balao(226, 74, 96, 78, (184, 142), BR), letreiro('?', 226, 99, 66), G(papagaio('normal', poleiro=False), 309, 4, .335)]
    return w, o
def c04():  # o formulário sem fim
    w = 660; o = [fundo(w, 480, CO, COC, 330, 260), chao(w, 414, CR), G(J(R_(-130,-196,260,380,'#a8612f',5), R_(-112,-170,224,340,'#fffaf0',4), O([(-50,-204,1),(50,-204,1),(42,-176,1),(-42,-176,1)], '#c9ced6', 4, 2)), 236, 238, 1, -5)]
    campos = [(-96,-150), (-96,-96), (-96,-42), (-96,12), (-96,66)]
    o.append(G(J(*[J(K_([(x,y),(x+(90,130,70,110,86)[i],y)],5), R_(x,y+9,192,26,(AZC,'#fffaf0',COC,AZC,'#fffaf0')[i],3.4)) for i,(x,y) in enumerate(campos)], letreiro('!', 80, 0, 40, CO, contorno=3), R_(-60,124,120,30,VD,4), letreiro('OK', 0, 147, 26, '#fffaf0', contorno=2)), 236, 238, 1, -5))
    o += [vira(J(cutia('triste', False), G(lapis(), 262, 172, .62, 46), braco()), 660, 76, .9), G(J(O([(-58,-60,1),(58,-60,1),(44,58,1),(-44,58,1)], '#c9ced6', 4.4, 2), K_([(-30,-40),(-22,44)],3), K_([(0,-40),(0,44)],3), K_([(30,-40),(22,44)],3)), 40, 392, .92)]
    for x, y, r in ((22,322,16),(56,316,18),(42,298,15),(104,432,17),(132,446,13)): o.append(G(J(O([(-16,-4),(-6,-16),(8,-14),(17,-2),(12,13),(-4,16),(-15,9)], '#fffaf0', 3.4, 4), L_([(-8,-4),(0,2),(8,-6)],1,1,3), L_([(-4,8),(4,4)],1,1,3)), x, y, r/16))
    return w, o
def c05():  # erro 422
    w = 740; q = [(370+math.cos(i*math.pi/15)*(330 if i % 2 else 226), 190+math.sin(i*math.pi/15)*(214 if i % 2 else 140), 1) for i in range(30)]
    o = [fundo(w, 480, AZ, '#7fb4e3', 370, 190, 18), O(q, AM, 5, 2), O([(370+(x-370)*.8, 190+(y-190)*.8, 1) for x, y, _ in q], CO, 4, 2), letreiro('422', 372, 246, 176, '#fffaf0', contorno=8, r=-6), chao(w, 424, CR)]
    o += [R_(634, 392, 16, 60, '#7a4320', 4), G(cutia('susto'), 6, 88, .9), G(papagaio('feliz', asa='aberta'), 482, 64, .72)]
    o += [G(O([(0,0),(14,-20),(34,-12),(30,10),(10,16)], '#c9ced6', 3.4, 4), 300, 424), G(O([(0,0),(14,-20),(34,-12),(30,10),(10,16)], '#c9ced6', 3.4, 4), 360, 440, 1.3, 60), G(O([(0,0),(14,-20),(34,-12),(30,10),(10,16)], '#c9ced6', 3.4, 4), 430, 430, .8, 140)]
    return w, o
def c06():  # antes de apagar
    w = 580; o = [fundo(w, 480, NOITE, '#33508a', 290, 210), (''.join(el(x, y, 3, 3, '#fff7d8') for x, y in ((40,50),(96,24),(200,60),(470,90),(300,30),(560,150),(20,170))), ''), B_(76,74,38,38,AMC,4), chao(w, 408, '#9db4cf')]
    o += [G(J(O([(-74,-88,1),(74,-88,1),(58,92,1),(-58,92,1)], '#c9ced6', 5, 2), *[K_([(x*1.2,-62),(x,72)],4) for x in (-36,-12,12,36)], R_(-88,-112,176,26,'#9aa3ad',5), R_(-24,-130,48,18,'#9aa3ad',4)), 286, 352, .98)]
    for x, y, r, c in ((250,168,-18,AM),(318,120,14,CO),(286,64,-6,VD3)): o.append(G(J(R_(-36,-26,72,54,c,4), O([(-36,-26,1),(-30,-38,1),(-6,-38,1),(0,-26,1)], c, 4, 2), K_([(-22,-4),(20,-4)],3), K_([(-22,10),(8,10)],3)), x, y, 1, r))
    o += [G(J(cutia('susto', False), braco()), 0, 92, .86), G(garca('severa'), 356, 22, .82)]
    return w, o
def c07():  # a notícia ruim
    w = 620; o = [fundo(w, 480, '#8fa9c6'), predio(20, 90, 120, 340, '#7d93b3', jan='#fde9a2', telha='#5b7196'), predio(500, 120, 130, 310, '#7d93b3', jan='#fde9a2', telha='#5b7196'), chao(w, 404, '#b9c6d3')]
    r = random.Random(4); o.append(N_(''.join(Lx([(x, y), (x-9, y+34)], '#000', 2.2, n=2) for x, y in [(r.uniform(-10, 640), r.uniform(-20, 380)) for _ in range(64)])))
    o += [R_(120, 330, 400, 20, '#a8612f', 4.4), R_(120, 292, 400, 18, '#a8612f', 4.4), R_(146, 350, 16, 74, '#7a4320', 4), R_(478, 350, 16, 74, '#7a4320', 4)]
    guarda = J(R_(-4, -10, 8, 210, '#7a4320', 3.4), O([(-196,12,1),(-176,-54),(-110,-112),(0,-136),(110,-112),(176,-54),(196,12,1),(150,-8),(98,10,1),(50,-10),(0,10,1),(-50,-10),(-98,10,1),(-150,-8)], CO, 5), L_([(-98,10),(-70,-70),(0,-136)],2,2,3.6), L_([(98,10),(70,-70),(0,-136)],2,2,3.6), L_([(0,10),(0,-136)],2,2,3.6), B_(0,-142,7,8,'#7a4320',3))
    o += [G(guarda, 322, 138, .95), G(R_(-4, 60, 8, 130, '#7a4320', 3.4), 322, 138, .95), G(J(cutia('triste', False), braco()), 151, 142, .66), G(papagaio('preocupa', False, False), 322, 124, .49)]
    return w, o
def c08():  # a isca
    w = 580; o = [fundo(w, 480, '#f6b73c', AMC, 300, 250), R_(20, 40, 540, 330, '#fffaf0', 5)]
    o += [O([(0,40,1),(580,40,1),(560,96,1),(20,96,1)], CO, 5, 2)]+[O([(20+i*77.1,40,1),(58+i*77.1,40,1),(56+i*74.5,96,1),(20+i*74.5,96,1)], BR, 3.4, 2) for i in range(7)]+[chao(w, 404, CIN)]
    o += [placa(262, 150, '0,00!', AM, 50, -5, lw=5)]
    o += [G(J(R_(-118,0,236,22,'#a8612f',5), O([(-96,0),(-90,-52),(0,-90),(90,-52),(96,0)], 'none', .1), N_(Lx([(-92,0),(-86,-60),(0,-96),(86,-60),(92,0)], '#000', 11)), (Lx([(-92,0),(-86,-60),(0,-96),(86,-60),(92,0)], '#9aa3ad', 6), ''), N_(Lx([(-92,0),(-86,-60),(0,-96),(86,-60),(92,0)], '#fff', 5.5)), *[O([(-80+i*20,-2,1),(-70+i*20,-24,1),(-60+i*20,-2,1)], '#c9ced6', 3, 2) for i in range(8)], G(J(R_(-26,-36,52,36,VD,4), R_(-5,-36,10,36,AM,3), O([(0,-36),(-20,-54),(-26,-42)], AM, 3), O([(0,-36),(20,-54),(26,-42)], AM, 3)), 0, 0)), 308, 378, 1)]
    o += [G(cutia('feliz', False), -14, 96, .84), G(garca('severa'), 372, 14, .84), G(J(R_(-5,26,10,54,'#7a4320',3.4), B_(0,0,31,31,AZC,6), L_([(-14,-10),(-4,-18)],2,2,4)), 374, 186, 1, 186)]
    return w, o
def c09():  # cinco vozes, um guia só
    w = 620; o = [fundo(w, 480, VD3, VDC, 310, 240), chao(w, 330, '#fff3cf')]
    o += [G(garca('feliz'), 444, -6, .7), G(tatu('feliz', False), -8, 40, .78), G(cutia('feliz', False), 116, 62, .7), G(papagaio('feliz', True, False), 318, 58, .6)]
    o += [O([(-30,330,1),(650,330,1),(690,372,1),(-70,372,1)], '#a8612f', 5, 2), R_(-70, 372, 760, 130, '#8a4726', 5)]
    o += [G(J(O([(-130,10,1),(-120,-60,1),(-10,-46,1),(0,-36,1),(10,-46,1),(120,-60,1),(130,10,1),(8,24,1),(-8,24,1)], AZ, 5, 2), O([(-118,2,1),(-110,-66),(-60,-74),(0,-52,1),(0,14,1),(-60,-6)], '#fffaf0', 4, 8), O([(118,2,1),(110,-66),(60,-74),(0,-52,1),(0,14,1),(60,-6)], '#fffaf0', 4, 8), letreiro('A', -58, -18, 46, CO, contorno=2), K_([(26,-46),(92,-56)],3.6), K_([(26,-32),(94,-42)],3.6), K_([(26,-18),(70,-25)],3.6)), 318, 372, 1.2)]
    for x, c in ((66, AM), (560, VD3)): o.append(G(O([(-40,0,1),(-34,-14,1),(36,-20,1),(44,-5,1)], '#fffaf0', 3.4, 2), x, 366, 1)); o.append(G(lapis(), x+30, 352, .34, 62))
    return w, o
def c10():  # a edição especial
    w = 740; o = [fundo(w, 480, AZC, '#e4f4fb', 370, 200, 18), predio(-20, 130, 110, 300, CO, telha=AZ), predio(654, 110, 120, 320, VD3, telha=VD2), chao(w, 412, CIN), R_(190, 120, 360, 300, VD2, 5), O([(168,120,1),(572,120,1),(544,66,1),(196,66,1)], CO, 5, 2)]
    o += [O([(168+i*57.7,120,1),(197+i*57.7,120,1),(213+i*49.7,66,1),(196+i*49.7,66,1)], BR, 3, 2) for i in range(1, 7, 2)]
    o += [R_(208, 140, 324, 122, '#3a2415', 4)]
    for i, c in enumerate((AM, CO, AZ, VD3)): o.append(G(J(R_(-32,-44,64,88,'#fffaf0',3.6), (f'<rect x="-28" y="-40" width="56" height="18" fill="{c}"/>', ''), R_(-24,-16,48,26,c,2.6), K_([(-22,20),(22,20)],3), K_([(-22,31),(10,31)],3)), 252+i*78, 200))
    o += [R_(190, 286, 360, 22, '#7a4320', 4.4), G(papagaio('feliz', True, False, 'aberta'), 252, 94, .5), G(tatu('feliz', False), 26, 126, .71), G(garca('feliz'), 512, 52, .75), G(cutia('feliz', False), 396, 158, .64)]
    fp = J(R_(-50,-66,100,132,'#fffaf0',4.4), (f'<rect x="-44" y="-60" width="88" height="26" fill="{CO}"/>', ''), letreiro('N.1', 0, -38, 26, '#fffaf0', contorno=2), G(papagaio('feliz', False, False), -28, -30, .135), K_([(-38,46),(38,46)],3.4), K_([(-38,56),(18,56)],3.4)); o += [G(fp, 336, 372, .9, -4)]
    r = random.Random(9); o += [G(O([(-8,-4,1),(8,-5,1),(7,5,1),(-8,4,1)], r.choice((AM, CO, VD, AZ)), 2.2, 2), r.uniform(20, 720), r.uniform(10, 120), 1, r.uniform(0, 180)) for _ in range(34)]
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
        borda = np.abs(nd.gaussian_gradient_magnitude(ink, .8*esc)); borda /= borda.max()+1e-6; cheio = suave(.3, .7, ink)
        k = sum(entorta(np.maximum(borda*1.5, cheio*.42), 1.5*esc, 24*esc, seed+i*11) for i in range(2))/1.7; g_ = ruido((H, W), 1.5, seed+2, 1); k = np.clip(k*(.35+.95*g_), 0, 1)*.62; r = pp*1.0*(1-k[..., None])+hexa('#5c5f6b')*k[..., None]
    return np.clip(r, 0, 1), M
def faz(n):
    w, o, P = quadro(n); forma = f'<path d="{d(curva(P, True, 2), True)}" stroke="#000" stroke-width="8" stroke-linejoin="round"/>'
    for m in ('pronto', 'traco', 'tracejado'): a, al = estado(o, w, 480, m, 1.7, n, forma); grava(a, str(IMG/f'cena-{n:02d}-{m}.webp'), al, 76 if m == 'pronto' else 62)
    return n, w
if __name__ == '__main__':
    with ProcessPoolExecutor() as p: print(list(p.map(faz, [int(x) for x in sys.argv[1:]] or range(1, 11))))
