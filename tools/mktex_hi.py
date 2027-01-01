# 1024px versions of the large hospital surfaces: tex/h{a,n}0..4.jpg  (floor, wall, ceiling, ground, concrete)
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S=1024; OUT='../tex/'; y,x=np.mgrid[0:S,0:S]; rng=np.random.default_rng(5)
def fbm(beta,seed,sx=1,sy=1,lo=1):
    r=np.random.default_rng(seed); f=np.fft.fft2(r.standard_normal((S,S))); k=np.hypot(np.fft.fftfreq(S)[:,None]*S*sy,np.fft.fftfreq(S)[None]*S*sx); f=f*(k>=lo); k[0,0]=1
    v=np.fft.ifft2(f/np.maximum(k,.5)**beta).real; v-=v.min(); return v/v.max()
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,t): return a*(1-t[...,None])+np.asarray(b)*t[...,None]
col=lambda *c: np.ones((S,S,3))*np.array(c)
def save(i,rgb,h,gloss,k):   # h in texels of height
    Image.fromarray((np.clip(rgb,0,1)*255).astype('uint8')).save(f'{OUT}ha{i}.jpg',quality=86); gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k; l=np.sqrt(gx*gx+gy*gy+1)
    Image.fromarray((np.stack([-gx/l*.5+.5,gy/l*.5+.5,np.clip(gloss,0,1)],-1)*255).astype('uint8')).save(f'{OUT}hn{i}.jpg',quality=88,subsampling=0)
# floor: 8x8 checker tiles, chipped corners, hairline cracks, scuffs, wax worn away
T=128; tx,ty=x%T,y%T; w1=(fbm(1.4,91,lo=12)-.5)*9; e=np.minimum(np.minimum(tx,T-1-tx),np.minimum(ty,T-1-ty)); cor=np.hypot(np.minimum(tx,T-1-tx),np.minimum(ty,T-1-ty)); idr=rng.random((8,8))[y//T,x//T]; id2=rng.random((8,8))[y//T,x//T]
chip=st(26,20,cor+w1*2.2)*(id2>.66); gr=np.maximum(1-st(1.2,3.2,e),0); ck=((x//T+y//T)%2).astype(float); cr=st(.007,0,np.abs(fbm(1.65,3,lo=3)-.5))*(idr>.60); miss=(idr>.955).astype(float)*(e>3)
d=fbm(1.5,1,lo=2); g=fbm(.9,2); sc=st(.60,.72,fbm(1.0,61,sx=.35,sy=3,lo=4))
c=mix(col(.70,.71,.65),(.20,.30,.28),ck)*(.84+.24*idr)[...,None]*(.90+.20*g)[...,None]; c=mix(c,(.27,.22,.16),st(.45,.80,d)*.72); c=mix(c,(.42,.40,.35),sc*.25); c=mix(c,(.09,.08,.07),gr*.9); c=mix(c,(.30,.28,.25),np.maximum(chip,miss)); c=mix(c,(.06,.05,.05),cr*.85); c=mix(c,(.13,.10,.07),st(8,2,e)*.45*(1-gr))
save(0,c,st(0,4,e)*1.5-np.maximum(chip,miss)*1.6-cr*1.1+g*.35,.92-st(.4,.8,d)*.55-sc*.25-gr*.6-np.maximum(chip,miss)*.7,.9)
# wall, 3.4 m tall: gloss dado, flaking paint in layers, drips, hairline cracks
up=(S-1-y)/S*3.4; d=fbm(1.75,7,lo=2); g=fbm(1.0,8); q=d*.72+g*.28; dr=fbm(1.4,9,sx=9,sy=.5,lo=1); pl=st(.575,.583,q); rim=st(.555,.575,q)*(1-pl); deep=st(.66,.668,q); dado=(up<1.25).astype(float)
c=mix(col(.71,.69,.58),(.18,.33,.29),dado); c=c*(.92+.16*fbm(1.2,71))[...,None]; c=mix(c,(.08,.12,.11),((up>1.235)&(up<1.29)).astype(float)); under=mix(col(.60,.60,.52),(.50,.47,.42),st(.3,.7,g)); c=mix(c,under,pl); brick=((y%64<4)|(((x+((y//64)%2)*64)%128)<4)).astype(float); c=mix(c,mix(col(.40,.24,.18),(.42,.40,.37),brick),deep); c=mix(c,(.86,.85,.76),rim*.5)
c=mix(c,(.22,.17,.10),st(.50,.85,dr)*.60*st(.3,3.3,up)); c=mix(c,(.27,.21,.13),st(3.05,3.4,up+.25*(g-.5))*.6); c=mix(c,(.07,.065,.055),(1-st(0,.42,up+.30*(g-.5)))*.85); ck=st(.0055,0,np.abs(fbm(1.7,13,lo=2)-.5)); c=mix(c,(.10,.09,.08),ck*.8); mold=st(.62,.75,fbm(1.2,17,lo=5)*.5+st(.2,1.,up<.9)*.25+.15*(up>2.9)); c=mix(c,(.10,.12,.08),mold*.5)
save(1,c*(.90+.18*g)[...,None],-pl*1.6-deep*2.4+rim*.8+g*.5-ck*1.2-brick*deep*1.2+((up>1.23)&(up<1.295))*1.0,.35+dado*.35*(1-pl)-pl*.3,.9)
# ceiling tiles
T=512; tx,ty=x%T,y%T; e=np.minimum(np.minimum(tx,T-1-tx),np.minimum(ty,T-1-ty)); gr=1-st(7,10,e); h=nd.gaussian_filter(rng.random((S,S)),1.5,mode='wrap'); h=(h-h.min())/(h.max()-h.min()); pits=st(.37,.30,h); d=fbm(1.9,12,lo=2); ring=st(.03,.0,np.abs(d-.60))
c=mix(col(.60,.59,.54),(.34,.26,.15),st(.55,.72,d)*.75); c=mix(c,(.25,.17,.08),ring*.7); c=mix(c,(.20,.20,.19),pits*.6); c=mix(c,(.40,.41,.41),gr); c=mix(c,(.14,.13,.12),st(13,9,e)*(1-gr)*.7)
save(2,c*(.9+.2*fbm(1.,14))[...,None],-pits*1.2+gr*1.8,.12+gr*.3,.8)
# mud and dead grass
d=fbm(1.4,15,lo=2); g=fbm(.6,16); bl=fbm(.75,17,sx=.4,sy=2.6); b2=fbm(.75,19,sx=2.6,sy=.4); gs=st(.42,.58,d); bb=np.maximum(st(.52,.66,bl),st(.53,.67,b2)); c=mix(col(.20,.165,.12),(.21,.23,.115),gs); c=mix(c,(.37,.34,.20),bb*gs*.75); c*=(.55+.9*g)[...,None]; pb=st(.70,.74,fbm(1.0,18,lo=18)); c=mix(c,(.36,.35,.33),pb*(1-gs)*.8)
save(3,c,g*1.6+bb*gs*1.8+pb*1.2,.22+(1-gs)*.25,1.0)
# cast concrete / asphalt, stained
d=fbm(1.6,31,lo=2); g=fbm(.8,32); ck=st(.006,0,np.abs(fbm(1.7,33,lo=2)-.5)); pits=st(.74,.80,fbm(.6,34,lo=40)); oil=st(.60,.72,fbm(1.7,35,lo=2)); c=mix(col(.50,.49,.46),(.34,.33,.31),st(.3,.7,d)); c=mix(c,(.13,.12,.11),oil*.7); c=mix(c,(.10,.10,.09),ck*.85); c=mix(c,(.22,.21,.20),pits*.7)
save(4,c*(.82+.34*g)[...,None],g*.8-ck*1.4-pits*1.2,.30+oil*.5,1.0)
