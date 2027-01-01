# Procedural hospital / zombie textures: writes tex/a13..a18.jpg (albedo) and n13..n18.jpg (normal xy + gloss)
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
S=512; rng=np.random.default_rng(5); OUT='../tex/'
def fbm(beta,seed=None,sx=1,sy=1):
    r=np.random.default_rng(seed); f=np.fft.fft2(r.standard_normal((S,S)))
    k=np.hypot(np.fft.fftfreq(S)[:,None]*S*sy,np.fft.fftfreq(S)[None]*S*sx); k[0,0]=1
    v=np.fft.ifft2(f/k**beta).real; v-=v.min(); return v/v.max()
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,t): return a*(1-t[...,None])+np.asarray(b)*t[...,None]
def save(i,rgb,h,gloss,k):
    Image.fromarray((np.clip(rgb,0,1)*255).astype('uint8')).save(f'{OUT}a{i}.jpg',quality=86)
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k
    l=np.sqrt(gx*gx+gy*gy+1); n=np.stack([-gx/l*.5+.5, gy/l*.5+.5, np.clip(gloss,0,1)],-1)
    Image.fromarray((n*255).astype('uint8')).save(f'{OUT}n{i}.jpg',quality=86)
y,x=np.mgrid[0:S,0:S]; col=lambda *c: np.ones((S,S,3))*np.array(c)
# 13 checker floor tiles (4x4)
T=128; tx,ty=x%T,y%T; e=np.minimum(np.minimum(tx,T-1-tx),np.minimum(ty,T-1-ty)); gr=1-st(1.5,3.5,e)
ck=((x//T+y//T)%2).astype(float); idr=rng.random((4,4))[y//T,x//T]
d=fbm(1.6,1); d2=fbm(1.1,2); crack=st(.012,.0,np.abs(fbm(1.7,3)-.5))*(idr>.62)
c=mix(col(.66,.68,.64),(.30,.37,.35),ck)*(.86+.2*idr)[...,None]
c=mix(c,(.20,.17,.13),st(.48,.8,d)*.75); c=mix(c,(.10,.09,.08),gr*.85); c=mix(c,(.08,.07,.06),crack*.8)
save(13,c*(.9+.2*d2)[...,None],st(0,5,e)*.8+d2*.25-crack*.5,.85-st(.4,.8,d)*.6-gr*.5,2.2)
# 14 plaster wall: 512px = 3.4 m high, painted green dado in the lower 1.25 m (image bottom = floor)
up=(S-1-y)/S*3.4; d=fbm(1.9,7); g=fbm(1.0,8); dr=fbm(1.5,9,sx=7,sy=.6)
paint=mix(col(.72,.71,.62),(.27,.40,.36),(up<1.25).astype(float)); paint=mix(paint,(.12,.16,.15),((up>1.25)&(up<1.30)).astype(float))
peel=st(.60,.63,d*.75+g*.25); edge=st(.57,.60,d*.75+g*.25)-peel
c=mix(paint,(.47,.44,.39),peel); c=mix(c,(.86,.85,.78),edge*.35)
c=mix(c,(.25,.20,.13),st(.5,.85,dr)*.55*st(.2,3.2,up)); c=mix(c,(.10,.09,.07),(1-st(0,.35,up+.25*(g-.5)))*.8)
c*=(.88+.2*g)[...,None]; save(14,c,-peel*.6+g*.25+(up<1.3)*.15,.45-peel*.35,2.4)
# 15 ceiling panels (2x2)
T=256; tx,ty=x%T,y%T; e=np.minimum(np.minimum(tx,T-1-tx),np.minimum(ty,T-1-ty)); gr=1-st(3,6,e); h=nd.gaussian_filter(rng.random((S,S)),1.1,mode='wrap'); h=(h-h.min())/(h.max()-h.min()); pits=st(.36,.28,h)
d=fbm(2.0,12); c=mix(col(.62,.61,.56),(.30,.22,.12),st(.52,.8,d)*.8); c=mix(c,(.25,.25,.24),pits*.5); c=mix(c,(.34,.35,.35),gr)
save(15,c,-pits*.5+gr*.6,.1*np.ones((S,S)),1.6)
# 16 dead grass / mud
d=fbm(1.5,15); g=fbm(.55,16); bl=fbm(.7,17,sx=.5,sy=2.4)
c=mix(col(.25,.20,.14),(.30,.32,.16),st(.42,.6,d)); c=mix(c,(.42,.38,.22),st(.55,.75,bl)*st(.4,.6,d)*.7); c*=(.55+.9*g)[...,None]
save(16,c,g*1.1+d,.25*np.ones((S,S)),2.0)
# 17 dead skin: pale base, used as a multiplier (vertex colour carries hue)
d=fbm(1.6,21); g=fbm(.9,22); v=np.abs(fbm(1.55,23)-.5); vein=st(.016,.0,v); v2=st(.010,0,np.abs(fbm(1.4,24)-.52)); sore=st(.68,.76,fbm(1.35,25))
c=mix(col(.84,.82,.77),(.60,.56,.52),st(.4,.75,d)); c=mix(c,(.42,.40,.50),np.maximum(vein,v2)*.5); c=mix(c,(.42,.10,.07),sore*.9); c*=(.82+.3*g)[...,None]
save(17,c,g*.5+d*.5+vein*.35-sore*.6,.45+sore*.5-g*.2,2.6)
# 18 torn, bloody cloth (multiplier)
wv=(np.sin(x*np.pi/2)*np.sin(y*np.pi/2)+1)/2; fold=fbm(1.7,31,sx=1.8,sy=.6); d=fbm(1.6,32); b=st(.58,.70,fbm(1.6,33))
c=mix(col(.88,.87,.84),(.45,.40,.33),st(.4,.8,d)*.8)*(.8+.2*wv)[...,None]*(.72+.5*fold)[...,None]; c=mix(c,(.25,.03,.02),b*.9)
save(18,c,fold*2.6+wv*.16,.12+b*.5,2.4)
im=Image.new('RGB',(6*256,512))
for i in range(6):
    im.paste(Image.open(f'{OUT}a{13+i}.jpg').resize((256,256)),(i*256,0)); im.paste(Image.open(f'{OUT}n{13+i}.jpg').resize((256,256)),(i*256,256))
im.save('/home/claude/work/newtex.png')
