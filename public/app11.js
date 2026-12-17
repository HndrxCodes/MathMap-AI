(()=>{
const origGoal=window.goalScreen;
const tcard=([k,v])=>`<button class="card pick tc ${S.topics.includes(k)?'on':''}" data-t="${esc(k)}"><b>${esc(v.display)}</b><div class="mut">${esc((v.plain||'').replace(/\^2/g,'²'))}</div></button>`;
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const MAG='<svg class="tmag" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>';
const tl=list=>{S._tl=list;const q=S.tq||'';return (list.length>=10?`<div class="tsearch">${MAG}<input id="tq" type="search" inputmode="search" autocomplete="off" enterkeyhint="search" placeholder="Search topic" aria-label="Search topic" value="${esc(q)}"><button class="tclr${q?' on':''}" id="tqx" aria-label="Clear search">&#10005;</button></div>`:'')+`<div class="tgrid" id="tg">${(list).map(tcard).join('')}</div>`};
const empty=()=>{const m=S.goal==='mastery',q=S.tq||'';return `<div class="tempty"><b>No topic matches &ldquo;${esc(q)}&rdquo;</b><p class="mut">${m?'MathMap has '+(S._tl||[]).length+' foundation topics, from integers to calculus. Try a shorter word, or let MathMap find where to start.':'This list only has topics MathMap can ask questions about. Try a shorter word, or ask the Navigator if a topic is covered.'}</p><div class="tact">${m?'<button class="btn" id="tfind">Find my root cause</button>':''}<button class="btn ghost" id="tnav">Ask Navigator</button><button class="btn ghost" id="tqx2">Clear search</button></div></div>`};
const fill=()=>{const g=document.getElementById('tg');if(!g)return;const q=norm(S.tq).trim().split(/\s+/).filter(Boolean);
  const L=(S._tl||[]).filter(([k,v])=>{const h=norm(v.display+' '+(v.plain||'')+' '+k);return q.every(t=>h.includes(t))});
  g.innerHTML=L.length?L.map(tcard).join(''):empty();g.classList.toggle('empty',!L.length);
  const x=document.getElementById('tqx');if(x)x.classList.toggle('on',!!S.tq)};
const note='<p class="mut fine2 tnote">Practice questions are rewritten to match the style of the real tests. They are not official questions. Ability estimates are not calibrated yet, because that needs many real students answering the same questions.</p>';
const syncBar=()=>{const b=document.getElementById('gobar'),g=document.getElementById('go');if(!b||!g)return;const on=can(),n=S.topics.length;b.classList.toggle('on',on);g.disabled=!on;if(S.goal==='test_prep')g.textContent='Start exam practice'+(n>1?` · ${n} topics`:'')};
const can=()=>S.goal==='mastery'?S.topics.length===1:!!(S.exam&&S.topics.length>0);
const bar=label=>`<div class="bar tbar${can()?' on':''}" id="gobar"><button class="btn" id="go" ${can()?'':'disabled'}>${label}</button></div>`;
const page=(title,body,cta)=>show(`<div class="row"><button class="x" id="sback">&larr;</button><span style="width:34px"></span></div><h1>${title}</h1>${body}<div style="height:90px"></div>${cta||''}`);
const cov=e=>e&&e.covers&&e.covers.length?`<div class="mut" style="margin-top:6px">Covered here: ${esc(e.covers.join(', '))}</div><div class="mut">Not covered yet: ${esc((e.gaps||[]).join(', '))}</div>`:'';
window.goalScreen=function(anim){
  try{
    if(S.goal==='mastery'){
      let list=Object.entries(S.concepts);
      if(S.ready&&S.ready.length)list=list.filter(([k])=>S.ready.includes(k));
      return page('Master a topic','<p class="mut">Pick one topic for a focused test.</p>'+tl(list),bar('Start topic test'));
    }
    if(S.goal==='test_prep'&&!S.exam){
      return page('Which test?','<p class="mut">Pick the test you are preparing for.</p>'+Object.entries(S.exams).map(([k,e])=>`<button class="card pick" data-e="${k}"><b>${esc(e.name)}</b><div class="mut">${esc(e.facts)}</div>${cov(e)}</button>`).join('')+note);
    }
    if(S.goal==='test_prep'){
      const e=S.exams[S.exam]||{name:'',facts:'',covers:[],gaps:[],topics:[]},sc=S.exam==='school';
      let list=Object.entries(S.concepts);
      if(!sc)list=list.filter(([k])=>(e.topics||[]).includes(k));
      return page(esc(e.name),(sc?'':`<div class="card"><div class="mut">${esc(e.facts)}</div>${cov(e)}</div>${note}`)+`<h2>${sc?'Which topics are on it?':'Which topics do you want to practice?'}</h2><p class="mut">${sc?'Select all that apply.':'Everything this test covers here is selected. Tap to remove any you do not need.'}</p>`+tl(list),bar('Start exam practice'));
    }
  }catch(err){}
  return origGoal.apply(this,arguments);
};
app.addEventListener('input',e=>{if(e.target&&e.target.id==='tq'){S.tq=e.target.value;fill()}});
const prev=app.onclick;
app.onclick=function(e){
  const t=e.target&&e.target.closest?e.target.closest('button'):null;
  if(t){
    const d=t.dataset;
    if(d.g==='test_prep'||d.g==='mastery'){if(S.goal===d.g){S.goal=null;S.exam=null;S.topics=[];S.tq='';return goalScreen()}S.goal=d.g;S.exam=null;S.topics=[];S.tq='';goalScreen();if(!S.plan)planModal();return}
    if(d.e&&S.goal==='test_prep'){const x=S.exams[d.e];S.exam=d.e;S.tq='';S.topics=d.e==='school'?[]:((x&&x.topics)||[]).slice();goalScreen();return}
    if(d.t&&(S.goal==='mastery'||S.goal==='test_prep')&&document.getElementById('sback')){
      S.topics=S.goal==='test_prep'?(S.topics.includes(d.t)?S.topics.filter(x=>x!==d.t):[...S.topics,d.t]):[d.t];
      app.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',S.topics.includes(b.dataset.t)));
      syncBar();
      return;
    }
    if(t.id==='tqx'||t.id==='tqx2'){S.tq='';const i=document.getElementById('tq');if(i){i.value='';i.focus()}fill();return}
    if(t.id==='tfind'){S.goal='find_gaps';S.exam=null;S.topics=[];S.tq='';goalScreen();return}
    if(t.id==='tnav'){const f=document.getElementById('nvfab');if(f)f.click();return}
    if(t.id==='sback'){S.tq='';
      if(S.goal==='test_prep'&&S.exam){S.exam=null;S.topics=[]}else{S.goal=null;S.exam=null;S.topics=[]}
      goalScreen();return;
    }
  }
  return prev.call(app,e);
};
})();
/* END app11.js */
