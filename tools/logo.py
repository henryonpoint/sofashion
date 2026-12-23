"""Draws the Fifi's World logo and app icons from hand-placed strokes (no fonts). usage: python3 tools/logo.py, then node tools/icons.cjs"""
import math
# each letter: strokes inside its own box, y down, baseline 100, capitals from 0, small letters from 38
L = {
 'F': (62, ['M14 98V12', 'M14 12C30 6 44 8 58 6', 'M14 52C26 48 36 50 46 48']),
 'i': (26, ['M13 50V98']),
 'f': (48, ['M46 14C30 4 20 14 20 32V98', 'M4 50H40']),
 's': (50, ['M43 54C34 42 10 44 11 58C12 74 42 66 42 84C42 100 14 102 6 88']),
 'W': (112, ['M8 10L30 96L56 34L82 96L104 10']),
 'r': (44, ['M12 50V98', 'M12 68C16 52 28 46 41 52']),
 'l': (24, ['M12 6V98']),
 'd': (64, ['M52 6V98', 'M52 74A22 23 0 1 1 51.9 73.900']),
}
heart = lambda x, y, r: f'M{x} {y+r}C{x-r*1.9:.1f} {y-r*.2:.1f} {x-r*.9:.1f} {y-r*1.4:.1f} {x} {y-r*.45:.1f}C{x+r*.9:.1f} {y-r*1.4:.1f} {x+r*1.9:.1f} {y-r*.2:.1f} {x} {y+r}Z'
star = lambda x, y, r: 'M' + 'L'.join(f'{x+math.cos(i*math.pi/4-math.pi/2)*(r if i%2==0 else r*.36):.1f} {y+math.sin(i*math.pi/4-math.pi/2)*(r if i%2==0 else r*.36):.1f}' for i in range(8)) + 'Z'
def word(items, x, y, k):
    out = []; fun = []
    for ch, dy, rot in items:
        if ch == 'o': fun.append(('globe', x + 37 * k, y + (70 + dy) * k, 33 * k)); x += 82 * k; continue
        if ch == "'": fun.append(('star', x + 9 * k, y + (22 + dy) * k, 17 * k)); x += 19 * k; continue
        w, ss = L[ch]; T = f'translate({x:.1f} {y+dy*k:.1f}) scale({k}) rotate({rot} {w/2} 60)'
        out.append(f'<g transform="{T}">' + ''.join(f'<path d="{s}"/>' for s in ss) + '</g>')
        if ch == 'i': fun.append(('dot', x + 13 * k, y + (20 + dy) * k, 13 * k))
        x += (w + 15) * k
    return out, fun, x
def globe(x, y, r, face=True):
    """A little planet with a ring and a sparkle."""
    return f'<g transform="translate({x:.1f} {y:.1f}) scale({r/33:.3f})"><circle r="33" fill="url(#g)"/><path d="M-17-13C-13-19-7-22-1-22" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".9"/><path d="M-27 9C-47 23-40 27-12 15S45-14 37-18C34-19.500 30-17 27-14" stroke="#ffd98a" stroke-width="5" stroke-linecap="round" fill="none"/></g>'
def fun_svg(f, solid=None, grow=0):
    k, x, y, r = f
    if k == 'globe': return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r+8.5:.1f}"/>' if solid else globe(x, y, r + 7)
    d = f'M{x-r*.62:.1f} {y:.1f}a{r*.62:.1f} {r*.62:.1f} 0 1 0 {r*1.24:.1f} 0a{r*.62:.1f} {r*.62:.1f} 0 1 0 {-r*1.24:.1f} 0Z' if k == 'dot' else star(x, y, r*1.25)
    return f'<path d="{d}"/>' if solid else f'<path d="{d}" fill="{"#ffd23f" if k == "star" else "#ff4f8b"}" stroke="{"#ffd23f" if k == "star" else "#ff4f8b"}" stroke-width="5" stroke-linejoin="round"/><circle cx="{x-r*.35:.1f}" cy="{y-r*.3:.1f}" r="{r*.17:.1f}" fill="#fff" opacity=".9"/>'
TOP = [('F', 0, -4), ('i', 4, 2), ('f', 0, -3), ('i', 4, 3), ("'", -2, 0), ('s', 2, 4)]
BOTTOM = [('W', 0, -2), ('o', 0, 0), ('r', 2, 3), ('l', -2, -3), ('d', 1, 3)]
def logo():
    a, fa, xa = word(TOP, 0, 34, 1.12)
    b, fb, xb = word(BOTTOM, 0, 172, 1.12)
    move = (xb - xa) / 2 + 28; a, fa, _ = word(TOP, move, 34, 1.12); b, fb, _ = word(BOTTOM, 28, 172, 1.12); A, B = ''.join(a), ''.join(b); solid = ''.join(fun_svg(f, 1) for f in fa + fb); W, H = xb + 40, 338
    lay = lambda col, w, dy=0: f'<g transform="translate(0 {dy})" fill="{col}" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"><g fill="none">{A}{B}</g><g stroke-width="{max(0, w-16)}">{solid}</g></g>'
    top = lambda g, col: f'<g fill="none" stroke="{col}" stroke-linecap="round" stroke-linejoin="round" stroke-width="17">{g}</g>'
    shine = lambda g: f'<g fill="none" stroke="#fff" opacity=".55" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" transform="translate(-3 -4)" stroke-dasharray="16 11 5 400">{g}</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H}" role="img"><defs><linearGradient id="g" x1="0" y1="-30" x2="0" y2="30" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffb3d2"/><stop offset="1" stop-color="#8f6bf0"/></linearGradient><linearGradient id="p" x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ff8fbb"/><stop offset="1" stop-color="#ff3f85"/></linearGradient><linearGradient id="v" x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#b796ff"/><stop offset="1" stop-color="#7a52e6"/></linearGradient></defs>' + lay('#3a2160', 40, 5) + lay('#3a2160', 40) + lay('#ffffff', 31) + top(A, 'url(#p)') + top(B, 'url(#v)') + shine(A) + shine(B.replace(f'<path d="{L["r"][1][1]}"/>', '')) + ''.join(fun_svg(f) for f in fa + fb) + '</svg>'
def icon():
    F = f'<g transform="translate(132 88) scale(3) rotate(-5 30 60)">' + ''.join(f'<path d="{s}"/>' for s in L['F'][1]) + '</g>'
    lay = lambda c, w, dy=0: f'<g transform="translate(0 {dy})" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{F}</g>'
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="-30" x2="0" y2="30" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffb3d2"/><stop offset="1" stop-color="#8f6bf0"/></linearGradient><radialGradient id="b" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#ffe3ee"/><stop offset="1" stop-color="#ffa9cb"/></radialGradient><linearGradient id="p" x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ff8fbb"/><stop offset="1" stop-color="#ff3f85"/></linearGradient></defs><rect width="512" height="512" fill="url(#b)"/>' + lay('#3a2160', 38, 11) + lay('#3a2160', 38) + lay('#fff', 31) + lay('url(#p)', 19) + '<circle cx="334" cy="338" r="84" fill="#3a2160"/><circle cx="334" cy="332" r="83" fill="#3a2160"/><circle cx="334" cy="330" r="75" fill="#fff"/>' + globe(334, 330, 64) + '</svg>'
open('public/logo.svg', 'w').write(logo()); open('tools/icon.svg', 'w').write(icon())
