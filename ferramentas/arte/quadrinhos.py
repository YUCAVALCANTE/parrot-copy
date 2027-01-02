"""Quadrinhos de banca: tinta preta irregular, cor chapada fora de registro, retícula de pontos e papel de jornal."""
from kit import *; from traco import *
VD, VD2, VD3, AM, AZ, CO, PR, CR, BR = '#4bab4f', '#2f8240', '#8fce6a', '#fbcf3f', '#3a86d0', '#f2735c', '#1b1a1e', '#f7edd3', '#fffaf0'
def O(pts, cor, w=3.6, n=14, fechada=True):
    """Forma com contorno: devolve (cor, nanquim). O nanquim tapa o que está atrás."""
    D_ = d(curva(pts, True, n), True); return f'<path d="{D_}" fill="{cor}"/>', f'<path d="{D_}" fill="#fff"/><path d="{D_}" fill="none" stroke="#000" stroke-width="{w}" stroke-linejoin="round"/><path d="{D_}" transform="translate({w*.22:.2f} {w*.34:.2f})" fill="none" stroke="#000" stroke-width="{w*.62:.2f}" stroke-linejoin="round"/>'
def S_(pts, cor, n=14): D_ = d(curva(pts, True, n), True); return f'<path d="{D_}" fill="{cor}"/>', ''
def N_(m): return '', m
def L_(pts, w0=2, w1=2, wm=None, c='#000'): return '', afina(pts, w0, w1, c, wm)
def B_(x, y, a, b, cor, w=3, r=0): return el(x, y, a, b, cor, r), el(x, y, a, b, '#fff', r)+anel(x, y, a, '#000', w, b, r)
def J(*L): return ''.join(l[0] for l in L), ''.join(l[1] for l in L)
def G(o, x=0, y=0, e=1, r=0, ex=None): return g(o[0], x, y, e, r, ex), g(o[1], x, y, e, r, ex)
def recorte(o, forma, ident): return tuple(f'<clipPath id="{ident}{i}">{forma}</clipPath><g clip-path="url(#{ident}{i})">{o[i]}</g>' for i in (0, 1))
def imprime(o, w, h, esc=2, vb=None, seed=1, ponto=5.2, papel='#f7edd3', fora=(1.3, -1.0), alfa=False, tremor=.9, fundo=None):
    k = w*esc/((vb and [float(v) for v in vb.split()][2]) or w); C_ = raster(w, h, (f'<rect x="-5000" y="-5000" width="10000" height="10000" fill="{fundo}"/>' if fundo else '')+o[0], esc, vb); I = raster(w, h, o[1], esc, vb); H, W = C_.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    a = C_[..., 3:]; cmy = (1-C_[..., :3])*a; out = np.ones((H, W, 3), np.float32); p = ponto*esc*.5*2
    for i, ang in enumerate((15, 75, 0)):
        v = nd.shift(cmy[..., i], ((fora[1], fora[0], 0)[i]*esc, (fora[0], fora[1], 0)[i]*esc), order=1, mode='nearest'); q = math.radians(ang); u = (xx*math.cos(q)+yy*math.sin(q))*2*math.pi/p; t = (-xx*math.sin(q)+yy*math.cos(q))*2*math.pi/p
        tela = (np.cos(u)+np.cos(t)+2)/4; pt = suave(-.10, .10, v-(1-tela)*.98-.01); f = np.where((v > .93) | (v < .035), v, .74*v+.26*pt); f = f*(1+(ruido((H, W), 5, seed+i, 2)-.5)*.10); out[..., i] = 1-np.clip(f, 0, 1)
    ink = (1-I[..., 0])*I[..., 3]; ink = entorta(ink, tremor*esc, 13*esc, seed+7); ink = suave(.30, .62, ink+(ruido((H, W), 2.4, seed+8, 2)-.5)*.30*(ink > .05)); ink = ink*(.93+(ruido((H, W), 4, seed+9, 2)-.5)*.14)
    pp = hexa(papel)*(1+(ruido((H, W), 3, seed+4, 3)-.5)*.055+(ruido((H, W), 1.4, seed+5, 1)-.5)*.03)[..., None]; r_ = pp*out; r_ = r_*(1-ink[..., None])+hexa(PR)*ink[..., None]*1.0
    if not alfa: return np.clip(r_, 0, 1), None
    A_ = np.maximum(np.maximum(C_[..., 3], I[..., 3]), ink); return np.clip(r_, 0, 1), np.clip(A_, 0, 1)
