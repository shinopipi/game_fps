# Builds the large surfaces tex/h{a,n}*.jpg from Poly Haven photo scans (CC0). arg: folder with <asset>_{diff,nor_gl,rough}.jpg
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
D=sys.argv[1]; S=1024; OUT='../tex/'; y,x=np.mgrid[0:S,0:S]
def st(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
def fbm(beta,seed,sx=1,sy=1,lo=1):
    r=np.random.default_rng(seed); f=np.fft.fft2(r.standard_normal((S,S))); k=np.hypot(np.fft.fftfreq(S)[:,None]*S*sy,np.fft.fftfreq(S)[None]*S*sx); f=f*(k>=lo); k[0,0]=1; v=np.fft.ifft2(f/np.maximum(k,.5)**beta).real; v-=v.min(); return v/v.max()
class M:
    def __init__(s,a,roll=(0,0),flip=False):
        g=lambda m,c:np.asarray(Image.open(f'{D}/{a}_{m}.jpg').convert(c).resize((S,S),Image.LANCZOS)).astype(float)/255
        s.c=g('diff','RGB'); s.n=g('nor_gl','RGB'); s.n[...,1]=1-s.n[...,1]; s.g=1-g('rough','L')
        if flip: s.c=s.c[:,::-1];s.n=s.n[:,::-1].copy();s.n[...,0]=1-s.n[...,0];s.g=s.g[:,::-1]
        s.c,s.n,s.g=[np.roll(v,roll,(0,1)) for v in(s.c,s.n,s.g)]
def lum(c): return (c@np.array([.3,.59,.11]))[...,None]
def tint(c,to,keep=.25,gain=1.): l=lum(c); return np.clip((l/l.mean())*np.array(to)*gain*(1-keep)+c*keep,0,1)
def mixm(a,b,t): o=object.__new__(M); T=t[...,None]; o.c=a.c*(1-T)+b.c*T; o.n=a.n*(1-T)+b.n*T; o.g=a.g*(1-t)+b.g*t; return o
def save(i,m,c=None,g=None,ns=1.):
    c=m.c if c is None else c; g=m.g if g is None else g; n=(m.n[...,:2]-.5)*ns+.5
    Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).save(f'{OUT}ha{i}.jpg',quality=87,optimize=True); Image.fromarray((np.clip(np.dstack([n,g]),0,1)*255).astype('uint8')).save(f'{OUT}hn{i}.jpg',quality=82,subsampling=0,optimize=True)
dirt=lambda c,t,col=(.16,.13,.10):c*(1-t[...,None])+np.array(col)*t[...,None]
def wall(seed,roll,flip):
    up=(S-1-y)/S*3.4; wp=M('white_rough_plaster',roll,flip); cw=M('concrete_wall_003',(roll[1],roll[0]),not flip); pp=M('peeling_painted_wall',roll,flip); pl=M('plastered_wall_04',roll)
    base=mixm(pl,wp,st(.50,.66,fbm(1.7,seed,lo=2))); base=mixm(base,cw,st(.60,.72,fbm(1.6,seed+1,lo=2))*.8); base.c=tint(base.c,(.60,.585,.50),.35)
    da=mixm(pp,wp,st(.735,.765,fbm(1.6,seed+2,lo=3))); da.c=np.where((st(.735,.765,fbm(1.6,seed+2,lo=3))>.5)[...,None],tint(da.c,(.50,.49,.43),.5),tint(da.c,(.205,.315,.275),.12)); da.g=da.g+.12
    e=(fbm(1.2,seed+3)-.5)*.02; m=mixm(base,da,st(.004,-.004,up-1.25+e)); ln=st(.022,.014,np.abs(up-1.262)); m.c=m.c*(1-ln[...,None]*.75)
    c=m.c*(.90+.2*fbm(1.3,seed+4)[...,None]); dr=fbm(1.4,seed+5,sx=.5,sy=9); c=dirt(c,st(.52,.85,dr)*.5*st(.2,3.3,up),(.20,.16,.10)); c=dirt(c,(1-st(0,.45,up+.3*(fbm(1.1,seed+6)-.5)))*.75,(.09,.08,.07)); c=dirt(c,st(2.95,3.4,up)*.45,(.20,.16,.11)); return m,c
if __name__=='__main__':
    fl=M('floor_tiles_06'); save(0,fl,dirt(fl.c*np.array([.98,1.0,.96]),st(.5,.85,fbm(1.6,3,lo=2))*.35),np.clip(fl.g*1.15+.12,0,1),1.2)
    for i,(sd,ro,fp) in {1:(11,(0,0),False),6:(51,(310,520),True)}.items(): m,c=wall(sd,ro,fp); save(i,m,c,None,1.25)
    # ceiling: lay-in panels cut from real plaster
    T=512; tx,ty=x%T,y%T; e=np.minimum(np.minimum(tx,T-1-tx),np.minimum(ty,T-1-ty)); gr=1-st(6,9,e); p=M('plastered_wall_04',(100,200)); d=M('dirty_concrete',(40,90)); m=mixm(p,d,.35*np.ones((S,S))); c=tint(m.c,(.56,.55,.50),.25); h=nd.gaussian_filter(np.random.default_rng(4).random((S,S)),1.4,mode='wrap'); h=(h-h.min())/(h.max()-h.min()); c=c*(1-.45*st(.36,.28,h)[...,None]); w=fbm(1.9,71,lo=2); c=dirt(c,st(.58,.86,w)*.38,(.27,.20,.12)); c=dirt(c,st(.02,0,np.abs(w-.70))*.35,(.20,.13,.06)); c=c*(1-gr[...,None])+np.array([.42,.42,.41])*gr[...,None]; c=dirt(c,st(14,9,e)*(1-gr)*.7,(.10,.09,.08)); save(2,m,c,m.g*.5+gr*.3,.8)
    m=M('dirty_concrete'); save(4,m,m.c*.92,m.g,1.2); m=M('garage_floor'); save(7,m,tint(m.c,(.33,.325,.31),.25),m.g+.08,1.3); m=M('old_planks_02'); save(8,m,np.clip(m.c*1.55,0,1),m.g,1.3); m=M('green_metal_rust'); save(9,m,tint(m.c,(.66,.66,.64),.10),m.g,1.1)
