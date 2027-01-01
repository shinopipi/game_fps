// The abandoned hospital: geometry, lights, doors, barricaded windows, navigation
const HW=54,FZ=34;                 // half size of the grounds (east-west), and the fence north-south
const cols=[],pcols=[];            // solid boxes [x0,x1,y0,y1,z0,z1]; pcols only stop the player (window gaps)
const sV=[],sI=[];let sN=0;
let wr=seeded(77);
const UVS=[1,1/3,1/4,1/2.44,1/1.4,1/1.6,1/3,1,2,1/.7,1/1.4,1,1/4,1/2.4,1/3.4,1/2.4,1/5,1,1/1.5,1,.5,2.2,.38];
const K={w:[1,1,1],white:[.90,.91,.88],cream:[.80,.77,.66],steel:[.62,.65,.67],dark:[.24,.25,.26],black:[.11,.11,.12],green:[.34,.47,.41],teal:[.30,.50,.50],wood:[.86,.80,.72],dwood:[.50,.42,.34],red:[.62,.16,.12],rust:[.55,.34,.24],sheet:[.78,.82,.80],blood:[.34,.05,.035],conc:[.78,.78,.75],brick:[.72,.66,.60],grass:[.85,.9,.8],bark:[.30,.26,.22],paper:[.85,.82,.70],blue:[.30,.42,.56]};
function col(x,y,z,sx,sy,sz){const c=[x-sx/2,x+sx/2,y,y+sy,z-sz/2,z+sz/2];cols.push(c);return c;}
// every free-standing box gets a small chamfer so its edges catch the light
const BVI=(()=>{const id=new Map(),K_=[];let n=0;for(let a=0;a<3;a++)for(const s of[-1,1])for(const u of[-1,1])for(const v of[-1,1]){const g=[0,0,0];g[a]=s;g[(a+1)%3]=u;g[(a+2)%3]=v;id.set(a+':'+g.join(),n++);K_.push([a,g]);}
  const T=[],G=(a,g)=>id.get(a+':'+g.join()),pos=i=>{const[a,g]=K_[i];return g.map((v,k)=>k===a?v*.5:v*.45);},tri=(a,c,d)=>{const A=pos(a),B=pos(c),C=pos(d),e=[0,1,2].map(k=>B[k]-A[k]),f=[0,1,2].map(k=>C[k]-A[k]),q=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];q[0]*(A[0]+B[0]+C[0])+q[1]*(A[1]+B[1]+C[1])+q[2]*(A[2]+B[2]+C[2])>=0?T.push(a,c,d):T.push(a,d,c);};
  for(let a=0;a<3;a++)for(const s of[-1,1]){const q=(u,v)=>{const g=[0,0,0];g[a]=s;g[(a+1)%3]=u;g[(a+2)%3]=v;return G(a,g);};tri(q(-1,-1),q(1,-1),q(1,1));tri(q(-1,-1),q(1,1),q(-1,1));}
  for(let e=0;e<3;e++){const a=(e+1)%3,c=(e+2)%3;for(const u of[-1,1])for(const v of[-1,1]){const g0=[0,0,0],g1=[0,0,0];g0[e]=-1;g1[e]=1;g0[a]=g1[a]=u;g0[c]=g1[c]=v;tri(G(a,g0),G(a,g1),G(c,g1));tri(G(a,g0),G(c,g1),G(c,g0));}}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const g=[x,y,z];tri(G(0,g),G(1,g),G(2,g));}return{K:K_,T};})();
const FUV=[[2,1],[0,2],[0,1]];
function box(x,y,z,sx,sy,sz,c,layer,o={}){ // x,z center, y bottom
  const j=o.flat?1:.93+wr()*.14,cr=c[0]*j,cg=c[1]*j,cb=c[2]*j,s=o.uv||UVS[layer],cy=y+sy/2,fl=layer===14||layer===18||layer===11?-1:1,ca=Math.cos(o.r||0),sa=Math.sin(o.r||0),mn=Math.min(sx,sy,sz),b=o.flat||layer===14||layer===15||layer===13||layer===11||mn<.02||Math.max(sx,sy,sz)>6?0:Math.min(.014,mn*.22),h=[sx/2,sy/2,sz/2];
  for(const[a,g]of BVI.K){const l=g.map((v,k)=>v*(k===a?h[k]:h[k]-b)),n=[0,0,0];n[a]=g[a];const q=[x+l[0],cy+l[1],z+l[2]],f=FUV[a];
    sV.push(x+l[0]*ca+l[2]*sa,cy+l[1],z-l[0]*sa+l[2]*ca,n[0]*ca+n[2]*sa,n[1],-n[0]*sa+n[2]*ca,q[f[0]]*s,q[f[1]]*s*(f[1]===1?fl:1),cr,cg,cb,layer);}
  const T=BVI.T,N=b?T.length:36;for(let i=0;i<N;i++)sI.push(sN+T[i]);sN+=24;
  if(!o.nc){if(o.r)col(x,y,z,Math.abs(sx*ca)+Math.abs(sz*sa),sy,Math.abs(sx*sa)+Math.abs(sz*ca));else col(x,y,z,sx,sy,sz);}}
function smesh(m,M,c,layer,uvs=1){const n=m.P.length/3;for(let i=0;i<n;i++){const p=mat.pt(M,m.P[i*3],m.P[i*3+1],m.P[i*3+2]),nx=m.N[i*3],ny=m.N[i*3+1],nz=m.N[i*3+2];
  let ax=M[0]*nx+M[4]*ny+M[8]*nz,ay=M[1]*nx+M[5]*ny+M[9]*nz,az=M[2]*nx+M[6]*ny+M[10]*nz;const l=Math.hypot(ax,ay,az)||1;
  sV.push(p[0],p[1],p[2],ax/l,ay/l,az/l,m.U[i*2]*uvs,m.U[i*2+1]*uvs,c[0],c[1],c[2],layer);}for(const i of m.I)sI.push(sN+i);sN+=n;}
const cyl=(x,y,z,d,h,c,l=10)=>smesh(mCyl,sc(mat.T(x,y+h/2,z),d,h,d),c,l,2);
function sign(x,y,z,nx,nz,w,h,cell,c=[1,1,1]){const rx_=nz,rz_=-nx,u=(cell%2)/2,v=(cell>>1)/16;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])sV.push(x+rx_*a*w/2,y+b*h/2,z+rz_*a*w/2,nx,0,nz,u+(a>0?.498:.002),v+(b<0?.0618:.0007),c[0],c[1],c[2],19);sI.push(sN,sN+1,sN+2,sN,sN+2,sN+3);sN+=4;}
/* lights: x,y,z, range, colour, room bounds, k: 0 always on, 1 needs power, 2 flickers */
const LIT=[];
function light(x,y,z,r,c,b,k=0){LIT.push({x,y,z,r,c:c.map(v=>v*1.25),b,k,ph:wr()*99});}
const WH=3.4,WT=.3,doors=[],wins=[];
function wall(axis,f,a0,a1,ops=[],o={}){const h=o.h||WH,ly=o.l??14,cc=o.c||K.w;let cur=a0;ops=ops.slice().sort((p,q)=>p[0]-q[0]);
  const seg=(a,b,y0,y1)=>{if(b-a<.01||y1-y0<.01)return;if(o.mono){const m=(a+b)/2,l=b-a,q={uv:o.uv||1/3.4,flat:true};if(axis==='x')box(m,y0,f,l,y1-y0,WT,cc,ly,q);else box(f,y0,m,WT,y1-y0,l,cc,ly,q);return;}if(y1>WH+.01&&y0<WH-.01){seg(a,b,y0,WH);seg(a,b,WH,y1);return;}const m=(a+b)/2,l=b-a,up=y0>=WH-.01,C=up?[.78,.74,.62]:cc,Y=up?1:ly;if(axis==='x')box(m,y0,f,l,y1-y0,WT,C,Y,{uv:up?.2:ly===11?1/3.4:0,flat:up});else box(f,y0,m,WT,y1-y0,l,C,Y,{uv:up?.2:ly===11?1/3.4:0,flat:up});};
  const trim=(m,y,l,hh,t,c)=>{if(axis==='x')box(m,y,f,l,hh,t,c,10,{nc:1});else box(f,y,m,t,hh,l,c,10,{nc:1});};
  for(const[a,b,k,info]of ops){seg(cur,a,0,h);const m=(a+b)/2;
    if(k==='win'){seg(a,b,0,.85);seg(a,b,2.35,h);trim(m,.82,b-a+.2,.07,.44,K.cream);trim(m,2.33,b-a+.2,.1,.4,K.cream);trim(a,.85,.1,1.5,.38,K.cream);trim(b,.85,.1,1.5,.38,K.cream);
      const x=axis==='x'?m:f,z=axis==='x'?f:m;pcols.push(axis==='x'?[a,b,0,WH,f-.15,f+.15]:[f-.15,f+.15,0,WH,a,b]);wins.push({id:wins.length,x,z,axis,nx:info[0],nz:info[1],boards:6,tear:0,seed:wr()*99,bt:[]});}
    else{seg(a,b,2.35,h);if(h<2.4)continue;trim(m,2.33,b-a+.16,.1,.42,FRM);trim(a,0,.12,2.36,.4,FRM);trim(b,0,.12,2.36,.4,FRM);
      if(k==='door')doors.push({id:doors.length,x:axis==='x'?m:f,z:axis==='x'?f:m,axis,a,b,cost:info,open:false,t:0,c:col(axis==='x'?m:f,0,axis==='x'?f:m,axis==='x'?b-a:WT,2.35,axis==='x'?WT:b-a)});}
    cur=b;}
  seg(cur,a1,0,h);
  if(NOSK)return;  // skirting
  let c2=a0;for(const[a,b,k]of ops){if(k!=='win'){trim((c2+a)/2,0,a-c2,.12,.36,K.dwood);c2=b;}}trim((c2+a1)/2,0,a1-c2,.12,.36,K.dwood);}
/* smooth shapes */
const mC20=mkCyl(20),mS2=mkSph(18,12);
function grid(nu,nv,fn,c,ly,uvs=1,two=0){const P=[],N=[],U=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=fn(u,v),e=.004,a=fn(u+e,v),b=fn(u,v+e),x=a.map((q,k)=>q-p[k]),y=b.map((q,k)=>q-p[k]);let n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];const l=Math.hypot(...n)||1;n=n.map(q=>-q/l);P.push(...p);N.push(...n);U.push(u*uvs,v*uvs);}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*(nu+1)+i,t=k+nu+1;I.push(k,t,k+1,t,t+1,k+1);if(two)I.push(k,k+1,t,t,k+1,t+1);}smesh({P,N,U,I},mat.id(),c,ly,1);}
const pw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
function soft(x,y,z,sx,sy,sz,c,ly,o={}){const e=o.e||.28,ca=Math.cos(o.r||0),sa=Math.sin(o.r||0),w=o.w||0;grid(o.n||18,o.m||10,(u,v)=>{const a=-u*TAU,b=(v-.5)*Math.PI,lx=pw(Math.cos(a),e)*pw(Math.cos(b),e)*sx/2,lz=pw(Math.sin(a),e)*pw(Math.cos(b),e)*sz/2,ly_=pw(Math.sin(b),e)*sy/2+w*Math.sin(lx*17+x*3)*Math.cos(lz*13+z*5);return[x+lx*ca+lz*sa,y+sy/2+ly_,z-lx*sa+lz*ca];},c,ly,o.uv||1.2);}
function tube(pts,d,c=K.steel,ly=10){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],v=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...v);if(l<1e-4)continue;const y=v.map(q=>q/l),t=Math.abs(y[1])>.9?[1,0,0]:[0,1,0];let X=[y[1]*t[2]-y[2]*t[1],y[2]*t[0]-y[0]*t[2],y[0]*t[1]-y[1]*t[0]];const k=Math.hypot(...X);X=X.map(q=>q/k);const Z=[X[1]*y[2]-X[2]*y[1],X[2]*y[0]-X[0]*y[2],X[0]*y[1]-X[1]*y[0]];
    smesh(mT8,new Float32Array([X[0]*d,X[1]*d,X[2]*d,0,y[0]*l,y[1]*l,y[2]*l,0,Z[0]*d,Z[1]*d,Z[2]*d,0,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,1]),c,ly,1);if(i<pts.length-1)smesh(mS6,sc(mat.T(...b),d,d,d),c,ly,1);}}
const mT8=mkCyl(8),mS6=mkSph(8,6);
const loc=(x,z,r)=>(a,y,b)=>[x+a*Math.cos(r)+b*Math.sin(r),y,z-a*Math.sin(r)+b*Math.cos(r)];
function ring(x,y,z,R,d,r,c,ly=10){const L=loc(x,z,r);grid(26,8,(u,v)=>{const a=u*TAU,b=-v*TAU,q=R+Math.cos(b)*d;return L(Math.sin(b)*d,y+Math.sin(a)*q,Math.cos(a)*q);},c,ly,4);}
function ceilLamp(x,z,b,k=1,c=[1,.95,.82],p=1,H=WH){box(x,H-.05,z,1.62,.05,.42,K.steel,10,{nc:1});for(const d of[-.2,.2])box(x,H-.10,z+d,1.6,.06,.03,K.steel,10,{nc:1,r:0});for(const d of[-.79,.79])box(x+d,H-.10,z,.03,.06,.4,K.steel,10,{nc:1});LAMPS.push({x,y:H-.085,z,k,c,tb:1});light(x,H-.55,z,H>4?15:12,c.map(v=>v*(H>4?5:2.9)*p),b,k);}
const LAMPS=[];
function wheelset(L,ps){for(const[a,b]of ps){const p=L(a,.05,b);smesh(mC20,sc(rz(ry(mat.T(p[0],p[1],p[2]),wr()*3),Math.PI/2),.10,.03,.10),K.black,10);tube([L(a,.06,b),L(a,.15,b)],.022);}}
function blanket(L,y,w,l,z0,c,sd){grid(16,18,(u,v)=>{const a=(u-.5)*w*1.34,b=(v-.5)*l,ov=Math.max(0,Math.abs(a)-w/2),n=Math.sin(a*9+sd)*Math.cos(b*6+sd*2)*.014+Math.sin(a*21+b*13+sd)*.008;return L(Math.sign(a)*(Math.min(Math.abs(a),w/2)+ov*.12+Math.sin(b*11+sd)*.014*(ov>0?1:0)),y+n-ov*.95-(ov>0?0:0),z0-b);},c,18,1.1,1);}
function bed(x,z,r=0,mess=0,S=1){const L=loc(x,z,r),sd=wr()*9,bl=[K.sheet,K.blue,K.teal,K.cream][wr()*4|0];
  for(const s of[-1,1])tube([L(s*.44*S,.48,-.98*S),L(s*.44*S,.48,.98*S)],.036);for(const e of[-1,1]){tube([L(-.44*S,.15,e*.97*S),L(-.44*S,e<0?1.0:.82,e*.99*S),L(-.36*S,e<0?1.07:.88,e*.99*S),L(.36*S,e<0?1.07:.88,e*.99*S),L(.44*S,e<0?1.0:.82,e*.99*S),L(.44*S,.15,e*.97*S)],.036);for(let i=-2;i<=2;i++)tube([L(i*.14*S,.48,e*.985*S),L(i*.14*S,e<0?1.06:.87,e*.99*S)],.018);}
  tube([L(-.44*S,.25,-.8*S),L(.44*S,.25,.8*S)],.022);tube([L(.44*S,.25,-.8*S),L(-.44*S,.25,.8*S)],.022);wheelset(L,[[-.44*S,-.97*S],[.44*S,-.97*S],[-.44*S,.97*S],[.44*S,.97*S]]);
  soft(x,.49,z,.90*S,.17,1.94*S,K.white,18,{r,e:.16,uv:2,w:.004});const p=L(.02,0,-.70*S);soft(p[0],.64,p[2],.58*S,.15,.38*S,K.white,18,{r:r+(wr()-.5)*.4,e:.62,uv:1,w:.006});
  if(mess){const q=L(.16,0,.5);soft(q[0],.62,q[2],.8*S,.16,.75*S,bl,18,{r:r+.5,e:.75,uv:1.3,w:.045,n:24,m:14});}else blanket(L,.668,.90*S,1.25*S,.30*S,bl,sd);
  const c=Math.abs(Math.cos(r))>.5;col(x,0,z,c?.95*S:2*S,.66,c?2*S:.95*S);}
function ivStand(x,z){for(let i=0;i<5;i++){const a=i*1.257;tube([[x,.10,z],[x+Math.cos(a)*.26,.05,z+Math.sin(a)*.26]],.022);}tube([[x,.08,z],[x,1.85,z]],.022);tube([[x-.14,1.80,z],[x,1.88,z],[x+.14,1.80,z]],.014);soft(x+.13,1.50,z,.13,.24,.05,[.75,.72,.60],10,{e:.6});tube([[x+.13,1.50,z],[x+.10,1.1,z+.05],[x+.16,.8,z+.12],[x+.05,.72,z+.3]],.008,K.cream);}
function wheelchair(x,z,r){const L=loc(x,z,r);for(const s of[-1,1]){ring(...[L(s*.29,.31,.06)].map(p=>p)[0],.29,.016,r,K.black);ring(...L(s*.33,.31,.06),.25,.008,r,K.steel);for(let i=0;i<8;i++){const a=i*.785;tube([L(s*.29,.31,.06),L(s*.29,.31+Math.sin(a)*.28,.06+Math.cos(a)*.28)],.005);}tube([L(s*.24,.95,.28),L(s*.24,.9,.22),L(s*.24,.48,.20),L(s*.24,.48,-.24),L(s*.24,.16,-.34),L(s*.20,.12,-.46)],.024);tube([L(s*.24,.70,.20),L(s*.24,.70,-.14),L(s*.24,.48,-.18)],.022);ring(...L(s*.25,.09,-.24),.075,.014,r,K.black);}
  const p=L(0,0,-.02),b=L(0,0,.21);soft(p[0],.465,p[2],.46,.05,.44,K.black,8,{r,e:.3,uv:2});soft(b[0],.52,b[2],.46,.42,.05,K.black,8,{r,e:.3,uv:2});col(x,0,z,.7,.55,.7);}
function monitor(x,z,r){const L=loc(x,z,r);for(const s of[-1,1]){tube([L(s*.2,.06,-.18),L(s*.2,1.0,-.18)],.022);tube([L(s*.2,.06,.18),L(s*.2,1.0,.18)],.022);}wheelset(L,[[-.2,-.18],[.2,-.18],[-.2,.18],[.2,.18]]);for(const y of[.3,1.0])box(x,y,z,.46,.03,.44,K.steel,10,{nc:1,r});box(x,1.04,z,.40,.32,.30,K.cream,10,{nc:1,r});const f=L(0,0,.152);box(f[0],1.09,f[2],.32,.21,.012,K.black,0,{nc:1,r});for(let i=0;i<4;i++){const q=L(-.12+i*.08,0,.158);box(q[0],1.055,q[2],.025,.02,.012,K.dark,10,{nc:1,r});}box(x,.34,z,.36,.24,.3,K.white,10,{nc:1,r});col(x,0,z,.5,1.3,.5);tube([L(.1,1.1,-.15),L(.2,.9,-.3),L(.15,.2,-.34),L(.4,.01,-.5)],.014,K.black);}
function cabinet(x,z,sx,sz,h=1.9,c=K.white){box(x,0,z,sx,h,sz,c,10);const f=sz<sx,s=f?(z>0?-1:1):(x>0?-1:1);for(const d of[-1,1])for(let k=0;k<3;k++){const y=.08+k*h/3.1,H=h/3.35;if(f){box(x+d*sx*.245,y,z+s*(sz/2+.006),sx*.46,H,.022,c,10,{nc:1});box(x+d*sx*.06,y+H*.45,z+s*(sz/2+.03),.02,.12,.02,K.steel,0,{nc:1});}else{box(x+s*(sx/2+.006),y,z+d*sz*.245,.022,H,sz*.46,c,10,{nc:1});box(x+s*(sx/2+.03),y+H*.45,z+d*sz*.06,.02,.12,.02,K.steel,0,{nc:1});}}}
function shelf(x,z,len,ax='z'){const X=ax==='x',B=(d,y,l,h,w,c,ly,o)=>X?box(x+d,y,z,l,h,w,c,ly,o):box(x,y,z+d,w,h,l,c,ly,o);
  for(const d of[-len/2,0,len/2])for(const e of[-.23,.23])tube(X?[[x+d,0,z+e],[x+d,2.1,z+e]]:[[x+e,0,z+d],[x+e,2.1,z+d]],.032);
  for(const y of[.1,.6,1.1,1.6,2.05]){B(0,y,len,.03,.5,K.steel,10,{nc:1});if(y<2)for(let k=-len/2+.12;k<len/2-.08;k+=.12+wr()*.14){if(wr()<.72){const q=wr(),c=[K.white,K.cream,K.rust,K.teal,K.blue,K.paper][wr()*6|0],o=(wr()-.5)*.22;if(q<.55){const d=.055+wr()*.05,h=.10+wr()*.13,px=X?x+k:x+o,pz=X?z+o:z+k;smesh(mT8,sc(mat.T(px,y+.03+h/2,pz),d,h,d),c,10,1);smesh(mT8,sc(mat.T(px,y+.045+h,pz),d*.6,.035,d*.6),K.white,10,1);}else B(k,y+.03,.09+wr()*.1,.07+wr()*.16,.12+wr()*.2,c,10,{nc:1});}}}
  col(x,0,z,X?len:.52,2.1,X?.52:len);}
function bench(x,z,r=0){const L=loc(x,z,r),c=Math.abs(Math.cos(r))>.5;for(let i=0;i<4;i++){const a=(i-1.5)*.5,p=L(a,0,0),b=L(a,0,-.235);soft(p[0],.40,p[2],.46,.055,.46,K.teal,10,{r,e:.35});soft(b[0],.46,b[2],.46,.40,.05,K.teal,10,{r,e:.35});}tube([L(-1,.39,0),L(1,.39,0)],.05);for(const d of[-.72,.72])tube([L(d,.03,-.26),L(d,.36,0),L(d,.03,.26)],.034);col(x,0,z,c?2:.55,.5,c?.55:2);}
function table(x,z,r=0){const L=loc(x,z,r);box(x,.72,z,1.5,.045,.8,K.cream,10,{nc:1,r});for(const a of[-.66,.66])for(const b of[-.32,.32])tube([L(a,0,b),L(a,.72,b)],.036);tube([L(-.66,.64,-.32),L(.66,.64,-.32)],.022);tube([L(-.66,.64,.32),L(.66,.64,.32)],.022);col(x,0,z,1.5,.77,1);}
function chair(x,z,r=0,fall=0){const M=fall?rx(ry(mat.T(x,.22,z),r),-1.55):ry(mat.T(x,0,z),r),L=(a,y,b)=>mat.pt(M,a,y-(fall?.2:0),b);for(const s of[-1,1]){tube([L(s*.19,.01,-.20),L(s*.19,.44,-.18),L(s*.19,.45,.18),L(s*.19,.01,.20)],.024);tube([L(s*.19,.45,-.18),L(s*.18,.84,-.25)],.024);}
  for(const[a,b,w]of[[0,1,0]])grid(8,8,(u,v)=>L((u-.5)*.42,.47+Math.pow(Math.abs(u-.5)*2,2)*.012,(.5-v)*.42),K.teal,10,1,1);grid(8,6,(u,v)=>L((.5-u)*.42*(1-.15*v),.62+v*.24,-.215-v*.05+Math.pow(Math.abs(u-.5)*2,2)*.03),K.teal,10,1,1);}
function crate(x,z,s=1,y=0){box(x,y,z,s,s,s,K.wood,4,{uv:1/s});}
function radiator(x,z,ax){for(let i=0;i<14;i++){const d=(i-6.5)*.085;soft(ax==='x'?x+d:x,.12,ax==='x'?z:z+d,ax==='x'?.07:.11,.58,ax==='x'?.11:.07,K.cream,10,{e:.5,n:8,m:6});}}
function duct(ax,f,a,b,y=3.02){const m=(a+b)/2,l=b-a;if(ax==='x'){box(m,y,f,l,.34,.5,K.steel,10,{nc:1});for(let i=a+.6;i<b;i+=1.2)box(i,y-.015,f,.05,.37,.53,K.steel,10,{nc:1});}else{box(f,y,m,.5,.34,l,K.steel,10,{nc:1});for(let i=a+.6;i<b;i+=1.2)box(f,y-.015,i,.53,.37,.05,K.steel,10,{nc:1});}}
function brokenTile(x,z){box(x,WH-.015,z,1.1,.012,1.1,K.black,0,{nc:1,flat:1});for(let i=0;i<3;i++){const a=wr()*6,l=.3+wr()*.8;tube([[x+Math.cos(a)*.3,WH,z+Math.sin(a)*.3],[x+Math.cos(a)*.34,WH-l*.6,z+Math.sin(a)*.34],[x+Math.cos(a)*.22,WH-l,z+Math.sin(a)*.25]],.014,i?K.black:K.red);}
  for(let i=0;i<4;i++)box(x+(wr()-.5)*1.3,0,z+(wr()-.5)*1.3,.2+wr()*.4,.025,.2+wr()*.3,K.cream,15,{nc:1,r:wr()*3});}
function board(x,z,nx,nz){const X=nz!==0;box(x+nx*.02,1.25,z+nz*.02,X?1.5:.04,.95,X?.04:1.5,K.dwood,4,{nc:1,uv:.7});for(let i=0;i<9;i++){const a=(wr()-.5)*1.2,y=1.34+wr()*.55;box(x+nx*.046+(X?a:0),y,z+nz*.046+(X?0:a),X?.2:.006,.27,X?.006:.2,wr()<.3?K.sheet:K.paper,10,{nc:1,flat:1});}}
function rail(ax,f,a,b,s){const p=f+s*.09;tube(ax==='x'?[[a,.95,p],[b,.95,p]]:[[p,.95,a],[p,.95,b]],.05,K.dwood);for(let i=a+.3;i<b;i+=1.5)tube(ax==='x'?[[i,.95,p],[i,.90,f]]:[[p,.95,i],[f,.90,i]],.022);}
function prof(x,z,r,pts,w,c,ly,y0=0,o={}){ // side profile (length,height) extruded across w, rounded edges
  const L=loc(x,z,r),n=pts.length,P=[],N=[],U=[],I=[];let k=0;const b=o.b||.05,cx=pts.reduce((a,p)=>a+p[0],0)/n,cy=pts.reduce((a,p)=>a+p[1],0)/n,rot=(a,h,d)=>{const q=L(d,0,a);return[q[0],h,q[2]];};
  for(let i=0;i<n;i++){const A=pts[i],B=pts[(i+1)%n],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nn=rot((B[1]-A[1])/l,-(B[0]-A[0])/l,0),o0=rot(0,0,0),nv=[nn[0]-o0[0],nn[1],nn[2]-o0[2]];for(const[p,s]of[[A,-1],[A,1],[B,1],[B,-1]]){P.push(...rot(p[0],y0+p[1],s*(w/2-b)));N.push(...nv);U.push(p[0]*.5,s*.5);}I.push(k,k+1,k+2,k,k+2,k+3);k+=4;}
  for(const s of[-1,1]){const a0=k,q=rot(0,0,s),o0=rot(0,0,0),nv=[q[0]-o0[0],0,q[2]-o0[2]];P.push(...rot(cx,y0+cy,s*w/2));N.push(...nv);U.push(cx*.5,cy*.5);k++;for(let i=0;i<=n;i++){const p=pts[i%n],l=Math.hypot(p[0]-cx,p[1]-cy),f=1-b/l;P.push(...rot(cx+(p[0]-cx)*f,y0+cy+(p[1]-cy)*f,s*w/2));N.push(...nv);U.push(p[0]*.5,p[1]*.5);k++;}for(let i=0;i<n;i++)s>0?I.push(a0,a0+1+i,a0+2+i):I.push(a0,a0+2+i,a0+1+i);
    for(let i=0;i<n;i++){const A=pts[i],B=pts[(i+1)%n],g=a=>{const l=Math.hypot(a[0]-cx,a[1]-cy),f=1-b/l;return rot(cx+(a[0]-cx)*f,y0+cy+(a[1]-cy)*f,s*w/2);};P.push(...rot(A[0],y0+A[1],s*(w/2-b)),...rot(B[0],y0+B[1],s*(w/2-b)),...g(B),...g(A));const l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,t=rot((B[1]-A[1])/l,-(B[0]-A[0])/l,0),m=[(t[0]-o0[0]+nv[0])*.7,t[1]*.7,(t[2]-o0[2]+nv[2])*.7];for(let e=0;e<4;e++){N.push(...m);U.push(0,0);}s>0?I.push(k,k+1,k+2,k,k+2,k+3):I.push(k,k+2,k+1,k,k+3,k+2);k+=4;}}
  const T=[];for(let i=0;i<I.length;i+=3){const q=j=>[P[I[i+j]*3],P[I[i+j]*3+1],P[I[i+j]*3+2]],a=q(0),e=q(1).map((v,j)=>v-a[j]),f=q(2).map((v,j)=>v-a[j]),c_=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],m=I[i]*3;(c_[0]*N[m]+c_[1]*N[m+1]+c_[2]*N[m+2]>=0)?T.push(I[i],I[i+1],I[i+2]):T.push(I[i],I[i+2],I[i+1]);}
  smesh({P,N,U,I:T},mat.id(),c,ly,1);}
function car(x,z,r,c,van=0){const L=loc(x,z,r),gl_=[.16,.18,.20];
  if(van){prof(x,z,r,[[-2.6,.38],[2.5,.38],[2.55,1.0],[2.35,1.15],[1.75,1.95],[1.6,2.25],[-2.55,2.3],[-2.62,1.9]],1.95,c,20,0,{b:.09});prof(x,z,r,[[1.0,1.15],[2.22,1.2],[1.72,1.88],[1.0,1.95]],1.97,gl_,20,0,{b:.03});}
  else{prof(x,z,r,[[-2.1,.34],[2.05,.34],[2.16,.55],[2.12,.72],[1.95,.80],[.95,.92],[-1.75,.95],[-2.12,.86],[-2.16,.6]],1.72,c,20,0,{b:.10});prof(x,z,r,[[-1.62,.90],[1.02,.88],[.30,1.38],[.0,1.45],[-1.05,1.44],[-1.35,1.36]],1.46,c,20,0,{b:.13});prof(x,z,r,[[-1.02,.94],[.84,.93],[.24,1.33],[-.98,1.36]],1.475,gl_,20,0,{b:.02});}
  const f=van?2.56:2.14,w=van?.74:.64;for(const s of[-1,1]){const h=L(s*w,0,f-.05),t=L(s*w,0,-(van?2.6:2.12));soft(h[0],van?.72:.56,h[2],.34,.16,.10,[.85,.86,.82],0,{r,e:.5});soft(t[0],van?.8:.66,t[2],.26,.16,.08,[.4,.03,.02],0,{r,e:.5});for(const a of[van?-1.6:-1.32,van?1.65:1.30]){const p=L(s*(van?.88:.77),.33,a);smesh(mC20,sc(rz(ry(mat.T(...p),r),Math.PI/2),.66,.22,.66),K.black,8,2);const q=L(s*(van?.995:.885),.33,a);smesh(mC20,sc(rz(ry(mat.T(...q),r),Math.PI/2),.40,.012,.40),K.steel,10);for(let i=0;i<5;i++){const an=i*1.257,e=L(s*(van?1.0:.89),.33+Math.sin(an)*.17,a+Math.cos(an)*.17),o=L(s*(van?1.0:.89),.33,a);tube([o,e],.035);}}}
  {const W_=van?.985:.868,Y=van?1.0:.62;for(const s of[-1,1]){for(const q of van?[.95,-.35,-1.5]:[.78,-.28,-1.15]){const e=L(s*W_,0,q);box(e[0],.42,e[2],.012,van?1.5:.46,.014,[.12,.12,.12],20,{nc:1,r});}for(const q of van?[.1,-.65]:[.0,-.95]){const e=L(s*(W_+.01),0,q);box(e[0],Y+.12,e[2],.03,.03,.17,[.3,.3,.3],20,{nc:1,r});}
    const m=L(s*(W_+.10),0,van?1.62:.72);soft(m[0],van?1.45:.92,m[2],.20,.15,.10,K.dark,20,{r,e:.5});const sk=L(s*(W_-.02),0,0);box(sk[0],.30,sk[2],.06,.10,van?2.6:1.9,K.black,20,{nc:1,r});for(const a of[van?-1.6:-1.32,van?1.65:1.30]){const e=[];for(let i=0;i<=10;i++){const t=i/10*Math.PI;e.push(L(s*(W_-.005),.33+Math.sin(t)*.40,a+Math.cos(t)*.40));}tube(e,.05,K.black,6);}}
    const p=L(0,0,-(van?2.63:2.17));box(p[0],van?.55:.52,p[2],.34,.17,.02,[.92,.92,.88],20,{nc:1,r});const rb=L(0,0,-(van?2.6:2.13));box(rb[0],.36,rb[2],1.5,.13,.10,K.black,20,{nc:1,r});}
  const b1=L(0,0,f-.01);box(b1[0],.36,b1[2],1.5,.13,.10,K.black,10,{nc:1,r});const c_=Math.abs(Math.cos(r))>.7,l=van?5.2:4.3;if(van)col(x,0,z,c_?1.95:l,2.3,c_?l:1.95);else{col(x,0,z,c_?1.72:l,.93,c_?l:1.72);const q=L(0,0,-.35);col(q[0],0,q[2],c_?1.5:1.9,1.45,c_?1.9:1.5);}}
function pew(x,z){const o={nc:1};box(x,.43,z,3.4,.045,.42,K.dwood,4,{nc:1,uv:.5});box(x,.47,z+.22,3.4,.48,.04,K.dwood,4,{nc:1,uv:.5});box(x,.93,z+.22,3.4,.05,.09,K.dwood,4,o);for(const d of[-1.68,0,1.68])box(x+d,0,z+.03,.055,.92,.48,K.dwood,4,{nc:1,uv:.7});col(x,0,z+.05,3.4,.95,.5);}
function pipe(axis,f,a,b,y,d=.12,c=K.rust){const m=(a+b)/2,l=b-a;smesh(mCyl,axis==='x'?sc(rz(mat.T(m,y,f),Math.PI/2),d,l,d):sc(rx(mat.T(f,y,m),Math.PI/2),d,l,d),c,10,2);}
function debris(x,z,n,R){for(let i=0;i<n;i++){const a=wr()*TAU,r=Math.sqrt(wr())*R,s=.05+wr()*.16;box(x+Math.cos(a)*r,0,z+Math.sin(a)*r,s*(1+wr()*2),s*.5,s,wr()<.5?K.conc:wr()<.5?K.paper:K.dwood,1,{nc:1,r:wr()*3});}}
function papers(x,z,n,R){for(let i=0;i<n;i++)box(x+(wr()-.5)*R*2,.004+i*.0004,z+(wr()-.5)*R*2,.21,.004,.29,K.paper,10,{nc:1,r:wr()*6});}
function curtain(x,z,l,ax='z'){const sd=wr()*9,Q=(d,y,o)=>ax==='z'?[x+o,y,z+d]:[x+d,y,z+o];tube([Q(-l/2-.15,2.22,0),Q(l/2+.15,2.22,0)],.034);for(const e of[-1,1])tube([Q(e*(l/2+.1),2.22,0),Q(e*(l/2+.1),WH,0)],.02);
  grid(70,8,(u,v)=>{const d=(u-.5)*l,h=.32+.05*Math.sin(d*5+sd)+(1-v)*(1.88-.05*Math.sin(d*5+sd)),k=.035+.03*v;return Q(d,h,Math.sin(u*l*13+sd+Math.sin(v*3+u*9)*.4)*k+Math.sin(u*l*31+sd)*.008);},K.sheet,18,1.6,1);}
const RM={A:[-9.5,9.5,8.5,20.5],B:[-27.5,-9.5,8.5,20.5],C:[9.5,27.5,8.5,20.5],D:[-27.5,-9.5,-8.5,8.5],E:[9.5,27.5,-8.5,8.5],F:[-27.5,-.5,-23.5,-8.5],G:[-.5,27.5,-23.5,-8.5],H:[-9.5,9.5,-8.5,8.5],W:[-47.5,-27.5,-3.5,20.5],V:[-47.5,-27.5,-23.5,-3.5],R:[27.5,47.5,2.5,20.5],Q:[27.5,47.5,-23.5,2.5],O:[-90,90,-90,90]};
const roomOf=(x,z)=>{for(const k in RM){const r=RM[k];if(x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])return r;}return RM.O;};
const HWALLS=[{id:'sg',x:9.33,z:17.4,nx:-1,nz:0,cost:500,cell:11},{id:'smg',x:-9.33,z:17.4,nx:1,nz:0,cost:1000,cell:10},{id:'ar',x:-27.33,z:-2.6,nx:1,nz:0,cost:1500,cell:12},{id:'sr',x:27.33,z:4.6,nx:-1,nz:0,cost:1250,cell:13},{id:'lmg',x:-27.33,z:-12.5,nx:1,nz:0,cost:2250,cell:14}];
const WALLS=[];
const PERKS={tough:{n:'タフネス',d:'体力が2倍',cost:2500,x:28.1,z:16.6,nx:1,nz:0,c:[1,.32,.2],cell:15},rel:{n:'クイックリロード',d:'装填が2倍速',cost:3000,x:-28.1,z:10.6,nx:-1,nz:0,c:[.3,1,.35],cell:16},rapid:{n:'ラピッドファイア',d:'連射速度アップ',cost:2000,x:14.6,z:-22.9,nx:0,nz:1,c:[1,.7,.15],cell:17},rev:{n:'セカンドチャンス',d:'倒れても一度だけ復活',cost:500,x:-6.4,z:9.2,nx:0,nz:1,c:[.25,.7,1],cell:18}};
const POWER={x:27.28,z:-12,nx:-1,nz:0},UPG={x:-8,z:-22.8,nx:0,nz:1,cost:5000},MBOX={x:6.2,z:-5.6,nx:0,nz:1,cost:950,st:0,t:0,id:null};
const zCols=[],ZR=[];let zA=[0,0,0,0];
const zEnd=()=>{ZR.push([zA[0],sI.length]);zCols.push(...cols.slice(zA[1]));for(const[a,i]of[[LIT,2],[LAMPS,3]])for(let k=zA[i];k<a.length;k++)a[k].zo=true;},zBeg=()=>{zA=[sI.length,cols.length,LIT.length,LAMPS.length];};   // things only the zombie mode uses
function buildHospital(){
  /* ground */
  box(0,-1,0,300,1,300,K.grass,16,{nc:1,flat:1});
  box(0,0,28.4,104,.012,7,[.75,.75,.78],2,{nc:1,flat:1,uv:.22});for(const q of[-50.6,50.6])box(q,0,0,4.4,.010,62,[.75,.75,.78],2,{nc:1,flat:1,uv:.22});for(let i=-48;i<50;i+=5)box(i,.012,28.4,2.4,.004,.14,K.white,10,{nc:1,flat:1});
  for(const k of['A','B','C','D','E','F','G','W','V','R','Q']){const q=RM[k],pk=k==='Q';box((q[0]+q[1])/2,0,(q[2]+q[3])/2,q[1]-q[0],.012,q[3]-q[2],k==='W'?[.9,.80,.70]:K.w,pk?12:13,{nc:1,flat:1,uv:pk?.25:1/2.3});
    const H=k==='W'?6:WH;box((q[0]+q[1])/2,H,(q[2]+q[3])/2,q[1]-q[0],.35,q[3]-q[2],[.8,.8,.78],pk?1:15,{flat:1});}
  box(0,0,0,4.6,.014,17,K.conc,1,{nc:1,flat:1});box(0,.001,0,19,.016,3,K.conc,1,{nc:1,flat:1});
  /* outer walls */
  const WN=(a,n)=>[a-1,a+1,'win',n];
  wall('x',20.5,-27.5,47.5,[WN(-19,[0,1]),WN(-6,[0,1]),WN(6,[0,1]),WN(19,[0,1]),WN(37,[0,1])]);wall('x',20.5,-47.5,-27.5,[WN(-37,[0,1])],{h:6});
  wall('x',-23.5,-47.5,47.5,[WN(-37,[0,-1]),WN(-15,[0,-1]),WN(13,[0,-1]),WN(37,[0,-1])]);
  wall('z',-47.5,-23.5,-3.5,[WN(-13,[-1,0])]);wall('z',-47.5,-3.5,20.5,[WN(9,[-1,0])],{h:6});
  wall('z',47.5,-23.5,20.5,[WN(-17,[1,0]),WN(-7,[1,0]),WN(11,[1,0])]);
  /* inner walls */
  wall('z',-9.5,8.5,20.5,[[12,14,'door',750]]);wall('z',9.5,8.5,20.5,[[12,14,'door',750]]);
  wall('x',8.5,-27.5,27.5,[[-20,-18,'door',1000],[-1,1,'door',1000],[18,20,'door',1000]]);
  wall('z',-9.5,-8.5,8.5,[[-1,1,'door',1000]]);wall('z',9.5,-8.5,8.5,[[-1,1,'door',1000]]);
  wall('x',-8.5,-27.5,27.5,[[-20,-18,'door',1250],[-6,-4,'door',1250],[18,20,'door',1250]]);
  wall('z',-.5,-23.5,-8.5,[[-17,-15,'gap']]);
  wall('z',-27.5,-3.5,20.5,[[2,4,'door',1250],[13,15,'door',1250]],{h:6});wall('z',-27.5,-23.5,-3.5,[[-17,-15,'door',1250]]);wall('x',-3.5,-47.5,-27.5,[[-39,-37,'door',1000]],{h:6});
  wall('z',27.5,-23.5,20.5,[[-17,-15,'door',1250],[-4,-2,'door',1250],[13,15,'door',1250]]);wall('x',2.5,27.5,47.5,[[36,38,'door',1000]]);
  // courtyard windows are bricked up; facade dressing
  for(const x of[-6.5,6.5])for(const s of[-1,1]){box(x,1,s*8.32,1.8,1.3,.06,K.brick,5,{nc:1});}
  for(const z of[-5.5,5.5])for(const s of[-1,1])box(s*9.32,1,z,.06,1.3,1.8,K.brick,5,{nc:1});
  /* second storey silhouette */
  for(const[x,z,sx,sz]of[[0,14.5,55,12],[-18.5,0,18,17],[18.5,0,18,17],[-10,-16,75,15],[37.5,-1.5,20,44]]){box(x,3.75,z,sx,3.3,sz,[.62,.62,.58],14,{nc:1,flat:1,uv:1/3.4});box(x,7.05,z,sx+.5,.3,sz+.5,K.conc,1,{nc:1});}
  for(const x of[-24,-18,-12,-6,0,6,12,18,24])for(const z of[20.55,-23.55])box(x,4.5,z,1.5,1.7,.06,K.black,10,{nc:1});
  for(const z of[-5,0,5])for(const s of[-1,1]){box(s*9.45,4.5,z,.06,1.7,1.5,K.black,10,{nc:1});}for(const x of[-5,0,5])for(const s of[-1,1])box(x,4.5,s*8.45,1.5,1.7,.06,K.black,10,{nc:1});
  box(0,7.3,20.9,1.1,3.2,.12,K.red,10,{nc:1});box(0,8.35,20.92,3.2,1.1,.12,K.red,10,{nc:1});
  /* ---- A lobby */
  rail('z',-9.35,15,20,1);board(-7.6,8.66,0,1);board(4.6,8.66,0,1);brokenTile(3.4,11.9);brokenTile(-6.5,17.5);radiator(-6,20.2,'x');radiator(6,20.2,'x');wheelchair(6.9,18.3,-2.2);duct('x',9.5,-9.3,9.3);
  box(0,.05,11.2,5.6,1.05,.7,K.wood,4,{uv:.6});box(0,1.1,11.25,5.9,.06,.95,K.dwood,4,{nc:1,uv:.5});box(-3.1,.05,10.4,.7,1.05,2.2,K.wood,4,{uv:.6});
  box(1.2,1.16,11.1,.5,.38,.06,K.black,10,{nc:1,r:.2});box(1.2,1.16,10.9,.45,.03,.18,K.dark,10,{nc:1});papers(-1,11.2,0,0);for(let i=0;i<5;i++)box(-1.6+i*.35,1.16,11.1+wr()*.2,.21,.02+wr()*.05,.3,K.paper,10,{nc:1,r:wr()});
  sign(0,2.72,8.68,0,1,2.2,.55,0);sign(-9.32,2.72,13,1,0,2,.5,1);sign(9.32,2.72,13,-1,0,2,.5,2);sign(0,2.68,8.32,0,-1,2,.5,0);
  bench(-4,17,Math.PI/2);bench(-2.6,17,-Math.PI/2);bench(3.2,17.2,Math.PI/2+.2);chair(5.6,15,.7,1);chair(4,13.6,2,1);cabinet(-9.05,10,.6,1.4);
  box(8.6,.05,10,.9,1.9,.8,K.red,10);box(8.14,.9,10,.03,.9,.6,K.black,10,{nc:1});// vending machine
  debris(-5,12,16,2.5);debris(5,18,14,2);papers(0,14,16,4);
  box(0,0,20.2,2.6,2.3,.1,K.dark,6);for(const y of[.5,1.1,1.7])box(0,y,20.1,2.9,.2,.05,K.wood,4,{nc:1,r:.03*(y-1)});
  /* ---- B ward */
  for(const q of[-24.7,-14.3,-11.2])ivStand(q,17.4);monitor(-21.6,10,0);wheelchair(-16.5,15.6,1);radiator(-19,20.2,'x');brokenTile(-20.5,16.6);brokenTile(-12,13);board(-23.5,8.66,0,1);duct('z',-10.1,8.7,20.3);rail('x',8.66,-17.5,-10,1);
  for(const x of[-25.9,-22.9,-15.6,-12.6]){bed(x,18.9,Math.PI,wr()<.5);if(x!==-22.9)curtain(x+1.25,18.7,2.6);}
  for(const x of[-25.2,-15,-12]){bed(x,10.1,0,1);curtain(x+1.2,10.2,2.4);}cabinet(-26.9,11.8,.6,1.2);bed(-19.5,14.3,1.2,1);
  debris(-18,13,18,3);papers(-20,15,14,4);sign(-9.68,2.72,13,-1,0,2,.5,0);sign(-19,2.72,8.68,0,1,2,.5,5);
  /* ---- C pharmacy */
  for(const x of[12.8,15.6])shelf(x,16.6,5);shelf(22.5,18.6,2.4,'x');for(const x of[13,15.6])shelf(x,10.3,2.6);box(22,.05,12,.7,1.05,4.5,K.white,10);box(22,1.1,12,.9,.05,4.8,K.dwood,4,{nc:1});shelf(26.9,10.6,3);shelf(26.9,18.2,3);
  crate(24.6,19.6,.8);crate(25.4,19.5,.7);debris(19,15,24,3);papers(18,13,10,3);sign(9.68,2.72,13,1,0,2,.5,0);
  /* ---- D ICU / corridor */
  for(const z of[-6.4,-3.4,3.2,6.2]){bed(-25.7,z,-Math.PI/2,wr()<.5);}for(const z of[-4.9,4.7])curtain(-25.4,z,2.6,'x');
  for(const z of[-6,-2.8,3.4])monitor(-12.9,z,-1.57+wr()*.5);for(const z of[-5.4,-2.4,2.2,5.2])ivStand(-24.3,z);brokenTile(-17,-5);brokenTile(-20,5);duct('z',-10.2,-8.3,8.3);wheelchair(-15.5,6.6,2.6);rail('z',-9.66,1.6,8.2,-1);rail('x',8.34,-17.4,-10,-1);
  bed(-17.5,2.5,.5,1);cabinet(-14.5,-8,1.6,.5);cabinet(-22.5,8,1.6,.5);debris(-18,-3,20,3.5);papers(-16,0,16,4);pipe('x',-7.9,-27,-10,3.1);pipe('x',-7.6,-27,-10,3.18,.07,K.steel);
  sign(-9.32,2.72,0,1,0,2,.5,1);sign(-19,2.72,-8.32,0,1,2,.5,3);
  /* ---- E canteen */
  for(const[x,z,r]of[[14,-5,0],[14.5,3.6,.1],[19,1.8,-.2],[23.6,-5.4,0],[23.4,5,.3]]){table(x,z,r);chair(x-.5,z-.75,0);chair(x+.5,z+.8,3.1,wr()<.5);}
  brokenTile(17,3);brokenTile(21,-4);duct('x',-7.9,9.7,27.3);board(13.6,8.34,0,-1);cabinet(13,-8,2.4,.55,1.1,K.steel);cabinet(26.9,6.8,.55,1.6);debris(18,-2,22,4);papers(20,0,8,4);pipe('z',26.9,-8,8,3.1);
  sign(9.32,2.72,0,-1,0,2,.5,2);sign(19,2.72,-8.32,0,1,2,.5,4);
  /* ---- F operating theatre */
  box(-20,.05,-16.5,.5,.75,.9,K.steel,10);box(-20,.8,-16.5,.75,.14,2.1,K.green,18,{nc:1,uv:.6});col(-20,0,-16.5,.8,.95,2.1);cyl(-20,2.35,-16.5,.06,1.1,K.steel);smesh(mCyl,sc(rx(mat.T(-20,2.3,-16.5),.15),1.3,.16,1.3),K.white,10);
  for(const a of[0,1,2,3,4,5])LAMPS.push({x:-20+Math.cos(a*1.047)*.4,y:2.2,z:-16.5+Math.sin(a*1.047)*.4,k:1,c:[1,1,.95],s:.22});light(-20,2.1,-16.5,8,[3,3,2.8],RM.F,1);
  box(-18.3,.7,-15.6,.9,.04,.5,K.steel,10,{nc:1});for(const a of[-.4,.4])box(-18.3+a,0,-15.6,.03,.72,.4,K.steel,10,{nc:1});for(let i=0;i<7;i++)box(-18.65+i*.11,.745,-15.6,.02,.012,.16+wr()*.08,K.steel,0,{nc:1,r:wr()*.3});col(-18.3,0,-15.6,.9,.75,.5);
  monitor(-21.6,-17.6,.6);ivStand(-19.2,-18.0);ivStand(-21.2,-14.6);brokenTile(-13,-13);duct('z',-26.9,-23.3,-8.7);board(-12.5,-8.66,0,-1);
  bed(-11,-20.5,.3,1);bed(-5,-12,1.5,0);cabinet(-24.5,-23,1.8,.5);cabinet(-21,-23,1.8,.5);shelf(-3,-22.9,2.6,'x');box(-24.5,.05,-9.2,2.4,.9,.6,K.steel,10);debris(-13,-15,24,4);papers(-9,-17,12,4);
  sign(-5,2.72,-8.32,0,1,2,.5,3);sign(-.68,2.72,-16,-1,0,2,.5,4);sign(-5,2.72,-8.68,0,-1,2,.5,5);
  /* ---- G boiler room + morgue */
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){box(20+i*1.25,.08+j*.78,-22.95,1.18,.72,.7,K.steel,10,{nc:1});box(20+i*1.25,.4+j*.78,-22.57,.22,.05,.05,K.dark,0,{nc:1});}col(22.5,0,-22.95,6.3,2.5,.75);
  box(24,.55,-19.5,.8,.06,2.1,K.steel,10,{nc:1,r:.3});box(24,.61,-19.5,.55,.22,1.75,K.sheet,18,{nc:1,r:.3,uv:.6});box(24,0,-19.5,.5,.55,1.4,K.dark,10,{nc:1,r:.3});col(24,0,-19.5,1.1,.8,2);
  for(const x of[5,8.4]){smesh(mCyl,sc(mat.T(x,1.35,-20.4),2.1,2.6,2.1),K.rust,10,3);smesh(mSph,sc(mat.T(x,2.62,-20.4),2.1,.7,2.1),K.rust,10,2);box(x,.5,-19.3,.7,.6,.2,K.dark,0,{nc:1});cyl(x,2.8,-20.4,.4,.7,K.dark);col(x,0,-20.4,1.9,3,1.9);}
  pipe('x',-19.0,1,11,2.9,.16);pipe('x',-22.6,0,27,3.05,.14);pipe('z',2.2,-23,-9,3.1,.2);pipe('z',2.55,-23,-9,3.12,.1,K.steel);crate(13,-10.2,1.1);crate(14.2,-10,1);crate(13.5,-10.1,.9,1.1);crate(26.4,-10,.9);
  debris(10,-14,24,4);sign(19,2.72,-8.68,0,-1,2,.5,2);sign(-.32,2.72,-16,1,0,2,.5,3);
  /* ---- H courtyard */
  cyl(0,0,0,3.6,.5,K.conc,1);smesh(mCyl,sc(mat.T(0,.52,0),3.1,.03,3.1),[.10,.14,.15],0,1);cyl(0,.4,0,.5,1.3,K.conc,1);cyl(0,1.6,0,1.3,.14,K.conc,1);col(0,0,0,3.3,.55,3.3);col(0,.5,0,.6,1.3,.6);
  (function tree(M,l,d,n){smesh(mCyl,sc(tr(M,0,l/2,0),d,l,d),K.bark,1,2);if(!n)return;const t=tr(M,0,l*.96,0),k=n>3?3:2+(wr()<.4);for(let i=0;i<k;i++)tree(rx(ry(t,i*TAU/k+wr()),.35+wr()*.45),l*(.62+wr()*.2),d*.62,n-1);})(mat.T(-5.5,0,-4.8),2.3,.42,5);col(-5.5,0,-4.8,.5,3,.5);
  bench(-4.6,5.2,.2);bench(4.8,6.2,Math.PI);debris(3,4,14,3);debris(-3,-6,14,3);
  for(const[x,z]of[[6.5,3.4],[-7.3,2.6]]){box(x,0,z,.5,.9,.14,K.conc,1,{r:.1});}
  /* ---- W chapel */
  for(let i=0;i<6;i++)for(const q of[-42.3,-33.3])if(!(i===2&&q<-40))pew(q,1.6+i*2.1+(wr()-.5)*.2);pew(-38,16.6);
  box(-37.5,0,-1.3,9,.28,3.2,K.dwood,4,{uv:.5});box(-37.5-5.5,.28,-1.6,2.2,.95,.8,K.wood,4,{uv:.5});box(-37.5-5.5,1.23,-1.6,2.4,.06,1,K.sheet,18,{nc:1});box(-34.2,.28,-1.1,.7,1.15,.55,K.dwood,4,{uv:.6});
  box(-43,2.0,-3.28,.16,2.6,.1,K.dwood,4,{nc:1});box(-43,3.6,-3.28,1.4,.16,.1,K.dwood,4,{nc:1});
  for(let i=0;i<7;i++){const q=-43.9+i*.3;smesh(mT8,sc(mat.T(q,1.36,-1.6),.05,.14,.05),K.cream,10);LAMPS.push({x:q,y:1.46,z:-1.6,k:0,c:[1,.55,.18],s:.035,f:1});}light(-43,1.9,-.9,11,[5,2.6,.9],RM.W,0);
  for(const z of[1.5,9.5,16.5])for(const q of[-47.1,-27.9]){box(q,0,z+1.9,.5,6,.5,K.conc,1,{});}for(const z of[2,7,12,17])box(-37.5,5.5,z,20,.4,.3,K.dwood,4,{nc:1,uv:.4});
  const SG=[[.9,.15,.1],[.1,.3,.9],[.95,.65,.1],[.1,.65,.3],[.5,.15,.7]];for(let w=0;w<2;w++)for(let i=0;i<4;i++)for(let j=0;j<6;j++)LAMPS.push({x:-41.4+w*6.4+i*.42,y:3.3+j*.40,z:20.32,k:0,c:SG[(i*2+j*3+w)%5],gl:1});for(const w of[0,1])box(-40.77+w*6.4,3.0,20.36,1.9,2.55,.06,K.black,0,{nc:1});
  light(-37.5,4.2,18.2,12,[.9,1.1,2.2],RM.W,0);ceilLamp(-37.5,4.4,RM.W,2,[1,.86,.62],1,5.45);ceilLamp(-37.5,14.6,RM.W,1,[1,.86,.62],1,5.45);debris(-37,9,22,6);papers(-38,8,14,5);sign(-27.68,2.72,14,-1,0,2,.5,1);sign(-27.32,2.72,14,1,0,2,.5,6);sign(-27.32,2.72,3,1,0,2,.5,6);sign(-38,2.72,-3.32,0,1,2,.5,7);
  /* ---- V children's ward */
  for(const q of[-45.6,-42.4,-33,-29.6])bed(q,-21.9,0,wr()<.5,.82);for(const q of[-45.6,-42,-32])bed(q,-5.1,Math.PI,wr()<.5,.82);for(const q of[-44,-31.2])curtain(q,-21.6,2.4);ivStand(-41.3,-21.4);monitor(-34.6,-22.6,0);
  table(-37.5,-13.2,.3);chair(-38.3,-12.2,2.6);chair(-36.6,-14.1,.2);chair(-36.4,-12.2,-2.4,1);cabinet(-28.0,-10,.6,1.6,1.3,[.75,.62,.30]);wheelchair(-41.5,-10.5,2);
  for(let i=0;i<16;i++){const c=[[.75,.15,.12],[.15,.35,.7],[.85,.65,.12],[.2,.55,.28]][i%4],q=.11+wr()*.05;box(-34+wr()*3.4,0,-16.5+wr()*3,q,q,q,c,10,{nc:1,r:wr()*3});}smesh(mS2,sc(mat.T(-39.6,.14,-16.4),.28,.28,.28),[.8,.2,.15],10);
  {const t=(a,y,b,d)=>smesh(mS2,sc(mat.T(-33.4+a,y,-9.3+b),d,d,d),[.42,.27,.15],18);t(0,.17,0,.34);t(0,.42,.02,.25);t(-.09,.54,.02,.09);t(.09,.54,.02,.09);t(-.17,.25,.08,.13);t(.17,.25,.08,.13);t(-.1,.06,.2,.14);t(.1,.06,.2,.14);}
  for(let i=0;i<7;i++){const c=[[.75,.2,.15],[.2,.4,.7],[.85,.65,.15],[.25,.55,.3]][i%4],z=-21+i*2.4;if(Math.abs(z+13)<1.6)continue;box(-47.33,1.5+.25*Math.sin(i*2),z,.012,.5+.2*(i%2),.5+.2*(i%2),c,14,{nc:1,flat:1});}
  brokenTile(-36,-9);debris(-37,-13,18,6);papers(-38,-13,12,5);radiator(-37,-23.2,'x');duct('z',-28.1,-23.3,-3.7);sign(-27.68,2.72,-16,-1,0,2,.5,3);sign(-27.32,2.72,-16,1,0,2,.5,7);sign(-38,2.72,-3.68,0,-1,2,.5,6);
  ceilLamp(-42,-17,RM.V,1,[.9,1,.95]);ceilLamp(-33,-10,RM.V,2,[1,.85,.7]);
  /* ---- R emergency room */
  for(const z of[5.2,9.2,17.8]){bed(45.2,z,Math.PI/2,wr()<.6);monitor(46.6,z-1.3,-1.57);ivStand(44.4,z+.9);}for(const z of[7.2,15])curtain(45.2,z,3.4,'x');bed(36.5,14.6,.35,1);bed(33.6,6.4,1.2,1);
  box(31.5,.05,18.6,4.6,1.05,.7,K.white,10);box(31.5,1.1,18.55,4.8,.06,.95,K.dwood,4,{nc:1});bench(39.5,18.9,Math.PI);bench(41.8,18.9,Math.PI);cabinet(29,3,2,.5);cabinet(32,3,2,.5);shelf(40.5,3.1,3,'x');wheelchair(39.3,9.6,.4);wheelchair(31.2,10.6,-1);
  brokenTile(37.5,10);brokenTile(32,16);debris(37,11,24,5);papers(37,11,16,5);duct('x',19.9,27.7,47.3);sign(27.68,2.72,14,1,0,2,.5,2);sign(27.32,2.72,14,-1,0,2,.5,8);sign(37,2.72,2.68,0,1,2,.5,9);board(41.5,2.66,0,1);
  ceilLamp(33,11.5,RM.R,2,[.85,.95,1]);ceilLamp(42.5,11.5,RM.R,1,[.85,.95,1]);light(45,2.2,17.6,6,[2.2,.25,.18],RM.R,3);
  /* ---- Q covered parking */
  for(const q of[34,41])for(const z of[-17.5,-10.5,-3.5]){box(q,0,z,.62,WH,.62,K.conc,1,{uv:.4});box(q,0,z,.66,1.0,.66,[.85,.62,.12],10,{nc:1});for(let i=0;i<3;i++)box(q,.12+i*.33,z,.67,.13,.67,K.black,10,{nc:1});}
  for(const z of[-10.5,-17.5,-3.5])box(37.5,WH-.3,z,20,.3,.45,K.conc,1,{nc:1});for(let i=0;i<6;i++)for(const q of[30.7,44.4])box(q,.012,-22+i*3.2,5,.004,.11,K.white,10,{nc:1,flat:1});
  car(44.7,-20.6,Math.PI/2,[.42,.05,.04]);car(44.5,-11.9,-Math.PI/2,[.55,.57,.58]);car(30.9,-10.2,Math.PI/2+.06,[.10,.16,.26]);car(31.0,-20.6,-Math.PI/2,[.72,.72,.68],1);car(38.2,-.6,1.2,[.16,.17,.16]);
  pipe('z',46.9,-23,2,3.1,.14);pipe('z',46.6,-23,2,3.14,.08,K.steel);pipe('x',-22.9,28,47,3.1,.16,K.red);debris(37.5,-12,26,6);crate(29,1,1);crate(29.1,-.2,.9);for(const[q,z]of[[46.4,-3.4],[46.3,-2.6],[29,-5.4]])smesh(mC20,sc(mat.T(q,.45,z),.58,.9,.58),K.rust,10,2),col(q,0,z,.55,.9,.55);
  ceilLamp(37.5,-14,RM.Q,2,[1,.80,.50]);ceilLamp(37.5,-5.8,RM.Q,1,[1,.80,.50]);ceilLamp(44,-16,RM.Q,1,[1,.80,.50]);sign(27.32,2.72,-3,-1,0,2,.5,9);sign(27.32,2.72,-16,-1,0,2,.5,9);sign(27.68,2.72,-16,1,0,2,.5,4);sign(37,2.72,2.32,0,-1,2,.5,8);
  /* ---- grounds: fence, lamps, ambulance */
  for(const s of[-1,1]){box(0,0,s*FZ,107,.6,.5,K.conc,1);box(s*53,0,0,.5,.6,68,K.conc,1);col(0,.6,s*FZ,107,4,.4);col(s*53,.6,0,.4,4,68);for(let i=-53;i<=53;i+=.75)box(i,.6,s*FZ,.05,2.1,.05,K.black,10,{nc:1,flat:1});for(let i=-34;i<=34;i+=.75)box(s*53,.6,i,.05,2.1,.05,K.black,10,{nc:1,flat:1});for(const y of[.8,2.4]){box(0,y,s*FZ,106,.06,.06,K.black,10,{nc:1,flat:1});box(s*53,y,0,.06,.06,68,K.black,10,{nc:1,flat:1});}}
  for(const[x,z]of[[-12,25],[12,25],[-36,25],[36,25],[-50,-3],[50,-3],[0,-29],[-30,-29],[30,-29]]){cyl(x,0,z,.14,5,K.dark);box(x,5,z,.5,.12,.5,K.dark,10,{nc:1});LAMPS.push({x,y:4.96,z,k:2,c:[1,.72,.4]});light(x,4.5,z,13,[5.5,3.6,1.8],RM.O,2);col(x,0,z,.2,5,.2);}
  car(3.4,28.5,Math.PI/2,[.86,.86,.84],1);for(const e of[-1,1])box(2.6,1.35,28.5+e*.985,4.2,.2,.02,K.red,10,{nc:1,flat:1});box(4.0,2.32,28.5,.3,.15,1.5,K.red,10,{nc:1});LAMPS.push({x:4.0,y:2.42,z:28.5,k:3,c:[1,.1,.05],s:.5});light(4.0,2.9,28.5,14,[6,.5,.3],RM.O,3);car(-16,27.6,1.4,[.2,.24,.22]);car(22,29.6,1.75,[.38,.36,.30]);
  for(let i=0;i<20;i++){const a=i/20*TAU,r=62+wr()*14;(function tree(M,l,d,n){smesh(mCyl,sc(tr(M,0,l/2,0),d,l,d),K.black,1,2);if(!n)return;const t=tr(M,0,l*.96,0);for(let k=0;k<2;k++)tree(rx(ry(t,k*3.1+wr()*2),.3+wr()*.4),l*.72,d*.6,n-1);})(mat.T(Math.cos(a)*r,0,Math.sin(a)*r),4+wr()*2,.5,3);}
  /* room lights */
  ceilLamp(-4.8,13,RM.A,0);ceilLamp(4.8,15.5,RM.A,2);light(0,1.9,10.2,6,[.5,.9,.7],RM.A,0);
  ceilLamp(-22,14.5,RM.B,2,[.85,.95,1]);ceilLamp(-14,13.5,RM.B,1);ceilLamp(14.2,13.3,RM.C,1);ceilLamp(23.5,14.5,RM.C,2,[.85,.95,1]);
  ceilLamp(-22,0,RM.D,1,[.8,1,.92]);ceilLamp(-14,-3.5,RM.D,2,[.8,1,.92]);ceilLamp(15,0,RM.E,2);ceilLamp(23,-1,RM.E,1);
  ceilLamp(-9,-14,RM.F,2,[.8,1,.95]);ceilLamp(6,-14,RM.G,2,[1,.62,.32]);ceilLamp(21,-15,RM.G,1,[.75,.9,1]);
  light(8.4,1.1,-18.4,6,[3.2,1.1,.3],RM.G,0);light(5,1.1,-18.4,5,[2.4,.8,.2],RM.G,0);LAMPS.push({x:5,y:.8,z:-19.18,k:0,c:[1,.4,.1],s:.5},{x:8.4,y:.8,z:-19.18,k:0,c:[1,.4,.1],s:.5});
WALLS.push(...HWALLS);zBeg();
/* ---------- things you use: wall weapons, perk machines, power, upgrade bench, mystery locker ---------- */
for(const k in PERKS){const p=PERKS[k],X=p.nz!==0,w=.95,d=.75;for(const e of[-1,1]){const a=X?p.x+e*.36:p.x+p.nx*.39,b=X?p.z+p.nz*.39:p.z+e*.36;LAMPS.push({x:a,y:1.18,z:b,k:k==='rev'?0:1,c:p.c,s:.05,v:.62});}box(p.x,.05,p.z,X?w:d,1.9,X?d:w,p.c.map(v=>.14+v*.34),10);const f=.38;box(p.x+p.nx*f,.25,p.z+p.nz*f,X?w*.8:.03,.5,X?.03:w*.8,K.black,10,{nc:1});box(p.x+p.nx*f,.95,p.z+p.nz*f,X?.3:.05,.3,X?.05:.3,K.steel,10,{nc:1});sign(p.x+p.nx*.40,1.62,p.z+p.nz*.40,p.nx,p.nz,.88,.36,p.cell,[1.5,1.5,1.5]);box(p.x,1.95,p.z,X?w*.9:d*.9,.12,X?d*.9:w*.9,K.steel,10,{nc:1});
  light(p.x+p.nx*.9,1.5,p.z+p.nz*.9,5,p.c.map(v=>v*1.7),roomOf(p.x,p.z),1);}
zEnd();
for(const w of WALLS){sign(w.x,1.92,w.z,w.nx,w.nz,1.1,.28,w.cell,[1.1,1.1,1.1]);const X=w.nz!==0;box(w.x-w.nx*.005,1.1,w.z-w.nz*.005,X?1.5:.03,.66,X?.03:1.5,K.dwood,4,{nc:1,uv:.5});}
box(POWER.x,.9,POWER.z,.2,1.1,.8,K.steel,10,{nc:1});box(POWER.x-.11,1.05,POWER.z,.03,.8,.6,K.dark,10,{nc:1});
zBeg();
box(UPG.x,.05,UPG.z,2.2,1.0,1,K.dark,10);box(UPG.x,1.05,UPG.z,2.3,.08,1.1,K.steel,0,{nc:1});box(UPG.x,1.13,UPG.z-.35,2.2,1.1,.25,K.black,10,{nc:1});sign(UPG.x,1.9,UPG.z-.21,0,1,1.5,.42,19,[1.5,1.5,1.5]);for(const d of[-.95,.95])cyl(UPG.x+d,1.13,UPG.z+.1,.14,.8,K.steel,0);light(UPG.x,1.8,UPG.z+.9,6,[1.5,.6,2.6],RM.F,1);
box(MBOX.x,.04,MBOX.z,2,.62,.85,K.dwood,4,{uv:.5});for(const d of[-.7,0,.7])box(MBOX.x+d,.04,MBOX.z,.09,.64,.9,K.steel,10,{nc:1});light(MBOX.x,1.5,MBOX.z+.3,6,[.35,1.1,1.9],RM.H,0);

zEnd();
}
/* static geometry, split into 11 m tiles so only what is near and in view gets drawn */
let STAT=null;
function buildStatic(){if(STAT){gl.deleteVertexArray(STAT.vao);for(const b of STAT.bufs)gl.deleteBuffer(b);}STAT=(()=>{const C=11,bins=new Map();let zi=0;for(let i=0;i<sI.length;i+=3){const zo=ZR.some(r=>i>=r[0]&&i<r[1]);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let k=0;k<3;k++){const v=sI[i+k]*12,x=sV[v],z=sV[v+2];x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}const key=(zo?'z':'')+(x1-x0>C||z1-z0>C?'all':Math.floor((x0+x1)/2/C)+','+Math.floor((z0+z1)/2/C));let b=bins.get(key);if(!b)bins.set(key,b={I:[],x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,all:key.endsWith('all'),zo});b.I.push(sI[i],sI[i+1],sI[i+2]);b.x0=Math.min(b.x0,x0);b.x1=Math.max(b.x1,x1);b.z0=Math.min(b.z0,z0);b.z1=Math.max(b.z1,z1);}
  const I=new Uint32Array(sI.length),tiles=[];let o=0;for(const b of bins.values()){I.set(b.I,o);tiles.push({o:o*4,n:b.I.length,cx:(b.x0+b.x1)/2,cz:(b.z0+b.z1)/2,r:Math.hypot(b.x1-b.x0,b.z1-b.z0)/2,all:b.all,zo:b.zo});o+=b.I.length;}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(sV),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,48,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,48,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,48,24);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.FLOAT,false,48,32);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:sI.length,tiles,bufs:[vb,ib]};})();}
function drawStatic(far,half,fx,fz,all){gl.bindVertexArray(STAT.vao);for(const t of STAT.tiles){if(t.zo&&vsOn)continue;if(!all&&!t.all){const dx=t.cx-P.x,dz=t.cz-P.z,d=Math.hypot(dx,dz);if(d-t.r>far)continue;if(d>t.r+1){const a=Math.acos(clamp((dx*fx+dz*fz)/d,-1,1));if(a>half+Math.asin(Math.min(1,t.r/d)))continue;}}gl.drawElements(gl.TRIANGLES,t.n,gl.UNSIGNED_INT,t.o);}}

/* ---------- collision / rays ---------- */
function resolveXZ(o,r,y0,y1){for(let it=0;it<2;it++)for(const c of cols){if(c[2]>=y1||c[3]<=y0)continue;
  const cx=clamp(o.x,c[0],c[1]),cz=clamp(o.z,c[4],c[5]),dx=o.x-cx,dz=o.z-cz,d2=dx*dx+dz*dz;
  if(d2<r*r){if(d2>1e-9){const d=Math.sqrt(d2);o.x=cx+dx/d*r;o.z=cz+dz/d*r;}
    else{const a=o.x-c[0],b=c[1]-o.x,e=o.z-c[4],f=c[5]-o.z,m=Math.min(a,b,e,f);if(m===a)o.x=c[0]-r;else if(m===b)o.x=c[1]+r;else if(m===e)o.z=c[4]-r;else o.z=c[5]+r;}}}}
function floorAt(x,z,r,feet){let f=0;for(const c of cols){if(c[3]>feet+.45||c[3]<=f)continue;const cx=clamp(x,c[0],c[1]),cz=clamp(z,c[4],c[5]),dx=x-cx,dz=z-cz;if(dx*dx+dz*dz<r*r)f=c[3];}return f;}
const RH={t:0,nx:0,ny:0,nz:0};
function rayWorld(ox,oy,oz,dx,dy,dz,maxT){let best=maxT,hit=false;
  if(dy<-1e-6){const t=-oy/dy;if(t>0&&t<best){best=t;RH.nx=0;RH.ny=1;RH.nz=0;hit=true;}}
  const ix=1/dx,iy=1/dy,iz=1/dz;
  for(const c of cols){let t0=0,t1=best,ax=-1,sg=0,a,b,s;
    a=(c[0]-ox)*ix;b=(c[1]-ox)*ix;s=-1;if(a>b){const q=a;a=b;b=q;s=1;}if(a>t0){t0=a;ax=0;sg=s;}if(b<t1)t1=b;if(t0>t1)continue;
    a=(c[2]-oy)*iy;b=(c[3]-oy)*iy;s=-1;if(a>b){const q=a;a=b;b=q;s=1;}if(a>t0){t0=a;ax=1;sg=s;}if(b<t1)t1=b;if(t0>t1)continue;
    a=(c[4]-oz)*iz;b=(c[5]-oz)*iz;s=-1;if(a>b){const q=a;a=b;b=q;s=1;}if(a>t0){t0=a;ax=2;sg=s;}if(b<t1)t1=b;if(t0>t1)continue;
    if(ax<0)continue;best=t0;hit=true;RH.nx=ax===0?sg:0;RH.ny=ax===1?sg:0;RH.nz=ax===2?sg:0;}
  RH.t=best;return hit;}
function los(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,d=Math.hypot(dx,dy,dz);return!rayWorld(ax,ay,az,dx/d+1e-7,dy/d+1e-7,dz/d+1e-7,d-.05);}
/* ---------- navigation: one distance field from the player, shared by every zombie ---------- */
const NG=HW*2,NC=NG*NG,zb=new Uint8Array(NC),win=new Uint8Array(NC),DF=new Int32Array(NC);
const ci=v=>clamp(Math.floor(v+HW),0,NG-1),cellAt=(x,z)=>ci(z)*NG+ci(x);
function buildNav(){zb.fill(0);win.fill(0);for(let j=0;j<NG;j++)for(let i=0;i<NG;i++){const x=i+.5-HW,z=j+.5-HW;for(const c of cols)if(c[2]<1.6&&c[3]>.45&&x>c[0]-.36&&x<c[1]+.36&&z>c[4]-.36&&z<c[5]+.36){zb[j*NG+i]=1;break;}}
  for(const w of wins)for(const d of[-.5,.5]){const c=w.axis==='x'?cellAt(w.x+d,w.z):cellAt(w.x,w.z+d);zb[c]=0;win[c]=w.id+1;}}
function freeCell(x,z){const i=ci(x),j=ci(z);if(!zb[j*NG+i])return j*NG+i;let b=-1,bd=99;for(let dj=-3;dj<=3;dj++)for(let di=-3;di<=3;di++){const a=i+di,c=j+dj;if(a<0||c<0||a>=NG||c>=NG||zb[c*NG+a]||win[c*NG+a])continue;const d=Math.hypot(a+.5-HW-x,c+.5-HW-z);if(d<bd){bd=d;b=c*NG+a;}}return b;}
const BK=Array.from({length:128},()=>[]),INF=1e8;
function flow(px,pz){DF.fill(INF);const s=freeCell(px,pz);if(s<0)return;DF[s]=0;for(const b of BK)b.length=0;BK[0].push(s);let left=1;
  for(let d=0;left>0&&d<4000;d++){const b=BK[d&127];while(b.length){const c=b.pop();left--;if(DF[c]!==d)continue;const i=c%NG,j=(c/NG)|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,e=j+dj;if(a<0||e<0||a>=NG||e>=NG)continue;const n=e*NG+a;if(zb[n])continue;
      if(di&&dj&&(win[n]||win[c]||zb[j*NG+a]||zb[e*NG+i]))continue;const g=d+(di&&dj?14:10)+(win[n]?55:0);if(g<DF[n]){DF[n]=g;BK[g&127].push(n);left++;}}}}}
function gridClear(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/.3);for(let i=1;i<=n;i++){const t=i/n,c=cellAt(lerp(x0,x1,t),lerp(z0,z1,t));if(zb[c]||win[c])return false;}return true;}
const ringCells=[],yardCells=[];
function calcCells(){ringCells.length=yardCells.length=0;for(let j=1;j<NG-1;j++)for(let i=1;i<NG-1;i++){const x=i+.5-HW,z=j+.5-HW,c=j*NG+i;if(zb[c]||win[c])continue;if(Math.abs(x)>48.6||z>22||z<-25){if(Math.abs(x)<52&&Math.abs(z)<32.5)ringCells.push(c);}else if(Math.abs(x)<8.5&&Math.abs(z)<7.5)yardCells.push(c);}}
