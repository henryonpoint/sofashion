# Writes src/data/places/cafe.json. Change this, not the JSON: python3 tools/cafe_room.py
import os
from roomkit import *
W,D,H=9,7,3.5; B=-D/2
props=[]; add=props.append
no=dict(block=False,shadow=False)
ROSE='#f58fae'; ROSED='#e06f94'; TEAL='#2fa79a'; TEALD='#23857f'; WD='#c98a57'; WDD='#9a5f3f'; CR='#fff4e4'
# --- walls: panelling and rail
def panel(L): # along x, back at z=0
    n=max(1,int(L/0.3)); st=L/n
    return [box(L,1.0,0.04,0,0.1,0.02,ROSE,r=0.01),box(0.05,0.86,0.03,-L/2+st/2,0.17,0.045,ROSED if False else '#fbaac3',r=0.012,rep=[n,round(st,4),0,0]),box(L,0.07,0.09,0,1.08,0.04,'white',r=0.02),box(L,0.13,0.07,0,0,0.035,'white',r=0.015)]
add(prop(panel(1.68),(0.985,0,B),**no)); add(prop(panel(4.4),(-2.28,0,B),**no)); add(prop(panel(0.28),(4.34,0,B),**no))
add(prop(panel(7),(-W/2,0,0),ry=90,**no)); add(prop(panel(7),(W/2,0,0),ry=-90,**no))
# --- counter
ctr=[]
ctr+=[box(5.0,0.78,0.5,-1.8,0.08,-1.9,TEAL,r=0.03),box(4.9,0.09,0.44,-1.8,0,-1.9,'plum',r=0.01),box(5.14,0.08,0.7,-1.83,0.86,-1.88,WD,r=0.03),box(5.14,0.025,0.71,-1.83,0.852,-1.88,WDD,r=0.01),
 box(0.5,0.78,1.2,0.42,0.08,-2.2,TEAL,r=0.03),box(0.44,0.09,1.1,0.42,0,-2.2,'plum',r=0.01),box(0.68,0.08,1.42,0.4,0.862,-2.23,WD,r=0.03),
 # fluted front, gold rail
 box(0.06,0.68,0.05,-4.2,0.13,-1.63,'#46bcae',r=0.024,rep=[32,0.152,0,0]),box(0.05,0.68,0.06,0.685,0.13,-1.72,'#46bcae',r=0.024,rep=[7,0,0,-0.152]),
 P('cyl',[0.018,5.0],[-1.8,-2.36,-1.5],'gold',e=[0,0,90]),*[box(0.03,0.03,0.12,x,0.13,-1.55,'gold',r=0.01) for x in(-4.1,-2.6,-1.1,0.5)]]
ctr[-5]=P('cyl',[0.018,5.0],[-1.8,0.14-2.5,-1.5],'gold',e=[0,0,90])
add(prop(ctr,(0,0),block=False,shadow=False))
blocks=[(-1.8,-1.9,5.0,0.55),(0.42,-2.25,0.55,1.25),(-2.4,-3.25,4.1,0.5)]
for x,z,w,d in blocks: add(prop([box(w,0.02,d,0,0.0,0,'plum',r=0.005)],(x,z),block=[w,d]))
# swing gate
add(prop([box(0.03,0.5,0.42,0,0.3,0,'white',r=0.012),flat('heart',0.2,0.2,0.03,0.02,0.55,0,ROSE,e=[0,90,0])],(0.42,-3.17),**no))
# --- pastry case on the counter
case=[box(1.7,0.05,0.56,0,0,0,'white',r=0.015),box(1.7,0.04,0.5,0,0.5,-0.02,'white',r=0.015),box(1.6,0.015,0.36,0,0.27,-0.04,'#ffe3ec',r=0.005),
 box(0.03,0.48,0.03,-0.82,0.03,0.24,'gold',r=0.01,mir='xz'),box(1.64,0.46,0.012,0,0.04,0.255,'#dff4ff',r=0.004,g='glass'),box(0.012,0.46,0.5,0.825,0.04,0,'#dff4ff',r=0.004,g='glass',mir='x')]
RING=lambda R,q:[[R-q,0],[R-q*0.7,q*0.75],[R,q],[R+q*0.7,q*0.75],[R+q,0],[R+q*0.7,-q*0.75],[R,-q],[R-q*0.7,-q*0.75],[R-q,0]]
def ring(R,q,x,y,z,c,**k): return P('lathe',[14],[x,y,z],c,pts=[r3(v) for v in RING(R,q)],**k)
def donut(x,y,z,c): return [ring(0.048,0.026,x,y+0.026,z,'#e3ae6d'),ring(0.048,0.025,x,y+0.034,z,c)]
def _d(x,y,z,c): return [P('torus',[0.048,0.026],[x,y+0.026,z],'#e3ae6d',e=[90,0,0]),P('torus',[0.048,0.024],[x,y+0.034,z],c,e=[90,0,0])]
for i,c in enumerate([ROSE,'#6d3f2e','sky','lilac','yellow']): case+=donut(-0.66+i*0.145,0.05,0.12,c)+donut(-0.66+i*0.145,0.05,-0.04,['white','hot','mint','#6d3f2e',ROSE][i])
for i in range(4):
    x=0.17+i*0.17
    for z in(0.13,):
        case+=[ball([0.062,0.028,0.034],x,0.05,z,'#e8a552'),ball([0.03,0.032,0.037],x,0.05,z,'#f7cf86')]
for i,c in enumerate(['#ffb7cf','#d9c2ff','#bff0dc','#ffe08a','#ffb7cf','#9fd8ff']):
    x=-0.7+i*0.15; case+=[cyl(0.034,0.05,x,0.285,0.04,'white',top=0.046),ball([0.055,0.03,0.055],x,0.32,0.04,c),ball([0.036,0.024,0.036],x,0.355,0.04,c),ball([0.013],x,0.4,0.04,'red')]
for i,c in enumerate(['#ff9ec4','#a5dcb0','#cdb1ff','#ffd36b','#ff9ec4']):
    for l in range(2):
        x=0.26+i*0.115; y=0.285+l*0.055; k=c if (l+i)%2 else 'cream'; case+=[cyl(0.038,0.02,x,y,0.06,k,r=0.009),cyl(0.038,0.02,x,y+0.024,0.06,k,r=0.009)]
add(prop(case,(-3.2,0.94,-1.86),**no))
add(use('cake',(-3.55,1.475,-1.88),col=0))
# cake stand treats, tip jar, bell, register, flowers on the counter
add(use('tulips',(-1.98,0.94,-1.85),col=1))
add(prop([box(0.36,0.05,0.3,0,0,0,'white',r=0.02),box(0.34,0.16,0.26,0,0.04,0,ROSE,r=0.04),box(0.3,0.03,0.12,0,0.17,0.08,'cream',r=0.01,e=[24,0,0]),box(0.26,0.13,0.04,0,0.22,-0.06,'plum',r=0.015,e=[-12,0,0]),box(0.21,0.08,0.02,0,0.245,-0.036,'mint',r=0.005,e=[-12,0,0],g='glow'),flat('heart',0.1,0.1,0.02,0,0.11,0.135,'white')],(-0.55,0.94,-1.78),ry=0,**no))
add(prop([cyl(0.06,0.15,0,0,0,'#dff4ff',top=0.066,g='glass'),cyl(0.05,0.05,0,0.006,0,'gold'),cyl(0.02,0.006,0.01,0.062,0.01,'yellow',e=[20,0,10]),flat('heart',0.08,0.08,0.012,0,0.09,0.066,'hot')],(-0.12,0.94,-1.7),**no))
add(prop([cyl(0.075,0.02,0,0,0,'violet'),P('dome',[0.062,0.05,0.062],[0,0.02,0],'gold'),ball([0.013],0,0.066,0,ROSE)],(0.55,0.942,-1.7),id='bell',**no))
# drink tower (gold taps) on the short counter
add(prop([cyl(0.07,0.03,0,0,0,'gold'),cyl(0.032,0.5,0,0.02,0,'gold'),ball([0.05],0,0.49,0,ROSE),P('cap',[0.024,0.24],[0,0.31,0.1],'gold',e=[90,0,0]),cyl(0.02,0.07,0,0.36,0.2,'gold',top=0.026),P('cap',[0.014,0.12],[0,0.47,0.12],'white',e=[-20,0,0]),
  cyl(0.13,0.015,0,0,0.2,'metal'),cyl(0.11,0.018,0,0,0.2,'grey')],(0.42,0.942,-2.62),**no))
# --- back bar
bar=[box(4.2,0.86,0.4,0,0,0,'white',r=0.02),box(4.26,0.06,0.46,0,0.86,0.01,WD,r=0.02)]
for i in range(6): bar+=[box(0.62,0.66,0.03,-1.73+i*0.692,0.12,0.2,ROSE if i%2 else '#ffb3c9',r=0.012),ball([0.024],-1.73+i*0.692+(0.24 if i%2==0 else -0.24),0.5,0.22,'gold')]
add(prop(bar,(-2.4,0,-3.27),**no))
# espresso machine
esp=[box(0.86,0.1,0.36,0,0.03,0,'metal',r=0.03),box(0.86,0.36,0.2,0,0.1,-0.08,TEAL,r=0.05),box(0.9,0.14,0.38,0,0.4,0,TEAL,r=0.05),box(0.86,0.03,0.34,0,0.53,0,'metal',r=0.01),cyl(0.03,0.03,0.38,0,0.13,'plum',mir='xz'),
 box(0.76,0.02,0.2,0,0.13,0.08,'grey',r=0.005),flat('heart',0.12,0.12,0.03,0,0.47,0.2,'gold')]
for x in(-0.2,0.2): esp+=[cyl(0.05,0.05,x,0.35,0.09,'metal'),cyl(0.045,0.03,x,0.32,0.09,'plum'),P('cap',[0.016,0.16],[x,0.26,0.2],'plum',e=[90,0,0]),cyl(0.014,0.04,x,0.285,0.09,'gold')]
esp+=[ball([0.03],-0.33,0.45,0.18,'cream'),ball([0.03],0.33,0.45,0.18,'cream'),P('cap',[0.01,0.22],[0.4,0.16,0.14],'metal',e=[0,0,10])]
for i,c in enumerate(['white',ROSE,'white','yellow','white','mint']): esp.append(cyl(0.042,0.07,-0.3+i*0.12,0.56,(-0.05 if i%2 else 0.04),c,top=0.052))
add(prop(esp,(-1.25,0.92,-3.28),id='machine',**no))
# grinder + jars
add(prop([box(0.18,0.2,0.2,0,0,0,'plum',r=0.04),cyl(0.05,0.14,0,0.2,0,'#dff4ff',top=0.09,g='glass'),cyl(0.045,0.1,0,0.205,0,'#6d3f2e',top=0.075),cyl(0.095,0.02,0,0.34,0,'gold')],(-1.95,0.92,-3.3),**no))
def jar(x,c,h=0.2): return [cyl(0.065,h,x,0,0,'#e9f7ff',g='glass'),cyl(0.055,h*0.7,x,0.01,0,c),cyl(0.05,0.035,x,h,0,WD)]
add(prop(jar(0,'#dba25f')+jar(0.18,'#ffb7cf',0.24)+jar(0.36,'mint',0.18)+jar(0.54,'#6d3f2e',0.22),(-2.85,0.92,-3.3),id='jars',**no))
add(prop([cyl(0.12,0.02,0,0,0,'gold'),*[cyl(0.05,0.075,0.0,0.02+i*0.07,0,c,top=0.06) for i,c in enumerate(['white',ROSE,'white','mint'])]],(-3.4,0.92,-3.28),**no)); add(use('cactus',(-4.0,0.92,-3.3),col=1))
# shelves
def shelf(L): return [box(L,0.05,0.26,0,0,0.14,WD,r=0.015),box(0.03,0.16,0.18,-L/2+0.2,-0.15,0.1,'gold',r=0.01,mir='x')]
def mug(x,c,z=0.14,s=1): return [cyl(0.045*s,0.085*s,x,0.05,z,c,top=0.055*s),box(0.045*s,0.05*s,0.016,x+0.06*s,0.07,z,c,r=0.006)]
s1=shelf(1.75); 
for i,c in enumerate([ROSE,'white','yellow',TEAL,'white','lilac',ROSE]): s1+=mug(-0.72+i*0.2,c)
s1+=[cyl(0.055,0.1,0.72,0.05,0.14,'white',top=0.07),ball([0.1,0.08,0.1],0.72,0.14,0.14,'leaf'),ball([0.06,0.06,0.06],0.65,0.1,0.2,'leafl')]
add(prop(s1,(-3.4,1.5,B),**no))
s2=shelf(1.75)
for i,(c,h) in enumerate([('#6d3f2e',0.24),(ROSE,0.24),('cream',0.24)]): s2+=[box(0.14,h,0.12,-0.72+i*0.17,0.05,0.14,c,r=0.02),box(0.1,0.09,0.01,-0.72+i*0.17,0.12,0.203,'white',r=0.004),flat('heart',0.05,0.05,0.01,-0.72+i*0.17,0.165,0.21,'hot')]
s2+=[cyl(0.06,0.13,-0.14,0.05,0.14,TEAL,top=0.05),P('cap',[0.012,0.1],[-0.055,0.09,0.14],TEAL,e=[0,0,-40]),cyl(0.11,0.012,0.22,0.09,0.14,'white'),cyl(0.03,0.045,0.22,0.05,0.14,'white')]
for i,(x,y) in enumerate([(-0.05,0),(0.05,0)]): s2+=donut(0.22+x,0.1+y,0.14,[ROSE,'yellow','sky'][i])
s2+=[cyl(0.07,0.13,0.65,0.05,0.14,ROSE,top=0.085)]+[P('tube',[0.016],None,'leaf',pts=r) for r in([[0.6,0.18,0.18],[0.5,0.2,0.26],[0.46,0.02,0.29],[0.48,-0.14,0.27]],[[0.7,0.18,0.18],[0.78,0.21,0.26],[0.82,0,0.29],[0.79,-0.2,0.27]])]+[ball([0.1,0.07,0.09],0.65,0.17,0.15,'leaf')]+[flat('leaf',0.09,0.11,0.02,x,y,0.3,c) for x,y,c in((0.46,0.02,'leafl'),(0.49,-0.12,'leaf'),(0.82,0,'leaf'),(0.79,-0.18,'leafl'),(0.8,0.1,'leafl'))]
add(prop(s2,(-3.4,2.02,B),**no))
# menu board in pictures
mb=[box(2.1,1.12,0.05,0,0,0.03,WD,r=0.03),box(1.98,1.0,0.03,0,0.06,0.055,'#3f3357',r=0.015)]
cups=[('#cf9767','cream'),('#ff8db8','#ffd9e8'),('#9dcb62','#e2f3c4'),('#6d3f2e','#d9ac8a')]
for i,(a,b) in enumerate(cups):
    x=-0.74+i*0.3; mb+=[cyl(0.07,0.15,x,0.7,0.09,'white',top=0.085),cyl(0.066,0.02,x,0.842,0.092,b),box(0.11,0.09,0.02,x,0.735,0.168,a,r=0.01),box(0.05,0.075,0.02,x+0.095,0.735,0.09,'white',r=0.009)]
    mb+=[ball([0.017],x-0.03 if i>1 else x,0.61,0.075,'gold')]+([ball([0.017],x+0.03,0.61,0.075,'gold')] if i>1 else [])
for i,(a,b) in enumerate([('#ffe05c','hot'),('#62bdf0','white'),('#a67be0','hot'),('#f79a55','white')]):
    x=-0.74+i*0.3; mb+=[cyl(0.05,0.2,x,0.26,0.09,a,top=0.066),cyl(0.068,0.018,x,0.45,0.09,'white'),P('cap',[0.009,0.14],[x+0.02,0.42,0.09],b,e=[0,0,-12]),ball([0.017],x,0.17,0.075,'gold')]
mb+=[P('torus',[0.075,0.036],[0.66,0.83,0.09],'#e3ae6d'),P('torus',[0.075,0.034],[0.66,0.83,0.1],ROSE),*[ball([0.012],0.66+math.cos(a)*0.075,0.818+math.sin(a)*0.075,0.135,c) for a,c in((0,'white'),(1.2,'yellow'),(2.4,'sky'),(3.6,'white'),(4.8,'mint'))],
 flat('half',0.24,0.24,0.06,0.66,0.52,0.09,'#e8a552'),*[box(0.02,0.1,0.03,0.66+x,0.53,0.105,'#f7cf86',r=0.008,e=[0,0,-x*300]) for x in(-0.05,0,0.05)],
 box(0.2,0.05,0.05,0.66,0.2,0.09,ROSE,r=0.012),box(0.2,0.03,0.05,0.66,0.25,0.09,'white',r=0.01),box(0.2,0.05,0.05,0.66,0.28,0.09,ROSE,r=0.012),ball([0.028],0.66,0.33,0.09,'red'),
 box(0.012,0.8,0.01,0.46,0.16,0.075,'#8a7bb0',r=0.004),*[P('cap',[0.007,0.04],[x,1.0,0.075],'white',e=[0,0,a]) for x,a in((-0.9,30),(-0.86,-30))]]
add(prop(mb,(-1.0,1.72,B),**no))
add(use('star-garland',(-1.0,2.98,B+0.03),col=4,sc=1.05))
# pendants on a beam over the counter
add(prop([box(2.4,0.09,0.09,0,0,0,WDD,r=0.02),cyl(0.02,0.14,-1.0,0.05,0,'gold'),cyl(0.02,0.14,1.0,0.05,0,'gold')],(-3.2,3.32,-2.0),**no))
def pend(c,L): return [cyl(0.008,L,0,-L,0,'plum'),P('lathe',[24],[0,-L-0.24,0],c,pts=[[0.19,0],[0.185,0.03],[0.15,0.13],[0.08,0.2],[0.035,0.24],[0.0,0.25]]),P('torus',[0.187,0.01],[0,-L-0.235,0],'gold',e=[90,0,0]),cyl(0.175,0.012,0,-L-0.232,0,'warm',g='glow'),ball([0.06,0.045,0.06],0,-L-0.29,0,'warm',g='glow')]
for x,c,L in((-3.95,ROSE,0.32),(-2.4,TEAL,0.42)): add(prop(pend(c,L),(x,3.33,-2.0),**no))
# --- window with a cushioned bench
wx=1.3
win=[box(1.86,0.07,0.16,0,0,0.07,'white',r=0.02),box(1.7,1.0,0.02,0,0.06,0.02,'#ffe6b0',r=0.005,g='pane'),P('cyl',[0.85,0.02],[0,1.05,0.02],'#ffe6b0',e=[90,0,0],g='pane'),
 P('torus',[0.86,0.045,180],[0,1.06,0.04],'white'),box(0.08,1.04,0.07,0.86,0.03,0.04,'white',r=0.02,mir='x'),box(0.045,1.8,0.04,0,0.06,0.04,'white',r=0.012),box(1.7,0.045,0.04,0,1.04,0.04,'white',r=0.012),box(1.7,0.035,0.035,0,0.54,0.04,'white',r=0.01)]
add(prop(win,(wx,1.12,B),sc=0.52,**no))
add(prop([flat('half',2.05,2.0,0.05,0,2.23,0.09,ROSE,sc=[1,1,1])] and [P('lathe',[24],[0,0,0],'white',pts=[[0,0],[0.01,0.01]])],(wx,0.5,B),**no)) if False else None
bench=[box(0.68,0.36,0.5,0,0,0,'white',r=0.03),box(0.54,0.22,0.03,0,0.07,0.245,ROSE,r=0.012),ball([0.022],0,0.17,0.265,'gold'),box(0.68,0.12,0.52,0,0.35,0.0,TEAL,r=0.05),box(0.4,0.34,0.14,0.05,0.45,-0.17,'yellow',r=0.055,e=[-14,-8,0])]
add(prop(bench,(1.47,-3.2),block=[0.66,0.55]))
# neon cup over the window
add(prop([tube(0.02,[[-0.2,0.1,0.05],[-0.17,-0.1,0.05],[-0.08,-0.17,0.05],[0.08,-0.17,0.05],[0.17,-0.1,0.05],[0.2,0.1,0.05]],ROSE,g='glow'),tube(0.02,[[-0.23,0.1,0.05],[0.23,0.1,0.05]],ROSE,g='glow'),tube(0.017,[[0.19,0.06,0.05],[0.3,0.05,0.05],[0.28,-0.08,0.05],[0.16,-0.08,0.05]],ROSE,g='glow'),
 tube(0.016,[[0,0.17,0.05],[-0.09,0.26,0.05],[-0.06,0.33,0.05],[0,0.29,0.05],[0.06,0.33,0.05],[0.09,0.26,0.05]],'gold',closed=True,g='glow')],(wx,2.62,B),sc=1.0,**no))
# --- the stairs to the roof: an open arch, steps that climb and get smaller, evening sky and a string of bulbs at the top
sx=2.44; NS=9
st=[box(1.04,1.7,0.02,0,0,0.005,'#ffb58f',g='glow'),box(1.04,0.45,0.012,0,1.25,0.012,'#ff9fa8',g='glow'),P('cyl',[0.54,0.012],[0,1.7,0.014],'#b79be6',e=[90,0,0],g='glow')]
for i in range(NS):
    w=1.02-i*0.062; y=i*0.158*(1-i*0.022); z=0.36-i*0.034; h=0.158*(1-i*0.045)
    st+=[box(w,y+h,0.034,0,0,z,'#fff1de' if i%2 else '#ffe6cb',r=0.004),box(w+0.012,0.026,0.05,0,y+h-0.018,z+0.004,WD,r=0.008)]
for s_ in(-1,1): st+=[box(0.05,1.95,0.36,s_*0.505,0,0.18,'#ffd9c4',r=0.01),tube(0.018,[[s_*0.44,0.86,0.36],[s_*0.3,1.5,0.12],[s_*0.27,1.62,0.09]],'gold'),cyl(0.016,0.78,s_*0.44,0.1,0.36,'gold'),ball([0.035],s_*0.44,0.87,0.36,'gold')]
for i in range(6): a=-0.4+i*0.16; st+=[ball([0.026,0.032,0.026],a,1.92-0.5*(0.16-a*a)+0.06,0.1,'#fff0b8',g='glow')]
st+=[tube(0.006,[[-0.46,1.99,0.1],[-0.2,1.93,0.1],[0,1.91,0.1],[0.2,1.93,0.1],[0.46,1.99,0.1]],'plum'),flat('star',0.09,0.09,0.01,-0.22,1.76,0.03,'#fff6d8',g='glow'),flat('star',0.06,0.06,0.01,0.2,1.8,0.03,'#fff6d8',g='glow'),ball([0.07,0.07,0.01],0.05,1.62,0.03,'#fff0c0',g='glow')]
# the arch around it, and leaves over it
st+=[box(0.12,1.72,0.42,0.575,0,0.21,'white',r=0.02,mir='x'),P('torus',[0.575,0.062,180],[0,1.7,0.36],'white'),P('torus',[0.575,0.062,180],[0,1.7,0.2],'white'),P('torus',[0.575,0.062,180],[0,1.7,0.06],'white')]
for i in range(15):
    a=math.pi*(i+0.3)/15; r=0.62+0.05*(i%2); st+=[ball([0.1,0.075,0.07],math.cos(a)*r,1.72+math.sin(a)*r,0.4,['leaf','leafl','#58b98a'][i%3])]
for i in range(6): a=math.pi*(i+0.6)/6.3; st+=[ball([0.04,0.04,0.03],math.cos(a)*0.66,1.74+math.sin(a)*0.66,0.47,[ROSE,'white','yellow'][i%3])]
add(prop(st,(sx,0,B),**no)); add(prop([box(1.0,0.02,0.4,0,0,0,'plum',r=0.005)],(sx,-3.3),block=False,shadow=False))
# --- door
door=[box(1.04,2.12,0.05,0,0,0.02,TEALD,r=0.02),box(0.92,2.04,0.06,0,0,0.05,TEAL,r=0.03),P('box',[0.62,1.1,0.02],[0,0.78,0.082],'#ffe6b0',r=0.008,g='pane'),box(0.7,0.05,0.03,0,0.74,0.09,'white',r=0.01),box(0.7,0.05,0.03,0,1.86,0.09,'white',r=0.01),box(0.05,1.16,0.03,0.335,0.74,0.09,'white',r=0.01,mir='x'),box(0.62,0.4,0.03,0,0.2,0.08,'#46bcae',r=0.015),P('cap',[0.02,0.22],[0.4,0.9,0.12],'gold'),
 box(0.1,2.2,0.1,0.56,0,0.04,'white',r=0.02,mir='x'),box(1.26,0.12,0.12,0,2.14,0.05,'white',r=0.03),flat('heart',0.22,0.22,0.04,0,1.35,0.11,ROSE),P('dome',[0.05,0.06,0.05],[0.3,2.03,0.14],'gold')]
add(prop(door,(3.7,0,B),**no))
add(prop([box(1.1,0.025,0.62,0,0,0,WD,r=0.01),box(1.0,0.012,0.52,0,0.018,0,ROSE,r=0.005),flat('heart',0.26,0.26,0.014,0,0.034,0,'white',e=[-90,0,0])],(3.7,-2.95),block=False,shadow=False))
# --- tables for two
def table(c): return [cyl(0.22,0.035,0,0,0,'gold'),cyl(0.035,0.7,0,0.03,0,'gold'),cyl(0.43,0.05,0,0.71,0,'white',r=0.02),cyl(0.4,0.012,0,0.755,0,c)]
def chair(c): return [cyl(0.23,0.06,0,0.4,0,c,r=0.03),][:1]+[P('cyl',[0.02,0.4,0.016],[0.15,0,0.15],WD,mir='xz'),tube(0.02,[[-0.2,0.4,-0.1],[-0.22,0.7,-0.18],[-0.12,0.88,-0.21],[0.12,0.88,-0.21],[0.22,0.7,-0.18],[0.2,0.4,-0.1]],WD),box(0.26,0.26,0.03,0,0.52,-0.2,c,r=0.014,e=[-8,0,0])]
tables=[(3.15,0.05,'#ffd9e4'),(0.35,0.75,'#d5f2ec'),(2.35,2.15,'#fff1c9')]; cc=[ROSE,'yellow',TEAL]
seats=[]
for i,(x,z,c) in enumerate(tables):
    add(prop(table(c),(x,z),block=[0.8,0.8]))
    for s in(-1,1):
        add(prop(chair(cc[(i+(s>0))%3]),(x+s*0.72,z),ry=-90*s,block=[0.42,0.42])); seats.append((f't{i}{"a" if s<0 else "b"}',(x+s*0.68,0.46,z),-90*s))
add(use('tulips',(3.15,0.765,-0.12),col=2,sc=0.75)); add(use('candles',(0.35,0.765,0.6),col=0,sc=0.7)); add(prop([cyl(0.05,0.1,0,0,0,'white',top=0.06),ball([0.075],0,0.09,0,'#58b98a')],(2.35,0.765,1.98),**no))
add(use('sun-rug',(0.35,0.75),col=1,sc=0.98))
# --- sofa corner
add(prop([box(2.0,0.016,2.3,0,0,0,'cream',r=0.006),box(1.8,0.02,2.1,0,0,0,'#d64f80',r=0.006),box(1.5,0.023,1.8,0,0,0,'#ffb7cf',r=0.006),*[box(0.1,0.018,0.07,-0.9+i*0.2,0,1.16,'cream',r=0.005,mir='z') for i in range(10)]],(-2.95,0.35),**no))
add(use('curve-sofa',(-3.95,0.35),ry=90,col=3)); add(use('drum-table',(-2.75,0.35),col=0))
add(use('makeup-books',(-2.85,0.42,0.22),col=1)); add(use('arc-lamp',(-4.1,-0.98),ry=60,col=4))
add(prop([box(0.34,0.3,0.12,0,0,0,'yellow',r=0.055,e=[-12,0,0])],(-4.0,0.47,-0.22),ry=80,**no)); add(prop([box(0.32,0.28,0.12,0,0,0,TEAL,r=0.055,e=[-12,0,0])],(-4.0,0.47,0.95),ry=102,**no))
add(use('beanbag',(-2.35,2.8),ry=-25,col=4))
add(use('monstera',(-4.05,2.75),col=2))
add(use('scallop-rug',(-2.5,2.65),col=1,sc=0.75))
# bookshelf on the left wall
bs=[box(1.5,0.9,0.04,0,0,-0.15,ROSED,r=0.01),box(0.05,0.94,0.34,0.75,0,0,WD,r=0.015,mir='x'),box(0.04,0.9,0.32,0.18,0,0,WD,r=0.01),*[box(1.5,0.045,0.33,0,y,0,WD,r=0.012) for y in(0.05,0.49)],box(1.6,0.05,0.38,0,0.93,0,WD,r=0.018)]
import random; random.seed(4); pal=[ROSE,TEAL,'yellow','lilac','white','#e88a5e','sky','plum','mint']
for y,(a,b) in((0.095,(-0.71,0.0)),(0.535,(-0.5,0.15)),(0.535,(0.22,0.5))):
    x=a
    while x<b-0.05:
        w=random.choice([0.045,0.055,0.07]); h=random.uniform(0.24,0.34); bs.append(box(w,h,0.22,x+w/2,y,0.02,random.choice(pal),r=0.008)); x+=w+0.006
bs+=[box(0.26,0.05,0.2,0.46,0.095,0.03,'yellow',r=0.012),box(0.24,0.045,0.18,0.47,0.147,0.03,ROSE,r=0.012),box(0.25,0.05,0.19,0.45,0.194,0.03,TEAL,r=0.012),cyl(0.05,0.08,0.45,0.245,0.03,'white',top=0.065),ball([0.08,0.07,0.08],0.45,0.31,0.03,'leaf'),
 cyl(0.075,0.1,-0.61,0.535,0.02,TEAL,top=0.06),flat('heart',0.17,0.17,0.07,-0.61,0.72,0.02,'hot'),cyl(0.07,0.12,0.61,0.535,0.02,ROSE,top=0.08),ball([0.09,0.08,0.09],0.61,0.63,0.02,'leaf')]
add(prop(bs,(-3.55,1.5),block=[1.6,0.4]))
RAD=(-3.0,0.98,1.5)
add(prop([box(0.42,0.26,0.2,0,0,0,'yellow',r=0.05),box(0.34,0.17,0.02,-0.0,0.045,0.095,'cream',r=0.01),cyl(0.06,0.02,-0.08,0.115,0.1,'plum',e=[90,0,0]),*[box(0.1,0.014,0.01,0.09,0.08+i*0.035,0.107,'plum',r=0.004) for i in range(3)],P('cap',[0.008,0.3],[0.16,0.2,-0.05],'gold',e=[0,0,-28]),ball([0.02],0.09,0.185,0.1,ROSE)],RAD,id='radio',**no))
add(use('tulips',(-4.1,0.98,1.5),col=5)); add(use('rattan-lamp',(-3.62,0.98,1.48),col=4,sc=0.8))
# --- art wall (right)
def frame(w,h,c,inner): return [box(w,h,0.04,0,0,0.02,c,r=0.012),box(w-0.09,h-0.09,0.015,0,0.045,0.042,'cream',r=0.004)]+inner
def art(z,y,p,sc=1): add(prop(p,(W/2,y,z),ry=-90,sc=sc,**no))
art(1.0,1.45,frame(0.78,0.98,WD,[flat('half',0.5,0.5,0.02,0,0.36,0.055,'#ff9d4d'),box(0.6,0.12,0.02,0,0.24,0.05,TEAL,r=0.006),box(0.6,0.1,0.02,0,0.13,0.05,'sky',r=0.006),flat('leaf',0.12,0.4,0.02,0.22,0.4,0.062,'leafd',e=[0,0,-14])]))
art(0.12,1.75,frame(0.62,0.62,'white',[flat('heart',0.36,0.36,0.03,0,0.3,0.055,'hot')]))
art(0.12,1.28,frame(0.62,0.4,'gold',[flat('cloud',0.26,0.2,0.02,-0.1,0.19,0.055,'sky'),flat('star',0.12,0.12,0.02,0.16,0.22,0.055,'gold')]))
art(1.86,1.28,frame(0.6,0.76,TEAL,[cyl(0.1,0.16,0,0.22,0.055,ROSE,top=0.13),flat('flower',0.2,0.2,0.02,-0.07,0.52,0.06,'yellow'),flat('flower',0.17,0.17,0.02,0.11,0.46,0.06,'lilac'),box(0.016,0.12,0.02,-0.04,0.37,0.055,'leafd',r=0.004)]))
art(1.86,2.14,frame(0.54,0.44,ROSE,[flat('moon',0.22,0.22,0.03,-0.04,0.22,0.055,'gold'),flat('star',0.09,0.09,0.02,0.13,0.29,0.055,'gold')]))
art(1.0,2.52,frame(0.5,0.38,'plum',[flat('bow',0.3,0.24,0.03,0,0.19,0.055,ROSE)]))
art(-0.68,1.4,frame(0.64,0.82,'white',[ball([0.2,0.13,0.02],0,0.26,0.045,'#cf9767'),ball([0.13,0.08,0.012],0,0.31,0.062,'cream'),P('torus',[0.05,0.018],[0.22,0.4,0.055],'#cf9767'),tube(0.012,[[-0.05,0.55,0.055],[-0.09,0.6,0.055],[-0.03,0.66,0.055],[-0.06,0.71,0.055]],ROSE),tube(0.012,[[0.06,0.55,0.055],[0.02,0.6,0.055],[0.08,0.66,0.055],[0.05,0.71,0.055]],ROSE)]))
add(use('neon-heart',(W/2-0.02,2.65,-0.35),ry=-90,col=0,sc=0.9))
# plants, sign, bunting
add(use('monstera',(4.1,-1.5),ry=-40,col=0)); add(use('pampas',(4.12,3.05),col=0)); add(use('cactus',(4.22,0.0,-1.95),sc=0.01)) if False else None
add(prop([box(0.5,0.78,0.03,0,0.02,0.12,WD,r=0.015,e=[-12,0,0]),box(0.42,0.62,0.02,0,0.1,0.138,'#3f3357',r=0.008,e=[-12,0,0]),box(0.5,0.78,0.03,0,0.02,-0.12,WD,r=0.015,e=[12,0,0]),cyl(0.07,0.12,0,0.3,0.15,'white',top=0.085,e=[-12,0,0]),flat('heart',0.14,0.14,0.02,0,0.55,0.12,'hot',e=[-12,0,0])],(1.55,-1.05),ry=-14,block=[0.5,0.35]))
add(use('gumball',(4.15,1.15+0.0),ry=-90,col=0)) if False else None
add(use('sun-mirror',(-W/2+0.02,2.15,0.35),ry=90,col=1,sc=0.9)); add(use('lips-poster',(-W/2+0.02,2.15,-0.75),ry=90,col=1,sc=0.9)) if False else None; art2=frame(0.6,0.6,ROSE,[flat('flower',0.34,0.34,0.03,0,0.3,0.055,'yellow'),cyl(0.05,0.03,0,0.285,0.05,'hot',e=[90,0,0])]); add(prop(art2,(-W/2,1.85,-0.72),ry=90,**no)); add(prop(frame(0.7,0.7,'gold',[flat('heart',0.4,0.38,0.03,0,0.35,0.055,'hot')]),(-W/2,1.8,1.45),ry=90,**no))
for z,x in((0.35,None),):pass
add(use('pampas',(-4.15,3.35-0.0),col=1)) if False else None
seats+=[('sofa1',(-3.85,0.46,-0.03),90),('sofa2',(-3.85,0.46,0.73),90),('bean',(-2.44,0.47,3.0),-25),('win2',(1.47,0.47,-3.08),0)]
taps=[{'id':'out','label':'Go outside','icon':'street','at':[3.7,0,B],'box':[1.1,2.1,0.3],'act':'go:street.cafe'},
 {'id':'up','label':'Go upstairs','icon':'s-stairs','at':[2.44,0,B],'box':[1.04,2.15,0.5],'stand':[2.44,-2.72],'act':'go:cafeup'},
 {'id':'order','label':'Order','icon':'cafemenu','at':[0.42,0.95,-2.3],'box':[0.5,0.55,0.8],'stand':[1.12,-2.2],'face':-90,'act':'order'},
 {'id':'shift','label':'Help out','icon':'apron','at':[-1.25,0.9,-3.28],'box':[0.95,0.75,0.4],'stand':[-0.2,-2.5],'face':60,'act':'shift'},
 {'id':'case','label':'Pastry case','at':[-3.2,0.9,-1.86],'box':[1.75,0.7,0.6],'stand':[-3.2,-1.2],'act':'peek'},
 {'id':'menu','label':'Menu','at':[-1.0,1.7,B],'box':[2.1,1.15,0.15],'stand':[1.12,-2.2],'face':-90,'act':'order'},
 {'id':'bell','label':'Bell','at':[0.55,0.93,-1.7],'box':[0.24,0.18,0.2],'stand':[1.1,-1.75],'face':-90,'act':'bell'},
 {'id':'books','label':'Bookshelf','at':[-3.7,0,1.5],'box':[1.1,0.9,0.4],'stand':[-3.3,1.97],'face':-160,'act':'books'},
 {'id':'music','label':'Radio','at':[-3.0,0.95,1.5],'box':[0.45,0.4,0.3],'stand':[-3.0,1.95],'face':180,'act':'radio'}]
icons={'t1b':1,'sofa2':1,'win2':1}
for id,p,ry in seats:
    a=math.radians(ry); f=0.62; st=[round(p[0]+math.sin(a)*0.1,2),round(p[2]+math.cos(a)*0.1,2)]
    if id[0]=='t': st=[round(p[0],2),round(p[2]+0.5,2)]
    elif id.startswith('sofa'): st=[-3.3,p[2]]
    elif id=='bean': st=[-1.75,2.9]
    else: st=[p[0],-2.6]
    t={'id':id,'label':'Sit down','at':[p[0],0,p[2]],'box':[0.6,0.9,0.6],'stand':st,'act':'sit','seat':{'p':[round(v,3) for v in p],'ry':ry}}
    if id in icons: t['icon']='seat'
    taps.append(t)
place={'id':'cafe','name':'Coffee shop','icon':'coffee','kind':'room','area':[-4.4,-3.4,4.4,3.4],
 'room':{'w':W,'d':D,'h':H,'wall':CR,'wall2':'#ffeacb','wallPat':'stripe','floor':'#e0ac78','floor2':'#c98d5c','floorPat':'planks'},
 'view':{'wide':3.7},'arrive':{'start':{'at':[3.7,-2.75]},'cafeup':{'at':[2.44,-2.68]}},'props':props,'taps':taps,
 'lamps':[{'at':[-3.4,2.3,-1.4],'col':'#ffd9a0','r':3.4,'always':True},{'at':[0.2,2.5,-1.8],'col':'#ffd9a0','r':3.2,'always':True},{'at':[-3.5,1.6,1.0],'col':'#ffcf96','r':3.2},{'at':[0.4,1.3,0.9],'col':'#ffd29a','r':2.4},{'at':[3.9,2.4,-0.2],'col':'#ff8fb8','r':3},{'at':[2.8,2.2,2.0],'col':'#ffd9a0','r':3.2}]}
place['props']=[p for p in props if p]
dump(place,os.path.join(os.path.dirname(__file__), '../src/data/places/cafe.json'))
