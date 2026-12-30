// The land: heights, rivers, roads (bridges, viaduct, tunnel), terrain mesh, sea, sky
import {THREE,L,U,lerp,clamp,smooth,TAU,rng,noise,fbm,ridge,Geo,canv,patchUber,HLD} from './core.js';
export const S=6000,HS=3000,N=600,CS=10,W1=N+1;
export const H=new Float32Array(W1*W1),H0=new Float32Array(W1*W1); // H0 = land before tunnel trenches
const idx=(i,j)=>j*W1+i;
export function sample(A,x,z){let u=(x+HS)/CS,v=(z+HS)/CS;u=clamp(u,0,N-.001);v=clamp(v,0,N-.001);const i=u|0,j=v|0;u-=i;v-=j;const a=A[idx(i,j)],b=A[idx(i+1,j)],c=A[idx(i,j+1)],d=A[idx(i+1,j+1)];return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
/* land that lies far out at sea (the Italian island) answers for itself */
export const EXT={on:0,h:null,occ:null};const far=x=>x<-6000&&EXT.on;
/* and so does the mountain island, just west of the paper map */
export const EX2={on:0,h:null,g:null};
export const heightAt=(x,z)=>x<-3000?(far(x)?EXT.h(x,z):EX2.on&&x>-6000?EX2.h(x,z):-34):sample(H,x,z);
export const coast=z=>-2080+130*Math.sin(z/520+.6)+50*Math.sin(z/190+1)+(z<-2300?(z+2300)*.3:0);

export const CITY={x:-1350,z:-50,name:'المنارة'};
export const PLACES=[
 {id:'city',n:'مدينة المنارة',x:-1350,z:-50,r:900,big:3,pop:412000,d:'المدينة المركزية: مرفأ ومطار وأبراج وكورنيش'},
 {id:'v1',n:'عين الزيتون',x:330,z:-1500,r:270,big:2,pop:4200,d:'ضيعة الزيتون والمعاصر، بيوت حجر وقرميد'},
 {id:'v2',n:'كفر الكروم',x:780,z:-190,r:270,big:2,pop:5100,d:'كروم عنب وشجر فواكه على طول النهر'},
 {id:'v3',n:'بيدر القمح',x:160,z:1420,r:290,big:2,pop:6300,d:'سهل القمح والمشاريع الزراعية الكبيرة'},
 {id:'v4',n:'نبع الريحان',x:1330,z:960,r:260,big:2,pop:3800,d:'ضيعة النهر والمواشي والبساتين'},
 {id:'s1',n:'السنديانة',x:1330,z:-1330,r:130,big:1,pop:640,d:'ضيعة صغيرة بين السنديان'},
 {id:'s2',n:'حارة الراعي',x:1480,z:1980,r:130,big:1,pop:520,d:'ضيعة الرعيان وقطعان الغنم'},
 {id:'s3',n:'وادي الجوز',x:-330,z:2350,r:130,big:1,pop:710,d:'ضيعة هادية بين الجوز والتين'},
 {id:'s4',n:'عين التينة',x:-380,z:-2380,r:130,big:1,pop:580,d:'ضيعة صغيرة فوق البحر'},
 {id:'mt',n:'جبل الأرز',x:2130,z:-420,r:230,big:1,pop:300,d:'منتجع جبلي: تلفريك وشاليهات وبحيرة وتلج'},
];
export const place=id=>PLACES.find(p=>p.id==id);
export const CABIN={x:1655,y:0,z:-95};
export const FACT={x:-770,z:1738,hw:116,hl:98,y:0};
export const LAKE={x:2030,z:-640,r:95,y:0};
export const PORT={x0:-2290,x1:-1890,z0:-1560,z1:-1130,y:3.4};
export const AIR={x:-1500,z:1830,hw:240,hl:610,y:7};

function crv(pts,closed=false,step=5){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),closed,'centripetal');const n=Math.max(2,Math.round(c.getLength()/step));return c.getSpacedPoints(n).map(p=>[p.x,p.z])}
export const rivers=[
 {w:9,pts:[[2560,-1120],[2300,-960],[2030,-740],[1780,-830],[1560,-760],[1250,-660],[1010,-560],[760,-480],[420,-560],[60,-690],[-300,-640],[-700,-560],[-1050,-600],[-1400,-540],[-1760,-610],[-2080,-600],[-2400,-620]]},
 {w:8,pts:[[2620,640],[2250,760],[1900,700],[1600,820],[1400,1090],[1100,1190],[760,1080],[420,960],[60,900],[-320,980],[-700,1060],[-1150,1080],[-1700,1105],[-2080,1120],[-2420,1120]]}];
const T={hw:{w:19,rank:5},av:{w:15,rank:4},st:{w:10,rank:3},rd:{w:9,rank:3},pv:{w:7.5,rank:2},dw:{w:7,rank:1},dn:{w:3.8,rank:0}};
export const RT=T;
export let roads=[];const R=(t,pts,o={})=>roads.push({t,w:T[t].w,pts:crv(pts,o.closed),closed:!!o.closed,...o});
function defineRoads(){
  // highways
  R('hw',[[-1010,-2660],[-1080,-2480],[-1130,-2100],[-1090,-1700],[-930,-1200],[-720,-800],[-640,-400],[-630,0],[-660,400],[-760,800],[-900,1250],[-960,1700],[-930,2150],[-880,2420],[-860,2640]],{via:[-360,420,8.5],tun:[-1125,-1950,330],n:'الأوتوستراد الساحلي'});
  R('av',[[-880,-70],[-640,-110],[-380,-90],[-120,-130],[160,-250],[430,-270],[640,-215]],{n:'طريق الجبل'});
  R('rd',[[640,-215],[800,-180],[980,-240],[1200,-330],[1400,-300],[1560,-180],[1700,-240],[1720,-400],[1830,-460],[1920,-340],[2010,-300],[2090,-400],[2130,-430]]);
  R('rd',[[-1000,-1420],[-800,-1480],[-500,-1420],[-200,-1520],[100,-1480],[330,-1500]]);
  R('rd',[[330,-1500],[520,-1330],[560,-1080],[700,-860],[660,-600],[720,-400],[780,-190]]);
  R('rd',[[330,-1500],[620,-1620],[900,-1520],[1120,-1380],[1330,-1330]]);
  R('rd',[[780,-190],[760,60],[880,320],[1010,560],[1200,760],[1330,960]]);
  R('rd',[[1330,960],[1120,980],[820,1230],[520,1330],[160,1420]]);
  R('rd',[[160,1420],[-160,1470],[-480,1380],[-760,1330],[-920,1330]]);
  R('rd',[[1330,960],[1500,1200],[1430,1500],[1540,1750],[1480,1980]]);
  R('rd',[[160,1420],[40,1700],[-160,1900],[-180,2150],[-330,2350]]);
  R('rd',[[-330,2350],[-560,2420],[-740,2330],[-880,2330]]);
  R('rd',[[-1100,-2300],[-820,-2330],[-560,-2300],[-380,-2380]]);
  R('rd',[[-930,1640],[-1080,1680],[-1200,1700],[-1255,1760]],{n:'طريق المطار'});
  R('rd',[[-1290,-880],[-1500,-960],[-1700,-1110],[-1860,-1200]],{n:'طريق المرفأ'});
  R('rd',[[-958,1756],[-938,1757],[-915,1757],[-884,1757]],{fac:1});
  // city
  const C=CITY,ell=(r,a)=>[C.x+Math.cos(a)*r*(1+.05*Math.sin(a*3+r*.01)),C.z+Math.sin(a)*r*1.3*(1+.05*Math.sin(a*2+r*.013))];
  for(const[r,t]of[[165,'st'],[310,'av'],[455,'st']]){const p=[];for(let i=0;i<20;i++)p.push(ell(r,i/20*TAU));R(t,p,{closed:true,city:1})}
  const co=[];for(let z=-1010;z<=930;z+=97)co.push([coast(z)+78,z]);
  const east=[];for(let i=0;i<=12;i++){const a=lerp(1.32,-1.32,i/12);east.push([C.x+80+Math.cos(a)*545,C.z+Math.sin(a)*845])}
  R('av',[...co,[-1800,955],[-1560,945],...east,[-1500,-965],[-1720,-1040]],{closed:true,city:1,n:'الكورنيش'});
  const A=[.02,.72,1.45,2.25,3.1,3.95,4.75,5.55];A.forEach((a0,k)=>{const p=[];const W=Math.cos(a0)<-.3;for(let r=40;r<=600;r+=70){const a=a0+.2*Math.sin(r/170+k)-.2*Math.sin(40/170+k);p.push(ell(r,a))}
    const l=p[p.length-1];if(Math.cos(a0)<-.3){while(p.length&&p[p.length-1][0]<coast(p[p.length-1][1])+130)p.pop();const q=p[p.length-1];p.push([coast(q[1]+(q[1]-C.z)*.12)+78,q[1]+(q[1]-C.z)*.12])}else if(k==0){p.length=7;p.push([-880,-70])}
    R(k%2?'st':'av',p,{city:1,rad:1})});
  R('av',[[-880,-70],[-800,-300],[-760,-560],[-790,-830],[-900,-1110]],{city:1});R('av',[[-880,-70],[-800,180],[-760,480],[-800,760],[-850,1060]],{city:1});
  // villages: a winding main street, lanes and dirt tracks to the land
  for(const p of PLACES){if(p.id=='city')continue;const r=rng(p.x*7+p.z*3+11),B=p.r;const a0=r()*TAU;
    if(p.id=='mt'){R('pv',[[2130,-430],[2200,-500],[2160,-580],[2090,-560],[2060,-480],[2130,-430]]);R('rd',[[2200,-500],[2300,-420],[2290,-300],[2200,-230]]);continue}
    const ringp=[];const m=9;for(let i=0;i<m;i++){const a=a0+i/m*TAU,q=B*(.4+r()*.2);ringp.push([p.x+Math.cos(a)*q,p.z+Math.sin(a)*q])}R(p.big>1?'pv':'dw',ringp,{closed:true,vil:p.id});
    const k=p.big>1?7:4;for(let i=0;i<k;i++){const a=a0+(i+.5)/k*TAU,b=[];let q=p.big>1?22:16,A2=a;for(;q<B*(1.05+r()*.35);q+=B*.2){A2+=r.r(-.2,.2);b.push([p.x+Math.cos(A2)*q,p.z+Math.sin(A2)*q])}R(i%3==0?'pv':i%3==1?'dw':'dn',b,{vil:p.id})}
    if(p.big>1){const o=[];for(let i=0;i<11;i++){const a=a0+.3+i/11*TAU,q=B*(.82+r()*.22);o.push([p.x+Math.cos(a)*q,p.z+Math.sin(a)*q])}R('dw',o,{closed:true,vil:p.id})}}
  // long dirt tracks through the farmland
  R('dw',[[-120,-130],[-200,150],[-120,420],[40,640],[60,900],[120,1150],[160,1420]]);R('dn',[[330,-1500],[100,-1250],[-80,-960],[-60,-690],[-120,-400],[-120,-130]]);
  R('dw',[[780,-190],[540,80],[420,360],[430,700],[420,960],[520,1330]]);R('dn',[[1330,-1330],[1500,-1100],[1560,-760],[1500,-500],[1400,-300]]);R('dn',[[1480,1980],[1100,2050],[700,2150],[300,2050],[160,1700],[160,1420]]);
  R('dn',[[-380,-2380],[-100,-2150],[150,-1900],[330,-1500]]);R('dn',[[1330,960],[1700,1050],[1900,900],[1880,700]]);
}
export const rounds=[];
function roundabout(x,z,r,o={}){const out=[];for(const q of roads){let cur=[],hit=false;const segs=[];for(const p of q.pts){const d=Math.hypot(p[0]-x,p[1]-z);if(d<r){hit=true;if(cur.length)segs.push(cur);cur=[]}else cur.push(p)}if(cur.length)segs.push(cur);
    if(!hit){out.push(q);continue}if(q.closed&&segs.length>1){const l=segs.pop();segs[0]=[...l,...segs[0]]}
    for(const s of segs)if(s.length>3){for(const e of[0,s.length-1]){const p=s[e],d=Math.hypot(p[0]-x,p[1]-z);if(d<r+7){const n=[x+(p[0]-x)/d*r,z+(p[1]-z)/d*r];e?s.push(n):s.unshift(n)}}out.push({...q,pts:s,closed:false})}}
  roads=out;const p=[];for(let i=0;i<=Math.round(TAU*r/5);i++){const a=-i/Math.round(TAU*r/5)*TAU;p.push([x+Math.cos(a)*r,z+Math.sin(a)*r])}if(o.v)roads.push({t:'pv',w:7,pts:p,closed:true,oneway:1,rb:1,vil:1});else{roads.push({t:'st',w:11,pts:p,closed:true,oneway:1,city:1,rb:1});rounds.push({x,z,r:r-5.5,...o})}}

function stamp(pts,rad,cb,closed){const best=new Map();for(let s=0;s<pts.length-1;s++){const[a,b]=pts[s],[c,d]=pts[s+1];const i0=Math.max(0,Math.floor((Math.min(a,c)-rad+HS)/CS)),i1=Math.min(N,Math.ceil((Math.max(a,c)+rad+HS)/CS)),j0=Math.max(0,Math.floor((Math.min(b,d)-rad+HS)/CS)),j1=Math.min(N,Math.ceil((Math.max(b,d)+rad+HS)/CS));const dx=c-a,dz=d-b,l=dx*dx+dz*dz||1;
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i*CS-HS,z=j*CS-HS,t=clamp(((x-a)*dx+(z-b)*dz)/l),q=Math.hypot(x-a-dx*t,z-b-dz*t);if(q<rad){const k=idx(i,j),o=best.get(k);if(!o||q<o[0])best.set(k,[q,s+t])}}}for(const[k,[q,s]]of best)cb(k,q,s)}

/* occupancy raster, 4 m cells */
export const ON=1500,OCC=new Uint8Array(ON*ON);const oi=(x,z)=>{const i=((x+HS)/4)|0,j=((z+HS)/4)|0;return i<0||j<0||i>=ON||j>=ON?-1:j*ON+i};
export const occ=(x,z)=>{if(x<-6000&&EXT.on)return EXT.occ(x,z);const k=oi(x,z);return k<0?9:OCC[k]};
export function occRect(x,z,w,d,ry,v,m=0){const c=Math.cos(ry),s=Math.sin(ry);for(let a=-w/2-m;a<=w/2+m;a+=3)for(let b=-d/2-m;b<=d/2+m;b+=3){const k=oi(x+a*c+b*s,z-a*s+b*c);if(k>=0)OCC[k]=v}}
export function freeRect(x,z,w,d,ry,m=0){const c=Math.cos(ry),s=Math.sin(ry);for(let a=-w/2-m;a<=w/2+m+.1;a+=Math.min(3,(w+2*m)/2))for(let b=-d/2-m;b<=d/2+m+.1;b+=Math.min(3,(d+2*m)/2))if(occ(x+a*c+b*s,z-a*s+b*c))return false;return true}
/* crops raster (same grid): 0 none 1 grass 2 wheat 3 stubble 4 vegetables 5 dry grass 6 lavender */
export const CROP=new Uint8Array(ON*ON);

export const decks=[];// walkable surfaces: {x,z,ry,hw,hd,y0,y1}
const DH=new Map();const dk=(x,z)=>((x+HS)/20|0)*1000+((z+HS)/20|0);
export function addDeck(x,z,ry,w,d,y0,y1=y0){const o={x,z,c:Math.cos(ry),s:Math.sin(ry),hw:w/2,hd:d/2,y0,y1};decks.push(o);const R=Math.hypot(w,d)/2;for(let a=x-R;a<=x+R+19;a+=20)for(let b=z-R;b<=z+R+19;b+=20){const k=dk(a,b);let q=DH.get(k);if(!q)DH.set(k,q=[]);if(!q.includes(o))q.push(o)}return o}
export function removeDecks(set){for(const o of set)for(const q of DH.values()){const i=q.indexOf(o);if(i>=0)q.splice(i,1)}}
export const lid=new Uint8Array(N*N);
export function groundAt(x,z,y=1e9,step=.7){let g=heightAt(x,z);if(x>=-3000){const ci=((x+HS)/CS)|0,cj=((z+HS)/CS)|0;if(lid[cj*N+ci]){const t=sample(H0,x,z);if(y+step>=t-1&&t>g)g=t}}
  const q=DH.get(dk(x,z));if(q)for(const o of q){const dx=x-o.x,dz=z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c;if(Math.abs(u)<=o.hw&&Math.abs(v)<=o.hd){const h=lerp(o.y0,o.y1,(v+o.hd)/(2*o.hd));if(h>g&&h<=y+step)g=h}}if(EX2.on&&x<-3000&&x>-6000)g=EX2.g(x,z,y,step,g);return g}

export function buildLand(){
  defineRoads();roundabout(CITY.x,CITY.z,46,{main:1});
  const r3=[[CITY.x+310,CITY.z+5],[CITY.x-20,CITY.z-400],[CITY.x+45,CITY.z+395],[CITY.x-300,CITY.z-20]];
  for(const[x,z]of r3){let b=null,bd=1e9;for(const q of roads)if(q.city&&!q.rb)for(const p of q.pts){const d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;b=p}}// snap to nearest crossing
    let c=null,cd=1e9;for(const q of roads)if(q.rad)for(const p of q.pts)for(const w of roads)if(w.w==15&&w.closed&&!w.rad&&!w.rb)for(const e of w.pts){const d=Math.hypot(p[0]-e[0],p[1]-e[1]);if(d<4){const f=Math.hypot(p[0]-x,p[1]-z);if(f<cd){cd=f;c=p}}}
    if(c&&cd<160)roundabout(c[0],c[1],27)}
  roundabout(-880,-70,32);roundabout(-1010,-2660,26);roundabout(-860,2640,26);
  for(const p of PLACES)if(p.big<3&&p.id!='mt')roundabout(p.x,p.z,p.big>1?27:19,{v:1});
  // base land
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i*CS-HS,z=j*CS-HS,d=x-coast(z);let h;
    if(d<0)h=Math.max(-34,d*(.035+.02*noise(z*.004,3))-.4);else{
      const beach=smooth(0,140,d);h=.3+beach*4+d*.004;const hills=smooth(500,1500,d),mt=smooth(3300,4600,d+260*(fbm(x*.0016,z*.0016,3)-.5));
      h+=hills*(fbm(x*.0021,z*.0021,4)*120-28+ridge(x*.0011+4,z*.0011,4)*70)*(.55+.45*smooth(1400,3200,d));h+=mt*(120+ridge(x*.0013,z*.0013+7,5)*430);h+=smooth(700,2000,d)*fbm(x*.011,z*.011,3)*9}
    const q=Math.hypot(x+1125,(z+1950)*1.15);if(q<430){const t=1-q/430;h+=t*t*(3-2*t)*(92+fbm(x*.01,z*.01,3)*46)*smooth(-160,140,d)}
    const e=Math.min(HS-Math.abs(z),HS-x)-60-170*fbm(x*.0035+3,z*.0035,3);if(e<330&&d>0)h=lerp(-16,h,smooth(-40,330,e))+(e<330?smooth(0,60,e)*(1-smooth(60,330,e))*2:0);H[idx(i,j)]=Math.max(h,d>=0&&e>330?.3:-40)}
  // river valleys
  for(const r of rivers){r.p=crv(r.pts,false,6);let lv=1e9;r.y=r.p.map(([x,z])=>{const h=x<coast(z)+30?-.05:heightAt(x,z)-1;lv=Math.min(lv,Math.max(h,.05));return lv});for(let k=0;k<30;k++)for(let i=1;i<r.y.length-1;i++)r.y[i]=(r.y[i-1]+r.y[i]+r.y[i+1])/3;
    stamp(r.p,190,(k,q,s)=>{const y=r.y[s|0]+1.7,t=smooth(16,190,q);if(H[k]>-1)H[k]=lerp(y,H[k],t)})}
  // settle the inhabited places
  const flat=(x,z,rx,rz,f,edge=.45)=>{for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const X=i*CS-HS,Z=j*CS-HS,q=Math.hypot((X-x)/rx,(Z-z)/rz);if(q<1+edge){const k=idx(i,j),t=1-smooth(1,1+edge,q);H[k]=f(H[k],t,X,Z,k)}}};
  flat(-1330,-50,700,960,(h,t,x,z)=>{const d=x-coast(z);if(d<20)return h;return lerp(h,lerp(3.2,4.6+clamp(d-60,0,900)*.0065,smooth(20,60,d)),t)},.25);
  for(const p of PLACES)if(p.big<3){const hc=heightAt(p.x,p.z);const k=p.id=='v3'?.12:p.id=='mt'?.3:.32;flat(p.x,p.z,p.r*1.05,p.r*1.05,(h,t)=>lerp(h,hc+(h-hc)*k,t),.7)}
  flat(330,1980,520,330,(h,t)=>lerp(h,36+(h-36)*.1,t),.5);flat(-350,560,260,220,(h,t)=>lerp(h,30+(h-30)*.15,t),.6);
  for(const r of rivers)stamp(r.p,60,(k,q,s)=>{const y=r.y[s|0]+1.7,t=smooth(18,60,q);if(H[k]>-1)H[k]=lerp(y,H[k],t)});
  // lake
  {LAKE.y=heightAt(LAKE.x,LAKE.z)+1;flat(LAKE.x,LAKE.z,LAKE.r,LAKE.r*.8,(h,t,x,z)=>{const q=Math.hypot((x-LAKE.x)/LAKE.r,(z-LAKE.z)/LAKE.r/.8);return q<1.05?LAKE.y-9*(1-q*q)*.9-.2:lerp(h,Math.max(h,LAKE.y+1.4),t)},.5)}
  {CABIN.y=heightAt(CABIN.x,CABIN.z)+1.5;flat(CABIN.x+1.5,CABIN.z+4,43,34,(h,t)=>lerp(h,CABIN.y-1.35,t),.7)}
  {const F=FACT;F.y=heightAt(F.x,F.z)-1;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const q=Math.max(Math.abs(i*CS-HS-F.x)-F.hw,Math.abs(j*CS-HS-F.z)-F.hl);if(q<90){const k=idx(i,j);H[k]=lerp(F.y,H[k],smooth(0,90,q))}}}
  // port and airport platforms
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i*CS-HS,z=j*CS-HS,k=idx(i,j);if(x>=PORT.x0&&z>=PORT.z0&&z<=PORT.z1){const t=1-smooth(PORT.x1,PORT.x1+120,x);if(t>0)H[k]=lerp(H[k],PORT.y,t)}
    const ax=Math.abs(x-AIR.x)-AIR.hw,az=Math.abs(z-AIR.z)-AIR.hl,q=Math.max(ax,az);if(q<150)H[k]=lerp(AIR.y,H[k],smooth(0,150,q))}
  // road profiles, main roads first
  roads.forEach((r,i)=>r.id=i);const ord=[...roads].sort((a,b)=>T[b.t].rank-T[a.t].rank);
  const rd=new Float32Array(W1*W1).fill(1e9),rl=new Float32Array(W1*W1);for(const r of rivers)stamp(r.p,40,(k,q,s)=>{if(q<rd[k]){rd[k]=q;rl[k]=r.y[s|0]}});
  const locked=new Float32Array(W1*W1);
  for(const r of ord){const n=r.pts.length;let y=r.pts.map(p=>heightAt(p[0],p[1]));const y0=y.slice();const it=r.city?6:r.t[0]=='d'?8:26;
    if(r.tun){let a=-1,b=-1;r.pts.forEach((p,i)=>{if(Math.hypot(p[0]-r.tun[0],p[1]-r.tun[1])<r.tun[2]){if(a<0)a=i;b=i}});for(let i=a;i<=b;i++)y[i]=lerp(y[a],y[b],(i-a)/(b-a));r.tr=[a,b]}
    const e0=y[0],e1=y[n-1];for(let k=0;k<it;k++){const q=y.slice();for(let i=0;i<n;i++){let s=0,c=0;for(let d=-3;d<=3;d++){let j=i+d;if(r.closed)j=(j+n-1)%(n-1);if(j<0||j>=n)continue;s+=q[j];c++}y[i]=s/c}if(!r.closed)for(let i=0;i<4&&i<n;i++){y[i]=lerp(e0,y[i],i/4);y[n-1-i]=lerp(e1,y[n-1-i],i/4)}}
    // bridges over rivers
    const over=r.pts.map(p=>{const k=idx(Math.round((p[0]+HS)/CS),Math.round((p[1]+HS)/CS));return rd[k]<22});r.br=over;for(let i=0;i<n;i++)if(over[i]){let b=i;while(b<n&&over[b])b++;const a=Math.max(0,i-3),e=Math.min(n-1,b+2);const lift=r.t=='dn'?1.6:2.6;for(let k=a;k<=e;k++){const t=(k-a)/(e-a);y[k]=lerp(y[a],y[e],t)+Math.sin(t*Math.PI)*lift}i=e}
    if(r.via)r.pts.forEach((p,i)=>{const u=smooth(r.via[0]-150,r.via[0],p[1])*(1-smooth(r.via[1],r.via[1]+150,p[1]));y[i]+=u*r.via[2]});
    r.y=y;
    if(r.tr){const o=H.slice();let[a,b]=r.tr;while(a<b&&o[idx(Math.round((r.pts[a][0]+HS)/CS),Math.round((r.pts[a][1]+HS)/CS))]-y[a]<11)a++;while(b>a&&o[idx(Math.round((r.pts[b][0]+HS)/CS),Math.round((r.pts[b][1]+HS)/CS))]-y[b]<11)b--;r.tr=[a,b]}
    H0.set(H);
    stamp(r.pts,46,(k,q,s)=>{const i=s|0,f=s-i;const yy=lerp(y[i],y[Math.min(n-1,i+1)],f);if(over[i])return;if(r.via&&yy-H[k]>1.2)return;const w=r.w/2+(r.t[0]=='d'?2:5);if(q<w){if(locked[k]<=T[r.t].rank){H[k]=yy-.02;locked[k]=T[r.t].rank+.5}}else if(!locked[k]){const t=smooth(w,w+(r.t[0]=='d'?12:r.tr&&i>=r.tr[0]-1&&i<=r.tr[1]+1?15:32),q);H[k]=lerp(yy,H[k],t)}});
    if(r.tr){r.H0=H0.slice()}}
  // river channels
  for(let k=0;k<H.length;k++)if(rd[k]<24&&H[k]>-1){const y=rl[k];H[k]=Math.min(H[k],lerp(y-2.4,Math.max(H[k],y+1),smooth(6,21,rd[k])))}
  // tunnel lid keeps the original hill
  for(const r of roads)if(r.tr){H0.set(H);const[a,b]=r.tr;const A=r.pts[a],B=r.pts[b];stamp(r.pts.slice(a,b+1),62,(k,q,s)=>{H0[k]=r.H0[k]});const m=new Uint8Array(W1*W1);
    stamp(r.pts.slice(a,b+1),50,(k,q,s)=>{const i=k%W1,j=(k/W1)|0;const x=i*CS-HS,z=j*CS-HS;const ta=r.pts[a+1],tb=r.pts[b-1];const ina=(x-A[0])*(ta[0]-A[0])+(z-A[1])*(ta[1]-A[1])>=0,inb=(x-B[0])*(tb[0]-B[0])+(z-B[1])*(tb[1]-B[1])>=0;if(ina&&inb)m[k]=1});
    for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(m[idx(i,j)]&&m[idx(i+1,j)]&&m[idx(i,j+1)]&&m[idx(i+1,j+1)])lid[j*N+i]=1;delete r.H0}
  // occupancy from roads and water
  const sw=r=>r.city?3.4:0;
  for(const r of roads){for(let i=0;i<r.pts.length-1;i++){const a=r.pts[i],b=r.pts[i+1];const h=r.w/2+sw(r)+1;const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;for(let q=-h;q<=h;q+=2.5)for(let t=0;t<1;t+=.4){const k=oi(a[0]+dx*t-dz/l*q,a[1]+dz*t+dx/l*q);if(k>=0)OCC[k]=1}}}
  for(const r of rivers)for(const p of r.p)for(let a=-18;a<=18;a+=3)for(let b=-18;b<=18;b+=3)if(a*a+b*b<330){const k=oi(p[0]+a,p[1]+b);if(k>=0)OCC[k]=2}
  for(let j=0;j<ON;j++)for(let i=0;i<ON;i++){const x=i*4-HS,z=j*4-HS;if(x<coast(z)+26||heightAt(x,z)<1.2||Math.hypot(x-LAKE.x,(z-LAKE.z)/.8)<LAKE.r+12)OCC[j*ON+i]=2}
  occRect(CABIN.x+1.5,CABIN.z+4,60,47,0,3);
  {const F=FACT;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const q=Math.max(Math.abs(i*CS-HS-F.x)-F.hw+8,Math.abs(j*CS-HS-F.z)-F.hl+8);if(q<0)H[idx(i,j)]=F.y}occRect(F.x,F.z,F.hw*2-6,F.hl*2-6,0,3)}
  // traffic graph: arc lengths
  for(const r of roads){r.len=(r.pts.length-1)*0;r.s=[0];for(let i=1;i<r.pts.length;i++)r.s[i]=r.s[i-1]+Math.hypot(r.pts[i][0]-r.pts[i-1][0],r.pts[i][1]-r.pts[i-1][1]);r.len=r.s[r.s.length-1]}
}
export function norm(r,i){const n=r.pts.length;let a=r.pts[Math.max(0,i-1)],b=r.pts[Math.min(n-1,i+1)];if(r.closed){if(i==0)a=r.pts[n-2];if(i==n-1)b=r.pts[1]}const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l,dx/l,dz/l]}// left-ish normal, tangent

/* ---------- ground colour map ---------- */
export function paintGround(res,fields){const M=1024,[a,c]=canv(M),im=c.createImageData(M,M),D=im.data;const px=S/M;
  for(let j=0;j<M;j++)for(let i=0;i<M;i++){const x=(i+.5)*px-HS,z=(j+.5)*px-HS,F=lid[(((z+HS)/CS)|0)*N+(((x+HS)/CS)|0)]?H0:H,h=sample(F,x,z),sl=Math.hypot(sample(F,x+7,z)-h,sample(F,x,z+7)-h)/7,o=(j*M+i)*4,d=x-coast(z);
    const n=fbm(x*.006,z*.006,3),m=noise(x*.03,z*.03);let r,g,b,al=210;
    // lush green lowland to golden dry grass to mountain
    const dry=clamp(n*1.7-.5+m*.2);r=lerp(86,172,dry);g=lerp(108,146,dry);b=lerp(54,98,dry);al=lerp(235,170,dry);
    const w=noise(x*.0021+9,z*.0021);r*=.92+w*.16;g*=.95+w*.12;
    const rk=smooth(.42,.8,sl+m*.12);if(rk>0){r=lerp(r,170,rk);g=lerp(g,156,rk);b=lerp(b,134,rk);al*=1-rk}
    const hi=smooth(330,470,h+n*90);r=lerp(r,150,hi);g=lerp(g,142,hi);b=lerp(b,126,hi);al*=1-hi*.8;
    const sn=smooth(430,520,h+n*70-sl*60);r=lerp(r,248,sn);g=lerp(g,250,sn);b=lerp(b,255,sn);if(sn>.4)al=0;
    if(d<95){const t=1-smooth(28,95,d+m*22);r=lerp(r,236,t);g=lerp(g,212,t);b=lerp(b,164,t);al*=1-t}if(h<.2){r=196;g=184;b=146;al=0}
    const ct=1-smooth(.8,1.05,Math.hypot((x-CITY.x)/720,(z-CITY.z)/980));if(ct>0&&d>85){const gp=smooth(.44,.6,fbm(x*.02,z*.02,3));r=lerp(r,lerp(204,104,gp),ct*.8);g=lerp(g,lerp(190,132,gp),ct*.8);b=lerp(b,lerp(160,66,gp),ct*.8);al*=1-ct*(1-gp*.8)}
    D[o]=r;D[o+1]=g;D[o+2]=b;D[o+3]=255;const k=oi(x,z);A8[j*M+i]=al}
  c.putImageData(im,0,0);const[b,q]=canv(res);q.imageSmoothingQuality='high';q.drawImage(a,0,0,res,res);const k=res/S,X=v=>(v+HS)*k;q.lineCap='round';q.lineJoin='round';
  const line=(pts,w,s)=>{q.strokeStyle=s;q.lineWidth=w*k;q.beginPath();pts.forEach((p,i)=>q[i?'lineTo':'moveTo'](X(p[0]),X(p[1])));q.stroke()};
  for(const f of fields){q.save();q.translate(X(f.x),X(f.z));q.rotate(-f.ry);q.fillStyle=f.c;const w=f.w*k,d=f.d*k;q.fillRect(-w/2,-d/2,w,d);q.strokeStyle='rgba(60,40,15,.16)';q.lineWidth=1;for(let t=-w/2;t<w/2;t+=Math.max(3,5*k)){q.beginPath();q.moveTo(t,-d/2);q.lineTo(t,d/2);q.stroke()}q.strokeStyle='rgba(180,160,110,.8)';q.lineWidth=1.6*k;q.strokeRect(-w/2,-d/2,w,d);q.restore()}
  for(const v of PLACES)if(v.big<3){const g=q.createRadialGradient(X(v.x),X(v.z),0,X(v.x),X(v.z),v.r*.9*k);g.addColorStop(0,'rgba(202,180,140,.62)');g.addColorStop(1,'rgba(202,180,140,0)');q.fillStyle=g;q.fillRect(X(v.x-v.r),X(v.z-v.r),v.r*2*k,v.r*2*k)}
  for(const r of rivers){line(r.p,34,'rgba(70,104,48,.55)');line(r.p,24,'rgba(150,136,100,.8)')}
  for(const r of roads){const s=r.pts.filter((p,i)=>!(r.tr&&i>=r.tr[0]&&i<=r.tr[1]));if(r.tr){line(r.pts.slice(0,r.tr[0]),r.w+4,'#8a8a82');line(r.pts.slice(r.tr[1]),r.w+4,'#8a8a82');continue}line(r.pts,r.w+(r.city?7:3),r.t[0]=='d'?'rgba(196,166,122,.55)':r.city?'#c9c2b2':'rgba(170,154,122,.7)');line(r.pts,r.w,r.t[0]=='d'?'#c4a273':r.t=='pv'?'#b7a88c':'#66676a')}
  return{cv:b,cx:q}}
const A8=new Uint8Array(1024*1024);
export function alphaTex(){const d=new Uint8Array(1024*1024);for(let j=0;j<1024;j++)for(let i=0;i<1024;i++){const x=(i+.5)*S/1024-HS,z=(j+.5)*S/1024-HS;d[j*1024+i]=occ(x,z)?A8[j*1024+i]*.35:A8[j*1024+i]}const t=new THREE.DataTexture(d,1024,1024,THREE.RedFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
export function grassAt(x,z){const i=clamp(((x+HS)/S*1024)|0,0,1023),j=clamp(((z+HS)/S*1024)|0,0,1023);return A8[j*1024+i]}

export const GU={map:{value:null},al:{value:null}};
export function terrainMat(){const m=new THREE.MeshStandardMaterial({roughness:.96,metalness:0});m.onBeforeCompile=s=>{s.uniforms.uTex=U.tex;s.uniforms.uMap=GU.map;s.uniforms.uAl=GU.al;s.uniforms.uNight=U.night;s.uniforms.uHLp=U.hlp;s.uniforms.uHLd=U.hld;s.uniforms.uSnow=U.snow;
  s.vertexShader='varying vec3 vW;varying vec3 vN2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vN2=normal;');
  s.fragmentShader='varying vec3 vW;varying vec3 vN2;uniform highp sampler2DArray uTex;uniform sampler2D uMap;uniform sampler2D uAl;uniform float uSnow;float gH;\n'+HLD+s.fragmentShader.replace('#include <emissivemap_fragment>','if(uHLp.w>0.)totalEmissiveRadiance+=diffuseColor.rgb*hlight(vW);')
   .replace('#include <map_fragment>',`vec2 mu=(vW.xz+3000.)/6000.;vec3 mac=texture2D(uMap,mu).rgb;float al=texture2D(uAl,mu).r;vec3 n2=normalize(vN2);float D0=length(vViewPosition);
    float steep=smoothstep(.12,.34,1.-n2.y);vec2 q=vW.xz;vec4 g1=texture(uTex,vec3(q*.22,25.)),g2=texture(uTex,vec3(q*.043+.3,25.)),d1=texture(uTex,vec3(q*.17,7.)),d2=texture(uTex,vec3(q*.031,7.));
    vec4 rk=mix(texture(uTex,vec3(vW.xy*vec2(.07,.09),2.)),texture(uTex,vec3(vW.zy*vec2(.07,.09),2.)),step(abs(n2.z),abs(n2.x)));
    vec3 gd=mix(g1.rgb,g2.rgb,.45)/vec3(.33,.42,.18),dd=mix(d1.rgb,d2.rgb,.4)/vec3(.6,.42,.24);float gw=smoothstep(.25,.75,al+(g2.a-.5)*.35);vec3 det=mix(dd,gd,gw);det=mix(det,rk.rgb/vec3(.42,.34,.24),steep);
    float fd=exp(-D0*.0022);diffuseColor.rgb=mac*mix(vec3(1.),clamp(det,.25,2.1),.32+.45*fd);gH=mix(mix(d1.a,g1.a,gw),rk.a,steep);if(uSnow>0.){float nz=.5+.5*sin(q.x*.05+sin(q.y*.06)*1.7)*sin(q.y*.047);float a=clamp(uSnow*1.45+smoothstep(60.,220.,vW.y)*.35*uSnow-(nz*.5+(1.-g2.a)*.35)*.55,0.,1.);float sn=smoothstep(.0,.45,a)*(1.-smoothstep(.2,.55,1.-n2.y)*.8)*step(.3,vW.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.98)*(.9+.12*g1.a),sn);gH=mix(gH,g2.a*.3,sn);}`)
   .replace('#include <normal_fragment_maps>',`if(D0<60.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec2 dh=vec2(dFdx(gH),dFdy(gH))*.06*(1.-D0/60.);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*R1+dh.y*R2));}`)};
  return m}
export function buildTerrain(scene){const mat=terrainMat(),grp=new THREE.Group(),C=30,K=N/C;const nor=new Float32Array(W1*W1*3);
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const a=H[idx(Math.max(0,i-1),j)],b=H[idx(Math.min(N,i+1),j)],c=H[idx(i,Math.max(0,j-1))],d=H[idx(i,Math.min(N,j+1))];const x=a-b,z=c-d,y=20,l=Math.hypot(x,y,z),k=idx(i,j)*3;nor[k]=x/l;nor[k+1]=y/l;nor[k+2]=z/l}
  const mk=(ci,cj,st)=>{const n=C/st,p=[],q=[],id=[];const add=(i,j,dy)=>{const k=idx(i,j);p.push(i*CS-HS,H[k]-dy,j*CS-HS);q.push(nor[k*3],nor[k*3+1],nor[k*3+2]);return p.length/3-1};
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)add(ci*C+i*st,cj*C+j*st,0);const V=(i,j)=>j*(n+1)+i;for(let j=0;j<n;j++)for(let i=0;i<n;i++)id.push(V(i,j),V(i,j+1),V(i+1,j),V(i+1,j),V(i,j+1),V(i+1,j+1));
    const sk=(f,rev)=>{for(let i=0;i<n;i++){const[a,b]=[f(i),f(i+1)];const A=V(...a),B=V(...b),c=add(ci*C+a[0]*st,cj*C+a[1]*st,14),d=add(ci*C+b[0]*st,cj*C+b[1]*st,14);rev?id.push(A,B,c,B,d,c):id.push(A,c,B,B,c,d)}};sk(i=>[i,0],true);sk(i=>[i,n],false);sk(i=>[0,i],false);sk(i=>[n,i],true);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q,3));g.setIndex(id);g.computeBoundingSphere();return g};
  const chunks=[];for(let j=0;j<K;j++)for(let i=0;i<K;i++){const L0=[1,2,5].map(s=>{const m=new THREE.Mesh(mk(i,j,s),mat);m.receiveShadow=true;m.matrixAutoUpdate=false;m.visible=false;grp.add(m);return m});chunks.push({x:(i+.5)*C*CS-HS,z:(j+.5)*C*CS-HS,L:L0})}
  // tunnel lid
  const p=[],q=[],id=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(lid[j*N+i]){const b=p.length/3;for(const[a,c]of[[0,0],[1,0],[0,1],[1,1]]){const k=idx(i+a,j+c);p.push((i+a)*CS-HS,H0[k]+.05,(j+c)*CS-HS);const h=(u,v)=>H0[idx(clamp(u,0,N),clamp(v,0,N))];const x=h(i+a-1,j+c)-h(i+a+1,j+c),z=h(i+a,j+c-1)-h(i+a,j+c+1),l=Math.hypot(x,20,z);q.push(x/l,20/l,z/l)}id.push(b,b+2,b+1,b+1,b+2,b+3)}
  if(id.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q,3));g.setIndex(id);const m=new THREE.Mesh(g,mat);m.receiveShadow=true;grp.add(m)}
  scene.add(grp);return{mat,update(x,z,y){const up=Math.max(0,y);for(const c of chunks){const d=Math.hypot(Math.max(0,Math.abs(c.x-x)-150),Math.max(0,Math.abs(c.z-z)-150),up*.6);const l=d<420?0:d<1100?1:2;for(let i=0;i<3;i++)c.L[i].visible=i==l}}}}

/* ---------- road ribbons, bridges, tunnel ---------- */
export function buildRoads(geoAt,col,lamps){
  const RL={hw:L.ASPHALT,av:L.ASPHALT,st:L.ASPHALT,rd:L.ASPHALT,pv:L.COBBLE,dw:L.DIRT,dn:L.DIRT};const rg=new Map();const rgAt=(x,z)=>{const k=((x+HS)/500|0)*100+((z+HS)/500|0);let g=rg.get(k);if(!g)rg.set(k,g=new Geo());return g};
  for(const r of roads){const n=r.pts.length,lift=.07+T[r.t].rank*.022+(r.rb?.03:0),lay=RL[r.t],w=r.w/2;let off=0;const deck=r.pts.map((p,i)=>r.y[i]-heightAt(p[0],p[1])>.9);
    // widen the deck run by one sample so that it meets the land
    const D=deck.map((d,i)=>d||deck[i-1]||deck[i+1]);r.deck=D;
    const cross=(i,u,dy=0)=>{const[nx,nz]=norm(r,i),x=r.pts[i][0]+nx*u,z=r.pts[i][1]+nz*u;const dk=D[i];return[x,(dk?r.y[i]:heightAt(x,z))+lift+dy,z]};
    const junc=i=>{const p=r.pts[i];for(const q of roads){if(q===r)continue;const e=q.w/2+5;for(let k=0;k<q.pts.length;k+=2)if(Math.abs(q.pts[k][0]-p[0])<e&&Math.abs(q.pts[k][1]-p[1])<e&&Math.abs(q.y[k]-r.y[i])<3)return true}return false};
    const J=r.pts.map((p,i)=>(r.city||r.t=='hw'||r.t=='rd')?junc(i):false);r.junc=J;
    const strip=(i,u0,u1,dy,c,ly,uvs,em=0)=>{const g=rgAt(...r.pts[i]);const a=cross(i,u0,dy),b=cross(i,u1,dy),c2=cross(i+1,u1,dy),d=cross(i+1,u0,dy);g.id();g.em=em;g.col(c).mat(ly,uvs);const s0=r.s[i]*uvs,s1=r.s[i+1]*uvs;const P=[g.v(...a,0,1,0,u0*uvs,s0),g.v(...b,0,1,0,u1*uvs,s0),g.v(...c2,0,1,0,u1*uvs,s1),g.v(...d,0,1,0,u0*uvs,s1)];g.tri(P[0],P[1],P[2]);g.tri(P[0],P[2],P[3]);g.em=0};
    const vs=(i,u,y0,y1,c,face)=>{const g=geoAt(...r.pts[i]);g.id().col(c).mat(L.PLASTER,.3);const a=cross(i,u,y0),b=cross(i+1,u,y0),c2=cross(i+1,u,y1),d=cross(i,u,y1);face>0?g.quad(b,a,d,c2):g.quad(a,b,c2,d)};
    const segN=r.w>12?4:r.w>6?3:2;const base={hw:'#8b8c90',av:'#94959a',st:'#9a9a9c',rd:'#a3a09a',pv:'#e8dcc2',dw:'#fffaf0',dn:'#fff4e4'}[r.t];
    for(let i=0;i<n-1;i++){for(let k=0;k<segN;k++)strip(i,lerp(-w,w,k/segN),lerp(-w,w,(k+1)/segN),0,base,lay,lay==L.ASPHALT?.16:.3);
      const mark=!J[i]&&!J[i+1];const Y='#f2c84b',Wt='#f4f4ee';
      if(lay==L.ASPHALT&&mark&&!r.rb){if(r.t=='hw'){strip(i,-w+.7,-w+.95,.02,Wt,0,1);strip(i,w-.95,w-.7,.02,Wt,0,1);if(i%2){strip(i,-5.1,-4.9,.02,Wt,0,1);strip(i,4.9,5.1,.02,Wt,0,1)}}else if(r.t=='av'){if(i%2){strip(i,-3.9,-3.7,.02,Wt,0,1);strip(i,3.7,3.9,.02,Wt,0,1)}strip(i,-.3,-.12,.02,Y,0,1);strip(i,.12,.3,.02,Y,0,1)}else if(i%2)strip(i,-.1,.1,.02,Wt,0,1)}
      if(r.t=='hw'&&mark){vs(i,-.3,0,.8,'#d9d6cc',-1);vs(i,.3,0,.8,'#d9d6cc',1);strip(i,-.3,.3,.8,'#e2dfd6',L.PLASTER,.3);}
      if(r.t=='dw'||r.t=='dn'){const o=r.t=='dw'?1.25:.75;for(const s of[-1,1])strip(i,s*o-.28,s*o+.28,.015,'#eadcc4',L.DIRT,.5)}
      // sidewalks
      if(r.city&&mark&&!D[i]&&!r.rb)for(const s of[-1,1]){const a=s*(w),b=s*(w+3.2);strip(i,Math.min(a,b),Math.max(a,b),.16,'#e6dfcf',L.PAVE,.5);vs(i,s*w,-.1,.16,'#cfc9ba',-s)}
      // crossings
      if(r.city&&J[i]!=J[i+1]&&!r.rb&&!D[i])for(let u=-w+.8;u<w-.5;u+=1.3)strip(i,u,u+.65,.03,Wt,0,1);
      if(D[i]){const h=w+(r.city?1.6:.4),c=r.t=='dn'?'#d8c39c':'#d6cfbf';if(r.city||r.w>8)for(const s of[-1,1])strip(i,s>0?w:-h,s>0?h:-w,.1,'#ddd6c6',L.PAVE,.5);
        const g=geoAt(...r.pts[i]);g.id().col(c).mat(r.t=='hw'?L.PLASTER:L.ASHLAR,.4);
        for(const s of[-1,1]){vs(i,s*h,-1.3,.12,c,s);vs(i,s*h,.1,1.05,c,s);vs(i,s*(h-.3),.1,1.05,c,-s);strip(i,s>0?h-.3:-h,s>0?h:-h+.3,1.05,c,L.PLASTER,.3)}
        const a=cross(i,-h,-1.3),b=cross(i,h,-1.3),c2=cross(i+1,h,-1.3),d=cross(i+1,-h,-1.3);g.id().col('#a8a294').quad(d,c2,b,a);
        const m=cross(i,0),m2=cross(i+1,0),L2=Math.hypot(m2[0]-m[0],m2[2]-m[2]);addDeck((m[0]+m2[0])/2,(m[2]+m2[2])/2,Math.atan2(m2[0]-m[0],m2[2]-m[2]),h*2,L2+1.2,m[1],m2[1]);
        const gy=heightAt(m[0],m[2]);if(i%5==2&&m[1]-gy>2.5&&(!r.via||!onRoad(m[0],m[2],r,7))){const[nx,nz]=norm(r,i);const an=Math.atan2(-nz,nx);for(const s of r.w>12?[-.55,.55]:[0]){g.id().tr(m[0]+nx*w*s,gy-3,m[2]+nz*w*s).ry(an).col('#cfc8b8').mat(L.PLASTER,.3);g.lathe([[1.05,0],[1.05,m[1]-gy+1.9]],10,{cap:0})}g.id().tr(m[0],m[1]-2.5,m[2]).ry(an).box(0,0,0,h*1.7,1.3,1.8,'')}}
      // guard rails on mountain roads
      if((r.t=='rd'||r.t=='hw')&&!D[i]&&mark)for(const s of[-1,1]){const q=cross(i,s*(w+9));if(cross(i,0)[1]-q[1]>2.6){vs(i,s*(w+.6),.35,.7,'#c8ccd0',s);vs(i,s*(w+.55),.35,.7,'#c8ccd0',-s)}}
      // lamps
      if(i%7==3&&mark&&(r.city||r.t=='hw'||(r.t=='pv'&&i%14==3))){const s=(i/7|0)%2?1:-1;for(const e of r.w>12?[-1,1]:[s]){const p=cross(i,e*(w+(r.city?1:.8)));const[nx,nz]=norm(r,i);if(r.t=='hw'&&J[i])continue;lamps.push([p[0],p[1]-.05,p[2],Math.atan2(-nx*e,-nz*e),r.t=='pv'?1:0])}}}
    if(r.tr){const[a,b]=r.tr,hh=7.2,W=w+2.2;for(let i=a;i<b;i++){for(const q of[1,-1]){vs(i,-W,-.3,hh*.7,'#cfc8b6',q);vs(i,W,-.3,hh*.7,'#cfc8b6',q)}const g=geoAt(...r.pts[i]);for(let k=0;k<8;k++){const t0=Math.PI*k/8,t1=Math.PI*(k+1)/8,P=(j,t)=>cross(j,Math.cos(t)*W,hh*.7+Math.sin(t)*hh*.55);g.id().col('#b9b2a2').mat(L.PLASTER,.3).quad(P(i,t0),P(i,t1),P(i+1,t1),P(i+1,t0));g.quad(P(i+1,t0),P(i+1,t1),P(i,t1),P(i,t0))}
        if(i%3==0)for(const s of[-1,1]){const p=cross(i,s*W*.62,hh*1.02);const[nx,nz]=norm(r,i);g.id().tr(p[0],p[1],p[2]).ry(Math.atan2(-nz,nx)).col('#ffd9a0');g.em=255;g.mat(0).box(0,0,0,.5,.12,2.6,'');g.em=0}
        strip(i,-W,-w,.12,'#bdb6a6',L.PAVE,.5);strip(i,w,W,.12,'#bdb6a6',L.PAVE,.5)}
      for(const[i,dir]of[[a,-1],[b,1]]){const p=r.pts[i],[nx,nz,tx,tz]=norm(r,i);const g=geoAt(...p),y=r.y[i];g.id().tr(p[0]+tx*dir*1,y,p[1]+tz*dir*1).ry(Math.atan2(tx*dir,tz*dir)).col('#e6d8b8').mat(L.ASHLAR,.35);g.archSpandrel(0,0,0,W*2,hh*.7+W*.55,20,3.5,14);for(const s of[-1,1]){g.box(s*(W+16),-2,0,32,22,3.5)}g.col('#f3e8cc').box(0,19.5,0,96,1.2,4.6,'');
        r.portal=(r.portal||[]);r.portal.push([p[0],y,p[1],Math.atan2(tx*dir,tz*dir)])}}
  }
  return rg}
export function onRoad(x,z,skip,m=0){for(const r of roads){if(r===skip)continue;const e=r.w/2+m;for(let k=0;k<r.pts.length;k++){const p=r.pts[k];if(Math.abs(p[0]-x)<e+3&&Math.abs(p[1]-z)<e+3&&Math.hypot(p[0]-x,p[1]-z)<e+2)return r}}return null}

/* ---------- sky + water ---------- */
export const SK={sun:{value:new THREE.Vector3(.5,.6,.4)},top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sc:{value:new THREE.Color()},time:U.time,night:U.night,cloud:{value:.5}};
const SKYF=`uniform vec3 sun,top,hor,sc;uniform float night;
vec3 skyBase(vec3 d){float h=max(d.y,0.);vec3 c=mix(hor,top,1.-exp(-h*4.2));float s=max(dot(d,sun),0.);c+=sc*(pow(s,9.)*.22+pow(s,90.)*.35)*(1.-smoothstep(.0,.9,h)*.3);return c;}`;
const NOI=`float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+7.;a*=.5;}return s;}`;
export function buildSky(scene){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:true,fog:false,uniforms:SK,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform float time,cloud;${SKYF}${NOI}void main(){vec3 v=normalize(d);vec3 c=skyBase(v);float s=dot(v,sun);c+=sc*smoothstep(.99935,.9996,s)*9.*step(-.05,sun.y);
   if(v.y>0.){float st=step(.9975,h2(floor(v.xz/(v.y+.35)*190.)));c+=st*night*.9*smoothstep(.03,.3,v.y);vec3 mo=normalize(vec3(-.45,.52,.5));float md=dot(v,mo);c+=vec3(.9,.93,1.)*smoothstep(.9994,.99955,md)*night*1.6+vec3(.2,.25,.4)*pow(max(md,0.),60.)*night*.5;
   vec2 p=v.xz/(v.y+.09);float a=fb(p*.55+time*.004),b=fb(p*1.7-time*.006);float k=smoothstep(.52,.86,a*.75+b*.38-(.5-cloud)*.35);float l=fb(p*.55+time*.004+sun.xz*.22);float sh=clamp((a-l)*3.2+.62,0.,1.);vec3 cc=mix(mix(hor*.62,top*.55,.35),hor*.5+sc*.95+.12*(1.-night),sh);cc+=sc*pow(max(s,0.),8.)*.7;c=mix(c,cc,k*smoothstep(.0,.16,v.y)*.92);}
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`});const o=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),m);o.scale.setScalar(1000);o.frustumCulled=false;o.renderOrder=-10;scene.add(o);return o}
export function waterMat(river){return new THREE.ShaderMaterial({transparent:true,depthWrite:!river,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{}]),defines:river?{RIVER:1}:{},
  vertexShader:`attribute float fl;varying vec3 w;varying vec2 u2;varying float vf;
  #include <fog_pars_vertex>
  void main(){w=(modelMatrix*vec4(position,1.)).xyz;u2=uv;
  #ifdef RIVER
  vf=fl;
  #endif
  vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader:`varying vec3 w;varying vec2 u2;varying float vf;uniform float time;uniform sampler2D hm;${SKYF}${NOI}
  #include <fog_pars_fragment>
  vec2 gr(vec2 p){float e=.08;float a=n2(p);return vec2(n2(p+vec2(e,0))-a,n2(p+vec2(0,e))-a)/e;}
  void main(){vec3 V=normalize(cameraPosition-w);float D=length(cameraPosition-w);vec2 g;float foam=0.,dep;
  #ifdef RIVER
  vec2 p=u2;vec2 q=vf<-.5?w.xz*vec2(.7,.16)+vec2(0.,time*.9):p*vec2(22.,1.)*1.;float fo=max(vf,0.);g=gr(vec2(q.x,q.y*3.4-time*1.6))*.13+gr(vec2(q.x*2.1+4.,q.y*7.3-time*2.6))*.09;dep=smoothstep(0.,.3,min(p.x,1.-p.x))*2.6;float e=smoothstep(.2,.0,min(p.x,1.-p.x));foam=smoothstep(.72,.95,n2(vec2(q.x*1.1,q.y*4.6-time*2.4))*.75+n2(vec2(q.x*2.6,q.y*9.-time*3.6))*.3+e*.2+fo*.45)*(.3+fo);
  #else
  vec2 p=w.xz;g=(gr(p*.11+time*vec2(.22,.1))*.5+gr(p*.31-time*vec2(.1,.3))*.35+gr(p*.9+time*.6)*.16*exp(-D*.01))*.34*mix(.05,1.,exp(-D*.0028));
  dep=-texture2D(hm,(w.xz+3000.)/6000.).r;if(abs(w.x)>2995.||abs(w.z)>2995.)dep=30.;float wv=sin(dep*2.1+time*.9+n2(p*.05)*5.)*.5+.5;foam=smoothstep(1.9,.0,dep)*smoothstep(.55,.95,wv*.62+n2(p*.5+time*.2)*.55)+smoothstep(.35,.0,dep)*.55;foam+=smoothstep(.80,.9,n2(p*.045+time*.05)*.6+n2(p*.4-time*.3)*.45)*.2*exp(-D*.006);
  #endif
  vec3 N=normalize(vec3(-g.x,1.,-g.y));float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sky=skyBase(R);
  vec3 deep=vec3(.004,.05,.085),sh=vec3(.03,.36,.34);vec3 b=mix(sh,deep,1.-exp(-dep*.24));
  #ifdef RIVER
  b=mix(vec3(.10,.24,.16),vec3(.02,.12,.12),clamp(dep*.4,0.,1.));
  #endif
  float day=clamp(hor.g*1.35,.02,1.2);b*=day*(.45+.75*max(sun.y,0.));vec3 c=mix(b,sky,F*.92);float s=pow(max(dot(R,sun),0.),420.);c+=sc*s*5.;c=mix(c,vec3(.95)*day,clamp(foam,0.,.92));
  float a=mix(.45,1.,smoothstep(0.,2.4,dep));a=max(a,foam);
  gl_FragColor=vec4(c,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
  }`})}
export let hTex;
export function buildWater(scene){const f=new Float32Array(H);const hf=new Uint16Array(f.length);for(let i=0;i<f.length;i++)hf[i]=THREE.DataUtils.toHalfFloat(f[i]);const t=new THREE.DataTexture(hf,W1,W1,THREE.RedFormat,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;hTex=t;U.hmap.value=t;
  const bind=m=>{Object.assign(m.uniforms,SK,{hm:{value:t}});return m};const sea=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),bind(waterMat(false)));sea.scale.set(18000,1,18000);sea.position.set(-1500,0,0);sea.frustumCulled=false;sea.renderOrder=2;scene.add(sea);
  const rm=bind(waterMat(true));const mk=(P,I,UV,F)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setAttribute('fl',new THREE.Float32BufferAttribute(F,1));g.setIndex(I);const m=new THREE.Mesh(g,rm);m.renderOrder=3;scene.add(m)};
  for(const r of rivers){const P=[],I=[],UV=[],F=[];r.p.forEach(([x,z],i)=>{const a=r.p[Math.max(0,i-1)],b=r.p[Math.min(r.p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,w=15;const y=r.y[i]+(x<coast(z)+20?-.12:.0);const st=clamp((r.y[Math.max(0,i-1)]-r.y[Math.min(r.p.length-1,i+1)])/l*5);for(const s of[-1,1]){P.push(x+nx*w*s,y,z+nz*w*s);UV.push((s+1)/2,i*6*.16);F.push(st)}if(i){const k=i*2;I.push(k-2,k,k-1,k-1,k,k+1);}});
    for(let i=0;i<I.length;i+=3){}rm.side=THREE.DoubleSide;mk(P,I,UV,F)}
  {const P=[LAKE.x,LAKE.y,LAKE.z],I=[],UV=[.5,0],F=[-1];for(let i=0;i<=40;i++){const a=i/40*TAU;P.push(LAKE.x+Math.cos(a)*LAKE.r*1.12,LAKE.y,LAKE.z+Math.sin(a)*LAKE.r*.9);UV.push(i%2?0:1,0);UV[UV.length-2]=.02;F.push(-1);if(i)I.push(0,i+1,i)}mk(P,I,UV,F)}
  return sea}

/* level a building plot beside a road without touching the road itself */
export function flatten(x,z,ry,w,d,y,edge=16){const c=Math.cos(ry),s=Math.sin(ry),R=Math.hypot(w,d)/2+edge;const i0=Math.max(0,Math.floor((x-R+HS)/CS)),i1=Math.min(N,Math.ceil((x+R+HS)/CS)),j0=Math.max(0,Math.floor((z-R+HS)/CS)),j1=Math.min(N,Math.ceil((z+R+HS)/CS));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=i*CS-HS,Z=j*CS-HS,dx=X-x,dz=Z-z,u=dx*c-dz*s,v=dx*s+dz*c,q=Math.max(Math.abs(u)-w/2,Math.abs(v)-d/2);if(q>edge||occ(X,Z)==1)continue;const k=idx(i,j);H[k]=lerp(y,H[k],smooth(0,edge,q))}}
/* the drawn surface of streets and pavements under a pair of feet, or null where there is only land */
let RH=null;export function footing(x,z){if(!RH){RH=new Map();for(const r of roads)for(let i=0;i<r.pts.length-1;i++){const a=r.pts[i],b=r.pts[i+1],e=r.w/2+4;for(let u=Math.floor((Math.min(a[0],b[0])-e)/16);u<=Math.floor((Math.max(a[0],b[0])+e)/16);u++)for(let v=Math.floor((Math.min(a[1],b[1])-e)/16);v<=Math.floor((Math.max(a[1],b[1])+e)/16);v++){const k=u*4096+v;let l=RH.get(k);if(!l)RH.set(k,l=[]);l.push([r,i])}}}
  const l=RH.get(Math.floor(x/16)*4096+Math.floor(z/16));if(!l)return null;let best=null;for(const[r,i]of l){const D=r.deck,J=r.junc;if(!D||D[i])continue;const a=r.pts[i],b=r.pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1,t=((x-a[0])*dx+(z-a[1])*dz)/L2;if(t<-.03||t>1.03)continue;const[nx,nz]=norm(r,i),[mx,mz]=norm(r,i+1),u=(x-a[0]-dx*t)*nx+(z-a[1]-dz*t)*nz,w=r.w/2,lift=.07+T[r.t].rank*.022+(r.rb?.03:0);let u0,u1,dy;if(Math.abs(u)<=w){const n=r.w>12?4:r.w>6?3:2,k=Math.min(n-1,Math.floor((u+w)/r.w*n));u0=-w+r.w*k/n;u1=u0+r.w/n;dy=0}else if(r.city&&Math.abs(u)<=w+3.2&&!J[i]&&!J[i+1]&&!r.rb){const s=Math.sign(u);u0=Math.min(s*w,s*(w+3.2));u1=u0+3.2;dy=.16}else continue;const f=(u-u0)/(u1-u0),h=(p,X,Z,e)=>heightAt(p[0]+X*e,p[1]+Z*e),A=h(a,nx,nz,u0),C=h(b,mx,mz,u1),y=(f>=t?A+(h(a,nx,nz,u1)-A)*f+(C-h(a,nx,nz,u1))*t:A+(h(b,mx,mz,u0)-A)*t+(C-h(b,mx,mz,u0))*f)+lift+dy;if(best==null||y>best)best=y}return best}
