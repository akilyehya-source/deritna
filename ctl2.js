// Shared by the army's controllers
import {THREE,U,lerp,clamp} from './core.js';
import * as W from './world.js';
import {Ctl} from './plus.js';
import {g2} from './isle.js';
import * as S from './audio.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),H=W.heightAt,RN=Math.random,UP=V(0,1,0),FZ=V(0,0,1);
export const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
/* diesel under load */
let EN=null;export function engine(v,p=1){const a=S.ac?.();if(!a)return;if(!EN){const o=a.A.createOscillator(),o2=a.A.createOscillator(),f=a.A.createBiquadFilter(),g=a.A.createGain(),n=a.A.createBufferSource(),ng=a.A.createGain();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=260;g.gain.value=0;n.buffer=a.noiseB;n.loop=true;ng.gain.value=.5;o.connect(f);o2.connect(f);n.connect(ng).connect(f);f.connect(g).connect(a.M);o.start();o2.start();n.start();EN={o,o2,f,g}}const t=a.A.currentTime;EN.g.gain.setTargetAtTime(v?.16+.16*p:0,t,.15);EN.o.frequency.setTargetAtTime(34+34*p,t,.2);EN.o2.frequency.setTargetAtTime(17+17*p,t,.2);EN.f.frequency.setTargetAtTime(220+420*p,t,.2)}
/* the look through a drone's eye or night glasses */
export const eye=(f)=>{const c=document.querySelector('canvas');if(c)c.style.filter=f||''};
/* base for all: slow motion, shake, leaving */
export class C2 extends Ctl{leaveTo(u,v,y){if(this.going)return;this.going=1;const p=g2(u,v);this.exit(p[0],p[1],y??this.ar.y)}quit(){if(!this.on)return;this.off0();eye('');engine(0);this.slow=0;this.op.rt.visible=false;this.end0?.()}focus(){return this.fc||this.f0}
  orb(c,f,o,dt){const cp=Math.cos(o.p);c.position.set(f.x+Math.sin(o.y)*cp*o.d,f.y+Math.sin(o.p)*o.d,f.z+Math.cos(o.y)*cp*o.d);const g=Math.max(0,H(c.position.x,c.position.z))+1.3;if(c.position.y<g)c.position.y=g;c.lookAt(f);c.rotation.order='YXZ'}
  zoom(k){if(this.o)this.o.d=clamp(this.o.d*k,this.dn||6,this.dx||320)}drag(a,b){if(this.o){this.o.y-=a*.005;this.o.p=clamp(this.o.p+b*.004,-.1,1.45)}}look(a,b){this.drag(a,b)}}
