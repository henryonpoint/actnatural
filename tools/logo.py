# Draws logo.svg. Needs: pip install fonttools brotli, plus the Shrikhand font file as the first argument.
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
F = TTFont(sys.argv[1]); GS = F.getGlyphSet(); CM = F.getBestCmap(); U = F['head'].unitsPerEm; INK = '#2a2140'
defs, L = [], []
def word(t, x, y, size, moves, gap):
    s = size / U
    for i, ch in enumerate(t):
        g = GS[CM[ord(ch)]]; p = SVGPathPen(GS, lambda v: f'{v:.0f}'); g.draw(p); k = f'g{len(L)}'; dy, r, z = moves[i]; w = g.width * s
        defs.append(f'<path id="{k}" d="{p.getCommands()}" transform="translate({x:.1f} {y + dy:.1f}) rotate({r} {w / 2:.0f} {-size * .3:.0f}) scale({s * z:.4f} {-s * z:.4f})"/>'); L.append(k); x += w + gap
word('Act', 60, 285, 330, [(6, -7, 1.08), (-4, 4, 1), (8, -3, 1.04)], -6)
word('Natural', 40, 560, 290, [(4, -5, 1.1), (-6, 4, 1), (6, -3, 1.02), (-4, 5, 1), (6, -4, 1), (-5, 4, 1), (2, -3, 1.05)], -9)
allg = ''.join(f'<use href="#{k}"/>' for k in L); D = 24
ext = ''.join(f'<use href="#all" x="{i * .42:.1f}" y="{i}"/>' for i in range(D, 0, -3))
hand = lambda x, y, r: f'<g transform="translate({x} {y}) rotate({r})"><path d="M-46 -14C-46 -44 46 -44 46 -14C52 22 48 48 34 48C22 48 22 34 20 24C18 46 14 56 0 56C-14 56 -18 46 -20 24C-22 34 -22 48 -34 48C-48 48 -52 22 -46 -14Z" fill="#74bb3c" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/><path d="M-20 24V6M20 24V6" stroke="{INK}" stroke-width="7" stroke-linecap="round"/><path d="M-30 -18C-14 -28 14 -28 26 -20" stroke="#a5e05f" stroke-width="8" stroke-linecap="round" fill="none"/></g>'
spikes = ''.join(f'<path d="M{x - 27} {y + 8}L{x + dx} {y - 62}L{x + 29} {y + 6}Z"/>' for x, y, dx in [(236, 668, -8), (322, 684, -6), (408, 692, -3), (494, 694, 0), (580, 691, 4), (666, 683, 8), (752, 669, 12), (836, 648, 16)])
tooth = lambda x, y, h: f'<path d="M{x - 11} {y}L{x} {y + h}L{x + 11} {y}Z" fill="#fffdf2" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 -22 1244 796" role="img" aria-label="Act Natural">
<style>.e{{animation:e 7s infinite}}.l{{animation:l 7s infinite;transform-origin:0 -66px}}.w{{animation:w 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}}@keyframes e{{0%,38%{{transform:translate(-17px,0)}}43%,78%{{transform:translate(17px,0)}}83%,100%{{transform:translate(-17px,0)}}}}@keyframes l{{0%,39%,43%,79%,83%,100%{{transform:scaleY(1)}}41%,81%{{transform:scaleY(2.05)}}}}@keyframes w{{50%{{transform:translateY(-9px) rotate(1.2deg)}}}}@media(prefers-reduced-motion:reduce){{.e,.l,.w{{animation:none}}}}</style>
<defs>{''.join(defs)}<g id="all">{allg}</g><clipPath id="c">{allg}</clipPath></defs>
<g stroke="{INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
<g fill="#4f9430">{spikes}</g>
<path d="M1010 470C1120 520 1130 640 990 690C800 758 480 770 250 716C190 702 150 690 116 664C96 648 112 634 134 640C180 654 240 664 300 672C520 700 760 690 900 640C960 618 960 580 930 560Z" fill="#74bb3c"/>
<path d="M190 690C420 742 720 740 930 684C1000 664 1050 630 1056 590" fill="none" stroke="#f3ee9f" stroke-width="15"/></g>
<g class="w"><g transform="translate(775 235)">
<path d="M-168 175C-190 90 -170 20 -130 -20H130C170 20 190 90 168 175Z" fill="#c9a36b" stroke="{INK}" stroke-width="10"/><path d="M-120 150L-50 60L0 130L50 60L120 150" fill="#e0bd84" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<path d="M-150 10C-168 -40 -140 -70 -128 -84C-124 -140 -30 -150 0 -104C30 -150 124 -140 128 -84C140 -70 168 -40 150 10C190 40 176 104 110 116C50 128 -50 128 -110 116C-176 104 -190 40 -150 10Z" fill="#74bb3c" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>
<path d="M-140 66C-80 104 80 104 140 66C146 104 110 128 0 130C-110 128 -146 104 -140 66Z" fill="#f3ee9f" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>{tooth(-104, 80, 26)}{tooth(-62, 91, 22)}{tooth(62, 91, 22)}{tooth(104, 80, 26)}
<path d="M-60 14C-54 2 -36 2 -30 14M30 14C36 2 54 2 60 14" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><path d="M-132 34C-120 22 -112 20 -100 22M100 22C112 20 120 22 132 34" fill="none" stroke="#a5e05f" stroke-width="9" stroke-linecap="round"/>
<g>{''.join(f'<g transform="translate({x} -66)"><circle r="50" fill="#fffef8" stroke="{INK}" stroke-width="9"/><g class="e"><circle r="27" cy="8" fill="#ffb01f" stroke="{INK}" stroke-width="6"/><circle r="13" cy="8" fill="{INK}"/><circle r="6" cx="8" cy="0" fill="#fff"/></g></g>' for x in (-66, 66))}
<g class="l"><path d="M-117 -62C-120 -122 -14 -124 -14 -62Z" fill="#5fa332" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/><path d="M117 -62C120 -122 14 -124 14 -62Z" fill="#5fa332" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/></g></g>
<g transform="rotate(-7 0 -110)"><path d="M-196 -104C-150 -140 150 -140 196 -104C206 -84 120 -84 0 -84C-120 -84 -206 -84 -196 -104Z" fill="#9a6a3c" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/><path d="M-110 -116C-108 -190 -84 -224 -46 -222C-20 -220 -14 -206 0 -206C14 -206 20 -220 46 -222C84 -224 108 -190 110 -116C60 -104 -60 -104 -110 -116Z" fill="#b07c48" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/><path d="M-111 -118C-111 -134 -110 -146 -107 -156C-50 -144 50 -144 107 -156C110 -146 111 -134 111 -118C60 -104 -60 -104 -111 -118Z" fill="#e2453a" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/><path d="M-80 -178C-76 -196 -66 -204 -52 -204" fill="none" stroke="#d6a468" stroke-width="10" stroke-linecap="round"/></g></g></g>
<g fill="{INK}" stroke="{INK}" stroke-linejoin="round"><use href="#all" stroke-width="118" x="{D * .42:.0f}" y="{D}"/><use href="#all" stroke-width="118"/></g>
<g fill="#d9432f" stroke="#d9432f" stroke-width="30" stroke-linejoin="round">{ext}</g>
<g fill="#ffc93d" stroke="{INK}" stroke-width="44" stroke-linejoin="round" paint-order="stroke"><use href="#all"/></g>
<g clip-path="url(#c)"><path d="M0 168C200 128 420 190 620 150V0H0Z" fill="#ffe588"/><path d="M0 448C300 400 700 480 1280 420V330H0Z" fill="#ffe588"/></g>
{hand(640, 352, -8)}{hand(932, 338, 7)}
</svg>'''
open('logo.svg', 'w').write(svg); print(len(svg))
