// Where the observatory hill and the space centre stand: the ground is levelled before the land is drawn
import {lerp,smooth} from './core.js';
import * as W from './world.js';
import * as A from './arch.js';
import {raise} from './isle.js';
export const OB={x:-455,z:-1770,ry:.28,r:35,e:58,y:78},SP={x:-880,z:-2490,ry:0,r:112,e:150,y:33};
export function level(){raise();const N=W.N,HS=W.HS,CS=W.CS,W1=N+1;for(const q of[OB,SP]){let s=0,n=0;for(let a=0;a<24;a++)for(const k of[.2,.5,.8]){s+=W.heightAt(q.x+Math.cos(a/24*6.283)*q.r*k,q.z+Math.sin(a/24*6.283)*q.r*k);n++}q.y=s/n;const i0=Math.floor((q.x-q.e+HS)/CS),i1=Math.ceil((q.x+q.e+HS)/CS),j0=Math.floor((q.z-q.e+HS)/CS),j1=Math.ceil((q.z+q.e+HS)/CS);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i*CS-HS,z=j*CS-HS,d=Math.hypot(x-q.x,z-q.z);if(d>=q.e)continue;const k=j*W1+i;W.H[k]=lerp(q.y,W.H[k],smooth(q.r,q.e,d))}for(let x=-q.r;x<=q.r;x+=3)for(let z=-q.r;z<=q.r;z+=3)if(x*x+z*z<q.r*q.r)W.occRect(q.x+x,q.z+z,1,1,0,3);const T=A.X.trees;for(let i=T.length-1;i>=0;i--)if(Math.hypot(T[i][1]-q.x,T[i][2]-q.z)<q.r+4)T.splice(i,1)}}
/* no meadow under the paving */
export function bare(x,z,r){const t=W.GU.al.value,d=t.image.data,f=v=>Math.round((v+3000)/6000*1024);for(let j=f(z-r);j<=f(z+r);j++)for(let i=f(x-r);i<=f(x+r);i++)if(Math.hypot((i+.5)*5.859-3000-x,(j+.5)*5.859-3000-z)<r)d[j*1024+i]=0;t.needsUpdate=true}
