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
hand = lambda x, y, r: f'<g transform="translate({x} {y}) rotate({r})"><path d="M-40 -30C-34 -52 34 -52 40 -30C52 6 40 58 4 62C-34 60 -52 6 -40 -30Z" fill="#2f3a63" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/><path d="M-22 -26C-30 -4 -26 20 -14 38" stroke="#5a6aa3" stroke-width="8" stroke-linecap="round" fill="none"/></g>'
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 -22 1244 796" role="img" aria-label="Act Natural">
<style>.e{{animation:e 7s infinite}}.l{{animation:l 7s infinite;transform-origin:0 -44px}}.w{{animation:w 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}}@keyframes e{{0%,38%{{transform:translate(-17px,0)}}43%,78%{{transform:translate(17px,0)}}83%,100%{{transform:translate(-17px,0)}}}}@keyframes l{{0%,39%,43%,79%,83%,100%{{transform:scaleY(1)}}41%,81%{{transform:scaleY(2.05)}}}}@keyframes w{{50%{{transform:translateY(-9px) rotate(1.2deg)}}}}@media(prefers-reduced-motion:reduce){{.e,.l,.w{{animation:none}}}}</style>
<defs>{''.join(defs)}<g id="all">{allg}</g><clipPath id="c">{allg}</clipPath></defs>
<g stroke="{INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
<path d="M196 640L104 612L118 654L62 672L112 704L84 748L206 722Z" fill="#b93226"/>
<path d="M1010 470C1120 520 1130 640 990 690C800 758 480 770 176 724L188 640C240 654 270 660 300 664C520 694 760 684 900 634C960 612 960 580 930 560Z" fill="#e2453a"/>
<path d="M262 716L272 676M330 724L338 684M1010 668L984 618" fill="none" stroke="#ffd98a" stroke-width="17"/><path d="M410 706C600 722 800 712 930 668" fill="none" stroke="#ff8a70" stroke-width="12"/></g>
<g class="w"><g transform="translate(775 235)">
<path d="M-168 175C-190 90 -170 20 -130 -20H130C170 20 190 90 168 175Z" fill="#c9a36b" stroke="{INK}" stroke-width="10"/><path d="M-120 150L-50 60L0 130L50 60L120 150" fill="#e0bd84" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<path d="M-142 40C-156 -60 -110 -140 0 -140C110 -140 156 -60 142 40C134 104 70 128 0 128C-70 128 -134 104 -142 40Z" fill="#2f3a63" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>
<path d="M0 -34C-22 -94 -120 -84 -116 -8C-124 60 -84 112 0 114C84 112 124 60 116 -8C120 -84 22 -94 0 -34Z" fill="#fffdf6"/>
<path d="M-138 34C-120 30 -108 48 -112 74C-118 88 -124 86 -128 78C-136 66 -140 50 -138 34ZM138 34C120 30 108 48 112 74C118 88 124 86 128 78C136 66 140 50 138 34Z" fill="#ffc93d" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<ellipse cx="-82" cy="34" rx="20" ry="12" fill="#ffb0b8"/><ellipse cx="82" cy="34" rx="20" ry="12" fill="#ffb0b8"/>
<g>{''.join(f'<g transform="translate({x} -44)"><circle r="42" fill="#fffef8" stroke="{INK}" stroke-width="8"/><g class="e"><circle r="24" cy="7" fill="#4a9be0" stroke="{INK}" stroke-width="6"/><circle r="12" cy="7" fill="{INK}"/><circle r="6" cx="7" cy="0" fill="#fff"/></g></g>' for x in (-58, 58))}
<g class="l"><path d="M-103 -42C-105 -96 -11 -98 -13 -42Z" fill="#2f3a63" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/><path d="M103 -42C105 -96 11 -98 13 -42Z" fill="#2f3a63" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/></g></g>
<path d="M-24 44C-14 66 14 66 24 44Z" fill="#e06a14" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/><path d="M-46 32C-30 6 30 6 46 32C30 52 -30 52 -46 32Z" fill="#ff962e" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/><path d="M-20 24C-8 18 6 18 16 21" fill="none" stroke="#ffc27a" stroke-width="7" stroke-linecap="round"/>
<g transform="rotate(-7 0 -110)"><path d="M-196 -104C-150 -140 150 -140 196 -104C206 -84 120 -84 0 -84C-120 -84 -206 -84 -196 -104Z" fill="#9a6a3c" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/><path d="M-110 -116C-108 -190 -84 -224 -46 -222C-20 -220 -14 -206 0 -206C14 -206 20 -220 46 -222C84 -224 108 -190 110 -116C60 -104 -60 -104 -110 -116Z" fill="#b07c48" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/><path d="M-111 -118C-111 -134 -110 -146 -107 -156C-50 -144 50 -144 107 -156C110 -146 111 -134 111 -118C60 -104 -60 -104 -111 -118Z" fill="#e2453a" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/><path d="M-80 -178C-76 -196 -66 -204 -52 -204" fill="none" stroke="#d6a468" stroke-width="10" stroke-linecap="round"/></g></g></g>
<g fill="{INK}" stroke="{INK}" stroke-linejoin="round"><use href="#all" stroke-width="118" x="{D * .42:.0f}" y="{D}"/><use href="#all" stroke-width="118"/></g>
<g fill="#d9432f" stroke="#d9432f" stroke-width="30" stroke-linejoin="round">{ext}</g>
<g fill="#ffc93d" stroke="{INK}" stroke-width="44" stroke-linejoin="round" paint-order="stroke"><use href="#all"/></g>
<g clip-path="url(#c)"><path d="M0 168C200 128 420 190 620 150V0H0Z" fill="#ffe588"/><path d="M0 448C300 400 700 480 1280 420V330H0Z" fill="#ffe588"/></g>
{hand(640, 352, -8)}{hand(932, 338, 7)}
</svg>'''
open('logo.svg', 'w').write(svg); print(len(svg))
