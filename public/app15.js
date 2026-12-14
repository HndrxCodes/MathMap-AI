(()=>{
// Latihan ujian SAT / SNBT: kartu bagian (PK/PM atau 4 domain), jumlah soal, tingkat kesulitan, timer, gambar SVG, hasil.
const BANK=['sat','snbt'];
const FL={easy:'#34d399',medium:'#60a5fa',hard:'#f87171'};
const LBL={easy:'Easy',medium:'Medium',hard:'Hard'};
const SUB={PK:['Pengetahuan Kuantitatif (PK)','Quantitative knowledge: calculation and problem solving. About 60 s per question.'],
           PM:['Penalaran Matematika (PM)','Mathematical reasoning: real-life context problems. About 90 s per question.']};
const MAXQ=30;
let CFG={},X=null,EX=null,TM=null;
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
  return parts+`<h2>How many questions?</h2><div class="row"><b id="xnv">${X.n}</b><span class="mut" id="xinfo"></span></div><input class="xr" id="xn" type="range" min="1" max="${mx}" value="${X.n}">
  <h2>Difficulty</h2><div class="xchips">${chips}</div>
  <h2>Order</h2><div class="xchips"><button class="xchip ${X.order==='mixed'?'on':''}" data-xo="mixed">Mixed</button><button class="xchip ${X.order==='easy_first'?'on':''}" data-xo="easy_first">Easy first</button></div>`;
}
function info(c){const el=document.getElementById('xinfo');if(!el)return;
  const sec=S.exam==='snbt'?(X.sub.length===1&&X.sub[0]==='PK'?60:X.sub.length===1?90:75):90;
  el.textContent='about '+Math.round(X.n*sec/60)+' min'}
async function mountPanel(){
  if(!isBank())return;
  const c=await cfg(S.exam);if(!X||X.exam!==S.exam)X=fresh(c);
  const h=[...app.querySelectorAll('h2')].find(e=>/topics/i.test(e.textContent));if(!h)return;
  let n=h.nextSibling;while(n&&n.tagName!=='DIV'){const nx=n.nextSibling;n.remove();n=nx}
  const box=document.createElement('div');box.id='expanel';box.innerHTML=panelHTML(c);h.replaceWith(box);info(c);
}
const _g=window.goalScreen;
window.goalScreen=function(){const r=_g.apply(this,arguments);if(isBank())mountPanel();else X=null;return r};
const redraw=async()=>{const c=await cfg(S.exam),b=document.getElementById('expanel');if(b){b.innerHTML=panelHTML(c);info(c)}};
const tog=(arr,v)=>arr.includes(v)?(arr.length>1?arr.filter(x=>x!==v):arr):[...arr,v];

// ---------- sesi soal ----------
function leave(){if(EX&&EX.q){const id=EX.qs[EX.i].id;EX.secs[id]=(EX.secs[id]||0)+(Date.now()-EX.q)/1000;EX.q=0}}
function stopTimer(){if(TM){clearInterval(TM);TM=null}}
function startTimer(){stopTimer();TM=setInterval(()=>{if(!EX){stopTimer();return}
  const left=(EX.deadline-Date.now())/1000,el=document.getElementById('tm');
  if(el){el.textContent=fmt(left);el.classList.toggle('low',left<60)}
  if(left<=0){stopTimer();submit()}},1000)}
function exScreen(){
  const q=EX.qs[EX.i],n=EX.qs.length,a=EX.ans[q.id];EX.q=Date.now();
  const letters='ABCDE';
  show(`<div class="row"><button class="x" id="quit">✕</button><div class="mut">Question ${EX.i+1} of ${n}</div><span class="xtm" id="tm">${fmt((EX.deadline-Date.now())/1000)}</span></div><div class="prog"><i style="width:${(EX.i+1)/n*100}%"></i></div>
  <div class="mut" style="margin:8px 0"><span class="xdot" style="background:${FL[q.level]}"></span>${LBL[q.level]} · about ${q.seconds} s${q.subtest?' · '+q.subtest:''} · ${esc(q.domain)}</div>
  <div class="card"><div>${esc(q.stem)}</div>${q.math?'<div class="math" id="m"></div>':''}${q.figure?`<div class="xfig" role="img" aria-label="${esc(q.figure.alt)}">${q.figure.svg}</div>`:''}</div>`+
  q.options.map((o,k)=>`<button class="card pick opt ${a===k?'on':''}" data-xa="${k}"><b>${letters[k]}</b><span class="t" id="o${k}"></span></button>`).join('')+
  `<button class="card pick opt idk ${a===null?'on':''}" data-xa="-1"><b>?</b><span>I don't know</span></button>
  <div class="bar"><button class="btn ghost" id="xprev" ${EX.i?'':'disabled'}>Back</button><button class="btn" id="xnext">${EX.i===n-1?'Review':'Next'}</button></div>`);
  if(q.math)texLines(document.getElementById('m'),q.math);q.options.forEach((o,k)=>putOpt(document.getElementById('o'+k),o));
}
function exReview(){
  leave();const un=EX.qs.filter(q=>EX.ans[q.id]===undefined).length;
  show(`<div class="row"><button class="x" id="quit">✕</button><span class="xtm" id="tm">${fmt((EX.deadline-Date.now())/1000)}</span></div><h1>Ready to submit?</h1><p class="mut">${un?`${un} unanswered. They count as “I don't know”.`:'All questions answered.'}</p>
  <div class="dots">`+EX.qs.map((q,i)=>`<button class="btn ghost" data-xj="${i}" style="${EX.ans[q.id]===undefined?'':'border-color:'+FL[q.level]}">${i+1}</button>`).join('')+
  `</div><div class="bar"><button class="btn ghost" id="xback">Back</button><button class="btn" id="xsubmit">Submit</button></div>`);
}
async function submit(){
  if(!EX)return;leave();stopTimer();const a={};EX.qs.forEach(q=>a[q.id]=EX.ans[q.id]===undefined?null:EX.ans[q.id]);
  const sec={};Object.entries(EX.secs).forEach(([k,v])=>sec[k]=Math.round(v));
  const r=await api('/exam-bank/submit',{session_id:EX.sess,answers:a,seconds:sec});EX=null;S.res=r;S.sess=null;resultScreen();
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

// ---------- hasil ----------
const dn=k=>k;
function exResult(r){
  const pct=r.total?Math.round(r.correct/r.total*100):0,wrong=r.total-r.correct-r.unsure;
  const lv=['easy','medium','hard'].filter(l=>r.by_level[l].total).map(l=>{const v=r.by_level[l];return `<div style="margin:8px 0"><div class="row"><span><span class="xdot" style="background:${FL[l]}"></span>${LBL[l]}</span><b>${v.correct}/${v.total}</b></div><div class="xbar"><i style="width:${v.correct/v.total*100}%;background:${FL[l]}"></i></div></div>`}).join('');
  const dom=r.by_domain.map(v=>`<div style="margin:8px 0"><div class="row"><span>${esc(v.domain)}</span><b>${v.correct}/${v.total}</b></div><div class="xbar"><i style="width:${v.correct/v.total*100}%;background:#60a5fa"></i></div></div>`).join('');
  const mis=r.misconceptions.length?r.misconceptions.map(m=>`<div class="card"><div class="row"><b>${esc(m.label)}</b><span class="mut">×${m.count}</span></div><div style="margin-top:6px">Root cause to revisit: <span class="hl">${esc(m.root_display||m.root_concept)}</span></div></div>`).join(''):'<div class="card mut">No specific misconception pattern detected.</div>';
  const rev=r.review.map((q,i)=>{const ok=q.is_correct,L='ABCDE';return `<details class="card"><summary><span class="xdot" style="background:${FL[q.level]}"></span><b>Q${i+1}</b> ${ok?'Correct':q.chosen==null?"I don't know":'Not quite'}${q.seconds_used!=null?` · ${q.seconds_used}s / ${q.seconds_target}s`:''}</summary>
    <div style="margin-top:8px">${esc(q.stem)}</div><div class="math" id="xm${i}"></div>${q.figure?`<div class="xfig" role="img" aria-label="${esc(q.figure.alt)}">${q.figure.svg}</div>`:''}
    <div class="mut">Your answer</div><div class="t" id="xa${i}">${q.chosen==null?"<i>I don't know</i>":''}</div><div class="mut">Correct answer</div><div class="t" id="xc${i}"></div>
    ${q.reason&&!ok?`<p>${esc(q.reason)}</p>`:''}${q.solution?`<p class="mut">${esc(q.solution)}</p>`:''}<button class="btn ghost" data-exask="${i}">Ask the tutor about this</button></details>`}).join('');
  show(`<div class="row"><span></span><span></span></div><h1>${String(r.exam).toLowerCase()==='snbt'?'SNBT':'SAT'} practice</h1>
  <div class="card"><div class="row"><b style="font-size:28px">${r.correct}/${r.total}</b><span class="mut">${pct}% · ${wrong} wrong · ${r.unsure} unsure</span></div></div>
  <h2>By difficulty</h2><div class="card">${lv}</div><h2>By area</h2><div class="card">${dom}</div>
  <div class="card"><b>Estimated ability</b><div class="mut" style="margin-top:4px">θ = ${r.ability.theta} ± ${r.ability.se} (${esc(r.ability.status)}). ${esc(r.ability.note)}</div></div>
  <h2>Mistake patterns</h2>${mis}<h2>Review</h2>${rev}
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
    if(d.xj!==undefined&&EX){stop();EX.i=+d.xj;return exScreen()}
    if(t.id==='xback'&&EX){stop();EX.i=EX.qs.length-1;return exScreen()}
    if(t.id==='xsubmit'&&EX){stop();t.disabled=true;return submit()}
    if(d.exask!==undefined&&S.res&&S.res.mode==='examprep'){stop();return tutorSheet('question',S.res.review[+d.exask])}
    if(t.id==='exmenu'){stop();S.goal=null;S.exam=null;S.topics=[];X=null;return goalScreen()}
    if(t.id==='exagain'){stop();return goalScreen()}
  }catch(x){if(t.disabled)t.disabled=false}
},true);
ov.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(t&&t.id==='qyes'&&EX){stopTimer();EX=null}},true);
})();
