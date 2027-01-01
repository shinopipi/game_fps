# Zombies and first-person hands: shapes -> js/zombies.js + tex/z{a,n,m}{0..6}.jpg (body,head per zombie, then hands)
import json, sys, time
from bake import *
SH=.185; U=A([.642,-.767,0]); EL=A([SH,1.42,0])+.29*U; WR=EL+.265*U+A([0,0,-.012])
J=A([[0,.95,0],[0,1.08,0],[0,1.25,0],[0,1.47,0],[0,1.56,-.01],[0,1.625,-.02],[-SH,1.42,0],[SH,1.42,0],[-EL[0],EL[1],0],[EL[0],EL[1],0],[-WR[0],WR[1],WR[2]],[WR[0],WR[1],WR[2]],[-.095,.93,0],[.095,.93,0],[-.105,.50,0],[.105,.50,0],[-.11,.085,.02],[.11,.085,.02]])
SEG=[(0,(0,.90,0)),(1,(0,1.2,0)),(2,(0,1.40,0)),(3,(0,1.55,-.005)),(4,(0,1.76,0)),(5,(0,1.57,-.08)),(6,8),(7,9),(8,10),(9,11),(10,None),(11,None),(12,14),(13,15),(14,16),(15,17),(16,(-.115,.04,-.15)),(17,(.115,.04,-.15))]
def hand(p,s):
    w=A([s*WR[0],WR[1],WR[2]]); u=A([s*U[0],U[1],0]); pl=w+u*.085
    d=smin(cap(p,w,w+u*.03,.022,.026),ell(p,w+u*.065,(.036,.05,.019)),.015)
    for z,l,c in[(-.033,.088,.3),(-.011,.102,.15),(.011,.095,.25),(.032,.077,.5)]:
        b=pl+A([0,0,z]); k=b+u*l*.55+A([-s*.012*c*3,0,0]); t=k+u*l*.5+A([-s*.05*c,-.012,0])
        d=smin(d,ell(p,b,(.013,.013,.012)),.008); d=smin(d,cap(p,b,k,.0095,.0078),.006); d=smin(d,ell(p,k,(.0098,.0098,.0098)),.004); d=smin(d,cap(p,k,t,.0078,.0042),.004)
        d=smin(d,cap(p,w+u*.03+A([s*.016,0,z*.6]),b+A([s*.009,0,0]),.0035,.004),.007)     # tendons
    b=w+u*.03+A([0,0,-.03]); k=b+u*.03+A([0,0,-.035]); return smin(smin(d,cap(p,b,k,.013,.010),.01),cap(p,k,k+u*.035,.010,.005),.004)
def body(p,V):
    w=V['w']; m=V['m']; ax=np.abs(p[0]); b=V['belly']
    t=ell(p,(0,1.29,.0),(.158*w,.20,.110*w)); t=smin(t,ell(p,(0,1.405,.008),(.172*w,.07,.085*w)),.045); t=smin(t,ell(p,(0,1.08,.005-b*.3),(.120*w+b,.15,.084*w+b)),.06); t=smin(t,ell(p,(0,.94,.012),(.150*w,.10,.110*w)),.06)
    t=smin(t,cap(p,(0,1.40,.012),(0,1.57,-.005),.056*w,.049*w),.035)
    q=(ax,p[1],p[2]); t=smin(t,cap(q,(.03,1.50,.02),(.155*w,1.435,.015),.030*w,.022*m),.035)                       # trapezius
    t=smin(t,cap(q,(.022,1.432,-.070*w),(.165*w,1.455,-.012),.0095,.0105),.014)                                  # collar bones
    t=smin(t,cap(q,(.016,1.435,-.062*w),(.046,1.565,.012),.0085,.010),.014)                                      # neck cords
    t=smin(t,ell(q,(.075*w,1.335,-.066*w),(.075*w,.052,.036)),.03)                                               # chest muscle
    t=smin(t,ell(q,(.088*w,1.33,.078*w),(.058,.085,.026)),.03)                                                   # shoulder blade
    if V['ribs']:
        sl=p[1]+ax*.38; t=t+V['ribs']*(.5+.5*np.cos(sl*2*np.pi/.040))*np.exp(-((p[1]-1.255)/.085)**2)*st(.0,-.03,p[2]-.06)
        t=smax(t,-ell(p,(0,1.10,-.125),(.075,.075,.045)),.05)                                                       # sunken belly
    for s in(-1,1):
        e=A([s*EL[0],EL[1],0]); wr=A([s*WR[0],WR[1],WR[2]]); sh=A([s*SH,1.42,0]); L=lambda a,b_,k:a+(b_-a)*k
        t=smin(t,ell(p,sh+A([s*.006,.0,0]),(.056*m,.060*m,.056*m)),.035)
        t=smin(t,cap(p,sh,e,.041*m,.030*m),.025); t=smin(t,ell(p,L(sh,e,.52)+A([0,0,-.015*m]),(.036*m,.075,.032*m)),.02); t=smin(t,ell(p,L(sh,e,.50)+A([0,0,.016*m]),(.036*m,.080,.030*m)),.02)
        t=smin(t,ell(p,e+A([0,0,.022]),(.016*m,.017,.015)),.016); t=smin(t,cap(p,e,wr,.033*m,.0195*m),.018); t=smin(t,ell(p,L(e,wr,.28)+A([s*.008,0,-.008]),(.036*m,.062,.030*m)),.02)
        t=smin(t,ell(p,wr+A([s*.006,.008,.014]),(.010,.011,.010)),.010); t=smin(t,hand(p,s),.012)
        t=smin(t,cap(p,(s*.095,.93,.0),(s*.105,.50,0),.078*m,.047*m),.04); t=smin(t,ell(p,(s*.108,.74,-.022),(.066*m,.17,.066*m)),.035)
        t=smin(t,cap(p,(s*.105,.50,0),(s*.11,.09,.02),.044*m,.027*m),.025); t=smin(t,ell(p,(s*.108,.365,.030),(.046*m,.11,.046*m)),.025); t=smin(t,ell(p,(s*.105,.510,-.030),(.030*m,.036,.022)),.016)
        t=smin(t,cap(p,(s*.112,.045,.045),(s*.12,.032,-.13),.034,.024,(1,.85,1)),.022); t=smin(t,ell(p,(s*.128,.095,.022),(.014,.016,.016)),.012)
        for i in range(5): t=smin(t,cap(p,(s*(.097+i*.014),.021,-.13),(s*(.095+i*.016),.016,-.178+i*.007),.011,.0088),.005)
    return t
def head(p,V):
    q=(np.abs(p[0]),p[1],p[2])
    h=ell(p,(0,1.687,.014),(.0745,.094,.096)); h=smin(h,ell(p,(0,1.628,-.033),(.051,.068,.058)),.03)
    h=smin(h,cap(p,(-.022,1.567,-.082),(.022,1.567,-.082),.0165,.0165),.02); h=smin(h,cap(q,(.055,1.607,-.005),(.018,1.566,-.078),.0145,.0135),.016)   # jaw
    h=smin(h,cap(q,(.012,1.699,-.079),(.052,1.700,-.058),.0095,.0085),.014)                 # brow
    h=smin(h,cap(q,(.030,1.650,-.079),(.066,1.657,-.030),.0098,.0085),.014)                 # cheekbone
    h=smax(h,-ell(q,(.054,1.617,-.054),(.014,.024,.024)),.018); h=smax(h,-ell(q,(.071,1.700,-.030),(.014,.022,.022)),.02)  # hollow cheek, temple
    h=smax(h,-ell(q,(.0305,1.6735,-.092),(.0185,.0140,.020)),.007)                          # sockets
    lid=ell(q,(.0305,1.673,-.0785),(.0165,.0155,.0155)); lid=np.maximum(lid,-(np.abs(p[1]-1.6728)-.0066*np.clip(1-((q[0]-.0300)/.0150)**2,-1,1))); h=smin(h,lid,.0035)     # eyelids
    h=smin(h,cap(q,(.018,1.6585,-.086),(.043,1.6605,-.073),.0030,.0024),.005)               # eye bags
    h=smin(h,cap(p,(0,1.686,-.089),(0,1.648,-.1085),.0070,.0090),.010); h=smin(h,ell(q,(.0105,1.644,-.098),(.0078,.0070,.0095)),.007); h=smax(h,-ell(q,(.0058,1.6385,-.1035),(.0036,.0042,.0070)),.003)
    if V['nose']: h=smax(h,-ell(p,(0,1.648,-.113),(.011,.016,.017)),.004)
    mo=ell(p,(0,1.5975,-.100),(.0305,.0155,.036)); h=smin(h,cap(p,(-.024,1.614,-.0885),(.024,1.614,-.0885),.0078,.0078),.008); h=smin(h,cap(p,(-.022,1.580,-.0895),(.022,1.580,-.0895),.0075,.0075),.008); h=smax(h,-mo,.004)
    s=V['sc']; h=smax(h,-ell(p,(s*.041,1.598,-.070),(.017,.0115,.024)),.004)                # torn cheek
    for a in(-1,1):
        e=ell(p,(a*.0785,1.655,.010),(.0085,.031,.0185)); e=smax(e,-ell(p,(a*.088,1.659,.006),(.0075,.020,.011)),.004); h=smin(h,e,.006)
    h=smin(h,cap(p,(0,1.47,.010),(0,1.59,-.002),.050*V['w'],.048),.028); h=smin(h,cap(q,(.016,1.49,-.045*V['w']),(.050,1.585,.016),.0085,.010),.012); h=smin(h,ell(p,(0,1.535,-.050),(.010,.014,.010)),.012)
    return h
def fields(p,V,part):
    F={}; N=vn(p,7.,V['seed']); N2=vn(p,22.,V['seed']+3); w=V['w']
    if part=='head':
        F['skin']=head(p,V); te=9.
        for i in range(-4,5):
            a=i*.285; x_,z_=np.sin(a)*.0262,-.0725-np.cos(a)*.0262; L=.0015*np.sin(i*5.1+V['seed'])
            if i not in V['noteeth']: te=np.minimum(te,cap(p,(x_,1.6155,z_),(x_*.99,1.6035+L,z_),.0038,.0029,(1,1,.8)))
            te=np.minimum(te,cap(p,(x_*.95,1.5795,z_+.002),(x_*.95,1.5905+L,z_+.002),.0035,.0027,(1,1,.8)))
        F['teeth']=te; F['gum']=np.minimum(ell(p,(0,1.5975,-.080),(.034,.0225,.029)),9); F['eye']=ell((np.abs(p[0]),p[1],p[2]),(.0305,1.673,-.0800),(.0132,.0132,.0132))
        if V['hair']: cu=ell(p,(0,1.692,.018),(.0790,.0965,.101)); cu=cu-.0025*np.sin(np.arctan2(p[0],p[2]-.02)*60+N*8); cu=np.maximum(cu,-(p[2]+.030+(p[1]-1.70)*.55+.006*N2)); cu=np.maximum(cu,1.632+.35*np.maximum(0,-.03-p[2])+.008*N2-p[1]); F['hair']=np.maximum(cu,(N*.8+N2*.35-.62)*.02)
        if V['mask']: mk=np.maximum(F['skin']-.0045,np.maximum(p[1]-1.583-.010*np.cos(p[0]*40),1.505-p[1])); F['cloth']=np.maximum(mk,p[2]+.0)
        cut=1.495-p[1]
    else:
        B=body(p,V); F['skin']=B; fold=.0045*np.sin(p[1]*62+5*N)*(.4+.6*N2)+.003*N2; ax=np.abs(p[0])
        W=ell(p,V['wound'],(.050,.058,.045)); F['skin']=smax(B,-W,.006)                       # open wound: muscle + bone inside
        F['flesh']=np.maximum(B+.0125+.003*N2,W-.014); rb=9.
        if V['wound'][1]>1.15:
            for i in range(4): y=V['wound'][1]-.045+i*.030; rb=np.minimum(rb,np.abs(np.sqrt((p[0]/(.150*w))**2+((p[2])/(.104*w))**2)-1)*.10+np.abs(p[1]-y-ax*.22)*.9-.0075)
            F['bone']=np.maximum(np.maximum(rb,W-.008),B+.004)
        def shell(off,lo,hi,hole,cut=None,loN=.05):
            s_=B-off+fold; s_=np.maximum(s_,lo+loN*N+.012*N2-p[1]); s_=np.maximum(s_,p[1]-hi)
            if cut: s_=np.maximum(s_,(ax-cut-.03*N)*.8)
            return np.maximum(np.maximum(s_,(N*.8+N2*.3-hole)*.035),-(W-.012-.012*N2))
        k=V['kind']
        if k=='gown':
            g=ell(p,(0,1.0,.0),(.19,.56,.145)); g=smin(g,B-.012,.05)+fold*1.9+.005*np.sin(np.arctan2(p[0],p[2])*13+N*2)*st(1.15,.75,p[1]); g=np.maximum(g,.60+.11*N+.02*N2-p[1]); g=np.maximum(g,p[1]-1.472); g=np.maximum(g,(ax-.30-.02*N)*.8); g=np.maximum(g,(N*.8+N2*.3-.72)*.035)
            g=np.maximum(g,-np.maximum(ell(p,(0,.52,0),(.160,.52,.118)),p[1]-.86)); F['cloth']=np.maximum(g,-(W-.014-.012*N2))
        elif k=='staff':
            F['cloth']=shell(.0115,.93,1.487,.66,.335); F['cloth']=smin(F['cloth'],np.maximum(np.abs(cap(p,(0,1.478,.012),(0,1.50,.008),.064*w,.060*w))-.005,np.abs(p[1]-1.478-.35*(p[2]+.02)*-.3)-.017),.004)
            pn=B-.012+fold*1.2; pn=np.maximum(pn,.16+.14*N+.02*N2-p[1]); pn=np.maximum(pn,p[1]-.99); pn=np.maximum(pn,ax-.24); F['pants']=np.maximum(pn,(N*.8+N2*.3-.85)*.035); F['belt']=np.maximum(B-.018,np.abs(p[1]-.985)-.018)
        else:
            pn=B-.015+fold*1.3; pn=np.maximum(pn,.10+.10*N-p[1]); pn=np.maximum(pn,p[1]-1.0); pn=np.maximum(pn,ax-.30); F['pants']=np.maximum(pn,(N*.8+N2*.3-1.)*.035)
            ap=B-.020+fold*.8; ap=np.maximum(ap,p[2]-.02-.02*N); ap=np.maximum(ap,p[1]-1.38); ap=np.maximum(ap,.90-p[1]); ap=np.maximum(ap,ax-.19*w)
            e1=ell(p,(0,.82,-.02),(.19*w,.46,.155*w))+.006*np.sin(p[0]*70+N*3)*st(1.,.6,p[1]); g=np.maximum(np.maximum(e1,p[2]+.05),-(e1+.011)); g=np.maximum(g,.50+.09*N+.02*N2-p[1]); g=np.maximum(g,p[1]-1.02); F['cloth']=np.minimum(ap,g); F['cloth']=np.maximum(F['cloth'],-(W-.014))
            st_=np.maximum(np.maximum(B-.024,np.abs(ax-.10)-.013),1.33-p[1]); F['belt']=np.maximum(st_,p[1]-1.50)
        if V['shoes']:
            sh=9.
            for s in(-1,1): 
                up=smin(cap(p,(s*.112,.052,.05),(s*.12,.044,-.135),.046,.038,(1,.95,1)),cap(p,(s*.11,.05,.03),(s*.11,.15,.022),.046,.041),.03); so=np.maximum(cap(p,(s*.112,.02,.05),(s*.12,.02,-.14),.051,.043,(1,.6,1)),p[1]-.024); sh=np.minimum(sh,np.minimum(up,so))
            F['shoe']=np.maximum(sh,-p[1])
        cut=p[1]-1.50
    return F,cut
def height(p,nm,V,part):   # fine relief (metres) used only when baking the normal map
    s=V['seed']; h=np.zeros(len(p[0])); I=lambda k:nm==k
    if I('skin').any():
        cr=ridge(p,95,s,.10,(1,.45,1))*.5+ridge(p,160,s+5,.12)*.35; f=fbm(p,60,s+9,3); ve=ridge(p,19,s+20,.030)*st(-.2,.3,vn(p,6,s+2)); v=-cr*.00055+f*.0006+ve*.0011
        if part=='head':
            a=(np.abs(p[0]),p[1],p[2]); fh=np.sin((p[1]+.0016*vn(p,40,s))*2*np.pi/.0092)*np.exp(-((p[1]-1.727)/.018)**2)*st(-.03,-.06,p[2]); na=np.exp(-(cap(a,(.018,1.645,-.10),(.040,1.603,-.085),.0,.0)/.0032)**2); cf=np.sin(np.arctan2(p[1]-1.672,a[0]-.030)*16)*np.exp(-((np.hypot(a[0]-.0305,p[1]-1.672)-.024)/.005)**2); lp=np.sin(p[0]*900+vn(p,70)*3)*np.exp(-((ell(p,(0,1.5975,-.100),(.0305,.0155,.036)))/.005)**2)
            v=v+fh*.0006-na*.0013+cf*.00045+lp*.0006
        h=np.where(I('skin'),v,h)
    if I('flesh').any(): h=np.where(I('flesh'),np.sin((p[1]+p[0]*.4)*900+vn(p,30,s)*5)*.0009+fbm(p,70,s,3)*.0016,h)
    for k in('cloth','pants'):
        if I(k).any():
            wv=(np.sin(p[1]*2600)*np.sin((p[0]+p[2])*2600))*(.00016 if k=='cloth' else .0); tw=np.sin((p[0]+p[1]+p[2])*2100)*.0002 if k=='pants' else 0
            wr=fbm(p,26,s+4,4,(1,1.5,1))*.0035+ridge(p,13,s+8,.13,(.8,1.8,.8))*.0022; se=0
            if part=='body': 
                x=p[0]; se=-np.exp(-(np.abs(x-.004)/.0016)**2)*.0018*(p[2]<0)-np.exp(-((np.abs(np.abs(x)-.085)-.0)/.0015)**2)*.0010*(p[2]<0)
                if k=='cloth' and V['kind']=='staff': bt=np.hypot(x-.012,((p[1]-1.0)%.075)-.037); se=se+st(.0062,.0050,bt)*.0026*(p[2]<-.02)-st(.0016,.0010,np.hypot(np.abs(x-.012)-.0018,((p[1]-1.0)%.075)-.037))*.0022
            h=np.where(I(k),wr+wv+tw+se,h)
    for k in('shoe','belt'):
        if I(k).any(): h=np.where(I(k),fbm(p,70,s,4)*.0007+ridge(p,48,s,.10)*-.0009+(np.sin(p[2]*330)*.0016*(p[1]>.07)*(p[2]<-.03) if k=='shoe' else 0),h)
    if I('hair').any(): h=np.where(I('hair'),np.sin(np.arctan2(p[0],p[2]-.02)*150+vn(p,18,s)*9)*.0011+vn(p,200,s,(1,.2,1))*.0009,h)
    for k in('teeth','bone'):
        if I(k).any(): h=np.where(I(k),fbm(p,140,s,2,(1,.25,1))*.00035,h)
    if I('gum').any(): h=np.where(I('gum'),fbm(p,120,s,3)*.0009,h)
    return h
def paint(p,n,nm,V,part,ao):
    s=V['seed']; C=np.zeros((len(p[0]),3)); R=np.full(len(p[0]),.7); M=np.zeros(len(p[0])); I=lambda k:nm==k
    def mx(c,to,a): a=np.clip(a,0,1)[:,None]; return c*(1-a)+A(to)*a
    a1,a2,a3,fn_=fbm(p,5,s,4),fbm(p,14,s+11,4),fbm(p,38,s+21,3),fbm(p,120,s+31,2)
    c=np.ones_like(C)*A(V['col']['skin']); c=mx(c,V['col']['skin2'],st(-.1,.6,a1)); c=mx(c,(.47,.42,.46),st(.15,.75,a2)*.55); c=mx(c,(.62,.40,.33),st(.1,.8,-a2+.3*a3)*.45); c=mx(c,(.30,.34,.36),ridge(p,19,s+20,.040)*st(-.2,.3,vn(p,6,s+2))*.55); c=mx(c,(.24,.20,.25),ridge(p,33,s+40,.030)*.30)
    c=c*(.90+.16*fn_+.10*a3)[:,None]; c=mx(c,(.17,.14,.10),st(.15,.9,a1*.6+a3*.5)*.45); sores=st(.42,.55,a2*.8+a3*.3); c=mx(c,(.36,.07,.045),sores*.85); c=mx(c,(.12,.03,.02),st(.56,.68,a2*.8+a3*.3)); r=.52-.10*a3+.0*sores-.22*sores; m=np.full(len(r),.45)
    if part=='head':
        a=np.abs(p[0]); d=np.hypot(a-.0305,(p[1]-1.672)*1.15); c=mx(c,(.15,.085,.095),st(.029,.013,d+.003*a3)*.88); mo=np.linalg.norm((np.stack([p[0]-V['sc']*.008,(p[1]-1.586)*.72,p[2]+.10],1)),axis=1); c=mx(c,(.20,.018,.010),st(.050,.022,mo+.010*a2+.004*a3)*.95); r=np.where(mo+.01*a2<.036,.20,r)
        dr=st(.15,.5,vn(p,85,s,(1,.06,1)))*st(1.60,1.57,p[1])*st(.045,.02,a)*(p[2]<-.03); c=mx(c,(.19,.015,.01),dr); hw=np.linalg.norm(np.stack([p[0]-V['sc']*.040,p[1]-1.742,p[2]+.045],1),axis=1); c=mx(c,(.26,.03,.018),st(.036,.020,hw+.008*a3)); dr=st(.0,.4,vn(p,70,s+4,(1,.05,1)))*st(.022,.008,np.abs(p[0]-V['sc']*.040))*st(1.58,1.74,p[1])*(p[1]<1.745)*(p[2]<-.01); c=mx(c,(.22,.02,.012),dr*.9); r=np.where((hw<.030)|(dr>.5),.25,r)
        c=mx(c,(.42,.03,.02),st(1.503,1.499,p[1]))
    else:
        for w_ in(WR,A([-WR[0],WR[1],WR[2]])): dw=np.linalg.norm(np.stack(p,1)-w_-A([np.sign(w_[0])*.05,-.07,0]),axis=1); q_=st(.20,.06,dw+.05*a2); c=mx(c,(.20,.018,.012),q_*.82); r=np.where(q_>.6,.28,r); c=mx(c,(.05,.035,.03),st(.16,.19,np.linalg.norm(np.stack(p,1)-w_,axis=1))*(p[1]<.95)*.8)
        wd=ell(p,V['wound'],(.050,.058,.045)); c=mx(c,(.28,.03,.02),st(.030,.002,wd+.012*a3)); c=mx(c,(.42,.03,.02),p[1]>1.497); c=mx(c,(.10,.08,.06),st(.30,.02,p[1])*.6)
    def put(k,cc,rr,mm=0.):
        q=I(k); 
        if q.any(): C[q]=(cc if np.ndim(cc)==2 else np.ones_like(C)*A(cc))[q]; R[q]=(rr if np.ndim(rr) else np.full(len(R),rr))[q]; M[q]=(mm if np.ndim(mm) else np.full(len(R),mm))[q]
    put('skin',c,r,m)
    put('flesh',mx(mx(np.ones_like(C)*A([.34,.035,.025]),(.56,.20,.13),st(.1,.7,a3)),(.12,.01,.01),st(0,.6,a2)),.20,.5); put('bone',mx(np.ones_like(C)*A([.70,.60,.44]),(.35,.05,.03),st(-.1,.5,a2+.4*a3)),.35)
    bl=st(.30,.52,fbm(p,4.2,s+50,5)+.25*a3) if part=='body' else np.zeros(len(R))
    if part=='body': bl=np.maximum(bl*.9,st(1.30,1.47,p[1]+.06*a2)*st(.06,-.04,p[2])*.85); drip=st(.25,.5,vn(p,46,s+6,(1,.05,1)))*st(.0,.35,fbm(p,3.5,s+53,3)+.25); bl=np.maximum(bl,drip*.45); wd=ell(p,V['wound'],(.050,.058,.045)); bl=np.maximum(bl,st(.075,.01,wd+.03*a2)); bl=np.maximum(bl,st(.10,.0,np.hypot(p[0]-V['wound'][0]-.012*a2,np.minimum(0,p[1]-V['wound'][1])*.28)+.02*a2)*(p[1]<V['wound'][1])*(p[2]<0))
    for k in('cloth','pants'):
        if not I(k).any(): continue
        b=np.ones_like(C)*A(V['col'].get(k,(.5,.5,.5)))
        if k=='cloth' and V['kind']=='gown' : u_=np.arctan2(p[0],-p[2])*.16; dm=np.abs(((u_/.034)%1)-.5)+np.abs(((p[1]/.034+np.floor(u_/.034)*.5)%1)-.5); b=mx(b,(.16,.30,.40),st(.17,.12,dm)*.75)
        if k=='cloth' and V['kind']=='staff' and part=='body': tag=(np.abs(p[0]-.075)<.030)&(np.abs(p[1]-1.345)<.013)&(p[2]<-.02); b=mx(b,(.10,.22,.36),tag.astype(float)*.95); pk=(np.abs(np.abs(p[0]+.075)-.030)<.0012)&(np.abs(p[1]-1.32)<.035)&(p[2]<-.02); b=mx(b,(.25,.25,.24),pk*.7)
        b=b*(.86+.22*a2+.10*fn_)[:,None]; b=mx(b,(.24,.19,.13),st(.1,.9,a1+.3*a3)*.42); b=mx(b,(.15,.12,.09),st(.75,.15,p[1])*.35 if part=='body' else 0*R); b=mx(b,(.235,.022,.016),bl*.9); b=mx(b,(.07,.008,.006),st(.7,1.,bl)*st(.1,.5,a3)*.6)
        put(k,b,.92-.50*bl,0.)
    put('shoe',mx(np.ones_like(C)*A([.085,.075,.07]),(.26,.21,.15),st(.1,.7,a2+.4*a3)*.6),.48+.2*a3); put('belt',mx(np.ones_like(C)*A([.09,.06,.045]),(.22,.16,.11),st(.2,.8,a3)),.5)
    put('hair',mx(np.ones_like(C)*A([.065,.050,.040]),(.17,.13,.095),st(.1,.9,vn(p,160,s,(1,.15,1)))),.55); tt=mx(np.ones_like(C)*A([.74,.66,.42]),(.30,.17,.07),st(-.3,.5,a3)); tt=mx(tt,(.22,.02,.012),st(.1,.6,a2+.5*a3)*.8); put('teeth',tt,.22); put('gum',mx(np.ones_like(C)*A([.20,.02,.018]),(.06,.006,.006),st(-.072,-.055,p[2])),.18,.3)
    if I('eye').any():
        a=np.abs(p[0]); d=np.hypot(a-.0300,p[1]-1.6735); e=np.ones_like(C)*A([.82,.76,.60]); e=mx(e,(.50,.07,.04),ridge(p,230,s,.10)*st(.004,.011,d)*.8); e=mx(e,V['eye'],st(.0074,.0064,d)*.85); e=mx(e,(.93,.90,.80),st(.0030,.0020,d)*.75); put('eye',e,.06,1.0)
    return C*(.80+.20*ao)[:,None],np.clip(R,.05,1),M
def bake(V,part,parts,eps,names=None):
    P,N,I=raster(parts); mk=I>=0; p=P[mk]; n=N[mk]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    f=lambda q:(lambda r:np.maximum(np.min(list(r[0].values()),0),r[1]))(fields(q,V,part)); ev=lambda q:chunks(lambda z:f(z.T),q)
    for _ in range(2): p=p-n*np.clip(ev(p),-.005,.005)[:,None]
    def mat(z): r=fields(z.T,V,part)[0]; k=list(r); return A(k)[np.stack([np.broadcast_to(r[i],z.shape[:1]) for i in k]).argmin(0)]
    nm=chunks(mat,p); gs=grad(lambda q:ev(q.T),p,eps); gs/=np.linalg.norm(gs,axis=1,keepdims=True)+1e-9
    hh=grad(lambda q:chunks(lambda i_:height(q[:,i_.astype(int)[:,0]],nm[i_.astype(int)[:,0]],V,part),np.arange(len(p))[:,None]),p,.0007)/(4*.0007); hh-=(hh*gs).sum(1,keepdims=True)*gs; nn=gs-hh*1.15; nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
    ao=np.ones(len(p))
    for d,k in((.006,.22),(.016,.28),(.035,.25),(.07,.2)): ao-=k*np.clip(1-ev(p+gs*d)/d,0,1)
    ao=np.clip(ao,.06,1); c,r,m=paint(p.T,nn,nm,V,part,ao); z=lambda a:(lambda o:(o.__setitem__(mk,a),o)[1])(np.zeros(mk.shape+np.shape(a)[1:])); return z(c),z(nn),z(np.stack([ao,r,m],1)),mk
def build(V,i):
    out=[];ix=[];vs=[];base=0
    for part,lo,hi,h,tris,eps in(('body',(-.66,-.01,-.30),(.66,1.505,.30),.0058,V['tb'],.0012),('head',(-.108,1.49,-.150),(.108,1.80,.130),.0021,V['th'],.0006)):
        t0=time.time(); f=lambda q:(lambda r:np.maximum(np.min(list(r[0].values()),0),r[1]))(fields(q,V,part)); v,n,t,n0=mesh(f,lo,hi,h,tris); (v,n,t,uv),=unwrap([(v,n,t)])
        a,nn,m,mk=bake(V,part,[(v,n,t,uv)],eps); save('z',i*2+(part=='head'),a,nn,m,mk)
        D=np.zeros((len(v),18))
        for k,(a_,b_) in enumerate(SEG):
            pa=J[a_]; pb=pa+A([np.sign(pa[0])*U[0],U[1],0])*.17 if b_ is None else J[b_] if isinstance(b_,int) else A(b_,float); d=pb-pa; tt=np.clip(((v-pa)@d)/(d@d),0,1); D[:,k]=np.linalg.norm(v-pa-tt[:,None]*d,axis=1)
        if part=='head': W=np.zeros_like(D); jw=st(-.005,-.04,v[:,2])*st(1.602,1.594,v[:,1])*st(1.535,1.56,v[:,1]); nk=st(1.56,1.50,v[:,1]); W[:,5]=jw*(1-nk*.8); W[:,4]=(1-jw)*(1-nk*.8); W[:,3]=nk*.8
        else:
            D[:,4]=D[:,5]=9; x=v[:,0]
            for k in(6,8,10,12,14,16): D[:,k]+=np.where(x>0,.3,0); D[:,k+1]+=np.where(x<0,.3,0)
            D[:,0]*=.62;D[:,1]*=.55;D[:,2]*=.50;D[:,3]*=.8
            arm=st(.165,.215,np.abs(x)*.94+(1.42-v[:,1])*-.0); W=1/(D+.004)**5
        o=np.argsort(-W,1)[:,:2]; ww=np.take_along_axis(W,o,1); ww/=ww.sum(1,keepdims=True); vs.append((v,n,uv,ww[:,0],o)); ix.append(t.ravel()+base); base+=len(v); print(V['name'],part,len(v),len(t),'from',n0,'%.0fs'%(time.time()-t0),flush=True)
    q=[np.concatenate([a[k] for a in vs]) for k in range(5)]; I=np.concatenate(ix); assert base<65536
    return dict(v=pack(*q),i=base64.b64encode(I.astype('<u2').tobytes()).decode(),nb=int(ix[0].size),n=int(I.size))
# ---------------- gloved hands (share one atlas)
def handf(p,side):
    if side=='R':
        g=smin(ell(p,(.030,.0,.018),(.019,.042,.036)),ell(p,(.008,.014,.046),(.032,.040,.024)),.02)
        for k in range(3): y=.012-k*.0215; g=smin(g,path(p,[(.036,y,.014),(.039,y,-.022),(.016,y-.001,-.043),(-.016,y-.002,-.036)],.0115,.0100),.004)
        g=smin(g,path(p,[(.034,.034,.012),(.032,.037,-.028),(.016,.035,-.056)],.0110,.0093),.005); g=smin(g,path(p,[(.0,.036,.046),(-.026,.038,.016),(-.031,.036,-.022)],.0142,.0103),.009)
        kn=[(.044,.013-k*.0215,.004) for k in range(3)]+[(.040,.036,.002)]; w0=A([.014,-.006,.06]); w1=A([.026,-.035,.125]); e=A([.075,-.165,.47])
    else:
        g=ell(p,(0,-.016,.004),(.038,.0165,.050))
        for k in range(4): z=-.036+k*.0225; g=smin(g,path(p,[(.006,-.015,z),(.034,-.005,z),(.040,.024,z-.002),(.027,.043,z-.003)],.0118,.0095),.0045)
        g=smin(g,path(p,[(-.016,-.010,.034),(-.038,.010,.018),(-.037,.034,-.010)],.0142,.0103),.009)
        kn=[(.036,-.015,-.036+k*.0225) for k in range(4)]; w0=A([-.008,-.024,.045]); w1=A([-.040,-.050,.11]); e=A([-.25,-.19,.46])
    g=smin(g,cap(p,w0,w1,.031,.030),.025); ax=(e-w1)/np.linalg.norm(e-w1); ln=(p[0]-w1[0])*ax[0]+(p[1]-w1[1])*ax[1]+(p[2]-w1[2])*ax[2]; pad=9.
    for q in kn: pad=np.minimum(pad,ell(p,q,(.0095,.0095,.0110)))
    N=vn(p,20,3); cuff=np.minimum(cap(p,w1,w1+ax*.045,.036,.037),np.maximum(cap(p,w1,w1+ax*.045,.040,.041),np.abs(ln-.022)-.010)); sl=cap(p,w1+ax*.035,e,.041,.060)+.0050*np.sin(ln*88+2.6*N)*(.55+.45*N)
    return dict(glove=g,pad=pad,cuff=cuff,sleeve=sl),ln
def hands(i):
    parts=[];box_={'L':((-.33,-.27,-.075),(.07,.065,.47)),'R':((-.075,-.24,-.085),(.17,.075,.47))}
    for s in'LR': v,n,t,_=mesh(lambda p:np.min(list(handf(p,s)[0].values()),0),*box_[s],.0024,6500); parts.append((v,n,t))
    parts=unwrap(parts); P,N,I=raster(parts); mk=I>=0; C=np.zeros(mk.shape+(3,));NN=C.copy();MM=C.copy()
    for k,s in enumerate('LR'):
        q=I==k; p=P[q]; n=N[q]; n/=np.linalg.norm(n,axis=1,keepdims=True); f=lambda z:chunks(lambda y:np.min(list(handf(y.T,s)[0].values()),0),z)
        for _ in range(2): p=p-n*np.clip(f(p),-.004,.004)[:,None]
        g=grad(lambda z:f(z.T),p,.0007); g/=np.linalg.norm(g,axis=1,keepdims=True); F,ln=handf(p.T,s); ks=A(list(F)); nm=ks[np.stack(list(F.values())).argmin(0)]; ax=A([.13,-.36,.92]) 
        def hg(z):
            kn=np.sin(z[0]*2300)*np.sin(z[1]*2300)*np.sin(z[2]*2300); wr=fbm(z,60,2,3)*.0011+ridge(z,45,4,.10)*-.0009; fo=fbm(z,30,7,4)*.0028+ridge(z,16,9,.12)*.0016
            return np.where(nm=='sleeve',fo+np.sin((z[0]+z[1])*2500)*np.sin(z[2]*2500)*.00015,np.where(nm=='pad',fbm(z,160,1,2)*.0003,np.where(nm=='cuff',np.sin(ln*1500)*.0005,wr+kn*.0006)))
        h=grad(hg,p,.0006)/(4*.0006); h-=(h*g).sum(1,keepdims=True)*g; nn=g-h*1.1; nn/=np.linalg.norm(nn,axis=1,keepdims=True); ao=np.ones(len(p))
        for d,w in((.004,.3),(.010,.3),(.022,.25)): ao-=w*np.clip(1-f(p+g*d)/d,0,1)
        ao=np.clip(ao,.1,1); z=p.T; c=np.zeros((len(p),3)); fn=fbm(z,70,5,3); ca=fbm(z,13,1,3); cb=fbm(z,13,9,3); r=np.full(len(p),.85)
        c[nm=='glove']=(.27,.24,.19); c[nm=='pad']=(.055,.055,.058); c[nm=='cuff']=(.075,.075,.078); q2=nm=='sleeve'; cm=np.ones_like(c)*A([.225,.225,.165]); cm[ca>.12]=(.135,.145,.095); cm[cb>.22]=(.10,.085,.065); cm[(ca<-.42)]=(.31,.29,.22); c[q2]=cm[q2]; palm=(nm=='glove')&(fbm(z,40,3,2)>.45); c[palm]=(.17,.15,.12); r[nm=='pad']=.38; r[nm=='glove']=.72
        c=c*(.85+.28*fn)[:,None]; d_=st(.2,.8,fbm(z,22,6,3))*.35; c=c*(1-d_[:,None])+A([.20,.16,.11])*d_[:,None]; C[q]=c*(.8+.2*ao)[:,None]; NN[q]=nn; MM[q]=np.stack([ao,r,0*r],1)
    save('z',i,C,NN,MM,mk); return [dict(v=pack(v,n,uv,np.ones(len(v)),np.zeros((len(v),2),np.uint8)),i=base64.b64encode(t.ravel().astype('<u2').tobytes()).decode(),nb=int(t.size),n=int(t.size)) for v,n,t,uv in parts]
B=dict(w=1,m=1,belly=0,ribs=.0035,noteeth=[],sc=1,hair=True,shoes=True,mask=False,nose=False,tb=9000,th=5600,eye=(.55,.50,.30),wound=(.07,1.20,-.10))
VS=[dict(B,name='patient',seed=3.1,kind='gown',w=.94,m=.88,ribs=.006,shoes=False,hair=False,nose=True,noteeth=[-2,1],wound=(-.075,1.235,-.085),col=dict(skin=(.60,.60,.49),skin2=(.50,.53,.47),cloth=(.50,.62,.62))),
 dict(B,name='staff',seed=11.7,kind='staff',sc=-1,noteeth=[2],wound=(.085,1.215,-.085),col=dict(skin=(.66,.56,.45),skin2=(.52,.50,.41),cloth=(.66,.66,.62),pants=(.15,.18,.25))),
 dict(B,name='brute',seed=23.4,kind='apron',w=1.36,m=1.42,belly=.055,ribs=0,hair=False,noteeth=[0,-1],wound=(.20,1.36,-.05),eye=(.55,.20,.10),col=dict(skin=(.58,.47,.41),skin2=(.45,.42,.38),cloth=(.66,.62,.50),pants=(.17,.20,.18)))]
if __name__=='__main__':
    H=hands(6); M=[build(v,i) for i,v in enumerate(VS)]
    open('../js/zombies.js','w').write('// generated by tools/mkzombie.py\nconst ZDATA='+json.dumps(dict(joints=np.round(J,4).tolist(),hands=H,meshes=M))+';\n')
