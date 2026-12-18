/* app21.js — tautan Terms dan Privacy: satu baris kecil di halaman login dan di bawah sheet profil. Tanpa pop-up. */
(function(){
'use strict';
const css=`.legal{margin:10px 0 0;font:400 .72rem/1.5 var(--fc,'IBM Plex Sans',system-ui,sans-serif);color:#7b7b98}
.legal a{color:#a2a2bd;text-decoration:underline;text-underline-offset:2px;padding:6px 0}
.legal a:hover,.legal a:focus-visible{color:#eeeef8}
.pcard .legal{text-align:center;margin:10px 0 0}
.pcard .legal a{padding:0}
/* Sheet profil: isi harus muat tanpa scroll. Jarak ke tepi = jarak tombol X (21px) di atas, samping, dan bawah. */
.pov:has(.pcard .legal){padding:20px 20px 6vh}
.pov:has(.pcard .legal) .pcard{max-height:calc(100dvh - 20px - 6vh)}
@media (max-height:820px){
.pov:has(.pcard .legal){padding:16px 20px}
.pov:has(.pcard .legal) .pcard{max-height:calc(100dvh - 32px)}
.pcard .achip{margin-top:8px;padding:7px 12px}
.pcard .stats{margin-top:8px;gap:6px}.pcard .stats div{padding:6px 6px}.pcard .stats b{font-size:1.05rem}
.pcard .mut{margin-top:10px!important}
.pcard .pills.lv{margin-top:6px!important}.pcard .pills.lv .pill{min-height:40px;padding-top:6px;padding-bottom:6px}
.pcard .btn.full{margin-top:12px}
.pcard .cust{margin-top:6px}
.pcard .acts{margin-top:10px}
.pcard .legal{margin-top:8px}
}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const links=(pre)=>`${pre}<a href="/terms.html" target="_blank" rel="noopener">Terms</a> and <a href="/privacy.html" target="_blank" rel="noopener">Privacy Policy</a>.`;
function inject(){
  const f=document.querySelector('.login .lform .fine');
  if(f&&!document.querySelector('.login .legal'))f.insertAdjacentHTML('afterend',`<p class="legal">${links('By continuing you agree to the ')}</p>`);
  const pc=document.querySelector('#ov .pcard');
  if(pc&&!pc.querySelector('.legal'))pc.insertAdjacentHTML('beforeend',`<p class="legal">${links('')}</p>`);
}
let q=0;
new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;inject()})}).observe(document.body,{childList:true,subtree:true});
inject();
})();
