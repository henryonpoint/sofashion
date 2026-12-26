import json, math
def P(s,d,p=(0,0,0),c='white',**k):
    # Small round things need few sides, and small or thin boxes need no rounding.
    if s in('cyl','ball','torus') and 'n' not in k:
        m=max(d[0],d[2] if len(d)>2 else 0) if s=='cyl' else max(d) if s=='ball' else d[0]
        k['n']=(7 if m<.02 else 9 if m<.045 else 12 if m<.1 else 18 if m<.2 else 26) if s=='cyl' else (6 if m<.025 else 8 if m<.05 else 12 if m<.12 else 18) if s=='ball' else (8 if m<.03 else 14 if m<.1 else 22 if m<.25 else 30)
    if s=='dome': k.setdefault('n',22)
    if s=='box' and k.get('r',.04)>.02 and max(d)<.5: k['r']=.02
    if s=='box' and (k.get('r',.04)<=.012 or min(d)<=.026 or max(d)<.13): k['r']=0
    return dict(s=s,d=list(d),p=[round(x,4) for x in p],c=c,**k)
W,D,H=9.0,5.4,3.2; B=-D/2
props=[]
def add(parts=None,at=(0,0),**k): props.append(dict(**({'parts':parts} if parts else {}),at=list(at),**k))
def use(i,at,**k): props.append(dict(use=i,at=list(at),**k))
GOLD='#f3bd62'; ROSE='#ff7fab'; BERRY='#e0457f'; MIR='#c4e3f2'; WH='#fffaf8'
# panelling along the walls
def panels(L,n):
    w=L/n; r=[P('box',(L,0.94,0.05),(0,0,0),'#fff4f7',r=0.01),P('box',(L,0.06,0.09),(0,0.94,0),WH,r=0.02),P('box',(L,0.13,0.08),(0,0,0),WH,r=0.02)]
    for i in range(n):
        x=-L/2+w*(i+.5); r+= [P('box',(w-0.22,0.6,0.025),(x,0.24,0.03),'#ffe3ec',r=0.012),P('box',(w-0.34,0.48,0.03),(x,0.30,0.035),'#fff4f7',r=0.012)]
    return r
add(panels(7.56,8),(-0.72,B+0.03),block=False,shadow=False); add(panels(0.36,1)[:3],(4.32,B+0.03),block=False,shadow=False)
for s in (-1,1): add(panels(D-0.1,6),(s*(W/2-0.03),0),ry=-s*90,block=False,shadow=False)
add([P('box',(W,0.1,0.1),(0,3.1,0),WH,r=0.03),P('box',(W,0.05,0.06),(0,3.03,0),GOLD,r=0.02)],(0,B+0.05),block=False,shadow=False)
for s in (-1,1): add([P('box',(D,0.1,0.1),(0,3.1,0),WH,r=0.03),P('box',(D,0.05,0.06),(0,3.03,0),GOLD,r=0.02)],(s*(W/2-0.05),0),ry=90,block=False,shadow=False)
# round bulb mirrors with a shelf under them
def bottle(x,y,z,c,h=.13,r=.028,cap=GOLD): return [P('cyl',(r,h),(x,y,z),c,r=.01),P('cyl',(r*.55,.035),(x,y+h,z),cap)]
def station():
    q=[P('torus',(.50,.055),(0,1.62,.05),WH),P('torus',(.445,.018),(0,1.62,.085),GOLD),P('cyl',(.445,.03),(0,1.605,.05),MIR,e=[90,0,0])]
    q+=[P('box',(.07,.52,.008),(-.13,1.42,.068),'#ffffff',r=.003,e=[0,0,-32]),P('box',(.03,.42,.008),(.0,1.40,.068),'#ffffff',r=.003,e=[0,0,-32])]
    for i in range(12):
        a=i/12*2*math.pi; q.append(P('ball',(.036,),(math.cos(a)*.5,1.62+math.sin(a)*.5-.036,.105),'warm',g='glow'))
    q+=[P('box',(1.26,.07,.42),(0,.82,.2),WH,r=.03),P('box',(1.18,.2,.36),(0,.62,.19),'#ffc3d8',r=.03),P('box',(1.2,.025,.38),(0,.80,.2),GOLD,r=.01)]
    for x in (-.3,.3): q+=[P('box',(.5,.15,.02),(x,.645,.375),'#ffd9e6',r=.01),P('ball',(.024,),(x,.70,.39),GOLD)]
    q+=[P('cyl',(.02,.62,.032),(.52,0,.32),GOLD,mir='x')]
    q+=bottle(-.52,.89,.14,'#b9a2f0',.17)+bottle(-.44,.89,.2,ROSE,.12)+bottle(-.36,.89,.13,'#8fdcc4',.15)
    # brush pot, dryer on a hook
    q+=[P('cyl',(.045,.11),(.36,.89,.15),GOLD)]+[P('cap',(.01,.2),(.36+dx,.93,.15+dz),c,e=[0,0,t]) for dx,dz,c,t in((-.02,0,BERRY,12),(.02,.01,'woodd',-12),(0,-.02,WH,2))]
    q+=[P('cyl',(.055,.17,.045),(.60,.62,.42),BERRY,e=[90,0,0]),P('cyl',(.03,.02),(.60,.695,.515),GOLD,e=[90,0,0]),P('cap',(.022,.16),(.60,.52,.36),BERRY,e=[12,0,0])]
    return q
for x in (-2.15,-0.45): add(station(),(x,B+0.05),block=[1.3,.5])
def chair():
    return [P('cyl',(.27,.035),(0,0,0),GOLD),P('cyl',(.035,.36),(0,.03,0),'metal'),P('cyl',(.06,.12),(0,.28,0),GOLD),
      P('box',(.56,.13,.54),(0,.38,.02),ROSE,r=.06),P('box',(.55,.03,.53),(0,.375,.02),GOLD,r=.012),
      P('box',(.52,.52,.13),(0,.47,-.25),ROSE,r=.06,e=[-6,0,0]),P('flat',(.24,.22,.05),(0,.78,-.175),'#ffb3cd',shape='heart',e=[-6,0,0]),
      P('box',(.075,.06,.38),(.29,.66,.0),WH,r=.028,mir='x'),P('cyl',(.018,.2),(.29,.47,.12),GOLD,mir='x'),P('box',(.075,.05,.04),(.29,.47,-.14),GOLD,mir='x',r=.01),
      P('box',(.34,.03,.16),(0,.14,.36),GOLD,r=.012),P('box',(.05,.2,.03),(0,.15,.29),GOLD,r=.01,e=[-20,0,0])]
for i,x in enumerate((-2.15,-0.45)): add(chair(),(x,-1.28),ry=24 if i==0 else -14,id=f'chair{i+1}',block=[.7,.7])
# trolley between the chairs
add([P('cyl',(.018,.72),(.17,.05,.12),GOLD,mir='xz')]+[P('box',(.42,.04,.32),(0,y,0),WH if y>.6 else '#ffc3d8',r=.015) for y in(.12,.42,.72)]+[P('ball',(.03,),(.17,0,.12),'plum',mir='xz')]
  +bottle(-.12,.76,.05,'#5fd0c4',.13)+bottle(-.04,.76,-.05,'#ffd45e',.16)+[P('dome',(.075,.06,.075),(.1,.76,.03),BERRY,e=[180,0,0],),P('cap',(.009,.18),(.13,.77,.03),GOLD,e=[0,0,-40])][1:]+[P('cyl',(.075,.05,.09),(.1,.76,.03),BERRY),P('box',(.3,.1,.2),(0,.46,0),WH,r=.03),P('box',(.3,.08,.2),(0,.16,0),ROSE,r=.03)],(-1.3,-1.55),block=[.5,.4])
# the wall of hair colors
cols=['#5b3a2c','#a8653a','#e0a458','#f6d58a','#d9483b','#ff8a4c','#ff6fa5','#ffb7d2','#b27cf0','#6d6fe0','#5bb8f2','#4fd0b4','#8bd66b','#ffd94f','#f0eaf7','#3a2f4d','#c2406e','#ff9ed0']
q=[P('box',(1.16,2.2,.06),(0,0,-.14),'#ffc3d8',r=.02),P('box',(.06,2.2,.34),(.56,0,0),WH,r=.02,mir='x'),P('box',(1.18,.07,.36),(0,2.18,0),WH,r=.02),P('box',(1.18,.55,.36),(0,0,0),WH,r=.03),P('box',(.5,.4,.02),(.27,.08,.185),'#ffd9e6',r=.01,mir='x'),P('ball',(.022,),(.07,.27,.2),GOLD,mir='x')]
n=0
for j,y in enumerate((.55,.95,1.35,1.75)):
    if j: q+=[P('box',(1.1,.035,.3),(0,y-.03,0),WH,r=.01),P('box',(1.1,.02,.01),(0,y-.03,.15),GOLD,r=.004)]
    for i in range(8):
        c=cols[(i+j*5)%len(cols)]; x=-.46+i*.131; q+=bottle(x,y,.02,c,.17 if (i+j)%3 else .23,.042,WH if (i+j)%2 else GOLD)
q+=[P('flat',(.34,.3,.07),(0,2.4,.02),BERRY,shape='bow')]
add(q,(-3.75,B+.2),block=[1.2,.42])
# makeup vanity: tall arched mirror
q=[P('flat',(1.0,1.24,.07),(0,1.52,.03),WH,shape='arch'),P('flat',(.94,1.18,.04),(0,1.52,.055),GOLD,shape='arch'),P('flat',(.86,1.08,.04),(0,1.51,.07),MIR,shape='arch'),P('box',(.06,.5,.008),(-.12,1.3,.095),'#ffffff',r=.003,e=[0,0,-32]),P('box',(.025,.4,.008),(.0,1.3,.095),'#ffffff',r=.003,e=[0,0,-32])]
for i in range(5): q.append(P('ball',(.035,),(.465,1.0+i*.13,.1),'warm',g='glow',mir='x'))
for i in range(1,6):
    a=math.pi*i/6; q.append(P('ball',(.035,),(math.cos(a)*.465,1.50+math.sin(a)*.575,.1),'warm',g='glow'))
q+=[P('box',(1.36,.07,.46),(0,.76,.22),WH,r=.03),P('box',(1.3,.025,.42),(0,.74,.22),GOLD,r=.01),P('box',(.4,.62,.38),(.44,.12,.21),'#cdb1ff',r=.03,mir='x')]
for y in(.15,.35,.55): q+=[P('box',(.34,.16,.02),(.44,y,.40),'#e3d3ff',r=.01,mir='x'),P('ball',(.02,),(.44,y+.06,.415),GOLD,mir='x')]
q+=[P('cyl',(.022,.12),(.6,0,.06),GOLD,mir='x'),P('cyl',(.022,.12),(.6,0,.36),GOLD,mir='x')]
# palettes, lipsticks, brushes, powder
q+=[P('box',(.26,.025,.17),(-.36,.83,.26),'plum',r=.01)]+[P('cyl',(.026,.012),(-.45+i%3*.09,.853,.225+i//3*.075),c) for i,c in enumerate(('#ff9ec4','#f0b45c','#b27cf0','#e0457f','#8fd3ff','#c98a5e'))]
q+=[z for i,c in enumerate((BERRY,'#ff8a6c','#c2406e','#ff9ec4')) for z in(P('cyl',(.018,.05),(.28+i*.055,.83,.2),GOLD),P('cyl',(.014,.04,.009),(.28+i*.055,.88,.2),c))]
q+=[P('cyl',(.05,.1),(.56,.83,.18),ROSE)]+[P('cap',(.009,.2),(.56+dx,.88,.18),GOLD,e=[0,0,t]) for dx,t in((-.02,14),(.015,-10))]+[P('ball',(.024,.035,.024),(.56+dx,1.04,.18),c) for dx,c in((-.055,'#ffb3cd'),(.04,'plum'))]
q+=[P('cyl',(.075,.045),(.08,.83,.28),'#ffd9e6'),P('ball',(.05,.03,.05),(.08,.865,.28),WH)]
add(q,(.93,B+.04),block=[1.4,.55])
add([P('cyl',(.2,.03),(0,0,0),GOLD),P('cyl',(.03,.36),(0,.02,0),GOLD),P('cyl',(.26,.13),(0,.36,0),'#b58cf5',r=.05),P('torus',(.25,.016),(0,.385,0),GOLD,e=[90,0,0])],(.93,-1.42),block=[.55,.55],id='stool')
# apron on a hook, by the door
add([P('cyl',(.025,.06),(0,1.78,.03),GOLD,e=[90,0,0]),P('torus',(.075,.011),(0,1.76,.05),BERRY),P('box',(.30,.32,.035),(0,1.38,.05),BERRY,r=.03),P('box',(.46,.44,.04),(0,.98,.05),BERRY,r=.04),P('box',(.26,.17,.03),(0,1.08,.075),'#ffb3cd',r=.02),P('flat',(.12,.11,.03),(0,1.53,.072),WH,shape='heart'),P('box',(.5,.035,.045),(0,1.385,.052),'#ffb3cd',r=.01)],(-1.3,B+.05),block=False,shadow=False)
# the way to the spa: a round-topped sliding door of pale wood and frosted glass, leaves and a drop above it
q=[P('flat',(1.24,2.42,.08),(0,1.21,0),WH,shape='arch',n=9),P('flat',(1.08,2.28,.08),(0,1.14,.02),'#5f9f8c',shape='arch',n=9),P('flat',(.94,2.14,.06),(0,1.07,.05),'#d9f0e6',g='pane',shape='arch',n=9)]
q+=[P('box',(.04,2.1,.04),(0,.02,.08),'#5f9f8c',r=0)]+[P('box',(.92,.035,.04),(0,y,.08),'#5f9f8c',r=0) for y in(.5,1.0,1.5)]+[P('cap',(.018,.3),(s*.08,.95,.12),GOLD) for s in(-1,1)]
q+=[P('flat',(.09,.2,.03),(s*(.1+i*.1),2.5+(2-i)*.03,.06),['#5f9f8c','#7fbda6','#a5d6c2'][i],shape='leaf',e=[0,0,-s*(35+i*18)]) for i in range(3) for s in(-1,1)]+[P('ball',(.055,.065,.04),(0,2.52,.09),'#8fd3e8',g='glow')]
q+=[P('box',(.96,.018,.5),(0,0,.36),'#7fbda6',r=.005),P('box',(.84,.022,.38),(0,0,.36),'#d9f0e6',r=.005)]
add(q,(2.24,B+.04),block=False,shadow=False)
# door with a round window
add([P('box',(1.24,2.28,.1),(0,0,-.02),WH,r=.03),P('box',(1.02,2.12,.08),(0,0,.025),ROSE,r=.03),P('box',(.74,1.0,.03),(0,.92,.06),'warm',g='pane',r=.012),P('box',(.82,1.08,.05),(0,.88,.045),WH,r=.02),P('box',(.76,.5,.03),(0,.22,.06),'#ff9cc0',r=.02),P('cap',(.022,.34),(-.44,.95,.11),GOLD),P('flat',(.3,.26,.05),(0,2.42,.06),GOLD,shape='bow')],(3.5,B+.06),block=False,shadow=False)
add([P('box',(1.1,.02,.6),(0,0,0),BERRY,r=.008),P('box',(.96,.024,.46),(0,0,0),'#ffb3cd',r=.008)],(3.5,-2.1),block=False,shadow=False)
# wash station on the left wall
def wash():
    return [P('box',(.62,.42,.62),(0,.0,.35),'#ffc3d8',r=.08),P('box',(.56,.12,.6),(0,.4,.37),ROSE,r=.05),P('box',(.56,.5,.12),(0,.46,.08),ROSE,r=.05,e=[-14,0,0]),P('box',(.07,.08,.5),(.31,.58,.36),WH,r=.03,mir='x'),
      P('box',(.7,.86,.3),(0,0,-.2),WH,r=.05),P('lathe',(28,),(0,.82,-.17),WH,pts=[[.02,0],[.2,.02],[.27,.12],[.285,.19],[.265,.19],[.24,.11],[.17,.055],[.02,.045]]),P('cyl',(.235,.01),(0,.94,-.17),'#a9e4ff'),
      P('tube',(.018,),(0,0,0),GOLD,pts=[[0,.95,-.42],[0,1.22,-.42],[0,1.27,-.36],[0,1.24,-.28]]),P('cyl',(.045,.03,.02),(0,1.2,-.275),GOLD),P('ball',(.022,),(.09,.98,-.4),GOLD,mir='x')]
for z in(-.55,.42): add(wash(),(-3.98,z),ry=90,block=[.72,1.1])
q=[P('box',(1.7,.05,.2),(0,1.62,.1),WH,r=.02),P('box',(1.7,.02,.01),(0,1.62,.2),GOLD,r=.004)]
for i in range(9): q+=bottle(-.72+i*.18,1.67,.1,['#ffb7d2','#8fdcc4','#ffd98a','#b9a2f0'][i%4],.2 if i%2 else .15,.045)
for i in range(4): q.append(P('cyl',(.055,.3),(-.6+i*.4,1.27,.1),[WH,'#ffc3d8'][i%2],r=.05,e=[90,0,0]))
q.append(P('box',(1.7,.04,.24),(0,1.32,.12),WH,r=.015))
add(q,(-4.47,-.06),ry=90,block=False,shadow=False)
# dryer chairs
def dry():
    return [P('box',(.6,.36,.58),(0,.06,.02),WH,r=.08),P('box',(.56,.14,.54),(0,.38,.04),'#b58cf5',r=.06),P('box',(.56,.56,.14),(0,.46,-.24),'#b58cf5',r=.06),P('box',(.1,.24,.5),(.32,.38,.02),WH,r=.045,mir='x'),P('cyl',(.025,1.5),(.0,.1,-.36),GOLD),
      P('dome',(.27,.27,.27),(0,1.56,-.06),'#ffb3cd'),P('torus',(.26,.03),(0,1.56,-.06),WH,e=[90,0,0]),P('cyl',(.06,.06),(0,1.8,-.06),GOLD),P('ball',(.1,.06,.06),(0,1.52,-.33),GOLD)]
for z in(1.45,2.2): add(dry(),(-4.0,z),ry=90,block=[.7,.8])
# nail bar
q=[P('box',(1.7,.07,.62),(0,.76,0),WH,r=.03),P('box',(1.64,.03,.58),(0,.735,0),GOLD,r=.012),P('box',(1.56,.7,.46),(0,.04,-.02),'#ffc3d8',r=.05)]
q+=[P('box',(.1,.6,.03),(-.7+i*.155,.08,.22),'#ffd9e6',r=.014) for i in range(10)]
q+=[P('box',(1.6,.08,.5),(0,0,-.02),GOLD,r=.02),P('flat',(.3,.27,.05),(0,.44,.255),BERRY,shape='heart')]
q+=[P('box',(.42,.06,.2),(0,.83,-.08),'#ff9cc0',r=.03),P('box',(.3,.1,.2),(-.62,.83,-.05),WH,r=.04),P('box',(.22,.05,.02),(-.62,.84,.05),'#b9a2f0',g='glow',r=.01)]
q+=[P('box',(.4,.025,.09),(.56,y,z),WH,r=.008) for y,z in((.83,.1),(.90,.02),(.97,-.06))]+[P('box',(.38,.14,.09),(.56,.83,-.06),WH,r=.01),P('box',(.38,.07,.09),(.56,.83,.02),WH,r=.01)]
for j,(y,z) in enumerate(((.855,.1),(.925,.02),(.995,-.06))):
    for i in range(6): c=cols[(i*2+j*5+4)%len(cols)]; q+=[P('cyl',(.022,.045),(.40+i*.063,y,z),c,r=.008),P('cyl',(.010,.04),(.40+i*.063,y+.045,z),'plum')]
q+=[P('cyl',(.06,.02),(-.3,.83,.12),GOLD),P('cyl',(.05,.015),(-.3,.845,.12),'#8fd3ff')]
add(q,(1.55,1.0),block=[1.75,.68])
add([P('cyl',(.2,.03),(0,0,0),GOLD),P('cyl',(.03,.36),(0,.02,0),GOLD),P('cyl',(.24,.12),(0,.38,0),ROSE,r=.05),P('box',(.42,.3,.09),(0,.56,-.2),ROSE,r=.045),P('box',(.05,.2,.03),(0,.42,-.21),GOLD,r=.01)],(1.55,.32),block=[.5,.5])
# waiting corner
use('curve-sofa',(4.02,.55),ry=-90,col=3,sc=1.0)
add([P('cyl',(.16,.03),(0,0,0),GOLD),P('cyl',(.025,.36),(0,.02,0),GOLD),P('cyl',(.32,.04),(0,.38,0),WH),P('torus',(.31,.012),(0,.4,0),GOLD,e=[90,0,0])],(3.1,.5),block=[.5,.5])
use('makeup-books',(3.05,.42,.42),ry=20,col=0,sc=.95); use('tulips',(3.2,.42,.62),col=1,sc=.7)
use('monstera',(4.1,-.75),col=0); use('pampas',(4.12,2.25),col=1,sc=.95); use('monstera',(-4.08,-1.6),col=1,sc=.9)
use('trailing-plant',(-2.95,3.2,-2.2),col=0,sc=.9)
use('scallop-rug',(-1.3,.75),col=0,sc=1.2); use('heart-rug',(3.05,.6),col=1,sc=.85)
add([P('box',(1.3,1.5,.05),(0,0,0),WH,r=.03),P('box',(1.14,1.34,.03),(0,.08,.02),'warm',g='pane',r=.012),P('box',(.05,1.34,.05),(0,.08,.03),WH,r=.01),P('box',(1.14,.05,.05),(0,.75,.03),WH,r=.01),P('box',(1.46,.07,.18),(0,-.03,.06),WH,r=.02)],(W/2-.03,1.25,.55),ry=-90,block=False,shadow=False)
for s in(-1,1): add([P('cap',(.075,1.75),(0+i*.085,1.13,0),'#ffb3cd' if i%2 else '#ffc3d8') for i in range(3)]+([P('box',(1.9,.04,.04),(.1-.0+.75*(1 if s<0 else -1)+(.0),2.86,0),GOLD,r=.015)] if s<0 else []),(W/2-.12,.55+s*.82+(-.085)),ry=-90,block=False,shadow=False)
# neon scissors and framed pictures
add([P('torus',(.10,.016),(-.12,.0,0),ROSE,g='glow'),P('torus',(.10,.016),(.12,0,0),ROSE,g='glow'),P('cap',(.016,.52),(.085,.08,0),ROSE,g='glow',e=[0,0,22]),P('cap',(.016,.52),(-.085,.08,0),ROSE,g='glow',e=[0,0,-22])],(-1.3,2.02,B+.05),block=False,shadow=False)
use('star-garland',(-1.3,2.86,B+.04),col=1)
def frame(c1,c2,shape): return [P('box',(.5,.62,.04),(0,0,0),GOLD,r=.015),P('box',(.44,.56,.03),(0,.03,.015),c1,r=.01),P('flat',(.27,.28,.03),(0,.31,.04),c2,shape=shape)]
add(frame('#efe3ff','#8f6ae0','flower'),(-4.47,1.75,1.45),ry=90,block=False,shadow=False); add(frame('#ffe9c9',ROSE,'bow'),(-4.47,1.75,2.2),ry=90,block=False,shadow=False)
add(frame('#ffd9e6','#ffffff','star'),(4.47,1.6,2.15),ry=-90,block=False,shadow=False)
# chandelier
q=[P('cyl',(.09,.04),(0,-.04,0),GOLD),P('cyl',(.012,.42),(0,-.44,0),GOLD),P('ball',(.07,),(0,-.55,0),GOLD),P('torus',(.42,.02),(0,-.66,0),GOLD,e=[90,0,0]),P('torus',(.24,.016),(0,-.50,0),GOLD,e=[90,0,0]),P('cap',(.008,.43),(.21,-.59,0),GOLD,e=[0,0,72],ring=6)]
q+=[P('ball',(.055,),(.42,-.63,0),'warm',g='glow',ring=8),P('ball',(.045,),(.24,-.47,0),'warm',g='glow',ring=5)]
q+=[P('ball',(.022,.045,.022),(.42*math.cos((i+.5)/8*2*math.pi),-.78,.42*math.sin((i+.5)/8*2*math.pi)),['#d9f3ff','#ffd9ea'][i%2]) for i in range(8)]+[P('ball',(.03,.06,.03),(.2,-.8,0),'#d9f3ff',ring=5),P('ball',(.05,.09,.05),(0,-.9,0),'#ffd9ea')]
add(q,(-1.3,H,1.25),anim='spin',block=False,shadow=False)
taps=[dict(id='hair',label='Hair chair',icon='salonHair',at=[-2.15,0,-1.28],box=[.8,1.05,.8],stand=[-2.15,-.62],face=0,act='chair'),
 dict(id='makeup',label='Makeup table',icon='salonMakeup',at=[.93,0,-2.3],box=[1.4,1.75,1.4],stand=[.93,-.95],face=0,act='vanity'),
 dict(id='nails',label='Nail bar',icon='salonNails',at=[1.55,0,1.0],box=[1.75,1.1,.7],stand=[.45,.45],face=90,act='nailbar'),
 dict(id='shift',label='Help out',icon='salonApron',at=[-1.3,0.95,-2.6],box=[.6,.95,.3],stand=[-1.3,-1.0],face=0,act='shift'),
 dict(id='wash',label='Hair wash',icon='salonWash',at=[-3.9,0,-.06],box=[1.3,1.05,1.9],stand=[-3.05,.0],face=-90,act='wash'),
 dict(id='sofa',label='Sit down',icon='seat',at=[4.02,0,.55],box=[.9,.95,1.8],stand=[3.4,1.1],face=-90,act='sit',seat=dict(p=[3.92,.46,.9],ry=-90)),
 dict(id='shelf',label='Hair colors',at=[-3.75,0,-2.5],box=[1.2,2.2,.45],stand=[-3.6,-1.85],face=180,act='colors'),
 dict(id='dryer',label='Dryer chair',at=[-4,0,1.45],box=[.8,1.85,.7],stand=[-3.35,1.45],face=90,act='dryer'),
 dict(id='spa',label='Spa',icon='drop',at=[2.24,0,-2.65],box=[1.0,2.2,.3],stand=[2.24,-2.1],act='go:spa'),
 dict(id='out',label='Go outside',icon='street',at=[3.5,0,-2.65],box=[1.1,2.1,.3],act='go:street.salon')]
lamps=[dict(at=[-1.3,1.7,-1.5],col='#ffd9a0',r=2.6,always=True),dict(at=[.93,1.7,-1.6],col='#ffd9a0',r=2.4),dict(at=[-1.3,2.4,1.2],col='#ffe0b0',r=4.2),dict(at=[1.55,2.2,1.0],col='#ffc9dc',r=3),dict(at=[3.6,1.8,.4],col='#ffd9a0',r=3)]
d=dict(id='salon',name='Hair and beauty',icon='salonHair',kind='room',area=[-4.4,-2.6,4.4,2.6],room=dict(w=W,d=D,h=H,wall='#ffd6e4',wall2='#ffcbdc',wallPat='stripe',floor='#fdf3f4',floor2='#f1dbe3',floorPat='check',trim='#fffaf8'),view=dict(tall=4.3,wide=2.9,y=1.35),
 arrive=dict(start=dict(at=[3.2,-1.7],face=-20),spa=dict(at=[2.24,-2.0])),props=props,taps=taps,lamps=lamps)
open('src/data/places/salon.json','w').write(json.dumps(d,indent=1)[:0]+'{\n'+',\n'.join(f' {json.dumps(k)}: '+(('[\n  '+',\n  '.join(json.dumps(x) for x in v)+'\n ]') if k in('props','taps','lamps') else json.dumps(v)) for k,v in d.items())+'\n}\n')
