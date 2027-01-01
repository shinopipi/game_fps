# Extra surfaces: ha10 smooth paint, ha11 woven cloth, ha12 roof tiles, plus clean ceiling tiles and stucco for the maps. arg: folder of scans
from mkphoto import *
from mkphoto2 import put
def nrm(h,k): gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k; n=np.dstack([-gx,-gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return n*.5+.5
def mk(c,h,g,k): m=object.__new__(M); m.c=np.clip(c,0,1); m.n=nrm(h,k); m.g=np.clip(g,0,1); return m
f1,f2,f3=fbm(1.5,901),fbm(1.1,902,lo=4),fbm(.6,903,lo=40)
sc=st(.72,.95,fbm(1.0,904,sx=.35,sy=6,lo=6))*st(.4,.7,f1)            # fine scuffs
save(10,mk(np.dstack([.90-.05*f1-.05*f2-.10*sc]*3)*np.array([1,.995,.98]),f3*.6+f2*2,.72-.25*f2-.35*sc,.5))
T=8; u=(x%T)/T; v=(y%T)/T; over=((x//T+y//T)%2)>0; w=np.where(over,np.sin(u*np.pi),np.sin(v*np.pi)); save(11,mk(np.dstack([(.55+.32*w)*(.86+.28*f2)*(.93+.14*f3)]*3),w*1.6,.12+.05*w,.35))
R=128; row=y//R; xx=(x+(row%2)*64)%S; a=(xx%R)/R; b=(y%R)/R; rr=np.random.default_rng(7).random((8,8))[row%8,xx//R]; h=np.sqrt(np.clip(1-(a*2-1)**2*.8,0,1))*.8+b*.9; e=1-st(.0,.10,b); g=1-st(0,.05,np.minimum(a,1-a))
save(12,mk(np.dstack([(.72+.20*rr-.18*f1)*(1-.62*e)*(1-.5*g)*(.9+.2*f3)]*3),h*9+f3*2,.25+.1*f2,.5))
T=256; tx,ty=x%T,y%T; d=np.minimum(np.minimum(tx,T-1-tx),np.minimum(ty,T-1-ty)); gr=1-st(5,8,d); rr=np.random.default_rng(5).random((4,4))[y//T,x//T]; por=st(.70,.80,fbm(.35,911,lo=50))*(1-gr)
m=mk(np.dstack([(.80+.05*rr-.06*f1)*(1-.45*por)*(1-gr*.06)*(1-.45*(1-st(0,3,np.abs(d-8))))]*3)*np.array([1,.99,.955]),-por*3+gr*3,.12+gr*.4,.5); put('ceil',m)
p=fbm(.75,921,lo=18); q=st(.45,.75,p); m=mk(np.dstack([.83-.10*(1-q)-.06*f1]*3)*np.array([1,.985,.95]),q*5+f3*1.5,.10+.05*f2,.5); up=(S-1-y)/S*3.4; m.c=dirt(m.c,(1-st(0,.45,up+.3*(fbm(1.1,922)-.5)))*.38,(.25,.22,.18)) ; put('stucco',m)
