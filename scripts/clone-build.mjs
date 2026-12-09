import fs from 'node:fs';import path from 'node:path';
const m=await import('./extract.mjs');
const OUT='C:/Users/User/Desktop/Clientx_Lp';
const pages={};
for(const f of fs.readdirSync('html')){
  const key=f.replace(/\.html$/,'').replace(/^__/,'').replace(/__/g,'/');
  if(key==='home'||key.startsWith('blog-marketing'))continue;
  try{pages[key]=m.extract(fs.readFileSync('html/'+f,'utf8'));}catch(e){console.log('ERR',key)}
}
const cnt={};
for(const s of Object.values(pages))for(const sec of s){const k=JSON.stringify(sec);cnt[k]=(cnt[k]||0)+1;}
const shared={};const sharedKey=new Map();
let n=0;
for(const [k,c] of Object.entries(cnt)){ if(c<3)continue; const sec=JSON.parse(k);
  const b=sec.blocks;const h=b.find(x=>x.t==='head'||x.t==='pillar'||x.t==='blogs'||x.t==='h');
  let name=(h&&(h.title||h.h||h.t)||'s')+'';name=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,28)||'s';
  name=name+'-'+(++n);shared[name]=sec;sharedKey.set(k,name);}
const out={};
for(const [p,s] of Object.entries(pages))out[p]=s.map(sec=>{const k=JSON.stringify(sec);return sharedKey.has(k)?{shared:sharedKey.get(k)}:sec;});
fs.mkdirSync(OUT+'/src/data/clone',{recursive:true});
fs.writeFileSync(OUT+'/src/data/clone/pages.json',JSON.stringify(out));
fs.writeFileSync(OUT+'/src/data/clone/shared.json',JSON.stringify(shared));
console.log(Object.keys(out).length,'pages;',Object.keys(shared).length,'shared:',Object.keys(shared).join(', '));
// images
let ok=0,bad=0,bytes=0;const list=[...m.imgs.entries()];
let i=0;async function w(){while(i<list.length){const [u,f]=list[i++];const dst=OUT+'/public/clone/'+f;if(fs.existsSync(dst)){ok++;continue;}
  try{const r=await fetch(u);if(!r.ok)throw 0;const b=Buffer.from(await r.arrayBuffer());fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,b);bytes+=b.length;ok++;}catch{bad++;console.log('img fail',u)}}}
await Promise.all([w(),w(),w(),w(),w()]);console.log('images',ok,'fail',bad,(bytes/1e6).toFixed(1)+'MB');
