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
  const bw=Math.max(2,W>>2),bh=Math.max(2,H>>2);RT={s:mkRT(W,H,true),a:mkRT(bw,bh,false),b:mkRT(bw,bh,false),o:mkRT(Math.max(2,W>>1),Math.max(2,H>>1),false)};}
function post(){gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(false);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);
  const{s,a,b}=RT;gl.viewport(0,0,a.w,a.h);
  gl.bindFramebuffer(gl.FRAMEBUFFER,a.fb);gl.useProgram(PBR.p);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.uniform1i(PBR.u.uS,0);gl.uniform2f(PBR.u.uPx,1/W,1/H);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.useProgram(PBL.p);gl.uniform1i(PBL.u.uS,0);
  for(const k of[1,2.4]){gl.bindFramebuffer(gl.FRAMEBUFFER,b.fb);gl.bindTexture(gl.TEXTURE_2D,a.t);gl.uniform2f(PBL.u.uD,k/a.w,0);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindFramebuffer(gl.FRAMEBUFFER,a.fb);gl.bindTexture(gl.TEXTURE_2D,b.t);gl.uniform2f(PBL.u.uD,0,k/a.h);gl.drawArrays(gl.TRIANGLES,0,3);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(PFIN.p);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,a.t);
  gl.uniform1i(PFIN.u.uS,0);gl.uniform1i(PFIN.u.uB,1);gl.uniform2f(PFIN.u.uPx,1/W,1/H);gl.uniform1f(PFIN.u.uT,time);gl.uniform1f(PFIN.u.uHurt,hurtV);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);}
let hurtV=0;
/* ambient occlusion: multiplied onto the scene before the see-through effects and the weapon are drawn */
function aoPass(proj){const o=RT.o;gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(false);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,o.fb);gl.viewport(0,0,o.w,o.h);
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,RT.s.rb);gl.useProgram(PAO.p);gl.uniform1i(PAO.u.uZ,3);gl.uniform4f(PAO.u.uPj,1/proj[0],1/proj[5],proj[10],proj[14]);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindTexture(gl.TEXTURE_2D,o.t);gl.bindFramebuffer(gl.FRAMEBUFFER,RT.s.fb);gl.viewport(0,0,W,H);gl.useProgram(PAB.p);gl.uniform1i(PAB.u.uS,3);gl.uniform2f(PAB.u.uPx,1/o.w,1/o.h);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ZERO,gl.SRC_COLOR,gl.ZERO,gl.ONE);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.bindTexture(gl.TEXTURE_2D,null);}
const uL=new Float32Array(NLIT*4),uLB=new Float32Array(NLIT*4),uLC=new Float32Array(NLIT*3);
const flick=(ph,a)=>{const t=time*1.3+ph,n=Math.sin(t*3.1)*Math.sin(t*7.7+ph)*Math.sin(t*.9);return n>.42?a*(.25+.5*Math.abs(Math.sin(t*41))):a;};
function lampK(l){return l.k===0?1:l.k===1?(power?1:0):l.k===2?(power?1:flick(l.ph||l.x*3.7,.62)):.5+.5*Math.sin(time*5);}
function pickLights(){const A=[];for(const l of LIT){const k=lampK(l);if(k<=0)continue;const d=Math.hypot(l.x-P.x,l.z-P.z),f=clamp((27-d)/6,0,1);if(f>0)A.push([d-l.r*.35,l,k*f]);}A.sort((a,b)=>a[0]-b[0]);uL.fill(0);uLC.fill(0);
  A.slice(0,NLIT).forEach(([,l,k],i)=>{uL.set([l.x,l.y,l.z,l.r],i*4);uLB.set(l.b,i*4);uLC.set([l.c[0]*k,l.c[1]*k,l.c[2]*k],i*3);});}
function setU(pg,vp,cam,f,w){const u=pg.u;gl.useProgram(pg.p);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniformMatrix4fv(u.uLVP,false,LVP);gl.uniform3fv(u.uSun,SUN);gl.uniform3fv(u.uCam,cam);gl.uniform3fv(u.uCamF,f);gl.uniform4f(u.uTorch,1,.95,.86,2.5);gl.uniform4fv(u.uFlash,flashW);gl.uniform4fv(u.uL,uL);gl.uniform4fv(u.uLB,uLB);gl.uniform3fv(u.uLC,uLC);gl.uniform1f(u.uWpn,w);gl.uniform1i(u.uTex,0);gl.uniform1i(u.uSh,1);gl.uniform1i(u.uNrm,2);gl.uniform1i(u.uTSh,4);gl.uniformMatrix4fv(u.uTVP,false,TVP);gl.uniform1i(u.uHA,8);gl.uniform1i(u.uHN,9);gl.uniform1i(u.uZA,5);gl.uniform1i(u.uZN,6);gl.uniform1i(u.uZM,7);}
let TVP=mat.id();
function drawList(L){let cur=null,em=0;const u=PM.u;for(const d of L){if(d.mesh!==cur){gl.bindVertexArray(d.mesh.vao);cur=d.mesh;}gl.uniformMatrix4fv(u.uM,false,d.m);const e=d.em?1:0;if(e!==em){gl.uniform1f(u.uMode,e?3:0);em=e;}if(e)gl.uniform1f(u.uA,d.k||1);gl.uniform4fv(u.uTint,d.c);gl.uniform1f(u.uTile,DT[d.c[3]]);gl.uniform1f(u.uKind,d.mesh.kind);gl.drawElements(gl.TRIANGLES,d.mesh.n,gl.UNSIGNED_SHORT,0);}if(em)gl.uniform1f(u.uMode,0);}
function drawGuns(Q){const u=PZ.u;gl.uniform1f(u.uGunK,1);for(const g of Q){const m=GUNM[g.id];if(!m)continue;gl.bindVertexArray(m.vao);gl.uniformMatrix4fv(u.uBn,false,g.bn);gl.uniform1f(u.uLay,7+GID.indexOf(g.id));g.up?gl.uniform3f(u.uCloth,2.2,.55,3.4):gl.uniform3f(u.uCloth,1,1,1);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);}gl.uniform1f(u.uGunK,0);}
const ID=mat.id(),FOG=Array.from({length:12},(_,i)=>({a:i*2.4,r:4+i%4*6,s:5+i%3*2.5})),DUST=Array.from({length:34},()=>[Math.random(),Math.random(),Math.random(),Math.random()*9]);
let shDone=false;
function render(){
  const b=camBasis(),eye=[P.x,P.y+P.eye+Math.abs(Math.sin(P.bob))*.032*P.bobAmt*(1-P.adsA*.7)-P.land,P.z],D=WP[curW().id],F=[b.fx,b.fy,b.fz];
  const cw=mat.mul(mat.mul(mat.mul(mat.T(eye[0],eye[1],eye[2]),mat.RY(b.yaw)),mat.RX(b.pitch)),mat.RZ(P.tilt+Math.sin(P.bob)*.004*P.bobAmt+(P.slideT>0?-.05:0))),view=mat.inv(cw);
  const fov=fovFor(lerp(1.13,D.adsF,P.adsA)+P.sprintA*.07+(P.slideT>0?.08:0)),proj=mat.persp(fov,W/H,.08,400),vp=mat.mul(proj,view);
  const L=[],G=[],Z=[];for(const e of enemies){poseZ(e);const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>3&&(dx*b.fx+dz*b.fz)/d<.05)continue;if(d<42)Z.push(e);}
  drawProps(L,G);pickLights();
  for(const l of LAMPS){const d=Math.hypot(l.x-P.x,l.z-P.z);if(d>42||d>3&&((l.x-P.x)*b.fx+(l.z-P.z)*b.fz)/d<-.1)continue;const k=lampK(l)*(l.f?.8+.2*Math.sin(time*9+l.x*40):1),s=l.s||0;if(l.gl){L.push({mesh:BOX,m:sc(mat.T(l.x,l.y,l.z),.38,.36,.02),c:C4(l.c),em:1,k:.42});continue;}if(l.v){L.push({mesh:BOX,m:sc(mat.T(l.x,l.y,l.z),.035,l.v*1.2,.035),c:C4(l.c),em:1,k:.15+k*1.2});if(k>.05)G.push({x:l.x,y:l.y,z:l.z,s:.5,sy:1.1,c:l.c,a:.22*k});continue;}if(l.tb){for(const e of[-.09,.09])L.push({mesh:CYL,m:sc(rz(mat.T(l.x,l.y,l.z+e),Math.PI/2),.038,1.46,.038),c:C4(l.c),em:1,k:.12+k*1.5});if(k>.05){G.push({x:l.x,y:l.y-.05,z:l.z,s:2.2,sy:1.3,c:l.c,a:.20*k});G.push({x:l.x,y:l.y-1.2,z:l.z,s:3.0,sy:3.1,c:l.c,a:.04*k});}continue;}if(s){L.push({mesh:BOX,m:sc(mat.T(l.x,l.y,l.z),s,.03+s*.3,s*.9),c:C4(l.c),em:1,k:.25+k*1.1});}else L.push({mesh:BOX,m:sc(mat.T(l.x,l.y,l.z),l.k===2&&l.y>4?.34:1.4,.03,l.k===2&&l.y>4?.34:.26),c:C4(l.c),em:1,k:.10+k*1.15});
    if(k>.05&&l.k!==3&&!s){G.push({x:l.x,y:l.y,z:l.z,s:2.4,c:l.c,a:.20*k});G.push({x:l.x,y:l.y-1.25,z:l.z,s:3.1,sy:3.3,c:l.c,a:.045*k});}else if(l.k===3)G.push({x:l.x,y:l.y,z:l.z,s:3,c:l.c,a:.5*k});else if(s&&k>.05)G.push({x:l.x,y:l.y,z:l.z,s:l.f?.42:s*3.5,c:l.c,a:.18*k});}
  for(const p of projs)L.push({mesh:SPH,m:sc(rx(mat.T(p.x,p.y,p.z),p.r||0),.07,.10,.07),c:G_OLV});
  for(const s of shells)L.push({mesh:CYL,m:sc(rx(ry(mat.T(s.x,s.y,s.z),s.r),s.r*1.3),s.b?.02:.011,s.b?.06:.038,s.b?.02:.011),c:s.b?C4([.6,.1,.08],10):G_BRASS});
  for(const d of decals)L.push({mesh:BOX,m:sc(mat.T(d.x,d.y,d.z),d.nx?.004:d.s,d.ny?.004:d.s,d.nz?.004:d.s),c:C4([.05,.05,.05],10)});
  const scoped=D.scope&&P.adsA>.8;$('scope').style.display=scoped&&state==='play'?'block':'none';
  const WL=[],HL=[];let wm=null;if(state!=='menu')wm=drawWeapon(WL,HL,cw);
  if(!shDone){shDone=true;gl.bindFramebuffer(gl.FRAMEBUFFER,shFB);gl.viewport(0,0,SHN,SHN);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);gl.useProgram(PD.p);gl.uniformMatrix4fv(PD.u.uLVP,false,LVP);gl.uniformMatrix4fv(PD.u.uM,false,ID);drawStatic(0,0,0,0,true);gl.disable(gl.POLYGON_OFFSET_FILL);}
  { // flashlight shadow: the lamp sits beside the gun, so shadows fall slightly to the left of what casts them
    const o=mat.pt(cw,.20,-.16,.02),tv=mat.inv(mat.mul(mat.mul(mat.T(o[0],o[1],o[2]),mat.RY(b.yaw)),mat.RX(b.pitch)));TVP=mat.mul(mat.persp(1.15,1,.22,34),tv);
    gl.bindFramebuffer(gl.FRAMEBUFFER,tsFB);gl.viewport(0,0,TSN,TSN);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
    gl.useProgram(PD.p);gl.uniformMatrix4fv(PD.u.uLVP,false,TVP);gl.uniformMatrix4fv(PD.u.uM,false,ID);{const l=Math.hypot(b.fx,b.fz)||1,st_=Math.abs(b.pitch)>.7;drawStatic(26,st_?3.2:.75,b.fx/l,b.fz/l);}
    for(const d of L){if(d.em)continue;gl.bindVertexArray(d.mesh.vao);gl.uniformMatrix4fv(PD.u.uM,false,d.m);gl.drawElements(gl.TRIANGLES,d.mesh.n,gl.UNSIGNED_SHORT,0);}
    gl.useProgram(PZD.p);gl.uniformMatrix4fv(PZD.u.uVP,false,TVP);for(const e of Z){if(Math.hypot(e.x-P.x,e.z-P.z)>22)continue;const m=ZM[e.mesh];gl.bindVertexArray(m.vao);gl.uniformMatrix4fv(PZD.u.uBn,false,e.bn);gl.drawElements(gl.TRIANGLES,e.noHead?m.nb:m.n,gl.UNSIGNED_SHORT,0);}
    gl.disable(gl.POLYGON_OFFSET_FILL);}
  ensureRT();gl.bindFramebuffer(gl.FRAMEBUFFER,RT.s.fb);gl.viewport(0,0,W,H);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,TEX);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D_ARRAY,NRM);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shTex);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tsTex);[ZTA,ZTN,ZTM,HTA,HTN].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE5+i);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);});
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.disable(gl.BLEND);
  const u=PM.u;setU(PM,vp,eye,F,0);gl.uniform1f(u.uMode,0);gl.uniform1f(u.uA,1);gl.uniform1f(u.uDyn,0);gl.uniformMatrix4fv(u.uM,false,ID);
  {const l=Math.hypot(b.fx,b.fz)||1;drawStatic(95,Math.abs(b.pitch)>.6?3.2:Math.atan(Math.tan(fov/2)*W/H)+.12,b.fx/l,b.fz/l);}
  gl.uniform1f(u.uDyn,1);gl.vertexAttrib4f(3,1,1,1,0);drawList(L);
  gl.disable(gl.CULL_FACE);setU(PZ,vp,eye,F,0);drawGuns(GW);gl.enable(gl.CULL_FACE);
  if(Z.length){gl.disable(gl.CULL_FACE);for(const e of Z){const m=ZM[e.mesh];gl.bindVertexArray(m.vao);gl.uniformMatrix4fv(PZ.u.uBn,false,e.bn);gl.uniform3fv(PZ.u.uCloth,e.cloth);const g=e.dead?Math.max(0,.4-e.deadT):.55;gl.uniform4f(PZ.u.uGlow,1,e.brute?.16:.50,.06,g+.03);gl.uniform1f(PZ.u.uLay,e.mesh*2);gl.drawElements(gl.TRIANGLES,m.nb,gl.UNSIGNED_SHORT,0);if(!e.noHead){gl.uniform1f(PZ.u.uLay,e.mesh*2+1);gl.drawElements(gl.TRIANGLES,m.n-m.nb,gl.UNSIGNED_SHORT,m.nb*2);}}gl.enable(gl.CULL_FACE);}
  gl.depthFunc(gl.LEQUAL);gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.uIVP,false,mat.inv(vp));gl.uniform3fv(PS.u.uSun,SUN);gl.uniform1f(PS.u.uT,time);gl.bindVertexArray(null);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,3);
  if(rscale>.55)aoPass(proj);
  gl.useProgram(PM.p);gl.enable(gl.BLEND);gl.depthMask(false);gl.uniform1f(u.uTile,0);
  const bb=mat.mul(mat.RY(b.yaw),mat.RX(b.pitch)),Q=()=>gl.drawElements(gl.TRIANGLES,BOX.n,gl.UNSIGNED_SHORT,0),bill=(x,y,z,s,sy,c,a)=>{gl.uniform1f(u.uA,a);gl.uniform4f(u.uTint,c[0],c[1],c[2],0);gl.uniformMatrix4fv(u.uM,false,sc(mat.mul(mat.T(x,y,z),bb),s,sy,.001));Q();};
  gl.bindVertexArray(BOX.vao);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.uniform1f(u.uMode,2);
  for(const e of Z){if(e.st==='rise')continue;gl.uniform1f(u.uA,.85);gl.uniform4f(u.uTint,0,0,0,0);const s=e.sc*(e.dead||e.crawl?1.7:1.15);gl.uniformMatrix4fv(u.uM,false,sc(mat.T(e.x,.024,e.z),s,.001,s));Q();}
  gl.uniform1f(u.uMode,2.3);pools.forEach((p,i)=>{p.t+=.016;const s=p.s*Math.min(1,.15+p.t/3);gl.uniform1f(u.uA,p.r);gl.uniform4f(u.uTint,.055,.004,.003,0);const m=p.nx||p.nz||p.ny?mat.T(p.x,p.y,p.z):mat.T(p.x,.018+i*.0003,p.z);gl.uniformMatrix4fv(u.uM,false,sc(m,p.nx?.001:s,p.nx||p.nz?s:.001,p.nz?.001:s));Q();});
  gl.uniform1f(u.uMode,2);
  for(const f of FOG){const a=f.a+time*.012,x=Math.cos(a)*f.r,z=Math.sin(a)*f.r,o=f.r>12?30:0;bill(o?Math.cos(a)*(o+f.s*.2):x*.8,1.1,o?Math.sin(a)*o:z*.7,f.s*1.5,f.s*.55,[.085,.105,.13],.15);}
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
    const vpw=mat.mul(mat.persp(fovFor(lerp(.95,.80,P.adsA)),W/H,.015,8),view);setU(PM,vpw,eye,F,1);gl.uniform1f(u.uMode,0);gl.uniform1f(u.uA,1);drawList(WL);
    gl.disable(gl.CULL_FACE);setU(PZ,vpw,eye,F,1);gl.uniform3f(PZ.u.uCloth,1,1,1);drawGuns(GV);gl.uniform3f(PZ.u.uCloth,1,1,1);gl.uniform1f(PZ.u.uLay,6);for(const h of HL){for(let i=0;i<2;i++)IDM.set(h.m,i*16);gl.uniformMatrix4fv(PZ.u.uBn,false,IDM);const m=HANDS[h.i];gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);}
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
let hudT=0;
const rd=$('radar').getContext('2d');
function radar(){const c=rd,R=60;c.clearRect(0,0,120,120);c.save();c.beginPath();c.arc(R,R,R-1,0,TAU);c.clip();c.fillStyle='rgba(8,12,14,.55)';c.fillRect(0,0,120,120);c.translate(R,R);c.rotate(P.yaw);const k=3;c.translate(-P.x*k,-P.z*k);c.fillStyle='rgba(190,205,205,.30)';for(const q of cols)if(q[3]>1.2&&q[2]<.9)c.fillRect(q[0]*k,q[4]*k,Math.max(1,(q[1]-q[0])*k),Math.max(1,(q[5]-q[4])*k));
  c.fillStyle='#ffb35a';for(const d of doors)if(!d.open)c.fillRect((d.x-.8)*k,(d.z-.8)*k,1.6*k,1.6*k);c.fillStyle='#6bf08a';for(const p of pickups){c.beginPath();c.arc(p.x*k,p.z*k,3.5,0,TAU);c.fill();}c.fillStyle='#ff4a38';for(const e of enemies)if(!e.dead&&e.st!=='rise'){c.beginPath();c.arc(e.x*k,e.z*k,e.brute?4.5:3,0,TAU);c.fill();}c.restore();c.fillStyle='#fff';c.beginPath();c.moveTo(R,R-6);c.lineTo(R+4,R+5);c.lineTo(R-4,R+5);c.fill();c.strokeStyle='rgba(255,255,255,.25)';c.beginPath();c.arc(R,R,R-1,0,TAU);c.stroke();}
function updateHud(dt){hudT-=dt;const S=curW(),D=WP[S.id],b=P.bloom+(P.ads?0:D.sp)+Math.hypot(P.vx,P.vz)/4.2*.010+(P.ground?0:.03),g=5+b*900,x=$('xh').children,o=(P.adsA>.5||P.sprintA>.5||P.dead||P.reloadT>0||P.swT>0||P.knT>0)?0:.9;
  $('xh').style.opacity=o;if(o){x[0].style.transform=`translate(${-g-8}px,-1px)`;x[1].style.transform=`translate(${g}px,-1px)`;x[2].style.transform=`translate(-1px,${-g-8}px)`;x[3].style.transform=`translate(-1px,${g}px)`;}
  if(hudT>0)return;hudT=.1;radar();$('dmg').style.opacity=clamp(hurtV*1.1,0,1);
  $('round').textContent=Math.max(1,round);$('pts').textContent=P.pts;$('hpfill').style.width=P.hp/maxHp()*100+'%';$('hpfill').style.background=P.hp<maxHp()*.4?'#ff5a4a':'#e9ecea';
  $('aMag').textContent=P.reloadT>0?'--':S.mag;$('aRes').textContent=S.res;$('ammo').classList.toggle('low',S.mag<=Math.max(1,magOf(S)*.25)&&P.reloadT<=0);$('wname').textContent=D.jp+(S.up?' 改':'');const s2=P.slots[P.cur^1];$('w2').textContent=s2?WP[s2.id].jp+(s2.up?' 改':'')+'  '+s2.mag+'/'+s2.res:'';
  $('nades').textContent='●'.repeat(P.nades)+'○'.repeat(Math.max(0,4-P.nades));$('bSw').style.opacity=P.slots[1]?1:.35;$('bNade').style.opacity=P.nades?1:.35;
  const h=Object.keys(P.perks).map(k=>`<i style="--c:rgb(${PERKS[k].c.map(v=>v*255|0)})">${PERKS[k].n.slice(0,1)}</i>`).join('')+(PU.ik>0?`<u>一撃必殺 ${Math.ceil(PU.ik)}</u>`:'')+(PU.dp>0?`<u>×2 ${Math.ceil(PU.dp)}</u>`:'');const pk=$('perks');if(pk._h!==h)pk.innerHTML=pk._h=h;
  let n=toSpawn+Math.max(0,brutes);for(const e of enemies)if(!e.dead)n++;$('left').textContent=breakT>0?'準備中':'残り '+n;}
let last=0;
function frame(t){requestAnimationFrame(frame);let dt=(t-last)/1000;last=t;if(!(dt>0))dt=.016;
  if(state==='play'&&!window.__noscale){if(dt>.034)slow++;else slow=Math.max(0,slow-1);if(slow>45&&rscale>.45){rscale*=.85;slow=0;resize();}}
  dt=Math.min(dt,.05);if(!window.__hold)step(dt);render();}
function step(dt){if(state==='play'){time+=dt;updatePlayer(dt);for(const e of enemies)updateEnemy(e,dt);updateProj(dt);updateRounds(dt);updateFx(dt);updateHud(dt);}
  else if(state==='menu'){time+=dt;flashW=[.4,2.0,17.4,4];P.yaw=.12+Math.sin(time*.16)*.10;for(const e of enemies)e.walk+=dt*1.2;}}

/* ---------- flow ---------- */
function setUI(){const pl=state==='play';$('hud').style.display=pl?'block':'none';$('menu').style.display=pl?'none':'flex';$('touchL').style.display=pl?'block':'none';$('btns').style.display=pl&&isTouch?'block':'none';$('bPause').style.display=pl?'flex':'none';}
function menuScene(){resetGame();P.x=-1.2;P.z=19;P.eye=1.5;P.yaw=.1;P.pitch=-.03;enemies=[];round=1;[[-.1,15.6,'walk',0,1],[-2.9,14.6,'jog',0,0],[2.5,13.9,'run',0,1],[-5.4,12.6,'walk',0,0],[1,12.9,'brute',1,2]].forEach(([x,z,g,b,m])=>{const e=mkZ(x,z,g,b);e.mesh=m;e.yaw=Math.atan2(-(P.x-x),-(P.z-z));e.mv=.55;e.sc=b?1.28:1;});round=0;}
function start(){initAudio();reverb();if(state==='menu'||state==='over'){resetGame();}state='play';setUI();if(!isTouch)lock();}
function pause(){if(state!=='play'||P.dead)return;state='pause';inp.fire=inp.auto=inp.use=false;$('sub').textContent='一時停止中';$('go').textContent='再開';$('stats').style.display='none';setUI();if(document.pointerLockElement)document.exitPointerLock();}
function gameOver(){state='over';inp.fire=inp.use=false;let best=0;try{best=+localStorage.getItem('yz_round')||0;if(round>best){best=round;localStorage.setItem('yz_round',best);}}catch(e){}
  $('sub').textContent='ゲームオーバー';$('go').textContent='もう一度';const acc=shots?Math.round(hitsN/shots*100):0;
  $('stats').style.display='block';$('stats').innerHTML=`<h2>ラウンド ${round} まで生き残った</h2>`+[['撃破数',kills],['ヘッドショット',heads],['ナイフキル',knifes],['獲得ポイント',earned],['命中率',acc+'%']].map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('');
  $('best').textContent='自己ベスト　ラウンド '+best;setUI();if(document.pointerLockElement)document.exitPointerLock();}
$('go').addEventListener('click',start);
const keep=(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}};
$('sens').addEventListener('input',e=>{sens=+e.target.value;keep('yz_sens',sens);});
$('land').addEventListener('change',e=>{forceLand=e.target.checked;keep('yz_land',forceLand?1:0);layout();});
$('auto').addEventListener('change',e=>{autoFire=e.target.checked;keep('yz_auto',autoFire?1:0);$('bFire2').style.display=autoFire?'none':'';});
try{const s=+localStorage.getItem('yz_sens');if(s){sens=s;$('sens').value=s;}const b=+localStorage.getItem('yz_round');if(b)$('best').textContent='自己ベスト　ラウンド '+b;if(localStorage.getItem('yz_land')==='0'){forceLand=false;$('land').checked=false;}if(localStorage.getItem('yz_auto')==='1'){autoFire=true;$('auto').checked=true;}}catch(e){}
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
function touchOn(){if(!isTouch){isTouch=true;layout();setUI();}}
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
function btn(id,down,up,drag){const el=$(id);let pid=null,lx=0,ly=0;
  el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.pointerType!=='mouse'){lastTouch=performance.now();touchOn();}initAudio();pid=e.pointerId;lx=LX(e);ly=LY(e);try{el.setPointerCapture(pid);}catch(_){}down&&down(el);});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==pid||!drag)return;const x=LX(e),y=LY(e);look(x-lx,y-ly,.0052);lx=x;ly=y;});
  const end=e=>{if(e.pointerId!==pid)return;pid=null;up&&up(el);};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);}
btn('bFire',()=>inp.fire=true,()=>inp.fire=false,true);btn('bFire2',()=>inp.fire=true,()=>inp.fire=false,false);
btn('bAds',()=>setAds(!P.ads),null,true);btn('bRel',startReload);btn('bJump',()=>inp.jump=true,null,true);btn('bSw',switchWeapon);btn('bPick',()=>{inp.pick=true;inp.use=true;},()=>inp.use=false,true);
btn('bCr',crouchKey);btn('bKnife',knife,null,true);btn('bNade',nade,null,true);
document.addEventListener('gesturestart',e=>e.preventDefault());

gl.clearColor(0,0,0,0);if(isTouch)rscale=.85;layout();if(autoFire)$('bFire2').style.display='none';
$('go').disabled=true;$('go').textContent='読み込み中…';const ldT=setInterval(()=>{if(!$('go').disabled){clearInterval(ldT);return;}$('go').textContent='読み込み中 '+Math.round(loadN/52*100)+'%';},150);Promise.all([loadSkins(),loadBaked()]).then(()=>{$('go').disabled=false;if(state==='menu')$('go').textContent='出撃';});
menuScene();setUI();requestAnimationFrame(frame);
const standalone=(window.matchMedia&&matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches)||navigator.standalone;
if(!standalone&&isTouch&&/github\.io$/.test(location.hostname))$('inst').style.display='block';
if('serviceWorker' in navigator&&/github\.io$/.test(location.hostname))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
