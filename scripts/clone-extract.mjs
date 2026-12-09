import { parse } from 'node-html-parser';import fs from 'node:fs';
const imgs=new Map(); // url -> local name
const U=s=>s&&s.startsWith('http')?s:null;
function imgUrl(i){return U(i.getAttribute('data-src'))||U(i.getAttribute('src'));}
function reg(u){if(!u)return null;const f=u.replace(/^https?:\/\/clientx\.uk\/wp-content\/uploads\//,'').replace(/[^\w.\-\/]/g,'_');imgs.set(u,f);return '/clone/'+f;}
const dec=s=>s.replace(/&rsquo;|&#8217;/g,'’').replace(/&lsquo;/g,'’').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&hellip;/g,'…').replace(/&ndash;/g,'–').replace(/&eacute;/g,'é').replace(/&#(\d+);/g,(m,d)=>String.fromCharCode(+d)).replace(/&quot;/g,'"');
const tx=n=>dec(n.text).replace(/\s+/g," ").trim();
function inl(n){ // inline html: keep b/strong/br only
  let h=dec(n.innerHTML).replace(/<(?!\/?(b|strong|br)\b)[^>]*>/gi,'').replace(/&nbsp;| /g,' ').replace(/&amp;/g,'&').replace(/&#8217;/g,'’').replace(/&#8211;/g,'–').replace(/&#8230;/g,'…').replace(/&#8220;/g,'“').replace(/&#8221;/g,'”').replace(/&quot;/g,'"').replace(/&#039;|&#8216;/g,'’');
  return h.replace(/\s+/g,' ').replace(/<strong>/g,'<b>').replace(/<\/strong>/g,'</b>').trim();}
function head(w){const sub=w.querySelector('.subtitle'),t=w.querySelector('.title');if(!t&&!sub)return null;
  let title='';if(t){title=t.childNodes.map(c=>c.nodeType===1&&/brand-color/.test(c.getAttribute('class')||'')?'*'+tx(c)+'*':c.nodeType===3?c.text:(c.tagName==='BR'?' ':tx(c))).join('').replace(/\s+/g,' ').trim();}
  return {t:'head',lvl:t?Number(t.tagName[1])||2:2,sub:sub?tx(sub):'',title};}
const SKIP=new Set(['script','style','svg','noscript','iframe','form']);
export function extract(html){
 const r=parse(html);const wrap=r.querySelector('.wpb-content-wrapper')||r.querySelector('article');
 const sections=[];
 for(const top of wrap.childNodes.filter(c=>c.nodeType===1)){
  const cls=top.getAttribute('class')||'';
  const dark=/dark_section|dark_mode_black/.test(cls);
  const blocks=[];
  const push=b=>{ if(b)blocks.push(b); };
  const visit=n=>{
   if(n.nodeType!==1)return;const tag=n.tagName.toLowerCase();if(SKIP.has(tag))return;
   const c=n.getAttribute('class')||'';
   if(/\bohio-widget\b/.test(c)){
     if(/\bheading\b/.test(c)){push(head(n));return;}
     if(/\btestimonial\b/.test(c)){const co=n.querySelector('.testimonial-headline');const av=n.querySelector('.avatar');const m=(av?.getAttribute('style')||'').match(/url\(([^)]+)\)/);
        push({t:'quote',co:co?tx(co):'',q:tx(n.querySelector('p')||n),name:tx(n.querySelector('.author .title')||{text:''}),role:tx(n.querySelector('.author-details')||{text:''}),av:m?reg(m[1]):null});return;}
     if(/\blogo\b/.test(c)){const i=n.querySelector('img');const u=i&&imgUrl(i);if(u)push({t:'logo',src:reg(u),alt:i.getAttribute('alt')||''});return;}
     if(/\bicon-box\b/.test(c)){{const hh=tx(n.querySelector('.icon-box-heading')||{text:''});if(!hh)return;}push({t:'icon',h:tx(n.querySelector('.icon-box-heading')||{text:''}),p:tx(n.querySelector('.icon-box-content p')||{text:''}),i:(n.querySelector('i.icon')?.getAttribute('class')||'').replace(/icon|-\w+/g,'').trim()});return;}
     if(/\bcounter\b/.test(c)){push({t:'counter',n:n.getAttribute('data-counter')||'',pre:tx(n.querySelector('.text-before')||{text:''}),sfx:tx(n.querySelector('.text-after')||{text:''}),h:tx(n.querySelector('h6.title')||{text:''}),p:tx(n.querySelector('p')||{text:''})});return;}
     if(/\baccordion\b/.test(c)&&!/horizontal/.test(c)){push({t:'acc',items:n.querySelectorAll('.accordion-item').map(a=>({h:tx(a.querySelector('.accordion-header')||{text:''}),p:inl(a.querySelector('.accordion-body')||a)}))});return;}
     if(/horizontal-accordion/.test(c)){n.querySelectorAll('.horizontal-accordion-item').forEach(it=>{const p=it.querySelector('.process');const im=it.querySelector('img');if(p)push({t:'pillar',...pillar(p),img:im?reg(imgUrl(im)):null});});return;}
     if(/\bprocess\b/.test(c)){push({t:'pillar',...pillar(n)});return;}
     if(/\bbutton\b/.test(c)){const a=n.querySelector('a')||n;push({t:'btn',href:a.getAttribute('href')||'',v:tx(a)});return;}
     if(/service-table/.test(c)){push({t:'feat',sub:tx(n.querySelector('.subtitle')||{text:''}),h:tx(n.querySelector('.title')||{text:''}),items:n.querySelectorAll('li').map(tx)});return;}
     if(/blog-posts/.test(c)){push({t:'blogs'});return;}
     if(/banner/.test(c)){push({t:'banner',h:tx(n),img:null});return;}
     if(/progress/.test(c)){push({t:'progress',v:tx(n)});return;}
     if(/dynamic-text/.test(c)){return;}
     if(/ohio-text-sc|text/.test(c)){n.childNodes.forEach(visit);return;}
     if(/contact-form/.test(c)){push({t:'form'});return;}
   }
   if(/^h[1-6]$/.test(tag)){push({t:'h',lvl:Number(tag[1]),v:inl(n)});return;}
   if(tag==='sr7-txt'){const v=tx(n);if(v){if(/estimation|obtenir|demander|r.server|contact/i.test(v)&&v.length<60)push({t:'btn',href:'/contact',v});else push({t:'p',v});}return;}
   if(tag==='p'){const v=inl(n);if(v&&v!=='&nbsp;')push({t:'p',v});return;}
   if(tag==='ul'||tag==='ol'){const li=n.querySelectorAll('li').map(l=>inl(l)).filter(Boolean);if(li.length)push({t:'ul',items:li});return;}
   if(tag==='figure'||(tag==='img'&&!/icon|avatar/.test(c))){const i=tag==='img'?n:n.querySelector('img');const u=i&&imgUrl(i);if(u)push({t:'img',src:reg(u),alt:i.getAttribute('alt')||''});return;}
   if(tag==='a'&&/btn|button/.test(c)){push({t:'btn',href:n.getAttribute('href')||'',v:tx(n)});return;}
   n.childNodes.forEach(visit);
  };
  visit(top);
  // dedupe consecutive identical blocks
  const out=[];for(const b of blocks){const k=JSON.stringify(b);if(out.length&&JSON.stringify(out[out.length-1])===k)continue;out.push(b);}
  if(out.length)sections.push({dark,blocks:out});
 }
 return sections;}
function pillar(p){const num=tx(p.querySelector('.process-number')||{text:''}),h=tx(p.querySelector('.process-headline')||{text:''});
 const d=p.querySelector('.process-description');const ul=p.querySelector('ul');const ps=p.querySelectorAll('p');
 return {num,h,p:d?inl(d):'',items:ul?ul.querySelectorAll('li').map(l=>tx(l)):[],goal:ps.length?inl(ps[ps.length-1]):''};}
if(process.argv[2]){const s=extract(fs.readFileSync(process.argv[2],'utf8'));console.log(JSON.stringify(s,null,1).slice(0,Number(process.argv[3]||6000)));}
export {imgs};
