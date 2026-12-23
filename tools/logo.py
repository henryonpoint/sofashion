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
star = lambda x, y, r: 'M' + 'L'.join(f'{x+math.cos(i*math.pi/5-math.pi/2)*(r if i%2==0 else r*.5):.1f} {y+math.sin(i*math.pi/5-math.pi/2)*(r if i%2==0 else r*.5):.1f}' for i in range(10)) + 'Z'
def word(items, x, y, k):
    out = []; fun = []
    for ch, dy, rot in items:
        if ch == 'o': fun.append(('globe', x + 37 * k, y + (70 + dy) * k, 33 * k)); x += 82 * k; continue
        if ch == "'": fun.append(('star', x + 9 * k, y + (22 + dy) * k, 17 * k)); x += 19 * k; continue
        w, ss = L[ch]; T = f'translate({x:.1f} {y+dy*k:.1f}) scale({k}) rotate({rot} {w/2} 60)'
        out.append(f'<g transform="{T}">' + ''.join(f'<path d="{s}"/>' for s in ss) + '</g>')
        if ch == 'i': fun.append(('heart', x + 13 * k, y + (20 + dy) * k, 13 * k))
        x += (w + 15) * k
    return out, fun, x
def globe(x, y, r, face=True):
    s = f'<g transform="translate({x:.1f} {y:.1f}) scale({r/33:.3f})"><circle r="33" fill="#6fd0ff"/><path fill="#8fe39a" d="M-31-10C-22-24-12-31-1-32C4-22-8-20-6-12C-4-4-18-6-20 2C-22 8-30 4-33 2ZM12-30C24-26 31-16 33-4C26-2 22-12 16-14C10-18 8-24 12-30ZM-20 27C-14 16 2 18 10 22C16 24 14 30 8 32C-2 34-12 32-20 27Z"/><path d="M-22-14C-18-21-13-24-8-26" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/>'
    if face: s += '<g fill="#4a2456"><ellipse cx="-10" cy="1" rx="3.600" ry="5"/><ellipse cx="11" cy="1" rx="3.600" ry="5"/></g><circle cx="-9" cy="-1" r="1.400" fill="#fff"/><circle cx="12" cy="-1" r="1.400" fill="#fff"/><path d="M-5 8C-3 14 4 14 6 8Z" fill="#d8386f" stroke="#4a2456" stroke-width="2" stroke-linejoin="round"/><ellipse cx="-18" cy="9" rx="4.500" ry="3" fill="#ff8fb8"/><ellipse cx="19" cy="9" rx="4.500" ry="3" fill="#ff8fb8"/>'
    return s + '</g>'
def fun_svg(f, solid=None, grow=0):
    k, x, y, r = f
    if k == 'globe': return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r+8.5:.1f}"/>' if solid else globe(x, y, r + 7)
    d = heart(x, y, r) if k == 'heart' else star(x, y, r)
    return f'<path d="{d}"/>' if solid else f'<path d="{d}" fill="{"#ffd23f" if k == "star" else "#ff4f8b"}" stroke="{"#ffd23f" if k == "star" else "#ff4f8b"}" stroke-width="5" stroke-linejoin="round"/><circle cx="{x-r*.35:.1f}" cy="{y-r*.3:.1f}" r="{r*.17:.1f}" fill="#fff" opacity=".9"/>'
TOP = [('F', 0, -4), ('i', 4, 2), ('f', 0, -3), ('i', 4, 3), ("'", -2, 0), ('s', 2, 4)]
BOTTOM = [('W', 0, -2), ('o', 0, 0), ('r', 2, 3), ('l', -2, -3), ('d', 1, 3)]
def logo():
    a, fa, xa = word(TOP, 0, 34, 1.12)
    b, fb, xb = word(BOTTOM, 0, 172, 1.12)
    move = (xb - xa) / 2 + 28; a, fa, _ = word(TOP, move, 34, 1.12); b, fb, _ = word(BOTTOM, 28, 172, 1.12); A, B = ''.join(a), ''.join(b); solid = ''.join(fun_svg(f, 1) for f in fa + fb); W, H = xb + 40, 338
    lay = lambda col, w, dy=0: f'<g transform="translate(0 {dy})" fill="{col}" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"><g fill="none">{A}{B}</g><g stroke-width="{max(0, w-22)}">{solid}</g></g>'
    top = lambda g, col: f'<g fill="none" stroke="{col}" stroke-linecap="round" stroke-linejoin="round" stroke-width="22">{g}</g>'
    shine = lambda g: f'<g fill="none" stroke="#fff" opacity=".55" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" transform="translate(-4 -5)" stroke-dasharray="16 11 5 400">{g}</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H}" role="img"><defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ff8fbb"/><stop offset="1" stop-color="#ff3f85"/></linearGradient><linearGradient id="v" x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#b796ff"/><stop offset="1" stop-color="#7a52e6"/></linearGradient></defs>' + lay('#4a2456', 56, 7) + lay('#4a2456', 56) + lay('#ffffff', 44) + top(A, 'url(#p)') + top(B, 'url(#v)') + shine(A) + shine(B.replace(f'<path d="{L["r"][1][1]}"/>', '')) + ''.join(fun_svg(f) for f in fa + fb) + '</svg>'
def icon():
    F = f'<g transform="translate(132 88) scale(3) rotate(-5 30 60)">' + ''.join(f'<path d="{s}"/>' for s in L['F'][1]) + '</g>'
    lay = lambda c, w, dy=0: f'<g transform="translate(0 {dy})" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{F}</g>'
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><radialGradient id="b" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#ffe3ee"/><stop offset="1" stop-color="#ffa9cb"/></radialGradient><linearGradient id="p" x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ff8fbb"/><stop offset="1" stop-color="#ff3f85"/></linearGradient></defs><rect width="512" height="512" fill="url(#b)"/>' + lay('#4a2456', 46, 14) + lay('#4a2456', 46) + lay('#fff', 37) + lay('url(#p)', 23) + '<circle cx="334" cy="338" r="84" fill="#4a2456"/><circle cx="334" cy="332" r="83" fill="#4a2456"/><circle cx="334" cy="330" r="75" fill="#fff"/>' + globe(334, 330, 64) + '</svg>'
open('public/logo.svg', 'w').write(logo()); open('tools/icon.svg', 'w').write(icon())
