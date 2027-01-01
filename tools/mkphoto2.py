# Extra surfaces for the other maps: tex/p{a,n}_<name>.jpg, from Poly Haven scans (CC0). arg: folder of scans
import sys, numpy as np
from mkphoto import *
def put(name,m,c=None,g=None,ns=1.):
    c=m.c if c is None else c; g=m.g if g is None else g; n=(m.n[...,:2]-.5)*ns+.5; im=Image.fromarray((np.clip(c,0,1)*255).astype('uint8')); im.save(f'{OUT}pa_{name}.jpg',quality=85,optimize=True); Image.fromarray((np.clip(np.dstack([n,g]),0,1)*255).astype('uint8')).save(f'{OUT}pn_{name}.jpg',quality=78,subsampling=0)
up=(S-1-y)/S*3.4
def grime(c,sd,base=.5,lo=.35,run=.05): c=c*(.92+.16*fbm(1.4,sd)[...,None]); c=dirt(c,(1-st(0,lo,up+.25*(fbm(1.1,sd+1)-.5)))*base,(.14,.12,.10)); return dirt(c,st(.60,.9,fbm(1.4,sd+2,sx=.5,sy=9))*run,(.22,.19,.14))
def tiles(n,w,c0,sd,stag=0,gl=.8,base='painted_plaster_wall'):
    m=M(base); ty_=S//n; tx_=S//w; r=y//ty_; xx=(x+(r%2)*stag*tx_//2)%S; tx,ty=xx%tx_,y%ty_; e=np.minimum(np.minimum(tx,tx_-1-tx),np.minimum(ty,ty_-1-ty)); rr=np.random.default_rng(sd).random((n,w))[r,xx//tx_]; g=1-st(1.5,4,e); c=tint(m.c,c0,.05)*(.90+.14*rr)[...,None]; c=c*(1-g[...,None]*.55); h=st(0,6,e)*2.; gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0); m.n=m.n.copy(); m.n[...,0]=.5+(m.n[...,0]-.5)*.3-gx*.3; m.n[...,1]=.5+(m.n[...,1]-.5)*.3-gy*.3; m.g=np.clip(gl-g*.6-.15*fbm(1.3,sd+1),0,1); return m,c
if __name__=='__main__':
    m=M('concrete_floor_worn_001'); put('conc',m,tint(m.c,(.50,.49,.47),.1)*(.85+.3*fbm(1.5,5)[...,None]),m.g+.12,1.2)
    m=M('granite_tile_03'); put('granite',m,np.clip(tint(m.c,(.56,.54,.50),.2),0,1),m.g+.22,1.)
    m=M('laminate_floor_02'); put('wood',m,m.c*.95,m.g,1.); m=M('clay_floor_001'); put('sand',m,tint(m.c,(.66,.54,.38),.3),m.g,1.3); put('mud',m,dirt(tint(m.c,(.40,.32,.23),.3),st(.5,.8,fbm(1.6,9))*.5),m.g+.1*fbm(1.6,9),1.3)
    m,c=tiles(8,8,(.74,.74,.71),3); put('tile',m,dirt(c,st(.5,.85,fbm(1.6,31,lo=2))*.3)); m,c=tiles(32,16,(.78,.78,.73),7,1,.9); put('subway',m,grime(c,41,.45))
    m=M('white_plaster_02'); f=fbm(.25,77,lo=60); m.n=(m.n-.5)*.5+.5; k=f-np.roll(f,1,1); m.n[...,0]+=k*1.2; put('carpet',m,np.array([.235,.255,.285])*(.72+.56*f)[...,None]*(.9+.2*fbm(1.3,8)[...,None]),m.g*0+.05)
    m=M('painted_plaster_wall'); put('white',m,grime(tint(m.c,(.72,.71,.66),.2),11,.35,.25),m.g,1.4); put('school',mixm(m,m,0*up),grime(np.where((up<1.1)[...,None],tint(m.c,(.42,.50,.44),.1),tint(m.c,(.74,.71,.60),.2)),15,.4),m.g+.2*(up<1.1),1.3)
    m=M('clay_plaster'); put('adobe',m,grime(tint(m.c,(.62,.50,.36),.35),21,.3),m.g,1.3); m=M('wall_bricks_plaster'); put('brick',m,grime(m.c*1.1,23,.4),m.g,1.2); m=M('concrete_wall_008'); put('cwall',m,grime(tint(m.c,(.50,.49,.46),.25),25,.5),m.g,1.3)
    m=M('factory_wall'); put('corr',m,grime(tint(m.c,(.52,.55,.56),.08),27,.5),m.g,1.); m=M('container_side'); put('cont',m,tint(m.c,(.66,.66,.66),.0),m.g,1.); m=M('floor_tiles_02'); put('pave',m,tint(m.c,(.52,.50,.46),.4),m.g,1.2)
