# Pre-computes indoor lighting: lamps with real shadows plus two bounces, on a 0.5 m grid -> tex/gi0.png (light) and gi1.png (main direction)
# usage: mkgi.py world.json name [world.json name ...]  # single map per run:   (world.json = {"cols":[[x0,x1,y0,y1,z0,z1]..],"lit":[[x,y,z,range,r,g,b,bx0,bx1,bz0,bz1]..]})
import json, sys, numpy as np, numba as nb
from PIL import Image
W=json.load(open(sys.argv[1])); NAME=sys.argv[2]; ALL=int(W.get('all',0)); SKY=np.array(W.get('sky') or [0,0,0],float); SUN=np.array(W.get('sun') or [0,0,0],float)*.5; SD=np.array(W.get('dir') or [0,1,0],float); SD/=np.linalg.norm(SD); C=np.array(W['cols'],np.float64); L=np.array(W['lit'] or [[0,-99,0,.1,0,0,0,0,0,0,0]],np.float64)
NX,NY,NZ=193,6,90; O=np.array([-48.,.30,-24.]); H=np.array([.5,.60,.5])
@nb.njit(fastmath=True)
def ray(ox,oy,oz,dx,dy,dz,m,idx):   # nearest hit among candidate boxes
    b=m; ax=-1; s=0.; 
    ix=1/dx;iy=1/dy;iz=1/dz
    if dy<0:
        t=-oy*iy
        if t<b: b=t; ax=1; s=1.
    for q in idx:
        t0=0.;t1=b;a_=-1;sg=0.
        for k,(o,i,lo,hi) in enumerate(((ox,ix,C[q,0],C[q,1]),(oy,iy,C[q,2],C[q,3]),(oz,iz,C[q,4],C[q,5]))):
            a=(lo-o)*i;c=(hi-o)*i;g=-1.
            if a>c: a,c=c,a; g=1.
            if a>t0: t0=a;a_=k;sg=g
            if c<t1: t1=c
            if t0>t1: break
        else:
            if a_>=0 and t0<b: b=t0;ax=a_;s=sg
    return b,ax,s
@nb.njit(fastmath=True)
def direct(px,py,pz,nx,ny,nz,hasn,idx,S):
    r=g=b=0.;vx=vy=vz=0.
    for i in range(len(L)):
        l=L[i]; mx,mz=max(l[7]-px,px-l[8]),max(l[9]-pz,pz-l[10])
        if max(mx,mz)>9: continue
        d0=np.hypot(l[0]-px,l[2]-pz)
        if d0>l[3]*1.25: continue
        for k in range(S):
            lx=l[0]+((k+.5)/S-.5)*1.4; dx,dy,dz=lx-px,l[1]+.35-py,l[2]-pz; d2=dx*dx+dy*dy+dz*dz; d=np.sqrt(d2)+1e-6; dx/=d;dy/=d;dz/=d
            c=1.
            if hasn:
                c=dx*nx+dy*ny+dz*nz
                if c<=0: continue
            t,_,_=ray(px,py,pz,dx+1e-9,dy+1e-9,dz+1e-9,d-.12,idx)
            if t<d-.13: continue
            w=max(0.,1-d2/(l[3]*l[3]*1.56)); e=w*w/(.55+d2*.16)*(.35+.65*max(0.,dy))*c/S
            r+=l[4]*e;g+=l[5]*e;b+=l[6]*e; m=(l[4]+l[5]+l[6])*e; vx+=dx*m;vy+=dy*m;vz+=dz*m
    return r,g,b,vx,vy,vz
@nb.njit
def near(px,pz,R):
    o=[]
    for i in range(len(C)):
        if max(C[i,0]-px,px-C[i,1])<R and max(C[i,4]-pz,pz-C[i,5])<R: o.append(i)
    return np.array(o+[0]) if len(o)==0 else np.array(o)
@nb.njit(parallel=True)
def first(V,D,ok):
    for n in nb.prange(NX*NZ):
        i=n%NX;k=n//NX;x=O[0]+i*H[0];z=O[2]+k*H[2];idx=near(x,z,13.)
        for j in range(NY):
            y=O[1]+j*H[1];s=False
            for q in idx:
                if C[q,0]-.02<x<C[q,1]+.02 and C[q,4]-.02<z<C[q,5]+.02 and C[q,2]<y<C[q,3]: s=True;break
            if s or (ALL==0 and (not(-47.5<x<47.5 and -23.5<z<20.5) or (abs(x)<9.5 and abs(z)<8.5))): continue
            ok[j,k,i]=1;r=direct(x,y,z,0.,0.,0.,False,idx,4);V[j,k,i,0]=r[0]*.5;V[j,k,i,1]=r[1]*.5;V[j,k,i,2]=r[2]*.5;D[j,k,i,0]=r[3];D[j,k,i,1]=r[4];D[j,k,i,2]=r[5]
@nb.njit(parallel=True)
def bounce(G,P,ok,N,Q,first_):       # G: outgoing light from the previous pass (volume), P: gathered
    for n in nb.prange(NX*NZ):
        i=n%NX;k=n//NX;x=O[0]+i*H[0];z=O[2]+k*H[2]
        if ok[:,k,i].sum()==0: continue
        idx=near(x,z,13.)
        for j in range(NY):
            if not ok[j,k,i]: continue
            y=O[1]+j*H[1]
            for m in range(N):
                u=1-2*(m+.5)/N;ph=m*2.399963+((i*7+k*13+j*29)%17)*.37;s=np.sqrt(1-u*u);dx,dy,dz=s*np.cos(ph)+1e-9,u+1e-9,s*np.sin(ph)+1e-9
                t,ax,sg=ray(x,y,z,dx,dy,dz,13.,idx)
                if ax<0:
                    if u>0 and first_:
                        for e in range(3): P[j,k,i,e]+=SKY[e]/N
                        Q[j,k,i,0]+=dx*SKY.sum()/N;Q[j,k,i,1]+=dy*SKY.sum()/N;Q[j,k,i,2]+=dz*SKY.sum()/N
                    continue
                hx,hy,hz=x+dx*t,y+dy*t,z+dz*t; qx=hx+(sg*.3 if ax==0 else 0);qy=hy+(sg*.3 if ax==1 else 0);qz=hz+(sg*.3 if ax==2 else 0)
                a=int(min(max((qx-O[0])/H[0]+.5,0),NX-1));b=int(min(max((qy-O[1])/H[1]+.5,0),NY-1));c=int(min(max((qz-O[2])/H[2]+.5,0),NZ-1))
                if ax==1: al=(.36,.35,.33) if sg>0 else (.44,.43,.39)
                elif hy<1.25: al=(.20,.25,.22)
                else: al=(.50,.48,.41)
                sl=0.
                if first_ and SUN[0]>.3:
                    nn=(sg*SD[0] if ax==0 else sg*SD[1] if ax==1 else sg*SD[2])
                    if nn>0:
                        tt,_,_=ray(hx+(sg*.02 if ax==0 else 0),hy+(sg*.02 if ax==1 else 0),hz+(sg*.02 if ax==2 else 0),SD[0]+1e-9,SD[1]+1e-9,SD[2]+1e-9,60.,idx)
                        if tt>59: sl=nn
                for e in range(3): P[j,k,i,e]+=(G[b,c,a,e]+SUN[e]*sl)*al[e]/N
V=np.zeros((NY,NZ,NX,3));D=np.zeros_like(V);ok=np.zeros((NY,NZ,NX),np.int64); first(V,D,ok); T=V.copy(); G=V*1.1
from scipy.ndimage import gaussian_filter
def spread(A):       # fill cells inside walls from their open neighbours
    A=A.copy();w=ok.astype(float)
    for _ in range(3):
        n=np.zeros_like(A);m=np.zeros_like(w)
        for ax,s in((1,1),(1,-1),(2,1),(2,-1),(0,1),(0,-1)): n+=np.roll(A*w[...,None],s,ax);m+=np.roll(w,s,ax)
        f=(w==0)&(m>0);A[f]=n[f]/m[f][:,None];w[f]=1
    return A
for q in range(3):
    P=np.zeros_like(V);Q=np.zeros_like(V);bounce(spread(G),P,ok,128,Q,q==0);D+=Q*2.0;P=np.stack([np.where(ok,gaussian_filter(P[...,e]*ok,(0,.8,.8))/np.maximum(gaussian_filter(ok.astype(float),(0,.8,.8)),1e-3),0) for e in range(3)],-1);T=T+P*2.0;G=P*2.0;print('bounce',q,P[ok>0].mean(0),flush=True)
m=D/np.maximum(np.linalg.norm(D,axis=-1,keepdims=True),1e-9);dd=np.linalg.norm(D,axis=-1)/np.maximum(T.sum(-1),1e-6);dr=m*np.clip(dd*1.1,0,.95)[...,None]
T=spread(T);dr=spread(dr);print('light max',T.max(),'mean',T[ok>0].mean(),'open',ok.sum())
Image.fromarray((np.sqrt(np.clip(T/6.,0,1))*255).round().astype('uint8').reshape(NY*NZ,NX,3)).save(f'../tex/gi0_{NAME}.png',optimize=True);Image.fromarray(((dr*.5+.5)*255).round().astype('uint8').reshape(NY*NZ,NX,3)).save(f'../tex/gi1_{NAME}.png',optimize=True)
