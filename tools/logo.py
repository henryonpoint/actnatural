# Draws logo.svg: the name in disguise. ACT is printed on the hat, NATURAL is the face, its two As are the eyes, and the mustache is fake.
# Lettering: Titan One (SIL Open Font License), turned into outlines.
#   python3 tools/logo.py path/to/font.woff2 [out.svg]
import sys, math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
F = TTFont(sys.argv[1]); GS = F.getGlyphSet(); CM = F.getBestCmap(); out = sys.argv[2] if len(sys.argv) > 2 else 'logo.svg'
INK = '#1b1638'
def glyph(ch):
    g = GS[CM[ord(ch)]]; b = BoundsPen(GS); g.draw(b); return g, b.bounds
def word(text, cx, base, h, bow=0, turn=0, gap=8, grow=0, flat=False):
    """Letters set along a curve. Returns [(path, centre x, centre y, scale, angle, char)]"""
    G = [glyph(c) for c in text]; n = len(text); S = []
    for i, (g, b) in enumerate(G):
        u = abs(i - (n - 1) / 2) / ((n - 1) / 2); s = h * (1 + grow * u * u) / (b[3] - b[1] if text[i] not in 'CU' else (b[3] - b[1]) * .975); S.append(s)
    W = [(b[2] - b[0]) * s for (g, b), s in zip(G, S)]; x = cx - (sum(W) + gap * (n - 1)) / 2; L = []; tot = sum(W) + gap * (n - 1)
    for (g, b), s, w, ch in zip(G, S, W, text):
        mx = x + w / 2; u = (mx - cx) / (tot / 2); y = base + bow * u * u; a = turn * u; c, q = math.cos(a), math.sin(a); H = (b[3] - b[1]) * s; ox, oy = (b[0] + b[2]) / 2, b[1]
        p = SVGPathPen(GS, ntos=lambda v: f'{v:.1f}'); g.draw(TransformPen(p, (c * s, q * s, q * s, -c * s, mx - (c * ox + q * oy) * s, y - (q * ox - c * oy) * s))); L.append((p.getCommands(), mx, y, H, a, ch)); x += w + gap
    return L
E = []; add = E.append
def letters(L, fill, side, lo, depth, w, dx=0):
    P = ' '.join(l[0] for l in L); add(f'<g stroke-linejoin="round"><g stroke="{INK}" stroke-width="{w}" fill="{INK}">' + ''.join(f'<path d="{P}" transform="translate({dx*k/3:.1f} {depth*k/3:.1f})"/>' for k in range(4)) + '</g>')
    add(f'<g fill="{side}">' + ''.join(f'<path d="{P}" transform="translate({dx*k/12:.1f} {depth*k/12:.1f})"/>' for k in range(12, 0, -1)) + '</g>')
    add(f'<path d="{P}" fill="{fill}"/><g clip-path="url(#c{len(E)})"><path d="{lo[1]}" fill="{lo[0]}"/></g><clipPath id="c{len(E)}"><path d="{P}"/></clipPath></g>')
# ---- the parts
ACT = word('ACT', 596, 336, 196, bow=6, turn=.05, gap=14); NAT = word('NATURAL', 600, 706, 1, gap=0)
wide = NAT[-1][1] - NAT[0][1]; NAT = word('NATURAL', 600, 752, 1085 / wide, bow=-34, turn=-.085, gap=13, grow=.14)
A = [l for l in NAT if l[5] == 'A']; eyes = []
for l in A: a = l[4]; H = l[3]; eyes.append((l[1] + math.sin(a) * H * .56, l[2] - math.cos(a) * H * .56, a))
crown = 'M262 414 C270 300 262 176 318 104 C362 48 452 56 524 82 C566 97 634 97 676 82 C748 56 838 48 882 104 C938 176 930 300 938 414 Z'
brim = 'M66 424 C40 384 74 356 126 372 C262 414 938 414 1074 372 C1126 356 1160 384 1134 424 C1088 500 850 520 600 520 C350 520 112 500 66 424 Z'
st = 'M600 806 C560 772 470 762 404 792 C352 816 318 812 292 786 C284 846 344 890 432 884 C510 878 566 862 600 838 C634 862 690 878 768 884 C856 890 916 846 908 786 C882 812 848 816 796 792 C730 762 640 772 600 806 Z'
sil = lambda w, c: f'<g fill="{c}" stroke="{c}" stroke-width="{w}" stroke-linejoin="round"><path d="{crown}"/><path d="{brim}"/>' + f'<g stroke-width="{w+22}">' + ''.join(f'<path d="{l[0]}"/><path d="{l[0]}" transform="translate(0 24)"/>' for l in NAT) + '</g>' + f'<path d="{st}" transform="translate(0 8) rotate(-4 600 830)"/>' + ''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="74"/>' for x, y, a in eyes) + '</g>'
add(sil(62, INK)); add(sil(38, '#fffaf0'))
# hat
add(f'<path d="{crown}" fill="#12a89d" stroke="{INK}" stroke-width="16" stroke-linejoin="round"/><clipPath id="cr"><path d="{crown}"/></clipPath><g clip-path="url(#cr)"><path d="M780 40 C850 160 820 300 850 430 L960 430 L960 40 Z" fill="#0b8583"/><path d="M300 150 C322 96 372 78 420 84 C372 110 336 168 326 246 C318 300 306 262 300 150 Z" fill="#5fe0cc"/><path d="M524 82 C560 128 640 128 676 82 C650 160 550 160 524 82 Z" fill="#0b8583"/><path d="M240 352 C400 392 800 392 960 352 L960 440 L240 440 Z" fill="#ff4f6d" stroke="{INK}" stroke-width="12"/></g>')
letters(ACT, '#fffaf0', '#ff4f6d', ('#ffe3b8', 'M200 262 C420 290 780 290 1000 262 L1000 420 L200 420 Z'), 16, 26)
add(f'<path d="{brim}" fill="#12a89d" stroke="{INK}" stroke-width="16" stroke-linejoin="round"/><clipPath id="br"><path d="{brim}"/></clipPath><g clip-path="url(#br)"><path d="M40 440 C240 492 960 492 1160 440 L1160 540 L40 540 Z" fill="#0b8583"/><path d="M92 386 C260 440 940 440 1108 386" fill="none" stroke="#5fe0cc" stroke-width="12" stroke-linecap="round"/></g>')
letters(NAT, '#ffd21f', '#f2701d', ('#ffb01c', 'M-100 640 C300 680 900 680 1300 640 L1300 860 L-100 860 Z'), 26, 30)
R = 64
for i, (x, y, a) in enumerate(eyes):
    lx = 21; add(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{R+9}" fill="{INK}"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{R-4}" fill="#fff"/><clipPath id="e{i}"><circle cx="{x:.1f}" cy="{y:.1f}" r="{R-4}"/></clipPath><g clip-path="url(#e{i})"><circle cx="{x+lx:.1f}" cy="{y+9:.1f}" r="37" fill="#57c22d"/><circle cx="{x+lx+5:.1f}" cy="{y+10:.1f}" r="24" fill="{INK}"/><circle cx="{x+lx-8:.1f}" cy="{y-6:.1f}" r="11" fill="#fff"/><path d="M{x-80:.0f} {y-80:.0f} H{x+80:.0f} V{y-(12 if i else 34):.0f} Q{x:.0f} {y-(36 if i else 42):.0f} {x-80:.0f} {y-(34 if i else 14):.0f} Z" fill="#f2701d" stroke="{INK}" stroke-width="10"/></g>')
add(f'<g transform="translate(0 8) rotate(-4 600 830)"><path d="{st}" fill="#4a2a2f" stroke="{INK}" stroke-width="16" stroke-linejoin="round"/><g fill="none" stroke="#7d4a42" stroke-width="9" stroke-linecap="round"><path d="M560 816 C510 794 452 796 410 818"/><path d="M536 846 C486 858 430 862 384 848"/><path d="M640 816 C690 794 748 796 790 818"/><path d="M664 846 C714 858 770 862 816 848"/></g></g>')
open(out, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-140 6 1480 942" role="img" aria-label="Act Natural">{"".join(E)}</svg>')
