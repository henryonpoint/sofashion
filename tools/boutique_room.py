# Writes src/data/places/boutique.json. Change this, not the JSON: python3 tools/boutique_room.py
import os
from roomkit import *
import random
W,D,H=9,7,3.5; B=-D/2
props=[]; add=lambda p: props.append(p) if p else None
no=dict(block=False,shadow=False)
LIL='#c9aef5'; LILD='#a988e6'; PNK='#ff9ec0'; GOLD='gold'; WH='white'; CREAM='#fff6ee'; MINT='#a9e5d3'
PAL=['#ff8fb8','#ffd95e','#9be8cc','#cdb1ff','#8fd3ff','#ffb58a','#fffaf6','#ff5a92','#5a9bf0']
# scalloped wall panels: tall arches along the back and sides
def arches(n,step,h=2.5,c='#fbf3ff',c2='#e6d6ff'):
    o=[]
    for i in range(n):
        x=(i-(n-1)/2)*step; o+=[box(step-0.16,h-step/2,0.03,x,0.14,0.012,c2,r=0.01),P('cyl',[(step-0.16)/2,0.03],[x,0.14+h-step/2-0.015,0.012],c2,e=[90,0,0]),box(step-0.26,h-step/2,0.03,x,0.14,0.022,c,r=0.01),P('cyl',[(step-0.26)/2,0.03],[x,0.14+h-step/2-0.015,0.022],c,e=[90,0,0])]
    return o
add(prop([box(9,0.14,0.06,0,0,0.03,WH,r=0.015),box(9,0.09,0.08,0,3.0,0.03,WH,r=0.02),*[P('ball',[0.12,0.07,0.03],[-4.35+i*0.3,2.93,0.05],PNK) for i in range(30)]],(0,0,B),**no))
for s in(-1,1): add(prop([box(7,0.14,0.06,0,0,0.03,WH,r=0.015),box(7,0.09,0.08,0,3.0,0.03,WH,r=0.02)]+arches(6,1.12),(s*W/2,0,0),ry=-90*s,**no))
# ------ hanging clothes made of simple shapes. y0 is the rail height
def hang(x,rail,kind,c,c2='white',z=0,turn=True):
    o=[P('torus',[0.022,0.004,250],[x,rail+0.015,z],'gold',e=[0,90,0])] if False else [cyl(0.006,0.07,x,rail-0.05,z,GOLD)]
    y=rail-0.06; sc=[0.42,1,1] if turn else [1,1,0.45]
    def L(pts,c,**k): return P('lathe',[12],[x,0,z],c,pts=pts,sc=sc,**k)
    if kind=='dress': o+=[L([[0.0,y],[0.1,y-0.03],[0.105,y-0.12],[0.085,y-0.3],[0.15,y-0.6],[0.2,y-0.82],[0.17,y-0.8],[0.02,y-0.7]][::-1],c),L([[0.092,y-0.33],[0.096,y-0.3],[0.09,y-0.27]],c2)]
    elif kind=='top': o+=[L([[0.0,y],[0.13,y-0.04],[0.15,y-0.12],[0.13,y-0.42],[0.02,y-0.41]][::-1],c),L([[0.134,y-0.43],[0.14,y-0.39],[0.137,y-0.36]],c2)]
    elif kind=='coat': o+=[L([[0.0,y],[0.14,y-0.04],[0.16,y-0.14],[0.155,y-0.4],[0.18,y-0.74],[0.02,y-0.72]][::-1],c),L([[0.06,y-0.02],[0.11,y-0.0],[0.13,y-0.05],[0.1,y-0.08]],c2),L([[0.182,y-0.75],[0.186,y-0.7],[0.18,y-0.66]],c2)]
    else: o+=[L([[0.0,y-0.02],[0.1,y-0.03],[0.105,y-0.08],[0.21,y-0.4],[0.19,y-0.39],[0.02,y-0.34]][::-1],c),L([[0.1,y-0.09],[0.108,y-0.06],[0.102,y-0.03]],c2)]
    return o
random.seed(7)
def rail(n,L,h,kinds,frame=True):
    o=[P('cap',[0.016,L],[0,h-L/2,0],GOLD,e=[0,0,90])]
    if frame: o+=[cyl(0.018,h,-L/2+0.02,0,0,GOLD,mir='x'),box(0.05,0.04,0.46,-L/2+0.02,0,0,GOLD,r=0.015,mir='x'),ball([0.035],-L/2+0.02,h-0.02,0,PNK,mir='x')]
    last=None
    for i in range(n):
        c=random.choice([q for q in PAL if q!=last]); last=c; o+=hang(-L/2+0.14+i*(L-0.28)/(n-1),h,kinds[i%len(kinds)],c,random.choice(['white','#ffc94d','#ff5a92']))
    return o
# ------ back wall: hanging alcoves left, sunglasses & hats, window, door
def alcove(L,h,inner,c=LIL):
    return [box(L,h,0.05,0,0,0.0,'#f1e6ff',r=0.01),box(0.08,h+0.06,0.44,-L/2,0,0.2,WH,r=0.02,mir='x'),box(L+0.16,0.1,0.48,0,h,0.2,WH,r=0.03),box(L,0.16,0.42,0,0,0.2,c,r=0.03),box(L,0.03,0.05,0,h-0.03,0.4,'warm',r=0.01,g='glow')]+inner
r1=rail(9,1.5,1.9,['dress','dress','coat'],False); r1=[dict(q,p=[q.get('p',[0,0,0])[0],q.get('p',[0,0,0])[1],round(q.get('p',[0,0,0])[2]+0.22,3)]) for q in r1]
bags=[]
def bag(x,y,z,c,c2,s=1.0): return [box(0.24*s,0.17*s,0.1*s,x,y,z,c,r=0.035),box(0.2*s,0.08*s,0.02,x,y+0.09*s,z+0.05*s,c2,r=0.008),ball([0.014],x,y+0.085*s,z+0.065*s,GOLD),tube(0.01,[[x-0.08*s,y+0.15*s,z],[x-0.06*s,y+0.27*s,z],[x+0.06*s,y+0.27*s,z],[x+0.08*s,y+0.15*s,z]],c2)]
def fold(x,y,z,cs,w=0.3): return [box(w,0.05,0.26,x,y+i*0.052,z,c,r=0.02) for i,c in enumerate(cs)]
low=fold(-0.5,0.17,0.2,['#8fb1e6','#5a7fc0','#cfe0fa','#8fb1e6'])+fold(-0.12,0.17,0.2,['#ffb7cf','#fff','#ff8fb8'.replace('#ff8fb8',PNK)])+bag(0.42,0.17,0.2,'#ffb58a','#e8895e',1.1)
low=[q if not isinstance(q.get('c'),str) or q['c']!='#fff' else dict(q,c='white') for q in low]
add(prop(alcove(1.6,2.35,r1+low),(-3.45,0,B+0.03),block=[1.76,0.9]))
# bag & hat shelves
sh=[]
def hat(x,y,z,c,c2,k=0): return [cyl(0.15,0.02,x,y,z,c),P('dome',[0.09,0.1,0.09],[x,y+0.01,z],c),P('lathe',[14],[x,y,z],c2,pts=[[0.092,0.012],[0.096,0.03],[0.09,0.05]])] if k==0 else [P('dome',[0.1,0.12,0.1],[x,y,z],c),P('lathe',[14],[x,y,z],c2,pts=[[0.1,0],[0.108,0.02],[0.1,0.045]]),ball([0.03],x,y+0.1,z,c2)]
ys=[0.62,1.1,1.58,2.02]
sh+=bag(-0.5,ys[0]+0.02,0.2,PNK,WH)+bag(-0.12,ys[0]+0.02,0.2,'mint','violet')+bag(0.28,ys[0]+0.02,0.2,'yellow','orange')
sh+=bag(-0.42,ys[1]+0.02,0.2,'violet','yellow')+bag(0.02,ys[1]+0.02,0.2,'hot',WH,1.1)+bag(0.46,ys[1]+0.02,0.2,'sky',WH)
sh+=hat(-0.42,ys[2]+0.02,0.2,'#f0c491','hot')+hat(0.02,ys[2]+0.02,0.2,LIL,WH,1)+hat(0.44,ys[2]+0.02,0.2,WH,'violet')
sh+=hat(-0.35,ys[3]+0.02,0.2,'hot',WH,1)+hat(0.1,ys[3]+0.02,0.2,'yellow','hot')
for y in ys: sh+=[box(1.4,0.035,0.38,0,y-0.015,0.2,WH,r=0.012)]
sh+=fold(-0.4,0.17,0.2,['mint',WH,'sky'],0.36)+fold(0.1,0.17,0.2,['yellow',PNK,WH,LIL],0.36)+fold(0.5,0.17,0.2,['violet','cream'],0.3)
add(prop(alcove(1.4,2.35,sh,PNK),(-1.72,0,B+0.03),block=[1.56,0.9]))
# seasonal window with a stage and two stands. arch window
wx=0.55
win=[box(2.2,0.1,0.2,0,0,0.08,WH,r=0.03),box(2.04,1.75,0.02,0,0.08,0.02,'#ffdff0',r=0.005,g='pane'),box(0.08,1.85,0.09,1.04,0.04,0.05,WH,r=0.02,mir='x'),box(2.24,0.1,0.12,0,1.82,0.06,WH,r=0.03),box(0.04,1.75,0.04,0.35,0.08,0.04,WH,r=0.01,mir='x'),box(2.04,0.04,0.04,0,1.3,0.04,WH,r=0.01)]
add(prop(win,(wx,0.62,B),**no))
aw=[box(0.225,0.05,0.62,-1.0125+i*0.225,2.62,0.26,PNK if i%2 else WH,r=0.015,e=[24,0,0]) for i in range(10)]+[ball([0.112,0.06,0.03],-1.0125+i*0.225,2.43,0.545,PNK if i%2 else WH) for i in range(10)]
add(prop(aw,(wx,0.0,B),**no))
add(prop([box(2.2,0.34,0.8,0,0,0,LIL,r=0.05),box(2.26,0.06,0.86,0,0.32,0,WH,r=0.025),*[flat('heart',0.12,0.12,0.02,-0.88+i*0.44,0.17,0.41,WH) for i in range(5)]],(wx,-2.98),block=[2.24,0.95]))
def stand(c='#ffe3ec'): return [cyl(0.15,0.03,0,0,0,GOLD),cyl(0.02,0.5,0,0.02,0,GOLD),P('lathe',[16],[0,0.5,0],c,pts=[[0.02,0],[0.1,0.0],[0.13,0.06],[0.095,0.2],[0.12,0.33],[0.115,0.4],[0.05,0.46],[0.035,0.52],[0.0,0.53]],sc=[1,1,0.75]),ball([0.04],0,1.02,0,GOLD)]
K=dict(block=False,shadow=False); sy=0.38
def cone(r0,r1,y0,y1,c): return P('lathe',[18],[0,0,0],c,pts=[[r1-0.02,y0+0.01],[r1,y0],[(r0+r1)/2-0.01,(y0+y1)/2],[r0,y1],[r0-0.03,y1+0.005]],sc=[1,1,0.8])
def tee(c,c2): return [P('lathe',[16],[0,0.5,0],c,pts=[[0.11,0.1],[0.13,0.1],[0.118,0.22],[0.14,0.34],[0.13,0.41],[0.06,0.47]],sc=[1,1,0.8]),P('cap',[0.045,0.2],[0.15,0.73,0],c,e=[0,0,28],mir='x')]
def set_(x,parts,season): add(prop(stand()+parts,(x,sy,-2.95),season=season,ry=(x-wx)*-18,**K))
a,b=wx-0.55,wx+0.55
set_(a,[cone(0.105,0.27,0.28,0.72,'#ffe08a')]+tee('#ffe08a',WH)+[P('lathe',[16],[0,0.72,0],'hot',pts=[[0.1,0],[0.112,0.02],[0.1,0.045]],sc=[1,1,0.82]),*hat(0,1.04,0,'#f0c491','hot')],['spring','summer'])
set_(b,[cone(0.105,0.2,0.4,0.72,'#6fb7ee')]+tee('#ff8fb8',WH)+[flat('heart',0.09,0.09,0.02,0,0.82,0.105,WH),*bag(0.24,0.42,0.06,'mint','violet',0.8)],['spring','summer'])
fur=lambda y,r,c: P('torus',[r,0.035],[0,y,0],c,e=[90,0,0])
set_(a,[cone(0.13,0.21,0.3,0.72,'#e8565f')]+tee('#e8565f',WH)+[fur(0.31,0.19,WH),P('torus',[0.075,0.034],[0,0.97,0],'yellow',e=[90,0,0]),P('cap',[0.032,0.2],[0.05,0.76,0.12],'yellow',e=[8,0,8]),*hat(0,1.04,0,'yellow',WH,1)],['autumn','winter'])
set_(b,[cone(0.12,0.25,0.3,0.72,'#7a5bb8')]+tee('#fff0dc',WH)+[P('torus',[0.07,0.03],[0,0.95,0],'#fff0dc',e=[90,0,0]),*[box(0.02,0.16,0.02,-0.05+i*0.05,0.74,0.105,'#f0d9b8',r=0.006) for i in range(3)],*bag(0.24,0.42,0.06,'#c98a57','#9a5f3f',0.8)],['autumn','winter'])
# seasonal bits on the stage and hanging above it
def star(x,y,s,c): return [flat('star',s,s,0.03,x,y,0,c),cyl(0.003,3.0-y,x,y+s/2,0,GOLD)]
add(prop([q for i in range(6) for q in [flat('flower',0.16,0.16,0.03,-0.85+i*0.34,1.75-(i%3)*0.16,0,['#ff9ec4','yellow',WH][i%3]),cyl(0.003,0.6+(i%3)*0.16,-0.85+i*0.34,1.8-(i%3)*0.16,0,WH)]],(wx,0.62,-3.3),season=['spring'],**K))
add(prop([P('torus',[0.2,0.05],[-0.02,0.26,0.2],'hot'),P('torus',[0.2,0.051,90],[-0.02,0.26,0.2],WH),ball([0.13,0.13,0.13],0.28,0.0,0.22,'yellow')],(wx,sy,-2.92),season=['summer'],**K))
add(prop([ball([0.14,0.1,0.14],-0.05,0,0.2,'orange'),ball([0.1,0.075,0.1],0.18,0,0.24,'#ffb35c'),cyl(0.015,0.05,-0.05,0.19,0.2,'leafd'),cyl(0.012,0.04,0.18,0.14,0.24,'leafd'),*[flat('leaf',0.12,0.14,0.02,x,0.02,z,c,e=[-80,r,0]) for x,z,c,r in((-0.35,0.25,'#dd6f4a',20),(0.42,0.18,'#f0954a',-50),(0.0,0.36,'#e8b14a',80))]],(wx,sy,-2.92),season=['autumn'],**K))
add(prop([cyl(0.17,0.0101,0,0,0.1,WH),*[P('cone',[0.17-i*0.045,0.2],[0,0.05+i*0.13,0.1],'#58b98a' if i%2 else '#4fb879') for i in range(3)],flat('star',0.1,0.1,0.03,0,0.55,0.1,GOLD),box(0.16,0.13,0.14,-0.2,0,0.26,'hot',r=0.015),box(0.17,0.135,0.03,-0.2,0,0.26,WH,r=0.005),box(0.12,0.1,0.12,0.2,0,0.26,'violet',r=0.015)],(wx,sy,-2.98),season=['winter'],**K))
add(prop([q for i in range(6) for q in [flat('star',0.15,0.15,0.02,-0.85+i*0.34,1.75-(i%3)*0.16,0,WH),cyl(0.003,0.6+(i%3)*0.16,-0.85+i*0.34,1.8-(i%3)*0.16,0,WH)]],(wx,0.62,-3.3),season=['winter'],**K))
# neon hanger between the shelves and the door
add(prop([tube(0.018,[[0,0.12,0.05],[0,0.2,0.05],[0.06,0.26,0.05],[0.02,0.33,0.05],[-0.05,0.29,0.05]],'#ff5fa8',g='glow'),tube(0.018,[[0,0.12,0.05],[-0.36,-0.1,0.05],[-0.3,-0.15,0.05],[0,-0.15,0.05],[0.3,-0.15,0.05],[0.36,-0.1,0.05]],'#ff5fa8',closed=True,g='glow')],(2.34,2.35,B),sc=1.05,**no))
# ------ door
door=[box(1.04,2.12,0.05,0,0,0.02,LILD,r=0.02),box(0.92,2.04,0.06,0,0,0.05,LIL,r=0.03),P('cyl',[0.3,0.02],[0,1.5,0.085],'#ffdff0',e=[90,0,0],g='pane'),P('torus',[0.3,0.03],[0,1.51,0.09],WH),box(0.6,0.7,0.03,0,0.25,0.08,'#dcc8ff',r=0.02),flat('bow',0.34,0.26,0.05,0,0.62,0.11,PNK),P('cap',[0.02,0.22],[0.38,0.9,0.12],GOLD),
 box(0.1,2.2,0.1,0.56,0,0.04,WH,r=0.02,mir='x'),box(1.26,0.12,0.12,0,2.14,0.05,WH,r=0.03)]
add(prop(door,(3.7,0,B),**no))
add(prop([box(1.1,0.025,0.62,0,0,0,GOLD,r=0.01),box(1.02,0.012,0.54,0,0.018,0,PNK,r=0.005),flat('bow',0.4,0.3,0.014,0,0.034,0,WH,e=[-90,0,0])],(3.7,-2.95),**no))
# ------ fitting room on the left: round curtain rail, curtain, mirror
fx,fz=-3.62,-0.75
def folds(n,r,h,c,c2,a0,a1,y=0.1):
    o=[]
    for i in range(n):
        a=math.radians(a0+(a1-a0)*i/(n-1)); o.append(P('cap',[0.088,h],[math.sin(a)*r,y,math.cos(a)*r],c if i%2 else c2))
    return o
add(prop([P('torus',[0.72,0.022],[0,2.2,0],GOLD,e=[90,0,0]),cyl(0.008,1.3,0.0,2.2,-0.7,GOLD),cyl(0.008,1.3,0.68,2.2,0.0,GOLD),cyl(0.008,1.3,-0.68,2.2,0.0,GOLD),cyl(0.75,0.05,0,0,0,WH),cyl(0.68,0.02,0,0.045,0,PNK),flat('bow',0.4,0.3,0.06,0.5,2.28,0.52,'hot',e=[0,42,0])],(fx,0,fz),block=False))
add(prop(folds(19,0.72,2.1,PNK,'#ffb7d0',60,300),(fx,0.05,fz),**no))
add(prop(folds(5,0.66,2.1,'#ffb7d0',PNK,4,58),(fx,0.05,fz),ry=56,id='curtain',**no)); add(prop(folds(5,0.66,2.1,PNK,'#ffb7d0',-58,-4),(fx,0.05,fz),ry=-56,id='curtain2',**no))
add(prop([ball([0.26,0.62,0.02],0,0,0,GOLD),ball([0.22,0.57,0.02],0,0.05,0.014,'#d9f2ff'),box(0.05,0.5,0.01,-0.07,0.45,0.03,WH,r=0.004,e=[0,0,-24])],(fx-0.22,0.62,fz-0.5),ry=24,**no))
# blockers for the back of the fitting room (walk in from the front)
add(prop([cyl(0.02,0.02,0,0,0,WH)],(fx,fz-0.75),block=[1.4,0.12],shadow=False)); add(prop([cyl(0.02,0.02,0,0,0,WH)],(fx+0.72,fz),block=[0.12,0.8],shadow=False)); 
# ------ shoe wall on the left, further front, as an angled stair display facing the player
def shoe(x,y,z,c,c2,k=0,ry=0):
    if k==0: o=[ball([0.045,0.028,0.085],x,y,z,WH),ball([0.043,0.036,0.05],x,y+0.022,z-0.03,c),ball([0.04,0.024,0.045],x,y+0.018,z+0.035,c2)]
    elif k==1: o=[ball([0.04,0.014,0.085],x,y+0.02,z+0.01,c),box(0.02,0.06,0.02,x,y,z-0.06,c2,r=0.006),P('torus',[0.034,0.01],[x,y+0.055,z+0.035],c,e=[0,0,0])]
    else: o=[ball([0.046,0.028,0.08],x,y,z+0.01,c),cyl(0.042,0.15,x,y+0.03,z-0.03,c,top=0.048),cyl(0.05,0.03,x,y+0.165,z-0.03,c2)]
    return o
st=[]
for l in range(4):
    st+=[box(1.7,0.3*(l+1)-0.02,0.26,0,0,0.36-l*0.26,'#fbf3ff' if l%2 else '#eee0ff',r=0.02),box(1.74,0.035,0.28,0,0.3*(l+1)-0.02,0.36-l*0.26,WH,r=0.012)]
    for i in range(4):
        x=-0.62+i*0.41; y=0.3*(l+1)+0.016; z=0.37-l*0.26; c=PAL[(l*3+i*2)%9]; c2=PAL[(l*3+i*2+4)%9]
        for s in(-0.055,0.055): st+=shoe(x+s,y,z,c,c2,[0,1,2,0][(i+l)%4])
add(prop(st,(-3.4,1.75),block=[1.8,1.15]))
# ------ middle: round rail, folding table, stand of sunglasses, pouf
ci=[cyl(0.02,1.42,0,0,0,GOLD),cyl(0.22,0.04,0,0,0,GOLD),P('torus',[0.46,0.014],[0,1.32,0],GOLD,e=[90,0,0]),P('cap',[0.01,0.92],[0,0.86,0],GOLD,e=[0,0,90]),P('cap',[0.01,0.92],[0,0.86,0],GOLD,e=[90,0,0]),flat('heart',0.16,0.16,0.04,0,1.5,0,'hot')]
for i in range(11):
    a=i/11*math.pi*2; g=hang(0,1.32,['top','skirt','top','dress'][i%4],PAL[(i*4)%9],WH if i%2 else 'yellow')
    for q in g:
        # turn each garment to face along the ring
        q=dict(q); q['p']=r3([math.sin(a)*0.46,q['p'][1],math.cos(a)*0.46]); q['e']=[0,round(math.degrees(a)+90,1),0]; ci.append(q)
add(prop(ci,(-1.15,-0.18),block=[1.15,1.15]))
sg=[cyl(0.24,0.04,0,0,0,GOLD),cyl(0.03,1.5,0,0.03,0,WH),flat('star',0.24,0.24,0.05,0,1.62,0,GOLD)]
def glasses(x,y,z,c,k): 
    S='heart' if k==1 else 'star' if k==2 else None
    return [*( [flat(S,0.085,0.085,0.02,x-0.052,y,z,c),flat(S,0.085,0.085,0.02,x+0.052,y,z,c),flat(S,0.05,0.05,0.022,x-0.052,y,z+0.003,'plum'),flat(S,0.05,0.05,0.022,x+0.052,y,z+0.003,'plum')] if S else [P('cyl',[0.043,0.014],[x-0.05,y-0.007,z],c,e=[90,0,0]),P('cyl',[0.043,0.014],[x+0.05,y-0.007,z],c,e=[90,0,0]),P('cyl',[0.03,0.016],[x-0.05,y-0.007,z+0.004],'plum',e=[90,0,0]),P('cyl',[0.03,0.016],[x+0.05,y-0.007,z+0.004],'plum',e=[90,0,0])]),box(0.03,0.01,0.01,x,y,z,c,r=0.003)]
for l,y in enumerate((0.7,0.96,1.22,1.46)):
    sg.append(box(0.5,0.02,0.05,0,y-0.06,0.05,WH,r=0.008)); sg+=glasses(-0.125,y,0.09,PAL[(l*2)%9],l%3)+glasses(0.125,y,0.09,PAL[(l*2+3)%9],(l+1)%3)
add(prop(sg,(3.0,-1.5),ry=-12,block=[0.55,0.45]))
tb=[cyl(0.62,0.06,0,0.66,0,WH,r=0.02),cyl(0.05,0.64,0,0.03,0,GOLD),cyl(0.32,0.04,0,0,0,GOLD)]
tb+=[dict(q) for q in fold(-0.3,0.72,0.12,[PNK,WH,'yellow'],0.28)+fold(0.05,0.72,0.26,['mint','sky',WH,LIL],0.28)]+bag(0.36,0.72,-0.02,'hot','yellow',1.0)
tb+=[P('lathe',[16],[-0.12,0.72,-0.26],'#ffe3ec',pts=[[0.05,0],[0.055,0.02],[0.03,0.06],[0.032,0.12],[0.075,0.2],[0.08,0.24],[0.05,0.25],[0.0,0.25]],sc=[1,1,0.6]),P('torus',[0.05,0.007],[-0.12,0.9,-0.24],GOLD,e=[70,0,0]),ball([0.016],-0.12,0.86,-0.185,'hot')]
add(prop(tb,(1.0,0.45),block=[1.25,1.25]))
# ------ cash desk on the right, facing the room; chandelier; sofa for friends
ds=[box(1.5,0.86,0.5,0,0,0,LIL,r=0.05),box(1.6,0.08,0.6,0,0.86,0,WH,r=0.03),box(1.5,0.1,0.51,0,0,0,'violet',r=0.02),*[box(0.1,0.6,0.03,-0.6+i*0.2,0.16,0.25,'#dcc8ff',r=0.014) for i in range(7)],flat('bow',0.42,0.32,0.06,0,0.5,0.28,PNK),
 box(0.34,0.05,0.28,-0.45,0.94,0,WH,r=0.02),box(0.32,0.15,0.24,-0.45,0.98,0,PNK,r=0.04),box(0.24,0.13,0.04,-0.45,1.15,-0.05,'plum',r=0.015,e=[-12,0,0]),box(0.19,0.08,0.02,-0.45,1.175,-0.026,'mint',r=0.005,e=[-12,0,0],g='glow'),
 box(0.2,0.24,0.1,0.18,0.94,0.05,PNK,r=0.008),tube(0.007,[[0.12,1.17,0.05],[0.14,1.27,0.05],[0.22,1.27,0.05],[0.24,1.17,0.05]],WH),flat('heart',0.09,0.09,0.012,0.18,1.06,0.107,WH),box(0.15,0.18,0.09,0.4,0.94,0.1,'mint',r=0.008),tube(0.007,[[0.36,1.11,0.1],[0.37,1.19,0.1],[0.43,1.19,0.1],[0.44,1.11,0.1]],WH)]
add(prop(ds,(3.35,1.0),ry=-28,block=[1.45,0.8]))
add(use('curve-sofa',(3.55,2.75),ry=-62,col=0)) if False else None
add(use('pouf',(-1.35,2.2),col=1)); add(use('scallop-rug',(1.0,0.45),col=1,sc=1.2)); add(use('heart-rug',(-1.35,2.15),col=0,sc=0.95))
add(use('heart-chair',(1.55,2.55),ry=-24,col=1)); add(use('heart-chair',(2.65,2.62),ry=18,col=0)) if False else None
add(use('monstera',(-3.95,2.95),col=1,sc=0.8)); add(use('tulips',(3.75,0.945,1.12),col=3,sc=0.8)); add(use('pampas',(4.1,2.9),col=5))
# big mirror to the right of the sofa area (three panels)
mr=[]
for i,(x,r) in enumerate(((-0.62,26),(0,0),(0.62,-26))):
    z=0.13 if i!=1 else 0
    mr+=[box(0.62,1.95,0.05,x,0.06,z,GOLD,r=0.025,e=[0,r,0]),box(0.53,1.85,0.03,x,0.11,z+0.02,'#d9f2ff',r=0.01,e=[0,r,0]),box(0.05,0.9,0.01,x-0.08,0.75,z+0.045,WH,r=0.004,e=[0,r,-22])]
mr+=[flat('bow',0.44,0.32,0.07,0,2.06,0.03,PNK)]
add(prop(mr,(2.35,-3.28),block=[1.4,0.45])) if False else None
add(prop(mr,(W/2-0.22,0,-0.35),ry=-90,block=[1.5,0.45]))
# chandelier
ch=[cyl(0.01,0.5,0,2.9,0,GOLD),P('torus',[0.36,0.016],[0,2.82,0],GOLD,e=[90,0,0]),P('torus',[0.2,0.012],[0,2.66,0],GOLD,e=[90,0,0]),P('cap',[0.008,0.72],[0,2.46,0],GOLD,e=[0,0,90]),P('cap',[0.008,0.72],[0,2.46,0],GOLD,e=[90,0,0]),*[ball([0.045,0.05,0.045],math.sin(i*1.047)*0.36,2.83,math.cos(i*1.047)*0.36,'warm',g='glow') for i in range(6)],*[ball([0.022,0.034,0.022],math.sin(i*0.785)*0.2,2.57,math.cos(i*0.785)*0.2,PNK) for i in range(8)],ball([0.04,0.06,0.04],0,2.5,0,PNK)]
add(prop(ch,(-1.0,0.0,-1.9),**no))
# steps up to the sewing loft, under the neon hanger: a lit opening with a gold rail
sx=2.32
up=[box(1.14,2.14,0.05,0,0,0.02,WH,r=0.02),box(0.98,2.06,0.05,0,0,0.05,'#ffd9b0',r=0.01,g='glow'),box(0.98,1.0,0.02,0,1.06,0.08,'#ffe9c8',r=0.01)]
for i in range(7): up+=[box(0.98,0.15*(i+1),0.075,0,0,0.62-i*0.075,PNK if i%2 else '#ffb7d0',r=0),box(0.98,0.03,0.085,0,0.15*(i+1)-0.03,0.625-i*0.075,WH,r=0)]
up+=[box(0.08,2.2,0.16,s*0.55,0,0.06,WH,r=0.02) for s in(-1,1)]+[box(1.2,0.1,0.18,0,2.12,0.07,LIL,r=0.02)]+[tube(0.018,[[s*0.47,0.55,0.66],[s*0.47,0.62,0.62],[s*0.47,1.62,0.12]],GOLD) for s in(-1,1)]+[cyl(0.014,0.5,s*0.47,0.05,0.65,GOLD) for s in(-1,1)]
add(prop(up,(sx,B),block=[1.2,1.2]))
# pictures on the right wall
def frame(w,h,c,inner): return [box(w,h,0.04,0,0,0.05,c,r=0.012),box(w-0.09,h-0.09,0.015,0,0.045,0.072,'cream',r=0.004)]+inner
def wall(s,z,y,p,sc=1): add(prop(p,(s*W/2,y,z),ry=-90*s,sc=sc,**no))
wall(1,1.05,1.75,frame(0.62,0.8,GOLD,[flat('bow',0.42,0.34,0.03,0,0.42,0.09,'hot')])); wall(1,1.9,1.6,frame(0.7,0.9,WH,[*[dict(q,p=[q['p'][0],q['p'][1],0.09]) for q in hang(0,0.78,'dress','violet','yellow',turn=False)]]))
wall(-1,1.2,1.75,frame(0.7,0.7,'hot',[flat('star',0.42,0.42,0.03,0,0.35,0.09,GOLD)])); wall(-1,2.15,1.55,frame(0.62,0.82,GOLD,[P('cone',[0.07,0.2],[-0.02,0.3,0.09],'hot',e=[0,0,-60])] and [flat('heart',0.3,0.3,0.03,0,0.5,0.09,PNK),flat('heart',0.18,0.18,0.03,0.12,0.25,0.09,'violet')]))
taps=[{'id':'out','label':'Go outside','icon':'street','at':[3.7,0,B],'box':[1.1,2.1,0.3],'act':'go:street.boutique'},
 {'id':'up','label':'Go upstairs','icon':'s-up','at':[sx,0,B+0.3],'box':[1.1,2.15,0.6],'stand':[sx,-2.65],'face':180,'act':'go:atelier'},
 {'id':'shop','label':'Shop','icon':'hanger','at':[-3.45,0,-3.25],'box':[1.7,2.3,0.5],'stand':[-2.05,-2.2],'face':20,'act':'sheet:shop'},
 {'id':'rail','label':'Clothes','at':[-1.15,0,-0.18],'box':[1.1,1.5,1.1],'stand':[-0.1,-0.9],'face':10,'act':'sheet:shop'},
 {'id':'bags','label':'Bags and hats','at':[-1.72,0,-3.25],'box':[1.5,2.3,0.5],'stand':[-1.72,-2.3],'face':10,'act':'bags'},
 {'id':'shoes','label':'Shoes','icon':'w-shoes','at':[-3.4,0,1.75],'box':[1.7,1.3,1.0],'stand':[-3.2,2.85],'face':10,'act':'shoes'},
 {'id':'shades','label':'Sunglasses','at':[3.0,0,-1.5],'box':[0.6,1.7,0.5],'stand':[2.4,-1.35],'face':10,'act':'shades'},
 {'id':'style','label':'Style a friend','icon':'mannequin','at':[wx,0.3,-2.98],'box':[2.1,1.6,0.8],'stand':[1.35,-1.85],'face':-20,'act':'style'},
 {'id':'fit','label':'Fitting room','icon':'curtain','at':[fx,0,fz],'box':[1.4,2.2,1.3],'stand':[-3.55,-0.5],'face':20,'act':'fit'},
 {'id':'mirror','label':'Mirror','icon':'mirror','at':[W/2-0.25,0,-0.35],'box':[1.7,2.0,0.45],'ry':-90,'stand':[3.45,-0.35],'face':70,'act':'twirl'},
 {'id':'pouf','label':'Sit down','at':[-1.35,0,2.2],'box':[0.6,0.6,0.6],'act':'sit','seat':{'p':[-1.35,0.4,2.2],'ry':10}},
 {'id':'chair','label':'Sit down','at':[1.55,0,2.55],'box':[0.9,1.0,0.8],'stand':[1.0,2.95],'act':'sit','seat':{'p':[1.51,0.46,2.64],'ry':-24}}]
place={'id':'boutique','name':'Clothes shop','icon':'hanger','kind':'room','area':[-4.4,-3.4,4.4,3.4],
 'room':{'w':W,'d':D,'h':H,'wall':'#eadcff','wall2':'#e0cdfb','wallPat':'stripe','floor':'#fff3f6','floor2':'#fbdce8','floorPat':'check'},
 'view':{'wide':3.7},'arrive':{'start':{'at':[3.7,-2.75]},'atelier':{'at':[sx,-2.45]}},'props':props,'taps':taps,
 'lamps':[{'at':[-1.0,2.3,-0.9],'col':'#e0bd90','r':3.6,'always':True},{'at':[-3.4,2.0,-2.2],'col':'#d9a8c0','r':1.8,'always':True},{'at':[wx,1.9,-2.6],'col':'#ffd9a0','r':2.6},{'at':[3.3,2.2,1.4],'col':'#ffd9a0','r':3.4},{'at':[-3.3,2.2,1.6],'col':'#ffd0e4','r':3.2},{'at':[1.0,2.2,0.8],'col':'#ffe2b8','r':3}]}
dump(place,os.path.join(os.path.dirname(__file__), '../src/data/places/boutique.json'))
