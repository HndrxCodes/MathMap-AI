/* app22.js: kartu "Continue" di menu untuk tes topik / latihan yang belum selesai (progres tersimpan di server). */
(()=>{
const _g=window.goalScreen;
const chev='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
const name=a=>{const k=(a.topics||[])[0],d=k?((S.concepts&&S.concepts[k])||{display:k}).display:'';
  return a.practice?`Practice · ${d}`:a.mode==='exam'?'School exam practice':`Topic test · ${d}`};
async function cont(a){
  S.start=a.practice?null:{mode:a.mode,topics:a.topics};S.exam=a.exam||null;S.topics=a.topics||[];
  S.goal=a.mode==='topic'?'mastery':a.mode==='exam'?'test_prep':S.goal;
  S.practice=a.practice?a.topics[0]:null;S.fromHist=false;S.sess=a.session_id;S.qs=a.questions;S.review=false;
  applyProg(a);
  if(a.progress&&a.progress.review&&!a.practice)reviewScreen();else testScreen();
}
window.goalScreen=function(){
  const r=_g.apply(this,arguments);
  const tok=window.__c22=(window.__c22||0)+1;
  api('/baseline/active/'+SID).then(a=>{
    if(tok!==window.__c22||!a||!a.active||a.mode!=='topic'||S.goal!=='mastery'||!a.questions||!a.questions.length)return;  // hanya di halaman Master a topic
    if(document.querySelector('.menu'))return; // tidak di menu utama; sudah ada di History dan di halaman topik
    const host=document.getElementById('app');if(!host||document.getElementById('cont22')||!host.querySelector('h1'))return;
    const n=(a.progress&&a.progress.answers)?Object.keys(a.progress.answers).length:0;
    const b=document.createElement('button');b.className='card pick';b.id='cont22';b.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left';
    b.innerHTML=`<span class="gcc"><span class="gtt">Continue where you left off</span><span class="gd">${esc(name(a))} · ${n} of ${a.questions.length} answered</span></span><span class="gch">${chev}</span>`;
    b.addEventListener('click',()=>cont(a));
    const h1=host.querySelector('h1');h1.parentNode.insertBefore(b,h1.nextSibling);
  }).catch(()=>{});
  return r;
};
})();
