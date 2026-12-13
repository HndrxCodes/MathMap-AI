(()=>{
// Percakapan AI tutor disimpan per soal (memori + localStorage), jadi tidak hilang saat sheet ditutup.
const LK='mm_tutor';
const load=()=>{try{return JSON.parse(localStorage[LK]||'{}')}catch(e){return {}}};
const store=m=>{try{const k=Object.keys(m);if(k.length>40)k.slice(0,k.length-40).forEach(x=>delete m[x]);localStorage[LK]=JSON.stringify(m)}catch(e){}};
const keyOf=(kind,item)=>(typeof SID!=='undefined'?SID:'')+'|'+kind+'|'+(kind==='summary'?((S.res&&S.res.total)||'')+'/'+((S.res&&S.res.correct)||'')+'/'+(S.res&&S.res.mode||''):((item&&item.id)||'')+'~'+(item&&item.chosen));
const _ts=window.tutorSheet,_ask=window.ask;
window.tutorSheet=function(kind,item){
  _ts.apply(this,arguments);
  const key=keyOf(kind,item),saved=load()[key];S.t.key=key;
  if(!saved||!saved.length)return;
  S.t.hist=saved.slice();
  const box=document.getElementById('msgs');if(!box)return;
  box.insertAdjacentHTML('beforeend',saved.map(m=>m.role==='user'?`<div class="msg me">${esc(m.content)}</div>`:`<div class="msg bot">${md(fixMath(m.content))}</div>`).join(''));
  box.querySelectorAll('.msg.bot').forEach(w=>rich(w));
  box.scrollTop=box.scrollHeight;
};
window.ask=async function(){
  const t=S.t;
  try{return await _ask.apply(this,arguments)}
  finally{if(t&&t.key&&t.hist&&t.hist.length){const m=load();m[t.key]=t.hist;store(m)}}
};
})();
