// Weapon, zombie and prop drawing
const C4=(c,l=0)=>[c[0],c[1],c[2],l];
const DT=[9,1,1,1,1,1,1,2.2,7,2,2.5,1.5,3,1,1,1,1,1,1,1];
const G_MET=C4([.40,.40,.42],0),G_MET2=C4([.62,.62,.65],0),G_BLK=C4([.27,.27,.29],0),G_PORT=C4([.16,.16,.16],0),G_FDE=C4([.50,.42,.31],10),G_WOOD=C4([.44,.26,.14],10),G_OLV=C4([.32,.35,.23],10),G_BRASS=C4([.95,.66,.22],10);
const IDM=new Float32Array(18*16);for(let i=0;i<18;i++)IDM.set(mat.id(),i*16);
/* guns: baked models with moving parts (magazine, slide/bolt, pump) */
const GID=['pistol','smg','ar','sg','sr','lmg','gl'],GV=[],GW=[];
function gun(Q,m,id,A,up){const bn=new Float32Array(18*16),ps=GDATA[id].parts,rl=A.rl,kk=Math.min(1,A.kick||0);ps.forEach((k,j)=>{let q=m;
    if(k===1){if(id==='gl')q=tr(rz(tr(m,0,.012,0),(A.rot||0)*Math.PI/3),0,-.012,0);if(rl>=0){let d=0,z=0;if(rl>.14&&rl<.30)d=(rl-.14)/.16;else if(rl>=.30&&rl<.52)d=9;else if(rl>=.52&&rl<.68)d=(1-(rl-.52)/.16);q=rx(tr(q,0,-d*.24,d<2?d*.05:0),d<2?-d*.25:0);}}
    else if(k===2)q=tr(m,0,0,id==='pistol'?(A.empty?.030:kk*.034):id==='sr'?(A.bolt||0)*.07:id==='sg'?A.pump*.06:kk*.04);
    else if(k===3)q=tr(m,0,0,A.pump*.09);
    bn.set(q,j*16);});Q.push({id,bn,up});}
function hand(H,i,m){H.push({i,m});}
let swayT=0;
function drawWeapon(L,H,cw){GV.length=0;const S=curW(),D=WP[S.id],a=P.adsA,sp=P.sprintA,rl=P.reloadT>0?1-P.reloadT/P.reloadD:-1,sw=P.swT>0?Math.sin(P.swT/.45*Math.PI):0;
  const rc=rl<0?0:Math.min(1,Math.min(rl,1-rl)*7),kn=P.knT>0?Math.sin(clamp(1-P.knT/.55,0,1)*Math.PI):0,nd=P.nadeT>0?Math.sin(clamp(1-P.nadeT/.7,0,1)*Math.PI):0,low=Math.max(kn,nd*.8);
  const bx=Math.sin(P.bob)*.0075*P.bobAmt*(1-a*.9),by=-Math.abs(Math.cos(P.bob))*.009*P.bobAmt*(1-a*.9),idle=Math.sin(time*1.3)*.0016*(1-a*.7),kk=Math.min(1.8,P.kick),sl=P.slideT>0?1:0;
  let m=tr(cw,lerp(D.hip[0],0,a)+bx+P.swx*(1-a*.6)-sp*.05+low*.05,lerp(D.hip[1],-D.sy,a)+by+idle+P.swy*(1-a*.6)-sp*.045-rc*.045-sw*.22-P.land-low*.13,lerp(D.hip[2],D.adsZ,a)+kk*.034);
  m=ry(m,sp*.85+P.swx*-1.6-low*.3+(1-a)*.02);m=rx(m,kk*.032*(1-a*.5)-sp*.22+rc*.32-sw*.5-low*.3);m=rz(m,rc*-.42+P.swx*-2.4+sl*.28+Math.sin(P.bob)*.012*P.bobAmt*(1-a)+kk*.012*Math.sin(shots*2.3));
  const t=D.int>0?1-P.pump/D.int:1,pump=S.id==='sg'?(t<.25?0:t<.5?(t-.25)/.25:t<.75?1-(t-.5)/.25:0):0;
  const bt=S.id==='sr'&&t<1?Math.sin(clamp((t-.3)/.5,0,1)*Math.PI):0;gun(GV,m,S.id,{rl,pump,kick:P.kick,bolt:bt,empty:S.mag===0&&rl<0,rot:S.mag+Math.min(1,P.pump*4)},S.up);
  hand(H,1,rx(tr(m,D.rh[0],D.rh[1],D.rh[2]),-.28));
  if(kn>0){const k=clamp(1-P.knT/.55,0,1),q=rx(ry(tr(cw,lerp(-.34,.16,k),-.16+kn*.07,-.30-kn*.16),lerp(.9,-.9,k)),-.1+kn*.2),h=rz(q,-1.2);hand(H,0,h);
    for(const[x,y,z,sx,sy,sz,c]of[[0,.012,.03,.026,.03,.11,G_BLK],[0,.012,-.03,.05,.036,.012,G_MET],[0,.014,-.12,.006,.030,.18,G_MET2],[0,.018,-.225,.005,.018,.04,G_MET2]])L.push({mesh:bevBox(sx,sy,sz),m:tr(h,x,y,z),c,t:1});}
  else if(nd>0){const k=clamp(1-P.nadeT/.7,0,1),q=rx(tr(cw,-.2+k*.06,-.22+nd*.16,-.30-k*.22),.9-k*1.5);hand(H,0,q);if(P.nadeT>.52)L.push({mesh:SPH,m:sc(tr(q,0,.02,0),.055,.07,.055),c:G_OLV});}
  else{let lx=D.lh[0],ly=D.lh[1],lz=D.lh[2]+(D.pumpLH?pump*.09:0),r=0;if(rl>=0&&S.id!=='sg'){const g=Math.min(1,Math.min(rl,1-rl)*6);lx=lerp(lx,-.01,g);ly=lerp(ly,S.id==='pistol'?-.17:-.19,g)-(rl>.22&&rl<.6?.10:0);lz=lerp(lz,S.id==='pistol'?.03:-.07,g);r=g*.5;}
    else if(rl>=0){ly-=.03+.03*Math.sin(rl*40);lz+=.2*rc;}
    let q=tr(m,lx,ly,lz);if(S.id==='pistol'&&rl<0)q=rz(ry(q,-.25),.75);hand(H,0,rz(q,r));}
  muzzleW=mat.pt(m,0,D.my,D.mz-.02);return m;}

/* ---------- zombie skeleton ---------- */
const ZJ=ZDATA.joints,ZPR=[-1,0,1,2,3,4,2,2,6,7,8,9,0,0,12,13,14,15],LM=Array.from({length:18},()=>mat.id()),REST=.697;
const mul3=(o,a,b)=>{for(let c=0;c<4;c++){const b0=b[c*4],b1=b[c*4+1],b2=b[c*4+2],b3=b[c*4+3];for(let r=0;r<4;r++)o[c*4+r]=a[r]*b0+a[4+r]*b1+a[8+r]*b2+a[12+r]*b3;}};
const RXZ=(x,y,z)=>{let m=mat.RX(x);if(y)m=mat.mul(m,mat.RY(y));if(z)m=mat.mul(m,mat.RZ(z));return m;};
function poseZ(e){const B=e.bn||(e.bn=new Float32Array(18*16)),s=e.sc,mv=e.mv,w=e.walk,S_=Math.sin(w),C_=Math.cos(w),run=e.gait==='run',jog=e.gait==='jog',br=Math.sin(time*1.9+e.seed),tw=Math.sin(time*7+e.seed*3)*Math.sin(time*1.7+e.seed),cr=e.crawl,R=[];
  const amp=run?.95:jog?.62:.40,lean=run?-.42:jog?-.28:-.17;
  let atk=e.atk>0?(e.ap<.45?e.ap/.45:1-(e.ap-.45)/.55):0;const strike=e.atk>0&&e.ap>.4&&e.ap<.65?1:0;if(e.st==='win'&&e.w&&e.tear>0)atk=.35+.5*Math.abs(Math.sin((e.ap2||0)*Math.PI));
  const fx=Math.cos(e.yaw)*e.flx-Math.sin(e.yaw)*e.flz,fz=Math.sin(e.yaw)*e.flx+Math.cos(e.yaw)*e.flz,fl=e.fl;     // hit reaction in body space
  let pelY=-.02*Math.abs(C_)*mv,rootX=0,rootZ=0,offY=0,offZ=0;
  let thL=S_*amp*mv,thR=-S_*amp*mv,knL=-.14-Math.max(0,C_)*amp*1.5*mv,knR=-.14-Math.max(0,-C_)*amp*1.5*mv;if(!run){thL*=.72;knL*=.5;}
  let sp=lean*.55*(.4+.6*mv)+br*.03-atk*.18+strike*-.12,sz=S_*.07*mv+e.lean,hx=.22+br*.05+(run?.16:0),hy=tw*.18,hz=e.lean*2+tw*.10,jaw=-(.12+Math.max(0,Math.sin(time*2.3+e.seed))*.22+atk*.5);
  let aL=run?.75-S_*.7*mv:e.arm?.35+br*.08-S_*.22*mv:1.15+br*.10,aR=run?.75+S_*.7*mv:e.arm?1.15+br*.10:.35+br*.08+S_*.22*mv,eL=run?1.1:.45+br*.06,eR=run?1.0:.45-br*.06,oL=.10,oR=-.10;
  if(atk>0){const two=e.brute||e.st==='win',u=atk*1.35;if(two||!e.hand){aL=lerp(aL,strike?1.05:2.1,atk);eL=lerp(eL,strike?.25:.9,atk);}if(two||e.hand){aR=lerp(aR,strike?1.05:2.1,atk);eR=lerp(eR,strike?.25:.9,atk);}sz+=(e.hand?-1:1)*(strike?.18:-.12)*atk;}
  if(e.st==='vault'){const k=e.vk||0,q=Math.sin(k*Math.PI);thL=1.5*q;knL=-1.6*q;thR=lerp(-.3,1.1,k)*q;knR=-1.2*q;sp=-.75*q;aL=aR=1.1*q+.4;eL=eR=.3;}
  if(e.st==='rise'){const k=Math.min(1,e.t/1.9);aL=lerp(2.7,aL,k*k);aR=lerp(2.5,aR,k*k);eL=.3+Math.sin(time*6)*.2;eR=.3+Math.cos(time*6)*.2;sp=-.3*(1-k);}
  if(cr>0&&!e.dead){const c=cr;rootX=-1.42*c;offY=-.72*c;offZ=0;hx=lerp(hx,.95,c);sp=lerp(sp,.16,c);sz=S_*.16;aL=lerp(aL,2.75+S_*.4,c);aR=lerp(aR,2.75-S_*.4,c);eL=.5+Math.max(0,S_)*.9;eR=.5+Math.max(0,-S_)*.9;thL=-.1+S_*.15;thR=-.1-S_*.15;knL=knR=-.1;if(atk>0){aL=aR=2.2;}}
  if(e.dead){const t=e.deadT,f=Math.min(1,t/.72),q=f*f*(1.02-.02*f),b=t>.72&&t<.95?Math.sin((t-.72)/.23*Math.PI)*.05:0,d=e.dir,r1=Math.sin(e.seed),r2=Math.cos(e.seed*1.7);
    if(cr>.5){rootX=-1.5;offY=-.80;hx=.3+r1*.3;aL=2.6+r1*.4;aR=1.2+r2*.5;eL=eR=.4;thL=thR=-.05;knL=knR=-.1;sp=.05;}
    else{rootX=d*(1.50*q-b);offY=-.80*0;const kb=e.die?Math.sin(Math.min(1,t/.5)*Math.PI*.5)*(1-q*.55):0;pelY=-.34*kb;thL=lerp(thL,d>0?.35+r1*.25:-.05+r1*.1,f)+kb*.9;thR=lerp(thR,d>0?.10+r2*.2:-.1+r2*.1,f)+kb*.7;knL=lerp(knL,d>0?-.7-r1*.5:-.1-Math.max(0,r1)*.6,f)-kb*1.2;knR=lerp(knR,d>0?-.25-Math.abs(r2)*.3:-.15,f)-kb*1.0;
      aL=lerp(aL,d>0?.1+r1*.3:1.9+r1*.6,f);aR=lerp(aR,d>0?-.1+r2*.3:.6+r2*.7,f);eL=lerp(eL,.35+r2*.3,f);eR=lerp(eR,.5,f);oL=lerp(.1,-.75-r1*.35,f);oR=lerp(-.1,.75+r2*.35,f);sp=lerp(sp,d>0?.10:.08,f);hx=lerp(hx,d>0?-.25:.35,f);hz=r1*.5*f;hy=r2*.8*f;jaw=-.35;rootZ=e.fy*.3*q;}
    if(t>8)offY-=(t-8)*.25;}
  const root=mat.mul(mat.T(e.x,e.y,e.z),mat.RY(e.yaw+(e.dead?e.fy*Math.min(1,e.deadT):0)));let base=sc(root,s,s,s);if(e.brute)base=sc(base,1.06,1,1.06);
  const lift=e.dead&&cr<=.5?.11*Math.min(1,e.deadT/.7):0;base=tr(base,0,lift+offY*(cr>0?1:1)+(cr>0?0:0),offZ);
  const piv=cr>0&&(!e.dead||cr>.5)?.95:0;if(rootX||rootZ){base=tr(base,0,piv,0);base=rz(rx(base,rootX),rootZ);base=tr(base,0,-piv,0);}
  base=tr(base,0,pelY,0);
  const fore=(b,t)=>mat.mul(mat.mul(mat.RZ(-t),mat.RX(b)),mat.RZ(t));
  R[0]=RXZ(sp*.2,S_*.12*mv,S_*.05*mv);R[1]=RXZ(sp*.5+fz*fl*.35,-S_*.1*mv+fx*fl*.3,sz*.5-fx*fl*.2);R[2]=RXZ(sp*.5+fz*fl*.35,-S_*.12*mv+fx*fl*.4,sz*.5);R[3]=RXZ(hx*.35-fz*fl*.1,hy*.4,hz*.4);R[4]=RXZ(hx*.65+fz*fl*.5,hy*.6,hz*.6);R[5]=mat.RX(jaw);
  R[6]=RXZ(aL,0,oL-.0+REST*1);R[7]=RXZ(aR,0,oR-REST);R[8]=fore(eL,REST);R[9]=fore(eR,-REST);R[10]=fore(.25+tw*.3+atk*.3,REST);R[11]=fore(.25-tw*.3+atk*.3,-REST);
  R[12]=RXZ(thL,0,-.03);R[13]=RXZ(thR,0,.03);R[14]=mat.RX(knL);R[15]=mat.RX(knR);R[16]=mat.RX(-(thL+knL)*.55);R[17]=mat.RX(-(thR+knR)*.55);
  for(let i=0;i<18;i++){const p=ZPR[i],j=ZJ[i],o=p<0?[0,0,0]:ZJ[p];let pm=p<0?base:LM[p];
    const sd=i===6?.016:i===7?-.016:0;let q=mat.mul(pm,mat.T(j[0]-o[0]+sd,j[1]-o[1]-(sd?.034:0),j[2]-o[2]));q=mat.mul(q,R[i]);
    if((i===6||i===7)&&(e.cut>>(i-6)&1)||(i===14||i===15)&&cr>0)q=sc(q,.001,.001,.001);
    LM[i]=q;const f=mat.mul(q,mat.T(-j[0],-j[1],-j[2]));B.set(f,i*16);}
  zSpheres(e);}
function drawProps(L,G){GW.length=0;const bx=(m,sx,sy,sz,c)=>L.push({mesh:BOX,m:sc(m,sx,sy,sz),c});const WD=C4([.72,.64,.54],4),W2=C4([.50,.42,.34],4),ST=C4([.58,.62,.63],10),DG=C4([.36,.46,.41],10);
  for(const w of wins){w.shake=Math.max(0,(w.shake||0)-.016);const d=Math.hypot(w.x-P.x,w.z-P.z);if(d>34)continue;const base=ry(mat.T(w.x-w.nx*.19,0,w.z-w.nz*.19),w.axis==='x'?0:Math.PI/2);for(let i=0;i<w.boards;i++){const r=Math.sin(w.seed+i*2.7),j=w.shake*Math.sin(time*60+i)*.06;bx(rz(tr(base,r*.05,1.02+i*.235+j,(i%2)*.03),r*.13),2.25,.17,.035,i%3?WD:W2);}}
  for(const d of doors){d.t=clamp(d.t+(d.open?.03:-1),0,1);const k=d.t*d.t*(3-2*d.t),o=ry(mat.T(d.x,0,d.z),d.axis==='x'?0:Math.PI/2);for(const s of[-1,1]){const h=ry(tr(o,s*.98,0,0),s*k*1.9);bx(tr(h,-s*.49,1.16,0),.97,2.3,.06,DG);bx(tr(h,-s*.49,1.6,0),.34,.5,.07,C4([.12,.15,.16],0));bx(tr(h,-s*.88,1.05,0),.05,.3,.12,ST);}
    if(k<.5){for(const[y,r]of[[.7,.22],[1.25,-.16],[1.8,.1]])for(const s of[-1,1])bx(rz(tr(o,0,y-k*2,s*.19),r),2.3,.18,.04,y>1?WD:W2);}}
  if(!vsOn){const m=mat.T(MBOX.x,.66,MBOX.z-.42),op=MBOX.st?Math.min(1,MBOX.t*3+(MBOX.st>1?1:0)):0,l=rx(m,-op*1.5);bx(tr(l,0,.05,.42),2.04,.09,.9,C4([.46,.36,.27],4));for(const d of[-.7,0,.7])bx(tr(l,d,.055,.42),.1,.10,.92,ST);
    G.push({x:MBOX.x,y:.9,z:MBOX.z,s:2.4,c:[.25,.75,1],a:.10+op*.25});
    if(MBOX.st){const id=MBOX.st===2?MBOX.id:BOXW[(MBOX.t*9|0)%BOXW.length],y=MBOX.st===1?.5+Math.min(1,MBOX.t/2)*.75:1.25-Math.max(0,MBOX.t-6)*.12;gun(GW,ry(mat.T(MBOX.x,y,MBOX.z),Math.PI/2+(MBOX.st===2?Math.sin(time)*.2:0)),id,{rl:-1,pump:0},0);}}
  for(const w of WALLS){if(Math.hypot(w.x-P.x,w.z-P.z)>24)continue;gun(GW,ry(mat.T(w.x+w.nx*.06,1.44,w.z+w.nz*.06),Math.atan2(-w.nx,-w.nz)+Math.PI/2),w.id,{rl:-1,pump:0},0);G.push({x:w.x+w.nx*.2,y:1.45,z:w.z+w.nz*.2,s:1.7,c:[.6,.8,1],a:.05});}
  if(MAP.id==='hosp'){const h=rx(rz(mat.T(POWER.x-.16,1.45,POWER.z),0),0),q=rz(h,power?2.5:.5);bx(tr(q,-.0,.14,0),.04,.3,.05,C4([.75,.12,.08],10));}
  for(const p of pickups){const y=1.0+Math.sin(p.t*2.4)*.07,b=p.t>20&&Math.sin(p.t*14)>.3?.3:1;let m=ry(mat.T(p.x,y,p.z),p.t*1.7);const c=C4([.35*b,1.1*b,.45*b]),o=(x,yy,z,sx,sy,sz,M=BOX)=>L.push({mesh:M,m:sc(tr(m,x,yy,z),sx,sy,sz),c:[c[0],c[1],c[2],10],em:1,k:.42});
    if(p.k==='max'){o(0,-.05,0,.4,.22,.24);for(const d of[-.11,0,.11]){o(d,.14,0,.07,.16,.07,CYL);o(d,.24,0,.065,.1,.065,SPH);}}
    else if(p.k==='ik'){o(0,.06,0,.3,.3,.3,SPH);o(0,-.12,-.02,.17,.13,.17);L.push({mesh:SPH,m:sc(tr(m,-.07,.05,-.125),.09,.09,.06),c:[.02,.05,.02,10]},{mesh:SPH,m:sc(tr(m,.07,.05,-.125),.09,.09,.06),c:[.02,.05,.02,10]});}
    else if(p.k==='dp'){for(const r of[.78,-.78])L.push({mesh:BOX,m:sc(rz(tr(m,-.13,0,0),r),.07,.36,.07),c,em:1});o(.16,.14,0,.2,.06,.07);o(.16,0,0,.2,.06,.07);o(.16,-.14,0,.2,.06,.07);o(.23,.07,0,.06,.1,.07);o(.09,-.07,0,.06,.1,.07);}
    else if(p.k==='nuke'){o(0,.02,0,.24,.42,.24,SPH);o(0,-.2,0,.3,.1,.04);o(0,-.2,0,.04,.1,.3);}
    else{o(0,.12,0,.3,.13,.13);o(0,-.08,0,.05,.34,.05);}
    G.push({x:p.x,y,z:p.z,s:1.7+Math.sin(p.t*5)*.12,c:[.2,1,.35],a:.13*b});}
  for(const p of planks)bx(rz(ry(mat.T(p.x,p.y,p.z),p.r),p.rz||0),1.0,.16,.035,WD);}
