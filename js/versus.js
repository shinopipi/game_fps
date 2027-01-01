// Versus mode: 4 v 4 against computer-controlled soldiers (team 0 = you and blue armbands, team 1 = red armbands)
let vsOn=true,vsGun='ar',vsSkill=1,HF=null;
const score=[0,0],GOAL=25,MATCH=480;let clock=MATCH,downT=0,downBy='';
const ACT=()=>enemies.filter(e=>e.bot&&!e.dead);
const foesOf=t=>{const a=enemies.filter(e=>e.bot&&!e.dead&&e.team!==t);if(t===1&&!P.dead)a.push(P);return a;};
const chestY=a=>a===P?P.y+P.eye-.22:1.32-(a.cr||0)*.40;
/* rooms to fight in */
let inCells=[];
function vsWorld(on){for(const c of zCols){const i=cols.indexOf(c);if(on&&i>=0)cols.splice(i,1);else if(!on&&i<0)cols.push(c);}if(on){for(const d of doors){if(!d.open){const i=cols.indexOf(d.c);if(i>=0)cols.splice(i,1);d.open=true;}d.t=1;}wins.forEach((w,i)=>w.boards=MAP.id==='hosp'?2+i%4:0);power=true;}buildNav();
  inCells=[];const A=MAP.area;flow(MAP.start[0],MAP.start[1]);for(let j=1;j<NG-1;j++)for(let i=1;i<NG-1;i++){const c=j*NG+i,x=i+.5-HW,z=j+.5-HW;if(DF[c]<INF&&!zb[c]&&!win[c]&&x>A[0]&&x<A[1]&&z>A[2]&&z<A[3])inCells.push(c);}}
const cx_=c=>c%NG+.5-HW,cz_=c=>((c/NG)|0)+.5-HW;
/* A* over the same grid the zombies use */
const aG=new Float32Array(NC),aFrom=new Int32Array(NC),aCl=new Uint8Array(NC);
/* nearest walkable cell that is not behind a wall */
function startCell(x,z){const i=ci(x),j=ci(z),c0=j*NG+i;if(!zb[c0]&&!win[c0])return c0;let b=-1,bd=9;for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const a=i+di,c=j+dj;if(a<0||c<0||a>=NG||c>=NG||zb[c*NG+a]||win[c*NG+a])continue;const dx=a+.5-HW-x,dz=c+.5-HW-z,d=Math.hypot(dx,dz);if(d<bd&&!rayWorld(x,.5,z,dx/d+1e-7,1e-7,dz/d+1e-7,d)){bd=d;b=c*NG+a;}}return b<0?freeCell(x,z):b;}
function findPath(sx,sz,tx,tz){const s=startCell(sx,sz),t=freeCell(tx,tz);if(s<0||t<0)return[];if(s===t)return[{x:tx,z:tz}];aG.fill(1e9);aCl.fill(0);const hi=[],hf=[],ti=t%NG,tj=(t/NG)|0;
  const push=(i,f)=>{let k=hi.length;hi.push(i);hf.push(f);while(k>0){const p=(k-1)>>1;if(hf[p]<=f)break;hi[k]=hi[p];hf[k]=hf[p];k=p;}hi[k]=i;hf[k]=f;},pop=()=>{const top=hi[0],li=hi.pop(),lf=hf.pop(),n=hi.length;if(n){let k=0;for(;;){let c=k*2+1;if(c>=n)break;if(c+1<n&&hf[c+1]<hf[c])c++;if(hf[c]>=lf)break;hi[k]=hi[c];hf[k]=hf[c];k=c;}hi[k]=li;hf[k]=lf;}return top;};
  aG[s]=0;aFrom[s]=-1;push(s,0);let ok=false;while(hi.length){const c=pop();if(c===t){ok=true;break;}if(aCl[c])continue;aCl[c]=1;const i=c%NG,j=(c/NG)|0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=NG||b>=NG)continue;const n=b*NG+a;if(zb[n]||win[n]||aCl[n]||di&&dj&&(zb[j*NG+a]||zb[b*NG+i]))continue;const g=aG[c]+(di&&dj?1.414:1);if(g<aG[n]){aG[n]=g;aFrom[n]=c;push(n,g+Math.hypot(a-ti,b-tj));}}}
  if(!ok)return[];const o=[];for(let c=t;c!==-1;c=aFrom[c])o.push({x:cx_(c),z:cz_(c)});return o.reverse();}
const seeLine=(x,y,z,a)=>{const dx=a.x-x,dy=chestY(a)+.12-y,dz=a.z-z,d=Math.hypot(dx,dy,dz)||1;return!rayWorld(x,y,z,dx/d+1e-7,dy/d+1e-7,dz/d+1e-7,d-.35);};
function spawnAt(team){const foes=foesOf(team);let best=null,bs=-1e9;for(let k=0;k<70;k++){const c=inCells[Math.random()*inCells.length|0],x=cx_(c),z=cz_(c);let m=99,v=false;for(const f of foes){const d=Math.hypot(f.x-x,f.z-z);m=Math.min(m,d);if(d<34&&seeLine(x,1.5,z,f))v=true;}for(const e of ACT())if(Math.hypot(e.x-x,e.z-z)<1.2)v=true;const side=team?x:-x,s=Math.min(m,24)*1.2+(v?-60:0)+clamp(side,-20,30)*.35+Math.random()*6;if(s>bs){bs=s;best=[x,z];}}return best;}
function mkBot(team,x,z){const gun=['ar','ar','smg','lmg','sg'][Math.random()*5|0],e={bot:true,team,x,y:0,z,yaw:Math.atan2(x,z),gait:'walk',brute:false,mesh:team?4:3,sc:rnd(.98,1.03),spd:rnd(3.1,3.7),hp:100,max:100,st:'go',t:0,cd:0,atk:0,walk:rnd(TAU),mv:0,dead:false,deadT:0,die:0,dir:1,flx:0,flz:0,fl:0,seed:rnd(99),groan:99,crawl:0,cut:0,noHead:false,arm:0,w:null,cloth:team?[1.9,1.85,1.75]:[2.1,2.1,2.2],hs:[],strk:false,lean:0,fy:0,
    gun,mag:WP[gun].mag,rel:0,tg:null,seeT:0,last:null,path:[],pi:0,pathT:0,thk:rnd(.2),fT:rnd(.5),burst:0,pit:0,cr:0,wantCr:0,str:Math.random()<.5?-1:1,strT:0,lamp:MAP.env.torch>.9&&(Math.random()<.55),rdy:0,stepD:0,skill:vsSkill*rnd(.8,1.2)};enemies.push(e);return e;}
function resetVersus(){score[0]=score[1]=0;clock=MATCH;downT=0;vsWorld(true);round=1;breakT=0;P.slots=[mkGun('pistol'),mkGun(vsGun)];P.cur=1;P.nades=2;const s=spawnAt(0);P.x=s[0];P.z=s[1];P.yaw=Math.atan2(P.x,P.z);for(let i=0;i<3;i++){const q=spawnAt(0);mkBot(0,q[0],q[1]);}for(let i=0;i<4;i++){const q=spawnAt(1);mkBot(1,q[0],q[1]);}showMsg('交戦開始','先に'+GOAL+'人倒したチームの勝ち');}
function respawnPlayer(){const s=spawnAt(0),k=P.slots.map(g=>g&&mkGun(g.id)),c=P.cur;Object.assign(P,P0());P.slots=k;P.cur=c;P.x=s[0];P.z=s[1];P.yaw=Math.atan2(P.x,P.z);P.inv=1.5;hurtV=0;adsOff();$('bCr').classList.remove('on');hudT=0;}
/* noise carries: anyone on the other side who hears it turns to look */
function heard(team,x,z,r=34){for(const e of enemies)if(e.bot&&!e.dead&&e.team!==team&&!e.tg&&Math.hypot(e.x-x,e.z-z)<r&&Math.random()<.5){const d=Math.hypot(e.x-x,e.z-z)*.12;e.last={x:x+rnd(-d,d),z:z+rnd(-d,d),t:time};e.goal=null;e.pathT=0;}}
function killBot(e,by,dx,dz){e.dead=true;e.deadT=0;e.st='dead';e.pool=false;const f=dx*-Math.sin(e.yaw)+dz*-Math.cos(e.yaw);e.dir=f>0?-1:1;if(Math.random()<.25)e.dir=-e.dir;e.die=Math.random()<.5?1:0;e.fy=rnd(-.7,.7);e.mv*=.4;score[by===P||by.team===0?0:1]++;if(by===P)kills++;voice(rnd(120,170),70,.5,.35/(1+Math.hypot(e.x-P.x,e.z-P.z)*.1),panOf(e.x,e.z),.6);hudT=0;hudSig='';}
function damageBot(e,dmg,zone,by,dx=0,dz=0){if(e.dead)return false;if(zone===1)dmg=Math.max(dmg,100);e.hp-=dmg;e.fl=Math.min(1,e.fl+.7);e.flx=dx;e.flz=dz;if(e.hp<=0){killBot(e,by,dx,dz);return true;}
  if(!e.tg){e.last={x:by.x,z:by.z,t:time};e.goal=null;e.pathT=0;}if(e.hp<55&&Math.random()<.6)e.hide=2.5;voice(rnd(150,210),110,.22,.25/(1+Math.hypot(e.x-P.x,e.z-P.z)*.1),panOf(e.x,e.z),.4);return false;}
function botShot(e,a){const D=WP[e.gun],dP=Math.hypot(e.x-P.x,e.z-P.z),pan=panOf(e.x,e.z);e.mag--;const m=e.mz||[e.x,1.4,e.z],tx=a.x-m[0],ty=chestY(a)-m[1],tz=a.z-m[2],d=Math.hypot(tx,ty,tz)||1,tv=a===P?Math.hypot(P.vx,P.vz):a.mv*3,er=(.030+.055*Math.exp(-e.seeT*1.1)+.004*tv+e.mv*.014+(a===P&&P.crouch?.008:0))/e.skill;
  for(let i=0;i<(D.pel>1?6:1);i++){const g=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.15,sp=er+(D.pel>1?.03:0);let dx=tx/d+g()*sp,dy=ty/d+g()*sp*.8,dz=tz/d+g()*sp;const l=Math.hypot(dx,dy,dz);dx=dx/l+1e-7;dy=dy/l+1e-7;dz=dz/l+1e-7;let t=70;const wh=rayWorld(m[0],m[1],m[2],dx,dy,dz,70);if(wh)t=RH.t;const wn=[RH.nx,RH.ny,RH.nz];
    let hit=null,zn=0;HF=e;for(const o of enemies)if(o.bot&&!o.dead&&o.team!==e.team&&hitEnemy(o,m[0],m[1],m[2],dx,dy,dz,t)){t=HE.t;hit=o;zn=HE.zone;}HF=null;
    if(e.team===1&&!P.dead){const b=(P.x-m[0])*dx+(P.z-m[2])*dz,hl=dx*dx+dz*dz,k=b/hl,ox=m[0]+dx*k-P.x,oz=m[2]+dz*k-P.z,y=m[1]+dy*k-P.y,r=Math.hypot(ox,oz);if(k>0&&k<t&&y>0&&y<P.eye+.16){if(r<.25){hit=P;zn=y>P.eye-.12?1:2;t=k;}else if(r<1.3&&time-(P.whz||0)>.12){P.whz=time;sNoise(.09,'bandpass',rnd(2600,4200),.28,clamp((ox*Math.cos(P.yaw)-oz*Math.sin(P.yaw)),-1,1),5);P.shake=Math.max(P.shake,.16);}}}
    const hx=m[0]+dx*t,hy=m[1]+dy*t,hz=m[2]+dz*t;if(hit===P)hurtPlayer((D.pel>1?11:e.gun==='lmg'?30:e.gun==='smg'?21:27)*(zn===1?2.2:1),e.x,e.z);else if(hit){gore(hx,hy,hz,5,1.8,dx*.4,dz*.4);damageBot(hit,(D.pel>1?14:D.dmg*.62)*(zn===1?2.6:1),zn,e,dx,dz);}else if(wh&&(dP<30||Math.hypot(hx-P.x,hz-P.z)<20))impact(hx,hy,hz,wn[0],wn[1],wn[2],i===0);
    if(i<2)tracers.push({ax:m[0],ay:m[1],az:m[2],bx:hx,by:hy,bz:hz,t:.05,m:.05});}
  flashes.push({x:m[0]+tx/d*.12,y:m[1]+ty/d*.12,z:m[2]+tz/d*.12,t:.045,s:rnd(.35,.55),r:rnd(TAU)});if(flashW[3]<2.5)flashW=[m[0]+tx/d*.3,m[1],m[2]+tz/d*.3,4.5];e.kick=1;sShot(D.snd[0]*(.95/(1+dP*.07)),dP,pan,D.snd[1]);heard(e.team,e.x,e.z);}
function updateBot(e,dt){e.t+=dt;e.fl=Math.max(0,e.fl-dt*3);e.kick=Math.max(0,(e.kick||0)-dt*9);e.hide=Math.max(0,(e.hide||0)-dt);
  /* look */
  if((e.thk-=dt)<=0){e.thk=rnd(.12,.22);let b=null,bs=1e9;for(const f of foesOf(e.team)){const dx=f.x-e.x,dz=f.z-e.z,d=Math.hypot(dx,dz);if(d>42)continue;const c=(dx*-Math.sin(e.yaw)+dz*-Math.cos(e.yaw))/(d||1);if(c<(e.tg===f?-.2:.35)&&d>3.5)continue;const s=d-(f===e.tg?6:0);if(s<bs&&seeLine(e.x,1.6-e.cr*.45,e.z,f)){bs=s;b=f;}}
    if(b!==e.tg){if(b)e.seeT=0,e.fT=rnd(.28,.55)/e.skill;e.tg=b;}if(b)e.last={x:b.x,z:b.z,t:time};}
  const a=e.tg&&!(e.tg===P?P.dead:e.tg.dead)?e.tg:null;if(!a)e.tg=null;let mvx=0,mvz=0,spd=0,wy=e.yaw,pit=-.05;
  const go=(x,z,s)=>{if((e.pathT-=dt)<=0||!e.path.length){e.pathT=rnd(1.2,2);e.path=findPath(e.x,e.z,x,z);e.pi=0;}const p=e.path;if(!p.length)return false;while(e.pi<p.length-1&&gridClear(e.x,e.z,p[e.pi+1].x,p[e.pi+1].z))e.pi++;const n=p[e.pi],dx=n.x-e.x,dz=n.z-e.z,d=Math.hypot(dx,dz);if(d<.35){if(e.pi>=p.length-1)return false;e.pi++;}mvx=dx/(d||1);mvz=dz/(d||1);spd=s;return true;};
  if(e.rel>0){e.rel-=dt;if(e.rel<=0)e.mag=WP[e.gun].mag;}
  if(a){e.seeT+=dt;const dx=a.x-e.x,dz=a.z-e.z,d=Math.hypot(dx,dz)||1;wy=Math.atan2(-dx,-dz);pit=Math.atan2(chestY(a)-(1.42-e.cr*.42),d);e.wantCr=(d>9&&e.seed%1>.45&&e.hide<=0)?1:0;
    if((e.strT-=dt)<=0){e.strT=rnd(.6,1.7);e.str=Math.random()<.35?0:-e.str||1;}
    if(e.hide>0||e.rel>0){if(!e.cov||e.covT<time){e.covT=time+2.5;e.cov=null;for(let k=0;k<24;k++){const c=freeCell(e.x+rnd(-8,8),e.z+rnd(-8,8));if(c<0||win[c])continue;const x=cx_(c),z=cz_(c),q={x,z,cr:0};if(!seeLine(a.x,a===P?P.y+P.eye:1.5,a.z,q)){e.cov={x,z};e.pathT=0;break;}}}if(e.cov){go(e.cov.x,e.cov.z,e.spd*1.15);e.wantCr=0;}}
    else if(d>(e.gun==='sg'?7:24)){go(a.x,a.z,e.spd*.75);}else if(!e.wantCr&&e.str){mvx=-dz/d*e.str+(d<4?-dx/d*.6:0);mvz=dx/d*e.str+(d<4?-dz/d*.6:0);spd=1.7;}
    let off=wy-e.yaw;while(off>Math.PI)off-=TAU;while(off<-Math.PI)off+=TAU;e.fT-=dt;
    if(e.mag<=0&&e.rel<=0){e.rel=WP[e.gun].rel;sClick(.1,2400,.12/(1+Math.hypot(e.x-P.x,e.z-P.z)*.1));}
    else if(e.rel<=0&&e.fT<=0&&Math.abs(off)<.14&&e.seeT>.22/e.skill){if(e.burst<=0)e.burst=e.gun==='sg'?1:3+Math.random()*(d<9?7:4)|0;botShot(e,a);if(--e.burst>0)e.fT=WP[e.gun].int*1.15;else e.fT=(e.gun==='sg'?.9:rnd(.28,.75))*(d>18?1.4:1)/e.skill;}}
  else{e.seeT=0;e.wantCr=0;if(e.mag<WP[e.gun].mag*.4&&e.rel<=0)e.rel=WP[e.gun].rel;if(e.last&&time-e.last.t<9){if(!go(e.last.x,e.last.z,e.spd*.85)){e.last=null;e.goal=null;e.scan=rnd(.8,2);}}
    else if(e.scan>0){e.scan-=dt;wy=e.yaw+Math.sin(e.t*1.7+e.seed)*.9;}
    else{if(!e.goal){const f=foesOf(e.team),t=f.length&&Math.random()<.6?f[Math.random()*f.length|0]:null,c=t?freeCell(clamp(t.x+rnd(-7,7),MAP.area[0]+1,MAP.area[1]-1),clamp(t.z+rnd(-7,7),MAP.area[2]+1,MAP.area[3]-1)):inCells[Math.random()*inCells.length|0];e.goal=c<0||win[c]?null:{x:cx_(c),z:cz_(c)};e.pathT=0;}if(e.goal&&!go(e.goal.x,e.goal.z,e.spd*.8)){e.goal=null;if(Math.random()<.5)e.scan=rnd(.5,1.6);}}
    if(spd)wy=Math.atan2(-mvx,-mvz);}
  e.cr=lerp(e.cr,e.wantCr,Math.min(1,dt*6));e.pit=lerp(e.pit,pit,Math.min(1,dt*9));e.rdy=lerp(e.rdy,a||e.last?1:0,Math.min(1,dt*6));turn(e,wy,dt*(a?6.5*Math.min(1.3,e.skill):4.5));if(e.cr>.4)spd*=.3;if(e.fl>.5)spd*=.6;
  const ox=e.x,oz=e.z,ml=Math.hypot(mvx,mvz);e.vx=lerp(e.vx||0,ml?mvx/ml*spd:0,Math.min(1,dt*9));e.vz=lerp(e.vz||0,ml?mvz/ml*spd:0,Math.min(1,dt*9));e.x+=e.vx*dt;e.z+=e.vz*dt;
  for(const o of enemies){if(o===e||o.dead)continue;const sx=e.x-o.x,sz=e.z-o.z,sd=Math.hypot(sx,sz);if(sd<.7&&sd>1e-3){e.x+=sx/sd*(.7-sd)*.4;e.z+=sz/sd*(.7-sd)*.4;}}{const sx=e.x-P.x,sz=e.z-P.z,sd=Math.hypot(sx,sz);if(sd<.7&&sd>1e-3&&P.y<1.4){e.x+=sx/sd*(.7-sd);e.z+=sz/sd*(.7-sd);}}
  resolveXZ(e,.29,.3,1.7);for(const c of pcols){const qx=clamp(e.x,c[0],c[1]),qz=clamp(e.z,c[4],c[5]),dx=e.x-qx,dz=e.z-qz,d=Math.hypot(dx,dz);if(d<.3&&d>1e-6){e.x=qx+dx/d*.3;e.z=qz+dz/d*.3;}}
  const mv=Math.hypot(e.x-ox,e.z-oz)/Math.max(dt,1e-4);e.fw=((e.x-ox)*-Math.sin(e.yaw)+(e.z-oz)*-Math.cos(e.yaw))<-1e-4?-1:1;e.mv=lerp(e.mv,clamp(mv/3.2,0,1.1),Math.min(1,dt*8));e.walk+=Math.min(mv,5)*dt*2.5*e.fw;e.stepD+=mv*dt;if(e.stepD>1.6){e.stepD=0;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<16)sNoise(.09,'lowpass',420,.34/(1+d*.25),panOf(e.x,e.z));}
  e.stuck=spd>1&&mv<.3?(e.stuck||0)+dt:0;if(e.stuck>1.2){e.stuck=0;e.goal=null;e.last=null;e.path=[];e.cov=null;}}
/* pose: legs walk, chest follows the aim, both arms reach for the rifle */
const rotAB=(a,b)=>{const v=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],c=a[0]*b[0]+a[1]*b[1]+a[2]*b[2],k=1/Math.max(.02,1+c),[x,y,z]=v;return new Float32Array([c+x*x*k,z+x*y*k,-y+x*z*k,0,-z+x*y*k,c+y*y*k,x+y*z*k,0,y+x*z*k,-x+y*z*k,c+z*z*k,0,0,0,0,1]);};
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l);};
function poseB(e){const B=e.bn||(e.bn=new Float32Array(18*16)),s=e.sc,mv=e.mv,S_=Math.sin(e.walk),C_=Math.cos(e.walk),c=e.cr,br=Math.sin(time*1.7+e.seed)*.012,fl=e.fl,R=[],am=.62*mv*(1-c*.6),fz=Math.sin(e.yaw)*e.flx+Math.cos(e.yaw)*e.flz,fx=Math.cos(e.yaw)*e.flx-Math.sin(e.yaw)*e.flz;
  const root=sc(mat.mul(mat.T(e.x,e.y,e.z),mat.RY(e.yaw)),s,s,s),thL=S_*am+.16+c*1.30,thR=-S_*am-.06+c*.55,knL=-.22-Math.max(0,C_)*am*1.5-c*1.75,knR=-.20-Math.max(0,-C_)*am*1.5-c*1.75,p=e.pit*e.rdy-(1-e.rdy)*.0;
  let base=mat.T(0,-.035-.02*Math.abs(C_)*mv-c*.41,c*.06);
  R[0]=RXZ(-.05-c*.1,S_*.07*mv-.10,0);R[1]=RXZ(-.09-.07*mv+p*.3+fz*fl*.25,-.10+fx*fl*.2,0);R[2]=RXZ(-.07+p*.35+br+fz*fl*.25,-.16+fx*fl*.25,S_*.03*mv);R[3]=RXZ(.10+p*.15,.14,0);R[4]=RXZ(.06+p*.2+fz*fl*.3,.20,-.07*e.rdy);R[5]=mat.id();
  R[12]=RXZ(thL,.06,-.05);R[13]=RXZ(thR,-.12,.05);R[14]=mat.RX(knL);R[15]=mat.RX(knR);R[16]=mat.RX(-(thL+knL)*.8);R[17]=mat.RX(-(thR+knR)*.8);
  for(const i of[0,1,2,3,4,5,12,13,14,15,16,17]){const q=ZPR[i],j=ZJ[i],o=q<0?[0,0,0]:ZJ[q];LM[i]=mat.mul(mat.mul(q<0?base:LM[q],mat.T(j[0]-o[0],j[1]-o[1],j[2]-o[2])),R[i]);}
  const ch=LM[2],low=1-e.rdy,rl=e.rel>0?Math.sin(clamp(1-e.rel/WP[e.gun].rel,0,1)*Math.PI):0,g0=mat.pt(ch,.105,.135-low*.10-rl*.05,-.33),g=rz(rx(ry(mat.T(g0[0],g0[1],g0[2]),low*.55),p*1.0-low*.45+rl*.35+(e.kick||0)*.05),-.05-rl*.3),D=WP[e.gun];
  for(const k of[0,1]){const j=ZJ[6+k],S0=mat.pt(ch,j[0]-ZJ[2][0]+(k?-.016:.016),j[1]-ZJ[2][1]-.034,0),h=k?D.rh:D.lh,T=k?mat.pt(g,h[0]+.02,h[1]-.02,h[2]+.075):mat.pt(g,h[0]-.02,h[1]-.055-rl*.12,(e.gun==='smg'?-.15:-.21)+.03+rl*.12),l1=.29,l2=.265;let d=T.map((v,i)=>v-S0[i]),L=Math.hypot(...d);const Lm=Math.min(L,l1+l2-.008),u=d.map(v=>v/L),a=(l1*l1-l2*l2+Lm*Lm)/(2*Lm),hh=Math.sqrt(Math.max(0,l1*l1-a*a)),pl=k?[.62,-.78,.10]:[-.42,-.90,-.05],dt_=pl[0]*u[0]+pl[1]*u[1]+pl[2]*u[2],w=nrm(pl.map((v,i)=>v-u[i]*dt_)),E=S0.map((v,i)=>v+u[i]*a+w[i]*hh),W_=S0.map((v,i)=>v+u[i]*Lm),rest=[k?.642:-.642,-.767,0];
    const q1=rotAB(rest,nrm(E.map((v,i)=>v-S0[i]))),q2=rotAB(rest,nrm(W_.map((v,i)=>v-E[i]))),hd=k?mat.pt(g,h[0]-.01,h[1]+.0,h[2]-.05):mat.pt(g,h[0]+.02,h[1]+.0,(e.gun==='smg'?-.15:-.21)-.06),q3=rotAB(rest,nrm(hd.map((v,i)=>v-W_[i])));
    const at=(p_,q)=>{const m=new Float32Array(q);m[12]=p_[0];m[13]=p_[1];m[14]=p_[2];return m;};LM[6+k]=at(S0,q1);LM[8+k]=at(E,q2);LM[10+k]=at(W_,q3);}
  for(let i=0;i<18;i++){const j=ZJ[i];B.set(mat.mul(mat.mul(root,LM[i]),mat.T(-j[0],-j[1],-j[2])),i*16);}
  e.gm=mat.mul(root,g);e.mz=mat.pt(e.gm,0,D.my,D.mz-.02);zSpheres(e);}
function drawBots(G,cf,eye){for(const e of enemies){if(!e.bot)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>40)continue;if(e.dead){if(e.deadT<9.5&&e.gm){const k=Math.min(1,e.deadT/.45),m=new Float32Array(e.gm);m[13]=lerp(m[13],.05,k*k);gun(GW,rz(rx(m,-k*.1),k*1.45),e.gun,{rl:-1,pump:0},0);}continue;}
    if(!e.gm)continue;gun(GW,e.gm,e.gun,{rl:e.rel>0?clamp(1-e.rel/WP[e.gun].rel,0,1):-1,pump:0,kick:e.kick},0);
    if(e.team===0)G.push({x:e.x,y:2.02-e.cr*.42,z:e.z,s:.13,c:[.25,.6,1],a:.9});
    if(e.lamp){const m=e.mz,f=[-e.gm[8],-e.gm[9],-e.gm[10]],v=[eye[0]-m[0],eye[1]-m[1],eye[2]-m[2]],l=Math.hypot(...v)||1,q=Math.max(0,(f[0]*v[0]+f[1]*v[1]+f[2]*v[2])/l/(Math.hypot(...f)||1));const w=Math.pow(q,18),y=m[1]-.02;G.push({x:m[0],y,z:m[2],s:.09+w*.10,c:[1,.97,.9],a:.4+w*1.2},{x:m[0],y,z:m[2],s:.25+w*(.5+l*.07),c:[1,.96,.88],a:.05+w*.42},{x:m[0],y,z:m[2],s:.4+w*(1.5+l*.20),c:[.85,.92,1],a:.02+w*.13},{x:m[0],y,z:m[2],s:w*(2.4+l*.3),sy:.03+w*.05,c:[.6,.8,1],a:w*.35});}}}
function updateMatch(dt){clock-=dt;if(P.dead){downT-=dt;if(downT<=0)respawnPlayer();}
  for(const t of[0,1]){const n=enemies.filter(e=>e.bot&&e.team===t&&!e.dead).length,want=t?4:3;if(n<want){score['r'+t]=(score['r'+t]??4)-dt;if(score['r'+t]<=0){score['r'+t]=rnd(2.5,4.5);const s=spawnAt(t);mkBot(t,s[0],s[1]);}}}
  enemies=enemies.filter(e=>!(e.dead&&e.deadT>10));if(Math.max(score[0],score[1])>=GOAL||clock<=0)gameOver();}
function vsDown(){P.hp=0;P.dead=true;inp.fire=false;downT=3.4;score[1]++;showMsg('倒された','まもなく復帰します');hudT=0;}
