// Ties together the seaside tower and homes, the lake, the railway and the buses
import {U,clamp} from './core.js';
import * as W from './world.js';
import * as A from './arch.js';
import {Lake,LK} from './lake.js';
import {Rail} from './rail.js';
import {Bus} from './bus.js';
import {Towers,SITE} from './tower.js';
import {PLAN} from './homes.js';
import {finder} from './woods.js';
import {Observ} from './observ.js';
import {SpaceC} from './space.js';
import {Army} from './mil.js';
import {Force} from './garr.js';import {Jazira} from './jz.js';
import {h} from './desk.js';
import * as S from './audio.js';
export class More{constructor(x){Object.assign(this,x);if(window.__test)window.__LK=LK}
  async build(tick){const X=this,b={...X.base,cam3:X.base.cam,C:X.C,actx:X.actx,tf:X.tf,plans:Object.fromEntries((await import('./homes.js')).FLATS.map(f=>[f.id,PLAN[f.pl]])),clear:(c,k)=>this.clear(c,k)};b.base=b;const T=[performance.now()],m=n=>{T.push(performance.now());(this.ms=this.ms||{})[n]=Math.round(T.at(-1)-T.at(-2))};
    this.lk=new Lake(b);this.lk.build();m('lake');await tick();this.tw=new Towers({...b,lake:this.lk});for(const[q,w,d]of[[SITE.tower,40,46],...SITE.c.map(c=>[c,38,24]),[SITE.v,27,27]])this.rect(q,q==SITE.tower?46:w,q==SITE.tower?40:d);this.tw.build();this.tw.signs();m('towers');await tick();this.rl=new Rail(b);this.rl.build();m('rail');await tick();this.bs=new Bus(b);this.bs.build();m('bus');await tick();X.wk.ease=()=>.8;this.ob=new Observ({...b,g:X.g,tw:this.tw,finder});this.ob.build();m('observ');await tick();this.sp=new SpaceC({...b,g:X.g,tw:this.tw,ob:this.ob,forest:X.forest});this.sp.build();m('space');await tick();{const{base,...r}=b;this.mi=new Army({...r,base0:b,g:X.g,finder})}this.mi.build();m('army');await tick();{const{base,...r}=b;this.fo=new Force({...r,base0:b,g:X.g,ar:this.mi,wk:X.wk,ps:X.ps,route:X.route,back:X.back,X:X.X,paper:()=>this.pap})}this.fo.build();m('force');await tick();{const{base,...r}=b;this.jz=new Jazira({...r,base0:b,g:X.g,ar:this.mi,fo:this.fo,wk:X.wk,forest:X.forest,route:X.route,back:X.back,X:X.X})}this.jz.build();m('jazira');await tick()}
  /* trees of the open country give way where something new stands */
  clear(cells,k){let n=0;for(const b of this.forest.B.values())for(let i=b.length-1;i>=0;i--)if(cells.has(Math.round(b[i][1]/k)+'_'+Math.round(b[i][3]/k))){b.splice(i,1);n++}if(n)this.forest.lx=1e9;return n}
  rect(q,w,d){const c=Math.cos(q[2]),s=Math.sin(q[2]);for(const b of this.forest.B.values())for(let i=b.length-1;i>=0;i--){const dx=b[i][1]-q[0],dz=b[i][3]-q[1];if(Math.abs(dx*c-dz*s)<w/2&&Math.abs(dx*s+dz*c)<d/2)b.splice(i,1)}this.forest.lx=1e9}
  parts(){return[this.lk,this.tw,this.rl,this.bs,this.ob,this.sp,this.mi,this.fo,this.jz].filter(Boolean)}
  update(dt,fr,f,o){for(const p of this.parts())p.update?.(dt,fr,f,o)}
  people(){return this.parts().flatMap(p=>p.people?.()||[]).concat(this.lk?.bc?.people()||[])}
  label(id){if(/^rail_/.test(id)){const s=this.rl.S.find(s=>'rail_'+s.k==id);this.base.fly(s.fr.x,s.fr.z,190);this.rl.menu();return 1}if(id=='tower'){this.base.fly(SITE.tower[0],SITE.tower[1],150);this.tw.hm.menu();return 1}if(id=='lake'){this.base.fly(LK.x,LK.z,330);return 1}for(const p of this.parts())if(p.label?.(id))return 1;return 0}
  marks(){return[...this.tw.marks(),...this.rl.S.filter(s=>s.l==this.rl.A).map(s=>({n:s.n,x:s.fr.x,z:s.fr.z})),...this.parts().filter(p=>p!=this.tw).flatMap(p=>p.marks?.()||[])]}
  dests(){const S0=this.rl.S.filter(s=>s.door);return[...this.tw.dests(),{n:'قهوة الموج',x:SITE.tower[0],z:SITE.tower[1]-24},...S0.map(s=>({n:s.n,x:s.door[0],z:s.door[2]})),{n:'بيت الضيعة',x:SITE.v[0],z:SITE.v[1]},...this.parts().flatMap(p=>p.dests?.()||[])]}
  /* rows for the list of new places */
  rows(){const c=f=>()=>{this.base.shut();f()};return[...this.parts().flatMap(p=>p.rows?.()||[]),['قهوة الموج','قهوة فخمة عالبحر، تحت برج الموج',c(()=>this.tw.visit('cafe'))],['بيوت للبيع','١٨ شقة وبيت ضيعة، كل واحد بقصة',()=>this.tw.hm.menu()],['البحيرة وكوخها','صيد سمك، قارب، شوي وطيور',c(()=>this.lk.visit())],['كوخ البحيرة من جوّا','موقدة وتخت ولوحة سمكاتك',c(()=>this.tw.hm.go('kukh'))],['سكة الحديد','قطارات ركّاب وشحن، وفيك تسوقها',()=>this.rl.menu()],['باصات المدينة','اختار موقف واطلع',()=>this.busUI()]]}
  busUI(){const P=this.base.PL,L=this.bs.L.map(q=>[Math.hypot(q.x-P.x,q.z-P.z),q]).sort((a,b)=>a[0]-b[0]).slice(0,14);this.base.sheet('',r=>r.append(h('h2',{},'مواقف الباص'),h('p',{},`${this.bs.L.length} موقف بالمدينة والضيع. اختار موقف لتروح عليه وتركب.`),h('div',{cls:'list'},L.map(([d,q])=>h('button',{on:{click:()=>{this.base.shut();this.base.fade(()=>{P.on=1;this.base.setMode('cit',1);this.base.place(q.x+Math.sin(q.h)*2.9,q.z+Math.cos(q.h)*2.9,q.h,q.y+.4);P.yaw=q.h+Math.PI+.9})}}},h('b',{},q.n),h('em',{},d<1500?Math.round(d)+' م':'')))))) }
  paint(cv){this.pap=cv;const c=cv.getContext('2d'),k=cv.width/6000,X=v=>(v+3000)*k;c.save();c.fillStyle='#5f9ab0';c.beginPath();for(let i=0;i<=60;i++){const a=i/60*Math.PI*2;const p=LK.at(a,0);c[i?'lineTo':'moveTo'](X(p[0]),X(p[1]))}c.fill();c.lineJoin='round';for(const l of[this.rl.A,this.rl.F]){for(const[w,s,d]of[[11,'#3a3230',[]],[7,'#f4ecd8',[12*k,12*k]]]){c.lineWidth=w*k;c.strokeStyle=s;c.setLineDash(d);c.beginPath();l.p.forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p[0]),X(p[2])));c.stroke()}c.setLineDash([])}for(const s of this.rl.S){c.fillStyle='#a8242a';c.beginPath();c.arc(X(s.fr.x),X(s.fr.z),17*k,0,7);c.fill()}for(const q of[SITE.tower,...SITE.c,SITE.v]){c.fillStyle='#c8733a';c.save();c.translate(X(q[0]),X(q[1]));c.rotate(-q[2]);c.fillRect(-18*k,-10*k,36*k,20*k);c.restore()}for(const p of this.parts())p.paint?.(c,X,k);c.restore()}
}
