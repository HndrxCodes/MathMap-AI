(()=>{
// Patch 0015: tampilan gelap penuh, tombol kaca, layar soal baru, halaman login terpisah.
// Lapisan ini dimuat terakhir supaya gayanya menang atas gaya yang disuntikkan file sebelumnya.
const css=document.createElement('style');
css.textContent=`
:root{--sf:#0a0a12;--ln:#20202f;--bl:#3d6bff;--vi:#8b5cf6;--mg:#d14bff;--cy:#22d3ee;--gl:linear-gradient(135deg,rgba(61,107,255,.34),rgba(139,92,246,.26) 55%,rgba(209,75,255,.34))}
html{background:#000}
body{background:#000;color:var(--tx);padding-left:max(16px,env(safe-area-inset-left));padding-right:max(16px,env(safe-area-inset-right));-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(620px 420px at 10% -6%,rgba(61,107,255,.15),transparent 70%),radial-gradient(560px 420px at 96% 104%,rgba(209,75,255,.12),transparent 70%)}
main{max-width:720px}
button:focus-visible,input:focus-visible{outline:2px solid var(--cy);outline-offset:3px}
h1{font-size:1.55rem}
.mut{color:var(--mut)}
.bname span{background:linear-gradient(135deg,#d946ef,#8b5cf6 45%,#22d3ee);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}

/* ---- Tombol kaca ---- */
.btn{position:relative;isolation:isolate;min-height:50px;padding:0 26px;border:0;border-radius:14px;color:#fff;font-weight:700;letter-spacing:.1px;background:var(--gl);-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);box-shadow:0 8px 28px rgba(110,80,255,.26),inset 0 1px 0 rgba(255,255,255,.22);transition:transform .12s,box-shadow .2s,background .2s;-webkit-tap-highlight-color:transparent}
.btn::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.2px;background:linear-gradient(135deg,rgba(130,165,255,.95),rgba(139,92,246,.55) 50%,rgba(209,75,255,.95));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);pointer-events:none}
.btn:hover{box-shadow:0 10px 34px rgba(110,80,255,.4),inset 0 1px 0 rgba(255,255,255,.3)}
.btn:active{transform:scale(.97)}
.btn.ghost{background:rgba(255,255,255,.04);font-weight:600;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.btn.ghost::before{background:rgba(255,255,255,.16)}
.btn.ghost:hover{background:rgba(255,255,255,.08);box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}
.btn:disabled{opacity:.38;box-shadow:none;transform:none;cursor:not-allowed}
.x{width:44px;height:44px;border-radius:50%;border:1px solid #2a2a40;background:rgba(255,255,255,.03);display:grid;place-items:center;flex:none}
.hdr .hbtn{background:#0a0a12;border-color:#26263a}.hdr .hbtn.hfl{background:#160f2a;border-color:rgba(167,139,250,.42)}

/* ---- Kepala layar soal ---- */
.top{display:flex;align-items:center;justify-content:flex-start;gap:12px;padding-top:14px}
.num,.flag{border:1.5px solid transparent;background:linear-gradient(#000,#000) padding-box,linear-gradient(135deg,var(--bl),var(--vi) 55%,var(--mg)) border-box}
.num{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;flex:none;font:700 17px 'JetBrains Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
.flag{font:500 13px 'JetBrains Mono',ui-monospace,monospace;border-radius:99px;padding:4px 13px;white-space:nowrap}
.top .of{font-size:13px}.top .sp{margin-left:auto}
.xtm{font:500 14px 'JetBrains Mono',ui-monospace,monospace;color:var(--mut);background:none;border:0;padding:0}.xtm.low{color:#ff7a9a}
.prog{height:4px;background:#171724;border-radius:4px;margin:14px 0 0}
.prog i{background:linear-gradient(90deg,var(--bl),var(--vi) 55%,var(--mg));border-radius:4px;box-shadow:0 0 12px rgba(139,92,246,.55);transition:width .3s}
.meta{margin:10px 0 0;font-size:.82rem}

/* ---- Soal dan jawaban ---- */
.qa{display:grid;gap:22px;padding:22px 0 8px}
.qpane{min-width:0}
.stem{font-size:1.08rem;line-height:1.85;max-width:62ch;overflow-wrap:anywhere}
.math{font-size:1.1rem;padding:12px 0 2px;overflow-x:auto;text-align:center}
.katex{font-size:1.06em}
.math .katex{font-size:1.14em}
.opt .katex{font-size:1.05em}
.imath{white-space:nowrap;padding:0 .1em;font-size:1em}.imath .katex{font-size:1.04em}
.mathgap{margin:10px 0}
.opts{display:grid;gap:10px;min-width:0}
.opt{display:flex;align-items:center;gap:14px;width:100%;min-height:58px;padding:12px 16px;border-radius:16px;border:1.5px solid #24243a;background:rgba(255,255,255,.015);text-align:left;font-size:1rem;cursor:pointer;transition:background .15s,border-color .15s;-webkit-tap-highlight-color:transparent}
.opt:hover{background:rgba(255,255,255,.045);border-color:#34344f}
.opt b{width:30px;height:30px;border-radius:50%;border:1.5px solid #3a3a55;display:grid;place-items:center;flex:none;font:700 12px 'JetBrains Mono',ui-monospace,monospace;color:var(--mut)}
.opt .t{white-space:normal;overflow-x:auto;overflow-wrap:anywhere;min-width:0;line-height:1.7}
.opt.on{border-color:transparent;background:linear-gradient(#0c0a1a,#0c0a1a) padding-box,linear-gradient(135deg,var(--bl),var(--vi) 55%,var(--mg)) border-box}
.opt.on b{border-color:transparent;background:linear-gradient(135deg,var(--bl),var(--mg));color:#fff}
.opt.idk{border:1.5px dashed #4a4a68;background:transparent;color:var(--mut);font-size:.95rem}
.opt.idk:hover{border-color:#6a6a8c}
.opt.idk.on{border:1.5px dashed var(--vi);background:rgba(139,92,246,.07);color:var(--tx)}
.opt.idk.on b{background:none;border:1.5px dashed var(--vi);color:var(--tx)}

/* ---- Bilah bawah ---- */
.bar{background:rgba(0,0,0,.82);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-top:1px solid #1a1a28;justify-content:space-between;gap:10px;padding-left:max(16px,calc((100vw - 720px)/2));padding-right:max(16px,calc((100vw - 720px)/2))}
.bar .btn{flex:0 0 auto;min-width:112px}
.bar .btn:last-child{flex:1 1 auto;max-width:280px;margin-left:auto}
.jump{display:none}
.katex .text .textrm{font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-size:.94em}
.jb{width:28px;height:28px;border-radius:50%;border:1px solid #2a2a40;background:none;color:var(--mut);font:500 12px 'JetBrains Mono',ui-monospace,monospace;display:grid;place-items:center;flex:none}
.jb.d{border-color:var(--vi);color:var(--tx)}.jb.c{border-color:var(--cy);color:var(--cy)}
.dots{grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:10px}
.dots .btn{min-height:0;aspect-ratio:1;padding:0;border-radius:50%;min-width:0;font:600 14px 'JetBrains Mono',ui-monospace,monospace;box-shadow:none}
.dots .btn::before{padding:1px}

/* ---- Pilihan (tujuan, topik, ujian) sebagai baris ---- */
.card{background:var(--card);border:1px solid #1c1c2b;border-radius:16px}
.card.pick:not(.opt){background:transparent;border:1.5px solid #20202f;transition:background .15s,border-color .15s}
.card.pick:not(.opt):hover{background:rgba(255,255,255,.03)}
.card.pick.on:not(.opt),.card.pick[data-g].on,.card.pick[data-t].on,.card.pick[data-e].on{border:1.5px solid transparent;background:linear-gradient(#0c0a1a,#0c0a1a) padding-box,linear-gradient(135deg,var(--bl),var(--vi) 55%,var(--mg)) border-box;box-shadow:0 0 24px rgba(139,92,246,.18)}
.card.pick[data-g]{background:transparent;border-color:#20202f}
.card .gi{color:#a78bfa;background:rgba(139,92,246,.1)}
.card.pick.on .gi{background:rgba(139,92,246,.2);color:#d8b4fe}
.pill{background:transparent;border:1px solid #2a2a40}.pill.on{border-color:var(--vi);background:rgba(139,92,246,.12);color:#d8b4fe}
.xchip{background:transparent;border-color:#2a2a40}.xchip.on{background:rgba(139,92,246,.12)}
.agent{background:rgba(139,92,246,.07);border-color:rgba(139,92,246,.26)}
.sn{background:rgba(139,92,246,.16);color:#d8b4fe}
.tag{font:500 11.5px 'JetBrains Mono',ui-monospace,monospace;border:1px solid #3a3a55;background:none;color:var(--mut)}
.tag.go{border:1.5px solid transparent;color:var(--tx);background:linear-gradient(#000,#000) padding-box,linear-gradient(135deg,var(--bl),var(--mg)) border-box}
.chip{background:rgba(139,92,246,.1);border-color:rgba(139,92,246,.35);color:#d8b4fe}
code,.hl{color:#d8b4fe;background:rgba(139,92,246,.14)}

/* ---- Hasil ---- */
.rgrid{display:grid;gap:8px}
.card.hero{background:none;border:0;padding:0;margin:14px 0 4px;gap:24px}
.donut{width:176px;height:176px;flex:none}
.leg{gap:10px;font-size:.95rem}.leg i{width:10px;height:10px;border-radius:3px}
.path{margin:10px 0}
.rail{width:18px}
.rail i{width:18px;height:18px;border:3px solid;background:transparent;margin-top:3px}
.step:not(:last-child) .rail::after{background:#24243a}
.xbar{background:#14141f}
.msg.bot{background:#12121c}.msg.me{background:rgba(139,92,246,.14);color:#d8b4fe}
.sheet,.pcard{background:#0a0a12;border-color:#26263a}
.ov,.pov{background:rgba(0,0,0,.66)}
.cust input,.send input{background:#000;border-color:#2a2a40}

/* ---- Login ---- */
.login{display:grid;min-height:calc(100vh - 40px);align-content:center}
.lart{display:grid;place-items:center;padding:8px 0 0}.lart svg{width:min(100%,360px);height:auto}
.lform{display:flex;flex-direction:column;gap:14px;max-width:420px;width:100%;margin:0 auto;padding:12px 0 40px}
.lform h1{font-size:1.9rem;line-height:1.2;letter-spacing:-.6px;margin:6px 0 0}
.gwrap{display:flex;justify-content:center;min-height:44px;margin-top:8px}
.fine{font-size:.8rem;text-align:center}
body:has(.login) #nvfab{display:none}
input[type=range]{accent-color:#8b5cf6}

@media(min-width:900px){
 body{padding-left:max(20px,env(safe-area-inset-left));padding-right:max(20px,env(safe-area-inset-right))}
 main:has(.qa),main:has(.rgrid),main:has(.login){max-width:1120px}
 main:has(.qa) .bar,main:has(.rgrid) .bar{padding-left:max(20px,calc((100vw - 1120px)/2));padding-right:max(20px,calc((100vw - 1120px)/2))}
 .stem{font-size:1.2rem}.math{font-size:1.2rem}
 .qa{grid-template-columns:1.1fr 1fr;gap:0;padding-top:22px}
 .qpane{padding:6px 48px 0 0;border-right:1px solid #1d1d2c;min-height:52vh}
 .opts{padding:6px 0 0 48px;align-content:start}
 .jump{display:flex;gap:5px;align-items:center;justify-content:center;flex:1;flex-wrap:wrap;min-width:0}
 .rgrid{grid-template-columns:1fr 1fr;gap:56px;align-items:start}
 .donut{width:200px;height:200px}
 .login{grid-template-columns:1.2fr 1fr;gap:0;align-items:center}
 .lart{border-right:1px solid #1d1d2c;padding:40px;min-height:70vh}.lart svg{width:min(100%,480px)}
 .lform{padding:0 0 0 56px;max-width:480px;margin:0}
}
@media(max-width:899px){.card.hero{flex-wrap:wrap}}
@media(prefers-reduced-motion:reduce){.prog i,.btn,.opt{transition:none}}
`;
document.head.appendChild(css);

// ---- Halaman login: tampil sendiri, terpisah dari nickname dan profil ----
let NEED=!!(ME.google_client_id&&!ME.logged_in&&!(()=>{try{return localStorage.mm_login_seen||localStorage.mm_asked}catch(e){return ''}})());
const ART=`<svg viewBox="0 0 400 300" aria-hidden="true"><defs><linearGradient id="lg17" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#3d6bff"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#d14bff"/></linearGradient></defs><g fill="none" stroke="url(#lg17)"><path d="M60 250C140 250 120 170 200 170S250 70 335 60" stroke-width="4" stroke-linecap="round"/><path d="M200 170C240 190 270 230 340 225M200 170C160 130 120 110 70 100" stroke-width="1.5" opacity=".45"/><circle cx="335" cy="60" r="22" stroke-width="3"/><circle cx="335" cy="60" r="34" opacity=".4"/><circle cx="335" cy="60" r="46" opacity=".18"/></g><g fill="#000" stroke="url(#lg17)" stroke-width="3"><circle cx="60" cy="250" r="12"/><circle cx="200" cy="170" r="12"/><circle cx="70" cy="100" r="8"/><circle cx="340" cy="225" r="8"/></g><g fill="#a2a2bd" font-family="JetBrains Mono,monospace" font-size="12"><text x="38" y="282">fractions</text><text x="216" y="194">algebra</text><text x="276" y="122">limits</text></g></svg>`;
function loginScreen(){
  show(`<div class="login"><div class="lart">${ART}</div><div class="lform"><div class="bname" style="font-size:22px">Math<span>Map</span></div><h1>Find where your difficulty starts.</h1><p class="mut">Sign in to keep your results and learning path on every device.</p><div id="gbtn" class="gwrap"></div><button class="btn ghost" id="guest">Try as a guest</button><p class="fine mut">Guest progress stays on this device until you sign in.</p></div></div>`);
  if(typeof gsiButton==='function')gsiButton();
}
const _g=window.goalScreen;
window.goalScreen=function(){if(NEED)return loginScreen();return _g.apply(this,arguments)};
const _p=window.profileSheet;
window.profileSheet=function(first){if(NEED&&first)return;return _p.apply(this,arguments)};
app.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t||t.id!=='guest')return;
  e.stopImmediatePropagation();NEED=false;try{localStorage.mm_login_seen='1'}catch(x){}
  _g.call(window,true);
  if(!(S.prof&&S.prof.name))window.profileSheet(true);
},true);
})();
