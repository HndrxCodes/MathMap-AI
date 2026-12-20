/* app23.js: latihan SAT/SNBT tahan refresh. Timer tetap berjalan (dihitung server), halaman soal dipulihkan,
   dan sesi yang belum disubmit bisa dilanjutkan dari History. */
(()=>{
const XK='mm_exa';
const rd=()=>{try{return JSON.parse(localStorage.getItem(XK)||'null')}catch(e){return null}};
const clr=()=>{try{localStorage.removeItem(XK)}catch(e){}};
const _g=window.goalScreen;let booted=false;
async function restore(loc){
  show('<p class="mut" style="margin-top:28px;text-align:center">Loading your test…</p>');
  try{const r=await api('/exam-bank/session/'+loc.sess);return window.__exam.resume(r,loc)}
  catch(e){clr();return _g.call(window)}   // sudah disubmit, dihapus, atau gagal dimuat: kembali ke menu
}
window.goalScreen=function(){
  if(!booted){booted=true;const loc=rd();if(loc&&loc.sess&&window.__exam&&window.__exam.resume)return restore(loc)}
  return _g.apply(this,arguments);
};
// Ketuk sesi "In progress" di History: lanjutkan di soal terakhir.
app.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('button[data-h]');if(!b||!window.__exam)return;
  const h=(S.hist||[])[+b.dataset.h];if(!h||h.done||h.kind!=='examprep')return;
  e.stopImmediatePropagation();e.preventDefault();b.disabled=true;
  try{const r=await api('/exam-bank/session/'+h.session_id);window.__exam.resume(r,rd())}
  catch(err){b.disabled=false;alert('This practice is no longer available.');if(typeof historyScreen==='function')historyScreen()}
},true);
})();
/* END app23.js */
