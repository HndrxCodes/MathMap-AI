(()=>{
const AK='mm_active';
const jget=k=>{try{return JSON.parse(localStorage[k]||'null')}catch(e){return null}};
const jset=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
const jdel=k=>{try{localStorage.removeItem(k)}catch(e){}};
const _t=window.testScreen,_r=window.reviewScreen,_res=window.resultScreen,_g=window.goalScreen;
const save=rv=>{try{if(!S.sess||(!S.practice&&!S.start))return;jset(AK,{sess:S.sess,i:S.i,review:!!rv,start:S.start||null,practice:S.practice||null,exam:S.exam||'',goal:S.goal||'',topics:S.topics||[]});if(S.qs&&!localStorage['mm_q_'+S.sess])jset('mm_q_'+S.sess,S.qs)}catch(e){}};
// Simpan jawaban dan posisi ke server (tertunda 400 ms) supaya aman dari refresh, ganti perangkat, atau keluar di tengah jalan.
let pt=null;
const sync=(rv,now)=>{
  if(!S.sess||!(S.practice||(S.start&&S.start.mode!=='gaps')))return;
  const body={session_id:S.sess,student_id:SID,answers:S.ans||{},i:S.i||0,review:!!rv};
  clearTimeout(pt);
  const go=()=>{try{fetch('/api/baseline/progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true,credentials:'same-origin'}).catch(()=>{})}catch(e){}};
  if(now)go();else pt=setTimeout(go,400);
};
window.syncProgress=sync;
addEventListener('pagehide',()=>sync(S.review,true));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')sync(S.review,true)});
window.testScreen=function(){_t.apply(this,arguments);save(false);sync(false)};
window.reviewScreen=function(){_r.apply(this,arguments);save(true);sync(true)};
const dq=()=>{try{Object.keys(localStorage).filter(k=>k.startsWith('mm_q_')).forEach(k=>jdel(k))}catch(e){}};
window.resultScreen=function(){jdel(AK);dq();return _res.apply(this,arguments)};
window.dropActive=()=>{jdel(AK);dq()};
ov.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('button');
  if(t&&t.id==='qyes'){
    const a=jget(AK);
    try{sync(S.review,true)}catch(x){}
    try{if(a&&a.sess&&!S.practice&&a.start&&a.start.mode==='gaps'){api('/baseline/abandon',{session_id:a.sess,student_id:SID}).catch(()=>{});jdel('mm_ans_'+a.sess);jdel('mm_el_'+a.sess)}}catch(x){}
    try{if(a&&a.sess)jdel('mm_q_'+a.sess)}catch(x){}
    jdel(AK);
  }
},true);
const srvProg=async sid=>{try{const r=await api('/baseline/active/'+SID);return r&&r.active&&r.session_id===sid?r.progress:null}catch(e){return null}};
async function resume(a){
  try{
    S.goal=a.goal||S.goal;S.exam=a.exam||null;S.topics=a.topics||[];S.start=a.start;
    const c=jget('mm_q_'+a.sess);
    if(c&&c.length){
      S.practice=a.practice||null;S.fromHist=false;S.sess=a.sess;S.qs=c;
      S.review=!!a.review;
      applyProg({progress:await srvProg(a.sess)});
      if(a.i!=null)S.i=Math.min(a.i,S.qs.length-1);
      if(S.review)reviewScreen();else testScreen();return;
    }
    if(a.practice||!a.start){jdel(AK);return _g.call(window,true)}
    const s=await api('/baseline/start',{student_id:SID,mode:a.start.mode,topics:a.start.topics,exam:a.start.mode==='exam'?(a.exam||''):''});
    if(s.session_id!==a.sess){api('/baseline/abandon',{session_id:s.session_id,student_id:SID}).catch(()=>{});jdel(AK);return _g.call(window,true)}
    S.practice=null;S.fromHist=false;S.sess=s.session_id;S.qs=s.questions;
    S.review=!!a.review;
    applyProg(s);
    if(a.i!=null)S.i=Math.min(a.i,S.qs.length-1);
    if(S.review)reviewScreen();else testScreen();
  }catch(e){jdel(AK);return _g.call(window,true)}
}
let booted=false;
window.goalScreen=function(){
  if(!booted){
    booted=true;
    const a=jget(AK);
    if(a&&a.sess&&(a.start||a.practice)){resume(a);return}
  }
  return _g.apply(this,arguments);
};
})();
/* END app12.js */
