// The big truck: an original high-roof cab-over tractor with a full cab inside, and a ribbed box trailer.
// Local axes: +z forward, +x to the driver's left, y up from the road; z=0 is the rear axle.
import {THREE,L,U,Geo,lerp,clamp,smooth,TAU,rng,patchUber,canv} from './core.js';
import {rb,aptMat} from './flat.js';
export const T={wb:3.8,r:.51,hitch:.32,plate:1.17,back:2.8,front:5.24,hw:1.25,floor:1.3,king:1.6,axle:-6.9,rear:-12,tw:1.275};
const tab=(t,y)=>{for(let i=0;i<t.length-1;i++)if(y<=t[i+1][0])return lerp(t[i][1],t[i+1][1],clamp((y-t[i][0])/(t[i+1][0]-t[i][0])));return t[t.length-1][1]};
const HWt=[[2.12,1.25],[3.24,1.215],[3.36,1.2],[3.5,1.165],[3.66,1.09],[3.8,.98],[3.9,.84],[3.95,.66]],ZF=[[2.05,5.22],[2.2,5.2],[3.24,4.95],[3.36,4.9],[3.5,4.82],[3.66,4.67],[3.8,4.45],[3.9,4.18],[3.95,3.85]],RC=[[2.2,.3],[3.24,.33],[3.6,.42],[3.95,.5]];
const NA=8,NF=12;
/* outline of the cab at height y, walked from the back-left corner round the nose to the back-right one */
function plan(y,ins=0,bk=T.back){const hw=tab(HWt,y)-ins,zf=tab(ZF,y)-ins,rc=Math.max(.05,tab(RC,y)-ins),zA=zf-rc,o=[];const zs=[bk+ins,3.0,3.48,3.6,4.0,4.35,zA-.1,zA-.03];const kz=y>3.36?(zA-bk)/(4.57-bk):1;for(let i=1;i<6;i++)zs[i]=bk+(zs[i]-bk)*Math.min(1,kz);for(const z of zs)o.push([hw,z]);for(let i=0;i<=NA;i++){const a=i/NA*Math.PI/2;o.push([hw-rc+Math.cos(a)*rc,zA+Math.sin(a)*rc])}for(let i=1;i<NF;i++){const x=lerp(hw-rc,-(hw-rc),i/NF);o.push([x,zf+.035*(1-(x/hw)**2)])}for(let i=NA;i>=0;i--){const a=i/NA*Math.PI/2;o.push([-(hw-rc+Math.cos(a)*rc),zA+Math.sin(a)*rc])}for(let i=zs.length-1;i>=0;i--)o.push([-hw,zs[i]]);return o}
const NP=8+NA+1+NF-1+NA+1+8;
/* smooth surface from a grid of points; `out` is a point the surface faces away from (or towards when inside) */
export function patch(g,P,out,o={}){const J=P.length,I=P[0].length,ix=[],s=g.uvs;let vl=0;for(let j=0;j<J;j++){if(j)vl+=Math.hypot(...P[j][I>>1].map((v,k)=>v-P[j-1][I>>1][k]));let ul=0;for(let i=0;i<I;i++){if(i)ul+=Math.hypot(...P[j][i].map((v,k)=>v-P[j][i-1][k]));const a=P[j][Math.max(0,i-1)],b=P[j][Math.min(I-1,i+1)],c=P[Math.max(0,j-1)][i],d=P[Math.min(J-1,j+1)][i],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;const p=P[j][i];const oo=typeof out=='function'?out(p):out;let sg=((p[0]-oo[0])*n[0]+(p[1]-oo[1])*n[1]+(p[2]-oo[2])*n[2])<0?-1:1;if(o.in)sg=-sg;n=n.map(v=>v/l*sg);ix.push([g.v(...p,...n,ul*s,vl*s,o.ao?o.ao(p):1),n])}}
  for(let j=0;j<J-1;j++)for(let i=0;i<I-1;i++){if(o.keep&&!o.keep(i,j))continue;const A=ix[j*I+i],B=ix[j*I+i+1],C=ix[(j+1)*I+i+1],D=ix[(j+1)*I+i];const a=P[j][i],b=P[j][i+1],c=P[j+1][i+1],d=P[j+1][i],u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],w=[d[0]-b[0],d[1]-b[1],d[2]-b[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],m=A[1].map((v,k)=>v+C[1][k]);if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]>0){g.tri(A[0],B[0],C[0]);g.tri(A[0],C[0],D[0])}else{g.tri(A[0],C[0],B[0]);g.tri(A[0],D[0],C[0])}}return g}
const RY=[1.12,1.3,1.6,1.9,2.12,2.2,2.5,2.8,3.06,3.16,3.24,3.36,3.5,3.66,3.8,3.9,3.95];
const W0=8+2,W1=8+NA+NF-1+6;// windscreen columns
const shell=(ins,rows)=>rows.map(y=>plan(y,ins).map(([x,z])=>[x,y,z]));
const isDoor=(i,y)=>y<3.16&&((i>=2&&i<7)||(i>=NP-8&&i<NP-3)),isWin=(i,y)=>y>=2.12&&y<3.06&&((i>=3&&i<6)||(i>=NP-7&&i<NP-4)),isWs=(i,y)=>y>=2.2&&y<3.24&&i>=W0&&i<W1;
const PAINT=g=>{g.em=100;g.sl=1;g.sw=0;g.mat(0).col('#ffffff')},FLAT=(g,c,l=0,s=1)=>{g.em=0;g.sl=0;g.col(c).mat(l,s)},SHINY=(g,c)=>{g.em=100;g.sl=0;g.col(c).mat(0)};
const DK='#77797e',BLK='#2b2c30',CREAM='#cdb68e',GR='#6b6e74',LG='#b9b7b0';

/* ---------------- one wheel, axis along x, outer face to +x ---------------- */
export function wheelG(rear,tw=.3){const g=new Geo(2048);const R=T.r;const dual=rear?[-.17,.17]:[0];g.rz(-Math.PI/2);for(const o of dual){g.push().tr(0,o-tw/2,0);FLAT(g,'#2a2a2d');g.lathe([[.3,.02],[.33,0],[R-.05,.004],[R-.012,.03],[R,.055],[R,tw-.055],[R-.012,tw-.03],[R-.05,tw-.004],[.33,tw],[.3,tw-.02]],36,{cap:0});g.pop();g.push().tr(0,o,0);g.col('#17171a');for(const q of[-.08,-.027,.027,.08])g.lathe([[R+.0015,q-.006],[R+.0015,q+.006]],36,{cap:0});for(let i=0;i<44;i++){const a=i/44*TAU;for(const e of[-1,1]){g.push().ry(a).tr(R-.004,e*.07,0).box(0,-.02,0,.012,.04,.02,'').pop()}}g.pop()}
  const f=rear?.33:tw/2;SHINY(g,'#c4c8cc');// rim
  if(rear){g.lathe([[.3,f-.02],[.292,f-.03],[.285,f-.18],[.2,f-.2]],30,{cap:0});g.col('#b9bdc2').lathe([[.2,f-.2],[.17,f-.19],[.15,f-.1],[.135,f-.06],[.001,f-.05]],24,{cap:0})}else{g.lathe([[.3,f-.01],[.29,f-.03],[.275,f-.02],[.24,f+.02],[.17,f+.035],[.15,f+.03]],30,{cap:0});g.col('#b9bdc2').lathe([[.15,f+.03],[.13,f+.075],[.12,f+.09],[.001,f+.095]],24,{cap:0})}
  const yy=rear?f-.2:f+.02;for(let i=0;i<10;i++){const a=i/10*TAU;g.col('#e6e8ea').push().tr(Math.cos(a)*.168,yy,Math.sin(a)*.168).lathe([[.014,0],[.013,.03],[.006,.036]],6).pop();FLAT(g,'#121214');g.push().tr(Math.cos(a+.314)*.232,rear?f-.198:f+.022,Math.sin(a+.314)*.232).lathe([[.026,0],[.024,.004]],12).pop();SHINY(g,'#e6e8ea')}
  g.push().rx(Math.PI).tr(0,-(rear?-.33:-tw/2)*-1*-1,0);g.pop();FLAT(g,'#3a3b3f');g.push().rz(Math.PI).lathe([[.3,(rear?.32:tw/2)-.03],[.28,(rear?.32:tw/2)-.1],[.001,(rear?.32:tw/2)-.1]],20,{cap:0}).pop();return g}

/* ---------------- outside of the tractor (turns with the chassis: ch, sways with the springs: cab) ---------------- */
function chassis(){const g=new Geo(8192);const r=rng(3);
  // frame rails and cross members
  for(const e of[-1,1]){FLAT(g,'#3c3e42');g.box(e*.42,.74,2.0,.08,.26,5.9,'');g.col('#2e3033');g.box(e*.38,.74,2,.03,.03,5.9,'').box(e*.38,.97,2,.03,.03,5.9,'')}for(const z of[-.9,-.3,.9,1.7,2.6])g.col('#34363a').box(0,.78,z,.8,.16,.1,'');
  // axles, springs, air bags, shock absorbers
  FLAT(g,'#303236');g.rod([-1,.51,0],[1,.51,0],.075,10);g.push().tr(0,.51,0).sph(0,0,0,.24,14,{sx:.9}).pop();g.rod([0,.55,.2],[0,.8,2.6],.055,8);g.rod([-.95,.45,T.wb],[.95,.45,T.wb],.06,8);for(const e of[-1,1]){for(const z of[-.36,.36]){g.col('#1e1f22').push().tr(e*.6,.55,z).lathe([[.12,0],[.145,.05],[.12,.1],[.145,.15],[.12,.2],[.1,.24]],16).pop()}g.col('#55585e');for(let i=0;i<4;i++)g.box(e*.6,.56+i*.018,T.wb,.09,.014,1.5-i*.3,'')}
  // deck plate and steps behind the cab
  g.em=100;g.col('#aeb1b5').mat(L.DIAM,1.6).box(0,1.0,1.85,.94,.03,1.35,'');g.em=0;
  // fifth wheel: greased plate with the V mouth at the back
  FLAT(g,'#3a3c40');for(const e of[-1,1])g.box(e*.36,.99,T.hitch,.12,.12,.5,'');SHINY(g,'#2b2723');{const y=1.13,R=.46,n=22,z0=T.hitch;for(const s of[1]){for(let i=0;i<n;i++){const a=-.42+i/n*(Math.PI+.84),b=-.42+(i+1)/n*(Math.PI+.84);const p=t=>[Math.cos(t)*R,Math.sin(t)*R*.92];const q=t=>{const c=Math.cos(t);return[c*.075,Math.max(-.02,Math.sin(t))*.075]};const A=p(a),B=p(b),C=q(b),D=q(a);g.quad([D[0],y,z0+D[1]],[C[0],y,z0+C[1]],[B[0],y,z0+B[1]],[A[0],y,z0+A[1]]);g.quad([A[0],y-.05,z0+A[1]],[A[0],y,z0+A[1]],[B[0],y,z0+B[1]],[B[0],y-.05,z0+B[1]]);g.quad([B[0],y-.05,z0+B[1]],[B[0],y,z0+B[1]],[A[0],y,z0+A[1]],[A[0],y-.05,z0+A[1]])}}for(const e of[-1,1]){const P0=[[e*.42,y,z0-.17],[e*.1,y,z0-.03],[e*.2,y-.05,z0-.62],[e*.4,y-.05,z0-.6]];e<0?g.quad(P0[0],P0[3],P0[2],P0[1]):g.quad(P0[0],P0[1],P0[2],P0[3]);}g.col('#8a5a2a');for(const e of[-1,1])g.sph(e*.27,1.131,z0+.1,.02,6,{sy:.2})}
  // rear mudguards
  for(const e of[-1,1]){FLAT(g,'#2c2d31',L.GRAIN,2);const P=[],P2=[];for(let i=0;i<=16;i++){const a=.12+i/16*(Math.PI-.2),y=.5+Math.sin(a)*.63,z=Math.cos(a)*.66;P.push([[e*.7,y,z],[e*1.0,y+.012,z],[e*1.23,y,z],[e*1.262,y-.035,z*.985]]);P2.push([[e*.7,y-.02,z*.97],[e*1.24,y-.02,z*.97]])}patch(g,P,[e,.5,0]);patch(g,P2,[e,.5,0],{in:1});g.box(e*1.0,.14,-.68,.5,.42,.015,'')}
  // tail: cross bar, lamps in black boxes, plate
  FLAT(g,'#2a2b2f');g.box(0,.62,-1.0,2.3,.16,.08,'');for(const e of[-1,1]){g.col('#1c1d20');rb(g,e*.86,.56,-1.05,.52,.26,.09,.03)}g.col('#f4f4f0').box(0,.58,-1.045,.52,.11,.012,'');g.col('#24427a').box(.235,.58,-1.052,.05,.11,.004,'');g.col('#26282c');for(let i=0;i<6;i++)g.box(.16-i*.062,.605,-1.053,.034,.06,.004,'');
  // fuel tank (driver side), batteries and air tanks on the other
  SHINY(g,'#d3d6da');g.push().tr(.93,.72,1.72).rx(Math.PI/2).tr(0,-.86,0);g.lathe([[.0,0],[.24,.0],[.315,.03],[.33,.07],[.33,1.65],[.315,1.69],[.24,1.72],[0,1.72]],34,{cap:0});g.col('#5d6167');for(const y of[.3,1.35])g.lathe([[.334,y],[.334,y+.07]],34,{cap:0});g.pop();FLAT(g,'#1d1e21');g.push().tr(1.02,1.03,2.32).rz(-.35).lathe([[.075,0],[.075,.05],[.06,.06]],16).pop();g.col('#2a5fb8').push().tr(1.02,1.03,1.02).rz(-.35).lathe([[.05,0],[.05,.04],[.04,.05]],14).pop();
  FLAT(g,'#35373c',L.GRAIN,2);rb(g,-.92,.42,2.2,.6,.6,.72,.04);SHINY(g,'#c9ccd0');rb(g,-.92,1.0,2.2,.62,.04,.74,.015);for(let i=0;i<2;i++){FLAT(g,'#4a4d52');g.push().tr(-.82-.2*i,.62,1.1).rx(Math.PI/2).tr(0,-.42,0).lathe([[.06,0],[.105,.03],[.105,.8],[.06,.83]],16).pop()}FLAT(g,'#77706a');g.rod([-.75,.5,1.75],[-.75,.5,.95],.06,10);
  // side skirts painted, between the axles
  for(const e of[-1,1]){PAINT(g);const P=[];for(let i=0;i<=10;i++){const z=lerp(.78,2.72,i/10);P.push([[e*1.262,.36,z],[e*1.266,.44,z],[e*1.266,.74,z],[e*1.24,.79,z]])}if(e<0)patch(g,P,[0,.6,1.7])}
  // catwalk hoses stand and back rail
  FLAT(g,'#c8cbd0');g.em=100;g.rod([-.45,1.0,2.62],[-.45,2.0,2.62],.022,7).rod([.45,1.0,2.62],[.45,2.0,2.62],.022,7).rod([-.45,2.0,2.62],[.45,2.0,2.62],.022,7);g.em=0;['#d8342a','#e8b81e','#2a6ad8'].forEach((c,i)=>{g.col('#2c2d30').box(-.15+i*.15,1.55,2.66,.09,.12,.09,'');g.col(c).push().tr(-.15+i*.15,1.6,2.6).rx(-Math.PI/2).lathe([[.03,0],[.035,.03],[.02,.05]],10).pop()});return g}

function body(){const g=new Geo(16384),dL=new Geo(4096),dR=new Geo(4096),gl=new Geo(1024),wL=new Geo(256),wR=new Geo(256);const c0=[0,2.2,3.6];
  const S=shell(0,RY);PAINT(g);patch(g,S,c0,{keep:(i,j)=>!isDoor(i,RY[j])&&!isWs(i,RY[j])});
  // roof cap and back wall
  {const t=S[S.length-1],n=t.length;const c=[0,3.97,3.4];for(let i=0;i<n-1;i++)g.quad(c,t[i],t[i+1],t[i+1]);const bw=RY.map(y=>{const h=tab(HWt,y);return[-1,-.5,0,.5,1].map(k=>[k*h,y,T.back+(y>3.36?0:0)])});patch(g,bw,[0,2.4,3.6]);g.quad([.66,3.95,T.back],[-.66,3.95,T.back],[0,3.97,3.4],[0,3.97,3.4])}
  FLAT(g,'#26272b');g.box(0,1.06,3.95,2.3,.08,2.3,'');
  // black windscreen frame, door seams
  FLAT(g,'#1b1c1f');for(const j of[5,10]){const p=plan(RY[j]);for(let i=W0;i<W1;i++)g.rod([p[i][0]*1.002,RY[j],p[i][1]+.004],[p[i+1][0]*1.002,RY[j],p[i+1][1]+.004],.018,5)}for(const i of[W0,W1])for(let j=5;j<10;j++){const a=S[j][i],b=S[j+1][i];g.rod(a,b,.018,5)}
  // doors: skin, window frame, handle
  for(const[d,e,A,B]of[[dL,1,0,8],[dR,-1,NP-8,NP]]){PAINT(d);const Q=S.slice(0,10).map(r=>r.slice(A,B));patch(d,Q,c0,{keep:(i,j)=>isDoor(i+A,RY[j])&&!isWin(i+A,RY[j])});FLAT(d,'#1b1c1f');const k0=e>0?3:NP-1-3,k1=e>0?6:NP-1-6;const L0=S[4][k0],L1=S[4][k1],U0=S[8][k0],U1=S[8][k1];for(const[a,b]of[[L0,L1],[L1,U1],[U1,U0],[U0,L0]])d.rod([a[0]*1.001,a[1],a[2]],[b[0]*1.001,b[1],b[2]],.017,5);const s0=S[0][e>0?2:NP-3],s9=S[9][e>0?2:NP-3];d.rod([s0[0],1.14,s0[2]],[s9[0],s9[1],s9[2]],.007,4);
    SHINY(d,'#17181b');rb(d,e*1.256,1.84,3.62,.03,.075,.2,.012);d.col('#c8ccd0');rb(d,e*1.275,1.86,3.62,.018,.03,.17,.008);
    // lower half of the door is dark, with a grip strip
    FLAT(d,'#2f3135',L.GRAIN,2);d.box(e*1.252,1.12,4.14,.012,.2,1.3,'')
    const w=e>0?wL:wR;w.mat(0).col('#fff');const p=[[S[4][k0],S[4][k1]],[S[6][k0],S[6][k1]],[S[8][k0],S[8][k1]]].map(r=>r.map(q=>[q[0]-e*.03,q[1],q[2]]));patch(w,p,c0)}
  // windscreen
  gl.mat(0).col('#fff');const wr=[2.2,2.5,2.8,3.06,3.24];const wp=wr.map(y=>plan(y,-.002).slice(W0,W1+1).map(([x,z])=>[x,y,z]));patch(gl,wp,c0);
  // sun visor above the screen, marker lamps, light bar brackets
  {const P=[];for(let i=0;i<=20;i++){const x=lerp(1.16,-1.16,i/20),z=5.03+.1*Math.cos(x*1.25);P.push([[x,3.3,z-.12],[x,3.29,z+.02],[x,3.2,z+.06],[x,3.13,z+.055]])}SHINY(g,'#1d1f23');patch(g,P,[0,3.0,4.4]);patch(g,P.map(r=>r.map(q=>[q[0],q[1]-.008,q[2]-.008])),[0,3.0,4.4],{in:1})}
  FLAT(g,'#2a2c30');g.em=100;g.rod([-.95,3.78,4.42],[.95,3.78,4.42],.028,9);for(const e of[-1,1])g.rod([e*.7,3.6,4.55],[e*.7,3.78,4.42],.02,6);g.em=0;for(let i=0;i<4;i++){FLAT(g,'#1a1b1e');g.push().tr(-.66+i*.44,3.8,4.44).rx(Math.PI/2).lathe([[.05,-.09],[.095,-.05],[.1,.0],[.09,.01]],20).pop()}
  // air horns
  SHINY(g,'#dcdfe2');for(const[x,l]of[[.18,.5],[-.18,.42]]){g.push().tr(x,3.99,3.35).rx(Math.PI/2).lathe([[.022,0],[.026,l*.7],[.07,l]],16,{cap:0}).pop();g.box(x,3.94,3.45,.03,.06,.03,'')}
  // nose: black grille with bars, painted brow with the badge, chrome lines
  SHINY(g,'#1f2125');{const P=[];for(let j=0;j<=6;j++){const y=lerp(1.14,1.96,j/6),hw=lerp(.98,.86,j/6);P.push(Array.from({length:15},(_,i)=>{const x=lerp(hw,-hw,i/14);return[x,y,5.235+.035*(1-(x/1.25)**2)-.0*j]}))}patch(g,P,[0,1.5,3])}
  for(let k=0;k<5;k++){const y=1.2+k*.15,hw=lerp(.95,.84,k/5);SHINY(g,'#3a3d42');const P=[];for(let i=0;i<=16;i++){const x=lerp(hw,-hw,i/16),z=5.24+.035*(1-(x/1.25)**2);P.push([[x,y,z],[x,y+.03,z+.05],[x,y+.075,z+.045],[x,y+.1,z]])}patch(g,P,[0,y+.04,4]);SHINY(g,'#d4d8dc');g.rod([hw*.97,y+.054,5.293],[0,y+.054,5.325],.006,5).rod([0,y+.054,5.325],[-hw*.97,y+.054,5.293],.006,5)}
  for(let i=0;i<=12;i++){FLAT(g,'#141518');g.box(lerp(-.8,.8,i/12),1.15,5.262,.01,.78,.01,'')}
  // bumper wrapping the corners, painted top, dark spoiler
  {const rows=[.36,.42,.56,.78,.98,1.1],B=rows.map((y,j)=>plan(1.5).slice(6,NP-6).map(([x,z])=>{const k=[.05,.0,-.035,-.045,-.04,-.01][j];return[x+(Math.abs(x)>1.2?-Math.sign(x)*k*.3:0),y,z-k*(z>4.95?1:.3)+(j==0?-.02:0)]}));FLAT(g,'#2b2d31',L.GRAIN,2);patch(g,B.slice(0,4),[0,.7,3.6]);PAINT(g);patch(g,B.slice(3),[0,.9,3.6]);FLAT(g,'#1a1b1d');for(let k=0;k<3;k++)g.box(0,.5+k*.07,5.285,1.0,.035,.02,'')}
  // lamp housings; the lenses are separate so they can light up
  for(const e of[-1,1]){SHINY(g,'#17181b');const P=[];for(let j=0;j<=4;j++){const y=lerp(.72,1.05,j/4);P.push(Array.from({length:9},(_,i)=>{const a=i/8;const x=e*lerp(.72,1.262,a),z=5.292-Math.max(0,a-.55)**2*1.35;return[x,y+a*.03,z]}))}patch(g,P,[0,.9,3.8]);SHINY(g,'#e3e6ea');for(const x of[.84,1.0])g.push().tr(e*x,.9,5.297-(x>.9?.006:0)).rx(Math.PI/2).lathe([[.078,0],[.07,.006],[.045,-.006]],22,{cap:0}).pop();FLAT(g,'#17181b');g.push().tr(e*.78,.5,5.29).rx(Math.PI/2).lathe([[.06,0],[.052,.008]],18).pop()}
  g.col('#f4f4f0').box(0,.6,5.31,.52,.11,.012,'');g.col('#24427a').box(.235,.6,5.317,.05,.11,.004,'');g.col('#26282c');for(let i=0;i<6;i++)g.box(.16-i*.062,.625,5.318,.034,.06,.004,'');
  // steps under the doors and front arches
  for(const e of[-1,1]){FLAT(g,'#232427',L.GRAIN,2);g.box(e*1.02,.36,4.72,.4,.78,.62,'');for(let i=0;i<3;i++){const y=.42+i*.27;FLAT(g,'#101113');g.box(e*1.225,y+.03,4.7,.02,.2,.5,'');g.em=100;g.col('#a4a7ab').mat(L.DIAM,3).box(e*1.17,y,4.7,.2,.03,.5,'');g.em=0}
    FLAT(g,'#2c2e32',L.GRAIN,2);const P=[],R2=.66;for(let i=0;i<=14;i++){const a=.05+i/14*(Math.PI-.1),y=.5+Math.sin(a)*R2,z=T.wb+Math.cos(a)*R2*.98;P.push([[e*.75,y,z],[e*1.2,y,z],[e*1.27,y+.008,z],[e*1.275,y+.05,T.wb+(z-T.wb)*1.1]])}patch(g,P,[e,.5,T.wb],{in:1});patch(g,P.map(r=>r.map(q=>[q[0],q[1]+.012,q[2]])),[e,.5,T.wb]);PAINT(g);g.box(e*1.2,.96,3.02,.12,.18,.42,'');
    // side fairing behind the cab
    PAINT(g);const F=[];for(let j=0;j<=8;j++){const y=lerp(1.14,3.62,j/8),h=tab(HWt,y);F.push([[e*h,y,T.back+.02],[e*h,y,T.back-.2],[e*(h-.02),y,T.back-.36]])}patch(g,F,[0,2.4,2.6]);FLAT(g,'#24262a');patch(g,F.map(r=>r.map(q=>[q[0]-e*.015,q[1],q[2]])),[0,2.4,2.6],{in:1});
    // mirrors
    FLAT(g,'#1f2023',L.GRAIN,2);g.rod([e*1.2,3.12,4.7],[e*1.46,3.05,4.86],.028,8).rod([e*1.24,2.2,4.76],[e*1.46,2.26,4.86],.028,8);g.push().tr(e*1.52,0,4.9).ry(e*.4);rb(g,0,2.2,0,.3,.92,.13,.05);g.pop();
    SHINY(g,'#d7dade');g.rod([e*1.262,1.35,3.42],[e*1.262,2.6,3.42],.014,7)}
  // chrome cedar badge plinth on the brow
  SHINY(g,'#d9dde1');rb(g,0,2.02,5.245,.62,.12,.02,.012);return{g,dL,dR,gl,wL,wR}}

/* ---------------- inside of the cab ---------------- */
const YU=3.46;
function inside(){const g=new Geo(32768),dL=new Geo(4096),dR=new Geo(4096),hot=[],r=rng(12);const cc=[0,2.4,3.9];const H=(id,n,x,y,z,w,h,d,o={})=>hot.push({id,n,x,y,z,w,h,d,...o});
  // lining
  const ry=[1.3,1.6,1.9,2.12,2.2,2.5,2.8,3.06,3.16,3.24,3.36,YU],S=shell(.055,ry);FLAT(g,LG,L.GRAIN,1.6);const lin=k=>patch(g,S,cc,{in:1,keep:(i,j)=>k(ry[j])&&!isDoor(i,ry[j])&&!isWs(i,ry[j])});lin(y=>y>=2.2);g.col('#4a4c51');lin(y=>y<2.2);
  // reveals round the screen so that no gap shows between lining and skin
  {const O=shell(-.004,ry);FLAT(g,'#2a2b2f');const two=(a,b,c,d)=>{g.quad(a,b,c,d);g.quad(d,c,b,a)};for(let j=0;j<ry.length-1;j++)if(ry[j]>=2.2&&ry[j]<3.24)for(const i of[W0,W1])two(O[j][i],S[j][i],S[j+1][i],O[j+1][i]);{const j=ry.indexOf(3.16);for(const[p,q]of[[2,7],[NP-8,NP-3]]){for(let i=p;i<q;i++)two(O[j][i],S[j][i],S[j][i+1],O[j][i+1]);for(let k=0;k<j;k++)for(const i of[p,q])two(O[k][i],S[k][i],S[k+1][i],O[k+1][i])}}for(const y of[2.2,3.24]){const j=ry.indexOf(y);for(let i=W0;i<W1;i++)two(O[j][i],S[j][i],S[j][i+1],O[j][i+1])}}
  g.col('#cfccc4').mat(L.FABRIC,0).mat(L.GRAIN,1.2);{const n=10,m=8,P=[];for(let j=0;j<=m;j++)P.push(Array.from({length:n+1},(_,i)=>[lerp(-1.14,1.14,i/n),YU-.0,lerp(T.back+.05,4.86,j/m)]));patch(g,P,[0,2,3.9],{in:1})}
  // back wall: padded
  g.col('#52555e').mat(L.TUFT,1.5);{const P=[1.3,1.9,2.5,3.0,YU].map(y=>[-1.18,-.6,0,.6,1.18].map(x=>[x,y,T.back+.06]));patch(g,P,[0,2.4,3.9],{in:1})}
  // floor with rubber mats
  FLAT(g,'#54565c',L.GRAIN,2);g.box(0,T.floor-.02,3.95,2.36,.02,2.3,'');g.col('#4d5056').mat(L.DIAM,2.4);g.em=0;for(const e of[-1,1])g.box(e*.62,T.floor,4.42,.66,.012,.62,'b');g.col('#5f6268').mat(L.GRAIN,3);rb(g,0,T.floor,3.86,.62,.012,.62,.006);
  // door sill lights
  g.em=255;g.mat(0).col('#ff9a4a');for(const e of[-1,1])g.box(e*1.1,T.floor+.03,4.1,.012,.012,1.0,'');g.em=0;
  /* bunk */
  g.col('#43454d').mat(L.GRAIN,2);rb(g,0,T.floor,3.2,2.3,.36,.72,.03);FLAT(g,'#17181b');for(const x of[-.72,0,.72]){g.box(x,T.floor+.06,3.562,.66,.24,.006,'');SHINY(g,'#8a8d92');g.box(x,T.floor+.24,3.568,.16,.02,.01,'');FLAT(g,'#17181b')}
  g.col('#33353b').mat(L.TUFT,2.6);rb(g,0,T.floor+.36,3.2,2.28,.19,.74,.06);g.col('#d8d4ca').mat(L.FABRIC,1.2);g.push().tr(.86,T.floor+.54,3.2).rz(-.12).ry(.04);rb(g,0,0,0,.36,.12,.56,.055);g.pop();g.col('#7a4a32').mat(L.PLAID,1.2);rb(g,-.62,T.floor+.545,3.19,.86,.035,.72,.016);g.push().tr(-.16,T.floor+.56,3.19).rx(0);rb(g,0,0,0,.1,.03,.72,.014);g.pop();H('bed','نام شوي',-.1,1.8,3.2,1.9,.5,.7);
  // reading lamps, sockets by the bunk
  for(const e of[-1,1]){SHINY(g,'#c8ccd0');g.rod([e*1.12,2.45,2.95],[e*1.02,2.52,3.02],.012,6);g.em=255;g.col('#ffe0b0').sph(e*1.0,2.52,3.04,.028,8);g.em=0;FLAT(g,'#1c1d20');rb(g,e*1.165,2.1,3.0,.03,.1,.16,.01)}H('read','ضو المنامة',1.02,2.5,3.02,.2,.2,.2);
  /* lockers above the bunk with ribbed shutters */
  g.col('#d9d5cb').mat(L.GRAIN,1.6);rb(g,0,2.98,3.05,2.3,YU-2.98,.42,.03);for(let i=0;i<3;i++){const x=-.74+i*.74;g.col('#52555d').mat(L.GRAIN,2);rb(g,x,3.02,3.262,.7,YU-3.07,.02,.01);for(let k=0;k<17;k++)g.col('#63656e').box(x-.31+k*.039,3.05,3.276,.022,YU-3.13,.008,'');SHINY(g,'#b4b8bc');g.box(x,3.05,3.285,.2,.018,.012,'')}
  g.em=255;g.mat(0).col('#ffe6c4').box(0,2.972,3.24,1.9,.008,.03,'');g.em=0;
  // curtain rail
  SHINY(g,'#9a9ea4');g.rod([-1.14,YU-.05,3.66],[1.14,YU-.05,3.66],.012,6);
  /* console above the screen */
  {const P=[];const n=16;for(let i=0;i<=n;i++){const x=lerp(1.12,-1.12,i/n);P.push([[x,YU-.005,4.28],[x,3.3,4.3],[x,3.235,4.36],[x,3.24,4.86]])}g.col('#d5d1c7').mat(L.GRAIN,1.6);patch(g,P,[0,3.42,4.7]);for(const x of[-.78,-.26,.26]){FLAT(g,'#2c2e34');rb(g,x,3.3,4.285,.46,.115,.02,.012)}FLAT(g,'#17181b');rb(g,.78,3.3,4.283,.46,.115,.025,.01);SHINY(g,'#44474f');rb(g,.78,3.315,4.27,.24,.08,.02,.006);g.em=190;g.col('#ff9a3a').box(.78,3.335,4.262,.15,.03,.002,'');g.em=0;for(const e of[-1,1]){SHINY(g,'#8a8e94');g.push().tr(.78+e*.18,3.355,4.27).rx(-Math.PI/2).lathe([[.024,0],[.02,.02]],14).pop()}FLAT(g,'#31343a');g.rod([.9,3.33,4.262],[.96,3.2,4.24],.004,4);rb(g,.96,3.13,4.24,.05,.09,.03,.01)
    // dome lamps
    for(const x of[-.5,.5]){g.em=255;g.mat(0).col('#fff0d8');rb(g,x,3.226,4.5,.2,.012,.09,.005);g.em=0}H('dome','ضو القمرة',.0,3.26,4.5,1.3,.12,.3);H('cbroad','الراديو',.78,3.36,4.28,.34,.14,.1)}
  /* ---- dash ---- */
  const DP=[[5.13,2.12],[4.86,2.205],[4.7,2.2],[4.655,2.175],[4.66,2.15],[4.735,2.125],[4.725,1.9],[4.65,1.87],[4.615,1.82],[4.63,1.66],[4.7,1.56],[4.86,1.5],[4.95,1.3]],PP=[[5.13,2.12],[4.9,2.115],[4.76,2.11],[4.69,2.095],[4.645,2.06],[4.61,2.0],[4.595,1.92],[4.6,1.86],[4.612,1.8],[4.64,1.7],[4.72,1.62],[4.9,1.58],[5.0,1.5]];
  const off=x=>-.13*Math.exp(-(((x-.02)/.2)**2))-.04*smooth(.95,1.17,x),mix=x=>smooth(-.17,-.3,x);const prof=(x,k)=>DP.map((p,i)=>{const q=PP[i],t=mix(x);return[x,lerp(p[1],q[1],t)+k,lerp(p[0],q[0],t)+(i>1&&i<11?off(x):i==1?off(x)*.5:0)]});
  const cols=(a,b,n)=>Array.from({length:n+1},(_,i)=>prof(lerp(a,b,i/n),0));const ref=p=>[p[0],1.75,5.05];g.col('#565860').mat(L.GRAIN,2.2);patch(g,cols(1.185,-.21,34),ref);g.col(CREAM).mat(L.GRAIN,2.2);patch(g,cols(-.214,-1.185,20),ref);
  // trim strips on the passenger side: black band, silver line, seams, glovebox handle
  SHINY(g,'#17181b');{const P=[];for(let i=0;i<=16;i++){const x=lerp(-.235,-1.02,i/16),q=prof(x,0);P.push([[x,1.935,q[6][2]-.006],[x,1.9,q[6][2]-.012],[x,1.862,q[7][2]-.006]])}patch(g,P,p=>[p[0],1.9,5]);SHINY(g,'#cfd3d7');for(let i=0;i<16;i++){const a=P[i][0],b=P[i+1][0];g.rod([a[0],1.938,a[2]-.001],[b[0],1.938,b[2]-.001],.0025,4)}}FLAT(g,'#8a7650');{const q=x=>prof(x,0);for(const x of[-.62])for(let i=1;i<9;i++){const a=q(x)[i],b=q(x)[i+1];g.rod([x,a[1]+.001,a[2]-.002],[x,b[1]+.001,b[2]-.002],.003,4)}SHINY(g,'#1b1c1f');rb(g,-.82,1.73,4.612,.3,.035,.02,.008)}
  // ribbed tray on top with sunglasses
  FLAT(g,'#b89f74');rb(g,-.42,2.112,4.92,.44,.014,.24,.006);for(let i=0;i<15;i++){g.col(i%2?'#dcc79e':'#c9b186').push().tr(-.62+i*.0285,2.126,4.92).ry(.5).box(0,0,0,.012,.006,.2,'b').pop()}
  SHINY(g,'#1d1a18');for(const e of[-1,1]){g.push().tr(-.42+e*.034,2.148,4.86).rx(-1.2).sph(0,0,0,.031,12,{sy:.78,sz:.22}).pop();g.rod([-.42+e*.064,2.156,4.862],[-.42+e*.058,2.14,4.97],.003,4)}g.rod([-.434,2.158,4.86],[-.406,2.158,4.86],.003,4);
  // panels: local +z out of the dash
  const face=(x,y,z,yaw,tilt,f)=>{g.push().tr(x,y,z).ry(Math.PI+yaw).rx(tilt);f();g.pop();g.em=0};const LIT=(c,x,y,w,h)=>{g.em=190;g.mat(0).col(c).box(x,y,.0125,w,h,.002,'');g.em=0};
  const vent=(w,h,n=6)=>{SHINY(g,'#383a40');rb(g,0,-h/2-.01,.0,w+.02,h+.02,.022,.008);FLAT(g,'#0e0f11');g.box(0,-h/2,.004,w,h,.012,'');for(let i=0;i<n;i++){FLAT(g,'#4b4e56');g.push().tr(0,-h/2+(i+.5)*h/n,.014).rx(-.45).box(0,0,0,w,.005,.018,'').pop()}SHINY(g,'#9da1a6');g.box(0,-.004,.026,.008,.012,.008,'')};
  face(1.09,2.02,4.655,.25,-.1,()=>vent(.1,.17));face(1.09,1.84,4.615,.2,-.1,()=>vent(.1,.1,4));face(-1.1,1.93,4.585,-.18,-.05,()=>vent(.13,.24,8));face(-.27,1.99,4.572,.05,-.05,()=>vent(.09,.17,7));
  // gauge housing around the live screen
  face(.62,2.005,4.722,0,-.12,()=>{FLAT(g,'#0d0e10');rb(g,0,-.118,.0,.6,.236,.012,.02);SHINY(g,'#777b81');for(const e of[-1,1])g.push().tr(e*.19,.0,.012).rx(Math.PI/2).lathe([[.106,0],[.108,.012],[.1,.014]],40,{cap:0}).pop()});
  // centre panel turned to the driver: screen, knobs, keys
  const CX=.2,CY=1.985,CZ=4.525,CA=-.36,CT=-.16;const key=(x,y,ic,c='#e8eef4',w=.036,h=.024)=>{FLAT(g,'#31343a');rb(g,x,y,.004,w,h,.012,.004);LIT(c,x,y+h*.32,w*.34,h*.34)};
  face(CX,CY,CZ,CA,CT,()=>{FLAT(g,'#44474f',L.GRAIN,2);rb(g,0,-.13,-.02,.36,.25,.03,.014);SHINY(g,'#08090b');rb(g,-.02,-.045,.0,.23,.142,.014,.006);for(let i=0;i<4;i++)key(.13,-.035+i*.034,0,'#e8eef4',.04,.026);SHINY(g,'#52565e');for(const x of[-.14,.1]){g.push().tr(x,-.085,.01).rx(Math.PI/2).lathe([[.022,0],[.021,.02],[.017,.024]],20).pop();LIT('#ff9a3a',x,-.072,.003,.012)}for(let i=0;i<5;i++)key(-.095+i*.041,-.098,0,'#cfe4ff',.034,.022)});
  // switch rows
  const SW=[['ign','شغّل / طفّي الموتور','#ff5a4a'],['light','الأضوية','#8affa0'],['fog','ضو الضباب','#ffd36a'],['wip','المسّاحات','#cfe4ff'],['wash','رشّ مي','#8ad4ff'],['cabl','ضو القمرة','#ffe6b0']];face(.36,1.845,4.555,-.2,-.35,()=>{FLAT(g,'#1c1d20');rb(g,0,-.022,-.004,.33,.05,.014,.006);SW.forEach((s,i)=>key(-.135+i*.054,-.014,0,s[2],.046,.034))});
  SW.forEach((s,i)=>{const x=-.135+i*.054;H(s[0],s[1],.36-x*Math.cos(.2)*1,1.85,4.545+x*.2,.052,.06,.07,{sm:1})});
  face(.105,1.88,4.475,-.45,-.35,()=>{SHINY(g,'#c8231c');rb(g,0,-.018,.0,.045,.036,.016,.005);LIT('#fff',0,-.006,.012,.012)});H('haz','فلاشر الخطر',.105,1.88,4.47,.06,.06,.07,{sm:1});
  // parking brake and trailer valves: big knobs
  for(const[x,c,id,n]of[[-.02,'#e8c81e','park','فرام الوقوف'],[-.09,'#d8342a','coup','افصل / ركّب التريلا']]){SHINY(g,c);g.push().tr(x,1.78,4.505).ry(Math.PI-.3).rx(Math.PI/2-.3).lathe([[.012,-.02],[.012,.02],[.028,.024],[.03,.036],[.022,.044]],18).pop();H(id,n,x,1.78,4.485,.07,.08,.08,{sm:1})}
  /* centre console with drawers, cup holders, mug, magazine */
  {const P=[];const ys=[1.3,1.34,1.6,1.64];const out=[[-.36,4.66],[-.36,4.36],[-.3,4.24],[-.14,4.19],[.06,4.2],[.16,4.26],[.2,4.4],[.2,4.66]];g.col('#6d7179').mat(L.GRAIN,2);for(const[y,k]of[[1.3,.97],[1.5,1],[1.62,1.03],[1.66,1.0]])P.push(out.map(([x,z])=>[(x+.08)*k-.08,y,4.66+(z-4.66)*k]));patch(g,P,[-.08,1.5,4.6]);g.col('#52555d').mat(L.DIAM,3);const t=P[3];for(let i=0;i<t.length-1;i++)g.quad([-.08,1.66,4.62],t[i+1],t[i],t[i]);
    for(let k=0;k<2;k++){FLAT(g,'#2b2c31');rb(g,-.06,1.36+k*.13,4.186,.24,.1,.02,.008);SHINY(g,'#6d7177');rb(g,-.06,1.43+k*.13,4.172,.22,.016,.014,.005)}SHINY(g,'#2a6ab8');g.push().tr(.17,1.36,4.29).lathe([[.026,0],[.028,.1],[.012,.13],[.012,.15]],14).pop();
    FLAT(g,'#111214');for(const[x,z]of[[.09,4.33],[.0,4.27]])g.push().tr(x,1.661,z).lathe([[.047,0],[.045,.003],[.038,.001]],22).pop();}
  // steel thermos mug is separate; a road magazine and phone lie on the console
  g.push().tr(-.22,1.668,4.42).ry(.35);FLAT(g,'#e8e2d4');g.box(0,0,0,.2,.012,.27,'');g.col('#c8342a').box(0,.012,-.09,.19,.001,.06,'b');g.col('#2a5a8a').box(0,.012,.04,.19,.001,.17,'b');g.col('#e8b878').box(.02,.0125,.04,.07,.001,.1,'b');g.pop();
  // pedals
  for(const[x,w,h]of[[.44,.06,.2],[.62,.1,.1]]){SHINY(g,'#8a8d92');g.push().tr(x,1.36,4.78).rx(-.9);rb(g,0,0,0,w,h,.018,.008);FLAT(g,'#1a1b1d');for(let i=0;i<4;i++)g.box(0,h*(.15+i*.22),.012,w*.8,.012,.006,'');g.pop()}
  // steering column and stalks
  FLAT(g,'#484b53',L.GRAIN,2);g.rod([.62,1.9,4.5],[.62,1.62,4.76],.055,14,.075);for(const e of[-1,1]){FLAT(g,'#1c1d20');g.rod([.62+e*.04,1.93,4.5],[.62+e*.2,1.965,4.46],.009,7);rb(g,.62+e*.2,1.95,4.455,.04,.026,.02,.008)}H('ind','الغمّاز',.82,1.96,4.46,.1,.07,.08,{sm:1});H('ret','فرام الموتور',.42,1.96,4.46,.1,.07,.08,{sm:1});
  /* seats */
  for(const e of[1,-1]){const sx=.62*e;g.push().tr(sx,0,4.0);FLAT(g,'#34353b');rb(g,0,1.3,.02,.44,.09,.46,.02);for(let i=0;i<5;i++){g.col(i%2?'#1a1b1e':'#484b53').lathe([[.17-.0*i,1.39+i*.035],[.185,1.407+i*.035],[.17,1.425+i*.035]],18,{cap:0})}FLAT(g,'#52555e',L.GRAIN,2);rb(g,0,1.56,.02,.52,.1,.54,.04);
    g.col('#d8d8dc').mat(L.SEAT,2.2);rb(g,0,1.64,.03,.34,.13,.54,.05);for(const s of[-1,1]){g.col('#383940').mat(L.GRAIN,2);rb(g,s*.215,1.63,.03,.12,.17,.54,.05);g.col('#c8642a').mat(L.GRAIN,2);rb(g,s*.158,1.7,.03,.014,.085,.5,.006)}
    g.push().tr(0,1.7,-.24).rx(-.16);g.col('#383940').mat(L.GRAIN,2);rb(g,0,0,-.03,.5,.68,.13,.06);g.col('#d8d8dc').mat(L.SEAT,2.2);rb(g,0,.04,.035,.3,.6,.06,.03);for(const s of[-1,1]){g.col('#383940').mat(L.GRAIN,2);rb(g,s*.2,.06,.045,.11,.56,.1,.045);g.col('#c8642a');rb(g,s*.15,.08,.078,.012,.5,.012,.005)}g.col('#383940').mat(L.GRAIN,2);rb(g,0,.68,-.01,.28,.2,.1,.045);g.col('#c8642a');rb(g,0,.76,.041,.22,.012,.008,.003);g.pop();
    // folding armrests
    for(const s of[-1,1]){g.push().tr(s*.29,1.93,-.18).rx(.05);g.col('#4b4e56').mat(L.GRAIN,2);rb(g,0,-.03,.17,.065,.07,.36,.03);g.pop()}
    // belt
    FLAT(g,'#17181b');g.rod([e*.3,1.58,-.1],[e*.3,1.78,-.12],.016,6);g.col('#c8231c');rb(g,-e*.27,1.72,-.06,.03,.08,.05,.01);g.pop()}
  H('seatD','سوق',.62,1.95,3.95,.6,.7,.6,{seat:1});H('seatP','اقعد حدّ الشباك التاني',-.62,1.95,3.95,.6,.7,.6,{seat:1});
  /* passenger fold table with a snack, on the far wall */
  g.push().tr(-.98,1.86,4.38);g.col('#c9a474').mat(L.WALNUT,1.4);rb(g,0,0,0,.34,.022,.3,.008);SHINY(g,'#8d9196');g.rod([-.17,-.01,0],[-.17,-.3,.05],.012,6);g.em=100;g.col('#fff').mat(0).push().tr(.03,.023,.02).lathe([[.05,0],[.09,.012],[.092,.016]],24).pop();g.em=0;for(let i=0;i<5;i++){const a=i*1.26;g.col('#c98a3e').push().tr(.03+Math.cos(a)*.035,.036,.02+Math.sin(a)*.035).ry(a).sc(1.6,.7,1).sph(0,0,0,.02,8).pop()}g.pop();
  // A-pillar grab handles
  for(const e of[-1,1]){FLAT(g,'#31343a',L.GRAIN,2);g.rod([e*1.1,2.3,4.9],[e*1.085,2.36,4.85],.016,7).rod([e*1.085,2.36,4.85],[e*1.06,2.92,4.72],.02,8).rod([e*1.06,2.92,4.72],[e*1.08,2.98,4.76],.016,7)}
  /* door linings: dark top with switches, tan pocket */
  for(const[d,e]of[[dL,1],[dR,-1]]){const X=e*1.19,box=(y,h,z,l,w,c,la,s,b=.02)=>{d.col(c).mat(la,s);rb(d,X-e*w/2,y,z,w,h,l,b)};FLAT(d,DK,L.GRAIN,2);box(1.3,.8,4.18,1.34,.05,DK,L.GRAIN,2);box(2.02,.09,4.18,1.34,.085,'#565860',L.GRAIN,2,.03);box(1.66,.2,4.2,1.1,.07,'#8f9298',L.GRAIN,2,.03);
    // armrest console with window switches
    d.push().tr(X-e*.09,1.86,4.3).rx(.12);d.col('#4d5058').mat(L.GRAIN,2);rb(d,0,0,0,.13,.06,.62,.02);SHINY(d,'#2d3036');rb(d,0,.056,.1,.085,.01,.24,.004);for(let i=0;i<4;i++){FLAT(d,'#555962');rb(d,(i%2-.5)*.036,.064,.05+(i>>1)*.075,.028,.012,.05,.004);d.em=190;d.mat(0).col('#cfe4ff').box((i%2-.5)*.036,.076,.05+(i>>1)*.075,.006,.001,.014,'b');d.em=0}d.pop();SHINY(d,'#b4b8bd');rb(d,X-e*.075,1.96,3.82,.02,.03,.16,.008);
    d.col(CREAM).mat(L.GRAIN,2);rb(d,X-e*.075,1.36,4.2,.1,.24,.7,.04);FLAT(d,'#1c1d20');d.box(X-e*.075,1.59,4.2,.06,.012,.6,'');FLAT(d,'#1a1b1e');d.push().tr(X-e*.055,1.46,4.7).rz(e*Math.PI/2).lathe([[.075,0],[.07,.01]],22).pop();
    d.col(LG).mat(L.GRAIN,1.6);const S9=shell(.05,[3.06,3.16]),i0=e>0?2:NP-3,i1=e>0?7:NP-8;const a=S9[0][i0],b=S9[0][i1],c=S9[1][i1],f=S9[1][i0];d.rod([a[0],3.1,a[2]],[b[0],3.1,b[2]],.05,6);const lo=shell(.05,[2.12])[0],P0=lo[e>0?2:NP-3],P1=lo[e>0?3:NP-4],Q1=S9[0][e>0?3:NP-4];d.rod([P0[0],2.1,(P0[2]+P1[2])/2],[Q1[0],3.1,(a[2]+Q1[2])/2],.05,6);const M0=lo[e>0?6:NP-7],M1=S9[0][e>0?6:NP-7];d.rod([M0[0],2.1,M0[2]+.04],[M1[0],3.1,M1[2]+.04],.045,6)}
  H('winL','شباكك',1.1,1.94,4.36,.16,.1,.36,{sm:1});H('winR','شباك الراكب',-1.1,1.94,4.36,.16,.1,.36,{sm:1});H('exit','انزل من الكاميون',1.16,1.98,3.82,.12,.12,.26,{sm:1});
  return{g,dL,dR,hot,panel:{CX,CY,CZ,CA,CT}}}
/* cab lamps baked per vertex: room 0 = dome lamps, 1 = bunk lamps */
export function bakeCab(q){const p=q.attributes.position.array,n=q.attributes.normal.array,N=p.length/3,o=new Uint8Array(N*4);const D=[[.5,3.2,4.5],[-.5,3.2,4.5]],B=[[1,2.5,3.06],[-1,2.5,3.06],[0,2.95,3.3]];for(let i=0;i<N;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],a=n[i*4]/127,b=n[i*4+1]/127,c=n[i*4+2]/127;const bk=z<3.62,L2=bk?B:D;let s=.035;for(const l of L2){const dx=l[0]-x,dy=l[1]-y,dz=l[2]-z,d2=dx*dx+dy*dy+dz*dz,d=Math.sqrt(d2)+.01;const w=(a*dx+b*dy+c*dz)/d;s+=.42*Math.max(0,w*.85+.15)/(d2+.5)}s*=.55+.45*smooth(1.3,1.9,y);const v=Math.sqrt(Math.min(1,s))*255;o[i*4]=v;o[i*4+1]=v*.9;o[i*4+2]=v*.74;o[i*4+3]=bk?1:0}q.setAttribute('bl',new THREE.BufferAttribute(o,4,true));return q}

/* steering wheel, drawn facing +z */
function wheelIn(){const g=new Geo(2048);const R=.232,n=56;g.col('#38393f').mat(L.GRAIN,3);for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;g.rod([Math.cos(a)*R,Math.sin(a)*R,0],[Math.cos(b)*R,Math.sin(b)*R,0],.0165,9)}for(const a of[.12,Math.PI-.12,Math.PI+.85,TAU-.85]){const c=Math.cos(a),s=Math.sin(a);g.col('#52555d').mat(L.GRAIN,3);g.push().rz(a);rb(g,.15,-.022,-.012,.17,.044,.022,.009);g.pop();SHINY(g,'#9ca0a6');g.push().rz(a);rb(g,.18,-.01,.002,.09,.006,.01,.002);g.pop();g.em=0}
  g.col('#4c4f57').mat(L.GRAIN,3);{const P=[];const O=[[-.085,.05],[.085,.05],[.1,.01],[.075,-.07],[.045,-.1],[-.045,-.1],[-.075,-.07],[-.1,.01],[-.085,.05]];for(const[k,z]of[[1.06,-.025],[1.06,.008],[1,.02],[.6,.03],[.01,.032]])P.push(O.map(([x,y])=>[x*k,y*k,z]));patch(g,P,[0,0,-.4])}SHINY(g,'#cfd3d7');g.push().tr(0,-.0,.032).rx(Math.PI/2).lathe([[.026,0],[.024,.004]],24).pop();g.col('#2f6a4a').push().tr(0,.0,.036);for(let i=0;i<3;i++){const w=.013-.003*i,y=-.009+i*.007;g.quad([-w,y,0],[w,y,0],[0,y+.011,0],[0,y+.011,0])}g.pop();
  for(const e of[-1,1]){FLAT(g,'#2c2e34');g.push().tr(e*.135,.012,.012).rx(Math.PI/2).lathe([[.03,0],[.028,.008]],20).pop();for(let i=0;i<4;i++){g.em=190;g.mat(0).col('#e8eef4');const a=i*Math.PI/2;g.box(e*.135+Math.cos(a)*.017,.012+Math.sin(a)*.017-.002,.021,.004,.004,.001,'');g.em=0}}return g}

/* ---------------- box trailer; z=0 is the kingpin ---------------- */
export function trailerG(o={}){const g=new Geo(16384);const F=T.king,B=T.rear,W=T.tw,y0=1.24,y1=3.98;
  // frame
  for(const e of[-1,1]){FLAT(g,'#3a3c40');g.box(e*.5,.86,(F+B)/2-1.2,.1,.32,F-B-3.2,'');g.box(e*.5,1.08,F-1.2,.1,.14,2.2,'')}for(let z=B+.4;z<F-.3;z+=1.1)g.col('#45484d').box(0,1.1,z,2.4,.1,.08,'');FLAT(g,'#2a2b2e');g.box(0,1.17,0,1.5,.04,1.5,'');SHINY(g,'#8a8d92');g.push().tr(0,1.03,0).lathe([[.05,0],[.05,.05],[.032,.06],[.032,.14]],14).pop();
  // walls: ribbed silver sheet
  g.em=100;g.sl=2;g.col('#dfe3e6').mat(L.METAL,.62);for(const e of[-1,1]){const n=12;for(let i=0;i<n;i++){const a=lerp(B,F,i/n),b=lerp(B,F,(i+1)/n),x=e*W;const q=[[x,y0,e>0?b:a],[x,y0,e>0?a:b],[x,y1,e>0?a:b],[x,y1,e>0?b:a]];g.quad(...q,[a*.62,0,b*.62,.62*2.7],.8,1)}}g.quad([-W,y0,F],[W,y0,F],[W,y1,F],[-W,y1,F]);g.sl=0;g.col('#eef0f1').mat(L.METAL,.2);g.quad([-W,y1,F],[W,y1,F],[W,y1,B],[-W,y1,B]);FLAT(g,'#8d8f92');g.quad([W,y0,F],[-W,y0,F],[-W,y0,B],[W,y0,B]);
  // corner posts and rails
  SHINY(g,'#c4c8cc');for(const e of[-1,1]){g.box(e*(W-.01),y0-.08,(F+B)/2,.08,.14,F-B,'');g.box(e*(W-.02),y1-.1,(F+B)/2,.09,.13,F-B+.04,'');for(const z of[F-.03,B+.03])rb(g,e*(W-.03),y0-.05,z,.12,y1-y0+.08,.12,.03)}g.box(0,y1-.1,F,2.4,.13,.08,'');
  // reefer unit on the nose
  FLAT(g,'#e9ebec');g.em=100;rb(g,0,2.55,F+.2,1.7,1.25,.42,.06);g.em=0;FLAT(g,'#2a2c30');for(let i=0;i<9;i++)g.box(0,2.7+i*.075,F+.415,1.4,.035,.012,'');g.box(.55,3.45,F+.415,.3,.2,.012,'');
  // back doors: seams, lock bars, hinges, bumpers
  g.em=100;g.col('#dfe3e6').mat(L.METAL,.62);g.quad([W,y0,B],[-W,y0,B],[-W,y1,B],[W,y1,B]);FLAT(g,'#2a2b2e');g.box(0,y0,B-.006,.02,y1-y0,.012,'');SHINY(g,'#aeb3b8');for(const x of[-.95,-.35,.35,.95]){g.rod([x,y0,B-.03],[x,y1-.02,B-.03],.016,7);g.box(x,y0+.45,B-.04,.24,.035,.03,'');for(const y of[y0+.1,y0+1.3,y1-.2])g.box(x,y,B-.03,.08,.06,.05,'')}for(const e of[-1,1])for(let i=0;i<4;i++)g.box(e*(W-.03),y0+.25+i*.75,B-.02,.14,.07,.05,'');
  FLAT(g,'#1d1e21');g.box(0,.98,B+.02,2.5,.2,.14,'');for(const e of[-1,1]){rb(g,e*.9,1.0,B-.09,.14,.22,.1,.03);rb(g,e*.98,.62,B-.0,.52,.17,.09,.03)}g.em=100;g.col('#d8dbde').mat(0).box(0,.5,B+.06,2.3,.12,.08,'');g.em=0;for(const e of[-1,1])g.col('#3a3c40').box(e*.55,.5,B+.1,.08,.5,.08,'');g.col('#f4f4f0').box(0,.68,B-.05,.52,.11,.012,'');g.col('#26282c');for(let i=0;i<6;i++)g.box(.16-i*.062,.7,B-.058,.034,.06,.004,'');
  g.mat(L.HAZ,1.2).col('#fff');for(const e of[-1,1])g.box(e*.98,.5,B+.02,.3,.12,.01,'');
  // side skirts and under-ride bars
  for(const e of[-1,1]){SHINY(g,'#d0d4d8');for(const y of[.55,.82])g.box(e*1.2,y,-2.9,.04,.12,4.6,'');FLAT(g,'#3a3c40');for(const z of[-1,-2.9,-4.8])g.box(e*1.16,.55,z,.05,.62,.06,'')}
  // axles, mudflaps
  for(const z of[-1.31,0,1.31]){FLAT(g,'#303236');g.rod([-1,.51,T.axle+z],[1,.51,T.axle+z],.07,9);for(const e of[-1,1]){g.col('#1e1f22').push().tr(e*.55,.58,T.axle+z-.2).lathe([[.12,0],[.14,.06],[.12,.12],[.14,.18],[.1,.26]],14).pop();g.col('#2b2c30').box(e*1.05,1.06,T.axle+z,.4,.03,1.24,'')}}FLAT(g,'#232427');for(const e of[-1,1])g.box(e*1.05,.2,T.axle-2.0,.42,.86,.02,'');
  // spare wheel box
  FLAT(g,'#3b3d42');rb(g,-.9,.5,-5.2+.0,.5,.55,.5,.04);return g}
const legsG=()=>{const g=new Geo();for(const e of[-1,1]){SHINY(g,'#8d9196');g.box(e*.72,.3,0,.11,.85,.11,'');FLAT(g,'#3a3c40');g.box(e*.72,0,0,.3,.05,.3,'');g.box(e*.72,.05,0,.08,.3,.08,'')}FLAT(g,'#4a4d52');g.rod([-.72,.95,0],[.72,.95,0],.03,7);return g};

/* paint colour as a uniform so that it can be changed */
export function rigMat(paint){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});Object.assign(m.userData,{vdecl:'uniform vec3 uPaint;varying float vPt;\n',vcol:'vPt=lay.y==1.?1.:0.;if(lay.y==1.)vColor.rgb*=uPaint;',key:'rig'});patchUber(m);const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.uniforms.uPaint=paint;s.fragmentShader='varying float vPt;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>').replace('#include <lights_physical_fragment>','if(vPt>.5){roughnessFactor=.2;metalnessFactor=.28;}\n#include <lights_physical_fragment>')};m.customProgramCacheKey=()=>'rigm';return m}
export const PAINTS=[['أخضر أرز','#0f5a34'],['أزرق بحري','#0f4a78'],['أحمر نبيتي','#8a1420'],['فيروزي','#0f7a84'],['أسود','#16181c'],['أبيض','#e8eaec'],['برتقالي','#d8641a'],['فضي','#9aa2aa']];
const tex=(w,h)=>{const[c,x]=canv(w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return{c,x,t}};
export{tex};
const lampM=(c,k=0)=>{const m=new THREE.MeshBasicMaterial({color:c});m.c0=new THREE.Color(c);m.set=v=>m.color.copy(m.c0).multiplyScalar(v);m.set(k||.12);return m};
export function decal(name,sub,w=1024,h=256,bg=null,fg='#0f4a30'){const q=tex(w,h),x=q.x;if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}x.fillStyle=fg;const s=h/256;x.save();x.translate(w-130*s,h*.5);for(let i=0;i<4;i++){const a=(104-i*22)*s,y=(62-i*42)*s;x.beginPath();x.moveTo(-a,y);x.quadraticCurveTo(-a*.4,y-10*s,0,y-54*s);x.quadraticCurveTo(a*.4,y-10*s,a,y);x.quadraticCurveTo(0,y+16*s,-a,y);x.fill()}x.fillRect(-9*s,62*s,18*s,34*s);x.restore();x.textAlign='right';x.direction='rtl';x.textBaseline='middle';let f=96;do x.font=`800 ${f*s}px Tajawal,"Geeza Pro",Tahoma,sans-serif`;while(x.measureText(name).width>w-290*s&&(f-=4)>24);x.fillText(name,w-260*s,h*(sub?.4:.52));if(sub){x.font=`500 ${44*s}px Tajawal,Tahoma,sans-serif`;x.globalAlpha=.85;x.fillText(sub,w-260*s,h*.74)}return q.t}

/* ---------------- the assembled model ---------------- */
let GX=null;const geos=()=>GX||(GX=(()=>{const b=body();return{ch:chassis().build(),bd:b.g.build(),dL:b.dL.build(),dR:b.dR.build(),gl:b.gl.build(),wL:b.wL.build(),wR:b.wR.build(),wf:wheelG(0).build(),wr:wheelG(1,.29).build(),wt:wheelG(0,.36).build(),tr:trailerG().build(),lg:legsG().build()}})());
const M=(g,m,cast=true)=>{const q=new THREE.Mesh(g,m);q.castShadow=cast;q.receiveShadow=true;return q};
const lens=(par,m,L2)=>{const g=new Geo();for(const f of L2)f(g);const q=new THREE.Mesh(g.build(),m);par.add(q);return q};
const disc=(x,y,z,r,back)=>g=>{g.push().tr(x,y,z).rx(back?-Math.PI/2:Math.PI/2).lathe([[r,0],[r*.96,.004],[.001,.006]],18,{cap:0}).pop()},bx=(x,y,z,w,h,d)=>g=>rb(g,x,y,z,w,h,d,Math.min(w,h,d)*.3);
export class Tractor{constructor(mat,full){const X=geos();this.g=new THREE.Group();this.cab=new THREE.Group();this.g.add(M(X.ch,mat),this.cab);this.cab.add(M(X.bd,mat));this.wh=[];for(const[x,z,f]of[[1.06,T.wb,1],[-1.06,T.wb,1],[.92,0,0],[-.92,0,0]]){const s=new THREE.Group(),q=M(f?X.wf:X.wr,mat);s.position.set(x,T.r,z);if(x<0)q.rotation.y=Math.PI;const sp=new THREE.Group();sp.add(q);s.add(sp);s.sp=sp;this.g.add(s);this.wh.push(s)}
    this.lm={head:lampM('#fff4dc'),drl:lampM('#ffffff'),fog:lampM('#ffe9b0'),top:lampM('#fff4dc'),mark:lampM('#ffb03a'),indL:lampM('#ff8a1a'),indR:lampM('#ff8a1a'),tail:lampM('#ff2a1e'),brake:lampM('#ff2a1e'),rev:lampM('#ffffff')};const c=this.cab,l=this.lm;
    lens(c,l.head,[-1,1].flatMap(e=>[disc(e*.84,.9,5.298,.062),disc(e*1.0,.9,5.29,.062)]));lens(c,l.drl,[-1,1].map(e=>bx(e*.95,.765,5.27,.44,.022,.04)));lens(c,l.fog,[-1,1].map(e=>disc(e*.78,.5,5.297,.048)));lens(c,l.top,[0,1,2,3].map(i=>disc(-.66+i*.44,3.8,4.452,.082)));lens(c,l.mark,[...[-.9,-.45,0,.45,.9].map(x=>bx(x,3.245,5.09+.1*Math.cos(x*1.25)-.0,.08,.028,.02))]);lens(c,l.indL,[bx(1.18,.92,5.15,.06,.1,.12),bx(1.262,1.0,4.42,.02,.05,.09)]);lens(c,l.indR,[bx(-1.18,.92,5.15,.06,.1,.12),bx(-1.262,1.0,4.42,.02,.05,.09)]);
    lens(this.g,l.tail,[-1,1].map(e=>bx(e*.96,.6,-1.098,.2,.17,.014)));lens(this.g,l.brake,[-1,1].map(e=>bx(e*.8,.6,-1.098,.1,.17,.014)));lens(this.g,l.rev,[-1,1].map(e=>bx(e*.66,.6,-1.098,.06,.17,.014)));lens(this.g,l.indL,[bx(1.09,.6,-1.098,.05,.17,.014)]);lens(this.g,l.indR,[bx(-1.09,.6,-1.098,.05,.17,.014)]);
    const bt=decal('أرز ٥٠٠','',512,96,null,'#14161a');const bp=new THREE.Mesh(new THREE.PlaneGeometry(.58,.1),new THREE.MeshStandardMaterial({map:bt,transparent:true,roughness:.3}));bp.position.set(0,2.08,5.257);c.add(bp);
    this.dm=new THREE.MeshStandardMaterial({transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2});this.dc=[1,-1].map(e=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(.92,.23),this.dm);p.position.set(e*1.259,1.6,4.12);p.rotation.y=e*Math.PI/2;return p});
    // doors hang on the front pillar
    this.dr=[1,-1].map((e,i)=>{const h=new THREE.Group(),o=new THREE.Group();h.position.set(e*1.24,0,4.88);o.position.set(-e*1.24,0,-4.88);h.add(o);o.add(M(i?X.dR:X.dL,mat),this.dc[i]);c.add(h);h.o=o;h.e=e;return h});
    this.gm=new THREE.MeshStandardMaterial({color:'#9fb8c0',transparent:true,opacity:full?.1:.8,roughness:.03,metalness:.6,side:THREE.DoubleSide,depthWrite:false});if(!full)this.gm.color.set('#1a2226');this.ws=new THREE.Mesh(X.gl,this.gm);c.add(this.ws);this.wn=[X.wL,X.wR].map((q,i)=>{const m=new THREE.Mesh(q,this.gm);this.dr[i].o.add(m);return m});for(const m of[this.ws,...this.wn])m.renderOrder=9}
  name(t){this.dm.map=t;this.dm.needsUpdate=true}}
export class Trailer{constructor(mat){const X=geos();this.g=new THREE.Group();this.g.add(M(X.tr,mat));this.wh=[];for(const z of[-1.31,0,1.31])for(const e of[-1,1]){const q=M(X.wt,mat);const s=new THREE.Group();s.position.set(e*1.05,T.r,T.axle+z);if(e<0)q.rotation.y=Math.PI;const sp=new THREE.Group();sp.add(q);s.add(sp);s.sp=sp;this.g.add(s);this.wh.push(s)}this.legs=M(X.lg,mat);this.legs.position.set(0,0,-2.3);this.g.add(this.legs);
    this.lm={tail:lampM('#ff2a1e'),brake:lampM('#ff2a1e'),indL:lampM('#ff8a1a'),indR:lampM('#ff8a1a'),rev:lampM('#ffffff'),mark:lampM('#ffb03a')};const l=this.lm,B=T.rear;lens(this.g,l.tail,[-1,1].flatMap(e=>[bx(e*1.1,.65,B-.05,.2,.11,.014),bx(e*1.18,3.84,B-.035,.1,.05,.02)]));lens(this.g,l.brake,[-1,1].map(e=>bx(e*.93,.65,B-.05,.12,.11,.014)));lens(this.g,l.rev,[-1,1].map(e=>bx(e*.77,.65,B-.05,.05,.11,.014)));lens(this.g,l.indL,[bx(.84,.65,B-.05,.05,.11,.014)]);lens(this.g,l.indR,[bx(-.84,.65,B-.05,.05,.11,.014)]);lens(this.g,l.mark,[-1,1].flatMap(e=>[.5,-2,-4.5,-9.5,-11.6].map(z=>bx(e*1.29,1.17,z,.012,.04,.1))));
    this.dm=new THREE.MeshStandardMaterial({transparent:true,roughness:.45,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});for(const e of[1,-1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(7.6,1.9),this.dm);p.position.set(e*1.281,2.66,-5.2);p.rotation.y=e*Math.PI/2;this.g.add(p)}const p=new THREE.Mesh(new THREE.PlaneGeometry(2.0,.5),this.dm);p.position.set(0,3.3,B-.052);p.rotation.y=Math.PI;this.g.add(p)}
  name(t){this.dm.map=t;this.dm.needsUpdate=true}}
/* everything inside the player's own cab */
export class Cabin{constructor(t){const D=inside();this.hot=D.hot;this.uL={value:new Float32Array(12)};this.uI={value:.55};const m=this.mat=aptMat({},this.uL,this.uI,99);const mk=(g,p)=>{const q=M(bakeCab(g.build()),m);p.add(q);return q};this.g=new THREE.Group();t.cab.add(this.g);mk(D.g,this.g);mk(D.dL,t.dr[0].o);mk(D.dR,t.dr[1].o);
    const piv=(g,x,y,z,yaw,tilt)=>{const q=new THREE.Group();q.position.set(x,y,z);q.rotation.set(tilt,Math.PI+yaw,0,'YXZ');g.add(q);return q};
    const sw=piv(this.g,.62,1.945,4.44,0,-.78);this.sw=new THREE.Group();sw.add(this.sw);{const q=wheelIn().build(),n=q.attributes.position.count,b=new Uint8Array(n*4);for(let i=0;i<n;i++)b.set([120,108,88,0],i*4);q.setAttribute('bl',new THREE.BufferAttribute(b,4,true));this.sw.add(M(q,m))}
    const scr=(w,h,cw,ch,x,y,z,yaw,tilt,zz=.008)=>{const q=tex(cw,ch),p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:q.t}));const o=piv(this.g,x,y,z,yaw,tilt);p.position.z=zz;o.add(p);q.m=p.material;return q};this.gau=scr(.575,.212,1024,376,.62,2.005,4.722,0,-.12,.0135);const P=D.panel;this.nav=scr(.21,.124,512,302,P.CX-.0,P.CY+.0,P.CZ,P.CA,P.CT,.0155);this.nav.m.map&&0;this.nav.o=1;
    // shift the nav screen left to sit in its frame
    this.g.children[this.g.children.length-1].children[0].position.set(-.02,.026,.0155);
    // tablet on an arm
    const tb=piv(this.g,-.12,1.8,4.36,-.5,-.2);{const g=new Geo();SHINY(g,'#d8dbdf');rb(g,0,-.085,-.006,.25,.17,.01,.006);FLAT(g,'#0a0b0d');g.box(0,-.079,.0045,.238,.158,.001,'');SHINY(g,'#5a5d63');g.rod([0,-.0,-.006],[0,-.06,-.09],.01,8);mk(g,tb);const q=this.tab=tex(512,340);const p=new THREE.Mesh(new THREE.PlaneGeometry(.226,.15),new THREE.MeshBasicMaterial({map:q.t}));p.position.z=.0065;tb.add(p)}this.hot.push({id:'tab',n:'الخريطة والطلبيات',x:-.12,y:1.8,z:4.35,w:.24,h:.18,d:.16},{id:'nav',n:'الراديو والملاحة',x:.2,y:2.0,z:4.5,w:.2,h:.13,d:.1},{id:'horn',n:'زمّور',x:.62,y:1.945,z:4.42,w:.16,h:.12,d:.14});
    // steel mug
    {const g=new Geo();SHINY(g,'#cfd2d6');g.lathe([[.034,0],[.036,.01],[.042,.1],[.042,.105]],24);g.col('#5a5d62').lathe([[.0425,.03],[.0432,.06]],24,{cap:0});g.col('#1f2024').lathe([[.044,.105],[.044,.12],[.036,.13],[.001,.132]],24,{cap:0});g.push().tr(.045,.055,0);for(let i=0;i<8;i++){const a=-1.35+i*.34,b=a+.34;g.rod([Math.cos(a)*.03,Math.sin(a)*.034,0],[Math.cos(b)*.03,Math.sin(b)*.034,0],.006,6)}g.pop();const q=this.mug=new THREE.Group();q.position.set(.09,1.655,4.33);q.rotation.y=-.6;mk(g,q);this.g.add(q);this.hot.push({id:'mug',n:'اشرب قهوة',x:.09,y:1.72,z:4.33,w:.12,h:.16,d:.12})}
    // sun visors
    this.vis=[.6,-.6].map(x=>{const v=new THREE.Group();v.position.set(x,3.235,4.78);const g=new Geo();FLAT(g,'#b4b0a6',L.GRAIN,2);rb(g,0,-.21,0,.78,.2,.022,.01);SHINY(g,'#8d9196');g.rod([-.4,0,0],[.4,0,0],.008,6);mk(g,v);v.rotation.x=1.35;this.g.add(v);return v});this.hot.push({id:'visor',n:'حاجب الشمس',x:.6,y:3.16,z:4.7,w:.8,h:.14,d:.2});
    // curtains round the bunk: two halves that slide to the middle
    this.cur=[1,-1].map(e=>{const c=new THREE.Group();const g=new Geo();for(let i=0;i<14;i++){g.col('#5c4a42',i%2?.82:1).mat(L.PLASTER,2);const x=i*.08,d=(i%2?-.03:.03);g.quad([x,1.88,d],[x+.08,1.88,-d],[x+.08,YU-.05,-d],[x,YU-.05,d]);g.quad([x+.08,1.88,-d],[x,1.88,d],[x,YU-.05,d],[x+.08,YU-.05,-d])}c.position.set(e*1.15,0,3.66);mk(g,c);if(e>0)c.rotation.y=Math.PI;c.scale.x=.2;this.g.add(c);return c});this.hot.push({id:'curt',n:'البرداية',x:1.05,y:2.7,z:3.66,w:.24,h:1.2,d:.16},{id:'curt',n:'البرداية',x:-1.05,y:2.7,z:3.66,w:.24,h:1.2,d:.16});
    // air freshener swinging from the mirror rail
    {const g=new Geo();g.col('#1f7a44').mat(0);for(const s of[1,-1])for(let i=0;i<3;i++){const w=.034-.008*i,y=-.11+i*.022;s>0?g.quad([-w,y,.002],[w,y,.002],[0,y+.036,.002],[0,y+.036,.002]):g.quad([w,y,-.002],[-w,y,-.002],[0,y+.036,-.002],[0,y+.036,-.002])}g.col('#ddd').rod([0,-.03,0],[0,0,0],.0012,4);const q=this.fr=new THREE.Group();q.position.set(.0,3.22,4.83);mk(g,q);this.g.add(q)}
    // wipers: two arms from under the screen
    const bk=new THREE.MeshStandardMaterial({color:'#0c0d0f',roughness:.5});this.wip=[.62,-.42].map(x=>{const p=new THREE.Group();p.position.set(x,2.17,5.262);p.rotation.x=-.24;const w=new THREE.Group();p.add(w);const g=new Geo();g.mat(0).rod([0,0,.02],[.45,.0,.03],.011,6,.007);g.box(.52,-.009,.012,.82,.016,.018,'');g.box(.52,.0,.026,.6,.008,.012,'');g.sph(0,0,.015,.026,8);const q=new THREE.Mesh(g.build(),bk);w.add(q);t.cab.add(p);w.rotation.z=.04;return w});
    // rain film on the glass: drawn on a canvas that the blades wipe clean
    this.wet=tex(512,256);const wp=[2.2,2.5,2.8,3.06,3.24].map(y=>plan(y,.004).slice(W0,W1+1).map(([x,z])=>[x,y,z]));const wg=new THREE.BufferGeometry(),pp=[],uu=[],ii=[],I=wp[0].length;wp.forEach(r=>r.forEach(q=>{pp.push(...q);uu.push((1.2-q[0])/2.4,(q[1]-2.2)/1.04)}));for(let j=0;j<4;j++)for(let i=0;i<I-1;i++){const a=j*I+i;ii.push(a,a+1,a+I,a+1,a+I+1,a+I)}wg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));wg.setAttribute('uv',new THREE.Float32BufferAttribute(uu,2));wg.setIndex(ii);this.wetM=new THREE.Mesh(wg,new THREE.MeshBasicMaterial({map:this.wet.t,transparent:true,depthWrite:false,side:THREE.DoubleSide,color:'#dfe8ee'}));this.wetM.renderOrder=10;this.wetM.visible=false;t.cab.add(this.wetM);
    // door mirrors that show what is behind
    this.mir=[1,-1].map(e=>{const rt=new THREE.WebGLRenderTarget(200,640,{type:THREE.HalfFloatType,samples:2});const g=new THREE.PlaneGeometry(.262,.84);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setX(i,1-u.getX(i));const q=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:rt.texture,color:'#d8dde0'}));q.position.set(e*(1.52-.0705*Math.sin(.4)),2.66,4.9-.0705*Math.cos(.4));q.rotation.y=Math.PI+e*.4;t.cab.add(q);return{rt,q,e}})}
}
