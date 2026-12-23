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

# ---- the crew. Flat shapes, one hard shadow, one thick outer line
n = [0]
def bust(shape, fill, shade, inner, back='', collar=RED, top='', x=0, y=0, k=1, r=0, d=0):
    n[0] += 1; c = f'k{n[0]}'; suit = 'M-150 330L-138 168L-62 112H62L138 168L150 330Z'
    return f'''<g transform="translate({x} {y}) rotate({r}) scale({k})"><g class="w" style="animation-delay:{d}s"><path d="{suit}" fill="{SUIT}" stroke="{INK}" stroke-width="20" stroke-linejoin="round"/><path d="M-62 112L0 236L62 112Z" fill="{CREAM}"/><path d="M-14 150H14L22 236L0 262L-22 236Z" fill="{collar}"/><path d="M-62 112L-96 142L-70 176L0 250ZM62 112L96 142L70 176L0 250Z" fill="#3d3570"/>
{back}<path d="{shape}" fill="{fill}" stroke="{INK}" stroke-width="20" stroke-linejoin="round"/><clipPath id="{c}"><path d="{shape}"/></clipPath><g clip-path="url(#{c})">{inner[0]}<path d="M34 -190L18 -40L44 20L10 170H190V-190Z" fill="{shade}" opacity=".42"/></g>{inner[1]}{top}</g></g>'''
def eye(x, y, r, tilt, iris, lid=0):  # a flat heavy lid over a half circle, looking sideways
    n[0] += 1; c = f'k{n[0]}'; p = f'M{-r} {lid}H{r}C{r} {r * 1.15:.0f} {-r} {r * 1.15:.0f} {-r} {lid}Z'
    return f'<g transform="translate({x} {y}) rotate({tilt})"><clipPath id="{c}"><path d="{p}"/></clipPath><path d="{p}" fill="{CREAM}"/><g clip-path="url(#{c})"><g class="e"><circle cy="{r * .2:.0f}" r="{r * .52:.0f}" fill="{iris}"/><circle cy="{r * .2:.0f}" r="{r * .26:.0f}" fill="{INK}"/></g></g><path d="{p}" fill="none" stroke="{INK}" stroke-width="7"/><path d="M{-r - 9} {lid}H{r + 9}" stroke="{INK}" stroke-width="15" stroke-linecap="round"/></g>'
def eyes(dx, y, r, t, iris, lid=0): return eye(-dx, y, r, t, iris, lid) + eye(dx, y, r, -t, iris, lid)
line = lambda d, w=8, c=INK: f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'

rat = dict(shape='M-92 -66L-58 -116H58L92 -66L84 14L36 104Q0 132 -36 104L-84 14Z', fill='#d8743c', shade='#7a2c2c', collar=GOLD, back=''.join(f'<path d="M{s * 58} -84C{s * 50} -190 {s * 176} -200 {s * 164} -108C{s * 158} -58 {s * 100} -40 {s * 74} -52Z" fill="#d8743c" stroke="{INK}" stroke-width="20" stroke-linejoin="round"/><path d="M{s * 82} -90C{s * 82} -150 {s * 146} -160 {s * 140} -110C{s * 136} -82 {s * 104} -72 {s * 88} -76Z" fill="#ff9d8a"/>' for s in (-1, 1)),
  inner=('<path d="M0 18L-58 62L-40 140H40L58 62Z" fill="#ffd9ab"/>', eyes(44, -34, 32, 4, '#ffb71c') + line('M-52 70L-128 52M-50 84L-130 88M52 70L128 52M50 84L130 88', 6) + f'<path d="M-15 92H15L12 122H-12Z" fill="{CREAM}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>' + line('M0 94V120', 5) + line('M-34 82L0 92L42 76') + f'<path d="M-24 34H24L10 62H-10Z" fill="{RED}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'))
gator = dict(shape='M-126 44L-92 -14L-90 -84L-58 -112L-20 -86H20L58 -112L90 -84L92 -14L126 44L112 106L52 130H-52L-112 106Z', fill='#22a86e', shade='#0b4a52', collar=RED,
  inner=('<path d="M-140 72L-88 62L88 62L140 72V140H-140Z" fill="#ffe7a3"/>', eyes(54, -52, 34, 3, '#ff7a1c') + line('M-24 22L-12 12M24 22L12 12', 10) + f'<path d="M-112 64L-94 92L-76 63L-58 88L-40 62L-20 84L0 62L20 84L40 62L58 88L76 63L94 92L112 64Z" fill="#fff" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'),
  top=f'<g transform="rotate(-7 0 -100)"><path d="M-176 -96L-120 -124H120L176 -96L110 -84H-110Z" fill="{SUIT}" stroke="{INK}" stroke-width="18" stroke-linejoin="round"/><path d="M-98 -118L-82 -206L-30 -222L0 -204L34 -222L84 -204L98 -118Z" fill="{SUIT}" stroke="{INK}" stroke-width="18" stroke-linejoin="round"/><path d="M-97 -116L-91 -150H91L97 -116Z" fill="{RED}"/><path d="M-66 -166L-58 -192L-36 -200" fill="none" stroke="#6a5fae" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>')
penguin = dict(shape='M-104 58L-114 -34L-76 -112L0 -138L76 -112L114 -34L104 58L58 122H-58Z', fill='#33427e', shade='#0d1030', collar='#22a86e',
  inner=(f'<path d="M0 -40L-44 -84L-92 -40L-88 54L-46 116H46L88 54L92 -40L44 -84Z" fill="{CREAM}"/>', eyes(46, -26, 30, 2, '#2f8fe0') + ''.join(f'<circle cx="{x}" cy="-18" r="43" fill="none" stroke="{INK}" stroke-width="12"/>' for x in (-47, 47)) + line('M-6 -24H6', 12) + line('M-90 -24L-108 -32M90 -24L108 -32', 11) + f'<path d="M-50 44L0 20L50 44L0 82Z" fill="{GOLD}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>' + line('M-46 45L0 50L46 45', 7)))
pigeon = dict(shape='M-92 40L-96 -50L-54 -118L0 -132L54 -118L96 -50L92 40L104 140H-104Z', fill='#7d8ee0', shade='#33276e', collar=GOLD,
  inner=('<path d="M-120 74L0 104L120 74V112L0 138L-120 112Z" fill="#19b3a0"/><path d="M-120 110L0 138L120 110V170H-120Z" fill="#b05ce0"/>', f'<path d="M-32 18L0 6L32 18L14 60L0 92L-14 60Z" fill="{GOLD}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/><path d="M-30 18L-12 -2L0 8L12 -2L30 18L0 26Z" fill="{CREAM}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/><path d="M-104 -58H104L96 -20L62 6L22 -8L8 -40H-8L-22 -8L-62 6L-96 -20Z" fill="{INK}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/><path d="M-84 -46L-66 -46L-46 -10L-60 -5ZM28 -46H46L70 -12L60 -5Z" fill="{RED}"/>'))
possum = dict(shape='M-100 -44L-60 -114L0 -126L60 -114L100 -44L74 34L22 122H-22L-74 34Z', fill='#a39cc4', shade='#3b2c63', collar='#ff8fb0', back=''.join(f'<path d="M{s * 48} -96L{s * 84} -178L{s * 138} -158L{s * 132} -96L{s * 92} -56Z" fill="{SUIT}" stroke="{INK}" stroke-width="20" stroke-linejoin="round"/><path d="M{s * 84} -166L{s * 128} -150L{s * 124} -124L{s * 90} -138Z" fill="#ff8fa0"/>' for s in (-1, 1)),
  inner=(f'<path d="M0 -140L-18 -70L-92 -62L-80 30L-26 134H26L80 30L92 -62L18 -70Z" fill="{CREAM}"/><path d="M-94 -72L-12 -44L-26 6L-78 14ZM94 -72L12 -44L26 6L78 14Z" fill="#4a4270"/>', eyes(46, -32, 29, 5, '#ff4a36') + line('M-40 74L-116 60M-38 88L-116 96M40 74L116 60M38 88L116 96', 6) + f'<path d="M-30 88L-20 116L-10 90ZM30 88L20 116L10 90Z" fill="#fff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>' + line('M-40 82L-4 92L40 78') + f'<path d="M-22 48H22L9 74H-9Z" fill="#ff8fa0" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'))
crew = bust(**rat, x=190, y=262, k=.92, r=-5, d=0) + bust(**possum, x=1062, y=262, k=.92, r=5, d=-2) + bust(**gator, x=402, y=236, k=.96, r=-2, d=-1.2) + bust(**pigeon, x=852, y=232, k=.96, r=2, d=-.6) + bust(**penguin, x=628, y=250, k=.98, d=-2.8)
T = text(); dots = ''.join(f'<circle cx="{620 + (i + (j % 2) * .5) * 25:.0f}" cy="{44 + j * 21}" r="{max(0, 9.5 - j * .62):.1f}"/>' for j in range(15) for i in range(-16, 17) if math.hypot((i + (j % 2) * .5) * 25, 44 + j * 21 - 340) < 318)
ext = ''.join(f'<use href="#t" x="{-i * .55:.1f}" y="{i}"/>' for i in range(30, 0, -3))
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -8 1280 772" role="img" aria-label="Act Natural">
<style>.e{{animation:e 7s infinite}}.w{{animation:w 4s ease-in-out infinite}}@keyframes e{{0%,40%{{transform:translate(-9px,0)}}44%,80%{{transform:translate(10px,0)}}84%,100%{{transform:translate(-9px,0)}}}}@keyframes w{{50%{{transform:translateY(-7px)}}}}@media(prefers-reduced-motion:reduce){{.e,.w{{animation:none}}}}</style>
<defs><path id="t" d="{T}"/><clipPath id="tc"><use href="#t"/></clipPath></defs>
<circle cx="620" cy="340" r="330" fill="{RED}" stroke="{INK}" stroke-width="20"/><g fill="{GOLD}">{dots}</g>
{crew}
<g fill="{INK}" stroke="{INK}" stroke-linejoin="round" stroke-width="40"><use href="#t" x="-16" y="30"/><use href="#t" x="-8" y="15"/><use href="#t"/></g>
<g fill="{RED}">{ext}</g><use href="#t" fill="{CREAM}" stroke="{INK}" stroke-width="13" stroke-linejoin="round" paint-order="stroke"/>
<g clip-path="url(#tc)"><path d="M0 {642}Q624 676 1248 {620}V752H0Z" fill="{GOLD}"/></g>
</svg>'''
open('logo.svg', 'w').write(svg); print(len(svg))
