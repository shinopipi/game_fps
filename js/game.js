// Sound, player, weapons, zombies, rounds, points
/* ---------- audio ---------- */
let AC=null,aOut=null,nBuf=null;
function initAudio(){if(AC){if(AC.state!=='running')AC.resume().catch(()=>{});return;}try{AC=new(window.AudioContext||window.webkitAudioContext)();const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=6;const g=AC.createGain();g.gain.value=.9;aOut=comp;comp.connect(g);g.connect(AC.destination);
  nBuf=AC.createBuffer(1,AC.sampleRate*1.2,AC.sampleRate);const d=nBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.resume().catch(()=>{});}catch(e){AC=null;}}
function dest(pan){if(!pan||!AC.createStereoPanner)return aOut;const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);p.connect(aOut);return p;}
function sNoise(dur,type,freq,vol,pan=0,q=.7,delay=0){if(!AC||vol<.002)return;const t=AC.currentTime+delay,s=AC.createBufferSource();s.buffer=nBuf;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(dest(pan));s.start(t,Math.random()*.9,dur+.02);}
function sTone(f0,f1,dur,vol,type='sine',pan=0,delay=0){if(!AC||vol<.002)return;const t=AC.currentTime+delay,o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(dest(pan));o.start(t);o.stop(t+dur+.02);}
function sShot(vol,dist,pan,p=1){const lp=Math.max(450,7500*p/(1+dist*.09));sNoise(.2/p,'lowpass',lp,vol,pan);if(dist<14)sNoise(.05,'highpass',2600*p,vol*.55,pan);sTone(170*p,42*p,.13/p,vol*.9,'sine',pan);sNoise(.95/p,'lowpass',420*p,vol*.3,pan,.5,.03);}
function sClick(delay,f=3200,v=.25){sNoise(.035,'bandpass',f,v,0,3,delay);sTone(f*.4,f*.2,.03,v*.4,'square',0,delay);}
function sStep(v){sNoise(.09,'lowpass',380,v*.5);sNoise(.04,'bandpass',1800,v*.12,0,1);}let rvb=null;
function reverb(){if(!AC||rvb)return;const n=AC.sampleRate*1.6|0,b=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2);}rvb=AC.createConvolver();rvb.buffer=b;const g=AC.createGain();g.gain.value=.16;const src=AC.createGain();aOut.connect(rvb);rvb.connect(g);g.connect(AC.destination);
  // room drone
  for(const[f,v]of[[41,.05],[61.7,.03],[92.3,.012]]){const o=AC.createOscillator(),q=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();o.type='sawtooth';o.frequency.value=f;const lp=AC.createBiquadFilter();lp.frequency.value=150;q.gain.value=v;l.frequency.value=.05+Math.random()*.1;lg.gain.value=v*.7;l.connect(lg);lg.connect(q.gain);o.connect(lp);lp.connect(q);q.connect(AC.destination);o.start();l.start();}}
// throat-like voice: sawtooth through two moving formants
function voice(f0,f1,dur,vol,pan,rough=1){if(!AC||vol<.004)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),m=AC.createOscillator(),mg=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*1.18,t+dur*.3);o.frequency.exponentialRampToValueAtTime(f1,t+dur);m.type='square';m.frequency.value=rnd(22,38);mg.gain.value=f0*.16*rough;m.connect(mg);mg.connect(o.frequency);
  g.gain.setValueAtTime(.0008,t);g.gain.linearRampToValueAtTime(vol,t+dur*.18);g.gain.exponentialRampToValueAtTime(.0008,t+dur);const out=dest(pan);for(const[a,b,q]of[[rnd(420,620),rnd(300,420),5],[rnd(950,1250),rnd(700,900),7]]){const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(a,t);f.frequency.linearRampToValueAtTime(b,t+dur);o.connect(f);f.connect(g);}g.connect(out);o.start(t);m.start(t);o.stop(t+dur+.02);m.stop(t+dur+.02);sNoise(dur*.8,'bandpass',rnd(700,1100),vol*.35,pan,2);}
const sBuy=()=>{sTone(660,660,.09,.2,'triangle');sTone(990,990,.2,.2,'triangle',0,.09);sClick(.02,2600,.2);},sNo=()=>{sTone(170,140,.16,.25,'square');};
function sRound(){[[110,0],[130.8,.55],[103.8,1.1],[82.4,1.7]].forEach(([f,d])=>{sTone(f,f*.995,1.5,.22,'sawtooth',0,d);sTone(f*2,f*2,1.2,.10,'triangle',0,d);});sNoise(2.6,'lowpass',160,.3);}

/* ---------- weapons ---------- */
const WP={
 pistol:{jp:'ハンドガン',name:'9mm PISTOL',dmg:42,int:.15,mag:15,res:90,rel:1.35,sp:.008,spA:.0016,rec:.011,pel:1,adsF:.84,snd:[.55,1.3],sy:.047,dz:null,mz:-.19,my:.02,lh:[-.016,-.082,.022],rh:[.004,-.064,.02],hip:[.10,-.125,-.40],adsZ:-.42,semi:1},
 smg:{jp:'サブマシンガン',name:'9mm SMG',dmg:33,int:.066,mag:32,res:192,rel:1.9,sp:.016,spA:.004,rec:.0048,pel:1,adsF:.8,snd:[.55,1.12],sy:.0705,dz:-.02,mz:-.47,my:.01,lh:[0,-.014,-.19],rh:[.002,-.07,.07],hip:[.135,-.165,-.36],adsZ:-.35},
 ar:{jp:'カービン',name:'5.56mm CARBINE',dmg:50,int:.088,mag:30,res:210,rel:2.2,sp:.011,spA:.0012,rec:.0078,pel:1,adsF:.72,snd:[.66,1],sy:.0705,dz:-.02,mz:-.63,my:.008,lh:[0,-.018,-.28],rh:[.002,-.078,.095],hip:[.135,-.165,-.37],adsZ:-.35},
 sg:{jp:'ショットガン',name:'12ga SHOTGUN',dmg:30,int:.78,mag:8,res:56,rel:2.7,sp:.055,spA:.042,rec:.05,pel:9,adsF:.86,snd:[.95,.68],sy:.05,dz:null,mz:-.74,my:.02,lh:[0,-.034,-.3],rh:[.002,-.052,.11],hip:[.135,-.155,-.38],adsZ:-.37,pumpLH:1},
 sr:{jp:'スナイパーライフル',name:'.338 SNIPER',dmg:520,int:1.15,mag:5,res:45,rel:2.8,sp:.035,spA:0,rec:.06,pel:1,adsF:.26,scope:1,pierce:1,snd:[1,.6],sy:.068,dz:null,mz:-.9,my:.012,lh:[0,-.03,-.26],rh:[.002,-.075,.1],hip:[.135,-.165,-.38],adsZ:-.24},
 lmg:{jp:'ライトマシンガン',name:'7.62mm LMG',dmg:58,int:.082,mag:100,res:300,rel:4.2,sp:.016,spA:.005,rec:.0068,pel:1,adsF:.78,snd:[.78,.82],sy:.0925,dz:-.03,mz:-.7,my:.012,lh:[0,-.03,-.3],rh:[.002,-.08,.11],hip:[.15,-.185,-.38],adsZ:-.37},
 gl:{jp:'グレネードランチャー',name:'40mm LAUNCHER',dmg:900,int:.75,mag:6,res:30,rel:3.2,sp:.01,spA:.004,rec:.04,pel:1,adsF:.86,proj:1,snd:[.6,.45],sy:.1065,dz:-.1,mz:-.46,my:.015,lh:[0,-.02,-.28],rh:[.002,-.08,.08],hip:[.145,-.185,-.38],adsZ:-.38},
};
const BOXW=['smg','ar','sg','sr','lmg','gl','gl'];
const magOf=S=>Math.round(WP[S.id].mag*(S.up?1.5:1)),resOf=S=>Math.round(WP[S.id].res*(S.up?1.5:1)),dmgOf=S=>WP[S.id].dmg*(S.up?2.4:1);
const mkGun=id=>({id,mag:WP[id].mag,res:WP[id].res,up:0});

/* ---------- state ---------- */
const P={};
const P0=()=>({x:0,y:0,z:15.2,vx:0,vz:0,vy:0,yaw:0,pitch:0,eye:1.65,hp:100,ground:true,crouch:false,ads:false,adsA:0,sprintA:0,slots:[mkGun('pistol'),null],cur:0,fireT:0,reloadT:0,reloadD:2,swT:0,pump:0,kick:0,recP:0,recY:0,bloom:0,bob:0,bobAmt:0,swx:0,swy:0,stepD:0,lastHurt:-99,dead:false,shake:0,
  pts:500,perks:{},nades:2,nadeT:0,knT:0,knHit:false,slideT:0,slx:0,slz:0,inv:0,tilt:0,land:0,snap:null,trig:true});
Object.assign(P,P0());
const maxHp=()=>P.perks.tough?200:100;
const curW=()=>P.slots[P.cur];
const inp={mx:0,my:0,fire:false,auto:false,jump:false,pick:false,use:false,joyMag:0},keys={};
let enemies=[],tracers=[],parts=[],decals=[],shells=[],flashes=[],pickups=[],projs=[],pools=[],planks=[];
let round=0,toSpawn=0,spawnT=0,breakT=0,drops=0,repairs=0,power=false,kills=0,heads=0,knifes=0,shots=0,hitsN=0,earned=0,time=0,state='menu',flashW=[0,0,0,0],flowT=0,IAcur=null,holdT=0;
const PU={ik:0,dp:0};
let sens=1,isTouch=false,autoFire=false;
const MAXZ=()=>isTouch?14:20;
function pts(n,lab){if(vsOn)return;const v=PU.dp>0?n*2:n;P.pts+=v;earned+=v;popPts(v,lab);}
function pay(n){if(P.pts<n){sNo();showHint('ポイントが足りません（'+n+'）',1.3);return false;}P.pts-=n;sBuy();popPts(-n);return true;}
function resetGame(){Object.assign(P,P0());enemies=[];tracers=[];parts=[];decals=[];shells=[];flashes=[];pickups=[];projs=[];pools=[];planks=[];round=0;toSpawn=0;breakT=2.2;power=false;kills=heads=knifes=shots=hitsN=earned=0;PU.ik=PU.dp=0;MBOX.st=0;
  for(const d of doors){if(d.open)cols.push(d.c);d.open=false;d.t=0;}for(const w of wins){w.boards=6;w.tear=0;}buildNav();if(vsOn)resetVersus();else vsWorld(false);flow(P.x,P.z);for(const b of['bAds','bCr'])$(b).classList.remove('on');hudT=0;}

/* ---------- zombies ---------- */
const ZT={walk:{spd:1.0,dmg:45},jog:{spd:2.5,dmg:45},run:{spd:4.5,dmg:45},brute:{spd:2.1,dmg:70}};
const roundHp=r=>r<10?100+(r-1)*65:620*Math.pow(1.1,r-9);
const roundN=r=>r<6?[6,9,13,17,22][r-1]:Math.min(60,24+(r-6)*3);
function pickSpawn(){const open=doors[5].open||doors[6].open||doors[2].open||doors[7]&&DF[cellAt(3.5,4.5)]<INF,yard=DF[cellAt(3.5,4.5)]<INF;
  for(let k=0;k<80;k++){const y=yard&&Math.random()<.3,L=y?yardCells:ringCells,c=L[Math.random()*L.length|0],d=DF[c];if(d>=INF)continue;if(y&&d<70)continue;if(!y&&(d<100||d>330+k*6))continue;return c;}return-1;}
function spawnEnemy(brute){const c=pickSpawn();if(c<0)return false;const x=c%NG+.5-HW,z=((c/NG)|0)+.5-HW;
  const run=clamp((round-3)*.13,0,.85),jog=clamp(.1+round*.14,0,.9),r=Math.random(),gait=brute?'brute':r<run?'run':r<run+jog*(1-run)?'jog':'walk';
  mkZ(x,z,gait,brute);const e=enemies[enemies.length-1];e.st='rise';e.t=0;if(Math.hypot(x-P.x,z-P.z)<22){sNoise(.9,'lowpass',260,.3);for(let i=0;i<8;i++)dirt(x,z);}return true;}
const dirt=(x,z)=>parts.push({x:x+rnd(-.3,.3),y:.05,z:z+rnd(-.3,.3),vx:rnd(-1.2,1.2),vy:rnd(1,3),vz:rnd(-1.2,1.2),l:rnd(.5,.9),m:.9,s:rnd(.05,.13),g:.1,c:[.10,.08,.06],mode:2,a:1.4,gr:-8});
function mkZ(x,z,gait,brute){const T=ZT[gait],k=rnd(.88,1.12);enemies.push({x,y:0,z,yaw:rnd(TAU),gait,brute:!!brute,mesh:brute?2:Math.random()<.5?0:1,sc:brute?1.28:rnd(.95,1.06),spd:T.spd*k,dmg:T.dmg,hp:roundHp(round)*(brute?9:1),max:roundHp(round)*(brute?9:1),st:'go',t:0,cd:0,atk:0,walk:rnd(TAU),mv:0,dead:false,deadT:0,die:0,dir:1,flx:0,flz:0,fl:0,seed:rnd(99),groan:rnd(.5,5),crawl:0,cut:0,noHead:false,arm:Math.random()<.5?0:1,w:null,cloth:[[1,1,1],[.72,.85,1],[1,.9,.75],[.8,1,.85],[.6,.62,.7]][Math.random()*5|0],hs:[],strk:false,lean:rnd(-.1,.1)});return enemies[enemies.length-1];}
const SPH_=[];
function zSpheres(e){const B=e.bn,o=e.hs;o.length=0;if(!B)return o;const s=e.sc,q=(b,x,y,z,r,zn)=>{const k=b*16;o.push(B[k]*x+B[k+4]*y+B[k+8]*z+B[k+12],B[k+1]*x+B[k+5]*y+B[k+9]*z+B[k+13],B[k+2]*x+B[k+6]*y+B[k+10]*z+B[k+14],r*s,zn);},f=e.brute?1.35:1;
  if(!e.noHead)q(4,0,1.67,-.01,.135,1);q(2,0,1.38,0,.19*f,2);q(2,0,1.25,0,.18*f,2);q(1,0,1.10,0,.17*f,2);q(0,0,.95,0,.17*f,2);
  for(const d of[0,1]){const m=d?1:-1;q(12+d,m*.10,.80,0,.10*f,3);q(12+d,m*.10,.62,0,.09*f,3);if(!e.crawl){q(14+d,m*.105,.42,0,.08,3);q(14+d,m*.11,.22,0,.07,3);}if(!(e.cut>>d&1)){q(6+d,m*.28,1.31,0,.07*f,4);q(8+d,m*.44,1.12,0,.065*f,4);}}return o;}
const HE={t:0,zone:0};
function hitEnemy(e,ox,oy,oz,dx,dy,dz,maxT){if(e.bot&&e.team===0&&!HF)return false;const rx_=e.x-ox,rz_=e.z-oz,b0=rx_*dx+rz_*dz;if(rx_*rx_+rz_*rz_-b0*b0>6&&Math.abs(dy)<.5)return false;const h=e.hs;let best=maxT,zn=0;for(let i=0;i<h.length;i+=5){const x=h[i]-ox,y=h[i+1]-oy,z=h[i+2]-oz,b=x*dx+y*dy+z*dz;if(b<0)continue;const c=x*x+y*y+z*z-b*b,r=h[i+3];if(c>r*r)continue;const t=b-Math.sqrt(r*r-c);if(t>0&&t<best-(h[i+4]===1?-.12:0)){best=t;zn=h[i+4];}}HE.t=best;HE.zone=zn;return zn>0;}
function gore(x,y,z,n,sp=3,dx=0,dz=0){for(let i=0;i<n;i++)parts.push({x,y,z,vx:rnd(-sp,sp)*.6+dx*sp,vy:rnd(-.3,1)*sp,vz:rnd(-sp,sp)*.6+dz*sp,l:rnd(.25,.6),m:.6,s:rnd(.03,.085),g:.15,c:[.20,.012,.008],mode:2,a:1.7,gr:-11});for(let i=0;i<n/4;i++)parts.push({x,y,z,vx:rnd(-.6,.6)+dx,vy:rnd(0,.6),vz:rnd(-.6,.6)+dz,l:rnd(.25,.45),m:.45,s:rnd(.14,.28),g:.7,c:[.16,.012,.01],mode:2,a:.55,gr:-1});}
function killZ(e,how,dx=0,dz=0){e.dead=true;e.deadT=0;e.st='dead';e.w=null;kills++;const f=dx*-Math.sin(e.yaw)+dz*-Math.cos(e.yaw);e.dir=e.mv>.5&&f>-.3&&Math.random()<.55?-1:f<0||Math.random()<.5?1:-1;e.die=Math.random()<.35?1:0;e.fy=rnd(-.5,.5);
  const d=Math.hypot(e.x-P.x,e.z-P.z),pan=panOf(e.x,e.z);voice(rnd(95,130),50,.7,.5/(1+d*.12),pan,1.4);
  if(how!=='quiet'&&drops<4&&!e.brute&&(Math.random()<.035||earned>dropAt)){dropAt=earned+1800+round*500;drops++;const K_=['max','ik','dp','nuke','carp'];pickups.push({k:K_[Math.random()*5|0],x:e.x,z:e.z,t:0});}
  if(e.brute&&how!=='quiet')pickups.push({k:'max',x:e.x,z:e.z,t:0});}
let dropAt=2000;
function damageEnemy(e,dmg,zone,how,dx=0,dz=0){if(e.dead)return false;if(e.bot)return e.team===0?false:damageBot(e,dmg,zone,P,dx,dz);if(PU.ik>0&&!e.brute)dmg=1e9;e.hp-=dmg;if(!e.brute){e.fl=Math.min(1,e.fl+.5);e.flx=dx;e.flz=dz;if(dmg>90&&e.st==='go')e.stun=.25;}
  const big=how==='boom'||how==='sg';
  if(!e.brute&&how!=='knife'){if(zone===4&&dmg>60&&Math.random()<.5||big&&Math.random()<.35){const s=Math.random()<.5?0:1;if(!(e.cut>>s&1)){e.cut|=1<<s;const k=(s?7:6);if(e.bn){const p=mat.pt(e.bn.subarray(k*16,k*16+16),s?.19:-.19,1.42,0);gore(p[0],p[1],p[2],10);}}}
    if(e.hp>0&&!e.crawl&&(zone===3&&dmg>70&&Math.random()<.45||how==='boom')){e.crawl=.01;e.spd=rnd(.7,1.2);gore(e.x,.45,e.z,16);if(e.st==='vault')e.st='go';}}
  if(e.hp<=0){if(zone===1&&!e.brute&&!e.noHead||how==='boom'&&Math.random()<.3){e.noHead=true;const h=e.hs;gore(h[0]||e.x,h[1]||1.6,h[2]||e.z,26,3.4,dx*.6,dz*.6);sNoise(.18,'lowpass',900,.45);sNoise(.1,'bandpass',2200,.25,0,2);}
    if(how==='boom'&&Math.random()<.5)e.crawl=1;killZ(e,how,dx,dz);return true;}return false;}
const panOf=(x,z)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz)||1;return clamp((dx*Math.cos(P.yaw)-dz*Math.sin(P.yaw))/d,-1,1)*.8;};
const turn=(e,y,k)=>{let d=y-e.yaw;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;e.yaw+=clamp(d,-k,k);return d;};
function updateEnemy(e,dt){
  if(e.dead){e.deadT+=dt;if(e.deadT>.5&&!e.pool){e.pool=true;pools.push({x:e.x-Math.sin(e.yaw)*(e.dir<0?.6:-.6),z:e.z-Math.cos(e.yaw)*(e.dir<0?.6:-.6),t:0,s:rnd(.9,1.5)*(e.brute?1.6:1),r:rnd(TAU)});if(pools.length>22)pools.shift();sNoise(.14,'lowpass',240,.35/(1+Math.hypot(e.x-P.x,e.z-P.z)*.15));}return;}
  if(e.bot){updateBot(e,dt);return;}
  const dx=P.x-e.x,dz=P.z-e.z,dist=Math.hypot(dx,dz)||.001,toYaw=Math.atan2(-dx,-dz);e.t+=dt;e.cd-=dt;e.fl=Math.max(0,e.fl-dt*3.2);if(e.stun)e.stun=Math.max(0,e.stun-dt);if(e.crawl)e.crawl=Math.min(1,e.crawl+dt*2.5);
  if((e.groan-=dt)<=0){e.groan=rnd(2.5,8);if(dist<26){const r=e.gait==='run';voice(e.brute?58:r?rnd(150,210):rnd(75,115),e.brute?38:r?110:58,r?rnd(.5,.9):rnd(.9,1.7),.42/(1+dist*.13),panOf(e.x,e.z),r?1.6:1);}}
  if(e.st==='rise'){e.y=-1.75*(1-Math.min(1,e.t/1.9));if(Math.random()<dt*14&&dist<25)dirt(e.x,e.z);e.mv=.6;e.walk+=dt*3;turn(e,toYaw,dt*2);if(e.t>1.9){e.y=0;e.st='go';}return;}
  if(e.st==='vault'){const w=e.w,k=Math.min(1,(e.t+=dt*.0)/(e.gait==='run'?.85:1.35)),s=1-2*k;e.x=w.x+(w.axis==='x'?e.off:0)+w.nx*.95*s;e.z=w.z+(w.axis==='x'?0:e.off)+w.nz*.95*s;e.y=e.crawl?Math.sin(k*Math.PI)*.95:Math.sin(Math.min(1,k*1.15)*Math.PI)*.78;e.vk=k;turn(e,Math.atan2(w.nx,w.nz),dt*9);if(k>=1){e.st='go';e.y=0;e.w=null;e.vk=0;}return;}
  const reach=e.brute?2.1:1.55;let mvx=0,mvz=0,spd=0,wy=e.yaw;const cell=cellAt(e.x,e.z);
  if(e.atk>0){e.atk-=dt;const D=e.brute?1:.75;e.ap=1-e.atk/D;wy=toYaw;if(!e.strk&&e.ap>.48){e.strk=true;if(dist<reach+.45&&P.y<4&&!P.dead&&(dist<.9||!rayWorld(e.x,1.25,e.z,dx/dist+1e-7,1e-7,dz/dist+1e-7,dist-.1)))hurtPlayer(e.dmg,e.x,e.z,e.brute);}if(e.atk<=0){e.ap=0;e.cd=e.brute?.5:.25;}if(dist>1){mvx=dx/dist;mvz=dz/dist;spd=e.spd*.35;}}
  else if(dist<reach&&e.cd<=0&&!P.dead&&P.y<4&&(dist<.9||!rayWorld(e.x,1.25,e.z,dx/dist+1e-7,1e-7,dz/dist+1e-7,dist-.1))){e.atk=e.brute?1:.75;e.ap=0;e.strk=false;e.hand=Math.random()<.5?0:1;voice(rnd(130,190),90,.5,.4/(1+dist*.1),panOf(e.x,e.z),1.8);sNoise(.2,'bandpass',1300,.16,panOf(e.x,e.z),3);}
  else if(e.st==='win'){const w=e.w;wy=Math.atan2(w.nx,w.nz);const tx=w.x+(w.axis==='x'?e.off:0)+w.nx*.95,tz=w.z+(w.axis==='x'?0:e.off)+w.nz*.95,ddx=tx-e.x,ddz=tz-e.z,dd=Math.hypot(ddx,ddz);
    if(dd>.12){mvx=ddx/dd;mvz=ddz/dd;spd=Math.min(e.spd,dd*6);if(dd>.5)wy=Math.atan2(-mvx,-mvz);if(e.t>7){e.st='go';e.w=null;}}
    else if(w.boards>0){e.tear=(e.tear||0)+dt;e.ap2=(e.tear%1.15)/1.15;if(e.tear>1.15){e.tear=0;e.t=0;w.boards--;tearBoard(w);}}
    else if(!enemies.some(o=>o!==e&&o.w===w&&o.st==='vault'&&Math.abs(o.off-e.off)<.6&&o.vk<.6)){e.st='vault';e.t=0;e.vk=0;}}
  else{const direct=dist<9&&gridClear(e.x,e.z,P.x,P.z);if(direct){if(dist>.85){mvx=dx/dist;mvz=dz/dist;spd=e.spd;}wy=toYaw;}
    else{const i=cell%NG,j=(cell/NG)|0;let b=DF[cell],bn=-1;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,c=j+dj;if(a<0||c<0||a>=NG||c>=NG)continue;const n=c*NG+a;if(zb[n])continue;if(di&&dj&&(win[n]||win[cell]||zb[j*NG+a]||zb[c*NG+i]))continue;const v=DF[n]+(di&&dj?.4:0);if(v<b){b=v;bn=n;}}
      if(bn>=0){if(win[bn]&&!win[cell]){const w=wins[win[bn]-1];if((e.x-w.x)*w.nx+(e.z-w.z)*w.nz>0){e.st='win';e.w=w;e.t=0;e.tear=0;const bx=bn%NG+.5-HW,bz=((bn/NG)|0)+.5-HW;e.off=(w.axis==='x'?bx-w.x:bz-w.z)*.8;return;}}
        const tx=bn%NG+.5-HW,tz=((bn/NG)|0)+.5-HW,l=Math.hypot(tx-e.x,tz-e.z)||1;e.gx=lerp(e.gx??0,(tx-e.x)/l,Math.min(1,dt*7));e.gz=lerp(e.gz??0,(tz-e.z)/l,Math.min(1,dt*7));mvx=e.gx;mvz=e.gz;spd=e.spd;wy=Math.atan2(-mvx,-mvz);}
      else if(DF[cell]>=INF&&e.t>25){e.hp=0;e.dead=true;e.deadT=99;toSpawn++;return;}}}
  if(e.st==='go'&&dist>18){spd*=1.7;if(DF[cell]>430&&!e.brute){e.far=(e.far||0)+dt;if(e.far>4){e.hp=0;e.dead=true;e.deadT=99;e.pool=true;toSpawn++;return;}}}else e.far=0;
  turn(e,wy,dt*(e.brute?4:e.gait==='run'?9:5));
  if(e.stun)spd*=.15;const ox=e.x,oz=e.z,ml=Math.hypot(mvx,mvz);if(ml>1e-3&&spd){e.x+=mvx/ml*spd*dt;e.z+=mvz/ml*spd*dt;}
  if(e.st!=='win'){for(const o of enemies){if(o===e||o.dead||o.st==='vault'||o.st==='rise')continue;const rr=.62*(e.brute||o.brute?1.35:1),sx=e.x-o.x,sz=e.z-o.z,sd=Math.hypot(sx,sz);if(sd<rr&&sd>1e-3){e.x+=sx/sd*(rr-sd)*.3;e.z+=sz/sd*(rr-sd)*.3;}}
    const sx=e.x-P.x,sz=e.z-P.z,sd=Math.hypot(sx,sz),pr=e.brute?1:.72;if(sd<pr&&sd>1e-3&&P.y<1.4){e.x+=sx/sd*(pr-sd);e.z+=sz/sd*(pr-sd);}resolveXZ(e,e.brute?.38:.28,.3,1.7);}
  const mvd=Math.hypot(e.x-ox,e.z-oz)/Math.max(dt,1e-4);e.mv=lerp(e.mv,clamp(mvd/Math.max(.4,e.spd),0,1),Math.min(1,dt*6));e.walk+=Math.min(mvd,7)*dt*(e.crawl?4:e.gait==='run'?2.5:e.gait==='jog'?2.9:3.5)/e.sc;}
function tearBoard(w){const d=Math.hypot(w.x-P.x,w.z-P.z),p=panOf(w.x,w.z);sNoise(.16,'bandpass',900,.8/(1+d*.12),p,1);sNoise(.25,'lowpass',420,.7/(1+d*.12),p);w.shake=.3;planks.push({x:w.x-w.nx*.25,y:rnd(1.1,2),z:w.z-w.nz*.25,vx:-w.nx*rnd(1,2.5)+rnd(-.5,.5),vy:rnd(.5,2),vz:-w.nz*rnd(1,2.5)+rnd(-.5,.5),r:rnd(TAU),rv:rnd(-7,7),t:0,ax:w.axis});if(planks.length>24)planks.shift();}
function hurtPlayer(d,fx,fz,big){if(P.dead||P.inv>0)return;P.hp-=d;P.lastHurt=time;P.recP+=.035;P.recY+=rnd(-.03,.03);P.tilt=rnd(-.09,.09);P.shake=Math.max(P.shake,big?.8:.4);if(big){const l=Math.hypot(P.x-fx,P.z-fz)||1;P.vx+=(P.x-fx)/l*8;P.vz+=(P.z-fz)/l*8;}
  sNoise(.16,'lowpass',320,.8);sTone(95,45,.18,.6);voice(150,95,.28,.25,0,.3);const ang=Math.atan2(-(fx-P.x),-(fz-P.z))-P.yaw,el=$('dir');el.style.transition='none';el.style.opacity=1;el.style.transform=`rotate(${-ang}rad)`;requestAnimationFrame(()=>{el.style.transition='opacity 1.1s';el.style.opacity=0;});
  if(P.hp<=0&&vsOn){vsDown();return;}
  if(P.hp<=0){if(P.perks.rev){delete P.perks.rev;P.hp=maxHp()*.6;P.inv=3;showMsg('復活','セカンドチャンスを使用');sTone(300,900,.6,.3,'triangle');for(const e of enemies)if(!e.dead&&!e.brute&&Math.hypot(e.x-P.x,e.z-P.z)<4)damageEnemy(e,1e9,2,'boom');hudT=0;return;}P.hp=0;P.dead=true;inp.fire=false;setTimeout(gameOver,1900);}}

/* ---------- effects / projectiles ---------- */
function decal(x,y,z,nx,ny,nz,s){decals.push({x:x+nx*.004,y:y+ny*.004,z:z+nz*.004,nx,ny,nz,s});if(decals.length>70)decals.shift();}
function impact(x,y,z,nx,ny,nz,snd){decal(x,y,z,nx,ny,nz,rnd(.04,.06));
  for(let i=0;i<3;i++)parts.push({x,y,z,vx:nx*rnd(.4,1.6)+rnd(-.4,.4),vy:ny*rnd(.4,1.4)+rnd(0,.7),vz:nz*rnd(.4,1.6)+rnd(-.4,.4),l:rnd(.4,.9),m:.9,s:rnd(.09,.17),g:1.1,c:[.20,.20,.19],mode:2,a:.5,gr:-.5});
  for(let i=0;i<5;i++)parts.push({x,y,z,vx:nx*rnd(1,5)+rnd(-2,2),vy:ny*rnd(1,4)+rnd(-1,3),vz:nz*rnd(1,5)+rnd(-2,2),l:rnd(.08,.28),m:.28,s:.028,g:0,c:[1,.72,.32],mode:1,a:3,gr:-10});
  if(snd){const d=Math.hypot(x-P.x,z-P.z);sNoise(.06,'bandpass',rnd(1500,4200),.14/(1+d*.12),0,2);}}
function explode(x,y,z,dmg){const dP=Math.hypot(x-P.x,y-P.y-1,z-P.z);sNoise(1.3,'lowpass',260,1.1/(1+dP*.03));sTone(110,26,.7,1/(1+dP*.03));sNoise(.25,'highpass',1800,.4/(1+dP*.06));
  flashes.push({x,y:y+.4,z,t:.14,s:6,r:0});flashW=[x,y+.9,z,16];P.shake=Math.max(P.shake,1.1*clamp(1-dP/22,0,1));
  for(let i=0;i<18;i++)parts.push({x,y:y+.2,z,vx:rnd(-5,5),vy:rnd(0,6),vz:rnd(-5,5),l:rnd(.2,.5),m:.5,s:rnd(.5,1.2),g:.5,c:[1,.5,.15],mode:1,a:1.4,gr:-2});
  for(let i=0;i<14;i++)parts.push({x:x+rnd(-.8,.8),y:y+rnd(.2,1),z:z+rnd(-.8,.8),vx:rnd(-2,2),vy:rnd(.5,2.2),vz:rnd(-2,2),l:rnd(1.2,2.6),m:2.6,s:rnd(.8,1.5),g:.6,c:[.055,.053,.05],mode:2,a:.55,gr:.2});
  for(let i=0;i<20;i++)parts.push({x,y:y+.2,z,vx:rnd(-12,12),vy:rnd(2,12),vz:rnd(-12,12),l:rnd(.3,.8),m:.8,s:.05,g:0,c:[1,.75,.35],mode:1,a:3,gr:-14});
  let any=false,kill=false;for(const e of enemies){if(e.dead||e.st==='rise'||e.team===0)continue;const ex=e.x-x,ez=e.z-z,d=Math.hypot(ex,1-y,ez);if(d<5.2){any=true;const l=Math.hypot(ex,ez)||1,k=damageEnemy(e,dmg*Math.pow(clamp(1-d/5.8,0,1),.7),2,'boom',ex/l,ez/l);if(k){kill=true;pts(60);}else pts(10);}}
  if(any)hitMark(kill);if(dP<3.6)hurtPlayer(45*(1-dP/3.6),x,z);}
function updateProj(dt){for(let i=projs.length-1;i>=0;i--){const p=projs[i];p.l-=dt;p.vy-=9.8*dt;const sx=p.vx*dt,sy=p.vy*dt,sz=p.vz*dt,len=Math.hypot(sx,sy,sz)||1e-6,dx=sx/len+1e-7,dy=sy/len+1e-7,dz=sz/len+1e-7;let t=len,hit=false;
  if(rayWorld(p.x,p.y,p.z,dx,dy,dz,len)){t=Math.max(0,RH.t-.02);hit=true;}
  if(p.k==='gren')for(const e of enemies){if(!e.dead&&hitEnemy(e,p.x,p.y,p.z,dx,dy,dz,t)){t=HE.t;hit=true;}}
  p.x+=dx*t;p.y+=dy*t;p.z+=dz*t;p.r=(p.r||0)+dt*9;
  if(p.k==='nade'){if(hit){const n=RH.nx*p.vx+RH.ny*p.vy+RH.nz*p.vz;p.vx=(p.vx-1.5*n*RH.nx)*.62;p.vy=(p.vy-1.45*n*RH.ny)*.62;p.vz=(p.vz-1.5*n*RH.nz)*.62;if(Math.abs(n)>1)sNoise(.04,'bandpass',2600,.2,0,5);}if(p.l<=0){projs.splice(i,1);explode(p.x,Math.max(.05,p.y),p.z,p.d);}}
  else{if(Math.random()<.6)parts.push({x:p.x,y:p.y,z:p.z,vx:0,vy:.2,vz:0,l:.5,m:.5,s:.08,g:.8,c:[.3,.3,.3],mode:2,a:.35,gr:0});if(hit||p.l<=0){projs.splice(i,1);explode(p.x,Math.max(p.y,.05),p.z,p.d);}}}}

/* ---------- player weapons ---------- */
function camBasis(){const sh=P.shake,yaw=P.yaw+P.recY+(Math.sin(time*71)+Math.sin(time*113))*sh*.012,pitch=clamp(P.pitch+P.recP+(Math.sin(time*83)+Math.cos(time*97))*sh*.012,-1.5,1.5),cp=Math.cos(pitch);
  return{yaw,pitch,fx:-Math.sin(yaw)*cp,fy:Math.sin(pitch),fz:-Math.cos(yaw)*cp,rx:Math.cos(yaw),rz:-Math.sin(yaw)};}
let muzzleW=[0,0,0];
function aimed(maxT=40){const b=camBasis(),ey=P.y+P.eye,w=rayWorld(P.x,ey,P.z,b.fx+1e-7,b.fy+1e-7,b.fz+1e-7,maxT)?RH.t:maxT;for(const e of enemies)if(!e.dead&&e.st!=='rise'&&hitEnemy(e,P.x,ey,P.z,b.fx,b.fy,b.fz,w))return e;return null;}
function fire(){const S=curW(),D=WP[S.id],b=camBasis(),DM=dmgOf(S);if(vsOn)heard(0,P.x,P.z);S.mag--;shots++;P.fireT=D.int/(P.perks.rapid?1.28:1);P.pump=D.int;P.trig=false;
  const ex=P.x,ey=P.y+P.eye,ez=P.z,ux=-b.rz*b.fy,uy=b.rz*b.fx-b.rx*b.fz,uz=b.rx*b.fy,mv=Math.hypot(P.vx,P.vz)/4.2,ads=P.adsA>.6;
  const spread=(ads?D.spA:D.sp)*(P.crouch?.75:1)+P.bloom*(ads?.35:1)+mv*(ads?.003:.010)+(P.ground?0:.03);
  let anyHit=false,anyKill=false,headK=false;const hitS=new Map();
  for(let i=0;i<D.pel;i++){const a=rnd(TAU),r=Math.sqrt(Math.random())*spread;let dx=b.fx+(b.rx*Math.cos(a)+ux*Math.sin(a))*r,dy=b.fy+uy*Math.sin(a)*r,dz=b.fz+(b.rz*Math.cos(a)+uz*Math.sin(a))*r;const l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;
    if(D.proj){projs.push({k:'gren',x:ex+b.fx*.4,y:ey-.1+b.fy*.4,z:ez+b.fz*.4,vx:dx*34+P.vx,vy:dy*34+1.5,vz:dz*34+P.vz,l:5,d:DM});continue;}
    let wt=120;const wh=rayWorld(ex,ey,ez,dx,dy,dz,120);if(wh)wt=RH.t;const wn=[RH.nx,RH.ny,RH.nz];
    const hitOne=(e,t,zn)=>{anyHit=true;const hx=ex+dx*t,hy=ey+dy*t,hz=ez+dz*t;gore(hx,hy,hz,D.pel>1?4:7,2.2,dx*.5,dz*.5);if(Math.random()<.5&&rayWorld(hx,hy,hz,dx,dy,dz,3.5))splat(hx+dx*RH.t,hy+dy*RH.t,hz+dz*RH.t,RH.nx,RH.ny,RH.nz);
      let m=DM*(zn===1?(S.id==='sr'?3:2.6):zn===3?.7:zn===4?.65:1);if(D.pel>1)m*=clamp(1-(t-7)/16,.2,1);const k=damageEnemy(e,m,zn,D.pel>1?(t<7?'sg':'gun'):'gun',dx,dz);const o=hitS.get(e)||{k:false,h:false};if(k){o.k=true;o.h=zn===1;anyKill=true;if(zn===1)headK=true;}hitS.set(e,o);};
    let end=wt;
    if(D.pierce||S.up){const L=[];for(const e of enemies)if(!e.dead&&hitEnemy(e,ex,ey,ez,dx,dy,dz,wt))L.push([e,HE.t,HE.zone]);L.sort((p,q)=>p[1]-q[1]);for(const q of L.slice(0,D.pierce?9:2))hitOne(...q);}
    else{let be=null,bt=wt,bz=0;for(const e of enemies){if(e.dead)continue;if(hitEnemy(e,ex,ey,ez,dx,dy,dz,bt)){be=e;bt=HE.t;bz=HE.zone;}}if(be){hitOne(be,bt,bz);end=bt;}}
    if(end===wt&&wh)impact(ex+dx*wt,ey+dy*wt,ez+dz*wt,wn[0],wn[1],wn[2],i===0);
    if(i<4)tracers.push({ax:muzzleW[0],ay:muzzleW[1],az:muzzleW[2],bx:ex+dx*end,by:ey+dy*end,bz:ez+dz*end,t:.05,m:.05,up:S.up});}
  for(const[e,o]of hitS){if(o.k){if(o.h)heads++;pts(o.h?100:60,o.h?'ヘッドショット':'');}else pts(10);}
  if(anyHit){hitsN++;hitMark(anyKill,headK);if(headK){sTone(1500,1100,.09,.18,'triangle');sTone(2400,2000,.14,.10,'sine',0,.03);}else if(anyKill)sTone(900,500,.12,.16,'triangle');else sTone(2100,1700,.03,.10,'square');}
  const k=(P.ads?.7:1)*(P.crouch?.8:1);P.pitch+=D.rec*.9*k;P.recP+=D.rec*1.5*k;P.recY+=rnd(-.8,.8)*D.rec*k;P.yaw+=rnd(-.4,.4)*D.rec*k;P.kick=Math.min(2.6,.8+D.rec*48);P.bloom=Math.min(.03,P.bloom+D.sp*.35);P.shake=Math.max(P.shake,D.rec*7);
  flashes.push({vm:true,t:.045,s:rnd(.15,.24)*(D.pel>1||D.pierce?1.6:1),r:rnd(TAU)});flashW=[ex+b.fx*.9+b.rx*.15,ey+b.fy*.9,ez+b.fz*.9+b.rz*.15,D.pel>1?5:3.2];
  for(let i=0;i<2;i++)parts.push({x:muzzleW[0],y:muzzleW[1],z:muzzleW[2],vx:b.fx*2+rnd(-.3,.3),vy:b.fy*2+rnd(.1,.5),vz:b.fz*2+rnd(-.3,.3),l:.5,m:.5,s:.05,g:1.6,c:[.25,.25,.26],mode:2,a:.16,gr:.3});
  if(!D.proj)shells.push({x:ex+b.fx*.35+b.rx*.2,y:ey-.12,z:ez+b.fz*.35+b.rz*.2,vx:b.rx*rnd(2,3.2)+b.fx*rnd(-.5,.5)+P.vx,vy:rnd(1.5,2.6),vz:b.rz*rnd(2,3.2)+b.fz*rnd(-.5,.5)+P.vz,l:1.6,r:rnd(TAU),rv:rnd(-20,20),b:D.pel>1});
  if(D.proj){sTone(220,70,.18,.6);sNoise(.15,'lowpass',900,.5);}else sShot(D.snd[0],0,0,D.snd[1]);if(S.up)sTone(1400,300,.12,.12,'sawtooth');
  if(S.id==='sg'){sClick(.3,1500,.25);sClick(.5,2100,.25);}if(S.id==='sr'){sClick(.4,2600,.22);sClick(.75,1900,.22);}}
const splat=(x,y,z,nx,ny,nz)=>{pools.push({x:x+nx*.012,y:y+ny*.012,z:z+nz*.012,nx,ny,nz,t:5,s:rnd(.25,.6),r:rnd(TAU)});if(pools.length>26)pools.shift();};
const adsOff=()=>{P.ads=false;$('bAds').classList.remove('on');};
function startReload(){const S=curW(),D=WP[S.id];if(P.reloadT>0||S.res<=0||S.mag>=magOf(S)||P.dead||P.swT>0)return;const r=D.rel*(P.perks.rel?.5:1);P.reloadT=P.reloadD=r;adsOff();sClick(r*.12,2400,.22);sClick(r*.18,1500,.18);sClick(r*.58,2800,.25);sClick(r*.65,1900,.2);sClick(r*.86,3400,.3);sClick(r*.9,2200,.22);}
function switchWeapon(){if(!P.slots[1]||P.dead||P.swT>0)return;P.cur^=1;P.swT=.4;P.reloadT=0;P.fireT=.1;adsOff();sClick(.05,1300,.2);sClick(.25,2200,.2);hudT=0;}
function giveWeapon(id){const h=P.slots.findIndex(s=>s&&s.id===id);if(h>=0){const s=P.slots[h];s.mag=magOf(s);s.res=resOf(s);P.cur=h;}else if(!P.slots[1]){P.slots[1]=mkGun(id);P.cur=1;}else P.slots[P.cur]=mkGun(id);P.swT=.45;P.reloadT=0;P.fireT=.1;adsOff();sClick(0,1500,.3);sClick(.15,2400,.3);hudT=0;}
function knife(){if(P.knT>0||P.dead)return;P.knT=.55;P.knHit=false;P.reloadT=0;adsOff();sNoise(.16,'bandpass',2400,.3,0,2);}
function knifeHit(){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let b=null,bd=2.3;for(const e of enemies){if(e.dead||e.st==='rise'||e.team===0)continue;const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*fx+dz*fz)/d>.62){bd=d;b=e;}}
  if(b){const dx=(b.x-P.x)/bd,dz=(b.z-P.z)/bd;gore(b.x-dx*.2,b.crawl?.5:1.3,b.z-dz*.2,14,2.4);sNoise(.12,'lowpass',700,.7);const k=damageEnemy(b,170,2,'knife',dx,dz);if(k){knifes++;pts(130,'ナイフ');}else{pts(10);b.x+=dx*.25;b.z+=dz*.25;}hitMark(k);P.shake=Math.max(P.shake,.25);}}
function nade(){if(P.nades<=0||P.nadeT>0||P.dead){if(P.nades<=0)showHint('グレネードがありません',1);return;}P.nades--;P.nadeT=.7;P.reloadT=0;adsOff();const b=camBasis();sClick(0,3600,.2);setTimeout(()=>{projs.push({k:'nade',x:P.x+b.fx*.5,y:P.y+P.eye-.1,z:P.z+b.fz*.5,vx:b.fx*13+P.vx*.6,vy:b.fy*13+3.2,vz:b.fz*13+P.vz*.6,l:1.7,d:420+round*45});},180);hudT=0;}
function slide(){if(P.slideT>0||!P.ground)return;P.slideT=.7;P.crouch=true;const l=Math.hypot(P.vx,P.vz)||1;P.slx=P.vx/l;P.slz=P.vz/l;sNoise(.5,'bandpass',700,.35,0,.8);}
function crouchKey(){if(Math.hypot(P.vx,P.vz)>5.2&&P.ground)slide();else P.crouch=!P.crouch;$('bCr').classList.toggle('on',P.crouch);}
function setAds(v){if(v&&(P.reloadT>0||P.swT>0||P.knT>0))return;P.ads=v;$('bAds').classList.toggle('on',v);if(v&&isTouch){const b=near(.26);if(b)P.snap={e:b,t:.16};}}
function near(ang){let b=null,bs=ang;for(const e of enemies){if(e.dead||e.st==='rise'||e.team===0||!e.hs.length)continue;const a=aimAt(e);if(a.d>28)continue;const s=Math.hypot(a.y,a.p);if(s<bs&&!rayWorld(P.x,P.y+P.eye,P.z,a.dx+1e-7,a.dy+1e-7,a.dz+1e-7,a.d-.4)){bs=s;b=e;}}return b;}
function aimAt(e){const h=e.hs,o=e.noHead?0:5,x=h[o]-P.x,y=(h[o+1]||1.3)+.06-P.y-P.eye,z=h[o+2]-P.z,d=Math.hypot(x,y,z)||1;let dy=Math.atan2(-x,-z)-P.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;return{y:dy,p:Math.asin(clamp(y/d,-1,1))-P.pitch,d,dx:x/d,dy:y/d,dz:z/d};}

/* ---------- pick-ups & interactions ---------- */
const PUN={max:['弾薬フル補充','MAX AMMO'],ik:['一撃必殺','30秒間'],dp:['ポイント2倍','30秒間'],nuke:['全滅','+400'],carp:['窓を全修復','+200']};
function updatePickups(dt){for(let i=pickups.length-1;i>=0;i--){const p=pickups[i];p.t+=dt;if(p.t>26){pickups.splice(i,1);continue;}if(Math.hypot(p.x-P.x,p.z-P.z)>1.25)continue;pickups.splice(i,1);showMsg(...PUN[p.k]);[523,659,784,1047].forEach((f,k)=>sTone(f,f,.25,.2,'triangle',0,k*.08));hudT=0;
    if(p.k==='max')for(const s of P.slots){if(s){s.mag=magOf(s);s.res=resOf(s);P.nades=4;}}else if(p.k==='ik')PU.ik=30;else if(p.k==='dp')PU.dp=30;else if(p.k==='carp'){for(const w of wins)w.boards=6;pts(200);}
    else{flashW=[P.x,3,P.z,20];sNoise(1.5,'lowpass',200,.9);for(const e of enemies)if(!e.dead&&!e.brute){e.hp=0;killZ(e,'quiet');if(Math.random()<.5)e.noHead=true;}pts(400);}}
  PU.ik=Math.max(0,PU.ik-dt);PU.dp=Math.max(0,PU.dp-dt);}
function interactions(){const L=[];
  if(vsOn){for(const w of WALLS){if(P.slots.some(q=>q&&q.id===w.id&&q.res>=resOf(q)))continue;L.push({x:w.x,z:w.z,r:1.9,t:WP[w.id].jp+'を取る',c:0,f:()=>giveWeapon(w.id)});}return L;}
  for(const d of doors)if(!d.open)L.push({x:d.x,z:d.z,r:2.1,t:'扉を開ける',c:d.cost,f:()=>{if(!pay(d.cost))return;d.open=true;cols.splice(cols.indexOf(d.c),1);buildNav();flow(P.x,P.z);sNoise(.7,'bandpass',500,.7,0,1.2);sNoise(.4,'lowpass',180,.8);}});
  for(const w of WALLS){const s=P.slots.find(q=>q&&q.id===w.id),c=s?(s.up?2500:Math.round(w.cost/2)):w.cost;if(s&&s.res>=resOf(s)&&s.mag>=magOf(s))continue;L.push({x:w.x,z:w.z,r:1.9,t:(s?'弾薬を補充：':'')+WP[w.id].jp,c,f:()=>{if(pay(c))giveWeapon(w.id);}});}
  for(const k in PERKS){const p=PERKS[k];if(P.perks[k])continue;L.push({x:p.x+p.nx*.4,z:p.z+p.nz*.4,r:1.7,t:power||k==='rev'?p.n+'（'+p.d+'）':'電源が必要です',c:power||k==='rev'?p.cost:0,f:()=>{if(!power&&k!=='rev'){sNo();return;}if(pay(p.cost)){P.perks[k]=1;if(k==='tough')P.hp=200;showMsg(p.n,p.d);}}});}
  if(!power)L.push({x:POWER.x,z:POWER.z,r:1.9,t:'電源を入れる',c:0,f:()=>{power=true;sNoise(.5,'bandpass',300,.9);sTone(50,120,1.6,.4,'sawtooth');sClick(0,900,.6);showMsg('電源復旧','マシンと武器強化が使えます');P.shake=.4;}});
  {const s=curW();if(!s.up)L.push({x:UPG.x,z:UPG.z+.5,r:2,t:power?'武器を強化：'+WP[s.id].jp:'電源が必要です',c:power?UPG.cost:0,f:()=>{if(!power){sNo();return;}if(pay(UPG.cost)){s.up=1;s.mag=magOf(s);s.res=resOf(s);P.swT=.45;showMsg(WP[s.id].jp+' 改','威力2.4倍・装弾数1.5倍');sTone(200,1200,.8,.3,'sawtooth');}}});}
  if(MBOX.st===0)L.push({x:MBOX.x,z:MBOX.z+.4,r:1.9,t:'ランダム武器ボックス',c:MBOX.cost,f:()=>{if(pay(MBOX.cost)){MBOX.st=1;MBOX.t=0;let c=BOXW.filter(i=>!P.slots.some(s=>s&&s.id===i));MBOX.id=c[Math.random()*c.length|0];[392,494,587,784,587,494,392,494,587,784].forEach((f,i)=>sTone(f,f,.3,.13,'triangle',0,i*.3));}}});
  else if(MBOX.st===2)L.push({x:MBOX.x,z:MBOX.z+.4,r:1.9,t:'受け取る：'+WP[MBOX.id].jp,c:0,f:()=>{giveWeapon(MBOX.id);MBOX.st=0;}});
  for(const w of wins)if(w.boards<6)L.push({x:w.x-w.nx*.5,z:w.z-w.nz*.5,r:1.6,t:'窓を修復（長押し）',c:0,hold:w});
  return L;}
function updateUse(dt){MBOX.t+=dt;if(MBOX.st===1&&MBOX.t>3.1){MBOX.st=2;MBOX.t=0;}else if(MBOX.st===2&&MBOX.t>10)MBOX.st=0;
  let b=null,bs=9;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);for(const a of interactions()){const dx=a.x-P.x,dz=a.z-P.z,d=Math.hypot(dx,dz);if(d>a.r)continue;const f=(dx*fx+dz*fz)/(d||1);if(f<.25&&d>.7)continue;const s=d-f;if(s<bs){bs=s;b=a;}}
  IAcur=b;if(b&&b.hold){if(inp.use){holdT+=dt;if(holdT>.55){holdT=0;const w=b.hold;if(!enemies.some(e=>!e.dead&&e.w===w&&e.st==='vault')){w.boards++;w.shake=.2;sNoise(.06,'bandpass',1400,.6,0,1.5);sNoise(.1,'lowpass',300,.6);if(repairs<8){repairs++;pts(10);}}}}else holdT=.3;}
  else if(b&&inp.pick)b.f();inp.pick=false;
  const pk=$('pick');if(b){const h=(isTouch?'':'[F] ')+b.t+(b.c?`<b>${b.c}</b>`:'');if(pk._h!==h)pk.innerHTML=pk._h=h;pk.style.opacity=1;pk.classList.toggle('no',b.c>P.pts);}else pk.style.opacity=0;$('bPick').style.display=b&&isTouch?'flex':'none';}

function updatePlayer(dt){
  P.shake=Math.max(0,P.shake-dt*2);P.tilt=lerp(P.tilt,0,Math.min(1,dt*4));P.land=lerp(P.land,0,Math.min(1,dt*9));P.inv=Math.max(0,P.inv-dt);
  if(P.dead){P.eye=lerp(P.eye,.3,Math.min(1,dt*3));P.pitch=lerp(P.pitch,.35,dt*1.5);P.tilt=lerp(P.tilt,.7,Math.min(1,dt*6));return;}
  const S=curW(),D=WP[S.id];
  let mx=inp.mx,my=inp.my;if(!isTouch||(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD)){mx=(keys.KeyD?1:0)-(keys.KeyA?1:0);my=(keys.KeyW?1:0)-(keys.KeyS?1:0);}
  const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml;}
  if(isTouch){const t=autoFire&&!D.proj?aimed(D.pel>1?9:32):null;inp.auto=!!t;
    if(P.snap){const e=P.snap.e;P.snap.t-=dt;if(e.dead||P.snap.t<=0)P.snap=null;else{const a=aimAt(e),k=Math.min(1,dt*18);P.yaw+=a.y*k;P.pitch+=a.p*k;}}
    else if(P.ads||inp.fire||inp.auto){const e=near(P.ads?.07:.045);if(e){const a=aimAt(e),k=Math.min(1,dt*(P.ads?3.2:1.8));P.yaw+=a.y*k;P.pitch+=a.p*k*.6;}}}
  const firing=inp.fire||inp.auto;
  const sprint=(keys.ShiftLeft||keys.ShiftRight||inp.joyMag>.93)&&my>.6&&!firing&&!P.ads&&!P.crouch&&P.ground&&P.knT<=0;if(sprint&&P.reloadT>0&&P.reloadT<P.reloadD*.9){}
  const heavy=S.id==='lmg'||S.id==='sr'||S.id==='gl'?.92:1,spd=(sprint?6.9:P.crouch?2.2:P.ads?2.9:4.5)*heavy;
  const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rxx=Math.cos(P.yaw),rzz=-Math.sin(P.yaw);
  if(P.slideT>0){P.slideT-=dt;const v=3.5+6*Math.max(0,P.slideT/.7);P.vx=P.slx*v;P.vz=P.slz*v;if(P.slideT<=0&&!keys.KeyC){P.crouch=false;$('bCr').classList.remove('on');}}
  else{const wx=(fx*my+rxx*mx)*spd,wz=(fz*my+rzz*mx)*spd,acc=Math.min(1,dt*(P.ground?12:2.4));P.vx+=(wx-P.vx)*acc;P.vz+=(wz-P.vz)*acc;}
  const h=P.crouch?1.2:1.78;P.x+=P.vx*dt;P.z+=P.vz*dt;resolveXZ(P,.34,P.y+.45,P.y+h);for(const c of pcols){const cx=clamp(P.x,c[0],c[1]),cz=clamp(P.z,c[4],c[5]),dx=P.x-cx,dz=P.z-cz,d=Math.hypot(dx,dz);if(d<.34&&d>1e-6){P.x=cx+dx/d*.34;P.z=cz+dz/d*.34;}}
  if((inp.jump||keys.Space)&&P.ground){P.vy=5.9;P.ground=false;P.slideT=0;if(P.crouch){P.crouch=false;$('bCr').classList.remove('on');}}inp.jump=false;
  P.vy-=18*dt;const feet=P.y;P.y+=P.vy*dt;const fl=Math.min(floorAt(P.x,P.z,.24,Math.max(feet,P.y)),2.6);
  if(P.y+h>MAP.h&&P.vy>0&&inRoof(P.x,P.z)){P.vy=0;P.y=Math.min(P.y,MAP.h-h);}
  if(P.y<=fl){if(P.vy<-4){sStep(1.2);P.land=Math.min(.09,-P.vy*.011);}P.y=fl;P.vy=0;P.ground=true;}else P.ground=P.y-fl<.04&&P.vy<=0;
  P.eye=lerp(P.eye,P.slideT>0?.8:P.crouch?1.0:bodyCam?1.50:1.65,Math.min(1,dt*11));
  const sp=Math.hypot(P.vx,P.vz);
  if(P.ground&&sp>.5&&P.slideT<=0){P.bob+=sp*dt*1.75;P.stepD+=sp*dt;if(P.stepD>(sprint?2.2:1.7)){P.stepD=0;sStep(sprint?.8:P.crouch?.2:.5);}}
  P.bobAmt=lerp(P.bobAmt,P.ground&&P.slideT<=0?clamp(sp/4.2,0,1.5):0,Math.min(1,dt*8));
  P.adsA=lerp(P.adsA,P.ads&&P.reloadT<=0&&P.swT<=0?1:0,Math.min(1,dt*17));P.sprintA=lerp(P.sprintA,sprint&&P.reloadT<=0?1:0,Math.min(1,dt*10));
  P.fireT-=dt;P.pump=Math.max(0,P.pump-dt);P.swT=Math.max(0,P.swT-dt);P.kick=Math.max(0,P.kick-dt*11);P.bloom=Math.max(0,P.bloom-dt*.045);P.nadeT=Math.max(0,P.nadeT-dt);
  P.recP=lerp(P.recP,0,Math.min(1,dt*8));P.recY=lerp(P.recY,0,Math.min(1,dt*8));P.swx=lerp(P.swx,0,Math.min(1,dt*9));P.swy=lerp(P.swy,0,Math.min(1,dt*9));
  if(P.knT>0){P.knT-=dt;if(!P.knHit&&P.knT<.40){P.knHit=true;knifeHit();}}
  if(!firing)P.trig=true;
  if(P.reloadT>0){P.reloadT-=dt;if(firing&&S.mag>0&&P.trig&&S.id==='sg')P.reloadT=0;if(P.reloadT<=0&&P.reloadT>-1&&!(firing&&S.id==='sg'&&S.mag>0&&P.reloadT===0)){const n=Math.min(magOf(S)-S.mag,S.res);S.mag+=n;S.res-=n;hudT=0;}}
  else if(firing&&P.fireT<=0&&P.sprintA<.5&&P.swT<=0&&P.knT<=0&&P.nadeT<=.2){if(S.mag>0)fire();else if(S.res>0)startReload();else{const o=P.slots[P.cur^1];if(o&&(o.mag>0||o.res>0))switchWeapon();else if(P.trig){P.trig=false;sClick(0,2600,.2);showHint('弾切れ — ナイフか、壁の武器で補充',1.6);}}}
  if(S.mag===0&&S.res>0&&P.reloadT<=0&&P.swT<=0&&P.fireT<-.15)startReload();
  if(time-P.lastHurt>(vsOn?6:3.6)&&P.hp<maxHp())P.hp=Math.min(maxHp(),P.hp+(vsOn?22:55)*dt);
  if(P.hp<maxHp()*.45&&(P.hb=(P.hb||0)-dt)<0){P.hb=.8;sTone(58,42,.12,.55);sTone(52,38,.12,.4,'sine',0,.17);}
  flowT-=dt;if(flowT<=0){flowT=.22;flow(P.x,P.z);}
  updatePickups(dt);updateUse(dt);}
const DFin=(x,z)=>x>-47.5&&x<47.5&&!(x<-27.5&&z>-3.5)&&z>-23.5&&z<20.5&&!(Math.abs(x)<9.5&&Math.abs(z)<8.5);

/* ---------- rounds ---------- */
function updateRounds(dt){let alive=0;for(const e of enemies)if(!e.dead)alive++;
  if(breakT>0){breakT-=dt;if(breakT<=0){round++;toSpawn=roundN(round);drops=0;repairs=0;spawnT=1.2;brutes=round%5===0?Math.min(3,round/5):0;if(round>1)P.nades=Math.min(4,P.nades+2);showRound(round);sRound();}}
  else if(toSpawn<=0&&brutes<=0&&alive===0){breakT=6;showMsg('ラウンド '+round+' クリア','次に備えろ');[392,523,659].forEach((f,k)=>sTone(f,f,.7,.16,'triangle',0,k*.18));}
  else if((spawnT-=dt)<=0&&alive<MAXZ()){spawnT=Math.max(.35,2.1*Math.pow(.92,round));if(brutes>0&&(toSpawn<roundN(round)*.6)){if(spawnEnemy(true)){brutes--;showMsg('大型個体が接近','頭を狙え');voice(60,36,2.2,.8,0,1.6);}}else if(toSpawn>0&&spawnEnemy(false))toSpawn--;}
  enemies=enemies.filter(e=>!(e.dead&&e.deadT>11));}
let brutes=0,msgTO=0,hintTO=0;
function showMsg(a,b){const m=$('msg');m.innerHTML=a+(b?`<small>${b}</small>`:'');m.style.opacity=1;clearTimeout(msgTO);msgTO=setTimeout(()=>m.style.opacity=0,2400);}
function showHint(t,d=1.5){const h=$('hint');h.textContent=t;h.style.opacity=1;clearTimeout(hintTO);hintTO=setTimeout(()=>h.style.opacity=0,d*1000);}
function showRound(n){const r=$('bigR');r.textContent=n;r.classList.remove('go');void r.offsetWidth;r.classList.add('go');hudT=0;}
function popPts(v,lab){const d=document.createElement('div');d.className=v<0?'neg':'';d.textContent=(v>0?'+':'')+v+(lab?'  '+lab:'');const b=$('pops');b.prepend(d);while(b.children.length>5)b.lastChild.remove();setTimeout(()=>d.remove(),1100);hudT=0;}
function hitMark(kill,head){const h=$('hit');h.className=kill?(head?'kill head':'kill'):'';h.style.transition='none';h.style.opacity=1;h.style.transform=`scale(${kill?1.5:1.15})`;requestAnimationFrame(()=>{h.style.transition='opacity .32s,transform .14s';h.style.opacity=0;h.style.transform='scale(1)';});}
