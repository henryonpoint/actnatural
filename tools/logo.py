# Draws logo.svg. Needs: pip install fonttools brotli, plus the Shrikhand font file as the first argument.
import sys, math
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
F = TTFont(sys.argv[1]); GS = F.getGlyphSet(); CM = F.getBestCmap(); U = F['head'].unitsPerEm
INK, CREAM, RED, GOLD, SUIT = '#17132b', '#fff2d8', '#ff4a36', '#ffb71c', '#2b2550'

# ---- lettering: one line, bent so the ends stand taller than the middle
def bend(x, y):  # x 0..1180, y up from the baseline
    u = (x - 590) / 590; return x + 34, 668 + 26 * (1 - u * u) - y * (1.34 + .42 * u * u + .1 * u) - 10 * u
def outline(ch, x0, k):
    pen = DecomposingRecordingPen(GS); GS[CM[ord(ch)]].draw(pen); out, cur = [], None; P = lambda p: bend(x0 + p[0] * k, p[1] * k); f = lambda p: '%.1f %.1f' % P(p)
    for op, a in pen.value:
        if op == 'moveTo': cur = a[0]; out.append('M' + f(cur))
        elif op == 'lineTo':
            for i in range(1, 7): out.append('L' + f((cur[0] + (a[0][0] - cur[0]) * i / 6, cur[1] + (a[0][1] - cur[1]) * i / 6)))
            cur = a[0]
        elif op == 'qCurveTo':
            pts = list(a)
            for i in range(len(pts) - 1):
                c = pts[i]; e = pts[-1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                for t in range(1, 7): t /= 6; out.append('L' + f(tuple((1 - t) ** 2 * cur[q] + 2 * t * (1 - t) * c[q] + t * t * e[q] for q in (0, 1))))
                cur = e
        elif op == 'curveTo':
            b, c, e = a
            for t in range(1, 10): t /= 9; out.append('L' + f(tuple((1 - t) ** 3 * cur[q] + 3 * t * (1 - t) ** 2 * b[q] + 3 * t * t * (1 - t) * c[q] + t ** 3 * e[q] for q in (0, 1))))
            cur = e
        else: out.append('Z')
    return ''.join(out)
def text():
    adv = lambda c: GS[CM[ord(c)]].width; t = 'Act Natural'; gap = -.018 * U; sp = .14 * U; W = sum(sp if c == ' ' else adv(c) + gap for c in t); k = 1180 / W; x = 0; L = []
    for c in t:
        if c != ' ': L.append(outline(c, x, k))
        x += (sp if c == ' ' else adv(c) + gap) * k
    return ''.join(L)

# ---- drawing tools: smooth shapes, tapered ink lines, automatic light and shadow
n = [0]
def uid(): n[0] += 1; return f'k{n[0]}'
def sm(P, close=True, t=.5):  # smooth curve through points; a third value 1 makes a sharp corner
    N = len(P); d = 'M%.1f %.1f' % P[0][:2]
    for i in range(N if close else N - 1):
        g = lambda j: P[j % N] if close else P[max(0, min(N - 1, j))]
        a, b, c, e = g(i - 1), g(i), g(i + 1), g(i + 2); q = t / 3 * 2
        p1 = b[:2] if len(b) > 2 else (b[0] + (c[0] - a[0]) * q / 2, b[1] + (c[1] - a[1]) * q / 2); p2 = c[:2] if len(c) > 2 else (c[0] - (e[0] - b[0]) * q / 2, c[1] - (e[1] - b[1]) * q / 2)
        d += 'C%.1f %.1f %.1f %.1f %.1f %.1f' % (*p1, *p2, *c[:2])
    return d + ('Z' if close else '')
def flip(P): return [(-p[0], *p[1:]) for p in P]
def brush(P, w=10, c=INK, a=.12, b=.12):  # an ink stroke, thick in the middle and thin at the ends
    pts = []; N = len(P)
    for i in range(N - 1):
        p0, p1, p2, p3 = P[max(0, i - 1)], P[i], P[i + 1], P[min(N - 1, i + 2)]
        for k in range(8): u = k / 8; pts.append(tuple(.5 * (2 * p1[q] + (p2[q] - p0[q]) * u + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * u * u + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * u ** 3) for q in (0, 1)))
    pts.append(P[-1]); L, R = [], []; M = len(pts) - 1
    for i, (x, y) in enumerate(pts):
        x0, y0 = pts[max(0, i - 1)]; x1, y1 = pts[min(M, i + 1)]; l = math.hypot(x1 - x0, y1 - y0) or 1; u = i / M; h = w / 2 * (a + (1 - a) * math.sin(math.pi * min(1, u * 1.0)) ** .6 if u < .5 else b + (1 - b) * math.sin(math.pi * u) ** .6); nx, ny = -(y1 - y0) / l * h, (x1 - x0) / l * h; L.append((x + nx, y + ny)); R.append((x - nx, y - ny))
    return f'<path fill="{c}" d="M' + 'L'.join('%.1f %.1f' % p for p in L + R[::-1]) + 'Z"/>'
def part(d, base, shade, light=None, lw=11, sh=(-15, -13), li=(8, 9), inner=''):  # one shape with a lit edge, a shadow edge and a heavy lower outline
    c = uid(); return f'<path d="{d}" transform="translate(3 4)" fill="{INK}" stroke="{INK}" stroke-width="{lw}" stroke-linejoin="round"/><path d="{d}" fill="{light or base}" stroke="{INK}" stroke-width="{lw}" stroke-linejoin="round"/><clipPath id="{c}"><path d="{d}"/></clipPath><g clip-path="url(#{c})"><path d="{d}" fill="{base}"' + (f' transform="translate({li[0]} {li[1]})"' if light else '') + f'/>{inner}<path fill="{shade}" fill-rule="evenodd" transform="translate({sh[0]} {sh[1]})" d="M-900 -900H900V900H-900Z{d}"/></g>'
def fill(d, c, o=1): return f'<path d="{d}" fill="{c}"' + (f' opacity="{o}"' if o < 1 else '') + '/>'
def el(x, y, a, b=None, r=0, c=INK, extra=''): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b or a}" fill="{c}" transform="rotate({r} {x} {y})" {extra}/>'
def eye(x, y, a, b, lid, tilt, iris, skin, skin2, pr=.5, look=(0, 2), low=0):
    c = uid(); yl = -b + 2 * b * lid
    return f'<g transform="translate({x} {y}) rotate({tilt})"><ellipse rx="{a}" ry="{b}" fill="#fffef6"/><clipPath id="{c}"><ellipse rx="{a}" ry="{b}"/></clipPath><g clip-path="url(#{c})"><path d="M-99 -99H99V{yl + 9:.0f}H-99Z" fill="#c9c3e6"/><g class="e"><g transform="translate({look[0]} {look[1]})"><circle r="{b * pr:.1f}" fill="{INK}"/><circle r="{b * pr - 4:.1f}" fill="{iris}"/><path d="M{-b} 0A{b * pr - 4:.1f} {b * pr - 4:.1f} 0 0 1 {b} 0V-99H-99Z" fill="{INK}" opacity=".28"/><circle r="{b * pr * .5:.1f}" fill="{INK}"/><circle cx="{-b * pr * .32:.1f}" cy="{-b * pr * .34:.1f}" r="{b * pr * .25:.1f}" fill="#fff"/><circle cx="{b * pr * .34:.1f}" cy="{b * pr * .34:.1f}" r="{b * pr * .13:.1f}" fill="#fff"/></g></g><path d="M-99 -99H99V{yl:.0f}H-99Z" fill="{skin}"/><path d="M-99 {yl - 9:.0f}H99V{yl:.0f}H-99Z" fill="{skin2}"/>' + (f'<path d="M-99 {b - low:.0f}Q0 {b - low - 7:.0f} 99 {b - low:.0f}V99H-99Z" fill="{skin}"/><path d="M-99 {b - low:.0f}Q0 {b - low - 7:.0f} 99 {b - low:.0f}" stroke="{INK}" stroke-width="7" fill="none"/>' if low else '') + f'<path d="M-99 {yl:.0f}H99" stroke="{INK}" stroke-width="11"/></g><ellipse rx="{a}" ry="{b}" fill="none" stroke="{INK}" stroke-width="9"/></g>'
def teeth(P, h, w, c='#fffdf0', dy=1, gold=-1):  # a row of pointy teeth hanging from a line of points
    return ''.join(f'<path d="{sm([(x - w / 2, y, 1), (x - w * .3, y + dy * h * .55), (x + w * .02, y + dy * h, 1), (x + w * .36, y + dy * h * .5), (x + w / 2, y, 1)])}" fill="{GOLD if i == gold else c}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>' for i, (x, y) in enumerate(P))
W = lambda k, x, y, s, r, d, body: f'<g transform="translate({x} {y}) rotate({r}) scale({s})"><g class="w" style="animation-delay:{d}s">{body}</g></g>'

# ---- gator: fedora, trench coat, enormous smug grin
G1, G2, G3 = '#3fbf4e', '#1c7d55', '#a4ec5c'
coat = part(sm([(-175, 420, 1), (-168, 250), (-110, 176), (0, 160), (110, 176), (168, 250), (175, 420, 1)]), '#c98f4e', '#8a5636', '#eab86c', inner=fill('M-60 160L0 330L60 160Z', '#2d2454') + fill('M-14 200L0 190L14 200L20 330H-20Z', RED)) + part(sm([(-64, 150, 1), (-128, 190, 1), (-104, 246, 1), (-126, 268, 1), (0, 400, 1), (-22, 300)]), '#dba35c', '#9a6440', '#f6cd86') + part(sm(flip([(-64, 150, 1), (-128, 190, 1), (-104, 246, 1), (-126, 268, 1), (0, 400, 1), (-22, 300)])), '#dba35c', '#9a6440', '#f6cd86')
gjaw = part(sm([(-116, 84), (-100, 150), (-48, 192), (20, 196), (84, 164), (122, 70), (0, 90)]), '#f4e58a', '#c39a4c', None)
gmouth = f'<path id="gm" d="{sm([(-120, 70, 1), (-60, 92), (0, 98), (66, 86), (134, 40, 1), (116, 104), (70, 146), (0, 162), (-62, 150), (-104, 116)])}" fill="#4a1030" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>' + fill(sm([(-60, 146), (-20, 118), (20, 124), (64, 138), (10, 158)]), '#ff5a78') + teeth([(-78, 132), (-46, 148), (-12, 155), (22, 154), (56, 144), (86, 124)], 24, 26, dy=-1)
gface = part(sm([(-74, -20), (-92, -78), (-62, -120), (-20, -104), (0, -92), (20, -104), (64, -122), (94, -80), (76, -20), (0, 20)]), G1, G2, G3) + part(sm([(-66, -22), (-34, -40), (0, -34), (36, -42), (68, -24), (104, 6), (142, 34), (134, 64), (72, 92), (0, 102), (-64, 96), (-124, 76), (-136, 40), (-104, 10)]), G1, G2, G3, inner=''.join(el(x, y, r, r * .7, 0, G2, 'opacity=".5"') for x, y, r in [(-96, 30, 9), (-78, 50, 6), (-104, 52, 5), (92, 26, 8), (76, 46, 6), (0, 46, 7), (-22, 62, 5), (20, 64, 5)]))
gface += teeth([(-108, 80), (-76, 92), (-42, 99), (-8, 102), (26, 100), (60, 94), (92, 80), (120, 62)], 32, 30, gold=5) + part(sm([(-48, -14), (-34, -34), (-14, -28), (-14, -10), (-30, -4)]), G1, G2, G3, 8, (-6, -5), (4, 4)) + part(sm(flip([(-48, -14), (-34, -34), (-14, -28), (-14, -10), (-30, -4)])), G1, G2, G3, 8, (-6, -5), (4, 4)) + el(-28, -16, 7, 4.5, -20) + el(30, -16, 7, 4.5, 20) + brush([(112, 20), (134, 24), (146, 42), (140, 58)], 9) + brush([(-116, 58), (-130, 66), (-132, 80)], 9)
gface += eye(-47, -78, 35, 33, .46, 6, '#ff9a1c', G1, G2, .62, (8, 4)) + eye(48, -82, 37, 36, .3, -8, '#ff9a1c', G1, G2, .6, (8, 4)) + brush([(-92, -98), (-54, -116), (-12, -94)], 17) + brush([(10, -116), (50, -146), (98, -118)], 17)
hat = part(sm([(-168, -124), (-190, -142), (-150, -152), (0, -170), (150, -176), (192, -178), (176, -150), (90, -116), (0, -106), (-90, -106)]), '#5b46c9', '#2f2178', '#9a86ff') + part(sm([(-100, -138, 1), (-96, -200), (-74, -248), (-34, -262), (0, -240), (40, -270), (82, -256), (98, -210), (104, -154, 1), (0, -132)]), '#5b46c9', '#2f2178', '#9a86ff', inner=fill(sm([(-110, -130, 1), (-104, -176, 1), (0, -166), (108, -192, 1), (112, -140, 1), (0, -122)]), RED) + fill(sm([(-6, -240), (4, -200), (-8, -180), (-14, -205)]), '#2f2178')) + brush([(-101, -174), (0, -164), (101, -188)], 7)
claw = part(sm([(158, -40), (196, -60), (214, -100), (206, -134), (190, -150), (178, -128), (170, -152), (152, -160), (150, -132), (140, -150), (122, -148), (128, -112), (130, -80)]), G1, G2, G3) + ''.join(el(x, y, 9, 7, r, '#fff8dc', f'stroke="{INK}" stroke-width="5"') for x, y, r in [(191, -150, 60), (157, -160, 70), (126, -150, 70)]) + brush([(172, -128), (166, -110)], 7) + brush([(146, -132), (146, -114)], 7)
sleeve = part(sm([(110, 220), (150, 120), (138, -40), (206, -52), (232, 100), (196, 280), (130, 330)]), '#c98f4e', '#8a5636', '#eab86c') + part(sm([(130, -34), (170, -30), (210, -48), (216, -18), (172, 0), (132, -4)]), '#dba35c', '#9a6440', '#f6cd86')
gator = sleeve + coat + gjaw + gmouth + gface + hat + claw

# ---- penguin: mirrored shades, spiky crest, puffer jacket and a gold chain
P1, P2, P3 = '#2f3f94', '#161a4c', '#6f8cf5'
puff = lambda P, c, s, l: part(sm(P), c, s, l)
pbody = ''.join(puff([(-120 - i * 9, 128 + i * 58), (-60, 112 + i * 60), (0, 118 + i * 60), (60, 112 + i * 60), (120 + i * 9, 128 + i * 58), (136 + i * 9, 160 + i * 58), (110, 186 + i * 60), (0, 192 + i * 60), (-110, 186 + i * 60), (-136 - i * 9, 160 + i * 58)], '#ff5a36', '#b0243c', '#ffa05a') for i in (3, 2, 1, 0)) + brush([(0, 190), (0, 380)], 9) + puff([(-88, 96), (-40, 116), (0, 122), (40, 116), (88, 96), (100, 126), (60, 156), (0, 164), (-60, 156), (-100, 126)], '#ff7a42', '#c23440', '#ffbe78')
chain = ''.join(f'<ellipse cx="{math.sin(a) * 78:.0f}" cy="{132 + math.cos(a) * 66:.0f}" rx="11" ry="8" transform="rotate({-math.degrees(a):.0f} {math.sin(a) * 78:.0f} {132 + math.cos(a) * 66:.0f})" fill="{GOLD}" stroke="{INK}" stroke-width="6"/>' for a in [x * .235 for x in range(-6, 7)]) + part(sm([(-20, 196), (0, 188), (20, 196), (26, 218), (0, 236), (-26, 218)]), GOLD, '#d9781c', '#fff0a0', 8, (-6, -6), (4, 4))
phead = part(sm([(-52, -92, 1), (-78, -150, 1), (-28, -124), (-22, -176, 1), (8, -128), (40, -168, 1), (44, -108, 1)]), P1, P2, P3) + part(sm([(-104, 14), (-100, -52), (-60, -106), (0, -122), (60, -106), (100, -52), (104, 14), (82, 82), (0, 118), (-82, 82)]), P1, P2, P3, inner=fill(sm([(0, -34, 1), (-34, -76), (-84, -56), (-90, 10), (-70, 76), (0, 106), (70, 76), (90, 10), (84, -56), (34, -76)]), '#fffaf0') + fill(sm([(60, 100), (92, 40), (92, -40), (70, -10), (62, 50), (20, 100)]), '#c3bfe6') + fill(sm([(-104, 30), (-82, 24), (-74, 60), (-90, 80)]), GOLD) + fill(sm([(104, 30), (84, 24), (78, 60), (92, 80)]), '#e08a1c'))
pbeak = part(sm([(-40, 46), (0, 60), (44, 38), (30, 74), (2, 84), (-26, 72)]), '#e0641c', '#a83a1c') + part(sm([(-60, 44, 1), (-36, 14), (0, 0), (38, 12), (66, 28, 1), (34, 52), (2, 62), (-32, 56)]), '#ff9a24', '#dd5e1a', '#ffd45c') + el(-10, 20, 4, 3) + el(12, 19, 4, 3) + brush([(-72, 38), (-60, 46), (-54, 52)], 8) + brush([(60, 32), (76, 24), (80, 14)], 9)
def lens(s):
    c = uid(); d = sm([(s * 8, -44, 1), (s * 50, -58), (s * 98, -56, 1), (s * 98, -20), (s * 72, 12), (s * 34, 12), (s * 10, -14)]); return f'<path d="{d}" transform="translate(3 4)" fill="{INK}" stroke="{INK}" stroke-width="16"/><path d="{d}" fill="#3a1a7a" stroke="{INK}" stroke-width="15" stroke-linejoin="round"/><clipPath id="{c}"><path d="{d}"/></clipPath><g clip-path="url(#{c})"><path d="M-120 -24H120V20H-120Z" fill="#ff3f8a"/><path d="M-120 -8H120V20H-120Z" fill="#ffb02e"/><path d="M{s * 53 - 34} 20L{s * 53 - 4} -70H{s * 53 + 14}L{s * 53 - 16} 20ZM{s * 53 + 4} 20L{s * 53 + 34} -70H{s * 53 + 41}L{s * 53 + 11} 20Z" fill="#fff" opacity=".85"/></g>'
penguin = pbody + chain + phead + pbeak + lens(-1) + lens(1) + brush([(-14, -36), (0, -42), (14, -36)], 13, INK, .8, .8) + brush([(-92, -78), (-54, -92), (-18, -76)], 14) + brush([(14, -92), (54, -116), (94, -92)], 14)

# ---- rat: backwards cap, hoodie, stolen donut, huge mischievous grin
R1, R2, R3 = '#b5794f', '#6d3a3a', '#eab27c'
def ear(s): return part(sm([(s * 58, -66), (s * 66, -136), (s * 118, -166), (s * 168, -136), (s * 172, -76), (s * 130, -36), (s * 84, -34)]), R1, R2, R3) + part(sm([(s * 84, -72), (s * 90, -118), (s * 122, -138), (s * 150, -114), (s * 148, -76), (s * 120, -54)]), '#ff8f9a', '#c74a6c', None, 7, (-12, -14) if s < 0 else (-16, -14))
rbody = part(sm([(-160, 420, 1), (-150, 240), (-96, 150), (0, 130), (96, 150), (150, 240), (160, 420, 1)]), '#8be04a', '#3a9a56', '#d4ff86') + part(sm([(-96, 110), (-40, 150), (0, 158), (40, 150), (96, 110), (112, 150), (60, 196), (0, 206), (-60, 196), (-112, 150)]), '#8be04a', '#3a9a56', '#d4ff86') + brush([(-34, 190), (-38, 240), (-32, 276)], 13, '#fff') + brush([(36, 190), (42, 236), (36, 264)], 13, '#fff')
rhead = part(sm([(-88, -52), (-40, -96), (24, -100), (80, -66), (98, -10), (118, 24, 1), (94, 28), (108, 54, 1), (78, 56), (40, 92), (-14, 104), (-62, 84), (-84, 52), (-112, 50, 1), (-96, 28), (-120, 14, 1), (-98, -10)]), R1, R2, R3) + part(sm([(-66, 18), (-40, -8), (0, -18), (44, -10), (72, 14), (84, 52), (52, 92), (0, 110), (-50, 92), (-80, 54)]), '#ffe4bd', '#d79a7a', None)
rmouth = f'<path d="{sm([(-70, 40, 1), (-30, 54), (20, 52), (88, 16, 1), (78, 62), (44, 92), (0, 100), (-40, 82)])}" fill="#4a1030" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>' + fill(sm([(-30, 82), (0, 72), (50, 76), (30, 92), (0, 97)]), '#ff5a78') + f'<path d="{sm([(-66, 42, 1), (-30, 54), (20, 52), (84, 20, 1), (76, 40, 1), (24, 66), (-30, 68), (-58, 56, 1)])}" fill="#fffdf0" stroke="{INK}" stroke-width="5"/>' + ''.join(f'<path d="{sm([(x, 52, 1), (x + 25, 52, 1), (x + 24, 84), (x + 13, 89), (x + 1, 84)])}" fill="#fffdf0" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>' for x in (-22, 4)) + brush([(78, 24), (92, 12), (98, -2)], 10) + brush([(-64, 44), (-76, 36), (-78, 26)], 8)
rnose = part(sm([(-32, 2), (-20, -16), (4, -20), (28, -14), (36, 4), (18, 22), (2, 28), (-18, 22)]), '#ff5a78', '#b8285c', '#ffb0b8', 9, (-8, -8), (5, 5)) + el(-10, -6, 7, 4, -20, '#fff')
rwh = ''.join(brush(p, 6, INK, .9, .05) for p in [[(64, 26), (120, 12), (170, 18)], [(68, 40), (124, 40), (172, 56)], [(-62, 30), (-116, 22), (-160, 34)], [(-66, 44), (-116, 48), (-156, 68)]])
rcap = part(sm([(-98, -58, 1), (-94, -112), (-50, -152), (10, -158), (68, -136), (96, -86), (98, -52, 1), (50, -76), (0, -82), (-50, -76)]), '#ff4a36', '#a81c48', '#ff9a72', inner=fill(sm([(-14, -170), (0, -130), (-4, -70), (30, -70), (34, -130), (24, -170)]), '#fff2d8')) + part(sm([(-100, -54), (-50, -74), (0, -80), (50, -74), (100, -48), (98, -30), (50, -54), (0, -60), (-50, -54), (-98, -36)]), '#ffb71c', '#d9701c', '#fff0a0', 9, (-5, -7), (3, 4)) + el(12, -158, 11, 7, 0, GOLD, f'stroke="{INK}" stroke-width="7"')
reyes = eye(-42, -24, 28, 28, .36, 10, '#ffc62e', R1, R2, .56, (9, 3), 9) + eye(44, -30, 31, 32, .16, -8, '#ffc62e', R1, R2, .5, (9, 3)) + brush([(-80, -40), (-44, -58), (-12, -40)], 14) + brush([(10, -60), (46, -80), (84, -54)], 14)
donut = part(sm([(-176, 86), (-164, 40), (-120, 22), (-78, 40), (-64, 84), (-80, 126), (-122, 144), (-162, 128)]), '#e8a24c', '#a85c30', '#ffd08a') + part(sm([(-168, 84), (-156, 46), (-120, 30), (-84, 46), (-72, 82), (-84, 106), (-98, 98), (-112, 120), (-128, 104), (-146, 116), (-158, 100)]), '#ff6fae', '#c43a86', '#ffc0dc', 7, (-6, -7), (4, 5)) + el(-120, 78, 15, 12, 0, '#8a4630', f'stroke="{INK}" stroke-width="7"') + ''.join(brush([(x, y), (x + dx, y + dy)], 7, c, .8, .8) for x, y, dx, dy, c in [(-150, 66, 8, -8, '#fff'), (-128, 44, 11, 3, '#ffe14a'), (-98, 54, 6, 9, '#7ff0ff'), (-92, 82, 3, 10, '#fff'), (-140, 92, 9, 4, '#7ff0ff')])
rhand = part(sm([(-150, 150), (-160, 116), (-142, 108), (-132, 128), (-126, 106), (-108, 106), (-106, 130), (-96, 110), (-80, 116), (-84, 152), (-104, 190), (-142, 190)]), '#ff9da6', '#c4567a', '#ffd0cc', 9, (-9, -9), (5, 5)) + part(sm([(-168, 330), (-160, 210), (-146, 172), (-96, 172), (-80, 220), (-70, 330)]), '#8be04a', '#3a9a56', '#d4ff86')
rat = ear(-1) + ear(1) + rbody + rhead + rwh + rmouth + rnose + reyes + rcap + donut + rhand

# ---- pigeon: completely unhinged, flight goggles, bomber jacket, one wing up
B1, B2, B3 = '#7f97dc', '#43408f', '#c3d8ff'
feather = lambda P: part(sm(P), B1, B2, B3)
wingp = ''.join(feather(P) for P in [[(90, 230), (190, 180), (262, 130), (276, 146), (220, 220), (110, 290)], [(84, 200), (184, 120), (266, 52), (284, 66), (222, 170), (104, 260)], [(74, 180), (160, 70), (238, -26), (260, -16), (212, 104), (96, 232)], [(60, 176), (120, 40), (178, -70), (204, -66), (180, 60), (84, 216)]])
nbody = part(sm([(-150, 420, 1), (-146, 240), (-104, 172), (0, 150), (104, 172), (146, 240), (150, 420, 1)]), '#a8622e', '#5f2c36', '#e09a4c') + part(sm([(-60, 60), (-74, 130), (-60, 186), (0, 206), (60, 186), (74, 130), (60, 60)]), '#1fc7a4', '#127a86', None, inner=fill(sm([(-90, 150), (0, 176), (90, 150), (90, 220), (-90, 220)]), '#c35cf0') + brush([(-60, 112), (-20, 126), (20, 126), (60, 112)], 7, '#8dffd6') + brush([(-60, 142), (-20, 158), (20, 158), (60, 142)], 7, '#8dffd6')) + ''.join(part(sm([(s * 40, 176), (s * 100, 140), (s * 142, 168), (s * 128, 220), (s * 84, 232), (s * 30, 290), (s * 14, 250)]), '#fff2d8', '#cdb0a8', None) for s in (-1, 1)) + brush([(0, 270), (0, 400)], 9)
nhead = part(sm([(-20, -108, 1), (-40, -152, 1), (-4, -128), (12, -164, 1), (26, -112, 1)]), B1, B2, B3) + part(sm([(-88, -10), (-80, -72), (-40, -110), (0, -116), (44, -108), (82, -70), (90, -8), (76, 60), (50, 100), (0, 112), (-50, 100), (-76, 60)]), B1, B2, B3)
nmouth = part(sm([(-30, 52), (0, 60), (32, 50), (24, 90), (0, 122), (-22, 92)]), '#4a4468', '#241d40', '#8a84ac') + f'<path d="{sm([(-32, 40, 1), (0, 48), (36, 36, 1), (22, 78), (0, 100), (-18, 80)])}" fill="#4a1030" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>' + fill(sm([(-12, 76), (2, 62), (16, 72), (0, 94)]), '#ff5a78') + part(sm([(-42, 26, 1), (-20, 0), (0, -8), (22, -2), (46, 22, 1), (24, 38), (0, 58), (-20, 40)]), '#5a547c', '#2a2348', '#a29cc6') + part(sm([(-32, 6), (-16, -14), (0, -4), (16, -14), (34, 4), (16, 14), (0, 8), (-16, 14)]), '#fff8ea', '#c9b8c8', None, 8, (-6, -6))
neyes = eye(-46, -34, 38, 39, .02, 0, '#ff6a1c', B1, B2, .42, (5, 0)) + eye(48, -38, 32, 33, .1, 4, '#ff6a1c', B1, B2, .42, (-5, 2)) + brush([(-90, -78), (-54, -92), (-16, -78)], 13) + brush([(20, -78), (52, -84), (86, -62)], 13)
gog = part(sm([(-88, -84), (-40, -112), (0, -118), (44, -112), (88, -82), (84, -100), (44, -132), (0, -138), (-42, -132), (-86, -104)]), '#7a4226', '#43203a', None, 9) + ''.join(part(sm([(x - 38, -122), (x - 24, -146), (x, -152), (x + 26, -144), (x + 38, -120), (x + 22, -100), (x, -94), (x - 24, -100)]), GOLD, '#c4681c', '#fff0a0', 9, (-6, -6), (4, 4)) + part(sm([(x - 25, -122), (x - 14, -138), (x, -141), (x + 16, -136), (x + 25, -121), (x + 14, -108), (x, -105), (x - 16, -109)]), '#5fe0f0', '#2a86c4', '#d8ffff', 7, (-6, -7), (5, 5)) + brush([(x - 12, -114), (x + 6, -134)], 7, '#fff') for x in (-40, 42))
pigeon = wingp + nbody + nhead + neyes + nmouth + gog

# ---- possum: feral smile, ragged ears, hoodie, claws over the letters
O1, O2, O3 = '#9b93b8', '#4f4478', '#d6d0f0'
def oear(s): return part(sm([(s * 44, -78), (s * 62, -136), (s * 104, -172), (s * 122, -150, 1), (s * 128, -168), (s * 154, -140), (s * 150, -92), (s * 112, -54)]), '#40365e', '#1f1838', '#7d70b0') + part(sm([(s * 78, -104), (s * 100, -146), (s * 134, -130), (s * 126, -96), (s * 102, -76)]), '#ff8fa8', '#b8457a', None, 6, (-9, -9))
obody = part(sm([(-160, 420, 1), (-150, 240), (-100, 150), (0, 130), (100, 150), (150, 240), (160, 420, 1)]), '#ff4f9a', '#9a1f78', '#ffa0c8', inner=''.join(fill(f'M-200 {y}Q0 {y + 34} 200 {y}V{y + 26}Q0 {y + 60} -200 {y + 26}Z', '#2d2454') for y in (190, 246, 302)))
ohead = part(sm([(-96, -40), (-62, -92), (-20, -112, 1), (-10, -138, 1), (4, -116), (22, -142, 1), (28, -110, 1), (66, -90), (98, -38), (124, -14, 1), (100, 4), (118, 30, 1), (86, 36), (56, 84), (24, 116), (-24, 116), (-56, 84), (-86, 36), (-118, 34, 1), (-100, 6), (-124, -12, 1)]), O1, O2, O3, inner=fill(sm([(0, -120, 1), (-16, -78), (-60, -78), (-88, -20), (-80, 40), (-30, 118), (30, 118), (80, 40), (90, -20), (60, -78), (18, -78)]), '#fffaf2') + fill(sm([(90, 20), (70, 40), (40, 110), (90, 110), (120, 40)]), '#cbbfe2') + fill(sm([(-10, -10), (-20, -58), (-64, -74), (-96, -46), (-92, 0), (-54, 10)]), '#4a3f70') + fill(sm([(10, -10), (20, -62), (64, -80), (98, -50), (94, 0), (54, 10)]), '#4a3f70'))
omouth = f'<path d="{sm([(-84, 30, 1), (-40, 56), (0, 62), (44, 52), (92, 14, 1), (78, 66), (40, 104), (0, 116), (-40, 100), (-70, 70)])}" fill="#4a1030" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>' + teeth([(-54, 88), (-32, 102), (-8, 110), (16, 109), (38, 100), (58, 84)], 17, 19, dy=-1) + teeth([(-66, 44), (-44, 55), (-22, 61), (0, 62), (22, 59), (44, 52), (66, 38)], 19, 21) + teeth([(-56, 50), (56, 45)], 36, 21) + part(sm([(8, 84), (34, 74), (56, 86), (66, 122), (54, 146), (32, 140), (22, 112)]), '#ff5a78', '#b8285c', '#ffa8b4', 8, (-7, -7), (4, 4)) + brush([(36, 92), (46, 112), (46, 126)], 5) + brush([(86, 18), (98, 6), (100, -8)], 10) + brush([(-80, 34), (-94, 24), (-96, 12)], 9)
onose = part(sm([(-26, 24), (-14, 8), (2, 5), (20, 9), (30, 24), (14, 40), (2, 46), (-12, 40)]), '#ff6f8e', '#b8346c', '#ffc4cc', 9, (-7, -7), (4, 5)) + el(-6, 17, 6, 3.5, -20, '#fff')
oeyes = eye(-44, -32, 32, 33, .06, 0, '#ff3f6a', '#4a3f70', '#2d2454', .4, (6, 1)) + eye(46, -34, 27, 24, .34, -14, '#ff3f6a', '#4a3f70', '#2d2454', .52, (3, 3), 8) + brush([(-86, -72), (-50, -88), (-16, -66)], 13) + brush([(16, -54), (50, -78), (88, -74)], 13) + brush([(62, 0), (78, -4), (88, -12)], 6)
owh = ''.join(brush(p, 6, INK, .9, .05) for p in [[(66, 30), (120, 34), (166, 22)], [(62, 44), (116, 58), (158, 56)], [(-62, 40), (-116, 46), (-164, 40)], [(-56, 54), (-108, 70), (-150, 76)]])
possum = oear(-1) + oear(1) + obody + ohead + owh + omouth + onose + oeyes

crew = W(0, 866, 238, .98, 5, -.6, pigeon) + W(0, 404, 300, 1.02, -4, -1.2, gator) + W(0, 178, 372, .95, -7, 0, rat) + W(0, 1092, 378, .97, 7, -2, possum) + W(0, 648, 378, .96, 1, -2.8, penguin)
def grip(x, y, r): return f'<g transform="translate({x} {y}) rotate({r}) scale(.8)">' + part(sm([(-42, -30), (-20, -46), (22, -46), (44, -28), (48, 14), (40, 38), (27, 38), (22, 12), (17, 44), (2, 50), (-9, 44), (-9, 12), (-16, 40), (-32, 42), (-44, 20)]), '#ff9db0', '#c0507e', '#ffd2d4', 10, (-9, -9), (5, 6)) + ''.join(el(a, b, 8, 11, 0, '#fff', f'stroke="{INK}" stroke-width="5"') for a, b in [(-25, 42), (3, 50), (33, 39)]) + '</g>'

# ---- put it together
SK = ''; rx = 300
for i, (w, h) in enumerate([(52, 120), (40, 190), (66, 150), (46, 236), (58, 176), (44, 262), (62, 200), (40, 280), (56, 216), (48, 158), (60, 230), (44, 170), (56, 130)]):
    SK += f'<path d="M{rx} 640V{470 - h}H{rx + w}V640Z" fill="#3a1f86"/>' + ''.join(f'<rect x="{rx + 9 + a * 15}" y="{486 - h + b * 22}" width="8" height="12" fill="{GOLD if (a * 7 + b * 5 + i * 3) % 4 else "#6a3fc4"}"/>' for a in range((w - 10) // 15) for b in range(9)); rx += w + 1
T = text(); ext = ''.join(f'<use href="#t" x="{-i * .55:.1f}" y="{i}"/>' for i in range(32, 0, -3))
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -8 1296 884" role="img" aria-label="Act Natural"><style>.e{{animation:e 7s infinite}}.w{{animation:w 4s ease-in-out infinite}}@keyframes e{{0%,40%{{transform:translate(-7px,0)}}44%,80%{{transform:translate(5px,0)}}84%,100%{{transform:translate(-7px,0)}}}}@keyframes w{{50%{{transform:translateY(-8px)}}}}@media(prefers-reduced-motion:reduce){{.e,.w{{animation:none}}}}</style><defs><path id="t" d="{T}"/><clipPath id="tc"><use href="#t"/></clipPath><clipPath id="sun"><circle cx="628" cy="400" r="372"/></clipPath></defs><circle cx="628" cy="400" r="372" fill="{INK}" stroke="{INK}" stroke-width="26"/><g clip-path="url(#sun)"><path d="M0 0H1300V900H0Z" fill="#5a2bd6"/><path d="M0 170Q628 90 1300 170V900H0Z" fill="#8f35e0"/><path d="M0 290Q628 210 1300 290V900H0Z" fill="#e23fb0"/><path d="M0 390Q628 320 1300 390V900H0Z" fill="#ff7a5a"/><circle cx="640" cy="122" r="62" fill="#fff0b0"/><circle cx="662" cy="108" r="13" fill="#f2d27a"/><circle cx="622" cy="140" r="9" fill="#f2d27a"/>{SK}</g>{crew}<g transform="translate(0 104)"><g fill="{INK}" stroke="{INK}" stroke-linejoin="round" stroke-width="42"><use href="#t" x="-17" y="32"/><use href="#t" x="-8" y="16"/><use href="#t"/></g><g fill="#e0245e">{ext}</g><use href="#t" fill="{CREAM}" stroke="{INK}" stroke-width="13" stroke-linejoin="round" paint-order="stroke"/><g clip-path="url(#tc)"><path d="M0 600Q624 646 1260 580V780H0Z" fill="{GOLD}"/><path d="M0 646Q624 690 1260 626V780H0Z" fill="#ff8a1c"/><use href="#t" fill="none" stroke="#fff" stroke-width="9" transform="translate(5 7)" opacity=".75" clip-path="url(#tc)"/></g></g>{grip(1000, 566, -8)}{grip(1106, 548, 6)}</svg>'
open('logo.svg', 'w').write(svg); print(len(svg))
