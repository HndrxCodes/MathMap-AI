/* 0042: tata letak desktop. Semua gaya dibatasi di :root.dsk, semua elemen tambahan hidden di luar itu,
   jadi tampilan HP tidak berubah. Tidak ada fitur baru: tombol di rel, daftar nomor, daftar chat dan daftar isi
   memanggil fungsi atau tombol yang sudah ada. Warna, font dan gerak memakai token yang sama. */
(()=>{
const MQ=matchMedia('(min-width:960px) and (min-height:520px)');
const D=':root.dsk';
const css=document.createElement('style');
css.textContent=`
#drail,#dpal,#dchats,#dtoc,#dskip{display:none}
${D}{--rail:232px;--gut:40px;--hair:#1b1b2a}
${D} body{padding:0 0 0 0;--lead:0px}
${D} body.d-rail{--lead:var(--rail)}
${D} body.d-pal{--lead:0px}
${D} body.d-pal.d-palopen{--lead:232px}
${D} body.d-chats{--lead:calc(var(--rail) + 264px)}
${D} body.d-toc{--lead:272px}
${D} body{padding-left:var(--lead)}
${D} body>main#app{--mw:720px;max-width:calc(var(--mw) + var(--gut)*2);padding:28px var(--gut) 96px;margin:0 auto}
${D} #app:focus{outline:none}

/* ---- Lompat ke konten ---- */
${D} #dskip{display:block;position:fixed;left:12px;top:-60px;z-index:100;padding:10px 16px;border-radius:12px;background:#0e0c1c;border:1.5px solid var(--cy);color:#fff;font:700 14px var(--fh);cursor:pointer}
${D} #dskip:focus{top:12px}

/* ---- Rel navigasi ---- */
${D} body.d-rail #drail{display:flex;flex-direction:column;gap:4px;position:fixed;left:0;top:0;bottom:0;width:var(--rail);z-index:35;padding:22px 14px 18px;border-right:1px solid var(--hair);background:rgba(8,8,15,.72)}
#drail .brand{padding:0 6px;margin-bottom:26px}
#drail button.dn{position:relative;display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:0 12px;border:0;border-radius:12px;background:none;color:var(--mut);font:600 14.5px var(--fh);text-align:left;cursor:pointer;transition:background-color .15s,color .15s,transform .4s var(--spring,ease)}
#drail button.dn:hover{background:rgba(255,255,255,.05);color:var(--tx)}
#drail button.dn:active{transform:scale(.96)}
#drail button.dn[aria-current="page"]{background:rgba(139,92,246,.12);color:#fff}
#drail button.dn[aria-current="page"]::before{content:"";position:absolute;left:-14px;top:10px;bottom:10px;width:3px;border-radius:0 3px 3px 0;background:linear-gradient(180deg,var(--bl),var(--mg))}
#drail .dn svg{width:19px;height:19px;flex:none}
#drail .dsp{margin-top:auto}
#drail .dav{width:26px;height:26px;margin:0 -3px 0 -4px;border-radius:50%;display:grid;place-items:center;border:1px solid #2a2a40;overflow:hidden;font-size:12px;flex:none}
#drail .dday{margin-left:auto;font:700 12.5px 'JetBrains Mono',ui-monospace,monospace;color:#d8b4fe}

/* rel ringkas untuk layar sempit */
@media(max-width:1199px){
 ${D}{--rail:88px;--gut:28px}
 ${D} #drail{padding-inline:8px!important;align-items:stretch}
 ${D} #drail .brand{justify-content:center;padding:0}
 ${D} #drail .brand>div:last-child{display:none}
 ${D} #drail button.dn{flex-direction:column;justify-content:center;gap:5px;padding:8px 2px;font-size:11px;text-align:center}
 ${D} #drail button.dn[aria-current="page"]::before{left:-8px}
 ${D} #drail .dday{margin:0;position:absolute;top:4px;right:12px;font-size:11px}
}

/* ---- Bilah aksi mengikuti kolom konten ---- */
${D} body>main#app .bar:not(.nvbar){position:sticky;left:auto;right:auto;bottom:0;margin:28px 0 -96px;padding:14px 0 22px;background:linear-gradient(transparent,#000 34%);border:0;-webkit-backdrop-filter:none;backdrop-filter:none;justify-content:flex-end;grid-column:1/-1}
${D} body>main#app .bar:not(.nvbar) .btn{flex:0 0 auto;min-width:168px;margin:0}
${D} body>main#app .bar:not(.nvbar) .btn:last-child{min-width:220px}

/* ---- Beranda ---- */
${D} body>main#app:has(.menu){--mw:1040px;min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding-block:40px}
${D} #app:has(.menu) .hdr{display:none}
${D} .menu{grid-template-columns:minmax(0,1.3fr) minmax(0,.9fr);gap:64px;padding:0;align-items:center}
${D} .mleft{gap:0}
${D} .mleft h1{font-size:2.5rem;letter-spacing:-.8px;line-height:1.15;margin:0 0 26px}
${D} .greet{margin-bottom:8px}
${D} .mleft .card.pick[data-g]{border:1.5px solid rgba(255,255,255,.08);border-radius:0;margin-top:-1.5px;min-height:96px;padding:18px 20px}
${D} .mleft .card.pick[data-g]:first-of-type{border-radius:18px 18px 0 0}
${D} .mleft .card.pick[data-g]:last-of-type{border-radius:0 0 18px 18px}
${D} .mleft .card.pick[data-g].on{border-color:transparent;position:relative;z-index:1}
${D} .mleft .card.pick[data-g] .rec{position:static;order:2}
${D} .mleft .card.pick[data-g] .gch{order:3;margin-left:6px}
${D} .gtt{font-size:1.08rem}
${D} .mright .stp{font-size:.95rem}
${D} .mright .stp .sd{font-size:.85rem;line-height:1.5}
${D} .mright{position:static;gap:22px}
${D} .mright .agent{background:none;border:0;padding:0;gap:18px}
${D} .mright .amsg{font-size:.9rem}
${D} .mright .steps{gap:0}
${D} .mright .stp{position:relative;gap:16px;padding-bottom:26px;white-space:normal}
${D} .mright .stp:last-of-type{padding-bottom:0}
${D} .mright .stp .sn{position:relative;z-index:1;flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#000;border:1.5px solid var(--vi);color:#d8b4fe}
${D} .mright .stp:not(:last-of-type)::after{content:"";position:absolute;left:14px;top:30px;bottom:0;width:2px;background:linear-gradient(180deg,var(--bl),var(--vi),var(--mg));opacity:.55}
${D} .mright .lastc{background:none;border:0;border-top:1px solid var(--hair);border-radius:0;padding:18px 0 0;grid-template-columns:1fr auto;align-items:center}
${D} .mright .lastc .mut,${D} .mright .lastc b{grid-column:1}
${D} .mright .lastc .btn{grid-column:2;grid-row:1/3}
${D} body>main#app .menu .bar:not(.nvbar){position:static;margin:0;padding:0;background:none}
${D} body>main#app .menu .bar:not(.nvbar) .btn{width:100%;flex:1 1 auto}

/* ---- Layar pilihan: kolom keterangan di kiri, pilihan di kanan ---- */
${D} body>main#app:has(#tg),${D} body>main#app:has(#expanel){--mw:1040px;display:grid;grid-template-columns:288px minmax(0,1fr);grid-template-rows:repeat(5,auto) 1fr;column-gap:48px;row-gap:14px;align-content:start}
${D} body>main#app:has(#tg)>*,${D} body>main#app:has(#expanel)>*{grid-column:1;margin:0;min-width:0;align-self:start}
${D} body>main#app:has(#tg)>div:empty,${D} body>main#app:has(#expanel)>div:empty{display:none}
${D} body>main#app>#tg,${D} body>main#app>#expanel{grid-column:2;grid-row:1/span 7;align-self:start}
${D} #app:has(#tg)>h1,${D} #app:has(#expanel)>h1{font-size:2rem;line-height:1.2}
${D} #tg{grid-template-columns:repeat(2,minmax(0,1fr))}
${D} #tg.empty{display:block}
@media(min-width:1360px){${D} #tg:not(.empty){grid-template-columns:repeat(3,minmax(0,1fr))}}
${D} body>main#app>#gobar.bar{grid-column:1;position:static;flex-direction:column;padding:0;margin-top:8px;background:none}
${D} body>main#app>#gobar.bar:not(.on){display:none}
${D} body>main#app>#gobar.bar .btn{width:100%;flex:none;min-width:0}
${D} #expanel{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;align-content:start}
/* daftar ujian: satu kolom berurutan */
${D} body>main#app:has(>.card.pick[data-e])>h1{margin:18px 0 6px;font-size:2rem}
${D} body>main#app:has(>.card.pick[data-e])>h1+p{margin:0 0 20px}
${D} body>main#app:has(>.card.pick[data-e]):not(:has(#expanel)){display:block;--mw:720px}
${D} #app>.card.pick[data-e]{display:block;width:100%;padding:18px 20px;margin:0 0 12px}

/* ---- Layar soal: daftar nomor, soal, jawaban ---- */
${D} body>main#app:has(.qa){--mw:1280px;padding-top:24px}
${D} body.d-palopen>main#app:has(.qa){--mw:1120px}
${D} button.num[aria-expanded="true"]{box-shadow:0 0 0 2px #000,0 0 0 4px var(--cy)}
/* buka/tutup daftar soal: transisi hanya aktif sesaat setelah diklik, bukan saat pindah halaman */
${D} body.d-panim{transition:padding-left .3s var(--eo,ease)}
${D} body.d-panim>main#app{transition:max-width .3s var(--eo,ease)}
${D} body.d-panim .qa{transition:grid-template-columns .3s var(--eo,ease)}
${D} body.d-panim #dpal{transition:transform .3s var(--eo,ease),visibility 0s linear .3s}
${D} body.d-panim.d-palopen #dpal{transition:transform .3s var(--eo,ease)}
@media(prefers-reduced-motion:reduce){${D} body.d-panim,${D} body.d-panim>main#app,${D} body.d-panim .qa,${D} body.d-panim #dpal{transition:none!important}}
${D} .top{padding-top:0;min-height:44px}
${D} .qa{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);padding-top:32px}
${D} body.d-palopen .qa{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}
${D} .qpane{padding-right:44px;min-height:min(46vh,420px)}
${D} .opts{padding-left:44px}
${D} .stem{font-size:1.2rem}
${D} .stem,${D} .math,${D} .xfig{text-align:left}
${D} .math{font-size:1.15rem;padding-top:22px}
${D} .xfig svg{max-width:100%;height:auto}
${D} body>main#app:has(.qa) .bar:not(.nvbar){border-top:1px solid var(--hair);background:#000;margin-top:16px}
${D} body>main#app:has(.qa) .bar:not(.nvbar) .btn.ghost:first-child{margin-right:auto}
${D} body>main#app:has(.qa) .bar:not(.nvbar) .btn:only-child{margin-left:auto}
${D} body.d-pal #dpal{display:flex;flex-direction:column;position:fixed;left:0;top:0;bottom:0;width:232px;z-index:35;padding:24px 18px;border-right:1px solid var(--hair);background:rgba(8,8,15,.72);overflow-y:auto;transform:translateX(-100%);visibility:hidden}
${D} body.d-pal.d-palopen #dpal{transform:none;visibility:visible}
#dpal .dph{display:flex;align-items:center;justify-content:space-between;gap:8px}
#dpal .dph .x{width:34px;height:34px;font-size:13px;cursor:pointer}
#dpal h2{margin:0;font:700 1rem var(--fh)}
#dpal .nl{margin-top:6px}
#dpal .dgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:18px}
@media(max-width:1199px){${D} body.d-pal.d-palopen{--lead:184px}${D} body.d-pal #dpal{width:184px;padding-inline:14px}${D} #dpal .dgrid{grid-template-columns:repeat(3,1fr);gap:9px}}

/* ---- Siap kirim dan pengantar latihan ---- */
${D} body>main#app:has(>.dots),${D} body>main#app:has(#pgo){--mw:640px;padding-top:12vh}
${D} body>main#app:has(>.dots) .bar .btn.ghost,${D} body>main#app:has(#pgo) .bar .btn.ghost{margin-right:auto}

/* ---- Hasil: ringkasan tetap di kiri, rincian di kanan ---- */
${D} body>main#app:has(.rgrid){--mw:1080px;padding-top:40px}
${D} #app:has(.rgrid)>h1{font-size:2.1rem;margin:0 0 24px}
${D} .rgrid{grid-template-columns:300px minmax(0,1fr);gap:56px}
${D} .rl{position:sticky;top:28px}
${D} .rl .card.hero{display:grid;justify-items:center;gap:18px;margin:0}
${D} .rl .leg{grid-auto-flow:column;gap:16px;font-size:.86rem;white-space:nowrap}
${D} .donut{width:200px;height:200px}
${D} .rr>h2:first-child{margin-top:0}
${D} .rr .path{columns:2;column-gap:40px}
${D} .rr .path .step{break-inside:avoid}

/* ---- Riwayat: daftar berbaris seperti tabel ---- */
${D} body>main#app:has(#hback){--mw:920px}
${D} #app div:has(>.row>#hback){display:block}
${D} #app .card.pick[data-h]{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);column-gap:32px;align-items:center;align-content:center;min-height:76px;margin:0 0 8px;padding:14px 20px}
${D} #app .card.pick[data-h]>.row{grid-column:1;grid-row:1;justify-content:flex-start;margin:0}
${D} #app .card.pick[data-h]>.mut:nth-child(2){grid-column:1;grid-row:2}
${D} #app .card.pick[data-h]>:nth-child(3){grid-column:2;grid-row:1/span 2;margin:0!important}
${D} #app .card.pick[data-h]>:nth-child(3):not(.mut){grid-row:1;align-self:end;margin-bottom:6px!important}
${D} #app .card.pick[data-h]>:nth-child(4){grid-column:2;grid-row:2}
${D} #app .hsel .card.pick[data-h]{padding-left:56px}
${D} #app:has(#hback) h2{margin:22px 0 10px}

/* ---- Navigator: daftar chat menetap di samping percakapan ---- */
${D} body.d-chats #dchats{display:flex;flex-direction:column;position:fixed;left:var(--rail);top:0;bottom:0;width:264px;z-index:33;padding:22px 12px 16px;border-right:1px solid var(--hair);background:#07070d}
#dchats .nvdh{margin-bottom:10px}
#dchats .dnew{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:42px;border-radius:12px;border:1px solid #2a2a40;background:rgba(255,255,255,.03);color:var(--tx);font:600 14px var(--fh);cursor:pointer}
#dchats .dnew:hover:not(:disabled){background:rgba(139,92,246,.1);border-color:rgba(139,92,246,.45)}
#dchats .dnew:disabled{opacity:.4;cursor:default}
#dchats .nvopen:hover{background:rgba(255,255,255,.05)}
${D} body.d-chats #nvlist{display:none}
${D} .nvtop{left:var(--lead);padding:14px max(24px,calc((100vw - var(--lead) - 760px)/2)) 14px}
${D} body>main#app:has(#nvlog){--mw:760px;padding-block:0 110px}
${D} body>main#app .bar.nvbar{left:var(--lead);padding:14px max(24px,calc((100vw - var(--lead) - 760px)/2)) 20px}
${D} #nvdown{left:calc(50% + var(--lead)/2)}
${D} .nvm.me{max-width:72%}

/* ---- Materi: daftar isi di kiri ---- */
${D} body.d-toc #dtoc{display:block;position:fixed;left:0;top:0;bottom:0;width:272px;z-index:35;padding:30px 16px;border-right:1px solid var(--hair);background:rgba(8,8,15,.72);overflow-y:auto}
#dtoc h2{margin:0 10px 16px;font:700 1.05rem var(--fh)}
#dtoc ol{list-style:none;margin:0;padding:0}
#dtoc button{position:relative;display:flex;gap:12px;width:100%;padding:10px;border:0;border-radius:12px;background:none;color:var(--mut);font:500 14px/1.4 var(--fc);text-align:left;cursor:pointer;transition:background-color .15s,color .15s}
#dtoc button:hover{background:rgba(255,255,255,.05);color:var(--tx)}
#dtoc button i{flex:none;width:24px;height:24px;margin-top:-2px;border-radius:50%;border:1.5px solid #3a3a55;display:grid;place-items:center;font:700 11px 'JetBrains Mono',ui-monospace,monospace;font-style:normal}
#dtoc button.d i{border-color:var(--vi);color:#d8b4fe}
#dtoc button[aria-current="step"]{background:rgba(139,92,246,.12);color:#fff}
#dtoc button[aria-current="step"] i{border-color:transparent;background:linear-gradient(135deg,var(--bl),var(--mg));color:#fff}
${D} body>main#app:has(.rdpage){--mw:720px}
${D} body.d-toc .rdseg{display:none}
${D} body.d-toc .rdtop{padding-bottom:12px;border-bottom:1px solid var(--hair);margin-bottom:28px}
${D} .rdh{font-size:2.1rem;line-height:1.2}
/* alat interaktif dan contoh soal melebar ke ruang kosong; lebar teks tetap */
${D} .rdpage{--wide:clamp(0px,calc((100vw - var(--lead) - 720px - var(--gut)*2)/2),120px)}
${D} .rdbody>.rdw,${D} .rdbody>.lex{margin-inline:calc(var(--wide)*-1)}
${D} .rdbody .rdw svg:not(.katex *){max-width:min(100%,92vh);margin-inline:auto}
${D} .rdbody .lex .lsteps li{max-width:74ch}
${D} .rdpage .rdend .btn{flex:0 0 auto;min-width:200px}
${D} .rdpage .rdend{justify-content:space-between}
${D} .rdpage .rdend .btn:only-child{margin-left:auto}

/* ---- Tutor dan materi singkat: panel samping, soal tetap terlihat ---- */
${D} .ov:has(>.sheet.tall){align-items:stretch;justify-content:flex-end}
${D} .ov>.sheet.tall{width:min(520px,46vw);max-width:none;height:100%;border-radius:20px 0 0 20px;border-width:0 0 0 1px;padding:22px 24px}
`;
document.head.appendChild(css);

/* ---- Elemen tambahan (di luar #app, tidak terlihat di HP) ---- */
const el=(tag,id,label)=>{const x=document.createElement(tag);x.id=id;if(label)x.setAttribute('aria-label',label);document.body.insertBefore(x,app);return x};
const skip=el('button','dskip');skip.type='button';skip.textContent='Skip to content';
const rail=el('nav','drail','Main');
const chats=el('aside','dchats','Chats');
const pal=el('nav','dpal','Questions');
const toc=el('nav','dtoc','Lesson pages');
app.setAttribute('tabindex','-1');
skip.onclick=()=>app.focus();

const IC=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const HOME=IC('<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>'),HIST=IC('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 7v5l3 2"/>'),
  FIRE=IC('<path d="M12 3c.8 3.2 5.5 5.2 5.5 10.200a5.500 5.500 0 0 1-11 0c0-2.200 1.200-3.800 2.400-5 .1 1.600.9 2.600 1.900 2.800C10.400 9 11 6 12 3z"/>');
const set=(node,html)=>{if(node._h!==html){node._h=html;node.innerHTML=html}};

function drawRail(cur){
  const brand=hdr(false).match(/<div class="brand">[\s\S]*?<\/div><\/div><\/div>/);
  const b=(id,icon,text,extra)=>`<button type="button" class="dn" id="${id}"${cur===id?' aria-current="page"':''}>${icon}<span>${text}</span>${extra||''}</button>`;
  set(rail,(brand?brand[0].replace(/lg([cg])\b/g,'dlg$1'):'')+b('dnav-home',HOME,'Home')+b('dnav-hist',HIST,'History')+'<span class="dsp"></span>'+
    (S.plan?b('dnav-plan',FIRE,'Study plan',`<span class="dday">${+S.plan.day}</span>`):'')+b('dnav-prof',`<span class="dav">${avl()}</span>`,'Profile'));
}
rail.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='dnav-home'){S.fromHist=false;S.goal=null;S.exam=null;S.topics=[];return window.goalScreen()}
  if(b.id==='dnav-hist')return window.historyScreen();
  if(b.id==='dnav-plan')return planModal();
  if(b.id==='dnav-prof')return window.profileSheet(false);
});

/* Daftar nomor soal yang menetap: isinya sama dengan lembar "Question list". */
const quiz=()=>{const ex=!!document.getElementById('xnext')&&!!(window.__exam&&window.__exam.cur()),E=ex?window.__exam.cur():null;
  return{ex,qs:ex?E.qs:S.qs,ans:ex?E.ans:S.ans,i:ex?E.i:S.i}};
function drawPal(){
  const q=quiz();if(!q.qs)return;
  const done=q.qs.filter(x=>q.ans[x.id]!==undefined).length;
  set(pal,`<div class="dph"><h2>Questions</h2><button type="button" class="x" data-dclose aria-label="Close the list of questions">✕</button></div><div class="nl"><span>${done} answered</span><span>${q.qs.length-done} left</span></div><div class="dgrid">${q.qs.map((x,k)=>{const a=q.ans[x.id]!==undefined;
    return `<button type="button" class="nb ${a?'d':''} ${k===q.i?'c':''}" data-dj="${k}" aria-label="Question ${k+1}, ${a?'answered':'not answered'}"${k===q.i?' aria-current="true"':''}>${k+1}</button>`}).join('')}</div>`);
}
/* Tertutup secara default. Nomor soal membuka dan menutupnya (di HP tetap membuka lembar seperti biasa). */
let palOpen=false,animT=0;
function togglePal(open,byKey){
  const c=document.body.classList;
  palOpen=open;c.add('d-panim');void document.body.offsetWidth;sync();
  clearTimeout(animT);animT=setTimeout(()=>c.remove('d-panim'),360);
  const n=document.getElementById('qnum');
  if(!open){if(n)n.focus({preventScroll:true})}
  else if(byKey){const cur=pal.querySelector('[aria-current]');if(cur)cur.focus({preventScroll:true})}
}
document.addEventListener('click',e=>{
  if(!MQ.matches||!e.target.closest||!e.target.closest('#app #qnum'))return;
  e.stopPropagation();togglePal(!palOpen,e.detail===0);
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&palOpen&&!document.getElementById('ov').firstElementChild)togglePal(false)});
pal.addEventListener('click',e=>{
  if(e.target.closest('[data-dclose]'))return togglePal(false);
  const b=e.target.closest('[data-dj]');if(!b)return;
  const j=+b.dataset.dj,q=quiz();
  if(q.ex)window.__exam.jump(j);else{S.review=false;S.i=j;window.testScreen()}
  sync();const n=pal.querySelector(`[data-dj="${j}"]`);if(n)n.focus();
});

function drawChats(){
  const N=S.nv;if(!N)return;
  const byNew=(a,b)=>a.updated<b.updated?1:-1,pinned=N.chats.filter(c=>c.pinned).sort(byNew),rest=N.chats.filter(c=>!c.pinned).sort(byNew);
  const row=c=>{const w=stamp(c.updated);return `<button type="button" class="nvopen ${c.id===N.cid?'cur':''}" data-dopen="${esc(c.id)}"${c.id===N.cid?' aria-current="true"':''}><div><b>${esc(c.title)}</b><span>${esc(w.g)}, ${esc(w.t)}</span></div>${c.pinned?NI.pin:''}</button>`};
  const list=(pinned.length?`<div class="nvgh">Pinned</div>${pinned.map(row).join('')}`:'')+(rest.length?`<div class="nvgh">${pinned.length?'Recent':'All chats'}</div>${rest.map(row).join('')}`:'')||'<p class="mut" style="margin:18px 6px 0">No chats yet. Ask Navigator something to start one.</p>';
  const off=(!N.cid&&!N.log.length)||N.chats.length>=NV_MAX||N.busy;
  set(chats,`<div class="nvdh"><div><b>Chats</b><span class="nvcnt">${N.chats.length} of ${NV_MAX}</span></div></div><button type="button" class="dnew"${off?' disabled':''}>${NI.plus}<span>New chat</span></button><div class="nvlist">${list}</div>`);
}
chats.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const id=b.dataset.dopen;
  if(b.classList.contains('dnew')){nvNewChat();sync();return}      // fokus pindah ke kotak ketik
  if(id)Promise.resolve(nvOpen(id)).then(()=>{sync();const n=chats.querySelector(`[data-dopen="${CSS.escape(id)}"]`);if(n)n.focus()});
});

function drawToc(){
  const seg=[...app.querySelectorAll('.rdseg [data-rdj]')],t=app.querySelector('.rdc');
  const title=t?t.textContent.split('·')[0].trim():'';
  set(toc,`<h2>${esc(title)}</h2><ol>${seg.map((s,k)=>`<li><button type="button" class="${s.className==='d'?'d':''}" data-dp="${k}"${s.className==='c'?' aria-current="step"':''}><i>${k+1}</i><span>${esc((s.getAttribute('aria-label')||'').replace(/^Page \d+: /,''))}</span></button></li>`).join('')}</ol>`);
}
toc.addEventListener('click',e=>{const b=e.target.closest('[data-dp]');if(!b)return;const s=app.querySelector(`.rdseg [data-rdj="${b.dataset.dp}"]`);if(s)s.click()});

/* ---- Tentukan kerangka menurut layar yang sedang tampil ---- */
const has=s=>!!app.querySelector(s);
function sync(){
  const on=MQ.matches,c=document.body.classList;
  document.documentElement.classList.toggle('dsk',on);
  if(!on){c.remove('d-rail','d-pal','d-palopen','d-panim','d-chats','d-toc');palOpen=false;
    const n=document.getElementById('qnum');if(n){n.setAttribute('aria-haspopup','dialog');n.removeAttribute('aria-expanded');n.removeAttribute('aria-controls')}return}
  const nav=has('#nvlog'),read=has('.rdpage'),qa=has('.qa');
  const focus=read||has('.top')||has('.login')||has('#submit')||has('#xsubmit')||has('.dots')||has('#pgo')||!app.firstElementChild;
  const palOn=qa&&has('#qnum');
  c.toggle('d-pal',palOn);c.toggle('d-toc',read);c.toggle('d-rail',!focus);c.toggle('d-chats',nav&&!focus);
  if(!focus)drawRail(has('#hback')?'dnav-hist':(has('.menu')||has('#sback'))?'dnav-home':'');
  if(!palOn)palOpen=false;
  c.toggle('d-palopen',palOpen);
  if(palOn){drawPal();const n=document.getElementById('qnum');n.removeAttribute('aria-haspopup');n.setAttribute('aria-expanded',palOpen);n.setAttribute('aria-controls','dpal')}
  if(nav)drawChats();
  if(read)drawToc();
  /* di desktop ruangnya cukup: pola kesalahan langsung terbuka, sekali per tampilan hasil */
  app.querySelectorAll('.rgrid details.acc:not([data-dsk])').forEach(d=>{d.dataset.dsk='1';d.open=true;d.classList.add('is-open')});
}
window.dskSync=sync;
let raf=0;const later=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;sync()})};
new MutationObserver(later).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['class','disabled']});
MQ.addEventListener('change',sync);
sync();
})();
