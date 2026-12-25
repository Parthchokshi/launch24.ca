"""Izzi's brand kit drawing library. Everything becomes plain filled outlines, y pointing down."""
import json, math, os, io
import pathops, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.svgLib.path import parse_path
from fontTools.pens.basePen import decomposeQuadraticSegment
HERE = os.path.dirname(os.path.abspath(__file__))
FD = os.environ.get('KIT_FONTS', 'fonts')
REPO = os.path.abspath(HERE+'/../../../..')
# name: hex, cmyk (0-100)
C = {
 'rose': ('#F493A5', (0, 52, 17, 0)),  'maroon': ('#8A3C50', (24, 80, 38, 36)),
 'guava': ('#F5537F', (0, 82, 25, 0)), 'berry': ('#E22F63', (4, 95, 43, 0)),
 'milk': ('#FFF4E4', (0, 3, 9, 0)),    'syrup': ('#2A0D12', (45, 90, 60, 82)),
 'taro': ('#B79BEA', (30, 41, 0, 0)),  'matcha': ('#8FB04A', (48, 14, 91, 0)),
 'mango': ('#FF9D1E', (0, 45, 95, 0)),
 'black': ('#000000', (0, 0, 0, 100)), 'white': ('#FFFFFF', (0, 0, 0, 0)),
}
def P(d=None):
    p = pathops.Path()
    if d: parse_path(d, p.getPen())
    return p
def T(p, a=1, b=0, c=0, d=1, e=0, f=0):  # svg matrix order
    return p.transform(a, b, c, d, e, f)
def move(p, x, y): return T(p, e=x, f=y)
def scale(p, s): return T(p, a=s, d=s)
def rot(p, deg, cx=0, cy=0):
    t = math.radians(deg); c, s = math.cos(t), math.sin(t)
    return T(p, c, s, -s, c, cx - c*cx + s*cy, cy - s*cx - c*cy)
def skew(p, deg=-13): return T(p, c=math.tan(math.radians(deg)))
def union(*ps):
    out = pathops.Path(); pen = out.getPen()
    for p in ps: p.draw(pen)
    out.simplify(fix_winding=True, keep_starting_points=False); return out
def add(*ps):
    out = pathops.Path(); pen = out.getPen()
    for p in ps: p.draw(pen)
    return out
def diff(a, b): return pathops.op(a, b, pathops.PathOp.DIFFERENCE)
def circle(cx, cy, r):
    k = r*.5522847498
    return P(f'M{cx} {cy-r}C{cx+k} {cy-r} {cx+r} {cy-k} {cx+r} {cy}C{cx+r} {cy+k} {cx+k} {cy+r} {cx} {cy+r}C{cx-k} {cy+r} {cx-r} {cy+k} {cx-r} {cy}C{cx-r} {cy-k} {cx-k} {cy-r} {cx} {cy-r}Z')
def rrect(x, y, w, h, r=0):
    if not r: return P(f'M{x} {y}H{x+w}V{y+h}H{x}Z')
    k = r*(1-.5522847498); X, Y = x+w, y+h
    return P(f'M{x+r} {y}H{X-r}C{X-k} {y} {X} {y+k} {X} {y+r}V{Y-r}C{X} {Y-k} {X-k} {Y} {X-r} {Y}H{x+r}C{x+k} {Y} {x} {Y-k} {x} {Y-r}V{y+r}C{x} {y+k} {x+k} {y} {x+r} {y}Z')
def merge(*ps):
    """union at 10x scale: Skia drops pieces of fine curves at small sizes"""
    out = None
    for p in ps:
        p = scale(p, 10); out = p if out is None else pathops.op(out, p, pathops.PathOp.UNION)
    return scale(out, .1)
def stroked(p, w):
    p = scale(p, 10); p.simplify(fix_winding=True); q = pathops.Path(p)
    q.stroke(w*10, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4); q.convertConicsToQuads(.5)
    return scale(pathops.op(p, q, pathops.PathOp.UNION), .1)
# ---------- fonts
def _font(file, **axes):
    f = instancer.instantiateVariableFont(TTFont(os.path.join(FD, file)), axes); b = io.BytesIO(); f.save(b)
    f = TTFont(io.BytesIO(b.getvalue())); return f, hb.Font(hb.Face(b.getvalue()))
FONTS = {'bodoni': _font('bodonimoda_BodoniModa-Italic%5Bopsz,wght%5D.ttf', opsz=6, wght=900),
         'fam': _font('inter_Inter%5Bopsz,wght%5D.ttf', opsz=14, wght=600),
         'famb': _font('inter_Inter%5Bopsz,wght%5D.ttf', opsz=14, wght=700)}
def glyphs(s, font, size, track=0):
    f, hf = FONTS[font]; b = hb.Buffer(); b.add_str(s); b.guess_segment_properties(); hb.shape(hf, b)
    k = size/f['head'].unitsPerEm; gs = f.getGlyphSet(); order = f.getGlyphOrder(); x = 0; out = []
    for i, p in zip(b.glyph_infos, b.glyph_positions):
        assert i.codepoint, f'missing glyph in {s!r}'
        g = pathops.Path(); gs[order[i.codepoint]].draw(g.getPen(glyphSet=gs))
        out.append((T(g, a=k, d=-k, e=p.x_offset*k), x, p.x_advance*k)); x += p.x_advance*k + track*size
    return out, x - track*size
def text(s, font, size, x=0, y=0, anchor='l', track=0):
    g, w = glyphs(s, font, size, track); x -= {'l': 0, 'm': w/2, 'r': w}[anchor]
    return union(*[move(p, x+gx, y) for p, gx, _ in g])
def arc_text(s, font, size, r, mid, cx=0, cy=0, track=0, inside=False):
    """mid: angle in degrees of the text centre (-90 top, 90 bottom); inside=True reads along the bottom."""
    g, w = glyphs(s, font, size, track); out = []
    for p, gx, adv in g:
        a = (gx + adv/2 - w/2)/r
        if inside: t = math.radians(mid) - a; q = rot(move(p, -adv/2, 0), math.degrees(t)-90)
        else: t = math.radians(mid) + a; q = rot(move(p, -adv/2, 0), math.degrees(t)+90)
        out.append(move(q, cx+r*math.cos(t), cy+r*math.sin(t)))
    return union(*out)
# ---------- the logo: Izzi's own, redrawn as outlines
def evenodd(d):
    p = scale(P(d), 10); p.fillType = pathops.FillType.EVEN_ODD; p.simplify(fix_winding=True); return scale(p, .1)
LJ = json.load(open(REPO+'/docs/previews-kit/izzis/logo.json'))
LOGO = [evenodd(LJ['name']), evenodd(LJ['tag'])]
NAME = [LOGO[0]]
_i = sorted([x+'Z' for x in LJ['name'].split('Z') if x], key=lambda x: float(x[1:].split()[0]))[:2]
ICON = [evenodd(''.join(_i))]
# ---------- straw and corndog, for the pattern only
straw = skew(P('M-40-930h260V-10q0 30-30 30H-10q-30 0-30-30z'))
dog = skew(merge(rrect(2590, -960, 350, 985, 175), rrect(2727, 0, 76, 400, 38)))
def bbox(items):
    b = [i[0].bounds if isinstance(i, tuple) else i.bounds for i in items]
    return min(x[0] for x in b), min(x[1] for x in b), max(x[2] for x in b), max(x[3] for x in b)
def place(parts, cols, x, y, w=None, h=None, anchor='mm'):
    """fit parts to a width or height; anchor horizontally l/m/r, vertically t/m/b. returns scene items"""
    X0, Y0, X1, Y1 = bbox(parts); s = w/(X1-X0) if w else h/(Y1-Y0)
    ox = x - s*{'l': X0, 'm': (X0+X1)/2, 'r': X1}[anchor[0]]; oy = y - s*{'t': Y0, 'm': (Y0+Y1)/2, 'b': Y1}[anchor[1]]
    return [(T(p, a=s, d=s, e=ox, f=oy), c) for p, c in zip(parts, cols)]
# ---------- output
def cubics(p):
    for op, a in p.segments:
        if op == 'moveTo': cur = a[0]; yield 'M', a
        elif op == 'lineTo': cur = a[0]; yield 'L', a
        elif op == 'curveTo': cur = a[-1]; yield 'C', a
        elif op == 'qCurveTo':
            if a[-1] is None:  # closed contour made only of off-curve points
                a = a[:-1]; cur = ((a[0][0]+a[-1][0])/2, (a[0][1]+a[-1][1])/2); a = (*a, cur); yield 'M', (cur,)
            for c, e in decomposeQuadraticSegment(a):
                yield 'C', ((cur[0]+2/3*(c[0]-cur[0]), cur[1]+2/3*(c[1]-cur[1])), (e[0]+2/3*(c[0]-e[0]), e[1]+2/3*(c[1]-e[1])), e); cur = e
        elif op in ('closePath', 'endPath'): yield 'Z', ()
def n(v): return f'{v:.3f}'.rstrip('0').rstrip('.') or '0'
class Scene:
    def __init__(s, w, h, items=(), unit='mm'): s.w, s.h, s.items, s.unit = w, h, list(items), unit
    def add(s, *i):
        for x in i: s.items.extend(x if isinstance(x, list) else [x])
        return s
    def svg(s, title="Izzi's", vb=None):
        x, y, w, h = vb or (0, 0, s.w, s.h)
        ps = ''.join(f'<path fill="{C[c][0]}" d="' + ''.join(o+' '.join(n(v) for q in a for v in q) for o, a in cubics(p)) + '"/>' for p, c in s.items)
        u = s.unit if not vb and s.unit else ''
        return f'<svg xmlns="http://www.w3.org/2000/svg" width="{n(w)}{u}" height="{n(h)}{u}" viewBox="{n(x)} {n(y)} {n(w)} {n(h)}"><title>{title}</title>{ps}</svg>'
    def ops(s, k, H, dx, dy, rgb):
        out = []
        for p, c in s.items:
            if rgb: out.append(' '.join(n(int(C[c][0][i:i+2], 16)/255) for i in (1, 3, 5)) + ' rg')
            else: out.append(' '.join(n(v/100) for v in C[c][1]) + ' k')
            for o, a in cubics(p):
                out.append(' '.join(f'{n((q[0]+dx)*k)} {n(H-(q[1]+dy)*k)}' for q in a) + {'M': ' m', 'L': ' l', 'C': ' c', 'Z': 'h'}[o])
            out.append('f')
        return out
    def pdf(s, path, width_pt=None, bleed=0, slug=0, rgb=False, title="Izzi's logo", more=()):
        """vector PDF, CMYK by default. bleed/slug in scene units: scene (0,0,w,h) is the trim size."""
        pages = [s, *more]; objs = {}; n_ = 3; kids = []
        for sc in pages:
            k = width_pt/sc.w if width_pt else 72/25.4
            m = bleed+slug; W, H = (sc.w+2*m)*k, (sc.h+2*m)*k; o = sc.ops(k, H, m, m, rgb)
            b = bleed*k; g = slug*k
            if bleed:  # clip art to the bleed box, then draw crop marks in registration black
                o = ['q', f'{n(g)} {n(g)} {n(W-2*g)} {n(H-2*g)} re W n', *o, 'Q', '1 1 1 1 K 0.25 w']
                t = m*k; L = g*.72
                for X, sx in ((t, -1), (W-t, 1)):
                    for Y, sy in ((t, -1), (H-t, 1)):
                        o.append(f'{n(X)} {n(Y+sy*b)} m {n(X)} {n(Y+sy*(b+L))} l S {n(X+sx*b)} {n(Y)} m {n(X+sx*(b+L))} {n(Y)} l S')
            import zlib; data = zlib.compress('\n'.join(o).encode(), 9)
            tb = m*k; bb = slug*k
            objs[n_] = f'<</Type/Page/Parent 2 0 R/MediaBox[0 0 {n(W)} {n(H)}]/BleedBox[{n(bb)} {n(bb)} {n(W-bb)} {n(H-bb)}]/TrimBox[{n(tb)} {n(tb)} {n(W-tb)} {n(H-tb)}]/Resources<<>>/Contents {n_+1} 0 R>>'.encode()
            objs[n_+1] = f'<</Length {len(data)}/Filter/FlateDecode>>stream\n'.encode()+data+b'\nendstream'
            kids.append(f'{n_} 0 R'); n_ += 2
        objs[1] = b'<</Type/Catalog/Pages 2 0 R>>'; objs[2] = f'<</Type/Pages/Kids[{" ".join(kids)}]/Count {len(kids)}>>'.encode()
        objs[n_] = f'<</Title({title})/Creator(Launch24)>>'.encode()
        b = b'%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; off = {}
        for i in sorted(objs): off[i] = len(b); b += f'{i} 0 obj\n'.encode()+objs[i]+b'\nendobj\n'
        x = len(b); b += f'xref\n0 {n_+1}\n0000000000 65535 f \n'.encode()+b''.join(f'{off[i]:010d} 00000 n \n'.encode() for i in sorted(objs))
        b += f'trailer<</Size {n_+1}/Root 1 0 R/Info {n_} 0 R>>\nstartxref\n{x}\n%%EOF'.encode(); open(path, 'wb').write(b)
    def eps(s, path, width_pt=720):
        k = width_pt/s.w; H = s.h*k; o = s.ops(k, H, 0, 0, False)
        open(path, 'w').write(f"%!PS-Adobe-3.0 EPSF-3.0\n%%BoundingBox: 0 0 {math.ceil(width_pt)} {math.ceil(H)}\n%%HiResBoundingBox: 0 0 {n(width_pt)} {n(H)}\n%%Title: Izzi's logo\n%%DocumentProcessColors: Cyan Magenta Yellow Black\n%%LanguageLevel: 2\n%%EndComments\ngsave\n/m{{moveto}}bind def/l{{lineto}}bind def/c{{curveto}}bind def/h{{closepath}}bind def/f{{fill}}bind def/k{{setcmykcolor}}bind def\n" + '\n'.join(o) + '\ngrestore\nshowpage\n%%EOF\n')
