# Two soldiers for the versus mode -> js/soldiers.js + tex/s{a,n,m}{0..3}.jpg (body, head per soldier). Reuses the zombie skeleton.
import json, sys
import mkzombie as Z
from bake import *
import bake
from mkguns import rb, cz
def skull(p): 
    h=ell(p,(0,1.690,.014),(.079,.097,.100)); h=smin(h,ell(p,(0,1.626,-.034),(.056,.070,.064)),.03); h=smin(h,cap(p,(0,1.668,-.092),(0,1.640,-.106),.011,.015),.014); h=smin(h,cap(p,(-.02,1.566,-.080),(.02,1.566,-.080),.018,.018),.02)
    return smin(h,cap(p,(0,1.47,.012),(0,1.59,0),.062,.056),.03)
def fields(p,V,part):
    F={}; s=V['seed']; N=vn(p,7.,s); N2=vn(p,22.,s+3); ax=np.abs(p[0]); q=(ax,p[1],p[2])
    if part=='head':
        F['mask']=skull(p)+.0016*np.sin(p[1]*120+N*5)*(p[1]<1.60)
        g=ell(p,(0,1.676,-.022),(.080,.036,.094)); fr=np.maximum(g,p[2]+.045); F['frame']=np.maximum(fr-.004,-np.maximum(g+.004,np.abs(p[1]-1.676)-.024)+0*g); F['lens']=np.maximum(np.maximum(g,p[2]+.050),np.abs(p[1]-1.676)-.0255)
        F['strap']=np.maximum(skull(p)-.0055,np.maximum(np.abs(p[1]-1.678-.05*p[2])-.014,-(p[2]+.045)))
        h=ell(p,(0,1.712,.016),(.106,.108,.128)); h=smin(h,ell(p,(0,1.680,.050),(.098,.085,.090)),.03); cut=1.700+.045*st(-.03,-.11,p[2])*0+.012*st(-.05,-.12,p[2])-.050*st(.0,.09,p[2])-p[1]; hh=smax(h,cut,.006); hh=np.maximum(hh,-(ell(p,(0,1.690,.016),(.094,.100,.114)))); F['helmet']=hh
        m=np.minimum.reduce([rb(p,(0,1.748,-.112),(.020,.022,.012),.004,.25),rb((ax,p[1],p[2]),(.104,1.722,.010),(.006,.010,.055),.003)]); F['gear']=np.minimum(m,smin(ell(q,(.092,1.652,.012),(.024,.043,.036)),rb(q,(.100,1.652,.012),(.010,.030,.024),.008),.008)); F['gear']=np.minimum(F['gear'],path(p,[(-.088,1.63,-.01),(-.078,1.60,-.06),(-.040,1.592,-.108)],.0045,.006))
        cut2=1.495-p[1]
    else:
        B=Z.body(p,V); fold=.0050*np.sin(p[1]*58+5*N)*(.35+.65*N2)+.0035*N2; wr=np.minimum(np.linalg.norm(np.stack([p[i]-Z.WR[i] for i in range(3)]),axis=0),np.linalg.norm(np.stack([p[0]+Z.WR[0],p[1]-Z.WR[1],p[2]-Z.WR[2]]),axis=0)); far=ax*Z.U[0]-p[1]*-Z.U[1]*-1*0+0*ax
        arm=(ax-Z.SH)*Z.U[0]+(p[1]-1.42)*Z.U[1]                     # distance along the arm
        F['glove']=np.maximum(B-.0035,.515-arm); F['glove']=np.maximum(F['glove'],.25-ax); cf=np.maximum(np.maximum(B-.011,np.abs(arm-.528)-.016),.25-ax); F['strap']=cf
        sh=B-.014+fold; sh=np.maximum(sh,.955+.01*N-p[1]); sh=np.maximum(sh,np.where(ax>.25,arm-.525,-9)); F['cloth']=np.maximum(sh,p[1]-1.492)
        pn=B-.016+fold*1.25; pn=smin(pn,np.minimum(rb(q,(.185,.70,.005),(.018,.075,.060),.012),9),.02); pn=np.maximum(pn,.20-p[1]); pn=np.maximum(pn,p[1]-.995); F['pants']=np.maximum(pn,ax-.27)
        tor=ell(p,(0,1.27,.0),(.178,.26,.128)); cm=np.maximum(np.maximum(np.minimum(B-.026,tor-.004),np.abs(p[1]-1.175)-.070),ax-.215)
        pl=np.minimum(smax(rb(p,(0,1.275,-.128),(.128,.150,.022),.016),(ax+p[1]-1.515),.01),smax(rb(p,(0,1.280,.118),(.130,.155,.022),.016),(ax+p[1]-1.52),.01)); st_=np.maximum(np.maximum(B-.024,np.abs(ax-.088-.25*np.maximum(0,p[1]-1.40)*0)-.026),1.36-p[1]); st_=np.maximum(st_,p[1]-1.49); F['vest']=np.minimum(np.minimum(smin(pl,cm,.012),st_),9)
        po=np.minimum.reduce([rb(p,(x,1.172,-.172),(.0335,.062,.019),.007) for x in(-.078,0,.078)]+[rb(p,(.095,1.335,-.158),(.026,.040,.015),.006),rb(p,(-.178,1.19,.02),(.020,.060,.040),.009),rb(p,(.180,1.17,.025),(.022,.050,.045),.010)]); F['pouch']=po
        F['gear']=np.minimum.reduce([rb(p,(-.100,1.355,-.160),(.022,.046,.014),.004),cap(p,(-.113,1.40,-.155),(-.120,1.52,-.128),.0032,.0022),rb(p,(0,1.375,-.156),(.035,.014,.004),.002),rb(q,(.1055,.500,-.062),(.046,.060,.014),.012)]); F['gear']=np.minimum(F['gear'],np.minimum(ell(q,(.106,.505,-.052),(.052,.066,.030)),9))
        F['strap']=np.minimum(F['strap'],np.minimum(np.maximum(B-.030,np.abs(p[1]-.985)-.023),np.maximum(np.maximum(B-.021,np.abs(p[1]-.70)-.014),-p[0]))); F['strap']=np.minimum(F['strap'],np.maximum(np.maximum(B-.0205,np.minimum(np.abs(p[1]-.53),np.abs(p[1]-.465))-.009),p[1]-.6))
        F['holster']=rb(p,(.196,.775,-.005),(.020,.085,.034),.009,.08)
        F['band']=np.maximum(np.maximum(B-.0195+fold*.5,np.abs(arm-.150)-.034),.2-ax)
        bt=9.
        for s_ in(-1,1): 
            up=smin(cap(p,(s_*.112,.055,.05),(s_*.12,.046,-.140),.049,.041,(1,.95,1)),cap(p,(s_*.11,.05,.028),(s_*.108,.235,.022),.050,.054),.03); so=np.maximum(cap(p,(s_*.112,.02,.052),(s_*.12,.02,-.145),.054,.046,(1,.6,1)),p[1]-.026); bt=np.minimum(bt,np.minimum(np.maximum(up,p[1]-.25),so))
        F['boot']=np.maximum(bt,-p[1]); cut2=p[1]-1.50
    return F,cut2
def height(p,nm,V,part):
    s=V['seed']; h=np.zeros(len(p[0])); I=lambda *k:np.isin(nm,k)
    wv=np.sin(p[1]*2500)*np.sin((p[0]+p[2])*2500)*.00015
    c=fbm(p,24,s+4,4,(1,1.5,1))*.0036+ridge(p,12,s+8,.12,(.8,1.9,.8))*.0024+wv; h=np.where(I('cloth','pants','band'),c,h)
    if part=='body':
        mo=(np.abs(((p[1]-1.13)/.0255)%1-.5)<.36)*.0016*(np.abs(((p[0]+.3)/.038)%1-.5)<.46); h=np.where(I('vest'),mo+wv*2+fbm(p,60,s,3)*.0006,h); fl=st(.0016,.0006,np.abs(p[1]-1.208))*-.0016+st(.0125,.0115,np.abs(((p[0]+.039)%.078)-.039))*.0009; h=np.where(I('pouch'),fl+wv*2+fbm(p,70,s,3)*.0007,h)
        h=np.where(I('boot'),fbm(p,70,s,4)*.0008-ridge(p,46,s,.10)*.0009+np.sin(p[1]*340)*.0017*(p[1]>.075)*(p[2]<-.02)+np.sin(p[2]*420)*.0015*(p[1]<.024),h); h=np.where(I('holster'),fbm(p,200,s,2)*.0003,h); h=np.where(I('gear'),fbm(p,250,s,2)*.0002,h); h=np.where(I('strap'),np.sin(p[1]*1500)*.0003,h); h=np.where(I('glove'),np.sin(p[0]*2200)*np.sin(p[1]*2200)*.00045+ridge(p,46,s,.1)*-.0009,h)
    else:
        kn=np.sin(p[1]*2100+np.sin(p[0]*900))*.0004+fbm(p,45,s,3)*.0011; h=np.where(I('mask'),kn,h); sc_=st(.0062,.0052,np.minimum(np.hypot(np.abs(p[0])-.085,p[2]-.03),np.hypot(np.abs(p[0])-.085,p[2]+.03)))*.0008; h=np.where(I('helmet'),fbm(p,36,s,4)*.0015+wv*1.5+sc_+ridge(p,14,s+2,.05)*-.0009,h); h=np.where(I('strap'),np.sin(p[0]*1700)*.0002,h)
    return h
def paint(p,n,nm,V,part,ao):
    s=V['seed']; C=np.zeros((len(p[0]),3)); R=np.full(len(p[0]),.85); I=lambda *k:np.isin(nm,k); col=V['col']
    a1,a2,a3,f=fbm(p,5,s,4),fbm(p,14,s+11,4),fbm(p,38,s+21,3),fbm(p,120,s+31,2)
    for k in col: 
        q=I(k)
        if q.any(): C[q]=col[k]
    if V['camo']:
        q=I('cloth','pants','helmet'); u=vn(p,10,s+60)+.5*vn(p,26,s+61); v=vn(p,11,s+70)+.5*vn(p,30,s+71); cm=C.copy(); cm[u>.22]=V['camo'][0]; cm[v>.30]=V['camo'][1]; cm[(u<-.50)]=V['camo'][2]; C[q]=cm[q]
    C=C*(.88+.16*a2+.10*f)[:,None]; d=st(.0,.9,a1+.3*a3)*.30+st(.55,.05,p[1])*.35*(part=='body'); C=C*(1-d[:,None])+A([.22,.18,.12])*d[:,None]
    hi=st(.25,.7,a3*.5+f*.5)*I('helmet','gear','holster','boot','vest','pouch')*.25; C=C*(1-hi[:,None])+A([.30,.28,.25])*hi[:,None]
    R=np.where(I('gear','holster','frame'),.50,R); R=np.where(I('boot'),.52,R); R=np.where(I('helmet'),.74,R); R=np.where(I('glove'),.76,R); lq=I('lens'); C[lq]=(A([.030,.028,.026])*(1+.3*f)[:,None])[lq]; R=np.where(lq,.075,R+.06*a3)
    if part=='body': cutc=p[1]>1.496; C[cutc]=(.05,.05,.05)
    return C*(.80+.20*ao)[:,None],np.clip(R,.05,1),np.zeros(len(R))
Z.fields=fields; Z.height=height; Z.paint=paint
Z.save=lambda nm,i,*a:bake.save('s',i,*a)
B=dict(w=1.06,m=1.12,belly=0.0,ribs=0,tb=10500,th=5200)
V=[dict(B,name='blue',seed=41.3,camo=None,col=dict(cloth=(.085,.105,.150),pants=(.080,.098,.140),vest=(.040,.042,.047),pouch=(.045,.047,.052),gear=(.045,.046,.048),strap=(.04,.04,.042),holster=(.035,.035,.037),glove=(.05,.05,.052),boot=(.045,.042,.040),band=(.10,.34,.75),mask=(.050,.052,.058),frame=(.03,.03,.032),lens=(.03,.03,.03),helmet=(.060,.068,.085))),
   dict(B,name='red',seed=57.9,camo=[(.165,.145,.085),(.105,.095,.055),(.31,.27,.18)],col=dict(cloth=(.235,.205,.130),pants=(.235,.205,.130),vest=(.150,.135,.085),pouch=(.170,.150,.095),gear=(.05,.05,.05),strap=(.11,.095,.06),holster=(.045,.045,.045),glove=(.10,.085,.06),boot=(.16,.115,.07),band=(.72,.07,.05),mask=(.055,.050,.045),frame=(.04,.038,.034),lens=(.03,.03,.03),helmet=(.235,.205,.130)))]
if __name__=='__main__':
    M=[Z.build(v,i) for i,v in enumerate(V)]; open('../js/soldiers.js','w').write('// generated by tools/mksoldier.py\nconst SDATA='+json.dumps(M)+';\n')
