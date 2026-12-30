// Where the user's things are kept: this browser first, and the artifact's own private storage when it is there
let D=null;const open=()=>D||(D=new Promise(r=>{try{const q=indexedDB.open('diretna-home',1);q.onupgradeneeded=()=>{q.result.createObjectStore('kv');q.result.createObjectStore('blob')};q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}}));
const mem={kv:new Map(),blob:new Map()};
const op=async(s,m,f)=>{const d=await open();if(!d)return undefined;return new Promise(r=>{try{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>r(undefined)}catch(e){r(undefined)}})};
export const kv={async get(k){return(await op('kv','readonly',s=>s.get(k)))??mem.kv.get(k)},async set(k,v){mem.kv.set(k,v);await op('kv','readwrite',s=>s.put(v,k))},async del(k){mem.kv.delete(k);await op('kv','readwrite',s=>s.delete(k))}};
export const blobs={async get(k){return(await op('blob','readonly',s=>s.get(k)))??mem.blob.get(k)},async set(k,v){mem.blob.set(k,v);await op('blob','readwrite',s=>s.put(v,k))},async del(k){mem.blob.delete(k);await op('blob','readwrite',s=>s.delete(k))}};
export const inClaude=!!self.claude?.use;
const cap=n=>inClaude?Promise.resolve(self.claude.use(n)).catch(()=>null):Promise.resolve(null);
const lim=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
let _db,_as,_dl,_sm;export const dbP=()=>_db||(_db=cap('db')),assetsP=()=>_as||(_as=cap('assets')),dlP=()=>_dl||(_dl=cap('downloads')),sampleP=()=>_sm||(_sm=cap('sample'));
// JSON documents, newest copy wins. id has no slash.
const wait={},busy={};
export async function load(col,id){const L=await kv.get(col+'/'+id);const db=await lim(dbP(),6000);if(!db)return L?.v;try{const s=await lim(db.doc(col+'/'+id).get(),8000);if(s&&s.exists){const r=s.data();if(!L||(r.at||0)>(L.at||0)){const v=JSON.parse(r.j);await kv.set(col+'/'+id,{v,at:r.at});return v}}}catch(e){}return L?.v}
export async function save(col,id,v){const at=Date.now(),k=col+'/'+id;const c=JSON.parse(JSON.stringify(v));await kv.set(k,{v:c,at});clearTimeout(wait[k]);wait[k]=setTimeout(()=>push(col,id,c,at),1500)}
async function push(col,id,v,at){const k=col+'/'+id;if(busy[k]){wait[k]=setTimeout(()=>push(col,id,v,at),800);return}const db=await lim(dbP(),6000);if(!db)return;busy[k]=1;try{await db.doc(k).set({j:JSON.stringify(v),at})}catch(e){}busy[k]=0}
export async function drop(col,id){await kv.del(col+'/'+id);const db=await lim(dbP(),6000);try{await db?.doc(col+'/'+id).delete()}catch(e){}}
// files: kept in the browser; small enough ones also go to the artifact so that another device can open them
export async function putFile(id,blob){await blobs.set(id,blob);if(blob.size>32e6)return null;const a=await lim(assetsP(),6000);if(!a)return null;try{const r=await a.upload(blob);return r.id}catch(e){return null}}
export async function getFile(id,asset){const b=await blobs.get(id);if(b)return b;if(asset)try{const r=await fetch('/_blob/'+asset);if(r.ok){const q=await r.blob();await blobs.set(id,q);return q}}catch(e){}return null}
export async function dropFile(id,asset){await blobs.del(id);if(asset){const a=await lim(assetsP(),6000);try{await a?.delete(asset)}catch(e){}}}
export async function saveOut(name,blob){const d=await dlP();if(d){try{await d.save({filename:name,data:blob});return 1}catch(e){return 0}}if(inClaude)return 0;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);return 1}
// frames of other sites: blocked inside Claude, fine on the user's own link
let blocked=inClaude;addEventListener('securitypolicyviolation',e=>{if(/frame-src|child-src|default-src/.test(e.effectiveDirective||e.violatedDirective))blocked=true});export const framesOK=()=>!blocked;
export function ytId(u){const m=String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/);return m?m[1]:/^[\w-]{11}$/.test(u)?u:null}
export const ytSrc=id=>`https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`;
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
