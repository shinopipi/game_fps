// Frame loop, HUD, menus, input
/* ---------- frame ---------- */
let W=0,H=0,VW=innerWidth,VH=innerHeight,rot=false,forceLand=true,rscale=1,slow=0;
function resize(){const dpr=Math.min(window.devicePixelRatio||1,2)*rscale;const w=Math.max(2,Math.round(VW*dpr)),h=Math.max(2,Math.round(VH*dpr));if(w!==W||h!==H){W=cv.width=w;H=cv.height=h;}}
function layout(){const w=innerWidth,h=innerHeight,R=$('root');rot=forceLand&&isTouch&&h>w;
  if(rot){VW=h;VH=w;R.style.width=h+'px';R.style.height=w+'px';R.style.transform=`translate(${w}px,0) rotate(90deg)`;R.classList.add('rot');}
  else{VW=w;VH=h;R.style.width=w+'px';R.style.height=h+'px';R.style.transform='';R.classList.remove('rot');}
  const r=VH*.43;$('scope').style.background=`radial-gradient(circle at center,transparent ${r-3}px,#000 ${r}px)`;resize();}
addEventListener('resize',layout);addEventListener('orientationchange',()=>setTimeout(layout,200));
const LX=e=>rot?e.clientY:e.clientX,LY=e=>rot?innerWidth-e.clientX:e.clientY;
function fovFor(base){const asp=W/H;if(asp>=1.2)return base;const hf=2*Math.atan(Math.tan(base/2)*1.2);return Math.min(1.95,2*Math.atan(Math.tan(hf/2)/asp));}
let RT=null;
function mkRT(w,h,depth){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let rb=null;
  if(depth){rb=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,rb);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,rb,0);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);return{t,fb,rb,w,h};}
function ensureRT(){if(RT&&RT.s.w===W&&RT.s.h===H)return;if(RT)for(const r of Object.values(RT)){gl.deleteTexture(r.t);gl.deleteFramebuffer(r.fb);if(r.rb)gl.deleteTexture(r.rb);}
  const bw=Math.max(2,W>>2),bh=Math.max(2,H>>2);RT={s:mkRT(W,H,true),a:mkRT(bw,bh,false),b:mkRT(bw,bh,false),o:mkRT(Math.max(2,W>>1),Math.max(2,H>>1),false),r:mkRT(Math.max(2,W>>1),Math.max(2,H>>1),false)};}
function post(){gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(false);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);
  const{s,a,b}=RT;if(!xRT)xRT=mkRT(1,1,false);
  gl.viewport(0,0,1,1);gl.bindFramebuffer(gl.FRAMEBUFFER,xRT.fb);if(!exInit){exInit=true;gl.clearColor(.25,.25,.25,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.clearColor(0,0,0,0);}gl.useProgram(PEX.p);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.uniform1i(PEX.u.uS,0);gl.uniform1f(PEX.u.uTg,(.38+.07*MAP.env.day+(MAP.env.all?.02:0))*brightK);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);
  gl.viewport(0,0,a.w,a.h);
  gl.bindFramebuffer(gl.FRAMEBUFFER,a.fb);gl.useProgram(PBR.p);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.uniform1i(PBR.u.uS,0);gl.uniform2f(PBR.u.uPx,1/W,1/H);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.useProgram(PBL.p);gl.uniform1i(PBL.u.uS,0);
  for(const k of[1,2.4]){gl.bindFramebuffer(gl.FRAMEBUFFER,b.fb);gl.bindTexture(gl.TEXTURE_2D,a.t);gl.uniform2f(PBL.u.uD,k/a.w,0);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindFramebuffer(gl.FRAMEBUFFER,a.fb);gl.bindTexture(gl.TEXTURE_2D,b.t);gl.uniform2f(PBL.u.uD,0,k/a.h);gl.drawArrays(gl.TRIANGLES,0,3);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(PFIN.p);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,a.t);
  gl.uniform1i(PFIN.u.uS,0);gl.uniform1i(PFIN.u.uB,1);gl.uniform2f(PFIN.u.uPx,1/W,1/H);gl.uniform1f(PFIN.u.uT,time);gl.uniform1f(PFIN.u.uHurt,hurtV);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,xRT.t);gl.uniform1i(PFIN.u.uX,3);gl.uniform1f(PFIN.u.uBody,bodyCam?1:0);gl.uniform4f(PFIN.u.uFish,cam.k,cam.S,W/H,0);gl.uniform2f(PFIN.u.uMB,-cam.mbx*.5/Math.tan(cam.hf||.9)*(H/W)*1.,cam.mby*.5/Math.tan(cam.hf||.9));gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);}
let hurtV=0;
/* ---------- body camera: the lens sits on the chest, trails behind the aim and is thrown about by every step ---------- */
let bodyCam=true,shakeAmt=1,xRT=null,exInit=false;
const cam={y:0,p:0,r:0,dx:0,dy:0,dz:0,mbx:0,mby:0,t:0,ky:0,kp:0,vy:0,vp:0,step:0,k:0,S:1};
const wob=(t,a)=>Math.sin(t*1.7+a)*.5+Math.sin(t*3.1+a*2.3)*.3+Math.sin(t*6.7+a*4.1)*.2;
function bodyCamera(b){const now=performance.now()/1000,dt=clamp(now-cam.t,.001,.05);cam.t=now;const on=bodyCam&&state!=='menu',sc_=WP[curW().id].scope&&P.adsA>.6,py=cam.y,pp=cam.p;
  if(!on||sc_){cam.y=b.yaw;cam.p=b.pitch;cam.r=0;cam.dx=cam.dy=cam.dz=0;cam.mbx=cam.mby=0;cam.k=sc_||!bodyCam?0:.42;cam.S=1+cam.k*.8;return;}
  let d=b.yaw-cam.y;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;if(Math.abs(d)>1.5){cam.y=b.yaw;d=0;}
  const lim=lerp(.17,.035,P.adsA),k=1-Math.exp(-dt*lerp(8.5,20,P.adsA));cam.y+=d*k;cam.p+=(b.pitch-cam.p)*k;d=b.yaw-cam.y;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;if(Math.abs(d)>lim)cam.y+=d-Math.sign(d)*lim;const e=b.pitch-cam.p;if(Math.abs(e)>lim*.8)cam.p+=e-Math.sign(e)*lim*.8;
  const A=shakeAmt*(1-P.adsA*.55),run=P.sprintA,w=P.bobAmt,s=Math.sin(P.bob),c=Math.cos(P.bob),n=Math.floor(P.bob/Math.PI);
  if(n!==cam.step){cam.step=n;if(w>.25){cam.vp-=(.35+run*1.15)*w*A;cam.vy+=rnd(-1,1)*(.22+run*.9)*w*A;}}         // each footfall kicks the camera
  cam.vp+=(-cam.kp*190-cam.vp*15)*dt;cam.vy+=(-cam.ky*190-cam.vy*15)*dt;cam.kp+=cam.vp*dt;cam.ky+=cam.vy*dt;
  const h=wob(time*1.1,1)*.0035*A,g=wob(time*1.3,5)*.0035*A;
  cam.r=(s*(.011+run*.030)*w+wob(time*(1+run*2.5),9)*(.004+run*.016)+cam.ky*.9)*A;cam.dx=s*(.018+run*.045)*w*A;cam.dy=-Math.abs(c)*(.020+run*.050)*w*A+cam.kp*.25;cam.dz=c*.010*w*A;
  cam.oy=cam.y+cam.ky+h+c*.006*w*A*(1+run*2);cam.op=cam.p+cam.kp+g;
  const vy=(cam.oy-(cam.ly??cam.oy)),vp=(cam.op-(cam.lp??cam.op));cam.ly=cam.oy;cam.lp=cam.op;const sh=.016/dt*.75;cam.mbx=clamp(Math.abs(vy)>1?0:vy*sh,-.05,.05);cam.mby=clamp(vp*sh,-.05,.05);cam.k=.42;cam.S=1+cam.k*.8;}
/* where a point of the undistorted picture lands after the lens */
function lensPt(x,y){const a=W/H,n=1+a*a;let X=x*cam.S,Y=y*cam.S;const x0=X,y0=Y;for(let i=0;i<7;i++){const q=1+cam.k*(X*X*a*a+Y*Y)/n;X=x0/q;Y=y0/q;}return[X,Y];}

/* ambient occlusion: multiplied onto the scene before the see-through effects and the weapon are drawn */
function aoPass(proj){const o=RT.o;gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(false);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,o.fb);gl.viewport(0,0,o.w,o.h);
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,RT.s.rb);gl.useProgram(PAO.p);gl.uniform1i(PAO.u.uZ,3);gl.uniform4f(PAO.u.uPj,1/proj[0],1/proj[5],proj[10],proj[14]);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindTexture(gl.TEXTURE_2D,o.t);gl.bindFramebuffer(gl.FRAMEBUFFER,RT.s.fb);gl.viewport(0,0,W,H);gl.useProgram(PAB.p);gl.uniform1i(PAB.u.uS,3);gl.uniform2f(PAB.u.uPx,1/o.w,1/o.h);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ZERO,gl.SRC_COLOR,gl.ZERO,gl.ONE);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.bindTexture(gl.TEXTURE_2D,null);}
function ssrPass(proj,cc){const r=RT.r;gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(false);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,r.fb);gl.viewport(0,0,r.w,r.h);gl.useProgram(PSR.p);
  gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,RT.s.t);gl.uniform1i(PSR.u.uS,12);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,RT.s.rb);gl.uniform1i(PSR.u.uZ,3);gl.uniform4f(PSR.u.uPj,1/proj[0],1/proj[5],proj[10],proj[14]);gl.uniformMatrix4fv(PSR.u.uCC,false,cc);gl.uniform2f(PSR.u.uRf,MAP.refl,MAP.wet?1:0);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,r.t);gl.bindFramebuffer(gl.FRAMEBUFFER,RT.s.fb);gl.viewport(0,0,W,H);gl.useProgram(PRC.p);gl.uniform1i(PRC.u.uS,3);gl.uniform2f(PRC.u.uPx,1/r.w,1/r.h);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.bindTexture(gl.TEXTURE_2D,null);}
const uLD=new Float32Array(NLIT),uL=new Float32Array(NLIT*4),uLB=new Float32Array(NLIT*4),uLC=new Float32Array(NLIT*3);
const flick=(ph,a)=>{const t=time*1.3+ph,n=Math.sin(t*3.1)*Math.sin(t*7.7+ph)*Math.sin(t*.9);return n>.42?a*(.25+.5*Math.abs(Math.sin(t*41))):a;};
let brightK=1.15;const giK=()=>(power||MAP.id!=='hosp'?1:.42)*(bodyCam?(MAP.env.all?1:.92):1.3)*MAP.env.gi*brightK,BNC=[0,0,0,0];
/* the patch of wall lit by the flashlight becomes a soft light of its own */
function torchBounce(o,f){let d=0,n=0,x=0,y=0,z=0;const r=[f[2],0,-f[0]],l=Math.hypot(r[0],r[2])||1;r[0]/=l;r[2]/=l;for(const[a,b]of[[0,0],[.14,0],[-.14,0],[0,.14],[0,-.14]]){const v=[f[0]+r[0]*a,f[1]+b,f[2]+r[2]*a],m=Math.hypot(...v),t=rayWorld(o[0],o[1],o[2],v[0]/m+1e-7,v[1]/m+1e-7,v[2]/m+1e-7,24)?RH.t:24;const w=a||b?1:2;d+=t*w;n+=w;const s=Math.max(.2,t-.35);x+=(o[0]+v[0]/m*s)*w;y+=(o[1]+v[1]/m*s)*w;z+=(o[2]+v[2]/m*s)*w;}d/=n;const k=.35,i=(bodyCam?1.35:.9)*MAP.env.torch/(1+d*d*.012)*Math.min(1,d/1.2);BNC[0]=lerp(BNC[0],x/n,k);BNC[1]=lerp(BNC[1],y/n,k);BNC[2]=lerp(BNC[2],z/n,k);BNC[3]=lerp(BNC[3],i*Math.min(1,.35+d*.11),k);}
function lampK(l){if(vsOn&&l.zo)return 0;return l.k===0?1:l.k===1?(power?1:0):l.k===2?(power?1:flick(l.ph||l.x*3.7,.62)):.5+.5*Math.sin(time*5);}
function pickLights(){const A=[];for(const l of LIT){const k=lampK(l);if(k<=0)continue;const ind=!l.zo&&l.b!==RM.O&&l.b!==RM.H&&l.k!==3;const d=Math.hypot(l.x-P.x,l.z-P.z),f=clamp((27-d)/6,0,1);if(f>0)A.push([d-l.r*.35+(ind?3:0),l,k*f,ind]);}A.sort((a,b)=>a[0]-b[0]);uL.fill(0);uLC.fill(0);
  uLD.fill(1);A.slice(0,NLIT).forEach(([,l,k,ind],i)=>{uLD[i]=ind?0:1;uL.set([l.x,l.y,l.z,l.r],i*4);uLB.set(l.b,i*4);const q=bodyCam?k*.6:k;uLC.set([l.c[0]*q,l.c[1]*q,l.c[2]*q],i*3);});}
function setU(pg,vp,cam,f,w){const u=pg.u;gl.useProgram(pg.p);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniformMatrix4fv(u.uLVP,false,LVP);gl.uniform3fv(u.uSun,SUN);gl.uniform3fv(u.uCam,cam);gl.uniform3fv(u.uCamF,f);gl.uniform4f(u.uTorch,1,.97,.91,(bodyCam?4.8:2.5)*MAP.env.torch);gl.uniform4fv(u.uFlash,flashW);gl.uniform4fv(u.uL,uL);gl.uniform1fv(u.uLD,uLD);gl.uniform1f(u.uGIk,giK());setEnv(u);gl.uniform4fv(u.uBnc,BNC);gl.uniform1i(u.uG0,10);gl.uniform1i(u.uG1,11);gl.uniform4fv(u.uLB,uLB);gl.uniform3fv(u.uLC,uLC);gl.uniform1f(u.uWpn,w);gl.uniform1f(u.uBody,bodyCam?1:0);gl.uniform1i(u.uTex,0);gl.uniform1i(u.uSh,1);gl.uniform1i(u.uNrm,2);gl.uniform1i(u.uTSh,4);gl.uniformMatrix4fv(u.uTVP,false,TVP);gl.uniform1i(u.uHA,8);gl.uniform1i(u.uHN,9);gl.uniform1i(u.uZA,5);gl.uniform1i(u.uZN,6);gl.uniform1i(u.uZM,7);}
let TVP=mat.id();
function drawList(L){let cur=null,em=0;const u=PM.u;for(const d of L){if(d.mesh!==cur){gl.bindVertexArray(d.mesh.vao);cur=d.mesh;}gl.uniformMatrix4fv(u.uM,false,d.m);const e=d.em?1:0;if(e!==em){gl.uniform1f(u.uMode,e?3:0);em=e;}if(e)gl.uniform1f(u.uA,d.k||1);gl.uniform4fv(u.uTint,d.c);gl.uniform1f(u.uTile,DT[d.c[3]]);gl.uniform1f(u.uKind,d.mesh.kind);gl.drawElements(gl.TRIANGLES,d.mesh.n,gl.UNSIGNED_SHORT,0);}if(em)gl.uniform1f(u.uMode,0);}
function drawGuns(Q){const u=PZ.u;gl.uniform1f(u.uGunK,1);for(const g of Q){const m=GUNM[g.id];if(!m)continue;gl.bindVertexArray(m.vao);gl.uniformMatrix4fv(u.uBn,false,g.bn);gl.uniform1f(u.uLay,7+GID.indexOf(g.id));g.up?gl.uniform3f(u.uCloth,2.2,.55,3.4):gl.uniform3f(u.uCloth,1,1,1);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);}gl.uniform1f(u.uGunK,0);}
const ID=mat.id(),FOG=Array.from({length:12},(_,i)=>({a:i*2.4,r:4+i%4*6,s:5+i%3*2.5})),DUST=Array.from({length:34},()=>[Math.random(),Math.random(),Math.random(),Math.random()*9]);
let shDone=false;
function render(){
  const aim=camBasis(),ey0=[P.x,P.y+P.eye+Math.abs(Math.sin(P.bob))*.032*P.bobAmt*(1-P.adsA*.7)-P.land,P.z],D=WP[curW().id],F=[aim.fx,aim.fy,aim.fz];bodyCamera(aim);
  const on=bodyCam&&cam.k>0&&state!=='menu',yw=on?cam.oy:aim.yaw,pt_=on?cam.op:aim.pitch,cp_=Math.cos(pt_),b={yaw:yw,pitch:pt_,fx:-Math.sin(yw)*cp_,fy:Math.sin(pt_),fz:-Math.cos(yw)*cp_,rx:Math.cos(yw),rz:-Math.sin(yw)};
  const roll=P.tilt+Math.sin(P.bob)*.004*P.bobAmt+(P.slideT>0?-.05:0);
  const cw=mat.mul(mat.mul(mat.mul(mat.T(ey0[0],ey0[1],ey0[2]),mat.RY(aim.yaw)),mat.RX(aim.pitch)),mat.RZ(roll));          // the gun and its torch follow the aim
  const eye=on?[ey0[0]+b.rx*cam.dx+b.fx*cam.dz,ey0[1]+cam.dy,ey0[2]+b.rz*cam.dx+b.fz*cam.dz]:ey0,cc=mat.mul(mat.mul(mat.mul(mat.T(eye[0],eye[1],eye[2]),mat.RY(b.yaw)),mat.RX(b.pitch)),mat.RZ(roll+(on?cam.r:0))),view=mat.inv(cc);
  const wide=f=>2*Math.atan(Math.tan(f/2)*cam.S),fov=wide(fovFor(lerp(1.13,D.adsF,P.adsA)+P.sprintA*.07+(P.slideT>0?.08:0))),proj=mat.persp(fov,W/H,.08,400),vp=mat.mul(proj,view);cam.hf=fov/2;
  {const t=Math.tan(fov/2);let dy=aim.yaw-b.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;const q=on?lensPt(-Math.tan(dy)/(t*W/H),Math.tan(aim.pitch-b.pitch)/t):[0,0],T_=`translate(${q[0]*VW/2}px,${-q[1]*VH/2}px)`;$('aimbox').style.transform=T_;}
  const L=[],G=[],Z=[];for(const e of enemies){if(e.bot&&!e.dead)poseB(e);else poseZ(e);const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>3&&(dx*b.fx+dz*b.fz)/d<.05)continue;if(d<42)Z.push(e);}
  drawProps(L,G);if(vsOn)drawBots(G,F,eye);pickLights();torchBounce(ey0,F);
  for(const l of LAMPS){if(vsOn&&l.zo)continue;const d=Math.hypot(l.x-P.x,l.z-P.z);if(d>42||d>3&&((l.x-P.x)*b.fx+(l.z-P.z)*b.fz)/d<-.1)continue;const k=lampK(l)*(l.f?.8+.2*Math.sin(time*9+l.x*40):1),s=l.s||0;if(l.gl){L.push({mesh:BOX,m:sc(mat.T(l.x,l.y,l.z),.38,.36,.02),c:C4(l.c),em:1,k:.42});continue;}if(l.v){L.push({mesh:BOX,m:sc(mat.T(l.x,l.y,l.z),.035,l.v*1.2,.035),c:C4(l.c),em:1,k:.15+k*1.2});if(k>.05)G.push({x:l.x,y:l.y,z:l.z,s:.5,sy:1.1,c:l.c,a:.22*k});continue;}if(l.tb){for(const e of[-.09,.09])L.push({mesh:CYL,m:sc(rz(mat.T(l.x,l.y,l.z+e),Math.PI/2),.038,1.46,.038),c:C4(l.c),em:1,k:.12+k*1.5});if(k>.05){G.push({x:l.x,y:l.y-.05,z:l.z,s:2.2,sy:1.3,c:l.c,a:.20*k});G.push({x:l.x,y:l.y-1.2,z:l.z,s:3.0,sy:3.1,c:l.c,a:.04*k});}continue;}if(s){L.push({mesh:BOX,m:sc(mat.T(l.x,l.y,l.z),s,.03+s*.3,s*.9),c:C4(l.c),em:1,k:.25+k*1.1});}else L.push({mesh:BOX,m:sc(mat.T(l.x,l.y,l.z),l.k===2&&l.y>4?.34:1.4,.03,l.k===2&&l.y>4?.34:.26),c:C4(l.c),em:1,k:.10+k*1.15});
    if(k>.05&&l.k!==3&&!s){G.push({x:l.x,y:l.y,z:l.z,s:2.4,c:l.c,a:.20*k});G.push({x:l.x,y:l.y-1.25,z:l.z,s:3.1,sy:3.3,c:l.c,a:.045*k});}else if(l.k===3)G.push({x:l.x,y:l.y,z:l.z,s:3,c:l.c,a:.5*k});else if(s&&k>.05)G.push({x:l.x,y:l.y,z:l.z,s:l.f?.42:s*3.5,c:l.c,a:.18*k});}
  for(const p of projs)L.push({mesh:SPH,m:sc(rx(mat.T(p.x,p.y,p.z),p.r||0),.07,.10,.07),c:G_OLV});
  for(const s of shells)L.push({mesh:CYL,m:sc(rx(ry(mat.T(s.x,s.y,s.z),s.r),s.r*1.3),s.b?.02:.011,s.b?.06:.038,s.b?.02:.011),c:s.b?C4([.6,.1,.08],10):G_BRASS});
  for(const d of decals)L.push({mesh:BOX,m:sc(mat.T(d.x,d.y,d.z),d.nx?.004:d.s,d.ny?.004:d.s,d.nz?.004:d.s),c:C4([.05,.05,.05],10)});
  const scoped=D.scope&&P.adsA>.8;$('scope').style.display=scoped&&state==='play'?'block':'none';
  const WL=[],HL=[];let wm=null;if(state!=='menu')wm=drawWeapon(WL,HL,cw);
  if(!shDone){shDone=true;gl.bindFramebuffer(gl.FRAMEBUFFER,shFB);gl.viewport(0,0,SHN,SHN);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);gl.useProgram(PD.p);gl.uniformMatrix4fv(PD.u.uLVP,false,LVP);gl.uniformMatrix4fv(PD.u.uM,false,ID);drawStatic(0,0,0,0,true);gl.disable(gl.POLYGON_OFFSET_FILL);}
  { // flashlight shadow: the lamp sits beside the gun, so shadows fall slightly to the left of what casts them
    const o=mat.pt(cw,.20,-.16,.02),tv=mat.inv(mat.mul(mat.mul(mat.T(o[0],o[1],o[2]),mat.RY(aim.yaw)),mat.RX(aim.pitch)));TVP=mat.mul(mat.persp(1.15,1,.22,34),tv);const sunNear=MAP.env.day>0;
    if(sunNear){const R=17,q=Math.hypot(aim.fx,aim.fz)||1,cx=P.x+aim.fx/q*11,cz=P.z+aim.fz/q*11,V=mat.lookAt([cx+SUN[0]*60,SUN[1]*60,cz+SUN[2]*60],[cx,0,cz],[0,1,0]),g=R*2/TSN,s=mat.pt(V,0,0,0);V[12]+=Math.round(s[0]/g)*g-s[0];V[13]+=Math.round(s[1]/g)*g-s[1];TVP=mat.mul(mat.ortho(-R,R,-R,R,1,125),V);}       // by day the same map holds crisp sun shadows around the player
    gl.bindFramebuffer(gl.FRAMEBUFFER,tsFB);gl.viewport(0,0,TSN,TSN);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
    gl.useProgram(PD.p);gl.uniformMatrix4fv(PD.u.uLVP,false,TVP);gl.uniformMatrix4fv(PD.u.uM,false,ID);{const l=Math.hypot(aim.fx,aim.fz)||1,st_=Math.abs(aim.pitch)>.7;sunNear?drawStatic(34,3.2,aim.fx/l,aim.fz/l):drawStatic(26,st_?3.2:.75,aim.fx/l,aim.fz/l);}
    for(const d of L){if(d.em)continue;gl.bindVertexArray(d.mesh.vao);gl.uniformMatrix4fv(PD.u.uM,false,d.m);gl.drawElements(gl.TRIANGLES,d.mesh.n,gl.UNSIGNED_SHORT,0);}
    gl.useProgram(PZD.p);gl.uniformMatrix4fv(PZD.u.uVP,false,TVP);for(const e of Z){if(Math.hypot(e.x-P.x,e.z-P.z)>22)continue;const m=ZM[e.mesh];gl.bindVertexArray(m.vao);gl.uniformMatrix4fv(PZD.u.uBn,false,e.bn);gl.drawElements(gl.TRIANGLES,e.noHead?m.nb:m.n,gl.UNSIGNED_SHORT,0);}
    gl.disable(gl.POLYGON_OFFSET_FILL);}
  ensureRT();gl.bindFramebuffer(gl.FRAMEBUFFER,RT.s.fb);gl.viewport(0,0,W,H);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,TEX);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D_ARRAY,NRM);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shTex);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tsTex);[ZTA,ZTN,ZTM,HTA,HTN].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE5+i);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);});GIT.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE10+i);gl.bindTexture(gl.TEXTURE_3D,t);});
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.disable(gl.BLEND);
  const u=PM.u;setU(PM,vp,eye,F,0);gl.uniform1f(u.uMode,0);gl.uniform1f(u.uA,1);gl.uniform1f(u.uDyn,0);gl.uniformMatrix4fv(u.uM,false,ID);
  {const l=Math.hypot(b.fx,b.fz)||1;drawStatic(95,Math.abs(b.pitch)>.6?3.2:Math.atan(Math.tan(fov/2)*W/H)+.12,b.fx/l,b.fz/l);}
  gl.uniform1f(u.uDyn,1);gl.vertexAttrib4f(3,1,1,1,0);drawList(L);
  gl.disable(gl.CULL_FACE);setU(PZ,vp,eye,F,0);drawGuns(GW);gl.enable(gl.CULL_FACE);
  if(Z.length){gl.disable(gl.CULL_FACE);for(const e of Z){const m=ZM[e.mesh];gl.bindVertexArray(m.vao);gl.uniformMatrix4fv(PZ.u.uBn,false,e.bn);gl.uniform3fv(PZ.u.uCloth,e.cloth);gl.uniform1f(PZ.u.uSold,e.bot?1:0);const g=e.dead?Math.max(0,.4-e.deadT):.55;gl.uniform4f(PZ.u.uGlow,1,e.brute?.16:.50,.06,g+.03);gl.uniform1f(PZ.u.uLay,ZLAY[e.mesh]);gl.drawElements(gl.TRIANGLES,m.nb,gl.UNSIGNED_SHORT,0);if(!e.noHead){gl.uniform1f(PZ.u.uLay,ZLAY[e.mesh]+1);gl.drawElements(gl.TRIANGLES,m.n-m.nb,gl.UNSIGNED_SHORT,m.nb*2);}}gl.enable(gl.CULL_FACE);}
  gl.depthFunc(gl.LEQUAL);gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.uIVP,false,mat.inv(vp));gl.uniform3fv(PS.u.uSun,SUN);gl.uniform1f(PS.u.uT,time);{const e=MAP.env,k=e.skyK||1;gl.uniform1f(PS.u.uEx,e.ex||1);gl.uniform3f(PS.u.uZen,...e.zen.map(v=>v*k));gl.uniform3f(PS.u.uHor,...e.hor.map(v=>v*k));gl.uniform3f(PS.u.uSunC,...e.sun.map(v=>v*Math.sqrt(e.sunK||1)));}gl.uniform1f(PS.u.uDay,MAP.env.day);gl.uniform1f(PS.u.uCloud,MAP.env.cloud||0);gl.bindVertexArray(null);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,3);
  if(rscale>.55){aoPass(proj);if(MAP.refl)ssrPass(proj,cc);}
  gl.useProgram(PM.p);gl.enable(gl.BLEND);gl.depthMask(false);gl.uniform1f(u.uTile,0);
  const bb=mat.mul(mat.RY(b.yaw),mat.RX(b.pitch)),Q=()=>gl.drawElements(gl.TRIANGLES,BOX.n,gl.UNSIGNED_SHORT,0),bill=(x,y,z,s,sy,c,a)=>{gl.uniform1f(u.uA,a);gl.uniform4f(u.uTint,c[0],c[1],c[2],0);gl.uniformMatrix4fv(u.uM,false,sc(mat.mul(mat.T(x,y,z),bb),s,sy,.001));Q();};
  gl.bindVertexArray(BOX.vao);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.uniform1f(u.uMode,2);
  for(const e of Z){if(e.st==='rise')continue;gl.uniform1f(u.uA,MAP.env.day?.38:MAP.env.all?.55:.75);gl.uniform4f(u.uTint,0,0,0,0);const s=e.sc*(e.dead||e.crawl?1.7:1.15);gl.uniformMatrix4fv(u.uM,false,sc(mat.T(e.x,.024,e.z),s,.001,s));Q();}
  gl.uniform1f(u.uMode,2.3);pools.forEach((p,i)=>{p.t+=.016;const s=p.s*Math.min(1,.15+p.t/3);gl.uniform1f(u.uA,p.r);gl.uniform4f(u.uTint,.055,.004,.003,0);const m=p.nx||p.nz||p.ny?mat.T(p.x,p.y,p.z):mat.T(p.x,.018+i*.0003,p.z);gl.uniformMatrix4fv(u.uM,false,sc(m,p.nx?.001:s,p.nx||p.nz?s:.001,p.nz?.001:s));Q();});
  gl.uniform1f(u.uMode,2);
  if(MAP.id==='hosp')for(const f of FOG){const a=f.a+time*.012,x=Math.cos(a)*f.r,z=Math.sin(a)*f.r,o=f.r>12?30:0;bill(o?Math.cos(a)*(o+f.s*.2):x*.8,1.1,o?Math.sin(a)*o:z*.7,f.s*1.5,f.s*.55,[.085,.105,.13],.15);}
  for(const p of parts){if(p.mode!==2)continue;const s=p.s*(1+(1-p.l/p.m)*p.g*3);bill(p.x,p.y,p.z,s,s,p.c,Math.min(1,p.a*(p.l/p.m)));}
  gl.blendFunc(gl.ONE,gl.ONE);gl.uniform1f(u.uMode,1);
  for(const p of parts){if(p.mode!==1)continue;const s=p.s*(1+(1-p.l/p.m)*p.g*3);bill(p.x,p.y,p.z,s,s,p.c,p.a*(p.l/p.m));}
  for(const g of G)bill(g.x,g.y,g.z,g.s,g.sy||g.s,g.c,g.a);
  for(const d of DUST){const r=(a,o,c)=>{let v=(a*9+o-c)%9;if(v<0)v+=9;return v-4.5+c;};const x=r(d[0],time*.07,P.x),z=r(d[2],time*.05,P.z),y=.2+d[1]*2.8+Math.sin(time*.3+d[3])*.2,dx=x-eye[0],dy=y-eye[1],dz=z-eye[2],l=Math.hypot(dx,dy,dz);const c=(dx*F[0]+dy*F[1]+dz*F[2])/l;if(c>.88)bill(x,y,z,.018,.018,[1,.96,.85],clamp((c-.88)*9,0,.8)*clamp(1.4-l*.25,0,1));}
  for(const t of tracers){let dx=t.bx-t.ax,dy=t.by-t.ay,dz=t.bz-t.az;const len=Math.hypot(dx,dy,dz);if(len<1.5)continue;dx/=len;dy/=len;dz/=len;
    const k=1-t.t/t.m,s0=Math.min(len*.9,len*k*.8+.6),s1=Math.min(len,s0+Math.min(len*.5,10)),ml=(s1-s0),mc=(s0+s1)/2;let xx=dz,xz=-dx;let xl=Math.hypot(xx,xz);if(xl<1e-4){xx=1;xz=0;xl=1;}xx/=xl;xz/=xl;const yx=dy*xz,yy=dz*xx-dx*xz,yz=-dy*xx,w=.016+len*.0003;
    gl.uniform1f(u.uA,1.7);t.up?gl.uniform4f(u.uTint,.75,.3,1,0):gl.uniform4f(u.uTint,1,.78,.45,0);gl.uniformMatrix4fv(u.uM,false,new Float32Array([xx*w,0,xz*w,0,yx*w,yy*w,yz*w,0,dx*ml,dy*ml,dz*ml,0,t.ax+dx*mc,t.ay+dy*mc,t.az+dz*mc,1]));Q();}
  for(const f of flashes)if(!f.vm)bill(f.x,f.y,f.z,f.s,f.s,[1,.7,.3],2.2);
  gl.disable(gl.BLEND);gl.depthMask(true);
  if(wm&&!P.dead&&!scoped){gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.CULL_FACE);
    const vpw=mat.mul(mat.persp(wide(fovFor(lerp(.95,.80,P.adsA))),W/H,.015,8),view);setU(PM,vpw,eye,F,1);gl.uniform1f(u.uMode,0);gl.uniform1f(u.uA,1);drawList(WL);
    gl.disable(gl.CULL_FACE);setU(PZ,vpw,eye,F,1);gl.uniform1f(PZ.u.uSold,0);gl.uniform3f(PZ.u.uCloth,1,1,1);drawGuns(GV);gl.uniform3f(PZ.u.uCloth,1,1,1);gl.uniform1f(PZ.u.uLay,6);for(const h of HL){for(let i=0;i<2;i++)IDM.set(h.m,i*16);gl.uniformMatrix4fv(PZ.u.uBn,false,IDM);const m=HANDS[h.i];gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);}
    gl.useProgram(PM.p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.uniform1f(u.uMode,1);gl.uniform1f(u.uTile,0);gl.bindVertexArray(BOX.vao);
    if(D.dz!==null){gl.uniform1f(u.uA,P.adsA*2.5+.4);gl.uniform4f(u.uTint,1,.12,.08,0);gl.uniformMatrix4fv(u.uM,false,sc(tr(wm,0,D.sy,D.dz),.0042,.0042,.0005));Q();}
    for(const f of flashes){if(!f.vm)continue;const q=mat.mul(mat.T(muzzleW[0],muzzleW[1],muzzleW[2]),bb);gl.uniform4f(u.uTint,1,.74,.36,0);for(const[r,sx,sy,a]of[[0,1,.34,2.4],[1.05,.9,.28,2.2],[2.1,.95,.3,2.2],[0,.5,.5,2.8]]){gl.uniform1f(u.uA,a);gl.uniformMatrix4fv(u.uM,false,sc(rz(q,f.r+r),f.s*sx,f.s*sy,.001));Q();}}
    gl.disable(gl.BLEND);gl.depthMask(true);}
  post();}
function updateFx(dt){
  for(const a of[tracers,flashes])for(let i=a.length-1;i>=0;i--){a[i].t-=dt;if(a[i].t<=0)a.splice(i,1);}
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.l-=dt;if(p.l<=0||p.y<.01&&p.mode===2&&p.gr<-5){parts.splice(i,1);continue;}p.vy+=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if((p.mode===2&&p.gr>-5)||p.s>.3){p.vx*=1-dt*3;p.vz*=1-dt*3;}}if(parts.length>320)parts.splice(0,parts.length-320);
  for(let i=shells.length-1;i>=0;i--){const s=shells[i];s.l-=dt;if(s.l<=0){shells.splice(i,1);continue;}s.vy-=14*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.r+=s.rv*dt;if(s.y<.02){s.y=.02;if(Math.abs(s.vy)>1.2)sNoise(.03,'bandpass',5200,.05,0,8);s.vy*=-.35;s.vx*=.5;s.vz*=.5;s.rv*=.4;}}
  for(const p of planks){p.t+=dt;if(p.y>.05||p.vy>0){p.vy-=12*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rz=(p.rz||0)+p.rv*dt;if(p.y<.04){p.y=.04;p.vy=0;p.rz=0;sNoise(.07,'lowpass',500,.2);}}}planks=planks.filter(p=>p.t<14);
  flashW[3]=Math.max(0,flashW[3]-dt*55);const h=clamp(1-P.hp/(maxHp()*.75),0,1);hurtV=lerp(hurtV,h,Math.min(1,dt*6));}
let recS='';
function recTick(){const d=new Date(),z=n=>String(n).padStart(2,'0'),t=`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`;if(t!==recS){recS=t;$('recT').textContent=t;}}
setInterval(recTick,250);recTick();
let hudT=0;
const rd=$('radar').getContext('2d');
function radar(){const c=rd,R=60;c.clearRect(0,0,120,120);c.save();c.beginPath();c.arc(R,R,R-1,0,TAU);c.clip();c.fillStyle='rgba(8,12,14,.55)';c.fillRect(0,0,120,120);c.translate(R,R);c.rotate(P.yaw);const k=3;c.translate(-P.x*k,-P.z*k);c.fillStyle='rgba(190,205,205,.30)';for(const q of cols)if(q[3]>1.2&&q[2]<.9)c.fillRect(q[0]*k,q[4]*k,Math.max(1,(q[1]-q[0])*k),Math.max(1,(q[5]-q[4])*k));
  c.fillStyle='#ffb35a';for(const d of doors)if(!d.open)c.fillRect((d.x-.8)*k,(d.z-.8)*k,1.6*k,1.6*k);c.fillStyle='#6bf08a';for(const p of pickups){c.beginPath();c.arc(p.x*k,p.z*k,3.5,0,TAU);c.fill();}c.fillStyle='#ff4a38';for(const e of enemies)if(!e.dead&&e.st!=='rise'){c.beginPath();c.arc(e.x*k,e.z*k,e.brute?4.5:3,0,TAU);c.fill();}c.restore();c.fillStyle='#fff';c.beginPath();c.moveTo(R,R-6);c.lineTo(R+4,R+5);c.lineTo(R-4,R+5);c.fill();c.strokeStyle='rgba(255,255,255,.25)';c.beginPath();c.arc(R,R,R-1,0,TAU);c.stroke();}
function updateHud(dt){hudT-=dt;const S=curW(),D=WP[S.id],b=P.bloom+(P.ads?0:D.sp)+Math.hypot(P.vx,P.vz)/4.2*.010+(P.ground?0:.03),g=5+b*900,x=$('xh').children,o=(P.adsA>.5||P.sprintA>.5||P.dead||P.reloadT>0||P.swT>0||P.knT>0)?0:.9;
  $('xh').style.opacity=o;if(o){x[0].style.transform=`translate(${-g-8}px,-1px)`;x[1].style.transform=`translate(${g}px,-1px)`;x[2].style.transform=`translate(-1px,${-g-8}px)`;x[3].style.transform=`translate(-1px,${g}px)`;}
  if(hudT>0)return;hudT=.1;if(!bodyCam)radar();else{const sg=curW(),sig=sg.id+sg.mag+sg.res+P.pts+score.join();if(sig!==hudSig){hudSig=sig;hudOn=time+2.6;}$('hud').classList.toggle('show',time<hudOn||!!IAcur||P.reloadT>0||sg.mag<=Math.max(1,magOf(sg)*.25)||breakT>0);}$('dmg').style.opacity=clamp(hurtV*1.1,0,1);
  $('round').textContent=vsOn?score[0]+' - '+score[1]:Math.max(1,round);$('pts').textContent=vsOn?Math.floor(Math.max(0,clock)/60)+':'+String(Math.floor(Math.max(0,clock)%60)).padStart(2,'0'):P.pts;$('hpfill').style.width=P.hp/maxHp()*100+'%';$('hpfill').style.background=P.hp<maxHp()*.4?'#ff5a4a':'#e9ecea';
  $('aMag').textContent=P.reloadT>0?'--':S.mag;$('aRes').textContent=S.res;$('ammo').classList.toggle('low',S.mag<=Math.max(1,magOf(S)*.25)&&P.reloadT<=0);$('wname').textContent=D.jp+(S.up?' 改':'');const s2=P.slots[P.cur^1];$('w2').textContent=s2?WP[s2.id].jp+(s2.up?' 改':'')+'  '+s2.mag+'/'+s2.res:'';
  $('nades').textContent='●'.repeat(P.nades)+'○'.repeat(Math.max(0,4-P.nades));$('bSw').style.opacity=P.slots[1]?1:.35;$('bNade').style.opacity=P.nades?1:.35;
  const h=Object.keys(P.perks).map(k=>`<i style="--c:rgb(${PERKS[k].c.map(v=>v*255|0)})">${PERKS[k].n.slice(0,1)}</i>`).join('')+(PU.ik>0?`<u>一撃必殺 ${Math.ceil(PU.ik)}</u>`:'')+(PU.dp>0?`<u>×2 ${Math.ceil(PU.dp)}</u>`:'');const pk=$('perks');if(pk._h!==h)pk.innerHTML=pk._h=h;
  let n=toSpawn+Math.max(0,brutes);for(const e of enemies)if(!e.dead)n++;$('left').textContent=vsOn?'':breakT>0?'準備中':'残り '+n;}
let hudSig='',hudOn=0;
function setStyle(){$('root').classList.toggle('body',bodyCam);$('root').classList.toggle('vs',vsOn);hudSig='';}
let last=0;
function frame(t){requestAnimationFrame(frame);let dt=(t-last)/1000;last=t;if(!(dt>0))dt=.016;
  if(state==='play'&&!window.__noscale){if(dt>.034)slow++;else slow=Math.max(0,slow-1);if(slow>45&&rscale>.45){rscale*=.85;slow=0;resize();}}
  dt=Math.min(dt,.05);if(!window.__hold)step(dt);render();}
function step(dt){if(state==='play'){time+=dt;updatePlayer(dt);for(const e of enemies)updateEnemy(e,dt);updateProj(dt);if(vsOn)updateMatch(dt);else updateRounds(dt);updateFx(dt);updateHud(dt);}
  else if(state==='menu'){time+=dt;flashW=MAP.cam?[0,0,0,0]:[.4,2.0,17.4,4];P.yaw=camY+Math.sin(time*.16)*.10;for(const e of enemies)if(!e.bot)e.walk+=dt*1.2;}}

/* ---------- flow ---------- */
function setUI(){const pl=state==='play';$('hud').style.display=pl?'block':'none';$('menu').style.display=pl?'none':'flex';$('touchL').style.display=pl?'block':'none';$('btns').style.display=pl&&isTouch?'block':'none';$('bPause').style.display=pl?'flex':'none';}
let camY=.12;
function menuScene(){resetGame();if(MAP.cam){const c=MAP.cam;P.x=c[0];P.z=c[1];P.eye=1.5;P.pitch=-.02;camY=c[2];enemies=[];[[3.2,.9,0],[5.2,2.3,.5],[6.4,-.3,-.4],[8,3.6,.2]].forEach(([d,s,y],i)=>{const x=P.x-Math.sin(camY)*d+Math.cos(camY)*s,z=P.z-Math.cos(camY)*d-Math.sin(camY)*s;if(zb[cellAt(x,z)])return;const e=mkBot(1,x,z);e.gun=['ar','smg','ar','lmg'][i];e.yaw=Math.atan2(-(P.x-x),-(P.z-z))+y;e.rdy=i?.2:1;e.lamp=MAP.env.torch>.9&&i<2;e.sc=1;});return;}camY=.12;P.x=-1.2;P.z=19;P.eye=1.5;P.yaw=.1;P.pitch=-.03;enemies=[];if(vsOn){[[-.3,15.9,1],[1.7,14.4,1],[3.6,15.3,1],[-2.2,13.6,1]].forEach(([x,z,t],i)=>{const e=mkBot(t,x,z);e.gun=['ar','smg','ar','lmg'][i];e.yaw=Math.atan2(-(P.x-x),-(P.z-z))+[0,.5,-.35,.2][i];e.rdy=i===0?1:.15;e.lamp=i===0||i===2;e.sc=1;e.seed=i*3.1;});return;}round=1;[[-.1,15.6,'walk',0,1],[-2.9,14.6,'jog',0,0],[2.5,13.9,'run',0,1],[-5.4,12.6,'walk',0,0],[1,12.9,'brute',1,2]].forEach(([x,z,g,b,m])=>{const e=mkZ(x,z,g,b);e.mesh=m;e.yaw=Math.atan2(-(P.x-x),-(P.z-z));e.mv=.55;e.sc=b?1.28:1;});round=0;}
function start(){initAudio();reverb();if(state==='over'&&vsOn&&mapSel==='rnd'){showMap(pickMap()).then(start);return;}if(state==='menu'||state==='over'){resetGame();}state='play';setUI();if(!isTouch)lock();}
function pause(){if(state!=='play'||P.dead)return;state='pause';inp.fire=inp.auto=inp.use=false;$('sub').textContent='一時停止中';$('go').textContent='再開';$('stats').style.display='none';setUI();if(document.pointerLockElement)document.exitPointerLock();}
function gameOver(){state='over';inp.fire=inp.use=false;if(vsOn){const w=score[0]-score[1];$('sub').textContent='試合終了';$('go').textContent='もう一度';const acc=shots?Math.round(hitsN/shots*100):0;$('stats').style.display='block';$('stats').innerHTML=`<h2>${w>0?'勝利':w<0?'敗北':'引き分け'}　${score[0]} - ${score[1]}</h2>`+[['自分の撃破数',kills],['ヘッドショット',heads],['命中率',acc+'%']].map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('');$('best').textContent='';setUI();if(document.pointerLockElement)document.exitPointerLock();return;}let best=0;try{best=+localStorage.getItem('yz_round')||0;if(round>best){best=round;localStorage.setItem('yz_round',best);}}catch(e){}
  $('sub').textContent='ゲームオーバー';$('go').textContent='もう一度';const acc=shots?Math.round(hitsN/shots*100):0;
  $('stats').style.display='block';$('stats').innerHTML=`<h2>ラウンド ${round} まで生き残った</h2>`+[['撃破数',kills],['ヘッドショット',heads],['ナイフキル',knifes],['獲得ポイント',earned],['命中率',acc+'%']].map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('');
  $('best').textContent='自己ベスト　ラウンド '+best;setUI();if(document.pointerLockElement)document.exitPointerLock();}
$('go').addEventListener('click',start);
const keep=(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}};
$('sens').addEventListener('input',e=>{sens=+e.target.value;keep('yz_sens',sens);});
$('land').addEventListener('change',e=>{forceLand=e.target.checked;keep('yz_land',forceLand?1:0);layout();});
$('auto').addEventListener('change',e=>{autoFire=e.target.checked;keep('yz_auto',autoFire?1:0);placeButtons();});
try{const s=+localStorage.getItem('yz_sens');if(s){sens=s;$('sens').value=s;}const b=+localStorage.getItem('yz_round');if(b)$('best').textContent='自己ベスト　ラウンド '+b;if(localStorage.getItem('yz_land')==='0'){forceLand=false;$('land').checked=false;}if(localStorage.getItem('yz_auto')==='1'){autoFire=true;$('auto').checked=true;}}catch(e){}
$('body').addEventListener('change',e=>{bodyCam=e.target.checked;keep('yz_body',bodyCam?1:0);setStyle();});
$('shk').addEventListener('input',e=>{shakeAmt=+e.target.value;keep('yz_shake',shakeAmt);});
try{if(localStorage.getItem('yz_body')==='0'){bodyCam=false;$('body').checked=false;}const q=localStorage.getItem('yz_shake');if(q!==null){shakeAmt=+q;$('shk').value=q;}}catch(e){}
$('map').innerHTML=Object.keys(MAPS).map(k=>`<option value="${k}">${MAPS[k].n}</option>`).join('')+'<option value="rnd">おまかせ（毎回変わる）</option>';
let mapSel='hosp';try{const m=localStorage.getItem('yz_map');if(m&&(MAPS[m]||m==='rnd'))mapSel=m;}catch(e){}$('map').value=mapSel;
const pickMap=()=>!vsOn?'hosp':mapSel==='rnd'?Object.keys(MAPS)[Math.random()*Object.keys(MAPS).length|0]:mapSel;
function showMap(id){const g=$('go');g.disabled=$('map').disabled=true;g.textContent='読み込み中…';state='menu';$('stats').style.display='none';$('mapN').textContent=MAPS[id].n;const p=MAP&&MAP.id===id?mapLoad:loadMap(id);menuScene();setUI();return p.then(()=>{$('map').disabled=false;if(booted){g.disabled=false;g.textContent='出撃';}});}
$('map').addEventListener('change',e=>{mapSel=e.target.value;keep('yz_map',mapSel);showMap(pickMap());});
$('bri').addEventListener('input',e=>{brightK=+e.target.value;keep('yz_bri',brightK);});try{const b=+localStorage.getItem('yz_bri');if(b>.4){brightK=b;$('bri').value=b;}}catch(e){}
let booted=false;
const setMode=()=>{setStyle();$('root').classList.toggle('vs',vsOn);$('sub').textContent=vsOn?'4対4。先に'+GOAL+'人倒したチームの勝ち':'ゾンビの群れから何ラウンド生き残れるか';};
$('mode').addEventListener('change',e=>{vsOn=e.target.value==='vs';keep('yz_mode',e.target.value);setMode();showMap(pickMap());});
$('gunSel').addEventListener('change',e=>{vsGun=e.target.value;keep('yz_gun',vsGun);});$('lvl').addEventListener('change',e=>{vsSkill=+e.target.value;keep('yz_lvl',vsSkill);});
try{const m=localStorage.getItem('yz_mode');if(m){vsOn=m==='vs';$('mode').value=m;}const g=localStorage.getItem('yz_gun');if(g&&WP[g]){vsGun=g;$('gunSel').value=g;}const l=localStorage.getItem('yz_lvl');if(l){vsSkill=+l;$('lvl').value=l;}}catch(e){}
setMode();
$('bPause').addEventListener('click',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});

/* ---------- input ---------- */
function look(dx,dy,k){let s=k*sens*lerp(1,WP[curW().id].adsF/1.13,P.adsA);if(isTouch&&state==='play'&&near(.055))s*=.62;P.yaw-=dx*s;P.pitch=clamp(P.pitch-dy*s,-1.45,1.45);P.swx=clamp(P.swx-dx*s*.02,-.02,.02);P.swy=clamp(P.swy+dy*s*.02,-.02,.02);}
let locked=false;
function lock(){try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(e){}}
document.addEventListener('pointerlockchange',()=>{const l=document.pointerLockElement===cv;if(locked&&!l&&state==='play')pause();locked=l;});
addEventListener('keydown',e=>{if(state!=='play')return;keys[e.code]=true;if(!e.repeat){const c=e.code;if(c==='KeyR')startReload();if(c==='KeyC'||c==='ControlLeft')crouchKey();if(c==='KeyQ'||c==='Digit1'&&P.cur!==0||c==='Digit2'&&P.cur!==1)switchWeapon();if(c==='KeyF'||c==='KeyE'){inp.pick=true;inp.use=true;}if(c==='KeyV')knife();if(c==='KeyG')nade();if(c==='Escape'||c==='KeyP')pause();}
  if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyF'||e.code==='KeyE')inp.use=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;inp.fire=inp.use=false;});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',()=>{if(state==='play')switchWeapon();},{passive:true});
let lastTouch=-1e9;const fromTouch=e=>(e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents)||performance.now()-lastTouch<900;
document.addEventListener('mousemove',e=>{if(state!=='play'||fromTouch(e))return;look(e.movementX||0,e.movementY||0,.0022);});
document.addEventListener('mousedown',e=>{if(state!=='play'||fromTouch(e))return;if(e.target.closest&&e.target.closest('#btns,#bPause,#menu'))return;initAudio();if(!locked)lock();if(e.button===0)inp.fire=true;if(e.button===2)setAds(true);});
document.addEventListener('mouseup',e=>{if(fromTouch(e))return;if(e.button===0)inp.fire=false;if(e.button===2)setAds(false);});
const TL=$('touchL'),stick=$('stick');let joyId=null,jox=0,joy=0;const lookP=new Map();
function touchOn(){if(!isTouch){isTouch=true;layout();placeButtons();setUI();}}
if(matchMedia('(pointer:coarse)').matches)isTouch=true;
TL.addEventListener('pointerdown',e=>{if(state!=='play')return;e.preventDefault();initAudio();
  if(e.pointerType==='mouse')return;
  lastTouch=performance.now();touchOn();try{TL.setPointerCapture(e.pointerId);}catch(_){}
  const x=LX(e),y=LY(e);
  if(x<VW*.42&&joyId===null){joyId=e.pointerId;jox=x;joy=y;stick.style.display='block';stick.style.left=jox+'px';stick.style.top=joy+'px';stick.firstElementChild.style.transform='';}
  else lookP.set(e.pointerId,[x,y]);});
TL.addEventListener('pointermove',e=>{if(state!=='play')return;
  if(e.pointerType==='mouse')return;const x=LX(e),y=LY(e);
  if(e.pointerId===joyId){let dx=x-jox,dy=y-joy;const d=Math.hypot(dx,dy),R=52;if(d>R){dx*=R/d;dy*=R/d;}inp.mx=dx/R;inp.my=-dy/R;inp.joyMag=Math.min(1,d/R);stick.firstElementChild.style.transform=`translate(${dx}px,${dy}px)`;}
  else if(lookP.has(e.pointerId)){const p=lookP.get(e.pointerId);look(x-p[0],y-p[1],.0052);p[0]=x;p[1]=y;}});
const tEnd=e=>{if(e.pointerType==='mouse')return;lastTouch=performance.now();
  if(e.pointerId===joyId){joyId=null;inp.mx=inp.my=inp.joyMag=0;stick.style.display='none';}lookP.delete(e.pointerId);};
TL.addEventListener('pointerup',tEnd);TL.addEventListener('pointercancel',tEnd);
/* ---------- touch buttons: centre measured from the bottom corner, radius; the player can move and resize them ---------- */
const BT0={bFire:[86,112,47],bAds:[200,76,37],bJump:[50,218,29],bRel:[138,218,29],bCr:[296,50,31],bSw:[226,172,28],bPick:[314,146,37],bNade:[50,300,26],bKnife:[130,300,26],bFire2:[62,236,34]};
const LEFTB={bFire2:1};let BT=JSON.parse(JSON.stringify(BT0)),editing=false,selB=null,left2=false;
try{const q=JSON.parse(localStorage.getItem('yz_btn')||'null');if(q)for(const k in BT0)if(Array.isArray(q[k])&&q[k].length===3&&q[k].every(Number.isFinite))BT[k]=q[k];left2=localStorage.getItem('yz_left2')==='1';$('lf2').checked=left2;}catch(e){}
const btK=()=>clamp(VH/390,.78,1.25);
function placeButtons(){const k=btK();for(const id in BT){const[x,y,r]=BT[id],s=$(id).style,c=`calc(var(--${LEFTB[id]?'sl':'sr'}) * .6 + ${((x-r)*k).toFixed(1)}px)`;s.width=s.height=(r*2*k).toFixed(1)+'px';s.bottom=`calc(var(--sb) * .5 + ${((y-r)*k).toFixed(1)}px)`;if(LEFTB[id]){s.left=c;s.right='auto';}else{s.right=c;s.left='auto';}s.fontSize=clamp(r*k*.42,11,20).toFixed(1)+'px';}$('bFire2').classList.toggle('off',!left2||autoFire);}
function editButtons(on){editing=on;$('root').classList.toggle('edit',on);if(on){isTouch=true;layout();placeButtons();$('menu').style.display='none';$('btns').style.display='block';$('edit').style.display='flex';pickB($('bFire'));}else{try{localStorage.setItem('yz_btn',JSON.stringify(BT));}catch(e){}$('edit').style.display='none';if(selB)selB.classList.remove('sel');selB=null;setUI();}}
function pickB(el){if(selB)selB.classList.remove('sel');selB=el;el.classList.add('sel');$('eSize').value=BT[el.id][2];$('eName').textContent=el.textContent;}
$('eSize').addEventListener('input',e=>{if(selB){BT[selB.id][2]=+e.target.value;placeButtons();}});
$('eDone').addEventListener('click',()=>editButtons(false));$('eReset').addEventListener('click',()=>{BT=JSON.parse(JSON.stringify(BT0));placeButtons();pickB(selB||$('bFire'));});
$('eOpen').addEventListener('click',()=>editButtons(true));$('lf2').addEventListener('change',e=>{left2=e.target.checked;keep('yz_left2',left2?1:0);placeButtons();});
addEventListener('resize',()=>setTimeout(placeButtons,60));
function btn(id,down,up,drag){const el=$(id);let pid=null,lx=0,ly=0;
  el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(editing){pid=e.pointerId;lx=LX(e);ly=LY(e);try{el.setPointerCapture(pid);}catch(_){}pickB(el);return;}el.classList.add('dn');if(e.pointerType!=='mouse'){lastTouch=performance.now();touchOn();}initAudio();pid=e.pointerId;lx=LX(e);ly=LY(e);try{el.setPointerCapture(pid);}catch(_){}down&&down(el);});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;if(editing){const x=LX(e),y=LY(e),k=btK(),q=BT[id];q[0]=clamp(q[0]+(x-lx)/k*(LEFTB[id]?1:-1),q[2],VW/k-q[2]);q[1]=clamp(q[1]-(y-ly)/k,q[2],VH/k-q[2]);lx=x;ly=y;placeButtons();return;}if(!drag)return;const x=LX(e),y=LY(e);look(x-lx,y-ly,.0052);lx=x;ly=y;});
  const end=e=>{if(e.pointerId!==pid)return;pid=null;el.classList.remove('dn');if(editing)return;up&&up(el);};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);}
btn('bFire',()=>inp.fire=true,()=>inp.fire=false,true);btn('bFire2',()=>inp.fire=true,()=>inp.fire=false,false);
btn('bAds',()=>setAds(!P.ads),null,true);btn('bRel',startReload);btn('bJump',()=>inp.jump=true,null,true);btn('bSw',switchWeapon);btn('bPick',()=>{inp.pick=true;inp.use=true;},()=>inp.use=false,true);
btn('bCr',crouchKey);btn('bKnife',knife,null,true);btn('bNade',nade,null,true);
document.addEventListener('gesturestart',e=>e.preventDefault());

gl.clearColor(0,0,0,0);if(isTouch)rscale=.85;layout();placeButtons();
$('go').disabled=true;$('go').textContent='読み込み中…';const ldT=setInterval(()=>{if(!$('go').disabled){clearInterval(ldT);return;}$('go').textContent='読み込み中 '+Math.round(Math.min(99,loadN/80*100))+'%';},150);loadMap(pickMap());$('mapN').textContent=MAP.n;Promise.all([loadSkins(),loadBaked(),mapLoad]).then(()=>mapLoad).then(()=>{booted=true;$('go').disabled=false;if(state==='menu')$('go').textContent='出撃';});
menuScene();setUI();requestAnimationFrame(frame);
const standalone=(window.matchMedia&&matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches)||navigator.standalone;
if(!standalone&&isTouch&&/github\.io$/.test(location.hostname))$('inst').style.display='block';
if('serviceWorker' in navigator&&/github\.io$/.test(location.hostname))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
