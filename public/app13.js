(()=>{
// Baseline adaptif: satu soal per langkah, soal berikutnya ditentukan server (graf prasyarat).
const _start=window.startTest;
let AD=null;
window.__adq=()=>{const q=AD&&AD.q;return q?{id:q.id,stem:q.stem||''}:null};   // dipakai tombol Report (app19.js)
window.startTest=async function(){
  if(!(S.start&&S.start.mode==='gaps'))return _start.apply(this,arguments);
  const r=await api('/baseline/adaptive/start',{student_id:SID,topics:[]});
  S.practice=null;S.fromHist=false;AD={sel:undefined};
  return step(r);
};
async function step(r){
  if(r.done){AD=null;try{localStorage.removeItem('mm_ad')}catch(x){}S.res=r.result;S.sess=null;return resultScreen()}
  AD.sess=r.session_id;AD.q=r.question;AD.p=r.progress;AD.sel=undefined;return adScreen();
}
function adScreen(){
  const q=AD.q,a=AD.sel,n=AD.p.asked;
  show(qhead(n,'adaptive')+`<div class="prog"><i style="width:${Math.min(100,n/AD.p.max*100)}%"></i></div>
  <div class="qa"><section class="qpane"><div class="stem">${esc(q.stem)}</div><div class="math" id="m"></div></section><section class="opts">`+
  q.options.map((o,k)=>`<button class="opt ${a===k?'on':''}" data-ad="${k}"><b>${'ABCDE'[k]}</b><span class="t" id="o${k}"></span></button>`).join('')+
  `<button class="opt idk ${a===null?'on':''}" data-ad="-1"><b>?</b><span>I don't know</span></button></section></div>
  <div class="bar"><button class="btn" id="adnext" ${a===undefined?'disabled':''}>Next</button></div>`);
  texLines($('#m'),q.math);q.options.forEach((o,k)=>tex($('#o'+k),o));
  try{localStorage.mm_ad=JSON.stringify({sess:AD.sess,q:AD.q,p:AD.p,sel:AD.sel})}catch(x){}
}
window.adResume=function(){let a=null;try{a=JSON.parse(localStorage.mm_ad||'null')}catch(x){}if(!a||!a.sess||!a.q)return false;AD={sel:a.sel,sess:a.sess,q:a.q,p:a.p};S.practice=null;S.fromHist=false;adScreen();return true};
app.addEventListener('click',async e=>{
  if(!AD)return;const t=e.target.closest('button');if(!t)return;
  if(t.dataset.ad!==undefined){e.stopImmediatePropagation();AD.sel=t.dataset.ad==='-1'?null:+t.dataset.ad;return adScreen()}
  if(t.id==='adnext'){e.stopImmediatePropagation();if(AD.sel===undefined)return;t.disabled=true;
    try{return await step(await api('/baseline/adaptive/answer',{session_id:AD.sess,question_id:AD.q.id,answer:AD.sel}))}catch(x){t.disabled=false}}
},true);
// Tombol ✕ memakai dialog "Quit the test?" yang sama dengan tes lain; AD dibersihkan bila siswa memilih keluar.
ov.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(t&&t.id==='qyes'){AD=null;try{localStorage.removeItem('mm_ad')}catch(x){}}},true);
})();
