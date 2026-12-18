(()=>{
/* Report / feedback (patch 0030).
   Satu dialog untuk semua jenis laporan, dengan titik masuk di tempat user biasanya menemukan masalah:
   - layar soal: ikon bendera di baris atas (dekat tombol keluar)
   - hasil tes: tautan "Report a problem" di bawah tiap pembahasan
   - AI tutor: ikon bendera di header sheet
   - Navigator: item di menu titik tiga
   - profil: tombol "Send feedback"
   - menu utama: tautan kecil di bawah daftar kartu
   Dialog dipasang di <body> (bukan #ov), jadi sheet tutor di belakangnya tidak hilang. */
const FLAG='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>';
const OKI='<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#5be6d2" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg>';
const REASONS={
  question:['Wrong answer key','Unclear question','Math looks broken','Other'],
  tutor:['Incorrect explanation','Confusing','Off topic','Other']
};
const TITLES={question:'Report this question',tutor:'Report this answer',bug:'Report a problem',idea:'Send feedback'};
const HINTS={
  question:'Tell us what is wrong. We check every report.',
  tutor:'What was wrong with the tutor answer?',
  bug:'What went wrong? Tell us what you did and what you saw.',
  idea:'What would make MathMap better for you?'
};
const PH={question:'Add details (optional)',tutor:'Add details (optional)',bug:'Describe the problem',idea:'Your idea or feedback'};
const esc2=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let R=null,lastFocus=null;

const css=document.createElement('style');
css.textContent=`
.rptb{color:#a2a2bd}
.rptb:hover,.rptb:focus-visible{color:#eeeef8;border-color:#3a3a55}
.rlink{display:block;margin:14px auto 4px;padding:12px 14px;min-height:44px;background:none;border:0;color:#a2a2bd;font:500 .85rem/1.2 var(--fc,'IBM Plex Sans',system-ui,sans-serif);text-decoration:underline;text-underline-offset:3px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.rlink:hover,.rlink:focus-visible{color:#eeeef8}
.rpt{max-width:440px}
.rpt .rh{margin:8px 0 0;font-size:.92rem}
.rpills{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.rpills .pill{display:inline-flex;padding:9px 14px;font-size:.85rem;min-height:40px;align-items:center}
.rpt textarea{display:block;width:100%;box-sizing:border-box;min-height:104px;max-height:32vh;resize:vertical;margin-top:14px;padding:12px 14px;border-radius:14px;border:1px solid #2a2a40;background:#000;color:var(--tx,#eeeef8);font:inherit;font-size:16px;line-height:1.5;outline:none;-webkit-appearance:none;appearance:none}
.rpt textarea:focus{border-color:var(--bl,#3d6bff);box-shadow:0 0 0 3px rgba(61,107,255,.25)}
.rcnt{display:flex;justify-content:space-between;gap:10px;margin-top:6px;font-size:.78rem;min-height:1.2em}
.rerr{color:#ff7497}
.rok{text-align:center;padding:10px 0 2px}
.rok b{display:block;margin-top:10px;font-size:1.1rem}
.rok p{margin:6px 0 16px}
@media(prefers-reduced-motion:reduce){.rlink,.rptb{transition:none}}
`;
document.head.appendChild(css);

/* ---- konteks ---- */
const trim=(x,n)=>String(x==null?'':x).replace(/\s+/g,' ').trim().slice(0,n);
function curQuestion(){
  try{const q=(window.__exq&&window.__exq())||(window.__adq&&window.__adq());if(q)return {id:q.id,stem:q.stem}}catch(e){}
  try{const q=S.qs&&S.qs[S.i];if(q)return {id:q.id||q.soal_id||'',stem:q.stem||''}}catch(e){}
  return {id:'',stem:''};
}
function screenName(){
  try{const a=document.getElementById('app');
    if(a.querySelector('.menu'))return 'menu';if(a.querySelector('.qa,.stem'))return 'question';
    if(a.querySelector('.rgrid'))return 'result';if(a.querySelector('.nvtop'))return 'navigator'}catch(e){}
  return '';
}
function baseCtx(){
  let ctx={screen:screenName(),goal:'',exam:''};
  try{ctx.goal=S.goal||'';ctx.exam=S.exam||''}catch(e){}
  return ctx;
}
function fromQuestionScreen(){
  const q=curQuestion(),ctx=baseCtx();
  const st=document.querySelector('#app .stem');
  ctx.stem=trim(q.stem||(st&&st.textContent),400);
  try{ctx.n=(S.i||0)+1}catch(e){}
  return {kind:'question',ref:q.id||'',ctx};
}
function fromReview(btn){
  const d=btn.closest('details'),ctx=baseCtx();let ref='';
  const i=+(btn.dataset.ri||-1);
  try{const rv=(S.res&&S.res.review)||[];const q=rv[i];if(q)ref=q.id||q.soal_id||q.qid||''}catch(e){}
  if(d){const st=[...d.children].find(c=>c.tagName==='DIV'&&!c.classList.contains('math'));ctx.stem=trim(st&&st.textContent,400);
    const sm=d.querySelector('summary');ctx.summary=trim(sm&&sm.textContent,80)}
  ctx.n=i+1;
  return {kind:'question',ref,ctx};
}
function fromTutor(){
  const ctx=baseCtx();let ref='';
  try{const t=S.t;ctx.tutor_kind=t.kind;const dt=t.data||{};ref=dt.id||dt.soal_id||'';ctx.stem=trim(dt.stem,300);
    const bots=(t.log||[]).filter(m=>m.role==='bot'&&m.text);const last=bots[bots.length-1];
    if(last){ctx.reply=trim(last.text,700);ctx.model=last.model||''}
    const me=(t.log||[]).filter(m=>m.role==='me');if(me.length)ctx.asked=trim(me[me.length-1].text,200)}catch(e){}
  return {kind:'tutor',ref,ctx};
}

/* ---- dialog ---- */
function pillsHtml(){
  const list=R.kind==='bug'||R.kind==='idea'
    ?[['bug','Problem'],['idea','Idea']]
    :(REASONS[R.kind]||[]).map(x=>[x,x]);
  const isKind=R.kind==='bug'||R.kind==='idea';
  return list.map(p=>{const on=isKind?R.kind===p[0]:R.reason===p[0];
    return `<button type="button" class="pill ${on?'on':''}" data-rp="${esc2(p[0])}" aria-pressed="${on}">${esc2(p[1])}</button>`}).join('');
}
function render(){
  const box=document.getElementById('rpt-card');if(!box)return;
  if(R.done){
    box.innerHTML=`<div class="rok">${OKI}<b>Thanks, we got it</b><p class="mut">Your report helps us fix MathMap.</p><button class="btn full" id="rdone" style="margin-top:0">Done</button></div>`;
    const b=document.getElementById('rdone');if(b)b.focus();return;
  }
  const need=R.kind==='bug'||R.kind==='idea';
  box.innerHTML=`<div class="row"><b id="rptt" style="font-size:1.1rem">${esc2(TITLES[R.kind]||'Send feedback')}</b><button class="x" id="rclose" aria-label="Close">✕</button></div>
  <p class="mut rh">${esc2(HINTS[R.kind]||'')}</p>
  <div class="rpills" role="group" aria-label="Type">${pillsHtml()}</div>
  <textarea id="rmsg" maxlength="800" rows="4" placeholder="${esc2(PH[R.kind]||'')}" aria-label="${need?'Description':'Details'}">${esc2(R.msg)}</textarea>
  <div class="rcnt"><span class="rerr" id="rerr" role="alert">${esc2(R.err||'')}</span><span class="mut" id="rn">${R.msg.length}/800</span></div>
  <button class="btn full" id="rsend" style="margin-top:6px" ${R.busy?'disabled':''}>${R.busy?'Sending…':'Send'}</button>`;
}
function open(o){
  close(true);
  R={kind:o.kind||'bug',ref:o.ref||'',ctx:o.ctx||baseCtx(),reason:'',msg:'',err:'',busy:false,done:false};
  lastFocus=document.activeElement;
  const el=document.createElement('div');
  el.className='pov';el.id='rpt-ov';el.style.zIndex='120';
  el.innerHTML='<div class="pcard rpt" id="rpt-card" role="dialog" aria-modal="true" aria-labelledby="rptt"></div>';
  document.body.appendChild(el);render();
  if(R.kind==='bug'||R.kind==='idea'){const t=document.getElementById('rmsg');if(t)t.focus()}
  else{const b=document.getElementById('rclose');if(b)b.focus()}
}
function close(quiet){
  const el=document.getElementById('rpt-ov');if(el)el.remove();
  if(!quiet&&lastFocus&&lastFocus.isConnected&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}
  R=null;
}
async function send(){
  if(!R||R.busy)return;
  const t=document.getElementById('rmsg');R.msg=t?t.value:R.msg;
  const need=R.kind==='bug'||R.kind==='idea';
  if(need&&R.msg.trim().length<3){R.err='Please add a short description.';render();const x=document.getElementById('rmsg');if(x)x.focus();return}
  R.busy=true;R.err='';render();
  let ok=false,msg='Could not send. Check your connection and try again.';
  try{
    const r=await fetch('/api/report',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({kind:R.kind,reason:R.reason,message:R.msg,ref:R.ref,ctx:R.ctx})});
    if(r.ok){const j=await r.json();if(j.ok)ok=true;else if(j.reply)msg=j.reply}
  }catch(e){}
  if(!R)return;
  R.busy=false;
  if(ok){R.done=true;render();const me=R;setTimeout(()=>{if(R===me&&R.done)close()},2200)}
  else{R.err=msg;render()}
}
window.openReport=open;

document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.rpt){
    e.preventDefault();e.stopPropagation();
    const mn=t.closest('#nvmenu');if(mn)mn.remove();   // menu titik tiga menutup sendiri
    const k=t.dataset.rpt;
    if(t.classList.contains('rlink')&&t.dataset.ri!==undefined)return open(fromReview(t));
    if(k==='question')return open(fromQuestionScreen());
    if(k==='tutor')return open(fromTutor());
    return open({kind:k,ctx:baseCtx()});
  }
  if(!R)return;
  if(t.id==='rclose'||t.id==='rdone'){e.stopPropagation();return close()}
  if(t.id==='rsend'){e.stopPropagation();return send()}
  if(t.dataset.rp!==undefined){
    e.stopPropagation();const tx=document.getElementById('rmsg');if(tx)R.msg=tx.value;
    if(R.kind==='bug'||R.kind==='idea')R.kind=t.dataset.rp;else R.reason=R.reason===t.dataset.rp?'':t.dataset.rp;
    R.err='';render();
  }
},true);
document.addEventListener('click',e=>{if(R&&e.target.id==='rpt-ov')close()},false);
document.addEventListener('input',e=>{if(R&&e.target.id==='rmsg'){R.msg=e.target.value;const n=document.getElementById('rn');if(n)n.textContent=R.msg.length+'/800';if(R.err){R.err='';const x=document.getElementById('rerr');if(x)x.textContent=''}}});
document.addEventListener('keydown',e=>{
  if(!R)return;
  if(e.key==='Escape'){e.stopPropagation();close();return}
  if(e.key==='Tab'){  // fokus tetap di dalam dialog
    const f=[...document.querySelectorAll('#rpt-card button:not(:disabled),#rpt-card textarea')];if(!f.length)return;
    const i=f.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}
  }
},true);

/* ---- titik masuk: dipasang otomatis saat layar berganti ---- */
function inject(){
  const app=document.getElementById('app');if(!app)return;
  // 1. layar soal
  app.querySelectorAll('.top.row').forEach(r=>{
    const q=r.querySelector('#quit');
    if(q&&!r.querySelector('.rptb'))q.insertAdjacentHTML('beforebegin',`<button class="x rptb" data-rpt="question" aria-label="Report a problem with this question" title="Report a problem">${FLAG}</button>`);
  });
  // 2. pembahasan di halaman hasil
  app.querySelectorAll('button[data-ask],button[data-exask],button[data-pask]').forEach(b=>{
    if(b.nextElementSibling&&b.nextElementSibling.classList.contains('rlink'))return;
    const i=b.dataset.ask!==undefined?b.dataset.ask:b.dataset.exask!==undefined?b.dataset.exask:b.dataset.pask;
    b.insertAdjacentHTML('afterend',`<button class="rlink" data-rpt="question" data-ri="${esc2(i)}">Report a problem with this question</button>`);
  });
  // 3. menu utama
  const ml=app.querySelector('.menu .mleft');
  if(ml&&!ml.querySelector('.rlink'))ml.insertAdjacentHTML('beforeend','<button class="rlink" data-rpt="bug">Report a problem or send feedback</button>');
}
function injectOv(){
  const ov=document.getElementById('ov');if(!ov)return;
  // 4. header AI tutor
  const th=ov.querySelector('.sheet.tut > .row');
  if(th&&!th.querySelector('.rptb')){const c=th.querySelector('#tclose');
    if(c)c.insertAdjacentHTML('beforebegin',`<button class="x rptb" data-rpt="tutor" aria-label="Report a problem with this answer" title="Report a problem" style="margin-left:auto;margin-right:8px">${FLAG}</button>`)}
  // 5. profil
  const sv=ov.querySelector('#pfsave');
  if(sv&&!ov.querySelector('.pcard [data-rpt]')&&!ov.querySelector('#pfskip'))
    sv.insertAdjacentHTML('afterend','<button class="btn ghost full" style="margin-top:8px" data-rpt="idea">Send feedback</button>');
}
function injectMenu(){
  // 6. menu titik tiga Navigator
  const m=document.getElementById('nvmenu');
  if(m&&!m.querySelector('[data-rpt]'))
    m.insertAdjacentHTML('beforeend',`<button type="button" data-rpt="bug">${FLAG}<span>Report a problem</span></button>`);
}
let q=0;
const run=()=>{q=0;try{inject();injectOv();injectMenu()}catch(e){}};
const sched=()=>{if(!q)q=requestAnimationFrame(run)};
const app=document.getElementById('app'),ov=document.getElementById('ov');
if(app)new MutationObserver(sched).observe(app,{childList:true,subtree:true});
if(ov)new MutationObserver(sched).observe(ov,{childList:true,subtree:true});
new MutationObserver(sched).observe(document.body,{childList:true});
sched();
})();
