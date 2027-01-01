# First-person guns: shapes -> js/guns.js + tex/g{a,n,m}{0..6}.jpg. x right, y up, -z muzzle. Parts: 0 body, 1 magazine, 2 slide/bolt, 3 pump.
import json, time, sys
from bake import *
from PIL import ImageDraw, ImageFont
MET,POL,FDE,BOLT,WOOD,BRASS,LENS,RUB,OLV,RED=range(10)
def poly(z,y,P):
    P=A(P,float); d=np.full(z.shape,1e9); s=np.ones(z.shape); n=len(P)
    for i in range(n):
        a=P[i]; b=P[i-1]; e=b-a; wx=z-a[0]; wy=y-a[1]; t=np.clip((wx*e[0]+wy*e[1])/(e@e),0,1); d=np.minimum(d,(wx-e[0]*t)**2+(wy-e[1]*t)**2)
        c1=y>=a[1];c2=y<b[1];c3=e[0]*wy>e[1]*wx; k=(c1&c2&c3)|(~c1&~c2&~c3); s=np.where(k,-s,s)
    return s*np.sqrt(d)
def ex2(d2,dz,r): a=d2+r; b=dz+r; return np.minimum(np.maximum(a,b),0)+np.hypot(np.maximum(a,0),np.maximum(b,0))-r
def ext(p,P,hw,r=.0025,x=0): return ex2(poly(p[2],p[1],P),np.abs(p[0]-x)-hw,r)        # side profile [(z,y)..] extruded along x
def rb(p,c,h,r=.0015,rx=0,rz=0):
    x,y,z=p[0]-c[0],p[1]-c[1],p[2]-c[2]
    if rx: y,z=y*np.cos(rx)+z*np.sin(rx),-y*np.sin(rx)+z*np.cos(rx)
    if rz: x,y=x*np.cos(rz)+y*np.sin(rz),-x*np.sin(rz)+y*np.cos(rz)
    q=[np.abs(x)-h[0]+r,np.abs(y)-h[1]+r,np.abs(z)-h[2]+r]; return np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)+np.sqrt(np.maximum(q[0],0)**2+np.maximum(q[1],0)**2+np.maximum(q[2],0)**2)-r
def cz(p,x,y,z0,z1,R,r=.0012): return ex2(np.hypot(p[0]-x,p[1]-y)-R,np.abs(p[2]-(z0+z1)/2)-(z1-z0)/2,r)
def cx(p,y,z,x0,x1,R,r=.001): return ex2(np.hypot(p[1]-y,p[2]-z)-R,np.abs(p[0]-(x0+x1)/2)-(x1-x0)/2,r)
def cy(p,x,z,y0,y1,R,r=.001): return ex2(np.hypot(p[0]-x,p[2]-z)-R,np.abs(p[1]-(y0+y1)/2)-(y1-y0)/2,r)
def rep(z,a,pitch,n): i=np.clip(np.round((z-a)/pitch),0,n-1); return z-a-i*pitch
sub=lambda a,b:np.maximum(a,-b)
def rail(p,y,z0,z1,hw=.0105):       # picatinny rail, teeth up
    n=int((z1-z0)/.010); x,z=p[0],p[2]; base=rb(p,(0,y-.0025,(z0+z1)/2),(hw*.72,.0045,(z1-z0)/2),.0008); t=np.maximum(np.abs(rep(z,z0+.005,.010,n))-.0027,0); q=(x,p[1],z*0+t); tooth=ex2(np.maximum(np.abs(x)-hw,np.abs(x)+np.abs(p[1]-y-.002)*1.0-hw-.0012),np.maximum(np.abs(p[1]-y-.0025)-.0028,np.abs(rep(z,z0+.005,.010,n))-.0029),.0006); return np.minimum(base,tooth)
def grip(p,z,y,l=.095,a=.30,hw=.0155,d=.021): # pistol grip leaning back
    q0=p[1]-y; zz=p[2]-z+q0*a; g=ex2(np.hypot(np.maximum(np.abs(p[0])-hw*.35,0)/(hw*.65),(zz)/d)*hw*.9-hw*.9,np.abs(q0+l/2)-l/2,.003); return g+.0009*np.sin(q0*900)*(zz<-d*.5)
def guard(p,z0,z1,y,dp=.026): P=[(z0,y),(z1,y),(z1-.004,y-dp),(z0+.006,y-dp)]; I=[(z0+.0045,y+.01),(z1-.004,y+.01),(z1-.0085,y-dp+.0045),(z0+.0095,y-dp+.0045)]; return sub(ext(p,P,.0052,.0018),ext(p,I,.02,.002))
def trig(p,z,y): return path((p[0],p[1],p[2]),[(0,y,z),(0,y-.010,z-.0035),(0,y-.019,z-.0005)],.0028,.0022,.002)
def optic(p,y,z): # reflex sight, window centre at y+.0155
    f=ext(p,[(z-.034,y-.006),(z+.034,y-.006),(z+.034,y+.010),(z+.026,y+.036),(z-.020,y+.040),(z-.034,y+.034)],.0235,.005); w=np.maximum(ex2(np.maximum(np.abs(p[0])-.0188,np.abs(p[1]-y-.0170)-.0150),np.abs(p[2]-z)-.08,.001),9*0-9+0*p[0]); w=np.hypot(np.maximum(np.abs(p[0])-.0148,0),np.maximum(np.abs(p[1]-y-.0172)-.0110,0))-.0042
    f=np.maximum(f,-np.maximum(w,np.abs(p[2]-z)-.08)); b=rb(p,(0,y-.006,z),(.019,.006,.026),.002); k=np.minimum(cx(p,y-.004,z+.012,.018,.029,.0062),cx(p,y+.010,z+.018,.020,.0285,.0055)); k=np.minimum(k,cx(p,y-.004,z-.014,.018,.027,.0045)); return np.minimum(np.minimum(f,b),k)
def lens(p,y,z,w=.0192): return rb(p,(0,y+.0172,z-.020),(w,.0154,.0007),.0005)
def light_(p,x,y,z): return np.minimum(np.minimum(cz(p,x,y,z-.045,z+.045,.0118,.0015),cz(p,x,y,z-.062,z-.040,.0155,.002)),rb(p,(x*.72,y,z+.004),(.008,.007,.016),.0015))-.0004*np.cos(p[2]*1400)*(np.abs(p[2]-z-.02)<.02)
def stockAR(p): 
    b=ext(p,[(.215,.026),(.385,.028),(.392,.022),(.392,-.082),(.384,-.088),(.372,-.084),(.345,-.040),(.262,-.018),(.215,-.014)],.0185,.006); b=sub(b,ext(p,[(.290,.002),(.368,.002),(.368,-.052),(.345,-.022),(.290,-.008)],.03,.003)); return np.minimum(b,ext(p,[(.300,.004),(.366,.004),(.366,-.046),(.345,-.018),(.300,-.004)],.0035,.001))
def G_ar(p,k):
    F={}
    if k==0:
        up=ext(p,[(-.165,.040),(.150,.040),(.155,.034),(.155,-.006),(-.165,-.008)],.0205,.004); up=np.minimum(up,ext(p,[(-.03,.03),(.0,.03),(.012,.018),(.012,.004),(-.03,.004)],.0285,.003)); port=rb(p,(.0215,.0165,-.045),(.004,.0105,.034),.0015); up=sub(up,port)
        lo=ext(p,[(-.112,-.006),(.150,-.006),(.150,-.022),(.118,-.040),(.060,-.040),(.050,-.046),(-.030,-.046),(-.036,-.060),(-.106,-.060),(-.114,-.030)],.0180,.0035); lo=sub(lo,rb(p,(0,-.05,-.071),(.0125,.05,.031),.002))
        F[MET]=np.minimum.reduce([up,lo,guard(p,-.034,.070,-.040),rail(p,.0425,-.165,.150),cz(p,0,.008,.15,.235,.0150),cz(p,0,.008,.17,.176,.0185),cx(p,-.014,.045,-.0215,-.016,.0050),cx(p,-.014,-.005,.016,.0215,.0045),rb(p,(-.0200,-.020,.072),(.003,.0035,.012),.001,.4),cx(p,-.024,-.100,-.0205,.0205,.0036),cx(p,-.026,.135,-.0205,.0205,.0036),rb(p,(-.0195,-.008,-.018),(.0022,.011,.005),.001),trig(p,.022,-.040)])
        hg=sub(ex2(np.maximum(np.maximum(np.abs(p[0])-.0235,np.abs(p[1]-.008)-.0275),(np.abs(p[0])+np.abs(p[1]-.008))*.7071-.0285),np.abs(p[2]+.315)-.150,.002),cz(p,0,.008,-.5,-.1,.016))
        zz=rep(p[2],-.435,.042,6)
        for s in(-1,1): hg=sub(hg,ex2(np.hypot(np.maximum(np.abs(zz)-.010,0),p[1]-.008)-.0052,np.abs(p[0]-s*.024)-.006,.0005))
        hg=sub(hg,ex2(np.hypot(np.maximum(np.abs(zz)-.010,0),p[0])-.0050,np.abs(p[1]+.020)-.006,.0005)); d45=.7071
        for s in(-1,1): a=(p[0]*s+(p[1]-.008))*d45; b=(p[0]*s-(p[1]-.008))*d45; hg=sub(hg,ex2(np.hypot(np.maximum(np.abs(zz)-.009,0),b)-.0038,np.abs(a-.029)-.005,.0005))
        F[FDE]=np.minimum(hg,stockAR(p)); F[MET]=np.minimum(F[MET],rail(p,.0385,-.465,-.170))
        bl=np.minimum.reduce([cz(p,0,.008,-.60,-.15,.0088),cz(p,0,.008,-.505,-.480,.0140),cz(p,0,.008,-.632,-.570,.0118,.0015)]); z2=rep(p[2],-.618,.011,4); bl=sub(bl,np.maximum(np.abs(z2)-.0028,np.maximum(.0045-np.abs(p[0]),np.abs(p[1]-.008)-.0042))); bl=sub(bl,cz(p,0,.008,-.70,-.55,.0050)); F[MET]=np.minimum.reduce([F[MET],bl,light_(p,.036,.012,-.40)])
        F[POL]=np.minimum(grip(p,.076,-.036,.100),np.minimum(optic(p,.0535,-.02),ext(p,[(.392,.024),(.400,.020),(.400,-.080),(.392,-.084)],.0180,.003)-.0006*np.sin(p[1]*900))); F[POL]=np.minimum(F[POL],rb(p,(0,.050,-.452),(.006,.006,.008),.001)); F[LENS]=np.minimum(lens(p,.0535,-.02),cz(p,.036,.012,-.4625,-.4605,.0135,.0004))
    elif k==1:
        c=p[2]+.0715+.022*st(-.03,-.17,p[1])+.5*np.maximum(0,-.09-p[1])**2; m=ex2(np.maximum(np.abs(c)-.0285,np.abs(p[0])-.0115),np.abs(p[1]+.105)-.082,.003); z3=rep(p[1],-.165,.014,7); m=m-.0012*st(.0045,.0035,np.abs(z3))*(np.abs(c)<.021); F[POL]=np.minimum(m,ex2(np.maximum(np.abs(c)-.0315,np.abs(p[0])-.0140),np.abs(p[1]+.188)-.008,.003))
    elif k==2: F[BOLT]=np.minimum(rb(p,(.0135,.0165,-.045),(.0065,.0088,.033),.002),sub(rb(p,(.016,.0165,-.022),(.005,.0060,.006),.001),cx(p,.0165,-.03,.018,.03,.004)))
    return F
def G_pistol(p,k):
    F={}
    if k==2:
        s=ext(p,[(-.158,.006),(-.158,.030),(-.150,.0385),(.030,.0385),(.036,.034),(.036,.006)],.0135,.0035); s=sub(s,rb(p,(.008,.034,-.050),(.0085,.0095,.021),.001)); z2=rep(p[2],.004,.0052,6)
        for a in(-1,1): s=sub(s,rb((p[0],p[1],z2+(p[1]-.02)*.15),(a*.0142,.0215,0),(.0016,.0140,.0011),.0003))
        z3=rep(p[2],-.146,.0052,4)
        for a in(-1,1): s=sub(s,rb((p[0],p[1],z3),(a*.0142,.0215,0),(.0016,.0140,.0011),.0003))
        s=sub(s,cz(p,0,.0225,-.17,-.145,.0078)); F[MET]=np.minimum(s,np.minimum(sub(rb(p,(0,.0415,.026),(.0085,.0048,.0055),.001),rb(p,(0,.0455,.026),(.0022,.0045,.01),.0004)),rb(p,(0,.0415,-.147),(.0021,.0045,.0045),.0006))); F[BRASS]=np.minimum(cz(p,0,.0433,-.1425,-.1418,.0013,.0002),np.minimum(cz(p,-.0055,.0433,.0314,.0320,.0012,.0002),cz(p,.0055,.0433,.0314,.0320,.0012,.0002)))
        F[BOLT]=np.minimum(sub(cz(p,0,.0225,-.1615,-.02,.0070),cz(p,0,.0225,-.18,-.10,.0044)),rb(p,(.006,.0345,-.050),(.0065,.0034,.020),.001))
    elif k==0:
        f=ext(p,[(-.140,.006),(.030,.006),(.040,.002),(.041,-.008),(.030,-.014),(-.012,-.014),(-.040,-.012),(-.140,-.008)],.0125,.0025); f=sub(f,rb(p,(0,-.009,-.105),(.02,.0022,.0040),.0005)); g=ext(p,[(-.010,.0),(.034,.0),(.042,-.010),(.055,-.104),(.052,-.112),(.010,-.112),(.006,-.104),(-.002,-.050),(-.012,-.018)],.0148,.0060); tx=np.sin(p[1]*1500+p[2]*1500)*np.sin(p[1]*1500-p[2]*1500); g=g-.0006*(np.abs(p[0])>.0125)*(p[1]<-.030)*(p[1]>-.100)*(tx>.0); g=sub(g,rb(p,(0,-.1,.030),(.0098,.03,.0150),.001,.13))
        F[POL]=np.minimum.reduce([f,g,guard(p,-.050,.004,-.010,.026)]); F[MET]=np.minimum.reduce([trig(p,-.020,-.010),rb(p,(-.0142,.002,-.004),(.0015,.0030,.013),.0008),cx(p,-.0035,-.030,-.0135,.0135,.0022),cx(p,-.016,.012,-.0165,-.0140,.0040),cx(p,-.010,.030,-.0132,.0132,.0018)])
    elif k==1: F[MET]=rb(p,(0,-.066,.0265),(.0090,.048,.0140),.002,.13); F[POL]=ext(p,[(.006,-.112),(.056,-.112),(.060,-.121),(.004,-.121)],.0140,.0022)
    return F
def G_smg(p,k):
    F={}
    if k==0:
        b=ext(p,[(-.160,.040),(.110,.040),(.118,.030),(.118,-.016),(.060,-.026),(-.020,-.026),(-.022,-.055),(-.070,-.055),(-.074,-.022),(-.160,-.014)],.0195,.004); b=sub(b,rb(p,(.0200,.0150,-.035),(.003,.0095,.027),.001)); b=sub(b,rb(p,(0,-.05,-.046),(.0115,.05,.0190),.002)); F[MET]=np.minimum.reduce([b,rail(p,.0425,-.150,.105),trig(p,.006,-.026),cz(p,0,.012,-.478,-.15,.0075),rb(p,(-.0215,.030,-.100),(.005,.0045,.0060),.001),cx(p,-.012,.040,-.0212,-.016,.0045),cx(p,-.014,-.110,-.0205,.0205,.0032),light_(p,.034,.012,-.24)])
        h=ext(p,[(-.300,.034),(-.158,.038),(-.158,-.014),(-.290,-.012),(-.300,-.004)],.0210,.006); z2=rep(p[2],-.275,.022,5); 
        for a in(-1,1): h=sub(h,rb((p[0],p[1],z2),(a*.0220,.012,0),(.0035,.0125,.0050),.0015))
        sp=np.minimum(cz(p,0,.012,-.478,-.315,.0190,.0025),cz(p,0,.012,-.322,-.306,.0165)); sp=sub(sp,cz(p,0,.012,-.50,-.46,.0060)); sp=sp+.0006*st(.0012,.0006,np.abs(rep(p[2],-.45,.020,7))); F[MET]=np.minimum(F[MET],sp); F[POL]=np.minimum.reduce([h,guard(p,-.026,.044,-.026),grip(p,.056,-.022,.092),optic(p,.0535,-.02)])
        F[BOLT]=np.minimum.reduce([cz(p,.0125,.006,.11,.300,.0042),cz(p,-.0125,.006,.11,.300,.0042)]); F[RUB]=ext(p,[(.296,.036),(.308,.034),(.308,-.060),(.300,-.064),(.294,-.050)],.0165,.0035); F[LENS]=np.minimum(lens(p,.0535,-.02),cz(p,.034,.012,-.3025,-.3005,.0135,.0004))
    elif k==1: c=p[2]+.045-.0*p[1]+.9*np.maximum(0,-.06-p[1])**2; F[MET]=ex2(np.maximum(np.abs(c)-.0175,np.abs(p[0])-.0105),np.abs(p[1]+.120)-.088,.002)+.0007*st(.0012,.0004,np.abs(np.abs(c)-.011)); F[POL]=ex2(np.maximum(np.abs(c)-.0205,np.abs(p[0])-.0130),np.abs(p[1]+.208)-.006,.002)
    elif k==2: F[BOLT]=rb(p,(.0125,.0150,-.035),(.0062,.0082,.026),.002)
    return F
def G_sg(p,k):
    F={}
    if k==0:
        b=ext(p,[(-.145,.034),(.120,.034),(.150,.016),(.150,-.022),(.110,-.030),(-.145,-.030)],.0205,.006); b=sub(b,rb(p,(.0210,.010,-.020),(.0035,.0110,.036),.002)); b=sub(b,rb(p,(0,-.032,-.070),(.0125,.007,.040),.002)); zz=rep(p[2],-.70,.045,13)
        vr=np.minimum(rb(p,(0,.0375,-.42),(.0042,.0022,.285),.0005),np.maximum(rb((p[0],p[1],zz),(0,.034,0),(.0030,.0050,.0055),.0005),np.abs(p[2]+.42)-.29)); F[MET]=np.minimum.reduce([b,cz(p,0,.020,-.735,-.14,.0128),cz(p,0,-.009,-.600,-.14,.0118),cz(p,0,-.009,-.618,-.596,.0132,.002),rb(p,(0,.006,-.560),(.0060,.021,.010),.003),vr,guard(p,-.010,.066,-.030),trig(p,.026,-.030),cx(p,-.020,.058,-.0225,-.018,.0045)]); F[MET]=sub(F[MET],cz(p,0,.020,-.76,-.66,.0092)); F[BRASS]=ell(p,(0,.0425,-.712),(.0024,.0024,.0024))
        F[WOOD]=smin(ext(p,[(.140,.014),(.180,.012),(.395,-.010),(.402,-.020),(.402,-.118),(.390,-.122),(.230,-.072),(.165,-.050),(.140,-.026)],.0195,.011),ext(p,[(.110,-.012),(.170,-.010),(.190,-.050),(.168,-.098),(.140,-.100),(.126,-.060)],.0165,.009),.018); F[RUB]=ext(p,[(.400,-.014),(.418,-.018),(.418,-.120),(.400,-.118)],.0195,.005)-.0006*np.sin(p[1]*700)
        sh=9.
        for i in range(5): sh=np.minimum(sh,cy(p,-.0265,-.105+i*.030,-.022,.030,.0098)); 
        F[RED]=sh; F[BRASS]=np.minimum(F[BRASS],np.minimum.reduce([cy(p,-.0265,-.105+i*.030,-.030,-.020,.0103) for i in range(5)])); F[POL]=rb(p,(-.0215,.002,-.045),(.0024,.012,.078),.001)
    elif k==3: f=ex2(np.hypot(p[0]/1.12,p[1]+.010)-.0235,np.abs(p[2]+.335)-.095,.006); f=np.maximum(f,-cz(p,0,.020,-.6,-.1,.0135)); f=np.maximum(f,-cz(p,0,-.009,-.6,-.1,.0125)); F[WOOD]=f+.0016*st(.0034,.0018,np.abs(rep(p[2],-.415,.011,15)))*(p[1]<.006); F[BOLT]=np.minimum(rb(p,(.0150,-.002,-.200),(.0016,.004,.075),.0006),rb(p,(-.0150,-.002,-.200),(.0016,.004,.075),.0006))
    elif k==2: F[BOLT]=rb(p,(.0140,.010,-.020),(.0058,.0095,.035),.002)
    return F
def G_sr(p,k):
    F={}
    if k==0:
        ch=ext(p,[(-.440,.000),(-.160,.004),(.165,.004),(.165,-.022),(.060,-.030),(-.100,-.030),(-.440,-.022)],.0225,.006); zz=rep(p[2],-.400,.040,6)
        for a in(-1,1): ch=sub(ch,ex2(np.hypot(np.maximum(np.abs(zz)-.010,0),p[1]+.010)-.0055,np.abs(p[0]-a*.024)-.006,.0006))
        bt=ext(p,[(.160,.004),(.230,.010),(.400,.014),(.408,.006),(.408,-.100),(.396,-.106),(.350,-.060),(.250,-.036),(.160,-.022)],.0205,.008); bt=sub(bt,ext(p,[(.265,-.012),(.345,-.010),(.345,-.038),(.300,-.030),(.265,-.026)],.04,.005)); F[OLV]=np.minimum.reduce([ch,bt,ext(p,[(.235,.012),(.375,.014),(.365,.036),(.245,.034)],.0160,.006)]); F[RUB]=ext(p,[(.408,.010),(.424,.006),(.424,-.100),(.408,-.104)],.0200,.005); F[POL]=grip(p,.090,-.024,.102)
        b=np.minimum.reduce([cz(p,0,.014,-.160,.165,.0185),cz(p,0,.014,-.83,-.15,.0118),cz(p,0,.014,-.30,-.15,.0150),rail(p,.0345,-.150,.150),guard(p,.010,.084,-.028),trig(p,.044,-.028)]); th=np.arctan2(p[1]-.014,p[0]); b=b+.0022*st(.3,.8,np.cos(th*6))*(p[2]>-.79)*(p[2]<-.33)*(np.hypot(p[0],p[1]-.014)<.0135); br=rb(p,(0,.014,-.860),(.0185,.0135,.038),.003); z2=rep(p[2],-.882,.019,3); br=sub(br,rb((p[0],p[1],z2),(0,.014,0),(.03,.0085,.0055),.001)); b=np.minimum(b,sub(br,cz(p,0,.014,-.92,-.80,.0062))); b=sub(b,rb(p,(.0185,.018,-.020),(.006,.0085,.045),.002))
        sc_=np.minimum.reduce([cz(p,0,.070,-.170,.150,.0150),cz(p,0,.070,-.262,-.165,.0285,.002),cz(p,0,.070,.120,.190,.0225,.002),cy(p,0,-.005,.070,.1000,.0110),cx(p,.070,-.005,0,.0300,.0110),cz(p,0,.070,.088,.118,.0190)]); sc_=smin(sc_,cap(p,(0,.070,-.150),(0,.070,-.175),.0150,.0270),.006); sc_=sub(sc_,cz(p,0,.070,-.28,-.245,.0250)); sc_=sub(sc_,cz(p,0,.070,.178,.21,.0190)); sc_=sc_+.0005*np.cos(np.arctan2(p[0],p[2]+.005)*24)*(p[1]>.090)
        rg=np.minimum.reduce([np.maximum(cz(p,0,.070,z-.010,z+.010,.0195),-9+0*p[0]) for z in(-.085,.065)]+[rb(p,(0,.050,z),(.0125,.012,.010),.0015) for z in(-.085,.065)]); F[MET]=np.minimum.reduce([b,sc_,rg]); F[LENS]=np.minimum(cz(p,0,.070,-.2475,-.2455,.0252,.0005),cz(p,0,.070,.1765,.1790,.0192,.0005))
        for a in(-1,1): F[MET]=np.minimum(F[MET],np.minimum(cap(p,(a*.016,-.022,-.425),(a*.026,-.030,-.205),.0052,.0042),rb(p,(a*.012,-.018,-.428),(.007,.006,.008),.0015)))
    elif k==1: F[MET]=ext(p,[(-.085,-.024),(.000,-.024),(.000,-.080),(-.080,-.088)],.0120,.003)+.0008*st(.0015,.0005,np.abs(np.abs(p[1]+.055)-.012))
    elif k==2: F[BOLT]=np.minimum.reduce([cz(p,0,.018,-.065,.120,.0128),cap(p,(.010,.014,.085),(.052,-.004,.092),.0055,.0045)]); F[POL]=ell(p,(.058,-.007,.093),(.0125,.0115,.0125))
    return F
def G_lmg(p,k):
    F={}
    if k==0:
        b=ext(p,[(-.200,.042),(.170,.042),(.176,.034),(.176,-.018),(.130,-.030),(-.200,-.030)],.0265,.004); b=sub(b,rb(p,(.0275,.012,-.030),(.004,.012,.038),.0015)); top=ext(p,[(-.170,.040),(.130,.040),(.136,.050),(.120,.0600),(-.150,.0600),(-.170,.052)],.0235,.004); F[MET]=np.minimum.reduce([b,top,rail(p,.0630,-.145,.100),guard(p,.010,.088,-.030),trig(p,.044,-.030),cz(p,0,.014,-.690,-.19,.0128),cz(p,0,-.014,-.560,-.19,.0092),rb(p,(0,.0,-.560),(.0085,.026,.011),.003),rb(p,(.031,.020,.060),(.006,.005,.008),.0015),cx(p,-.008,.150,-.0285,.0285,.0038),cx(p,-.008,-.180,-.0285,.0285,.0038)])
        fh=cz(p,0,.014,-.738,-.680,.0155,.002); th=np.arctan2(p[1]-.014,p[0]); fh=sub(fh,np.maximum(np.abs(np.sin(th*2.5))*.014-.0045,np.maximum(np.abs(p[2]+.712)-.016,.007-np.hypot(p[0],p[1]-.014)))); F[MET]=np.minimum(F[MET],sub(fh,cz(p,0,.014,-.76,-.66,.0062))); hs=ex2(np.maximum(np.abs(p[0])-.0210,np.abs(p[1]-.026)-.0150),np.abs(p[2]+.345)-.145,.004); z2=rep(p[2],-.465,.026,10); hs=sub(hs,rb((p[0],p[1],z2),(0,.044,0),(.0130,.010,.0060),.002))
        for a in(-1,1): hs=sub(hs,rb((p[0],p[1],z2),(a*.0215,.026,0),(.004,.0075,.0060),.002)); F[MET]=np.minimum(F[MET],cap(p,(a*.012,-.016,-.540),(a*.027,-.034,-.270),.0058,.0048))
        ch=path(p,[(.0,.052,-.255),(.0,.092,-.235),(.0,.098,-.165),(.0,.090,-.150)],.0050,.0060,.006) if False else 9.
        F[MET]=np.minimum(F[MET],hs); F[POL]=np.minimum.reduce([ext(p,[(-.480,.008),(-.200,.010),(-.200,-.030),(-.460,-.026),(-.480,-.010)],.0240,.008)+.0008*np.sin(p[2]*420)*(p[1]<-.012),grip(p,.086,-.026,.100),ext(p,[(.170,.036),(.250,.036),(.398,.030),(.404,.022),(.404,-.084),(.392,-.090),(.330,-.060),(.235,-.030),(.170,-.018)],.0210,.008),optic(p,.0755,-.03)]); F[POL]=sub(F[POL],ext(p,[(.255,.006),(.340,.004),(.340,-.038),(.300,-.026),(.255,-.014)],.04,.005)); F[RUB]=ext(p,[(.404,.026),(.420,.022),(.420,-.082),(.404,-.088)],.0205,.005); F[LENS]=lens(p,.0755,-.03)
        bt=9.; 
        for i in range(7): a=i/6; bt=np.minimum(bt,cap(p,(-.030-.030*a-.006,.030-.075*a**1.5,-.082),(-.030-.030*a-.006,.030-.075*a**1.5,-.040),.0058,.0058))
        F[BRASS]=bt
    elif k==1: b=rb(p,(-.012,-.098,-.062),(.052,.060,.064),.008); F[OLV]=b+.0012*st(.0022,.0008,np.abs(np.abs(p[0]+.012)-.034))*(p[2]<-.1)+.0010*st(.002,.0008,np.abs(p[1]+.060)); F[MET]=np.minimum(rb(p,(-.012,-.040,-.062),(.030,.006,.030),.002),rb(p,(-.012,-.070,-.128),(.010,.014,.003),.001))
    elif k==2: F[BOLT]=rb(p,(.0195,.012,-.030),(.0068,.0105,.036),.002)
    return F
def G_gl(p,k):
    F={}
    if k==0:
        t=sub(cz(p,0,.015,-.465,-.165,.0300),cz(p,0,.015,-.50,-.16,.0215)); rg=np.minimum(cz(p,0,.015,-.470,-.440,.0330,.002),cz(p,0,.015,-.200,-.168,.0330,.002)); rg=sub(rg,cz(p,0,.015,-.50,-.40,.0215)); fr=ext(p,[(-.180,.098),(.080,.098),(.090,.088),(.090,-.040),(.060,-.046),(.020,-.046),(.004,-.020),(.004,.078),(-.168,.078),(-.168,.050),(-.180,.050)],.0180,.004); F[MET]=np.minimum.reduce([t,rg,fr,rail(p,.0845+.0155,-.175,.075),guard(p,.022,.070,-.044),trig(p,.044,-.044),ext(p,[(-.180,-.020),(-.166,-.020),(-.150,-.066),(.012,-.066),(.012,-.052),(-.140,-.052),(-.170,-.040)],.0140,.003),cz(p,0,.012,.085,.315,.0110)])
        F[POL]=np.minimum.reduce([grip(p,.084,-.038,.098),grip(p,-.278,-.010,.092,-.08,.0150,.0190),optic(p,.1110-.021+.0*p[0],-.1) if False else optic(p,.0895,-.1)]); F[RUB]=ext(p,[(.300,.040),(.330,.036),(.330,-.064),(.312,-.070),(.300,-.030)],.0195,.006); F[LENS]=lens(p,.0895,-.1)
    elif k==1:
        r=np.hypot(p[0],p[1]-.012); th=np.arctan2(p[1]-.012,p[0]); c=cz(p,0,.012,-.158,-.006,.0660,.004); a=(th/(np.pi/3)+.5)%1-.5; a=a*np.pi/3; dx=r*np.cos(a)-.0705; dy=r*np.sin(a); c=sub(c,ex2(np.hypot(dx,dy)-.0120,np.abs(p[2]+.100)-.050,.002)); a2=((th/(np.pi/3))%1-.5)*np.pi/3; q=np.hypot(r*np.cos(a2)-.0420,r*np.sin(a2)); c=sub(c,ex2(q-.0172,np.abs(p[2]+.16)-.012,.001)); F[MET]=c; F[BRASS]=ex2(q-.0160,np.abs(p[2]+.140)-.011,.006)
    return F
GUNS=dict(pistol=(G_pistol,(-.03,-.13,-.17),(.03,.055,.07),[0,1,2],.0011,8000),smg=(G_smg,(-.03,-.22,-.485),(.055,.105,.315),[0,1,2],.0016,11000),ar=(G_ar,(-.032,-.20,-.64),(.055,.105,.405),[0,1,2],.0017,13000),sg=(G_sg,(-.042,-.13,-.745),(.032,.05,.425),[0,2,3],.0017,10000),sr=(G_sr,(-.035,-.14,-.905),(.075,.105,.43),[0,1,2],.0019,12000),lmg=(G_lmg,(-.07,-.165,-.745),(.045,.125,.425),[0,1,2],.0019,13000),gl=(G_gl,(-.072,-.145,-.48),(.072,.14,.335),[0,1],.0018,11000))
LAB=dict(pistol=('YZ-9','CAL 9mm',-.10,.0225),smg=('YZ-45 K','SAFE  SEMI  AUTO',.055,.012),ar=('YARD ARMS  C-4','MULTI CAL 5.56',.060,-.022),sg=('YARD ARMS 12','12 GA  2-3/4',.075,.006),sr=('YZ-338','.338 LONG RANGE',-.095,.014),lmg=('YARD ARMS L-7','7.62 BELT FED',.060,.012),gl=('YZ-40','40mm  DANGER',.045,.040))
def build(name,idx):
    t0=time.time(); G,lo,hi,ps,h,tris=GUNS[name]; parts=[]
    fn=lambda k:(lambda p:np.minimum.reduce([np.broadcast_to(a,np.shape(p[0])) for a in G(p,k).values()]))
    for k in ps:
        f=fn(k); q=np.meshgrid(*[np.linspace(lo[i],hi[i],90) for i in range(3)],indexing='ij'); d=f(q); w=np.argwhere(d<.012); a=[max(lo[i],q[i].flat[0]+(w[:,i].min()-1)*(hi[i]-lo[i])/89) for i in range(3)]; b=[min(hi[i],lo[i]+(w[:,i].max()+1)*(hi[i]-lo[i])/89) for i in range(3)]
        v,n,t,n0=mesh(f,a,b,h if k==0 else h*.75,int(tris*(.72 if k==0 else .42 if name=='gl' else .16))); parts.append((v,n,t))
    parts=unwrap(parts); P,N,I=raster(parts); mk=I>=0; C=np.zeros(mk.shape+(3,));NN=C.copy();MM=C.copy()
    img=Image.new('L',(1024,256),0); D=ImageDraw.Draw(img); ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',92); f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',62); D.text((20,20),LAB[name][0],255,font=ft); D.text((20,150),LAB[name][1],200,font=f2); tx=np.asarray(img)/255.
    for j,k in enumerate(ps):
        q=I==j; p=P[q]; n=N[q]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; f=fn(k); ev=lambda z:chunks(lambda y:f(y.T),z)
        for _ in range(2): p=p-n*np.clip(ev(p),-.0025,.0025)[:,None]
        g=grad(lambda y:ev(y.T),p,.00035); g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9
        def mt(z): r=G(z.T,k); K=list(r); return A(K)[np.stack([np.broadcast_to(r[i],z.shape[:1]) for i in K]).argmin(0)]
        m=chunks(mt,p); ao=np.ones(len(p))
        for d,w in((.003,.25),(.008,.28),(.020,.25)): ao-=w*np.clip(1-ev(p+g*d)/d,0,1)
        ao=np.clip(ao,.08,1); cv=np.zeros(len(p))       # edge convexity -> worn paint
        u=np.cross(g,[.31,.77,.55]); u/=np.linalg.norm(u,axis=1,keepdims=True)+1e-9; w_=np.cross(g,u)
        for d in(u,-u,w_,-w_): cv+=ev(p+d*.0016)
        cv=cv/.0016/4; z=p.T; a,b,c_=fbm(z,40,idx,4),fbm(z,150,idx+5,3),fbm(z,16,idx+9,3); pol=np.isin(m,[POL,RUB,FDE,OLV]); 
        def hg(y): return np.where(pol,fbm(y,420,2,2)*.00009,np.where(m==WOOD,fbm(y,60,3,3,(1,1,.12))*.00035,fbm(y,300,4,2)*.00005))-ridge(y,55,idx,.018,(1,1,.35))*.00012
        hh=grad(hg,p,.0003)/(4*.0003); hh-=(hh*g).sum(1,keepdims=True)*g; nn=g-hh; nn/=np.linalg.norm(nn,axis=1,keepdims=True)
        B={MET:(.060,.062,.067),POL:(.040,.040,.043),FDE:(.30,.235,.155),BOLT:(.46,.47,.48),WOOD:(.27,.125,.052),BRASS:(.72,.49,.16),LENS:(.02,.035,.05),RUB:(.03,.03,.031),OLV:(.145,.155,.095),RED:(.42,.045,.03)}; Rr={MET:.40,POL:.62,FDE:.66,BOLT:.26,WOOD:.38,BRASS:.25,LENS:.06,RUB:.85,OLV:.60,RED:.45}; Mm={MET:.85,BOLT:1,BRASS:1}
        c=np.zeros((len(p),3)); r=np.zeros(len(p)); me=np.zeros(len(p))
        for i in B: s=m==i; c[s]=B[i]; r[s]=Rr[i]; me[s]=Mm.get(i,0)
        s=m==WOOD; gr=fbm(z,55,8,4,(1,1,.07)); c[s]=(c*(1+.55*gr)[:,None])[s]; c=c*(1+.10*b+.10*a)[:,None]; r=r+.10*a+.05*b
        wear=st(.10,.42,cv+.16*a+.12*b)*(np.isin(m,[MET,OLV,FDE])); w2=wear*np.where(m==MET,1,.55); c=c*(1-w2[:,None])+np.where((m==MET)[:,None],A([.42,.42,.43]),A([.20,.19,.18]))*w2[:,None]; r=r-.14*wear; me=np.maximum(me,wear*.9)
        sc_=ridge(z,70,idx+3,.020,(1,1,.25))*st(.1,.5,c_)*(m==MET); c=c+sc_[:,None]*.10
        wp=st(.15,.5,cv+.2*a)*pol; c=c*(1+.5*wp)[:,None]; r=r-.12*wp
        du=st(.1,.8,c_+.3*a)*.30*(m!=LENS)+(1-ao)*.25*(m!=LENS); c=c*(1-du[:,None])+A([.105,.085,.06])*du[:,None]; r=r+du*.3
        L=LAB[name]; sx=np.abs(g[:,0])>.9; uu=np.where(z[0]<0,(L[2]+.045-z[2])/.09 if False else (z[2]-L[2]+.045)/.09,(L[2]+.045-z[2])/.09); uu=np.where(z[0]<0,uu,uu); vv=(L[3]+.0112-z[1])/.0225; ok=sx&(uu>=0)&(uu<1)&(vv>=0)&(vv<1)&(k in(0,2)); ix=(np.clip(uu,0,.999)*1024).astype(int); iy=(np.clip(vv,0,.999)*256).astype(int); tt=np.where(ok,tx[iy,ix],0)*(z[0]<0); c=c*(1-tt[:,None]*.8)+A([.62,.62,.60])*tt[:,None]*.8; r=np.where(tt>.4,.6,r); me=me*(1-tt)
        C[q]=c; NN[q]=nn; MM[q]=np.stack([ao,np.clip(r,.05,1),me],1)
    save('g',idx,C,NN,MM,mk,90); vs=[];ix=[];base=0;rg=[]
    for j,(v,n,t,uv) in enumerate(parts): vs.append((v,n,uv,np.ones(len(v)),np.full((len(v),2),j,np.uint8))); ix.append(t.ravel()+base); base+=len(v)
    Q=[np.concatenate([a[i] for a in vs]) for i in range(5)]; ii=np.concatenate(ix); print(name,len(Q[0]),len(ii)//3,'%.0fs'%(time.time()-t0),flush=True); assert base<65536
    return dict(v=pack(*Q),i=base64.b64encode(ii.astype('<u2').tobytes()).decode(),nb=0,n=int(ii.size),parts=ps)
if __name__=='__main__':
    O=list(GUNS); only=sys.argv[1:]; f='../js/guns.js'
    try: D=json.loads(open(f).read().split('GDATA=')[1].rstrip().rstrip(';'))
    except Exception: D={}
    for i,k in enumerate(O):
        if not only or k in only:
            D[k]=build(k,i); open(f,'w').write('// generated by tools/mkguns.py\nconst GDATA='+json.dumps(D)+';\n')
    open(f,'w').write('// generated by tools/mkguns.py\nconst GDATA='+json.dumps(D)+';\n')
