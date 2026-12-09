import fs from 'node:fs';
const urls=fs.readFileSync('page.txt','utf8').split('\n').filter(Boolean).filter(u=>!/used-case|merci|thank-you|iads|12ans|^https:\/\/clientx\.uk\/(strategy|social-network|performance|customer-experience|our-|join|contact-us|homepage|white|iads)/.test(u));
const extra=['https://clientx.uk/'];
const all=[...new Set([...urls,...extra])];
let i=0;const out=[];
async function w(){while(i<all.length){const u=all[i++];try{const r=await fetch(u,{headers:{'user-agent':'Mozilla/5.0'}});const t=await r.text();const f='html/'+(new URL(u).pathname.replace(/\/$/,'').replace(/\//g,'__')||'home')+'.html';fs.writeFileSync(f,t);out.push(u+' '+r.status+' '+t.length);}catch(e){out.push(u+' ERR')}}}
await Promise.all([w(),w(),w(),w()]);console.log(out.join('\n'));
