// The army's island: its shape in the sea, what lies where, and the painted ground
import {lerp,smooth,clamp,noise,fbm} from './core.js';
import * as W from './world.js';
import * as A from './arch.js';
const hyp=Math.hypot;
/* centre, half sizes; u grows east, v grows south, both in metres from the centre */
export const IS={x:-2565,z:-2350,a:345,b:535,y:6,ok:1};
export const g2=(u,v)=>[IS.x+u,IS.z+v];
/* how far inside the shore (positive inland) */
export const inside=(x,z)=>{const u=x-IS.x,v=z-IS.z,q=Math.pow(Math.pow(Math.abs(u)/IS.a,4)+Math.pow(Math.abs(v)/IS.b,4),.25)||1e-3;const n=(noise(x*.012+5,z*.012)-.5)*34+(noise(x*.05,z*.05+3)-.5)*9;return hyp(u,v)*(1/q-1)*.92+n};
export const HILL={u:-215,v:-405,r:120,h:44};
export const RNG={u0:-160,u1:255,v0:-505,v1:-135},VIL={u:55,v:-368};
/* roads of the island: centre lines, width */
export const WAY=[[[338,0],[-238,0],11],[[0,0],[0,452],9],[[-238,-150],[-238,395],9],[[238,-120],[238,430],9],[[-238,232],[238,232],9],[[-238,-120],[238,-120],8],[[0,-120],[0,0],9],[[0,430],[200,430],8],[[-215,-120],[-205,-300],6]];
/* paved yards u,v,w,d: no grass there */
export const SLB=[[-135,63,190,96],[-132,-58,196,54],[137,66,160,92],[125,300,108,68],[-62,300,72,52],[112,440,150,42],[-262,115,24,536],[-170,300,166,14],[-135,166,164,52],[112,208,54,28],[150,-58,66,34],[75,135,46,16],[128,135,46,16],[181,135,46,16],[75,175,48,21],[181,175,46,19],[42,-62,38,21],[18,404,20,12],[-190,-212,64,58],[-10,-141,270,18],[-188,392,58,34]];
const inS=(u,v,e=0)=>{for(const[a,b,w,d]of SLB)if(Math.abs(u-a)<w/2+e&&Math.abs(v-b)<d/2+e)return 1;return 0};
export const LANE=[[[-60,-335],[150,-335],6],[[-50,-374],[120,-374],5],[[46,-296],[46,-410],5],[[-10,-150],[46,-300],5]];
const seg=(u,v,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((u-a[0])*dx+(v-a[1])*dy)/(dx*dx+dy*dy));return hyp(u-a[0]-dx*t,v-a[1]-dy*t)};
export const wayD=(u,v)=>{let m=99;for(const[a,b,w]of WAY)m=Math.min(m,seg(u,v,a,b)-w/2);return m};
export function raise(){const N=W.N,HS=W.HS,CS=W.CS,W1=N+1;/* even out the sea bed beside the channel: nothing above water is touched */for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i*CS-HS,z=j*CS-HS,k=j*W1+i;if(z>-2590||x<-2500||x>-1450||W.H[k]>-.3)continue;const t=smooth(-2590,-2720,z)*smooth(-1450,-1800,x);W.H[k]=Math.min(W.H[k],lerp(W.H[k],-16,t))}
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i*CS-HS,z=j*CS-HS;if(Math.abs(x-IS.x)>IS.a+160||Math.abs(z-IS.z)>IS.b+160)continue;const d=inside(x,z);if(d<-130)continue;const k=j*W1+i,o=W.H[k],u=x-IS.x,v=z-IS.z;let y=IS.y;if(v<-150){const t=smooth(-150,-210,v);y+=t*(fbm(x*.011,z*.011,3)-.42)*7}const q=hyp(u-HILL.u,v-HILL.v)/HILL.r;if(q<1){const s=.5+.5*Math.cos(q*Math.PI);y+=HILL.h*s*(.9+.25*noise(x*.03,z*.03))}/* long bank behind the targets */const bk=smooth(-462,-492,v)*smooth(-524,-500,v)*smooth(-150,-90,u)*smooth(280,220,u);y+=bk*9;const e=d<0?lerp(-34,-.6,Math.pow(clamp(1+d/130),.62)):d<14?lerp(-.6,1.6,d/14):lerp(1.6,y,smooth(14,44,d));const rw=Math.max(smooth(15,36,Math.abs(u+262)),smooth(0,26,Math.max(-150-v,v-380)));W.H[k]=Math.max(o,rw<1&&d>-46?lerp(IS.y,e,rw):e)}
  for(let x=IS.x-IS.a-20;x<IS.x+IS.a+20;x+=3)for(let z=Math.max(-2998,IS.z-IS.b-20);z<IS.z+IS.b+20;z+=3)if(inside(x,z)>2)W.occRect(x,z,1,1,0,3)}
/* colours of the ground, and where grass may grow */
export function tint(cv){const c=cv.getContext('2d'),k=cv.width/6000,x0=IS.x-IS.a-30,z0=Math.max(-3000,IS.z-IS.b-30),w=Math.ceil((IS.a*2+60)*k),h=Math.ceil((IS.b*2+60)*k),im=c.getImageData((x0+3000)*k,(z0+3000)*k,w,h),D=im.data;const al=W.GU.al.value,ad=al.image.data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+i/k,z=z0+j/k,d=inside(x,z);if(d<3)continue;const u=x-IS.x,v=z-IS.z,o=(j*w+i)*4,n=noise(x*.05,z*.05),m=fbm(x*.02,z*.02,3);let r=lerp(112,150,m),g=lerp(122,142,m),b=lerp(66,92,m);if(v<-140&&v>-500&&u>-165&&u<262){const t=.55+.45*n;r=lerp(r,176,t);g=lerp(g,152,t);b=lerp(b,112,t)}if(hyp(u-HILL.u,v-HILL.v)<HILL.r*.9){r=lerp(r,128,.6);g=lerp(g,124,.6);b=lerp(b,100,.6)}const s=1-smooth(16,36,d+n*10);r=lerp(r,226,s);g=lerp(g,206,s);b=lerp(b,160,s);let p=wayD(u,v);if(v<-128&&u<-200){r=lerp(r,p<0?150:r,.8);g=lerp(g,p<0?128:g,.8);b=lerp(b,p<0?96:b,.8);p=99}if(v<-145)for(const[a,q,w]of LANE){const l=seg(u,v,a,q)-w/2+n*1.6-.8;if(l<1){const t=l<0?.75:.75*(1-l);r=lerp(r,150,t);g=lerp(g,124,t);b=lerp(b,88,t)}}if(p<2){r=g=98;b=100}else if(p<5){r=168;g=154;b=124}D[o]=r;D[o+1]=g;D[o+2]=b}c.putImageData(im,(x0+3000)*k,(z0+3000)*k);
  for(let j=0;j<1024;j++){const z=(j+.5)*6000/1024-3000;if(Math.abs(z-IS.z)>IS.b)continue;for(let i=0;i<1024;i++){const x=(i+.5)*6000/1024-3000;if(Math.abs(x-IS.x)>IS.a)continue;const d=inside(x,z);if(d<32){ad[j*1024+i]=0;continue}const u=x-IS.x,v=z-IS.z;ad[j*1024+i]=wayD(u,v)<8||inS(u,v,6)||(v>186&&v<230&&u<-55&&u>-230)?0:v<-140&&u>-165&&u<262?60*noise(x*.05,z*.05):v>-118&&v<470?(noise(x*.04,z*.04)>.45?120:30):170}}al.needsUpdate=true;if(W.GU.map.value)W.GU.map.value.needsUpdate=true}
