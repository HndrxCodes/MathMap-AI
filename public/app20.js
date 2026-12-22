/* app20.js — meter pemakaian (Tutor & Navigator), jam reset lokal, dan kartu "MathMap · Adapts…" yang tumbuh. */
(function(){
'use strict';
const css=`
.umeter{margin:8px 0 0;padding:9px 12px;border-radius:12px;background:#14141f;border:1px solid #26263a;font:500 .78rem/1.35 var(--fc,'IBM Plex Sans',system-ui,sans-serif);color:#cbd5e1;overflow:hidden}
.umeter .ut{display:flex;justify-content:space-between;gap:8px;margin-bottom:6px}
.umeter .ub{height:5px;border-radius:3px;background:#26263a;overflow:hidden}
.umeter .uf{height:100%;width:0;border-radius:3px;background:#f5b94a;transition:width .6s var(--eo,cubic-bezier(.2,.8,.2,1)),background-color .3s}
.umeter.blk{border-color:rgba(251,113,133,.45);color:#fecdd3}
.umeter.blk .uf{background:#fb7185}
.umeter.in{animation:umin .42s var(--eo,cubic-bezier(.2,.8,.2,1))}
@keyframes umin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.umeter.in{animation:none}.umeter .uf{transition:none}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const hhmm=t=>{try{return new Date(t*1000).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}catch(e){return ''}};
const last={tutor:null,navigator:null};
let timer=null;

/* --- 1. jam reset lokal: "It resets in about 3 hours" -> "It resets at 6:40 PM" --- */
const _a=api;
api=async function(p,b,o){
  const r=await _a.apply(this,arguments);
  try{
    if(r&&r.error==='rate_limited'&&r.reset_at&&typeof r.reply==='string'&&r.reason!=='burst'&&r.reason!=='global_month'){
      const t=hhmm(r.reset_at);
      if(t)r.reply=r.reply.replace(/It resets in about [^.]+\./,'It resets at '+t+'.').replace(/try again in [^.]+\./,'try again at '+t+'.');
    }
    if(r&&r.usage&&r.usage.pocket){last[r.usage.pocket]=r.usage;render(r.usage.pocket)}
  }catch(e){}
  return r;
};

/* --- 2. meter --- */
function host(pocket){
  if(pocket==='tutor')return document.querySelector('.tut .tbar');
  return document.querySelector('.nvbar');
}
function inputs(pocket){
  return pocket==='tutor'?[document.getElementById('tin'),document.getElementById('tsend')]
                         :[document.getElementById('nvin'),document.getElementById('nvsend')];
}
function render(pocket){
  const h=host(pocket);if(!h)return;
  const u=last[pocket];
  let m=h.previousElementSibling;
  if(m&&!m.classList.contains('umeter'))m=null;
  if(!u||(!u.warn&&!u.blocked)){if(m)m.remove();unlock(pocket);return}
  const pct=Math.max(0,Math.min(100,Math.round(u.pct)));
  const t=u.blocked&&u.reset_at?`Resets at ${hhmm(u.reset_at)}`:'';
  const label=u.blocked?'Limit reached':`${pct}% of your ${pocket==='tutor'?'tutor':'Navigator'} help used`;
  if(!m){
    m=document.createElement('div');m.className='umeter in';
    m.innerHTML='<div class="ut"><span class="ul"></span><span class="ur"></span></div><div class="ub"><div class="uf"></div></div>';
    h.parentNode.insertBefore(m,h);
    m.querySelector('.uf').style.width='0%';
    requestAnimationFrame(()=>requestAnimationFrame(()=>{m.querySelector('.uf').style.width=pct+'%'}));
  }else m.querySelector('.uf').style.width=pct+'%';
  m.dataset.pocket=pocket;m.classList.toggle('blk',!!u.blocked);
  m.querySelector('.ul').textContent=label;m.querySelector('.ur').textContent=t;
  if(u.blocked){lock(pocket,u.reset_at)}else unlock(pocket);
}
function lock(pocket,resetAt){
  inputs(pocket).forEach(e=>{if(e){e.disabled=true;e.dataset.ulock='1'}});
  clearTimeout(timer);
  if(resetAt){const ms=resetAt*1000-Date.now();
    if(ms>0&&ms<6*3600e3)timer=setTimeout(()=>{last[pocket]=null;render(pocket)},ms+500)}
}
function unlock(pocket){
  inputs(pocket).forEach(e=>{if(e&&e.dataset.ulock){delete e.dataset.ulock;if(e.tagName==='INPUT'||e.tagName==='TEXTAREA')e.disabled=false}});
}
async function fetchUsage(pocket){
  try{const r=await _a('/usage?pocket='+pocket);const u=r&&r.usage;if(u&&u.pocket){last[pocket]=u;render(pocket)}}catch(e){}
}

/* --- 3. kartu "MathMap · Adapts…" tumbuh pelan, bukan muncul tiba-tiba --- */
let hadAmsg=false,seen={tutor:false,navigator:false};
function growAmsg(el){
  if(!el.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  /* tinggi layout asli: getBoundingClientRect ikut terskala animasi masuk .agent, sehingga kurang ~3px dan "melompat" di akhir */
  const h=parseFloat(getComputedStyle(el).height);
  if(!h)return;
  const box=el.parentNode,gap=parseFloat(getComputedStyle(box).rowGap)||12;
  const opt={duration:520,easing:'cubic-bezier(.2,.8,.2,1)'};
  el.style.overflow='hidden';
  /* celah dianimasikan di induknya (margin negatif membuat awal gerakan tertahan) */
  box.animate([{rowGap:'0px'},{rowGap:gap+'px'}],opt);
  const an=el.animate([
    {height:'0px',minHeight:'0px',opacity:0,transform:'translateY(-6px)'},
    {height:h+'px',minHeight:'0px',opacity:1,transform:'none'}
  ],opt);
  an.onfinish=an.oncancel=()=>{el.style.overflow=''};
}
new MutationObserver(()=>{
  const el=document.querySelector('.agent .amsg');
  if(el&&!hadAmsg)growAmsg(el);
  hadAmsg=!!el;
  for(const p of ['tutor','navigator']){
    const there=!!host(p);
    if(there&&!seen[p]){seen[p]=true;if(last[p])render(p);fetchUsage(p)}
    if(!there)seen[p]=false;
  }
}).observe(document.body,{childList:true,subtree:true});
})();
