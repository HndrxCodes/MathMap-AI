(()=>{
// Baseline adaptif: satu soal per langkah, soal berikutnya ditentukan server (graf prasyarat).
const _start=window.startTest;
let AD=null;
window.startTest=async function(){
  if(!(S.start&&S.start.mode==='gaps'))return _start.apply(this,arguments);
  const r=await api('/baseline/adaptive/start',{student_id:SID,topics:[]});
  S.practice=null;S.fromHist=false;AD={sel:undefined};
  return step(r);
};
async function step(r){
  if(r.done){AD=null;S.res=r.result;S.sess=null;return resultScreen()}
  AD.sess=r.session_id;AD.q=r.question;AD.p=r.progress;AD.sel=undefined;return adScreen();
}
function adScreen(){
  const q=AD.q,a=AD.sel,n=AD.p.asked;
  show(`<div class="row"><button class="x" id="quit">✕</button><div class="mut">Question ${n} · adaptive</div><span style="width:34px"></span></div><div class="prog"><i style="width:${Math.min(100,n/AD.p.max*100)}%"></i></div>
  <div class="card"><div>${esc(q.stem)}</div><div class="math" id="m"></div></div>`+
  q.options.map((o,k)=>`<button class="card pick opt ${a===k?'on':''}" data-ad="${k}"><b>${'ABCDE'[k]}</b><span class="t" id="o${k}"></span></button>`).join('')+
  `<button class="card pick opt idk ${a===null?'on':''}" data-ad="-1"><b>?</b><span>I don't know</span></button>
  <div class="bar"><button class="btn" id="adnext" ${a===undefined?'disabled':''}>Next</button></div>`);
  texLines($('#m'),q.math);q.options.forEach((o,k)=>tex($('#o'+k),o));
}
app.addEventListener('click',async e=>{
  if(!AD)return;const t=e.target.closest('button');if(!t)return;
  if(t.dataset.ad!==undefined){e.stopImmediatePropagation();AD.sel=t.dataset.ad==='-1'?null:+t.dataset.ad;return adScreen()}
  if(t.id==='adnext'){e.stopImmediatePropagation();if(AD.sel===undefined)return;t.disabled=true;
    try{return await step(await api('/baseline/adaptive/answer',{session_id:AD.sess,question_id:AD.q.id,answer:AD.sel}))}catch(x){t.disabled=false}}
},true);
// Tombol ✕ memakai dialog "Quit the test?" yang sama dengan tes lain; AD dibersihkan bila siswa memilih keluar.
ov.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(t&&t.id==='qyes')AD=null},true);
})();
