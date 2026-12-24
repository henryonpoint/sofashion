"""Draws the So Fashion logo and app icons from hand-placed shapes (no fonts). usage: python3 tools/logo.py, then node tools/icons.cjs"""
import math
import numpy as np
INK, PINK = '#2f1d42', '#ff4f8b'
def bez(d):
    """tiny path reader: M,L,C absolute"""
    import re
    t=re.findall(r'[MLC]|-?[\d.]+',d); i=0; P=[]; out=[]; c=None
    while i<len(t):
        if t[i] in 'MLC': c=t[i]; i+=1
        if c=='M': P=[(float(t[i]),float(t[i+1]))]; i+=2; c='L'
        elif c=='L': a=P[-1]; b=(float(t[i]),float(t[i+1])); i+=2; P+=[(a[0]+(b[0]-a[0])*k/24,a[1]+(b[1]-a[1])*k/24) for k in range(1,25)]
        else:
            q=[P[-1]]+[(float(t[i+2*k]),float(t[i+2*k+1])) for k in range(3)]; i+=6
            for k in range(1,41):
                u=k/40; w=[(1-u)**3,3*u*(1-u)**2,3*u*u*(1-u),u**3]; P.append(tuple(sum(w[n]*q[n][m] for n in range(4)) for m in (0,1)))
    return np.array(P)
def pen(d,thick,thin,nib=0.,x=0,y=0,k=1):
    """Broad strokes going down, fine lines going across."""
    P=bez(d); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; N=np.stack([-T[:,1],T[:,0]],1)
    a=np.abs(T[:,1]*math.cos(nib)-T[:,0]*math.sin(nib)); w=thin+(thick-thin)*a**1.8
    if len(P)>60: w=np.convolve(np.pad(w,11,'edge'),np.hanning(25)[1:-1]/np.hanning(25).sum(),'valid')
    A=P+N*w[:,None]/2; B=P-N*w[:,None]/2; Q=np.r_[A,B[::-1]]*k+[x,y]
    return '<path d="M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in Q)+'Z"/>'
spark=lambda x,y,r: f'<path d="M{x} {y-r}Q{x+r*.12} {y-r*.12} {x+r} {y}Q{x+r*.12} {y+r*.12} {x} {y+r}Q{x-r*.12} {y+r*.12} {x-r} {y}Q{x-r*.12} {y-r*.12} {x} {y-r}Z"/>'
T, t = 21, 4.2
def rect(a, b, w, h): return f'<rect x="{a:.1f}" y="{b:.1f}" width="{w:.1f}" height="{h:.1f}"/>'
def serif(cx, y, w=45): return rect(cx - w / 2, y, w, t)
def poly(*p): return '<path d="M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in p) + 'Z"/>'
def letter(c):
    """One capital, 130 tall: thick stems, fine cross strokes. Gives its width and its shape."""
    if c == 'F': return 86, rect(12, 0, T, 130) + rect(0, 0, 84, t) + rect(0, 130 - t, T + 26, t) + rect(33, 62, 34, t) + '<path d="M84 0L84 36L80.500 36C78 15 69 4.200 50 4.200Z"/><path d="M67 45L67 84L64 84C62.500 71 57 66.200 44 66.200L44 62C57 62 62.500 58 64 45Z"/>'
    if c == 'I': return 45, rect(12, 0, T, 130) + serif(22.5, 0) + serif(22.5, 130 - t)
    if c == 'H': return 112, rect(12, 0, T, 130) + rect(79, 0, T, 130) + ''.join(serif(x, y) for x in (22.5, 89.5) for y in (0, 130 - t)) + rect(30, 62, 52, t)
    if c == 'A': return 122, poly((50, 0), (72, 0), (113, 130), (89, 130)) + poly((50, 0), (55.5, 0), (18.5, 130), (13.5, 130)) + rect(27, 84, 58, t) + serif(16, 130 - t, 34) + serif(101, 130 - t, 42)
    if c == 'N': return 116, rect(15, 0, 5, 130) + rect(94, 0, 5, 130) + poly((12, 0), (37, 0), (99, 130), (75, 130)) + serif(12, 0, 26) + serif(17.5, 130 - t, 34) + serif(96.5, 0, 34)
    if c == 'O': return 116, '<path fill-rule="evenodd" d="M58 -2C92 -2 114 27 114 65C114 103 92 132 58 132C24 132 2 103 2 65C2 27 24 -2 58 -2ZM58 2.400C38 2.400 25 26 25 65C25 104 38 127.600 58 127.600C78 127.600 91 104 91 65C91 26 78 2.400 58 2.400Z"/>'
    return 84, pen('M70 36C66 -10 9 -10 9 31C9 50 24 56 41 63C59 70 74 78 74 98C74 141 8 141 4 93', 21, 4.2, .05)
def word(txt, x, y, k, gap):
    o = ''
    for c in txt: w, g = letter(c); o += f'<g transform="translate({x:.1f} {y}) scale({k})">{g}</g>'; x += (w + {'F': -13, 'A': -1, 'S': 6, 'H': 4, 'I': 6, 'O': 5}[c] if c != 'N' else w) * k + gap
    return x - gap, o
def logo():
    """A magazine masthead: a small SO with a sparkle, over a wide FASHION."""
    end, big = word('FASHION', 14, 100, 1, 11); wide, _ = word('SO', 0, 0, .5, 9)
    x = (end + 14 - wide) / 2; e2, so = word('SO', x, 16, .5, 9)
    line = rect(14, 47, x - 14 - 26, 3.4) + rect(e2 + 58, 47, end - e2 - 58, 3.4)
    return end + 14, 246, f'<g fill="{INK}">{so}{big}{line}</g><g fill="{PINK}">{spark(e2 + 26, 28, 19)}</g>'
def icon():
    """The same tall F with its sparkle, on soft pink."""
    k = 2.45; T, t = 25, 4.6
    f = f'<rect x="12" y="0" width="{T}" height="130"/><rect x="0" y="0" width="92" height="{t}"/><rect x="0" y="{130 - t}" width="{T + 26}" height="{t}"/><rect x="{12 + T}" y="61" width="34" height="{t}"/>'
    f += '<path d="M92 0L92 38L88 38C86 17 77 4.600 54 4.600Z"/><path d="M73 42L73 85L69.500 85C68 71 62 65.600 46 65.600L46 61C62 61 68 56 69.500 42Z"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9f1"/><stop offset="1" stop-color="#ffc4da"/></linearGradient></defs><rect width="512" height="512" fill="url(#b)"/><g fill="{INK}" transform="translate(118 97) scale({k})">{f}</g><g fill="{PINK}">{spark(356, 344, 62)}</g></svg>'
w, h, g = logo()
open('public/logo.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h}" role="img">{g}</svg>')
open('tools/icon.svg', 'w').write(icon())
