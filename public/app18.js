/* 0023: AI tutor bergaya Navigator, simpan percakapan, motion */
(()=>{
const css=document.createElement('style');
css.textContent=`
.nvmath{margin:12px 0;padding:6px 12px;border:1px solid rgba(255,255,255,.1);border-radius:14px;background:rgba(255,255,255,.02);overflow-x:auto;overflow-y:hidden}
.nvmath .katex-display{margin:.45em 0}
.nvtl{display:block}
.sheet.tut .msgs{padding:4px 0 8px}
.sheet.tut .nvm.bot{margin:14px 0 4px}
.sheet.tut .msg.me{font-family:var(--fc);font-size:16px;line-height:1.55;letter-spacing:.012em;border-radius:18px 18px 5px 18px;padding:10px 14px;margin:12px 0 6px auto;max-width:88%;width:fit-content}
.tbar{display:flex;align-items:flex-end;gap:10px;padding-top:10px}
.tbar #tin{flex:1;min-width:0;min-height:44px;border:1px solid #26263a;border-radius:22px;background:#0f0f18;color:#e8ebf7;font:inherit;font-family:var(--fc);font-size:16px;padding:10px 16px;outline:none}
.tbar #tin::placeholder{color:#7b7b98}
.tbar #tin:focus{border-color:rgba(139,92,246,.55)}
.tbar .tsend{flex:0 0 40px;width:40px;height:40px;min-width:0;padding:0;border:0;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(135deg,#4a74f5,#9a5be8);box-shadow:0 4px 14px rgba(111,70,230,.35);cursor:pointer}
.tbar .tsend:disabled{opacity:.4;box-shadow:none}
.tbar .tsend:active:not(:disabled){transform:scale(.92)}
.tbar .tsend svg{width:18px;height:18px}
`;
document.head.appendChild(css);

const LK='mm_tutor2';
const load=()=>{try{return JSON.parse(localStorage[LK]||'{}')}catch(e){return {}}};
const store=m=>{try{const k=Object.keys(m);if(k.length>40)k.slice(0,k.length-40).forEach(x=>delete m[x]);localStorage[LK]=JSON.stringify(m)}catch(e){}};
const keyOf=(kind,item)=>(typeof SID!=='undefined'?SID:'')+'|'+kind+'|'+(kind==='summary'?((S.res&&S.res.total)||'')+'/'+((S.res&&S.res.correct)||'')+'/'+(S.res&&S.res.mode||''):((item&&item.id)||'')+'~'+(item&&item.chosen));
const persist=()=>{const t=S.t;if(!t||!t.key)return;const m=load();m[t.key]=t.log.filter(x=>!x.pending&&!x.error);store(m)};
const CHIPS={wrong:['Why is my answer wrong?','Show the correct steps'],right:['Is there a faster way?','Where could this trick me on a test?'],idk:['Where do I start?','Explain the idea first'],summary:['Explain my mistakes in one paragraph','Why should I start there?']};

function bot(m,i,last,busy){
  if(m.pending)return `<div class="nvm bot"><span class="mut">Thinking</span><span class="nvdots"><i></i><i></i><i></i></span></div>`;
  if(m.error){
    const lim=m.error==='rate_limited',off=m.error==='offline';
    const un=m.error==='unavailable';
    const title=lim?'Limit reached':off?'You are offline':un?'Tutor is unavailable':'Could not reach the tutor';
    const msg=lim?esc(m.text):off?'Your connection dropped. Reconnect and try again.':un?'The service did not answer. Try again in a moment.':'Your connection looks unstable. Check it and try again.';
    return `<div class="nvm bot"><div class="nvwarn">${ICO.warn}<div><b>${title}</b><p>${msg}</p>${last&&!busy&&!lim?`<button class="btn ghost" data-tretry="1">Try again</button>`:''}</div></div></div>`;
  }
  const fu=last&&!busy&&(m.followups||[]).length?`<div class="nvfu">${m.followups.map(q=>`<button class="nvfq" data-chip="${esc(q)}">${ICO.fu}<span>${esc(q)}</span></button>`).join('')}</div>`:'';
  const model=m.model?`<div class="nvmeta"><div>${esc(nvModel(m.model))} · Nebius Token Factory</div></div>`:'';
  return `<div class="nvm bot">${nvFmt(m.text)}<div class="nvft"><button class="nvic" data-tcopy="${i}" aria-label="Copy reply">${ICO.copy}</button>${last&&!busy?`<button class="nvic" data-tredo="1" aria-label="Write this reply again">${ICO.redo}</button>`:''}</div>${model}${fu}</div>`;
}
function render(){
  const box=document.getElementById('msgs'),t=S.t;if(!box||!t)return;
  const nm=(S.prof&&S.prof.name)?', '+esc(S.prof.name):'';
  let h='';
  if(!t.log.length){
    const k=t.ckey;
    h=`<div class="nvm bot"><div class="nvp">Hi${nm}. Ask me about ${t.kind==='summary'?'your results':'this question'}. Pick a suggestion or type your own.</div></div><div class="chips">${CHIPS[k].map(c=>`<button class="chip" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
  }else{
    const li=t.log.length-1;
    h=t.log.map((m,i)=>m.role==='me'?`<div class="msg me">${esc(m.text)}</div>`:bot(m,i,i===li,t.busy)).join('');
  }
  box.innerHTML=h;rich(box);
}
function upd(){const i=document.getElementById('tin'),b=document.getElementById('tsend');if(b)b.disabled=!!(S.t&&S.t.busy)||!(i&&i.value.trim())}
function toEnd(){const box=document.getElementById('msgs');if(!box)return;const b=box.querySelectorAll('.nvm.bot'),l=b[b.length-1];if(l)box.scrollTo({top:Math.max(0,l.offsetTop-8),behavior:'smooth'})}

window.tutorSheet=function(kind,item){
  const ckey=kind==='summary'?'summary':item.chosen==null?'idk':item.is_correct?'right':'wrong';
  const key=keyOf(kind,item);
  S.t={kind,data:kind==='summary'?summaryData():item,ckey,key,hist:[],log:(load()[key]||[]).slice(),busy:false};
  ov.innerHTML=`<div class="ov"><div class="sheet tall tut"><div class="row"><b>AI tutor</b><button class="x" id="tclose" aria-label="Close">✕</button></div><div id="msgs" class="msgs"></div><div class="tbar"><input id="tin" placeholder="Ask anything…" autocomplete="off" enterkeyhint="send"><button class="tsend" id="tsend" aria-label="Send" disabled>${ICO.up}</button></div></div></div>`;
  render();upd();
  const box=document.getElementById('msgs');if(box&&S.t.log.length)box.scrollTop=box.scrollHeight;
  const inp=document.getElementById('tin');if(inp)inp.addEventListener('input',upd);
};
function histOf(t){const out=[];t.log.forEach(m=>{if(m.pending||m.error)return;out.push({role:m.role==='me'?'user':'assistant',content:m.text})});return out}
window.ask=async function(text,opt){
  const t=S.t;opt=opt||{};text=String(text||'').trim();if(!t||!text||t.busy)return;
  const inp=document.getElementById('tin');if(inp&&!opt.keep){inp.value=''}
  if(!opt.keep)t.log.push({role:'me',text});
  t.log.push({role:'bot',pending:true});t.busy=true;render();upd();
  const box=document.getElementById('msgs');if(box)box.scrollTo({top:box.scrollHeight,behavior:'smooth'});
  const hist=histOf({log:t.log.slice(0,-1)}).slice(0,-1);
  let r;
  if(navigator.onLine===false)r={error:'offline',reply:''};
  else{try{r=await api('/tutor',{kind:t.kind,message:text,data:t.data,history:hist.slice(-20),student_id:SID,regen:!!opt.regen},{quiet:true})}catch(e){r={error:'network',reply:''}}}
  t.busy=false;t.log=t.log.filter(m=>!m.pending);
  if(r.error||!r.reply)t.log.push({role:'bot',error:['rate_limited','offline','network'].includes(r.error)?r.error:'unavailable',text:r.reply||'',retry:{text}});
  else t.log.push({role:'bot',text:r.reply,followups:r.followups||[],model:r.model||''});
  persist();
  if(S.t!==t||!document.getElementById('msgs'))return;
  render();upd();
  setTimeout(toEnd,30);
};
ov.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('button');if(!b||!S.t||!S.t.log)return;const d=b.dataset;
  if(d.tcopy!==undefined){
    e.stopImmediatePropagation();
    const m=S.t.log[+d.tcopy];if(!m)return;const txt=nvCopyText(m.text);let ok=false;
    try{await navigator.clipboard.writeText(txt);ok=true}catch(x){try{const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(y){}}
    if(!ok)return;b.classList.add('ok');b.innerHTML=ICO.check;
    setTimeout(()=>{if(b.isConnected){b.classList.remove('ok');b.innerHTML=ICO.copy}},1500);return;
  }
  if(d.tredo||d.tretry){
    e.stopImmediatePropagation();const t=S.t;if(t.busy)return;
    if(d.tretry){const m=t.log[t.log.length-1];if(!m||!m.retry)return;t.log.pop();return ask(m.retry.text,{keep:true})}
    const li=t.log.length-1,u=t.log[li-1];if(!u||u.role!=='me')return;t.log.pop();return ask(u.text,{keep:true,regen:true});
  }
},true);
})();
(()=>{
/* Halaman sebelumnya, pulihkan halaman saat refresh */
const RK='mm_route',SK='mm_sel';
const jget=k=>{try{return JSON.parse(localStorage[k]||'null')}catch(e){return null}};
const jset=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
const jdel=k=>{try{localStorage.removeItem(k)}catch(e){}};
let booted=false;
['goalScreen','resultScreen','historyScreen','practiceScreen','navScreen'].forEach(n=>{
  const f=window[n];if(typeof f!=='function')return;
  window[n]=function(){
    if(n==='goalScreen'&&!booted){
      booted=true;
      const sel=jget(SK);if(sel){S.goal=sel.goal||null;S.exam=sel.exam||null;S.topics=sel.topics||[]}
      if(!jget('mm_active')){
        if(jget('mm_ad')&&window.adResume&&window.adResume())return;
        const r=jget(RK);
        if(r&&r.n==='navScreen')return window.navScreen();
        if(r&&r.n==='historyScreen')return window.historyScreen();
        if(r&&r.n==='resultScreen'&&S.res&&S.res.total){S.fromHist=false;return window.resultScreen()}
      }
    }
    if(n!=='navScreen')S.cur={n,fh:!!S.fromHist};
    if(n==='goalScreen'){jdel(RK);jset(SK,{goal:S.goal,exam:S.exam,topics:S.topics})}
    else if(n==='practiceScreen')jdel(RK);
    else if(n==='resultScreen'&&S.fromHist)jset(RK,{n:'historyScreen'});
    else jset(RK,{n});
    if(n==='practiceScreen'&&window.dropActive)window.dropActive();
    return f.apply(this,arguments);
  };
});
const _sp=window.startPractice;
if(_sp)window.startPractice=function(){S.pprev=S.cur||{n:'goalScreen',fh:false};return _sp.apply(this,arguments)};
window.practiceBack=function(){
  const p=S.pprev||{n:'goalScreen',fh:false};S.practice=null;S.fromHist=!!p.fh;
  if(window.dropActive)window.dropActive();
  const f=window[p.n];
  if(p.n==='resultScreen'&&!(S.res&&S.res.total))return window.goalScreen();
  return (f||window.goalScreen).call(window);
};
})();
(()=>{
/* Motion */
const css=document.createElement('style');
css.textContent=`
:root{--eo:cubic-bezier(.2,.8,.2,1);--spring:cubic-bezier(.34,1.56,.64,1)}
@keyframes mpop{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:none}}
@keyframes mfade{from{opacity:0}to{opacity:1}}
@keyframes mup{from{transform:translateY(36px);opacity:0}to{transform:none;opacity:1}}
@keyframes stg{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes mpage{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.pcard{animation:mpop .23s var(--eo) backwards}
.pov,.ov{animation:mfade .2s ease-out backwards}
.sheet{animation:mup .26s var(--eo) backwards}
#nvmenu{animation:mpop .2s var(--eo) backwards;transform-origin:top right}
.stg{animation:stg .42s var(--eo) backwards}
.pg{animation:mpage .22s var(--eo) backwards}
/* menu utama dan Prepare for a Test: lebih pelan dan halus */
#app.calm .stg{animation-duration:.85s;animation-timing-function:cubic-bezier(.22,1,.36,1)}
#app.calm .pg{animation-duration:.6s;animation-timing-function:cubic-bezier(.22,1,.36,1)}
@keyframes barin{from{opacity:0;transform:translateY(100%)}to{opacity:1;transform:none}}
@keyframes barind{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.bar.bin{animation:barin .42s var(--eo) backwards}
@media (min-width:900px){.menu .bar.bin{animation-name:barind}}
#nvfab{transition:opacity .2s ease,bottom .42s var(--eo)}
.btn,.pill,.chip,.hbtn,.card.pick,.tc,.opt,.nvfq,.nvic,.x,.num,.nvsend,.tsend{transition:transform .4s var(--spring),background-color .15s,border-color .15s,box-shadow .2s,opacity .15s}
.btn:active:not(:disabled),.pill:active,.chip:active,.hbtn:active,.card.pick:active,.tc:active,.opt:active,.nvfq:active,.nvic:active,.x:active,.num:active{transform:scale(.96)!important;transition-duration:.08s}
@media (max-width:700px){body .sheet.tall>*{zoom:.92}}
@media (prefers-reduced-motion:reduce){.pcard,.pov,.ov,.sheet,#nvmenu,.stg,.pg,.bar.bin{animation:none!important}#nvfab{transition:none}}
`;
document.head.appendChild(css);
const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
let tap=null;
addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button,a,[data-l]');if(!b)return;const r=b.getBoundingClientRect();tap={x:r.left+r.width/2,y:r.top+r.height/2};
  if(navigator.vibrate&&b.matches('.opt,.pill,.chip'))try{navigator.vibrate(8)}catch(x){}},true);
const origin=el=>{if(!tap)return;const r=el.getBoundingClientRect();el.style.transformOrigin=(tap.x-r.left)+'px '+(tap.y-r.top)+'px'};
const STEP=75,CALM=115;
const stagger=(els,step)=>{if(reduce)return;[...els].slice(0,14).forEach((el,i)=>{el.classList.remove('stg');void el.offsetWidth;el.style.animationDelay=Math.min(i*(step||(app.classList.contains('calm')?CALM:STEP)),1100)+'ms';el.classList.add('stg')})};
new MutationObserver(ms=>{
  for(const m of ms)for(const n of m.addedNodes){
    if(n.nodeType!==1)continue;
    const c=n.matches('.pcard')?n:n.querySelector&&n.querySelector('.pcard');
    if(c)origin(c);
  }
}).observe(document.getElementById('ov')||document.body,{childList:true,subtree:true});
const nvm=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.id==='nvmenu'){n.style.transformOrigin='top right'}}});
nvm.observe(document.body,{childList:true});
/* Halaman baru: fade/rise; kartu: stagger 50 ms */
let lastSig='',lastCards='',lastInput=0,hadBar=false;
addEventListener('input',()=>{lastInput=Date.now()},true);
const app=document.getElementById('app');
new MutationObserver(()=>{
  const h=app.querySelector('h1,.nvtop,.top');
  const st=app.querySelector('.stem');
  const sig=st?'Q|'+st.textContent:(h?h.textContent:'')+'|'+(app.firstElementChild?app.firstElementChild.className:'');
  app.classList.toggle('calm',!!(app.querySelector('.menu')||(S.goal==='test_prep'&&app.querySelector('#sback'))));
  if(sig!==lastSig&&!reduce){lastSig=sig;[...app.children].filter(x=>!x.matches('.bar,.nvtop,style,script')).forEach(x=>x.classList.add('pg'))}
  const cards=app.querySelectorAll('.card.pick,.tc');
  const cs=[...cards].map(x=>x.textContent).join('~');
  if(cards.length&&cs!==lastCards&&Date.now()-lastInput>600)stagger(cards);
  lastCards=cs;
  const mb=app.querySelector('.menu .bar');       /* tombol aksi baru muncul: naik dengan ease-out, bersamaan dengan Navigator */
  if(mb&&!hadBar&&!reduce)mb.classList.add('bin');
  hadBar=!!mb;
  app.querySelectorAll('details.acc[open] .accb:not([data-st])').forEach(b=>{b.dataset.st='1';stagger(b.querySelectorAll('.path>*,.accb>.card,:scope>.card'),STEP)});
}).observe(app,{childList:true});
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType===1&&n.id==='expanel')stagger(n.querySelectorAll('.card.pick,h2,.xchips'))}}).observe(app,{childList:true,subtree:true});
document.addEventListener('toggle',e=>{
  const d=e.target;if(!(d&&d.matches&&d.matches('details.acc'))||!d.open)return;
  const b=d.querySelector('.accb');if(!b)return;
  stagger(b.querySelectorAll('.path>*,.card,.lm'),STEP);
},true);
})();

(()=>{
/* Donut: ring terisi menyapu searah jarum jam, angka naik dari 0 */
const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const TOTAL=1200;
function run(d){
  if(d.dataset.an)return;d.dataset.an='1';if(reduce||!d.animate)return;
  const C=2*Math.PI*46,cs=[...d.querySelectorAll('circle[stroke-dasharray]')];
  cs.forEach(c=>{
    const fin=c.getAttribute('stroke-dasharray'),f=c.style.filter;
    if(f)c.style.filter='none';
    const a=c.animate([{strokeDasharray:'0.01 '+C,opacity:0},{opacity:1,offset:.1},{strokeDasharray:fin,opacity:1}],{duration:TOTAL,easing:'cubic-bezier(.25,.1,.25,1)',fill:'backwards'});
    a.onfinish=()=>{if(f)c.style.filter=f};
  });
  const t=d.querySelector('text');
  if(t){const m=/^(\d+)\/(\d+)$/.exec(t.textContent||'');if(m){const n=+m[1],tot=m[2],t0=performance.now();
    const tick=now=>{const k=Math.min(1,(now-t0)/TOTAL),e=1-Math.pow(1-k,3);t.textContent=Math.round(n*e)+'/'+tot;if(k<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}}
}
const scan=()=>document.querySelectorAll('.donut:not([data-an])').forEach(run);
new MutationObserver(scan).observe(document.getElementById('app'),{childList:true,subtree:true});
scan();
})();

(()=>{
/* Hapus riwayat: ikon trash -> pilih -> konfirmasi */
const css=document.createElement('style');
css.textContent=`
.pov.low{padding:0 20px}
button,.btn,.card.pick{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.hsel .card.pick[data-h],.card.pick[data-h]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.x.hdel{color:#ff7497;border-color:rgba(243,58,106,.45);background:rgba(243,58,106,.08)}
.x.hdel.on{background:rgba(243,58,106,.22)}
.x.hdel svg{width:18px;height:18px}
.hsel .card.pick[data-h]{position:relative;padding-left:52px}
.hsel .card.pick[data-h]::before{content:"";position:absolute;left:16px;top:50%;width:20px;height:20px;margin-top:-10px;border-radius:50%;border:2px solid #4a4a66;box-sizing:border-box;transition:background .15s,border-color .15s}
.hsel .card.pick[data-h].sel{border-color:rgba(243,58,106,.55)}
.hsel .card.pick[data-h].sel::before{border-color:#f33a6a;background:#f33a6a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center/13px no-repeat}
`;
document.head.appendChild(css);
const TR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/></svg>';
const H={mode:false,sel:new Set()};
const root=()=>document.getElementById('hback')&&document.getElementById('hback').closest('.row').parentElement;
const _h=window.historyScreen;
window.historyScreen=async function(){
  H.mode=false;H.sel=new Set();
  const r=await _h.apply(this,arguments);
  const row=document.getElementById('hback');
  if(row){const sp=row.parentElement.lastElementChild;
    if(S.hist&&S.hist.length&&sp&&sp.tagName==='SPAN')sp.outerHTML=`<button class="x hdel" id="hdel" aria-label="Delete history">${TR}</button>`}
  return r;
};
function bar(){
  let b=document.getElementById('hbar');
  if(!H.mode){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.className='bar';b.id='hbar';b.innerHTML='<button class="btn ghost" id="hall"></button><button class="btn danger solid" id="hrm" disabled></button>';app.appendChild(b)}
  const all=S.hist.length&&H.sel.size===S.hist.length;
  b.querySelector('#hall').textContent=all?'Clear selection':'Select all';
  const r=b.querySelector('#hrm');r.disabled=!H.sel.size;r.textContent=H.sel.size?`Delete (${H.sel.size})`:'Delete';
}
function mode(on){
  H.mode=on;H.sel=new Set();
  const r=root();if(r)r.classList.toggle('hsel',on);
  const b=document.getElementById('hdel');if(b)b.classList.toggle('on',on);
  app.querySelectorAll('.card.pick[data-h]').forEach(c=>c.classList.remove('sel'));
  bar();
}
let lp=null,lpHit=false;
app.addEventListener('pointerdown',e=>{
  const c=e.target.closest&&e.target.closest('.card.pick[data-h]');if(!c||H.mode)return;
  const x=e.clientX,y=e.clientY;lpHit=false;
  lp={x,y,t:setTimeout(()=>{lpHit=true;lp=null;mode(true);const i=+c.dataset.h;H.sel.add(i);c.classList.add('sel');bar();try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}},450)};
},true);
const lpEnd=()=>{if(lp){clearTimeout(lp.t);lp=null}if(lpHit)setTimeout(()=>{lpHit=false},350)};
app.addEventListener('pointermove',e=>{if(lp&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>10)lpEnd()},true);
['pointerup','pointercancel','scroll'].forEach(n=>addEventListener(n,lpEnd,true));
app.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('.card.pick[data-h]'))e.preventDefault()});
app.addEventListener('click',e=>{
  if(lpHit){lpHit=false;e.stopImmediatePropagation();e.preventDefault();return}
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='hdel'){e.stopImmediatePropagation();return mode(!H.mode)}
  if(H.mode&&b.dataset.h!==undefined){
    e.stopImmediatePropagation();const i=+b.dataset.h;
    if(H.sel.has(i)){H.sel.delete(i);b.classList.remove('sel')}else{H.sel.add(i);b.classList.add('sel')}
    return bar();
  }
  if(b.id==='hall'){
    e.stopImmediatePropagation();const all=H.sel.size===S.hist.length;H.sel=new Set(all?[]:S.hist.map((_,i)=>i));
    app.querySelectorAll('.card.pick[data-h]').forEach(c=>c.classList.toggle('sel',H.sel.has(+c.dataset.h)));return bar();
  }
  if(b.id==='hrm'){
    e.stopImmediatePropagation();const n=H.sel.size;if(!n)return;
    const all=n===S.hist.length;
    ov.innerHTML=`<div class="pov still low" id="pbk"><div class="pcard"><b style="font-size:1.1rem">${all?'Remove all history?':'Remove '+n+(n>1?' tests':' test')+'?'}</b><p class="mut" style="margin:10px 0 18px">They disappear from your history. Your progress and topic levels stay.</p><div class="acts" style="margin:0"><button class="btn ghost" id="hcfno">Cancel</button><button class="btn danger solid" id="hcfyes">Remove</button></div></div></div>`;return;
  }
},true);
ov.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(b.id==='hcfno'){e.stopImmediatePropagation();return closeOv()}
  if(b.id==='hcfyes'){
    e.stopImmediatePropagation();b.disabled=true;
    const ids=[...H.sel].map(i=>S.hist[i]&&S.hist[i].session_id).filter(Boolean),all=H.sel.size===S.hist.length;
    try{
      await api('/history/delete',all?{student_id:SID,all:true}:{student_id:SID,session_ids:ids});
      try{ids.forEach(x=>{localStorage.removeItem('mm_ans_'+x);localStorage.removeItem('mm_q_'+x)})}catch(x){}
      try{const r=await api('/baseline/result/'+SID);S.res=r&&r.total?r:null}catch(x){}
      closeOv();return window.historyScreen();
    }catch(err){b.disabled=false;alert('Could not remove. Please try again.')}
  }
},true);
})();
/* END app18.js */
