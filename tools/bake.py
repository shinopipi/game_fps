# Shared tools: signed-distance shapes -> light mesh + 1024px maps (albedo, object-space normal, AO/roughness/mask)
import numpy as np, base64, xatlas, fast_simplification as fs
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates, distance_transform_edt, spline_filter
from PIL import Image
A=np.array
def cap(p,a,b,ra,rb,sq=(1,1,1)):
    a=A(a,float);b=A(b,float);d=b-a; t=np.clip(((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/max(d@d,1e-9),0,1)
    return np.sqrt(((p[0]-a[0]-t*d[0])/sq[0])**2+((p[1]-a[1]-t*d[1])/sq[1])**2+((p[2]-a[2]-t*d[2])/sq[2])**2)-(ra+(rb-ra)*t)
def ell(p,c,r):
    q=np.sqrt(sum(((p[i]-c[i])/r[i])**2 for i in range(3))); return (q-1)*min(r)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def path(p,pts,r0,r1,k=.006):
    d=None; m=len(pts)-1
    for i in range(m):
        q=cap(p,pts[i],pts[i+1],r0+(r1-r0)*i/m,r0+(r1-r0)*(i+1)/m); d=q if d is None else smin(d,q,k)
    return d
_r=np.random.default_rng(1234); _N=64; _G=spline_filter(_r.random((_N,)*3).astype(np.float32),order=3,mode='grid-wrap',output=np.float32)
def vn(p,f,o=0.,s=(1,1,1)):   # smooth value noise, about -1..1
    c=np.stack([np.ravel(p[i])*f*s[i]+o*(1.7+i*.9)+31 for i in range(3)]); return ((map_coordinates(_G,c,order=3,mode='grid-wrap',prefilter=False)-.5)*2.4).reshape(np.shape(p[0]))
def fbm(p,f,o=0.,n=4,s=(1,1,1),g=.5): 
    v=0;a=1;t=0
    for i in range(n): v=v+a*vn(p,f*2.03**i,o+i*7.3,s); t+=a; a*=g
    return v/t*1.5
def ridge(p,f,o=0.,w=.05,s=(1,1,1)): return st(w,0,np.abs(vn(p,f,o,s)))     # thin winding lines
def mesh(F,lo,hi,h,tris,warp=None):
    ax=[np.arange(lo[i],hi[i],h,dtype=np.float32) for i in range(3)]; p=np.meshgrid(*ax,indexing='ij'); f=F(p).astype(np.float32); del p
    v,t,_,_=marching_cubes(np.pad(f,1,constant_values=.05),0); v2,t2=(v-1).astype(np.float32),t.astype(np.int32); n0=len(t2)
    ag=5.0
    while len(t2)>tris*1.12 and ag<9.5:
        m=len(t2); v2,t2=fs.simplify(v2,t2,target_reduction=float(min(.9,1-tris/m)),agg=ag); ag+=.5 if len(t2)>m*.97 else 0
    g=np.gradient(f); smp=lambda a:map_coordinates(a,v2.T,order=1,mode='nearest'); n=np.stack([smp(a) for a in g],1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    fn=np.cross(v2[t2[:,1]]-v2[t2[:,0]],v2[t2[:,2]]-v2[t2[:,0]])
    if (fn*n[t2[:,0]]).sum()<0: t2=t2[:,[0,2,1]]
    return A(lo)+v2*h,n,t2,n0
def unwrap(parts,res=1024,pad=3):   # parts: [(verts,normals,tris)] -> one atlas
    at=xatlas.Atlas()
    for v,n,t in parts: at.add_mesh(v.astype(np.float32),t.astype(np.uint32),n.astype(np.float32))
    co=xatlas.ChartOptions(); co.max_cost=3.0; co.normal_deviation_weight=1.2; co.max_iterations=2; po=xatlas.PackOptions(); po.resolution=res; po.padding=pad; po.bilinear=True
    lo,hi=10.,20000.; best=None
    at.generate(co,po)
    if at.atlas_count>1 or at.width>res*1.02 or at.height>res*1.02 or max(at.width,at.height)<res*.94:
        d0=at.texels_per_unit if at.texels_per_unit>0 else 500; lo,hi=d0*.3,d0*2.6
        for _ in range(10):
            m=(lo+hi)/2; po.texels_per_unit=m; po.resolution=res; at.generate(co,po)
            if at.atlas_count<=1 and at.width<=res and at.height<=res: lo=m
            else: hi=m
        po.texels_per_unit=lo; at.generate(co,po)
    out=[]
    for i,(v,n,t) in enumerate(parts):
        vm,ix,uv=at.get_mesh(i) if hasattr(at,'get_mesh') else at[i]; out.append((v[vm],n[vm],ix.astype(np.int32),uv*A([at.width,at.height])/res))
    print('   atlas',at.atlas_count,at.width,at.height,'charts',at.chart_count,'use %.2f'%at.utilization,flush=True); return out
import numba
@numba.njit(cache=True)
def _ras(uv,t,v,n,res,P,N,M):
    for k in range(len(t)):
        a,b,c=t[k]; x0,y0,x1,y1,x2,y2=uv[a,0]*res-.5,uv[a,1]*res-.5,uv[b,0]*res-.5,uv[b,1]*res-.5,uv[c,0]*res-.5,uv[c,1]*res-.5; d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(d)<1e-9: continue
        for y in range(max(0,int(min(y0,y1,y2))-1),min(res,int(max(y0,y1,y2))+3)):
            for x in range(max(0,int(min(x0,x1,x2))-1),min(res,int(max(x0,x1,x2))+3)):
                w1=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/d; w2=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/d; w0=1-w1-w2; m=min(w0,w1,w2)
                if m<-.35 or m<M[y,x]-1.0 and M[y,x]>0: continue
                if m>=0 or M[y,x]<=0:
                    M[y,x]=1.0 if m>=0 else .5
                    for i in range(3): P[y,x,i]=w0*v[a,i]+w1*v[b,i]+w2*v[c,i]; N[y,x,i]=w0*n[a,i]+w1*n[b,i]+w2*n[c,i]
def raster(parts,res=1024):
    P=np.zeros((res,res,3));N=np.zeros((res,res,3));I=np.full((res,res),-1,np.int16)
    for i,(v,n,t,uv) in enumerate(parts):
        M=np.zeros((res,res)); _ras(uv.astype(float),t,v.astype(float),n.astype(float),res,P,N,M); I[(M>0)&((I<0)|(M>=1))]=i
    return P,N,I
def grad(F,p,e):
    k=A([[1,-1,-1],[-1,-1,1],[-1,1,-1],[1,1,1]],float); g=np.zeros((len(p),3))
    for q in k: g+=F((p+q*e).T)[:,None]*q
    return g
def chunks(fn,p,n=250000): return np.concatenate([fn(p[i:i+n]) for i in range(0,len(p),n)]) if len(p) else np.zeros((0,))
def fill(img,mask):
    ix=distance_transform_edt(~mask,return_distances=False,return_indices=True); return img[ix[0],ix[1]]
def save(name,i,alb,nrm,m,mask,q=88):
    for k,im,r in(('a',alb,1024),('n',nrm*.5+.5,1024),('m',m,512)):
        I=Image.fromarray((np.clip(fill(im,mask),0,1)*255).astype('uint8')); 
        if r!=im.shape[0]: I=I.resize((r,r),Image.BOX)
        I.save(f'../tex/{name}{k}{i}.jpg',quality=q if k!='n' else 90,subsampling=0 if k=='n' else 2)
def pack(v,n,uv,w,b):   # 20-byte vertices
    nv=len(v); r=np.zeros((nv,20),np.uint8); r[:,0:6]=np.round(v*16000).astype('<i2').view(np.uint8).reshape(nv,6); r[:,6]=np.round(w*255); r[:,8:11]=np.round(n*127).astype(np.int8).view(np.uint8)
    r[:,12:16]=np.round(np.clip(uv,0,1)*65535).astype('<u2').view(np.uint8).reshape(nv,4); r[:,16:18]=b; return base64.b64encode(r.tobytes()).decode()
