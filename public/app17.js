(()=>{
// Patch 0015/0016: tampilan gelap penuh, tombol kaca terisi, layar soal baru, menu dua kolom di desktop,
// profil, dan halaman login terpisah. Dimuat paling akhir supaya gayanya menang atas gaya file sebelumnya.
const css=document.createElement('style');
css.textContent=`
:root{--sf:#0c0b13;--ln:#20202f;--bl:#3d6bff;--vi:#8b5cf6;--mg:#d14bff;--cy:#22d3ee;--lv-e:#2de2b4;--lv-m:#3b9cff;--lv-h:#ff4f8b;--gl:linear-gradient(135deg,rgba(76,110,255,.96),rgba(139,92,246,.93) 52%,rgba(209,75,255,.93))}
html{background:#000}
body{background:#000;color:var(--tx);padding-left:max(16px,env(safe-area-inset-left));padding-right:max(16px,env(safe-area-inset-right));-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(620px 420px at 10% -6%,rgba(61,107,255,.15),transparent 70%),radial-gradient(560px 420px at 96% 104%,rgba(209,75,255,.12),transparent 70%)}
main{--mw:720px;max-width:var(--mw)}
button:focus-visible,input:focus-visible{outline:2px solid var(--cy);outline-offset:3px}
h1{font-size:1.55rem}
.mut{color:var(--mut)}
.bname span{background:linear-gradient(135deg,#d946ef,#8b5cf6 45%,#22d3ee);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}

/* ---- Tombol kaca terisi (gaya tombol Start Diagnosing di landing page) ---- */
.btn{position:relative;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 24px;border:0;border-radius:14px;color:#fff;font-weight:700;letter-spacing:.1px;white-space:nowrap;
 background:linear-gradient(180deg,rgba(255,255,255,.24),rgba(255,255,255,0) 52%),var(--gl);
 -webkit-backdrop-filter:blur(14px) saturate(1.6);backdrop-filter:blur(14px) saturate(1.6);
 box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),inset 0 1px 0 rgba(255,255,255,.4),0 10px 30px rgba(110,80,255,.4);
 text-shadow:0 1px 2px rgba(0,0,0,.35);transition:transform .12s,box-shadow .2s,filter .2s;-webkit-tap-highlight-color:transparent}
.btn::before{content:none}
.btn:hover{filter:brightness(1.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.26),inset 0 1px 0 rgba(255,255,255,.45),0 12px 36px rgba(110,80,255,.5)}
.btn:active{transform:scale(.97)}
.btn.ghost{background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),inset 0 1px 0 rgba(255,255,255,.1);text-shadow:none;font-weight:600}
.btn.ghost:hover{background:rgba(255,255,255,.09);filter:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),inset 0 1px 0 rgba(255,255,255,.12)}
.btn.danger{background:rgba(255,79,139,.07);color:#ff7aa6;box-shadow:inset 0 0 0 1px rgba(255,79,139,.4);text-shadow:none;font-weight:600}
.btn.danger.solid{background:linear-gradient(180deg,rgba(255,255,255,.2),transparent 55%),linear-gradient(135deg,#ff4f8b,#d14bff);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 8px 24px rgba(255,79,139,.3)}
.btn:disabled{opacity:.4;filter:saturate(.6);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);transform:none;cursor:not-allowed}
.x{width:40px;height:40px;border-radius:50%;border:1px solid #2a2a40;background:rgba(255,255,255,.03);display:grid;place-items:center;flex:none;font-size:15px}
.hdr .hbtn{background:#0a0a12;border-color:#26263a}.hdr .hbtn.hfl{background:#160f2a;border-color:rgba(167,139,250,.42)}
/* tombol kirim Navigator tetap bulat */
.nvbar .btn.nvsend{min-height:40px!important;min-width:40px!important;max-width:40px!important;margin:0!important;padding:0!important;border-radius:50%!important;box-shadow:0 4px 14px rgba(96,165,250,.35)}

/* ---- Bilah bawah: mengisi lebar layar di HP, mengikuti lebar isi di desktop ---- */
.bar:not(.nvbar){position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;padding:12px max(16px,calc((100% - var(--mw))/2)) calc(12px + env(safe-area-inset-bottom,0px));background:rgba(0,0,0,.84);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-top:1px solid #1a1a28}
.bar:not(.nvbar) .btn{flex:1 1 0;min-width:0}
.bar:not(.nvbar) .btn.ghost:not(:only-child){flex:0 0 38%;padding-inline:10px;white-space:nowrap}

/* ---- Kepala layar soal ---- */
.top{display:flex;align-items:center;justify-content:flex-start;gap:10px;padding-top:12px}
.num,.flag{border:1.2px solid transparent;background:linear-gradient(#000,#000) padding-box,linear-gradient(135deg,var(--bl),var(--vi) 55%,var(--mg)) border-box}
.num{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;flex:none;font:700 15px 'JetBrains Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
.flag{font:500 12.5px 'JetBrains Mono',ui-monospace,monospace;border-radius:99px;padding:3px 12px;white-space:nowrap}
.flag.easy{--lc:var(--lv-e)}.flag.medium{--lc:var(--lv-m)}.flag.hard{--lc:var(--lv-h)}
.flag.easy,.flag.medium,.flag.hard{border:1.4px solid var(--lc);color:var(--lc);background:rgba(255,255,255,.02)}
.top .of{font-size:13px}.top .sp{margin-left:auto}
.xtm{font:500 14px 'JetBrains Mono',ui-monospace,monospace;color:var(--mut);background:none;border:0;padding:0 2px}.xtm.low{color:#ff7a9a}
.prog{height:4px;background:#171724;border-radius:4px;margin:14px 0 0}
.prog i{background:linear-gradient(90deg,var(--bl),var(--vi) 55%,var(--mg));border-radius:4px;box-shadow:0 0 12px rgba(139,92,246,.55);transition:width .3s}
.meta{margin:0;font-size:.82rem}

/* ---- Navigasi nomor soal di atas ---- */
.qstrip{display:flex;gap:8px;overflow-x:auto;padding:14px 6px 8px;margin:0 -6px;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 10px,#000 calc(100% - 10px),transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 10px,#000 calc(100% - 10px),transparent 100%)}
.qstrip::-webkit-scrollbar{display:none}
.jb{flex:none;width:34px;height:34px;border-radius:50%;border:1.4px dashed #3a3a55;background:none;color:var(--mut);font:500 12.5px 'JetBrains Mono',ui-monospace,monospace;display:grid;place-items:center;cursor:pointer;padding:0;transition:border-color .15s,background .15s}
.jb:hover{border-color:#6a6a8c}
.jb.d{border:1.4px solid rgba(139,92,246,.8);color:var(--tx);background:rgba(139,92,246,.1)}
.jb.c{border:1.4px solid var(--cy);color:var(--cy);background:rgba(34,211,238,.08);box-shadow:0 0 14px rgba(34,211,238,.3)}

/* ---- Soal dan jawaban ---- */
.qa{display:grid;gap:20px;padding:14px 0 8px}
.qpane{min-width:0}
.stem{font-size:1.06rem;line-height:1.85;max-width:62ch;overflow-wrap:anywhere}
.math{font-size:1.05rem;padding:12px 0 2px;overflow-x:auto;text-align:center}
.katex{font-size:1.02em}
.math .katex{font-size:1.08em}
.opt .katex{font-size:1.02em}
.imath{white-space:nowrap;padding:0 .12em}.imath .katex{font-size:1em}
.katex .text,.katex .mathrm{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.mathgap{margin:10px 0}
.opts{display:grid;gap:10px;min-width:0}
.opt{display:flex;align-items:center;gap:14px;width:100%;min-height:56px;padding:11px 16px;border-radius:16px;border:1.5px solid #24243a;background:rgba(255,255,255,.015);text-align:left;font-size:1rem;cursor:pointer;transition:background .15s,border-color .15s;-webkit-tap-highlight-color:transparent}
.opt:hover{background:rgba(255,255,255,.045);border-color:#34344f}
.opt b{width:30px;height:30px;border-radius:50%;border:1.5px solid #3a3a55;display:grid;place-items:center;flex:none;font:700 12px 'JetBrains Mono',ui-monospace,monospace;color:var(--mut)}
.opt .t{white-space:normal;overflow-x:auto;overflow-wrap:anywhere;min-width:0;line-height:1.7}
.opt.on{border-color:transparent;background:linear-gradient(#0c0a1a,#0c0a1a) padding-box,linear-gradient(135deg,var(--bl),var(--vi) 55%,var(--mg)) border-box}
.opt.on b{border-color:transparent;background:linear-gradient(135deg,var(--bl),var(--mg));color:#fff}
.opt.idk{border:1.5px dashed #4a4a68;background:transparent;color:var(--mut);font-size:.95rem}
.opt.idk:hover{border-color:#6a6a8c}
.opt.idk.on{border:1.5px dashed var(--vi);background:rgba(139,92,246,.07);color:var(--tx)}
.opt.idk.on b{background:none;border:1.5px dashed var(--vi);color:var(--tx)}
.dots{grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:10px}
.dots .btn{min-height:0;aspect-ratio:1;padding:0;border-radius:50%;min-width:0;font:600 14px 'JetBrains Mono',ui-monospace,monospace;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}

/* ---- Kartu pilihan ---- */
.card{background:var(--sf);border:1px solid rgba(255,255,255,.08);border-radius:16px}
.card.pick:not(.opt){background:var(--sf);border:1.5px solid rgba(255,255,255,.08);transition:background .15s,border-color .15s}
.card.pick:not(.opt):hover{background:#12111b}
.card.pick.on:not(.opt),.card.pick[data-g].on,.card.pick[data-t].on,.card.pick[data-e].on{border:1.5px solid transparent;background:linear-gradient(#0e0c1c,#0e0c1c) padding-box,linear-gradient(135deg,var(--bl),var(--vi) 55%,var(--mg)) border-box;box-shadow:0 0 24px rgba(139,92,246,.18)}
.card .gi{color:#a78bfa;background:rgba(139,92,246,.1)}
.card.pick.on .gi{background:rgba(139,92,246,.2);color:#d8b4fe}
.pill{background:transparent;border:1px solid #2a2a40}.pill.on{border-color:var(--vi);background:rgba(139,92,246,.12);color:#d8b4fe}
.xchip{background:transparent;border-color:#2a2a40}.xchip.on{background:rgba(139,92,246,.12)}
.sn{background:rgba(139,92,246,.16);color:#d8b4fe}
.tag{font:500 11.5px 'JetBrains Mono',ui-monospace,monospace;border:1px solid #3a3a55;background:none;color:var(--mut)}
.tag.go{border:1.5px solid transparent;color:var(--tx);background:linear-gradient(#000,#000) padding-box,linear-gradient(135deg,var(--bl),var(--mg)) border-box}
.chip{background:rgba(139,92,246,.1);border-color:rgba(139,92,246,.35);color:#d8b4fe}
code,.hl{color:#d8b4fe;background:rgba(139,92,246,.14)}
input[type=range]{accent-color:#8b5cf6}

/* ---- Menu utama ---- */
.menu{display:grid;gap:18px}
.mleft{display:grid;gap:10px;align-content:start}
.mleft h1{margin:0 0 6px}
.greet{display:flex;align-items:center;gap:10px;color:var(--mut);margin:0}
.card.pick[data-g]{display:flex;align-items:center;gap:14px;margin:0;padding:16px;min-height:92px;border-radius:18px}
.gcc{flex:1;min-width:0}
.gtt{display:flex;align-items:center;gap:10px;flex-wrap:wrap;color:#e6e6f4}
.card.pick[data-g].on .gtt{color:#fff}
.gd{margin-top:4px;color:var(--mut);font-size:13.5px;line-height:1.5}
.gch{margin-left:auto;color:#6d6d8c;display:grid;flex:none}
.card.pick[data-g].on .gch{color:#c4b5fd}
.rec{font:600 10.5px 'JetBrains Mono',ui-monospace,monospace;padding:2px 9px;border-radius:99px;color:#e9d5ff;border:1.2px solid transparent;background:linear-gradient(#0c0b13,#0c0b13) padding-box,linear-gradient(135deg,var(--bl),var(--mg)) border-box}
.agent{display:grid;gap:12px;margin:0;padding:14px 16px;border-radius:18px;background:var(--sf);border:1px solid rgba(255,255,255,.08)}
.amsg{display:flex;align-items:center;gap:10px;font-size:.88rem;line-height:1.45;color:#cbd5e1}
.amsg b{color:#fff}
.steps{display:flex;gap:4px 8px;flex-wrap:nowrap;align-items:center;justify-content:space-between;margin:0}
.stp{display:flex;gap:5px;align-items:center;white-space:nowrap;font-size:.74rem;font-weight:600;color:#a9a9c6}
.stp .st{display:block}.stp b{font-weight:600}.stp .sd{display:none}
.sar{color:#4a4a66;font-style:normal}
.mright{display:grid;gap:14px;align-content:start}
.lastc{display:none}
body:not(:has(.bar)) #nvfab{bottom:calc(20px + env(safe-area-inset-bottom,0px))}

/* ---- Hasil ---- */
.rgrid{display:grid;gap:8px}
.rl{display:grid;gap:12px;align-content:start}
.card.hero{background:none;border:0;padding:0;margin:8px 0 0;gap:24px}
.donut{width:172px;height:172px;flex:none}
.leg{gap:10px;font-size:.95rem}.leg i{width:12px;height:12px;border-radius:4px;border:1px solid rgba(255,255,255,.35);box-shadow:0 0 8px currentColor}.leg div:nth-child(1) i{color:rgba(31,201,178,.6);background:linear-gradient(135deg,#5be6d2,#1fc9b2)}.leg div:nth-child(2) i{color:rgba(243,58,106,.6);background:linear-gradient(135deg,#ff7497,#f33a6a)}.leg div:nth-child(3) i{color:transparent;background:linear-gradient(135deg,#8a8aa8,#6b6b8a)}
.nextc{margin:0}.nextc .nxt{margin:6px 0 0;font-size:1.02rem;line-height:1.5}
.fine2{margin:0;font-size:.86rem}
.rr h2:first-child{margin-top:.6rem}
.path{margin:10px 0}
.rail{width:18px}
.rail i{width:18px;height:18px;border:3px solid;background:transparent;margin-top:3px}
.step:not(:last-child) .rail::after{background:#24243a}
.sb+.sb{margin-top:16px}
.sbh{align-items:baseline}
.sbar{display:flex;gap:3px;height:12px;border-radius:99px;overflow:hidden;background:#14141f;margin-top:8px}
.sbar i{display:block;height:100%;border-radius:99px;min-width:8px}
.sbar i.c{background:linear-gradient(135deg,#5be6d2,#1fc9b2);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 0 10px rgba(31,201,178,.4)}.sbar i.w{background:linear-gradient(135deg,#ff7497,#f33a6a);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 0 10px rgba(243,58,106,.4)}.sbar i.u{background:#5b5b78}
.xbar{background:#14141f}
.msg.bot{background:#12121c}.msg.me{background:rgba(139,92,246,.14);color:#d8b4fe}
.sheet,.pcard{background:#0a0a12;border-color:#26263a}
.ov,.pov{background:rgba(0,0,0,.66)}
.cust input,.send input{background:#000;border-color:#2a2a40}
.send .btn{min-height:44px;padding:0 18px}

/* ---- Profil ---- */
.achip{display:flex;align-items:center;gap:8px;margin-top:12px;padding:9px 12px;border-radius:12px;background:rgba(255,255,255,.04);font-size:.85rem;color:var(--mut);min-width:0}
.achip svg{flex:none}.achip.ok{color:#cfeee8;background:rgba(45,226,180,.08)}.achip.ok svg{color:#2de2b4}
.achip span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.achip b{color:#fff;font-weight:600}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.stats div{padding:10px 8px;border-radius:12px;border:1px solid #20202f;text-align:center}
.stats b{display:block;font-size:1.15rem;font-variant-numeric:tabular-nums}.stats span{font-size:.72rem;color:var(--mut)}
.pills.lv{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.pills.lv .pill{padding:10px 4px;text-align:center;font-size:.84rem;line-height:1.25;display:grid;place-items:center}
.acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
.acts .btn{min-height:46px;padding:0 10px;font-size:.9rem}
.acts .btn.wide{grid-column:1/-1}
.pcard .btn.full{width:100%;margin-top:18px}

/* ---- Login ---- */
.login{display:grid;min-height:calc(100vh - 40px);align-content:center}
.lart{display:grid;place-items:center;padding:8px 0 0}.lart svg{width:min(100%,340px);height:auto}
.lform{display:flex;flex-direction:column;gap:12px;max-width:420px;width:100%;margin:0 auto;padding:12px 0 40px}
.lform h1{font-size:1.9rem;line-height:1.2;letter-spacing:-.6px;margin:6px 0 0}
.lform .btn{width:100%;min-height:48px}
.gwrap{width:100%;min-height:48px;margin-top:6px}
.gfix{width:100%;height:48px;border-radius:14px;overflow:hidden;background:#fff;position:relative}
.ginner{transform:scale(1.2);transform-origin:0 0}
.fine{font-size:.8rem;text-align:center}
body:has(.login) #nvfab{display:none}

/* ---- Desktop ---- */
@media(min-width:900px){
 body{padding-left:max(20px,env(safe-area-inset-left));padding-right:max(20px,env(safe-area-inset-right))}
 main:has(.qa),main:has(.rgrid),main:has(.login),main:has(.menu){--mw:1120px}
 main:has(#sback),main:has(#hback){--mw:980px}
 .bar:not(.nvbar) .btn{flex:0 0 auto;min-width:168px}
 .bar:not(.nvbar) .btn.ghost:not(:only-child){flex:0 0 auto}
 .bar:not(.nvbar) .btn:last-child{margin-left:auto;min-width:220px}
 .qstrip{flex-wrap:wrap;overflow:visible;-webkit-mask-image:none;mask-image:none;padding:14px 4px 6px;margin:0 -4px}
 .stem{font-size:1.18rem}.math{font-size:1.15rem}
 .qa{grid-template-columns:1.1fr 1fr;gap:0;padding-top:18px}
 .qpane{padding:6px 48px 0 0;border-right:1px solid #1d1d2c;min-height:50vh}
 .opts{padding:6px 0 0 48px;align-content:start}
 /* menu */
 .menu{grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:56px;align-items:start;padding-top:8px}
 .mleft h1{font-size:2.1rem;margin-bottom:10px}
 .mright{position:sticky;top:24px;gap:16px}
 .menu .bar:not(.nvbar){position:static;padding:0;background:none;border:0;-webkit-backdrop-filter:none;backdrop-filter:none}
 .menu .bar .btn,.menu .bar .btn:last-child{flex:1 1 auto;width:100%;margin:0;min-width:0}
 .steps{flex-direction:column;align-items:stretch;gap:12px}
 .stp{align-items:flex-start;gap:12px;font-size:.95rem}.stp .sd{display:block;font-size:.8rem;font-weight:400;color:var(--mut);margin-top:2px}.stp b{display:block;color:#e6e6f4}
 .sar{display:none}
 .agent{padding:18px}
 .lastc{display:grid;gap:10px;padding:16px 18px;border-radius:18px;background:var(--sf);border:1px solid rgba(255,255,255,.08)}
 .lastc b{font-size:1.4rem}.lastc .btn{min-height:42px;font-size:.9rem}
 /* halaman pilihan (topik, ujian) dan riwayat */
 main:has(#sback),div:has(>.row>#hback){display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;align-content:start}
 main:has(#sback)>*,div:has(>.row>#hback)>*{grid-column:1/-1;margin-top:0;margin-bottom:0}
 main:has(#sback)>.card.pick,div:has(>.row>#hback)>.card.pick{grid-column:auto}
 main:has(#sback) h2,div:has(>.row>#hback) h2{margin:14px 0 0}
 #expanel{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}
 #expanel>*{grid-column:1/-1;margin-top:0;margin-bottom:0}
 #expanel>.card.pick{grid-column:auto}
 #expanel h2{margin-top:14px}
 /* hasil */
 .rgrid{grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:56px;align-items:start}
 .rl{position:sticky;top:20px}
 .donut{width:196px;height:196px}
 /* login */
 .login{grid-template-columns:1.2fr 1fr;gap:0;align-items:center}
 .lart{border-right:1px solid #1d1d2c;padding:40px;min-height:70vh}.lart svg{width:min(100%,460px)}
 .lform{padding:0 0 0 56px;max-width:480px;margin:0}
}
@media(max-width:899px){.card.hero{flex-wrap:wrap}}

/* 0017: nomor soal sebagai tombol, ikon centang/silang, warna status, menu lebih lega */
button.num{border:0;background:linear-gradient(135deg,var(--bl),var(--mg));color:#fff;cursor:pointer;padding:0;box-shadow:0 0 18px rgba(139,92,246,.4),inset 0 1px 0 rgba(255,255,255,.3);transition:transform .15s}
button.num:hover{transform:scale(1.06)}button.num:active{transform:scale(.95)}
.nsheet{max-width:560px}
.nl{display:flex;gap:16px;font-size:12.5px;color:var(--mut);margin-top:10px}
.nsd{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:10px;margin:16px 0 8px}
.nb{aspect-ratio:1;border-radius:50%;border:1.4px dashed #3a3a55;background:none;color:var(--mut);font:600 13px 'JetBrains Mono',ui-monospace,monospace;cursor:pointer;padding:0;display:grid;place-items:center}
.nb.d{border:0;background:linear-gradient(135deg,var(--bl),var(--mg));color:#fff}
.nb.c{box-shadow:0 0 0 2px #0a0a12,0 0 0 4px var(--cy)}
.card.pick[data-g]{position:relative}
.card.pick[data-g] .rec{position:absolute;top:10px;right:12px}
.amsg{font-size:.7rem}
.stp{font-size:.64rem}
details>summary{gap:8px}details>summary .mut{white-space:nowrap;font-size:.78rem;min-width:0;overflow:hidden;text-overflow:ellipsis}
.flag.rv{margin-left:auto;font-size:11px;padding:2px 9px}.flag.rv+.qc{margin-left:10px}
.qb.ok{background:rgba(31,201,178,.16);color:#1fc9b2;box-shadow:inset 0 0 0 1px rgba(31,201,178,.4)}.qb.no{background:rgba(243,58,106,.16);color:#f33a6a;box-shadow:inset 0 0 0 1px rgba(243,58,106,.4)}

/* 0019: dropdown halus, spider graph */
.qc{transition:transform .45s cubic-bezier(.22,1,.36,1)}
details.card.is-open>summary .qc{transform:rotate(90deg)}details.card.is-closing[open]>summary .qc{transform:none}
details.card{will-change:height}
details.card .accb,details.card>summary~*{transform-origin:top}
.acc>summary{padding:2px 0}.acct{font-weight:700;font-size:1.05rem}.accn{font-size:.82rem;margin-left:auto;margin-right:4px}
.acc>summary .qc{margin-left:0}
.accb{padding-top:12px}.accb .card{background:none;border:0;border-top:1px solid var(--ln);border-radius:0;padding:12px 0;margin:0}.accb .card:first-child{border-top:0}
.radar{width:100%;max-width:460px;max-height:300px;display:block;margin:0 auto}
.radar .rg{fill:none;stroke:#26263a;stroke-width:1}
.radar .rsh{fill:rgba(59,156,255,.22);stroke:#3b9cff;stroke-width:2;stroke-linejoin:round;filter:drop-shadow(0 0 6px rgba(59,156,255,.5));transform-origin:180px 132px;animation:rdin .9s cubic-bezier(.22,1,.36,1) both}
.radar .rdot{fill:#3b9cff;stroke:#0a0a12;stroke-width:1.5;animation:rdfade .9s ease both}
.radar .rl1{font-size:11.5px;fill:#cfcfe6;font-family:inherit}.radar .rl2{font-size:11px;fill:#3b9cff;font-weight:700;font-family:'JetBrains Mono',ui-monospace,monospace}
@keyframes rdin{from{transform:scale(.05);opacity:0}to{transform:none;opacity:1}}@keyframes rdfade{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.radar .rsh,.radar .rdot{animation:none}.qc{transition:none}}

/* 0020: zoom halus di halaman non-menu, font konten, Navigator, daftar topik */
:root{--fc:'IBM Plex Sans','Plus Jakarta Sans',system-ui,sans-serif}
.mut,.gd,.sd,.amsg,.nxt,.stem,.opt,.nvm.bot,p,.t,.tsearch input,.tempty p{font-family:var(--fc)}
.katex .text,.katex .mathrm{font-family:var(--fc)}
.nvm.bot{line-height:1.65}
body{overflow-x:clip}
.stem,.t,details.card p{overflow-x:auto;overflow-y:hidden;max-width:100%;padding-block:2px;scrollbar-width:none}
.stem::-webkit-scrollbar,.t::-webkit-scrollbar,details.card p::-webkit-scrollbar{display:none}
details.card{min-width:0}
.radar{overflow:visible}
#nvfab{border:1.5px solid transparent;background:linear-gradient(#0e0c1c,#0e0c1c) padding-box,linear-gradient(135deg,var(--bl),var(--vi) 55%,var(--mg)) border-box;box-shadow:0 8px 24px rgba(0,0,0,.5),0 0 22px rgba(139,92,246,.22);transition:transform .18s cubic-bezier(.22,1,.36,1),opacity .18s ease}
#nvfab .nvfi{background:linear-gradient(135deg,#4a74f5,#9a5be8);box-shadow:inset 0 1px 0 rgba(255,255,255,.28)}
.tsearch{position:relative;display:flex;align-items:center;margin:4px 0 12px}
.tsearch input{width:100%;height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:var(--sf);color:var(--tx);padding:0 44px 0 42px;font-size:16px;outline:none;transition:border-color .2s,box-shadow .2s;-webkit-appearance:none;appearance:none}
.tsearch input:focus{border-color:var(--bl);box-shadow:0 0 0 3px rgba(61,107,255,.25)}
.tsearch input::-webkit-search-cancel-button{display:none}
.tmag{position:absolute;left:14px;width:18px;height:18px;color:var(--mut);pointer-events:none}
.tclr{position:absolute;right:8px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:var(--mut);font-size:12px;opacity:0;pointer-events:none;transition:opacity .15s;cursor:pointer}.tclr.on{opacity:1;pointer-events:auto}
.tgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.tgrid .tc{min-height:88px;padding:13px 14px;display:flex;flex-direction:column;gap:4px;text-align:left;margin:0}
.tc b{font-size:.92rem;line-height:1.25}
.tc .mut{font-size:.76rem;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin:0}
@media(max-width:699px){.tgrid .tc:last-child:nth-child(odd){grid-column:1/-1}}
@media(min-width:700px){.tgrid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.tgrid.empty{display:block}
.tempty{padding:28px 8px;text-align:center;display:grid;gap:10px;justify-items:center}.tempty b{font-size:1.05rem}.tempty p{margin:0;max-width:36ch;font-size:.9rem}
.tact{display:flex;flex-direction:column;gap:10px;width:100%;max-width:320px;margin-top:6px}
.bar.tbar{transform:translateY(115%);opacity:0;pointer-events:none;transition:transform .4s cubic-bezier(.22,1,.36,1),opacity .25s ease}
.bar.tbar.on{transform:none;opacity:1;pointer-events:auto}
.tnote{margin-top:14px}

/* 0021: font dasar IBM Plex, tombol lebih kecil, zoom juga di menu, Navigator, materi */
:root{--fh:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',sans-serif}
body,summary,textarea,input{font-family:var(--fc)}
h1,h2,h3,button,.btn,.bname,.hbtn,.pill,.chip,.nvt,.gtt,.acct,.card.pick>b,.tc b,.stp,.row>b,.pcard b,.lh{font-family:var(--fh)}
.opt,.opt .t,.nvfq{font-family:var(--fc)}
.opt b{font-family:'JetBrains Mono',ui-monospace,monospace}
@media(max-width:700px){
 main:not(:has(.login))>:not(.bar){zoom:.92}
 .btn{min-height:44px;padding:0 18px;font-size:.92rem;border-radius:12px}
 .bar:not(.nvbar){gap:8px;padding-top:10px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px))}
 .acts .btn{min-height:42px;font-size:.86rem}
 .send .btn{min-height:40px}
 .bsub{font-size:9.5px}
 .amsg{font-size:.78rem}.stp{font-size:.7rem}
 .gd{font-size:14px}.rec{font-size:11.5px}.tag{font-size:12px}.flag.rv{font-size:11.5px}
}
@media(min-width:900px){main:has(#pgo) .bar .btn:last-child{flex:1 1 auto;margin-left:0;min-width:0}main:has(#pgo) .bar .btn.ghost{flex:0 0 168px}}
#nvfab{transform:translate3d(var(--nx,0px),0,0);will-change:transform;transition:opacity .2s ease}
#nvfab:active{transform:translate3d(var(--nx,0px),0,0) scale(.96)}
#nvfab.off{transform:translate3d(var(--nx,0px),10px,0)}
body:not(:has(.bar)) #nvfab{bottom:calc(20px + env(safe-area-inset-bottom,0px))}

/* materi */
.les{font-family:var(--fc);font-size:15.5px;line-height:1.65;letter-spacing:.005em;padding-bottom:6px}
.les .katex{font-size:1.06em}
.lh{margin:26px 0 12px;font-size:1.1rem;font-weight:700;color:#fff}
.lh:first-child{margin-top:6px}
.lead{margin:0 0 16px;font-size:1.06rem;line-height:1.6;color:#f3f3fc}
.lrules{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.lrules li{display:flex;gap:13px;align-items:flex-start}
.lrules li::before{content:"";flex:none;width:7px;height:7px;margin-top:.62em;border-radius:50%;background:linear-gradient(135deg,var(--bl),var(--mg))}
.lrules li span{min-width:0;overflow-wrap:anywhere}
.lex{margin:0 0 14px;padding:14px;border:1px solid rgba(255,255,255,.1);border-radius:16px;background:rgba(255,255,255,.02)}
.ltag{display:inline-block;margin-bottom:6px;padding:2px 10px;border-radius:99px;border:1px solid rgba(139,92,246,.5);color:#c4b5fd;font:500 11px 'JetBrains Mono',ui-monospace,monospace}
.lq{overflow-x:auto;padding:2px 0 6px;font-size:1.08em}
.lq .katex-display,.lans .katex-display{margin:.35em 0}
.lsteps{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:14px}
.lsteps li{display:flex;gap:12px;align-items:flex-start}
.ln{flex:none;width:24px;height:24px;margin-top:1px;border-radius:50%;display:grid;place-items:center;color:#fff;font:700 12px 'JetBrains Mono',ui-monospace,monospace;background:linear-gradient(135deg,var(--bl),var(--mg))}
.lt{min-width:0;overflow-wrap:anywhere}
.lans{margin-top:16px;padding:10px 14px 4px;border-radius:14px;background:rgba(31,201,178,.08);border:1px solid rgba(31,201,178,.35);overflow-x:auto}
.lans>span{font:600 11px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.05em;text-transform:uppercase;color:#5be6d2}
.lm{display:grid;gap:10px;margin:0 0 12px;padding:13px 14px;border-radius:16px;background:rgba(255,255,255,.02);border:1px solid rgba(255,255,255,.09)}
.lb,.lg{display:flex;gap:11px;align-items:flex-start}
.lb>span,.lg>span{min-width:0;overflow-wrap:anywhere}
.lbi,.lgi{flex:none;width:22px;height:22px;margin-top:1px;border-radius:50%;display:grid;place-items:center;font-style:normal}
.lbi{background:rgba(243,58,106,.16);color:#ff7497}.lgi{background:rgba(31,201,178,.16);color:#1fc9b2}
@media(prefers-reduced-motion:reduce){#nvfab,.bar.tbar{transition:none}}
@media(prefers-reduced-motion:reduce){.prog i,.btn,.opt,.jb{transition:none}}
`;
document.head.appendChild(css);

// ---- Nomor soal aktif selalu terlihat di strip ----
let ctr=0;
new MutationObserver(()=>{if(ctr)return;ctr=requestAnimationFrame(()=>{ctr=0;const c=app.querySelector('.qstrip .jb.c');if(!c)return;const s=c.parentElement;s.scrollLeft=c.offsetLeft-s.clientWidth/2+c.clientWidth/2})}).observe(app,{childList:true,subtree:true});

// ---- Nomor soal = tombol daftar nomor ----
const isEx=()=>!!document.getElementById('xnext')&&!!(window.__exam&&window.__exam.cur());
app.addEventListener('click',e=>{
  if(!e.target.closest('#qnum'))return;e.stopImmediatePropagation();
  const ex=isEx(),E=ex?window.__exam.cur():null,qs=ex?E.qs:S.qs,ans=ex?E.ans:S.ans,cur=ex?E.i:S.i;
  const done=qs.filter(q=>ans[q.id]!==undefined).length;
  ov.innerHTML=`<div class="ov" id="nsbk"><div class="sheet nsheet" role="dialog" aria-label="Question list"><div class="row"><b style="font-size:1.1rem">Questions</b><button class="x" id="nsx" aria-label="Close">✕</button></div><div class="nl"><span>${done} answered</span><span>${qs.length-done} left</span></div><div class="nsd">${qs.map((q,k)=>`<button class="nb ${ans[q.id]!==undefined?'d':''} ${k===cur?'c':''}" data-nj="${k}" aria-label="Question ${k+1}, ${ans[q.id]!==undefined?'answered':'not answered'}">${k+1}</button>`).join('')}</div></div></div>`;
},true);
ov.addEventListener('click',e=>{
  if(e.target.id==='nsbk'||e.target.closest('#nsx')){ov.innerHTML='';return}
  const b=e.target.closest('.nb');if(!b)return;
  const j=+b.dataset.nj,ex=isEx();ov.innerHTML='';
  if(ex){window.__exam.jump(j)}else{S.review=false;S.i=j;testScreen()}
});

// ---- Dropdown halus untuk semua details.card ----
// Setiap ketukan: ukur tinggi yang tampak sekarang, batalkan SEMUA animasi yang masih jalan, lalu animasikan ke keadaan
// tujuan yang baru. Animasi isi memakai fill 'backwards' (buka) / 'forwards' (tutup) dan selalu dibatalkan di akhir,
// jadi isi tidak pernah tertinggal transparan walau diketuk berkali-kali dengan cepat.
document.addEventListener('click',e=>{
  const sm=e.target.closest('details.card>summary');if(!sm)return;
  e.preventDefault();
  const d=sm.parentElement,red=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const want=!(d._tgt!==undefined?d._tgt:d.open);
  const h0=d.offsetHeight;
  d.getAnimations({subtree:true}).forEach(a=>a.cancel());
  d._an=null;d._tgt=want;
  d.classList.remove('is-closing');d.classList.toggle('is-open',want);
  d.style.overflow='';d.style.height='';
  if(red){d.open=want;d._tgt=undefined;return}
  d.style.overflow='hidden';
  let h1;
  if(want){d.open=true;h1=d.offsetHeight}
  else{d.open=false;h1=d.offsetHeight;d.open=true;d.classList.add('is-closing')}
  const kids=[...d.children].filter(c=>c!==sm);
  kids.forEach(k=>k.animate(want?[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}]:[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-6px)'}],{duration:want?420:220,delay:want?90:0,easing:'cubic-bezier(.22,1,.36,1)',fill:want?'backwards':'forwards'}));
  const an=d.animate([{height:h0+'px'},{height:h1+'px'}],{duration:want?460:340,easing:'cubic-bezier(.22,1,.36,1)'});
  d._an=an;
  an.onfinish=()=>{
    if(d._an!==an)return;
    d._an=null;d._tgt=undefined;
    d.getAnimations({subtree:true}).forEach(a=>a.cancel());
    d.style.overflow='';d.style.height='';d.classList.remove('is-closing');d.open=want;
  };
},true);

// ---- Navigator: ditarik masuk oleh scroll, menyingkir pelan saat scroll berhenti ----
// Posisi p (0 = hanya ujungnya yang mengintip, 1 = penuh). Setiap piksel scroll menambah p sebesar 1/REACH, jadi
// scroll sejauh REACH px menarik Navigator penuh ke layar. Setelah scroll berhenti EXIT_DELAY ms, p turun ke 0
// selama EXIT_MS ms dengan kurva ease-in-out (tanpa sentakan). Di menu utama Navigator diam di tempat.
(()=>{
  const REACH=110,EXIT_DELAY=700,EXIT_MS=800,PEEK=26,FIRST=2500;
  const red=matchMedia('(prefers-reduced-motion:reduce)');
  let cur=1,target=1,raf=0,idle=0,exit=null,lastY=scrollY,W=0,over=false,wasMenu=null;
  const fab=()=>document.getElementById('nvfab');
  const onMenu=()=>!!(window.app||document.getElementById('app')).querySelector('.menu');
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const apply=()=>{const f=fab();if(!f)return;if(!W)W=f.offsetWidth+14-PEEK;f.style.setProperty('--nx',((1-cur)*W).toFixed(1)+'px')};
  const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
  function loop(now){
    raf=0;
    if(exit){
      const t=Math.min(1,(now-exit.t0)/EXIT_MS);cur=exit.from*(1-ease(t));target=cur;apply();
      if(t<1)kick();else exit=null;return;
    }
    const d=target-cur;cur=Math.abs(d)<.003?target:cur+d*.3;apply();
    if(cur!==target)kick();
  }
  function startExit(){
    idle=0;if(over||onMenu())return;
    if(red.matches){cur=target=0;apply();return}
    exit={from:cur,t0:performance.now()};kick();
  }
  const later=ms=>{clearTimeout(idle);idle=setTimeout(startExit,ms)};
  function sync(){
    const f=fab();if(!f)return;W=f.offsetWidth+14-PEEK;
    const m=onMenu();
    if(m){clearTimeout(idle);exit=null;cur=target=1;apply();wasMenu=true;return}
    if(wasMenu!==false){wasMenu=false;cur=target=1;apply();later(FIRST)}
  }
  window.addEventListener('scroll',()=>{
    const y=scrollY,dy=Math.abs(y-lastY);lastY=y;
    if(!dy||onMenu()||!fab()||fab().classList.contains('off'))return;
    exit=null;target=Math.min(1,Math.max(target,cur)+dy/REACH);
    if(red.matches)target=1;
    kick();if(!over)later(EXIT_DELAY);
  },{passive:true});
  document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&e.target.closest&&e.target.closest('#nvfab')){over=true;clearTimeout(idle);exit=null;target=1;kick()}},true);
  document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&e.target.closest&&e.target.closest('#nvfab')){over=false;later(900)}},true);
  new MutationObserver(()=>{requestAnimationFrame(sync)}).observe(document.getElementById('app'),{childList:true});
  window.addEventListener('resize',()=>{W=0;apply()});
  setTimeout(sync,0);
})();

// ---- Koneksi tidak stabil: satu peringatan untuk semua permintaan, dengan tombol "Try again" ----
// api() dibungkus: kalau jaringan gagal (atau server menjawab 5xx), permintaan DITAHAN dan kartu peringatan muncul.
// "Try again" mengulang semua permintaan yang tertahan; "Dismiss" melepasnya sebagai error biasa seperti sebelumnya.
// Navigator memakai kartu sendiri di dalam chat, jadi ia memanggil api(..., {quiet:true}).
(()=>{
  const orig=api,held=[];
  const isNet=e=>!navigator.onLine||e instanceof TypeError||/^HTTP 5\d\d$/.test((e&&e.message)||'');
  const css=document.createElement('style');
  css.textContent=`#netw{position:fixed;left:16px;right:16px;top:calc(12px + env(safe-area-inset-top,0px));z-index:95;max-width:520px;margin:0 auto;animation:netin .28s cubic-bezier(.22,1,.36,1);box-shadow:0 14px 40px rgba(0,0,0,.6);background:#17130a}
#netw .nbtns{display:flex;gap:8px;margin-top:12px}
#netw .nbtns .btn{min-height:38px;padding:0 16px;font-size:13.5px}
@keyframes netin{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}`;
  document.head.appendChild(css);
  const WARN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.6v.01"/></svg>';
  function hide(){const n=document.getElementById('netw');if(n)n.remove()}
  function show(){
    if(document.getElementById('netw'))return;
    const off=!navigator.onLine,d=document.createElement('div');d.id='netw';d.className='nvwarn';d.setAttribute('role','alert');
    d.innerHTML=`${WARN}<div><b>${off?'You are offline':'Connection problem'}</b><p>${off?'Reconnect to the internet and try again.':'Your connection looks unstable. Check it and try again.'}</p><div class="nbtns"><button class="btn" id="netretry">Try again</button><button class="btn ghost" id="netdismiss">Dismiss</button></div></div>`;
    document.body.appendChild(d);
  }
  const retry=()=>{const l=held.splice(0);hide();l.forEach(x=>x.go())};
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('button');if(!b)return;
    if(b.id==='netretry')retry();
    if(b.id==='netdismiss'){hide();held.splice(0).forEach(x=>x.rej(x.err))}
  });
  window.addEventListener('online',()=>{if(held.length)retry()});
  api=function(p,b,o){
    if(o&&o.quiet)return orig(p,b);
    return new Promise((res,rej)=>{
      const go=()=>orig(p,b).then(r=>{hide();res(r)},err=>{if(isNet(err)){held.push({go,rej,err});show()}else rej(err)});
      go();
    });
  };
})();

// ---- Tombol Google: putih, selebar dan setinggi tombol tamu, di semua browser ----
window.gsiButton=function(t){
  const el=document.getElementById('gbtn');if(!el||!ME.google_client_id)return;
  if(!window.google||!google.accounts){return void((t||0)<40&&setTimeout(()=>window.gsiButton((t||0)+1),250))}
  google.accounts.id.initialize({client_id:ME.google_client_id,callback:async r=>{
    try{await api('/auth/google',{credential:r.credential});localStorage.mm_asked='1';location.reload()}catch(e){alert('Sign-in failed ('+e.message+'). Please try again.')}}});
  const k=1.2,W=Math.round(el.clientWidth||320);
  el.innerHTML='<div class="gfix"><div class="ginner"></div></div>';
  google.accounts.id.renderButton(el.querySelector('.ginner'),{theme:'outline',size:'large',text:'continue_with',shape:'rectangular',logo_alignment:'center',width:Math.max(200,Math.min(400,Math.floor(W/k))),locale:'en'});
};

// ---- Halaman login: tampil sendiri, terpisah dari nickname dan profil ----
let NEED=!!(ME.google_client_id&&!ME.logged_in&&!(()=>{try{return localStorage.mm_login_seen||localStorage.mm_asked}catch(e){return ''}})());
const ART=`<svg viewBox="0 0 400 300" aria-hidden="true"><defs><linearGradient id="lg17" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#3d6bff"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#d14bff"/></linearGradient></defs><g fill="none" stroke="url(#lg17)"><path d="M60 250C140 250 120 170 200 170S250 70 335 60" stroke-width="4" stroke-linecap="round"/><path d="M200 170C240 190 270 230 340 225M200 170C160 130 120 110 70 100" stroke-width="1.5" opacity=".45"/><circle cx="335" cy="60" r="22" stroke-width="3"/><circle cx="335" cy="60" r="34" opacity=".4"/><circle cx="335" cy="60" r="46" opacity=".18"/></g><g fill="#000" stroke="url(#lg17)" stroke-width="3"><circle cx="60" cy="250" r="12"/><circle cx="200" cy="170" r="12"/><circle cx="70" cy="100" r="8"/><circle cx="340" cy="225" r="8"/></g><g fill="#a2a2bd" font-family="JetBrains Mono,monospace" font-size="12"><text x="38" y="282">fractions</text><text x="216" y="194">algebra</text><text x="276" y="122">limits</text></g></svg>`;
function loginScreen(){
  show(`<div class="login"><div class="lart">${ART}</div><div class="lform"><div class="bname" style="font-size:22px">Math<span>Map</span></div><h1>Find where your difficulty starts.</h1><p class="mut">Sign in to keep your results and learning path on every device.</p><div id="gbtn" class="gwrap"></div><button class="btn ghost" id="guest">Try as a guest</button><p class="fine mut">Guest progress stays on this device until you sign in.</p></div></div>`);
  window.gsiButton();
}
const _g=window.goalScreen;
window.goalScreen=function(){
  if(NEED)return loginScreen();
  const r=_g.apply(this,arguments);
  try{const a=app.querySelector('.mright');
    if(a&&S.res&&S.res.total){const ex=S.res.mode==='examprep';
      a.insertAdjacentHTML('beforeend',`<div class="lastc"><span class="mut">Latest ${ex?String(S.res.exam).toUpperCase()+' practice':'diagnostic'}</span><b>${S.res.correct}/${S.res.total} correct</b><button class="btn ghost" id="lastres">View result</button></div>`)}}catch(e){}
  return r;
};
app.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  if(t.id==='guest'){e.stopImmediatePropagation();NEED=false;try{localStorage.mm_login_seen='1'}catch(x){}
    _g.call(window,true);if(!(S.prof&&S.prof.name))window.profileSheet(true);return}
  if(t.id==='lastres'){e.stopImmediatePropagation();S.fromHist=false;window.resultScreen()}
},true);

// ---- Profil: status akun, ringkasan, level 3 kolom, tindakan berbahaya dengan konfirmasi ----
const I={ok:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg>',user:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>'};
let STAT=null;
const statHtml=()=>{const s=STAT||{n:'–',a:'–'};return `<div class="stats" id="pstats"><div><b>${s.n}</b><span>Answered</span></div><div><b>${s.a}</b><span>Accuracy</span></div><div><b>${S.plan?S.plan.day:'–'}</b><span>Plan day</span></div></div>`};
async function loadStats(){
  try{const h=await api('/history/'+SID);let n=0,c=0;h.forEach(x=>{if(x.done&&x.total){n+=x.total;c+=x.correct||0}});
    STAT={n,a:n?Math.round(100*c/n)+'%':'–'};const el=document.getElementById('pstats');if(el)el.outerHTML=statHtml()}catch(e){}
}
function profSheet(first,keep){
  if(!keep){const P=S.prof||{};S.pf={name:P.name||'',level:P.level||'',first:!!first,arm:false}}
  first=S.pf.first;
  const pills=LVS.map(l=>`<button class="pill ${S.pf.level===l[0]?'on':''}" data-pl="${l[0]}">${l[1]}</button>`).join('');
  const chip=ME.logged_in?`<div class="achip ok">${I.ok}<span>Signed in · <b>${esc(ME.email||'Google account')}</b></span></div>`:`<div class="achip">${I.user}<span>Guest · progress stays on this device</span></div>`;
  const guestIn=!first&&!ME.logged_in&&ME.google_client_id?'<div id="gbtn" class="gwrap" style="margin-top:14px"></div>':'';
  const acts=first?'<button class="btn full" id="pfsave">Continue</button><button class="btn ghost full" style="margin-top:8px" id="pfskip">Skip for now</button>'
    :`<button class="btn full" id="pfsave">Save</button>${guestIn}<div class="acts">${ME.logged_in?'<button class="btn ghost" id="pfout">Sign out</button>':'<button class="btn ghost" id="pfnew">New guest</button>'}<button class="btn danger" id="pfreset">Reset my data</button>${ME.logged_in?'<button class="btn danger wide" id="pfdel">Delete my account</button>':''}</div>`;
  ov.innerHTML=`<div class="pov" id="pbk"><div class="pcard"><div class="row"><b style="font-size:1.1rem">${first?'Welcome to MathMap':'Your profile'}</b><button class="x" id="tclose" aria-label="Close">✕</button></div>
  ${first?'':chip+statHtml()}
  <div class="mut" style="margin-top:14px">${first?'What should we call you? A nickname is fine.':'Nickname'}</div>
  <div class="cust"><input id="pfn" type="text" maxlength="24" placeholder="Nickname" value="${esc(S.pf.name)}" style="width:100%;text-align:left;padding:0 14px"></div>
  <div class="mut" style="margin-top:14px">Your level (optional)</div><div class="pills lv" style="margin-top:8px">${pills}</div>
  ${acts}</div></div>`;
  if(!ME.logged_in&&!first)window.gsiButton();
  if(!first&&!STAT)loadStats();
}
const _p=window.profileSheet;
window.profileSheet=function(first,keep){if(NEED&&first)return;return profSheet(first,keep)};
const CF={pfreset:['Reset your data?','This clears your results, history and study plan. It cannot be undone.','Yes, reset my data'],pfdel:['Delete your account?','Your account and all of its progress will be removed for good.','Yes, delete my account']};
ov.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(CF[b.id]&&document.getElementById('pfsave')){e.stopImmediatePropagation();const c=CF[b.id];
    ov.innerHTML=`<div class="pov still" id="pbk"><div class="pcard"><b style="font-size:1.1rem">${c[0]}</b><p class="mut" style="margin:10px 0 18px">${c[1]}</p><div class="acts" style="margin:0"><button class="btn ghost" id="cfno">Cancel</button><button class="btn danger solid" id="cfyes" data-act="${b.id}">${c[2]}</button></div></div></div>`;return}
  if(b.id==='cfno'){e.stopImmediatePropagation();return profSheet(false,true)}
  if(b.id==='cfyes'){e.stopImmediatePropagation();b.disabled=true;
    try{
      if(b.dataset.act==='pfreset'){try{fetch('/api/nav/purge',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({student_id:SID}),keepalive:true})}catch(x){}
        await api('/profile/reset',{student_id:SID});Object.keys(localStorage).filter(k=>k.startsWith('mm_ans_')).forEach(k=>localStorage.removeItem(k));location.reload()}
      else{await api('/auth/delete',{});Object.keys(localStorage).filter(k=>k.startsWith('mm_')).forEach(k=>localStorage.removeItem(k));location.href=location.pathname}
    }catch(err){alert('Something went wrong ('+err.message+')');b.disabled=false}
  }
},true);
})();
