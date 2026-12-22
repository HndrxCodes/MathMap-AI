(()=>{
// Latihan ujian SAT / SNBT: kartu bagian (PK/PM atau 4 domain), jumlah soal, tingkat kesulitan, timer, gambar SVG, hasil.
const BANK=['sat','snbt'];
const FL={easy:'#2de2b4',medium:'#3b9cff',hard:'#ff4f8b'};
const LBL={easy:'Easy',medium:'Medium',hard:'Hard'};
const SUB={PK:['Quantitative Knowledge (PK)','Calculation and problem solving. About 60 s per question. Questions are in Indonesian.'],
           PM:['Mathematical Reasoning (PM)','Real-life context problems. About 90 s per question. Questions are in Indonesian.']};
const MAXQ=30;
let CFG={},X=null,EX=null,TM=null,PT=null;
const XK='mm_exa';
window.__exq=()=>{const q=EX&&EX.qs&&EX.qs[EX.i];return q?{id:q.id,stem:q.stem||''}:null};   // dipakai tombol Report (app19.js)
const isBank=()=>S.goal==='test_prep'&&BANK.includes(S.exam);
const css=document.createElement('style');
css.textContent=`.xchips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.xchip{border:1px solid #2a3050;background:#151b33;color:#e8ebf7;border-radius:999px;padding:8px 14px;font:inherit;cursor:pointer}
.xchip.on{box-shadow:0 0 0 1px currentColor;background:#1b2447}
.xdot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:middle}
.xfig{background:rgba(255,255,255,.03);border-radius:12px;padding:8px;margin:10px 0;color:#e8ebf7}.xfig svg{width:100%;height:auto;max-height:280px;display:block}
.xtm{font:700 14px 'JetBrains Mono',ui-monospace,monospace;padding:6px 10px;border-radius:10px;background:#151b33;border:1px solid #2a3050}
.xtm.low{color:#f87171;border-color:#f87171}
.xbar{height:8px;border-radius:6px;background:#2a3050;overflow:hidden;margin:6px 0}.xbar i{display:block;height:100%}
input.xr{width:100%}`;
document.head.appendChild(css);
// opsi berupa kalimat panjang dalam \text{...} tidak dibungkus baris oleh KaTeX: tampilkan sebagai teks biasa
const plainOpt=t=>{const m=/^\\text\{([^{}]*)\}$/.exec(t);return m&&m[1].length>28?m[1]:null};
const putOpt=(el,t)=>{const pl=plainOpt(t);if(pl!==null)el.textContent=pl;else tex(el,t)};
const fmt=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const cfg=async e=>CFG[e]||(CFG[e]=await api('/exam-bank/'+e+'/config'));

// ---------- panel pengaturan di layar "Which test?" ----------
const fresh=c=>({exam:S.exam,sub:(c.subtests||[]).map(x=>x.subtest),dom:(c.domains||[]).map(x=>x.domain),n:20,lv:['easy','medium','hard'],order:'mixed'});
function pool(c){const lv=c.levels.filter(l=>X.lv.includes(l.level)).reduce((a,l)=>a+l.count,0);return Math.max(1,Math.min(MAXQ,lv,c.max_per_session))}
function panelHTML(c){
  const mx=pool(c);if(X.n>mx)X.n=mx;
  const parts=S.exam==='snbt'
    ?'<h2>Which part?</h2><p class="mut">Choose one or both.</p>'+Object.keys(SUB).map(k=>`<button class="card pick ${X.sub.includes(k)?'on':''}" data-xs="${k}"><b>${SUB[k][0]}</b><div class="mut">${SUB[k][1]}</div></button>`).join('')
    :'<h2>Which areas?</h2><p class="mut">All four areas are selected. Tap to remove any you do not need.</p>'+c.domains.map(d=>`<button class="card pick ${X.dom.includes(d.domain)?'on':''}" data-xd="${esc(d.domain)}"><b>${esc(d.domain)}</b><div class="mut">${d.count} questions</div></button>`).join('');
  const all=X.lv.length===3;
  const chips=`<button class="xchip ${all?'on':''}" data-xl="mix">Mixed</button>`+['easy','medium','hard'].map(l=>`<button class="xchip ${!all&&X.lv.includes(l)||all&&false?'on':''}" style="color:${FL[l]}" data-xl="${l}"><span class="xdot" style="background:${FL[l]}"></span>${LBL[l]}</button>`).join('');
  return parts+`<h2>How many questions?</h2><div class="row"><b id="xnv">${X.n}</b><span class="mut" id="xinfo"></span></div><input class="wsl xr" id="xn" type="range" min="1" max="${mx}" value="${X.n}">
  <h2>Difficulty</h2><div class="xchips">${chips}</div>
  <h2>Order</h2><div class="xchips"><button class="xchip ${X.order==='mixed'?'on':''}" data-xo="mixed">Mixed</button><button class="xchip ${X.order==='easy_first'?'on':''}" data-xo="easy_first">Easy first</button></div>`;
}
function info(c){const el=document.getElementById('xinfo');if(!el)return;
  const sec=S.exam==='snbt'?(X.sub.length===1&&X.sub[0]==='PK'?60:X.sub.length===1?90:75):90;
  el.textContent='about '+Math.round(X.n*sec/60)+' min'}
/* Sinkron: pengaturan sudah ada di CFG, jadi halaman tidak sempat tampil dengan daftar topik lama (kedipan). */
function mountPanel(){
  const c=CFG[S.exam];if(!isBank()||!c)return;if(!X||X.exam!==S.exam)X=fresh(c);
  const h=[...app.querySelectorAll('h2')].find(e=>/topics/i.test(e.textContent));if(!h)return;
  let n=h.nextSibling;while(n&&n.tagName!=='DIV'){const nx=n.nextSibling;n.remove();n=nx}
  const box=document.createElement('div');box.id='expanel';box.innerHTML=panelHTML(c);h.replaceWith(box);info(c);
  app.querySelectorAll('.tsearch,#tg,.tempty').forEach(e=>e.remove());   // daftar topik lama sudah digantikan panel di atas
}
const _g=window.goalScreen;
let WAIT='';
window.goalScreen=function(){
  if(S.goal==='test_prep'&&!S.exam)BANK.forEach(e=>cfg(e).catch(()=>{}));   // ambil lebih awal, sebelum kartu SAT/SNBT diketuk
  if(isBank()&&!CFG[S.exam]){                                              // belum ada: tunggu dulu, lalu gambar sekali saja
    const e=S.exam,a=arguments,self=this;if(WAIT===e)return;WAIT=e;
    cfg(e).catch(()=>null).then(()=>{WAIT='';if(isBank()&&S.exam===e){_g.apply(self,a);mountPanel()}});
    return;
  }
  const r=_g.apply(this,arguments);if(isBank())mountPanel();else X=null;return r};
const redraw=async()=>{const c=await cfg(S.exam),b=document.getElementById('expanel');if(b){b.innerHTML=panelHTML(c);info(c)}};
const tog=(arr,v)=>arr.includes(v)?(arr.length>1?arr.filter(x=>x!==v):arr):[...arr,v];

// ---------- sesi soal ----------
function leave(){if(EX&&EX.q){const id=EX.qs[EX.i].id;EX.secs[id]=(EX.secs[id]||0)+(Date.now()-EX.q)/1000;EX.q=0}}
function stopTimer(){if(TM){clearInterval(TM);TM=null}}
// Simpan jawaban, posisi, dan detik per soal: di perangkat (seketika) dan di server (tertunda 400 ms). Batas waktu dihitung server.
const secsNow=()=>{const m={...EX.secs};if(EX.q&&EX.qs[EX.i]){const id=EX.qs[EX.i].id;m[id]=(m[id]||0)+(Date.now()-EX.q)/1000}const o={};Object.keys(m).forEach(k=>o[k]=Math.round(m[k]*10)/10);return o};
function persist(now){
  if(!EX||!EX.sess)return;
  const body={session_id:EX.sess,answers:EX.ans,i:EX.i,secs:secsNow()};
  try{localStorage.setItem(XK,JSON.stringify({sess:EX.sess,exam:EX.exam,i:EX.i,ans:EX.ans,secs:body.secs}))}catch(e){}
  clearTimeout(PT);
  const go=()=>{try{fetch('/api/exam-bank/progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true,credentials:'same-origin'}).catch(()=>{})}catch(e){}};
  if(now)go();else PT=setTimeout(go,400);
}
const forget=()=>{clearTimeout(PT);try{localStorage.removeItem(XK)}catch(e){}};
addEventListener('pagehide',()=>persist(true));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')persist(true)});
function startTimer(){stopTimer();TM=setInterval(()=>{if(!EX){stopTimer();return}
  const left=(EX.deadline-Date.now())/1000,el=document.getElementById('tm');
  if(el){el.textContent=fmt(left);el.classList.toggle('low',left<60)}
  if(left<=0){stopTimer();submit()}},1000)}
function exScreen(){
  const q=EX.qs[EX.i],n=EX.qs.length,a=EX.ans[q.id];EX.q=Date.now();
  const letters='ABCDE';
  persist();
  show(qhead(EX.i+1,'of '+n,q.level,`<span class="xtm" id="tm">${fmt((EX.deadline-Date.now())/1000)}</span>`)+qstrip(n,EX.i,'data-xj',k=>EX.ans[EX.qs[k].id]!==undefined)+`
  <div class="meta mut">About ${q.seconds} s${q.subtest?' · '+q.subtest:''} · ${esc(q.domain)}</div>
  <div class="qa"><section class="qpane"><div class="stem">${esc(q.stem)}</div>${q.math?'<div class="math" id="m"></div>':''}${q.figure?`<div class="xfig" role="img" aria-label="${esc(q.figure.alt)}">${q.figure.svg}</div>`:''}</section><section class="opts">`+
  q.options.map((o,k)=>`<button class="opt ${a===k?'on':''}" data-xa="${k}"><b>${letters[k]}</b><span class="t" id="o${k}"></span></button>`).join('')+
  `<button class="opt idk ${a===null?'on':''}" data-xa="-1"><b>?</b><span>I don't know</span></button></section></div>
  <div class="bar"><button class="btn ghost" id="xprev" ${EX.i?'':'disabled'}>Back</button><button class="btn" id="xnext">${EX.i===n-1?'Review':'Next'}</button></div>`);
  if(q.math)texLines(document.getElementById('m'),q.math);q.options.forEach((o,k)=>putOpt(document.getElementById('o'+k),o));
}
function exReview(){
  leave();persist();const un=EX.qs.filter(q=>EX.ans[q.id]===undefined).length;
  show(`<div class="row"><button class="x" id="quit">✕</button><span class="xtm" id="tm">${fmt((EX.deadline-Date.now())/1000)}</span></div><h1>Ready to submit?</h1><p class="mut">${un?`${un} unanswered. They count as “I don't know”.`:'All questions answered.'}</p>
  <div class="dots">`+EX.qs.map((q,i)=>`<button class="btn ghost" data-xj="${i}" style="${EX.ans[q.id]===undefined?'':'border-color:'+FL[q.level]}">${i+1}</button>`).join('')+
  `</div><div class="bar"><button class="btn ghost" id="xback">Back</button><button class="btn" id="xsubmit">Submit</button></div>`);
}
async function submit(){
  if(!EX)return;leave();stopTimer();const a={};EX.qs.forEach(q=>a[q.id]=EX.ans[q.id]===undefined?null:EX.ans[q.id]);
  const sec={};Object.entries(EX.secs).forEach(([k,v])=>sec[k]=Math.round(v));
  const r=await api('/exam-bank/submit',{session_id:EX.sess,answers:a,seconds:sec});EX=null;forget();S.res=r;S.sess=null;resultScreen();
}
async function begin(){
  const c=await cfg(S.exam);
  const body={student_id:SID,exam:S.exam,n:X.n,levels:X.lv.length===3?[]:X.lv,order:X.order};
  if(S.exam==='snbt'&&X.sub.length<2)body.subtests=X.sub;
  if(S.exam==='sat'&&X.dom.length<c.domains.length)body.domains=X.dom;
  const s=await api('/exam-bank/start',body);
  EX={exam:S.exam,sess:s.session_id,qs:s.questions,i:0,ans:{},secs:{},deadline:Date.now()+s.time_limit*1000};
  S.practice=null;exScreen();startTimer();
}
// Lanjutkan sesi yang belum disubmit (dari refresh atau History). Sisa waktu dari server; jawaban lokal yang lebih baru menang.
function resume(r,loc){
  const pr=r.progress||{},l=loc&&loc.sess===r.session_id?loc:{};
  const ans={...(pr.answers||{}),...(l.ans||{})},secs={...(pr.secs||{}),...(l.secs||{})};
  const n=r.questions.length,i=Math.max(0,Math.min(n-1,l.i!=null?l.i:(pr.i||0)));
  stopTimer();
  S.goal='test_prep';S.exam=r.exam;S.topics=[];S.practice=null;S.fromHist=false;S.sess=null;S.review=false;
  EX={exam:r.exam,sess:r.session_id,qs:r.questions,i,ans,secs,deadline:Date.now()+r.remaining*1000};
  if(r.remaining<=0){return submit()}   // waktu habis saat pergi: kirim jawaban tersimpan
  exScreen();startTimer();
}

// ---------- hasil ----------
const dn=k=>k;
function exResult(r){
  const pct=r.total?Math.round(r.correct/r.total*100):0,wrong=r.total-r.correct-r.unsure;
  const grp=key=>{const m={};r.review.forEach(q=>{const k=q[key],g=m[k]||(m[k]={c:0,w:0,u:0});if(q.is_correct)g.c++;else if(q.chosen==null)g.u++;else g.w++});return m};
  const byL=grp('level'),byD=grp('domain');
  const sbar=(lab,g,dot)=>{const t=g.c+g.w+g.u,seg=(n,k)=>n?`<i class="${k}" style="flex:${n}"></i>`:'';
    return `<div class="sb"><div class="row sbh"><span>${dot||''}${lab}</span><b>${g.c}/${t}</b></div><div class="sbar" role="img" aria-label="${g.c} correct, ${g.w} not quite, ${g.u} unsure">${seg(g.c,'c')}${seg(g.w,'w')}${seg(g.u,'u')}</div></div>`};
  const lv=['easy','medium','hard'].filter(l=>byL[l]).map(l=>sbar(LBL[l],byL[l],`<span class="xdot" style="background:${FL[l]}"></span>`)).join('');
  const doms=(r.by_domain||[]).filter(v=>byD[v.domain]);
  const radar=()=>{const N=doms.length,CX=180,CY=132,R=76,pt=(i,f)=>{const a=-Math.PI/2+i*2*Math.PI/N;return [CX+Math.cos(a)*R*f,CY+Math.sin(a)*R*f]};
    const poly=f=>doms.map((_,i)=>pt(i,f).map(n=>n.toFixed(1)).join(',')).join(' ');
    const vals=doms.map(v=>{const g=byD[v.domain],t=g.c+g.w+g.u;return {n:v.domain,c:g.c,t,f:t?g.c/t:0}});
    const lab=vals.map((v,i)=>{const [x,y]=pt(i,1.2),cs=Math.cos(-Math.PI/2+i*2*Math.PI/N),an=cs>.3?'start':cs<-.3?'end':'middle';
      const w=v.n.split(' '),ls=[];let cur='';w.forEach(s=>{if((cur+' '+s).trim().length>13&&cur){ls.push(cur);cur=s}else cur=(cur+' '+s).trim()});ls.push(cur);
      const y0=y-(Math.sin(-Math.PI/2+i*2*Math.PI/N)<-.5?(ls.length)*13:Math.sin(-Math.PI/2+i*2*Math.PI/N)>.5?-6:ls.length*6.5)+8;
      return `<text x="${x.toFixed(1)}" y="${y0.toFixed(1)}" text-anchor="${an}" class="rl1">${ls.map((s,k)=>`<tspan x="${x.toFixed(1)}" dy="${k?13:0}">${esc(s)}</tspan>`).join('')}<tspan x="${x.toFixed(1)}" dy="14" class="rl2">${v.c}/${v.t}</tspan></text>`}).join('');
    const shape=vals.map((v,i)=>pt(i,Math.max(v.f,.04)).map(n=>n.toFixed(1)).join(',')).join(' ');
    const dots=vals.map((v,i)=>{const [x,y]=pt(i,Math.max(v.f,.04));return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" class="rdot"/>`}).join('');
    return `<svg class="radar" viewBox="-30 0 420 270" role="img" aria-label="Correct answers by area">${[.25,.5,.75,1].map(f=>`<polygon points="${poly(f)}" class="rg"/>`).join('')}${doms.map((_,i)=>{const [x,y]=pt(i,1);return `<line x1="${CX}" y1="${CY}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="rg"/>`}).join('')}<polygon points="${shape}" class="rsh"/>${dots}${lab}</svg>`};
  const dom=doms.length>=3?radar():doms.map(v=>sbar(esc(v.domain),byD[v.domain])).join('');
  const isID=r.exam==='snbt';
  const mis0=r.misconceptions.length?r.misconceptions.map(m=>`<div class="card"><div class="row"><b>${esc(m.label)}</b><span class="mut">×${m.count}</span></div><div style="margin-top:6px">${isID?'Akar masalah yang perlu diulang':'Root cause to revisit'}: <span class="hl">${esc(isID?m.root_concept:(m.root_display||m.root_concept))}</span></div></div>`).join(''):`<div class="card mut">${isID?'Belum ada pola kesalahan khusus yang terdeteksi.':'No specific misconception pattern detected.'}</div>`;
  const rev=r.review.map((q,i)=>{const ok=q.is_correct,k=q.chosen==null?'un':ok?'ok':'no';return `<details class="card"><summary><span class="qb ${k}">${QI[k]}</span><span class="qt">Q${i+1}</span><span class="mut">${{ok:'Correct',no:'Not quite',un:"Didn't know"}[k]}${q.seconds_used!=null?` · ${q.seconds_used}s / ${q.seconds_target}s`:''}</span><span class="flag rv ${esc(q.level)}">${esc(q.level)}</span><svg class="qc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></summary>
    <div style="margin-top:8px">${esc(q.stem)}</div><div class="math" id="xm${i}"></div>${q.figure?`<div class="xfig" role="img" aria-label="${esc(q.figure.alt)}">${q.figure.svg}</div>`:''}
    <div class="mut">Your answer</div><div class="t" id="xa${i}">${q.chosen==null?"<i>I don't know</i>":''}</div><div class="mut">Correct answer</div><div class="t" id="xc${i}"></div>
    ${q.reason&&!ok?`<p>${esc(q.reason)}</p>`:''}${q.solution?`<p class="mut">${esc(q.solution)}</p>`:''}<button class="btn ghost" data-exask="${i}">Ask the tutor about this</button></details>`}).join('');
  show(`<h1>${String(r.exam).toLowerCase()==='snbt'?'SNBT':'SAT'} practice</h1>
  <div class="rgrid"><aside class="rl"><div class="card hero">${donut(r.correct,wrong,r.unsure,r.total)}<div class="leg"><div><i style="background:${DC.ok}"></i>${r.correct} correct</div><div><i style="background:${DC.bad}"></i>${wrong} not quite</div><div><i style="background:${DC.un}"></i>${r.unsure} unsure</div></div></div>
  <p class="mut fine2">${pct}% correct</p>
  <div class="card"><b>Estimated ability</b><div class="mut" style="margin-top:4px">θ = ${r.ability.theta} ± ${r.ability.se} (${esc(r.ability.status)}). ${esc(r.ability.note)}</div></div></aside>
  <div class="rr"><h2>By difficulty</h2><div class="card">${lv}</div><h2>By area</h2><div class="card">${dom}</div>
  ${acc(isID?'Pola kesalahan':'Mistake patterns',r.misconceptions.length?`${r.misconceptions.length} ${isID?'pola':'pattern'+(r.misconceptions.length>1?'s':'')}`:(isID?'Belum ada':'None found'),mis0)}<h2>Review</h2>${rev}</div></div>
  <div class="bar"><button class="btn ghost" id="exmenu">Back to Menu</button><button class="btn" id="exagain">Practice again</button></div>`);
  r.review.forEach((q,i)=>{if(q.math)texLines(document.getElementById('xm'+i),q.math);if(q.chosen!=null)putOpt(document.getElementById('xa'+i),q.options[q.chosen]);putOpt(document.getElementById('xc'+i),q.options[q.correct_index])});
}
const _r=window.resultScreen;
window.resultScreen=function(){if(S.res&&S.res.mode==='examprep'){try{return exResult(S.res)}catch(e){}}return _r.apply(this,arguments)};
if(typeof KIND!=='undefined')try{KIND.examprep='Exam practice'}catch(e){}

// ---------- klik ----------
app.addEventListener('input',e=>{if(e.target.id==='xn'&&X){X.n=+e.target.value;document.getElementById('xnv').textContent=X.n;info()}},true);
app.addEventListener('click',async e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;const stop=()=>e.stopImmediatePropagation();
  try{
    if(d.xs&&X){stop();X.sub=tog(X.sub,d.xs);return redraw()}
    if(d.xd&&X){stop();X.dom=tog(X.dom,d.xd);return redraw()}
    if(d.xl&&X){stop();if(d.xl==='mix')X.lv=['easy','medium','hard'];else X.lv=X.lv.length===3?[d.xl]:tog(X.lv,d.xl);return redraw()}
    if(d.xo&&X){stop();X.order=d.xo;return redraw()}
    if(t.id==='go'&&isBank()&&X){stop();t.disabled=true;
      try{await api('/goal',{student_id:SID,goal_type:'test_prep',topics:S.topics,study_minutes:S.plan?S.plan.minutes:20,study_days:S.plan?S.plan.days:14,exam:S.exam||''})}catch(x){}
      return begin()}
    if(!EX&&!d.exask&&t.id!=='exmenu'&&t.id!=='exagain')return;
    if(d.xa!==undefined&&EX){stop();EX.ans[EX.qs[EX.i].id]=d.xa==='-1'?null:+d.xa;return exScreen()}
    if(t.id==='xprev'&&EX){stop();leave();EX.i--;return exScreen()}
    if(t.id==='xnext'&&EX){stop();leave();if(EX.i===EX.qs.length-1)return exReview();EX.i++;return exScreen()}
    if(d.xj!==undefined&&EX){stop();leave();EX.i=+d.xj;return exScreen()}
    if(t.id==='xback'&&EX){stop();EX.i=EX.qs.length-1;return exScreen()}
    if(t.id==='xsubmit'&&EX){stop();t.disabled=true;return submit()}
    if(d.exask!==undefined&&S.res&&S.res.mode==='examprep'){stop();return tutorSheet('question',S.res.review[+d.exask])}
    if(t.id==='exmenu'){stop();S.goal=null;S.exam=null;S.topics=[];X=null;return goalScreen()}
    if(t.id==='exagain'){stop();return goalScreen()}
  }catch(x){if(t.disabled)t.disabled=false}
},true);
ov.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(t&&t.id==='qyes'&&EX){stopTimer();persist(true);forget();EX=null}},true);
window.__exam={resume,cur:()=>EX&&EX.qs?EX:null,jump:j=>{leave();EX.i=j;exScreen()}};
})();
