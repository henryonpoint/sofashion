import json,math
def r3(v): return [round(x,4) for x in v]
def P(s,d,p=None,c='white',**k):
    o={'s':s,'d':r3(d)}
    if p is not None: o['p']=r3(p)
    o['c']=c; o.update(k); return o
def box(w,h,d,x,y,z,c,r=None,**k):
    if r is not None: k['r']=r
    return P('box',[w,h,d],[x,y,z],c,**k)
def cyl(R,h,x,y,z,c,top=None,**k): return P("cyl",[R,h]+([top] if top else []),[x,y,z],c,**k)
def ball(d,x,y,z,c,**k): return P('ball',d if isinstance(d,list) else [d],[x,y,z],c,**k)
def flat(shape,w,h,d,x,y,z,c,**k): return P('flat',[w,h,d],[x,y,z],c,shape=shape,**k)
def tube(r,pts,c,closed=False,**k): return P('tube',[r]+([1] if closed else []),None,c,pts=[r3(q) for q in pts],**k)
def prop(parts,at=(0,0),**k):
    for q in parts:
        if q['s']=='box' and 0.02<q.get('r',0.04)<=0.04: q['r']=0.02
    o={'parts':parts,'at':r3(at)}; o.update(k); return o
def use(id,at,**k): o={'use':id,'at':r3(at)}; o.update(k); return o
def slim(q):
    # the same small round thing with fewer corners; nobody can see the difference from the camera
    s=q['s']; d=q['d']; y=(q.get('p') or [0,0,0]); keep={k:v for k,v in q.items() if k not in('s','d','p','pts','r')}
    def L(seg,pts,mid): return {'s':'lathe','d':[seg],'p':r3([y[0],y[1]+mid,y[2]]),**keep,'pts':[r3(t) for t in pts]}
    if s=='cyl' and 'sc' not in q:
        a,h=d[0],d[1]; t=d[2] if len(d)>2 else a; m=h/2; b=min(q.get('r',0.02),a*0.5,t*0.5,h/3); R=max(a,t)
        if R<0.026: return L(6,[[0.0002,-m],[a,-m],[t,m],[0.0002,m]],m)
        c=b*0.3; return L(24 if R>0.4 else 18 if R>0.12 else 10,[[0.0002,-m],[a-c,-m],[a,-m+c],[t,m-b],[t-b*0.35,m-b*0.35],[t-b,m],[0.0002,m]] if R>0.06 else [[0.0002,-m],[a,-m],[t,m-b*0.6],[t-b*0.6,m],[0.0002,m]],m)
    if s=='ball' and 'sc' not in q:
        a=d[0]; b=d[1] if len(d)>1 else a; c=d[2] if len(d)>2 else a; R=max(a,b,c)
        n,k=(8,5) if R<0.05 else (10,7) if R<=0.13 else (18,11); o=L(n,[[max(0.0002,a*math.sin(math.pi*i/k)),-b*math.cos(math.pi*i/k)] for i in range(k+1)],b)
        if abs(c-a)>1e-6: o['sc']=[1,1,round(c/a,4)]
        return o
    if s=='dome' and 'sc' not in q and len(d)<4:
        a=d[0]; b=d[1] if len(d)>1 else a; c=d[2] if len(d)>2 else a; o=L(16 if a>0.12 else 12,[[max(0.0002,a*math.cos(math.pi/2*i/6)),b*math.sin(math.pi/2*i/6)] for i in range(7)],0)
        if abs(c-a)>1e-6: o['sc']=[1,1,round(c/a,4)]
        return o
    if s=='cap' and 'sc' not in q:
        a,h=d; m=h/2; big=a>0.04; k=3 if big else 2; A=[[a*math.sin(math.pi/2*i/k),-m+a-a*math.cos(math.pi/2*i/k)] for i in range(k+1)]; A[0][0]=0.0002
        return L(10 if big else 6 if a<0.012 else 7,A+[[r,-v] for r,v in reversed(A)],m)
    if s=='torus' and q.get('e')==[90,0,0] and len(d)==2:
        a,b=d; k=6 if b>0.02 else 5; keep.pop('e'); return L(28 if a>0.3 else 18,[[a-b*math.cos(2*math.pi*i/k),-b*math.sin(2*math.pi*i/k)] for i in range(k+1)][::-1],0)
    return q
def dump(place,path):
    for q in place['props']:
        if 'parts' in q: q['parts']=[slim(z) for z in q['parts']]
    s='{\n'
    for i,(k,v) in enumerate(place.items()):
        if k in('props','taps','lamps'): s+=f' "{k}": [\n'+',\n'.join('  '+json.dumps(x,separators=(',',':')) for x in v)+'\n ]'
        else: s+=f' "{k}": {json.dumps(v)}'
        s+=',\n' if i<len(place)-1 else '\n'
    open(path,'w').write(s+'}\n')
