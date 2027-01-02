// WebGL2 setup, shaders, meshes, textures
const $=id=>document.getElementById(id);
const cv=$('c');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){$('how').innerHTML='このブラウザは WebGL2 に対応していないため、ゲームを起動できません。';$('go').disabled=true;throw new Error('no webgl2');}
/* ---------- utils ---------- */
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const TAU=Math.PI*2;
function seeded(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const mat={
  id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++){const b0=b[c*4],b1=b[c*4+1],b2=b[c*4+2],b3=b[c*4+3];for(let r=0;r<4;r++)o[c*4+r]=a[r]*b0+a[4+r]*b1+a[8+r]*b2+a[12+r]*b3;}return o;},
  T(x,y,z){const m=mat.id();m[12]=x;m[13]=y;m[14]=z;return m;},
  S(x,y,z){const m=mat.id();m[0]=x;m[5]=y;m[10]=z;return m;},
  RX(a){const c=Math.cos(a),s=Math.sin(a),m=mat.id();m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m;},
  RY(a){const c=Math.cos(a),s=Math.sin(a),m=mat.id();m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m;},
  RZ(a){const c=Math.cos(a),s=Math.sin(a),m=mat.id();m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m;},
  persp(fovy,asp,n,f){const t=1/Math.tan(fovy/2),m=new Float32Array(16);m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m;},
  ortho(l,r,b,t,n,f){const m=mat.id();m[0]=2/(r-l);m[5]=2/(t-b);m[10]=-2/(f-n);m[12]=-(r+l)/(r-l);m[13]=-(t+b)/(t-b);m[14]=-(f+n)/(f-n);return m;},
  lookAt(e,c,u){let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2];let l=Math.hypot(zx,zy,zz);zx/=l;zy/=l;zz/=l;
    let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=Math.hypot(xx,xy,xz);xx/=l;xy/=l;xz/=l;
    const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
    return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1]);},
  inv(m){const o=new Float32Array(16),a00=m[0],a01=m[1],a02=m[2],a03=m[3],a10=m[4],a11=m[5],a12=m[6],a13=m[7],a20=m[8],a21=m[9],a22=m[10],a23=m[11],a30=m[12],a31=m[13],a32=m[14],a33=m[15];
    const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;
    let d=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;d=1/d;
    o[0]=(a11*b11-a12*b10+a13*b09)*d;o[1]=(a02*b10-a01*b11-a03*b09)*d;o[2]=(a31*b05-a32*b04+a33*b03)*d;o[3]=(a22*b04-a21*b05-a23*b03)*d;
    o[4]=(a12*b08-a10*b11-a13*b07)*d;o[5]=(a00*b11-a02*b08+a03*b07)*d;o[6]=(a32*b02-a30*b05-a33*b01)*d;o[7]=(a20*b05-a22*b02+a23*b01)*d;
    o[8]=(a10*b10-a11*b08+a13*b06)*d;o[9]=(a01*b08-a00*b10-a03*b06)*d;o[10]=(a30*b04-a31*b02+a33*b00)*d;o[11]=(a21*b02-a20*b04-a23*b00)*d;
    o[12]=(a11*b07-a10*b09-a12*b06)*d;o[13]=(a00*b09-a01*b07+a02*b06)*d;o[14]=(a31*b01-a30*b03-a32*b00)*d;o[15]=(a20*b03-a21*b01+a22*b00)*d;return o;},
  pt(m,x,y,z){return[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];}
};
const tr=(m,x,y,z)=>mat.mul(m,mat.T(x,y,z)),rx=(m,a)=>mat.mul(m,mat.RX(a)),ry=(m,a)=>mat.mul(m,mat.RY(a)),rz=(m,a)=>mat.mul(m,mat.RZ(a)),sc=(m,x,y,z)=>mat.mul(m,mat.S(x,y,z));
/* ---------- shaders ---------- */
const NLIT=5;
const GL_COMMON=`
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
uniform float uEx;
vec3 tone(vec3 c){c*=1.28*uEx;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
`;
/* shared lighting: moon + shadow map, 8 room lights, flashlight, muzzle flash */
const GL_LIT=`
uniform sampler2DShadow uSh,uTSh;uniform mat4 uTVP;uniform vec3 uSun,uCam,uCamF;uniform vec4 uFlash,uTorch;uniform vec4 uL[${NLIT}],uLB[${NLIT}];uniform vec3 uLC[${NLIT}];uniform float uWpn,uBody,uGIk;uniform float uLD[${NLIT}];uniform highp sampler3D uG0,uG1;uniform vec4 uBnc,uIn[8],uHole,uFogO,uFogI;uniform vec3 uSunC,uAmbO,uAmbI;uniform float uGIall,uRoofH,uWB;
uniform float uNear;uniform vec3 uZen,uHor;
float nearSh(vec3 P,vec3 n){vec4 q=uTVP*vec4(P+n*.035,1.);vec3 s=q.xyz*.5+.5;float px=1.25/1024.,r=0.,b=.0004;
 float a=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))*6.283;vec2 e=vec2(cos(a),sin(a))*px,f=vec2(-e.y,e.x);
 r+=texture(uTSh,vec3(s.xy+e*.7,s.z-b));r+=texture(uTSh,vec3(s.xy-e*.7,s.z-b));r+=texture(uTSh,vec3(s.xy+f*1.5,s.z-b));r+=texture(uTSh,vec3(s.xy-f*1.5,s.z-b));return r*.25;}
/* what a surface mirrors: open sky outside, the room's own light inside */
vec3 envAt(vec3 P,vec3 r,float in_);
float shadowAt(vec4 L,vec3 P,vec3 n){if(uNear>.5){vec3 q=abs((uTVP*vec4(P,1.)).xyz);float m=max(q.x,q.y);if(m<.97&&q.z<1.)return nearSh(P,n);}
 vec3 sc=L.xyz/L.w*.5+.5;if(sc.x<0.||sc.x>1.||sc.y<0.||sc.y>1.||sc.z>1.)return 1.;float b=.0006,px=1./2048.;
 return (texture(uSh,vec3(sc.xy+px*vec2(-.9,-.35),sc.z-b))+texture(uSh,vec3(sc.xy+px*vec2(.9,.35),sc.z-b))+texture(uSh,vec3(sc.xy+px*vec2(-.35,.9),sc.z-b))+texture(uSh,vec3(sc.xy+px*vec2(.35,-.9),sc.z-b)))*.25;}
float torchSh(vec3 P,vec3 n){if(uNear>.5)return 1.;vec4 q=uTVP*vec4(P+n*.022,1.);vec3 s=q.xyz/q.w*.5+.5;if(q.w<.1||s.x<.01||s.x>.99||s.y<.01||s.y>.99||s.z>1.)return 1.;float b=.00022,px=1.15/1024.,r=0.;
 float a=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))*6.283;vec2 e=vec2(cos(a),sin(a))*px,f=vec2(-e.y,e.x);
 r+=texture(uTSh,vec3(s.xy+e,s.z-b));r+=texture(uTSh,vec3(s.xy-e,s.z-b));r+=texture(uTSh,vec3(s.xy+f*1.7,s.z-b));r+=texture(uTSh,vec3(s.xy-f*1.7,s.z-b));return r*.25;}
float inside(vec2 p){if(p.x>uHole.x&&p.x<uHole.y&&p.y>uHole.z&&p.y<uHole.w)return 0.;for(int i=0;i<8;i++)if(p.x>uIn[i].x&&p.x<uIn[i].y&&p.y>uIn[i].z&&p.y<uIn[i].w)return 1.;return 0.;}
vec3 giAt(vec3 P,vec3 n,float o){vec3 q=P+n*o;q=clamp((q-vec3(-48.,.3,-24.))/vec3(.5,.6,.5)+.5,vec3(.5),vec3(192.5,5.5,89.5))/vec3(193.,6.,90.);q=q.xzy;vec3 e=texture(uG0,q).rgb;e*=e*6.;vec3 d=texture(uG1,q).rgb*2.-1.;if(uRoofH>3.5&&uRoofH<90.)d*=1.-.85*smoothstep(3.35,3.7,P.y);return e*max(.0,(1.-length(d)*.62)+1.25*dot(n,d));}
vec3 envAt(vec3 P,vec3 r,float in_){vec3 a=giAt(P,r,.5)*uGIk*.8;if(in_>.5||uSunC.r<1.2)return a;float h=r.y;vec3 s=mix(uHor,uZen,pow(max(h,0.),.45));return mix(a,s,smoothstep(-.12,.08,h));}
vec3 lit(vec3 P,vec3 n,vec3 v,vec3 alb,float spec,float shin,vec4 L,float ao){
 float in_=inside(P.xz)*step(P.y,uRoofH+.1);float fr=pow(1.-max(dot(n,v),0.),5.);
 vec3 amb=mix(uAmbO*(.65+.35*n.y),uAmbI*(.8+.2*n.y),in_);
 vec3 c=alb*amb*ao;if(uGIall>.5||in_>.5||P.x<-27.&&P.y<6.2&&inside(P.xz)>.5)c+=alb*giAt(P,n,.28)*uGIk*ao;
 {vec3 d=uBnc.xyz-P;float d2=dot(d,d);c+=alb*uBnc.w*vec3(1.,.95,.86)*(.35+.65*max(dot(n,d*inversesqrt(d2+.01)),0.))/(1.+d2*.20)*ao;}            // flashlight thrown back by whatever it hits
 float ndl=max(dot(n,uSun),0.);
 if(ndl>0.){float sh=shadowAt(L,P,n);c+=(alb*ndl+spec*pow(max(dot(n,normalize(v+uSun)),0.),shin)*(shin+8.)*.02*(1.+6.*fr))*uSunC*sh;}
 for(int i=0;i<${NLIT};i++){vec3 d=uL[i].xyz-P;float d2=dot(d,d),r=uL[i].w;if(d2>r*r)continue;vec2 e=max(uLB[i].xz-P.xz,P.xz-uLB[i].yw);float m=1.-smoothstep(0.,1.8,max(e.x,e.y));
  float w=1.-d2/(r*r);float att=w*w*m/(.55+d2*.16);vec3 l=d*inversesqrt(d2);float nl=clamp(dot(n,l)*.9+.1,0.,1.);
  c+=uLC[i]*att*(alb*nl*ao*uLD[i]+spec*pow(max(dot(n,normalize(v+l)),0.),shin)*(shin+8.)*.03*(1.+5.*fr));}
 if(uWpn<.5){vec3 d=P-uCam;float dl=length(d);float cs=dot(d/dl,uCamF);float k=mix(smoothstep(.885,.975,cs)+.16*smoothstep(.60,.90,cs),.85*smoothstep(.90,.965,cs)+1.1*smoothstep(.972,.995,cs)+.10*smoothstep(.55,.92,cs),uBody)*uTorch.w/(1.+dl*dl*.011);if(k>.004)k*=mix(.10,1.,torchSh(P,n));
  float nv=max(dot(n,v),0.);c+=uTorch.rgb*k*(alb*(.25+.75*nv)*mix(ao,1.,.4)+spec*pow(nv,shin)*(shin+8.)*.010);}
 vec3 fl=uFlash.xyz-P;float fd=dot(fl,fl);c+=alb*vec3(1.,.70,.36)*uFlash.w*max(dot(n,normalize(fl)),.25)/(1.+fd*.22);
 return c;}
vec3 fogIt(vec3 c,vec3 P){float d=length(uCam-P);float in_=inside(P.xz)*step(P.y,uRoofH+.2);vec4 g=mix(uFogO,uFogI,in_);float f=1.-exp(-d*g.a);return mix(c,g.rgb,f);}
`;
const VS=`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aUV;layout(location=3) in vec4 aC;
uniform mat4 uVP,uM,uLVP;uniform vec4 uTint;uniform float uDyn,uTile,uKind;
out vec3 vW;out vec3 vN;out vec2 vUV;out vec4 vC;out vec4 vL;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=normalize(mat3(uM)*aN);vC=mix(aC,uTint,uDyn);vec2 uv=aUV;
 if(uDyn>.5&&uTile>0.){vec3 s=vec3(length(uM[0].xyz),length(uM[1].xyz),length(uM[2].xyz));
  if(uKind<.5){vec3 p=aP*s;vec3 an=abs(aN);uv=an.x>.5?p.zy:(an.y>.5?p.xz:p.xy);}
  else if(uKind<1.5)uv=aUV*vec2(s.x*1.05,s.y);else uv=aUV*vec2(s.x*3.1,s.y*1.6);
  uv*=uTile;}
 vUV=uv;vL=uLVP*vec4(w.xyz+vN*.05,1.);gl_Position=uVP*w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;
in vec3 vW;in vec3 vN;in vec2 vUV;in vec4 vC;in vec4 vL;out vec4 o;
uniform sampler2DArray uTex,uNrm,uHA,uHN;uniform float uMode,uA,uDyn;
const float SP[23]=float[23](.50,.04,.05,.10,.03,.02,.16,.02,.05,.02,.14,.10,.06,.16,.05,.02,.02,.06,.03,.0,.16,.015,.05);
const float SH[23]=float[23](46.,12.,18.,30.,12.,10.,30.,8.,14.,8.,40.,28.,30.,70.,16.,8.,8.,24.,10.,8.,60.,6.,16.);
${GL_COMMON}${GL_LIT}
void main(){
 if(uMode>2.5){o=vec4(vC.rgb*uA,.55);return;}
 if(uMode>.5){float r=length(vUV-.5)*2.;float a=smoothstep(1.,0.,r);a*=a;if(uMode<1.5)o=vec4(vC.rgb*a*uA,min(a*uA*.3,1.));else if(uMode<2.1)o=vec4(vC.rgb,a*uA);else{vec2 q=vUV*5.+uA*7.;float e=1.-r-ns(q)*.42-ns(q*2.7)*.22;if(e<.0)discard;vec3 nn=normalize(vN);vec3 v=normalize(uCam-vW);if(dot(nn,v)<0.)nn=-nn;nn=normalize(nn+.10*vec3(ns(q*3.)-.5,0.,ns(q*3.+5.)-.5));o=vec4(tone(fogIt(lit(vW,nn,v,vC.rgb,.22,90.,vL,1.),vW)),smoothstep(0.,.07,e)*.93);}return;}
 vec3 N=normalize(vN);int li=int(vC.a+.5);vec3 uvl=vec3(vUV,float(li));
 vec2 gx=dFdx(vUV),gy=dFdy(vUV);bool hi=li>=13&&li<=16||li==1||li==2||li==19||li==4||li==10||li==12||li==11||li>19;if(hi)uvl.z=li>19?float(li-10):li==11?6.:li==19?5.:li==1?4.:li==2||li==12?7.:li==4?8.:li==10?9.:float(li-13);
 float wb=0.;if(li==14&&uWB>.5)wb=smoothstep(.44,.56,ns(vec2(vW.x+vW.z,vW.x-vW.z)*.13+3.)*.75+ns(vec2(vW.x+vW.z,vW.y)*.9)*.25);
 vec3 t=hi?textureGrad(uHA,uvl,gx,gy).rgb:textureGrad(uTex,uvl,gx,gy).rgb;if(wb>.01)t=mix(t,textureGrad(uHA,vec3(vUV+vec2(.37,0.),6.),gx,gy).rgb,wb);
 if(li==19){vec3 c=t*vC.rgb;o=vec4(tone(fogIt(c*1.5,vW)),clamp(max(c.r,max(c.g,c.b))*.5,0.,1.));return;}
 vec3 nt=hi?textureGrad(uHN,uvl,gx,gy).xyz:textureGrad(uNrm,uvl,gx,gy).xyz;if(wb>.01)nt=mix(nt,textureGrad(uHN,vec3(vUV+vec2(.37,0.),6.),gx,gy).xyz,wb);
 vec3 dp1=dFdx(vW),dp2=dFdy(vW);vec2 d1=gx,d2=gy;
 vec3 dp2p=cross(dp2,N),dp1p=cross(N,dp1);vec3 T=dp2p*d1.x+dp1p*d2.x,B=dp2p*d1.y+dp1p*d2.y;
 float im=max(dot(T,T),dot(B,B));vec2 nxy=nt.xy*2.-1.;float gloss=nt.z;if(uWpn>.5){nxy*=.30;gloss=mix(.5,gloss,.35);}
 vec3 n=N;if(im>1e-16){float inv=inversesqrt(im);n=normalize(T*inv*nxy.x+B*inv*nxy.y+N*sqrt(max(1.-dot(nxy,nxy),.06)));}
 if(uDyn<.5){float fd=1.-smoothstep(2.5,9.,length(uCam-vW));if(fd>0.)t*=1.+(ns(vUV*190.)+ns(vUV*431.)-1.)*.22*fd;}        // fine grain close to the lens
 float macro=mix(.5,ns(vW.xz*.31+vW.y*.23)*.6+ns(vW.zx*.09+vW.y*.11+4.)*.4,1.-uDyn);
 vec3 alb=pow(vC.rgb,vec3(2.2))*t*(.62+.76*macro);
 float spec=SP[li]*(.2+gloss*1.5),shin=SH[li];float ao=1.;
 if(uDyn<.5){ao=mix(.5,1.,smoothstep(0.,.55,vW.y+abs(N.y)*2.));
  if(li==13||li==2){float wet=smoothstep(.56,.66,ns(vW.xz*.33)*.6+ns(vW.xz*.9+9.)*.4)*step(.9,N.y)*uWB;alb*=1.-.5*wet;n=normalize(mix(n,N,wet*.9));spec=mix(spec,.16,wet);shin=mix(shin,160.,wet);}}
 vec3 v=normalize(uCam-vW);
 vec3 c=lit(vW,n,v,alb,spec,shin,vL,ao);
 if(uWpn>.5){vec3 r=reflect(-v,n);float band=smoothstep(.15,.9,r.y)*.55+smoothstep(.06,.0,abs(r.y-.32))*.5+.10;float f=pow(1.-max(dot(n,v),0.),4.);
  float ll=0.;ll+=dot(giAt(uCam,vec3(0,1,0),0.),vec3(.33))*uGIk*1.5+uBnc.w*.30;
  c+=vec3(.75,.88,1.)*band*(spec*.55+.35*f*spec*4.)*(.10+.62*min(ll,1.2));c+=alb*(.05+.13*min(ll,1.))*(.7+.3*n.y);}
 else{float i_=inside(vW.xz)*step(vW.y,uRoofH+.1),nv=max(dot(n,v),0.),F=spec+(1.-spec)*pow(1.-nv,5.)*.75*gloss;c+=envAt(vW,reflect(-v,n),i_)*F*(li==20?1.1:.55)*gloss*ao;c=fogIt(c,vW);}
 float mx=max(c.r,max(c.g,c.b));
 o=vec4(tone(c),clamp((mx-1.)*.45,0.,1.));
}`;
/* skinned zombies, hands and guns: each has its own baked albedo, object-space normal and AO/roughness maps */
const VS_Z=`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in float aW;layout(location=3) in vec3 aN;layout(location=4) in vec2 aUV;layout(location=5) in vec2 aB;
uniform mat4 uVP,uLVP,uBn[18];out vec3 vW,vN,vX,vY,vZ;out vec2 vUV;out vec4 vL;
void main(){vec3 p=aP*(32767./16000.);mat4 m=uBn[int(aB.x+.5)]*aW+uBn[int(aB.y+.5)]*(1.-aW);vec4 w=m*vec4(p,1.);vW=w.xyz;vN=mat3(m)*aN;vX=m[0].xyz;vY=m[1].xyz;vZ=m[2].xyz;vUV=aUV;vL=uLVP*vec4(vW+normalize(vN+1e-5)*.05,1.);gl_Position=uVP*vec4(vW,1.);}`;
const VS_ZD=`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in float aW;layout(location=5) in vec2 aB;uniform mat4 uVP,uBn[18];
void main(){gl_Position=uVP*((uBn[int(aB.x+.5)]*aW+uBn[int(aB.y+.5)]*(1.-aW))*vec4(aP*(32767./16000.),1.));}`;
const FS_Z=`#version 300 es
precision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;precision highp int;
in vec3 vW,vN,vX,vY,vZ;in vec2 vUV;in vec4 vL;out vec4 o;
uniform sampler2DArray uZA,uZN,uZM;uniform float uLay,uGunK;uniform vec3 uCloth;uniform vec4 uGlow;uniform float uSold;
${GL_COMMON}${GL_LIT}
void main(){vec3 uv=vec3(vUV,uLay);vec3 t=texture(uZA,uv).rgb,nt=texture(uZN,uv).xyz*2.-1.,mt=texture(uZM,uv).rgb;
 vec3 n=normalize(vX*nt.x+vY*nt.y+vZ*nt.z);vec3 v=normalize(uCam-vW);if(uWpn<.5&&dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.02);
 float ao=mt.r,rg=clamp(mt.g,.06,1.);if(uGunK>.5&&mt.g<.13&&mt.b<.25)discard;      // sight glass
 vec3 c;
 if(uGunK>.5){float met=mt.b;t*=uCloth;vec3 alb=t*(1.-met*.82);float shin=2./(rg*rg*rg*rg+.004);vec3 f0=mix(vec3(.04),t*1.25+.05,met);float fr=pow(1.-max(dot(n,v),0.),5.);
  c=lit(vW,n,v,alb,dot(f0,vec3(.33))*(1.-rg*.5),min(shin,420.),vL,ao);
  float ll=.05;ll+=dot(giAt(uCam,vec3(0,1,0),0.),vec3(.33))*uGIk*1.5+uBnc.w*.30;ll=min(ll,1.1);
  vec3 r=reflect(-v,n);float bl=.06+rg*.55;float e=smoothstep(-.1-bl,.95,r.y)*.55+smoothstep(.10+bl*.6,.0,abs(r.y-.42))*(.95-rg*.7)+smoothstep(.09+bl*.5,.0,abs(r.x*.8+r.z*.6-.5))*step(-.1,r.y)*(.55-rg*.45);
  c+=(f0+(1.-f0)*fr*(1.-rg)*.8)*vec3(.82,.92,1.)*e*(.13+ll*.75)*ao;c+=alb*(.035+.16*ll)*(.6+.4*n.y)*ao;
  float mx=max(c.r,max(c.g,c.b));o=vec4(tone(c),clamp((mx-1.)*.45,0.,1.));return;}
 if(mt.b>.9&&rg<.10){vec3 e=t*(.25+.75*max(dot(n,v),0.));c=lit(vW,n,v,t*.7,.25,180.,vL,1.)+e*uGlow.rgb*uGlow.w;o=vec4(tone(fogIt(c,vW)),clamp(uGlow.w*.22,0.,1.));return;}
 if(uSold>.5){float l=dot(t,vec3(.33));t=mix(t,vec3(l),.12);t=mix(t,vec3(.085,.075,.060),.14);}
 if(rg>.62&&mt.b<.1&&uWpn<.5)t*=mix(vec3(1.),uCloth,.8);      // cloth tint
 float shin=2./(rg*rg*rg+.01),spec=mix(.30,.022,smoothstep(.12,.75,rg));
 c=lit(vW,n,v,t,spec,min(shin,220.),vL,ao);
 vec3 tl=normalize(uCam-vW);float w=max(0.,.45-abs(dot(n,tl)))*mt.b;c+=t*vec3(.9,.16,.08)*w*.10*ao;      // blood-red glow under thin skin
 float rim=pow(1.-max(dot(n,v),0.),3.);
 if(uWpn>.5){float ll=0.;ll+=dot(giAt(uCam,vec3(0,1,0),0.),vec3(.33))*uGIk*1.5+uBnc.w*.30;c+=t*(.06+.24*min(ll,1.))*(.6+.4*n.y)*ao;}
 else{c+=vec3(.05,.07,.10)*rim*ao*(.2+t);c=fogIt(c,vW);}
 float mx=max(c.r,max(c.g,c.b));o=vec4(tone(c),clamp((mx-1.)*.45,0.,1.));}`;
const VS_D=`#version 300 es
layout(location=0) in vec3 aP;uniform mat4 uLVP,uM;void main(){gl_Position=uLVP*uM*vec4(aP,1.);}`;
const FS_D=`#version 300 es
precision mediump float;void main(){}`;
const VS_SKY=`#version 300 es
uniform mat4 uIVP;out vec3 vR;
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;vec4 a=uIVP*vec4(p,-1.,1.);vec4 b=uIVP*vec4(p,1.,1.);vR=b.xyz/b.w-a.xyz/a.w;gl_Position=vec4(p,.9999,1.);}`;
const FS_SKY=`#version 300 es
precision highp float;in vec3 vR;out vec4 o;uniform vec3 uSun,uZen,uHor,uSunC;uniform float uT,uDay,uCloud;
${GL_COMMON}
vec3 skyBase(vec3 d,vec3 sun){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(h,.45));float s=max(dot(d,sun),0.);return c+uSunC*(pow(s,10.)*.11+pow(s,90.)*.20)*mix(1.,.45,uDay);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec3 d=normalize(vR);vec3 c=skyBase(d,uSun);float s=max(dot(d,uSun),0.);float cl=0.;
 if(d.y>0.){vec2 p=d.xz/(d.y+.1)*1.05+uT*.006;float f0=fbm(p);cl=smoothstep(.40,.78,f0)*smoothstep(0.,.18,d.y);
  vec3 cc=mix(mix(vec3(.020,.026,.036),vec3(.30,.36,.45),pow(s,7.)*.9+.03),uHor*1.15+uSunC*(.05+.10*pow(s,5.)),uDay);cl=mix(cl,.75+.25*cl,uCloud);
  c+=step(.9975,hs(floor(d.xz/(d.y+.3)*260.)))*.35*(1.-cl)*smoothstep(.1,.4,d.y)*(1.-uDay);c=mix(c,cc,cl*.92);}
 float disc=smoothstep(.99905,.99925,s);c+=mix(vec3(1.,.98,.9)*(1.1+.5*ns(d.xy*90.)),uSunC*3.,uDay)*disc*(1.-cl*.85)*(1.-uCloud);c+=mix(vec3(.5,.6,.75)*.6,uSunC*.5,uDay)*pow(s,500.)*(1.-uCloud);
 float mx=max(c.r,max(c.g,c.b));o=vec4(tone(c),clamp((mx-.8)*.5,0.,1.));}`;
const VS_FS=`#version 300 es
out vec2 vUV;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUV=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
/* screen-space ambient occlusion from the depth buffer (half resolution) */
const FS_AO=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform highp sampler2D uZ;uniform vec4 uPj;
float lz(vec2 u){float z=texture(uZ,u).r*2.-1.;return uPj.w/(z+uPj.z);}
vec3 vp(vec2 u){vec2 S=vec2(textureSize(uZ,0));u=(floor(u*S*.999999)+.5)/S;float z=lz(u);return vec3((u*2.-1.)*uPj.xy*z,-z);}
void main(){vec3 p=vp(vUV);if(-p.z>45.){o=vec4(1.);return;}vec2 e=2./vec2(textureSize(uZ,0));vec3 l=p-vp(vUV-vec2(e.x,0.)),r=vp(vUV+vec2(e.x,0.))-p,d_=p-vp(vUV-vec2(0.,e.y)),u_=vp(vUV+vec2(0.,e.y))-p;
 vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d_.z)<abs(u_.z)?d_:u_));     // true neighbours, so no stripes at any resolution
 
 ivec2 ip=ivec2(gl_FragCoord.xy)&3;float a=(float((ip.x*5+ip.y*11+ip.x*ip.y*6)&15)+.5)*.3927;float R=.75,s=0.;vec2 rs=R/(uPj.xy*-p.z)*.5;rs=min(rs,vec2(.16));
 for(int i=0;i<9;i++){float k=(float(i)+.5)/9.,t=a+float(i)*2.4;vec3 d=vp(vUV+vec2(cos(t),sin(t))*rs*k)-p;float l2=dot(d,d);s+=max(0.,dot(d,n)-.018*-p.z*.25)/(l2+.012)*smoothstep(R*R*2.2,0.,l2);}
 o=vec4(vec3(clamp(1.-s*.095,.34,1.)),1.);}`;
/* mirror image on smooth floors: follows the reflected ray through the depth buffer */
const FS_SSR=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform highp sampler2D uZ;uniform sampler2D uS;uniform vec4 uPj;uniform mat4 uCC;uniform vec2 uRf;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float lz(vec2 u){float z=texture(uZ,u).r*2.-1.;return uPj.w/(z+uPj.z);}
vec3 vp(vec2 u){float z=lz(u);return vec3((u*2.-1.)*uPj.xy*z,-z);}
void main(){o=vec4(0.);vec3 p=vp(vUV);if(-p.z>32.)return;vec3 w=(uCC*vec4(p,1.)).xyz;if(w.y>.05||w.y<-.05)return;
 vec3 up=vec3(uCC[0].y,uCC[1].y,uCC[2].y);vec3 vd=normalize(p);float nv=max(-dot(vd,up),0.);
 float k=uRf.x*(.22+.78*pow(1.-nv,3.));if(uRf.y>.5)k*=smoothstep(.50,.62,ns(w.xz*.42)*.7+ns(w.xz*1.3)*.3);else k*=.72+.5*ns(w.xz*1.7);if(k<.01)return;
 float j=hs(gl_FragCoord.xy);vec3 d=reflect(vd,up);float t=.10*(1.+j*.3),pt=0.;
 for(int i=0;i<24;i++){vec3 q=p+d*t;if(q.z>-.15)return;vec2 u=q.xy/-q.z/uPj.xy*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return;float df=-q.z-lz(u);
  if(df>0.){if(df<.22+(t-pt)*1.1){float a=pt,b=t;for(int e=0;e<4;e++){float m=(a+b)*.5;q=p+d*m;u=q.xy/-q.z/uPj.xy*.5+.5;if(-q.z-lz(u)>0.)b=m;else a=m;}
    vec2 g=smoothstep(vec2(0.),vec2(.08),u)*smoothstep(vec2(0.),vec2(.08),1.-u);k*=g.x*g.y*exp(-b*.06);o=vec4(texture(uS,u).rgb*k,k);return;}}
  pt=t;t=t*1.25+.03;}}`;
const FS_RC=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform sampler2D uS;uniform vec2 uPx;
void main(){vec4 s=vec4(0.);float w=0.;for(int y=-3;y<=3;y++)for(int x=-1;x<=1;x++){float k=1./(1.+float(x*x+y*y)*.18);s+=texture(uS,vUV+vec2(float(x)*1.1,float(y)*1.5)*uPx)*k;w+=k;}o=s/w;}`;
const FS_AOB=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform sampler2D uS;uniform vec2 uPx;
void main(){float s=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++)s+=texture(uS,vUV+(vec2(x,y)-.5)*uPx).r;o=vec4(vec3(s/16.),1.);}`;
const FS_BR=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform sampler2D uS;uniform vec2 uPx;
void main(){vec4 a=texture(uS,vUV+uPx*vec2(-1,-1)),b=texture(uS,vUV+uPx*vec2(1,-1)),c=texture(uS,vUV+uPx*vec2(-1,1)),d=texture(uS,vUV+uPx*vec2(1,1));o=vec4((a.rgb*a.a+b.rgb*b.a+c.rgb*c.a+d.rgb*d.a)*.25,1.);}`;
const FS_BL=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform sampler2D uS;uniform vec2 uD;
void main(){vec3 c=texture(uS,vUV).rgb*.227;c+=(texture(uS,vUV+uD*1.385).rgb+texture(uS,vUV-uD*1.385).rgb)*.316;c+=(texture(uS,vUV+uD*3.23).rgb+texture(uS,vUV-uD*3.23).rgb)*.0703;o=vec4(c,1.);}`;
const FS_FIN=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform sampler2D uS,uB;uniform vec2 uPx,uMB;uniform vec4 uFish;uniform sampler2D uX;uniform float uT,uHurt,uBody;
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){const vec3 L=vec3(.299,.587,.114);vec2 q=vUV-.5;float rr=dot(q,q);vec2 qa=q*2.*vec2(uFish.z,1.);float rn=dot(qa,qa)/(1.+uFish.z*uFish.z);vec2 U=.5+q*(1.+uFish.x*rn)/uFish.y;
 vec3 nw=texture(uS,U+uPx*vec2(-1,-1)).rgb,ne=texture(uS,U+uPx*vec2(1,-1)).rgb,sw=texture(uS,U+uPx*vec2(-1,1)).rgb,se=texture(uS,U+uPx*vec2(1,1)).rgb,m=texture(uS,U).rgb;
 float lnw=dot(nw,L),lne=dot(ne,L),lsw=dot(sw,L),lse=dot(se,L),lm=dot(m,L);
 float lmin=min(lm,min(min(lnw,lne),min(lsw,lse))),lmax=max(lm,max(max(lnw,lne),max(lsw,lse)));
 vec2 dir=vec2(-((lnw+lne)-(lsw+lse)),((lnw+lsw)-(lne+lse)));
 float red=max((lnw+lne+lsw+lse)*.03125,.0078125);float rcp=1./(min(abs(dir.x),abs(dir.y))+red);
 dir=clamp(dir*rcp,-8.,8.)*uPx;
 vec3 A=.5*(texture(uS,U+dir*(1./3.-.5)).rgb+texture(uS,U+dir*(2./3.-.5)).rgb);
 vec3 Bc=A*.5+.25*(texture(uS,U-dir*.5).rgb+texture(uS,U+dir*.5).rgb);float lb=dot(Bc,L);
 vec3 c=(lb<lmin||lb>lmax)?A:Bc;c+=(m-(nw+ne+sw+se)*.25)*.22;
 if(uBody>.5){
  // shutter smear along the camera's own rotation
  float ml=length(uMB);if(ml>.0012){vec3 a=c;float w=1.;for(int i=1;i<6;i++){float t=(float(i)-3.)/3.+(hs(vUV*371.+uT)-.5)*.3;a+=texture(uS,U+uMB*t).rgb;w+=1.;}c=mix(c,a/w,smoothstep(.0012,.006,ml));}
  // cheap-lens colour fringing, strongest at the edge
  vec2 ca=q*(.0010+.011*rn);c.r=mix(c.r,texture(uS,U+ca).r,.8);c.b=mix(c.b,texture(uS,U-ca).b,.8);
  c+=(m-(nw+ne+sw+se)*.25)*.26;                                                   // in-camera sharpening
  float ex=clamp(texture(uX,vec2(.5)).r*4.,.25,4.);vec3 bl=texture(uB,U).rgb;
  c=c*ex+bl*.95*max(ex,.7);float l=dot(c,L);
  c=mix(vec3(l),c,mix(.80,.25,uHurt));c=mix(c,c*c*(3.-2.*min(c,vec3(1.))),.45);c=mix(c,1.-exp(-c*1.6),.5);c=mix(c,vec3(1.,.99,.95),smoothstep(.74,1.12,l)*.85);                  // highlights clip to white
  c=max(c-.006,0.)*1.01;c*=mix(vec3(.93,1.01,1.05),vec3(1.03,1.,.95),smoothstep(.2,.8,l));
  // sensor noise: coarse and coloured in the dark, plus faint compression blocks
  vec2 px=floor(vUV/uPx/1.6);float t=floor(uT*24.);vec3 n=vec3(hs(px+t*1.7),hs(px+t*2.3+9.),hs(px+t*3.1+21.))-.5;float g=dot(n,vec3(.333)),dk=1.-smoothstep(.0,.55,l);
  c+=mix(vec3(g),n,.55)*(.035+.105*dk)*clamp(ex,.8,2.2);c+=(hs(floor(vUV/uPx/8.)+floor(uT*8.))-.5)*.016*dk;
  c*=1.-.36*pow(rn,1.3);c*=1.-smoothstep(.86,1.0,rn);c=mix(c,c*vec3(1.,.5,.45),uHurt*.5);o=vec4(c,1.);return;}
 vec2 ca=q*rr*.012;c.r=mix(c.r,texture(uS,U+ca).r,.7);c.b=mix(c.b,texture(uS,U-ca).b,.7);
 c+=texture(uB,U).rgb*.95;
 float l=dot(c,L);c=mix(vec3(l),c,mix(.90,.25,uHurt));
 c=mix(c,c*c*(3.-2.*c),.38);
 c=mix(c*vec3(.90,1.02,1.07)+vec3(.0,.004,.008),c*vec3(1.07,1.0,.88),smoothstep(.12,.72,l));
 c*=1.-.62*pow(rr*2.,1.25);c=mix(c,c*vec3(1.,.55,.5),uHurt*.6);
 c+=(hs(vUV*vec2(913.,517.)+fract(uT)*7.)-.5)*.034*(1.-l*.6);
 o=vec4(c,1.);}`;
/* one-pixel exposure meter: follows the picture's brightness with a short delay, like a real camera */
const FS_EXP=`#version 300 es
precision highp float;out vec4 o;uniform sampler2D uS;uniform float uTg;
void main(){float s=0.,w=0.;for(int y=0;y<7;y++)for(int x=0;x<9;x++){vec2 u=vec2((float(x)+.5)/9.,(float(y)+.5)/7.);vec2 d=u-.5;float k=1.-dot(d,d)*1.2;s+=dot(texture(uS,u).rgb,vec3(.299,.587,.114))*k;w+=k;}float a=s/w;o=vec4(vec3(clamp(uTg/(a+.085),.20,2.6)*.25),.07);}`;
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh);}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}return{p,u};}
const PM=prog(VS,FS),PZ=prog(VS_Z,FS_Z),PZD=prog(VS_ZD,FS_D),PD=prog(VS_D,FS_D),PS=prog(VS_SKY,FS_SKY),PAO=prog(VS_FS,FS_AO),PAB=prog(VS_FS,FS_AOB),PSR=prog(VS_FS,FS_SSR),PRC=prog(VS_FS,FS_RC),PBR=prog(VS_FS,FS_BR),PBL=prog(VS_FS,FS_BL),PEX=prog(VS_FS,FS_EXP),PFIN=prog(VS_FS,FS_FIN);

/* ---------- meshes ---------- */
function mkBox(){const P=[],N=[],U=[],I=[];const F=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]];
  F.forEach(([n,u,v],f)=>{[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],k)=>{P.push((n[0]+u[0]*a+v[0]*b)/2,(n[1]+u[1]*a+v[1]*b)/2,(n[2]+u[2]*a+v[2]*b)/2);N.push(...n);U.push(k==1||k==2?1:0,k>=2?1:0);});I.push(f*4,f*4+1,f*4+2,f*4,f*4+2,f*4+3);});
  return{P,N,U,I,F};}
function mkCyl(n){const P=[],N=[],U=[],I=[];for(let i=0;i<=n;i++){const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a);P.push(c/2,-.5,s/2,c/2,.5,s/2);N.push(c,0,s,c,0,s);U.push(i/n*3,0,i/n*3,1);}
  for(let i=0;i<n;i++){const b=i*2;I.push(b,b+1,b+2,b+1,b+3,b+2);}
  for(const y of[.5,-.5]){const c0=P.length/3;P.push(0,y,0);N.push(0,y*2,0);U.push(.5,.5);for(let i=0;i<=n;i++){const a=i/n*TAU;P.push(Math.cos(a)/2,y,Math.sin(a)/2);N.push(0,y*2,0);U.push(.5+Math.cos(a)/2,.5+Math.sin(a)/2);}
    for(let i=0;i<n;i++){if(y>0)I.push(c0,c0+2+i,c0+1+i);else I.push(c0,c0+1+i,c0+2+i);}}
  return{P,N,U,I};}
function mkSph(nu,nv){const P=[],N=[],U=[],I=[];for(let j=0;j<=nv;j++){const ph=-Math.PI/2+j/nv*Math.PI;for(let i=0;i<=nu;i++){const a=i/nu*TAU,x=Math.cos(a)*Math.cos(ph),y=Math.sin(ph),z=Math.sin(a)*Math.cos(ph);P.push(x/2,y/2,z/2);N.push(x,y,z);U.push(i/nu,j/nv);}}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const b=j*(nu+1)+i,t=b+nu+1;I.push(b,t,b+1,t,t+1,b+1);}return{P,N,U,I};}
function upload(m){const n=m.P.length/3,d=new Float32Array(n*8);for(let i=0;i<n;i++){d.set([m.P[i*3],m.P[i*3+1],m.P[i*3+2],m.N[i*3],m.N[i*3+1],m.N[i*3+2],m.U[i*2],m.U[i*2+1]],i*8);}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,32,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,32,24);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.I),gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:m.I.length};}
function mkCone(n){const P=[],N=[],U=[],I=[];for(let i=0;i<=n;i++){const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a);P.push(c/2,-.5,s/2,0,.5,0);N.push(c*.9,.45,s*.9,c*.9,.45,s*.9);U.push(i/n*3,0,i/n*3,1);}
  for(let i=0;i<n;i++){const b=i*2;I.push(b,b+1,b+2);}const c0=P.length/3;P.push(0,-.5,0);N.push(0,-1,0);U.push(.5,.5);for(let i=0;i<=n;i++){const a=i/n*TAU;P.push(Math.cos(a)/2,-.5,Math.sin(a)/2);N.push(0,-1,0);U.push(.5,.5);}
  for(let i=0;i<n;i++)I.push(c0,c0+1+i,c0+2+i);return{P,N,U,I};}
const mBox=mkBox(),mCyl=mkCyl(12),mSph=mkSph(14,10);
const BOX=upload(mBox),CYL=upload(mCyl),SPH=upload(mSph);BOX.kind=0;CYL.kind=1;SPH.kind=2;const CONE=upload(mkCone(10));CONE.kind=1;
/* chamfered boxes for the weapons: one small mesh per size, cached */
const HC=upload(mkCyl(24));HC.kind=1;
const bevC=new Map();
function bevBox(sx,sy,sz){const key=sx.toFixed(4)+','+sy.toFixed(4)+','+sz.toFixed(4);let m=bevC.get(key);if(m)return m;
  const h=[sx/2,sy/2,sz/2],b=Math.min(.0038,Math.min(sx,sy,sz)*.28),P=[],N=[],U=[],I=[],id=new Map();
  for(let a=0;a<3;a++)for(const s of[-1,1])for(const u of[-1,1])for(const v of[-1,1]){const p=[0,0,0],n=[0,0,0],b1=(a+1)%3,b2=(a+2)%3;p[a]=s*h[a];p[b1]=u*(h[b1]-b);p[b2]=v*(h[b2]-b);n[a]=s;const g=[0,0,0];g[a]=s;g[b1]=u;g[b2]=v;id.set(a+':'+g.join(),P.length/3);P.push(...p);N.push(...n);U.push(0,0);}
  const V=i=>[P[i*3],P[i*3+1],P[i*3+2]],tri=(a,c,d)=>{const A=V(a),B=V(c),C=V(d),e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],f=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];(n[0]*(A[0]+B[0]+C[0])+n[1]*(A[1]+B[1]+C[1])+n[2]*(A[2]+B[2]+C[2])>=0)?I.push(a,c,d):I.push(a,d,c);};
  const G=(a,g)=>id.get(a+':'+g.join());
  for(let a=0;a<3;a++)for(const s of[-1,1]){const b1=(a+1)%3,b2=(a+2)%3,q=(u,v)=>{const g=[0,0,0];g[a]=s;g[b1]=u;g[b2]=v;return G(a,g);};tri(q(-1,-1),q(1,-1),q(1,1));tri(q(-1,-1),q(1,1),q(-1,1));}
  for(let e=0;e<3;e++){const a=(e+1)%3,c=(e+2)%3;for(const u of[-1,1])for(const v of[-1,1]){const g0=[0,0,0],g1=[0,0,0];g0[e]=-1;g1[e]=1;g0[a]=g1[a]=u;g0[c]=g1[c]=v;tri(G(a,g0),G(a,g1),G(c,g1));tri(G(a,g0),G(c,g1),G(c,g0));}}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const g=[x,y,z];tri(G(0,g),G(1,g),G(2,g));}
  m=upload({P,N,U,I});m.kind=0;bevC.set(key,m);return m;}
/* skinned meshes (js/zombies.js) */
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
function upSkin(d){const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,b64(d.v),gl.STATIC_DRAW);
  [[0,3,gl.SHORT,true,0],[1,1,gl.UNSIGNED_BYTE,true,6],[3,3,gl.BYTE,true,8],[4,2,gl.UNSIGNED_SHORT,true,12],[5,2,gl.UNSIGNED_BYTE,false,16]].forEach(([i,n,t,nm,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,nm,20,o);});
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,b64(d.i),gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:d.n,nb:d.nb};}
const ZM=[...ZDATA.meshes,...SDATA].map(upSkin),ZLAY=[0,2,4,14,16],HANDS=ZDATA.hands.map(upSkin),GUNM={};for(const k in GDATA)GUNM[k]=upSkin(GDATA[k]);
/* painted signs: 2 x 16 cells in texture layer 19 */
const SIGNS=['受 付','病棟 A','薬 局','手術室','霊安室','中 庭','礼拝堂','小児病棟','救急外来','駐車場','9mm SMG','12ga SHOTGUN','5.56 CARBINE','.338 SNIPER','7.62 LMG','タフネス','クイックリロード','ラピッドファイア','セカンドチャンス','武器強化'];
const SGC=['#cfe6df','#cfe6df','#cfe6df','#cfe6df','#cfe6df','#cfe6df','#cfe6df','#cfe6df','#cfe6df','#cfe6df','#f2f0e6','#f2f0e6','#f2f0e6','#f2f0e6','#f2f0e6','#ff8a70','#8fe08a','#ffd060','#7fd0ff','#d59bff'];
function signAtlas(){const c=document.createElement('canvas');c.width=c.height=ZS;const x=c.getContext('2d');x.scale(ZS/512,ZS/512);x.fillStyle='#000';x.fillRect(0,0,512,512);x.textAlign='center';x.textBaseline='middle';
  SIGNS.forEach((s,i)=>{const X=(i%2)*256,Y=(i>>1)*32;x.fillStyle=i<10?'#12382f':'#07080a';x.fillRect(X+1,Y+1,254,30);x.strokeStyle=SGC[i];x.globalAlpha=.6;x.lineWidth=1;x.strokeRect(X+4,Y+3,248,26);x.globalAlpha=1;x.fillStyle=SGC[i];let f=21;x.font=`700 ${f}px "Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif`;const w=x.measureText(s).width;if(w>226)x.font=`700 ${f*226/w|0}px "Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif`;x.fillText(s,X+128,Y+17);});
  gl.bindTexture(gl.TEXTURE_2D_ARRAY,HTA);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,5,ZS,ZS,1,gl.RGBA,gl.UNSIGNED_BYTE,c);}

/* ---------- textures (image skins in tex/) ---------- */
const TS=256,NL=20;
function mkArr(fmt,fill){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,9,fmt,TS,TS,NL);
  const d=new Uint8Array(TS*TS*4);for(let i=0;i<d.length;i+=4){d[i]=fill[0];d[i+1]=fill[1];d[i+2]=fill[2];d[i+3]=255;}
  for(let i=0;i<NL;i++)gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,TS,TS,1,gl.RGBA,gl.UNSIGNED_BYTE,d);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D_ARRAY,e.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t;}
const TEX=mkArr(gl.SRGB8_ALPHA8,[150,150,150]),NRM=mkArr(gl.RGBA8,[128,128,60]);
/* baked maps: z = zombies + hands (layers 0-6), g = guns (7-13). Smaller copies if the phone ran out of memory before. */
let LOWT=false;try{LOWT=localStorage.getItem('yz_low')==='1';}catch(e){}
const ZL=18,ZS=LOWT?512:1024;
function mkBig(size,n,fmt){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(size)+1,fmt,size,size,n);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D_ARRAY,e.TEXTURE_MAX_ANISOTROPY_EXT,4);return t;}
const ZTA=mkBig(ZS,ZL,gl.SRGB8_ALPHA8),ZTN=mkBig(ZS,ZL,gl.RGBA8),ZTM=mkBig(ZS/2,ZL,gl.RGBA8);
function loadInto(t,layer,size,src){return new Promise(res=>{const im=new Image();im.onload=()=>{try{let q=im;if(im.width!==size){q=document.createElement('canvas');q.width=q.height=size;q.getContext('2d').drawImage(im,0,0,size,size);}gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,layer,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,q);}catch(e){}loadN++;res();};im.onerror=()=>{loadN++;res();};im.src=src;});}
let loadN=0;
const HTA=mkBig(ZS,13,gl.SRGB8_ALPHA8),HTN=mkBig(ZS,13,gl.RGBA8);
/* pre-computed indoor light (tools/mkgi.py) */
const GIT=[0,1].map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.texStorage3D(gl.TEXTURE_3D,1,gl.RGBA8,193,90,6);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_3D,k,v);return t;});
function loadGI(i,m){return new Promise(res=>{const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=193;c.height=540;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,193,540).data;gl.bindTexture(gl.TEXTURE_3D,GIT[i]);gl.texSubImage3D(gl.TEXTURE_3D,0,0,0,0,193,90,6,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(d.buffer));}catch(e){}loadN++;res();};im.onerror=()=>{loadN++;res();};im.src=`tex/gi${i}_${m}.png`;});}

function loadBaked(){const j=[];for(let i=0;i<ZL;i++){const f=i<7?'z':i<14?'g':'s',k=i<7?i:i<14?i-7:i-14;j.push(loadInto(ZTA,i,ZS,`tex/${f}a${k}.jpg`),loadInto(ZTN,i,ZS,`tex/${f}n${k}.jpg`),loadInto(ZTM,i,ZS/2,`tex/${f}m${k}.jpg`));}
  
  for(const i of[10,11,12])j.push(loadInto(HTA,i,ZS,`tex/ha${i}.jpg`),loadInto(HTN,i,ZS,`tex/hn${i}.jpg`));
  return Promise.all(j).then(()=>{signAtlas();for(const t of[ZTA,ZTN,ZTM,HTA,HTN]){gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);}});}
cv.addEventListener('webglcontextlost',()=>{try{if(!LOWT){localStorage.setItem('yz_low','1');location.reload();}}catch(e){}});
let texReady=false;
function loadSkins(){const jobs=[];for(let i=0;i<19;i++)if(![1,2,4,10,13,14,15,16].includes(i))for(const[k,t]of[['a',TEX],['n',NRM]])jobs.push(new Promise(res=>{const im=new Image();
    im.onload=()=>{try{gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);const q=document.createElement('canvas');q.width=q.height=TS;q.getContext('2d').drawImage(im,0,0,TS,TS);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,TS,TS,1,gl.RGBA,gl.UNSIGNED_BYTE,q);}catch(e){}res();};
    im.onerror=()=>res();im.src='tex/'+k+i+'.jpg';}));
  return Promise.all(jobs).then(()=>{for(const t of[TEX,NRM]){gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);}texReady=true;});}

/* ---------- shadow maps: the moon (drawn once) and the flashlight (every frame) ---------- */
const SHN=2048,shTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shTex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SHN,SHN);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
const shFB=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shTex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const TSN=1024,tsTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tsTex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,TSN,TSN);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const tsFB=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,tsFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tsTex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
let SUN=(()=>{const v=[-.42,.62,-.50],l=Math.hypot(...v);return v.map(a=>a/l);})();          // moon
let LVP=mat.mul(mat.ortho(-62,62,-62,62,1,260),mat.lookAt([SUN[0]*130,SUN[1]*130,SUN[2]*130],[0,0,0],[0,1,0]));
