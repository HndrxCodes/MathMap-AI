/* app24.js: materi bacaan lengkap per topik (mulai dari Limits) dengan alat interaktif.
   Isi datang dari /api/reading/<topik> (ditulis dan diverifikasi manusia). Tombol bawah muncul saat scroll dan
   benar-benar turun keluar layar setelah scroll berhenti. Halaman terakhir membuka latihan. */
(()=>{
const RK='mm_rd';
const NS='http://www.w3.org/2000/svg';
const jget=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const jdel=k=>{try{localStorage.removeItem(k)}catch(e){}};
const PK='mm_rdpos';   // posisi baca per topik: {topik:{page,y}}
const posGet=c=>{const m=jget(PK);return m&&m[c]||null};
const posSet=(c,page,y)=>{const m=jget(PK)||{};m[c]={page:page,y:Math.max(0,Math.round(y||0))};jset(PK,m)};
const posLabel=c=>{const q=posGet(c);return q&&(q.page>0||q.y>40)?'Continue reading':'Read the lesson'};
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const inl=s=>E(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g,'$1<em>$2</em>');
const C={bl:'#3d6bff',vi:'#8b5cf6',mg:'#d14bff',cy:'#22d3ee',ok:'#1fc9b2',no:'#f33a6a',am:'#fbbf24',mut:'#a5a9c9',line:'rgba(255,255,255,.14)'};
const red=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- gaya ---------- */
const css=document.createElement('style');
css.textContent=`
body:has(.rdpage) #nvfab{display:none}
.rdpage{animation:rdin .4s var(--eo,cubic-bezier(.2,.8,.2,1))}
@keyframes rdin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.rdtop{align-items:center;gap:10px}.rdtop .rdc{flex:1;min-width:0;margin-top:5px;font:600 10.5px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.07em;color:var(--mut);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rdacts{display:flex;gap:8px;flex:none}
.x.rdtest{border:0;color:#fff;background:linear-gradient(135deg,var(--bl),var(--mg));box-shadow:0 4px 16px rgba(139,92,246,.35)}
.x.rdtest:active{transform:scale(.94)}
.rdtop .x svg{width:18px;height:18px}
.card.rdhas{position:relative;padding-top:28px}
.rdtag{position:absolute;top:8px;right:8px;margin:0;padding:2px 8px;border-radius:8px;font-size:9.5px;line-height:1.35;letter-spacing:.02em}
#gobar .btn,#gobar .btn.ghost:not(:only-child){flex:1 1 0;min-width:0;padding-inline:10px;font-size:15px;font-weight:700}
.rdseg{display:flex;gap:6px;margin:14px 0 4px}.rdseg button{flex:1;height:6px;padding:0;border:0;border-radius:4px;background:#23233a;cursor:pointer;position:relative}
.rdseg button.d{background:linear-gradient(90deg,var(--bl),var(--mg))}.rdseg button.c{background:linear-gradient(90deg,var(--bl),var(--vi) 55%,var(--mg));box-shadow:0 0 12px rgba(139,92,246,.55)}
.rdseg button::after{content:"";position:absolute;inset:-12px -2px}
.rdkick{margin:22px 0 6px;font:600 11.5px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#c4b5fd}
.rdh{margin:0 0 18px;font-size:clamp(1.65rem,5.6vw,2.15rem);line-height:1.18;letter-spacing:-.01em}
.rdbody{font-size:16.5px;line-height:1.72}
.rdbody>p,.rdwhy p,.rdtk p{margin:0 0 14px}
.rdbody em{color:#e9d5ff;font-style:italic}
.rdbody .lh{margin:30px 0 12px}
.rdbody .lrules{margin:0 0 16px}
.rdbody .katex-display{margin:.7em 0;overflow-x:auto;overflow-y:hidden;padding:2px 0}
.rdbody>p .katex-display,.rdbody p{overflow-wrap:anywhere}
.rdbody .lex{margin:6px 0 20px}
.rdbody ol.lsteps{margin:0 0 16px}
.rdwhy{margin:20px 0;padding:14px 16px 4px;border-radius:16px;border:1px solid rgba(139,92,246,.35);background:linear-gradient(135deg,rgba(61,107,255,.07),rgba(209,75,255,.06))}
.rdwhy>b,.rdtk>b{display:block;margin:0 0 8px;font:600 11px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.09em;text-transform:uppercase;color:#c4b5fd}
.rdtk{margin:26px 0 10px;padding:16px 16px 6px;border-radius:16px;border:1.5px solid transparent;background:linear-gradient(#0b0a16,#0b0a16) padding-box,linear-gradient(135deg,var(--bl),var(--vi) 55%,var(--mg)) border-box;box-shadow:0 0 28px rgba(139,92,246,.14)}
.rdtk .lrules{margin-bottom:10px}
.rdw{margin:20px 0 24px;padding:14px;border-radius:18px;background:#0b0b14;border:1px solid rgba(255,255,255,.1);box-shadow:0 12px 40px rgba(0,0,0,.35)}
.rdw .wh{display:flex;flex-direction:column;align-items:flex-start;gap:3px;margin:0 0 10px;font:600 11px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.09em;text-transform:uppercase;color:#c4b5fd}
.rdw .wh span:last-child{color:var(--mut);font-weight:500;letter-spacing:.04em;text-transform:none}
.rdw svg:not(.katex *){display:block;width:100%;height:auto;touch-action:pan-y;border-radius:12px;background:#07070d}
.rdw .wf{margin:2px 0 10px;color:#f3f3fc;font-size:1.02rem;overflow-x:auto;overflow-y:hidden}
.wc{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.wc button,.wbt{font:600 13px var(--fh,'Plus Jakarta Sans',system-ui,sans-serif);color:#d5d8f7;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:8px 16px;cursor:pointer;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:inset 0 1px 0 rgba(255,255,255,.1);transition:transform .12s,background .25s,border-color .25s,box-shadow .25s,color .25s}
.wc button:active,.wbt:active{transform:scale(.96)}
@media(hover:hover){.wc button:not(.on):hover,.wbt:not(.p):hover{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.3)}}
/* sama dengan chip di landing page: pink, biru, cyan dengan cahaya ungu */
.wc button.on{color:#fff;border-color:rgba(255,255,255,.5);background:linear-gradient(135deg,rgba(236,72,255,.55),rgba(99,102,255,.5) 55%,rgba(34,211,238,.45));box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 8px 26px rgba(168,85,247,.45)}
.wbt.p{color:#fff;border-color:transparent;background:linear-gradient(135deg,var(--bl),var(--mg))}
.wbt:disabled{opacity:.4;cursor:default}
.wr{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 4px}
.wr>div{flex:1 1 100px;padding:9px 11px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);min-width:0}
.wr small{display:block;font:500 10.5px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.05em;color:var(--mut);text-transform:uppercase}
.wr b{display:block;margin-top:2px;font:600 15px 'JetBrains Mono',ui-monospace,monospace;color:#fff;overflow-wrap:anywhere}
.wr .l b{color:var(--cy)}.wr .r b{color:#e879f9}
.wv{margin:10px 0 0;padding:10px 12px;border-radius:12px;font-size:.95rem;line-height:1.5;color:#e8ebf7;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1)}
.wv.ok{background:rgba(31,201,178,.08);border-color:rgba(31,201,178,.4)}.wv.no{background:rgba(243,58,106,.08);border-color:rgba(243,58,106,.4)}.wv.am{background:rgba(251,191,36,.07);border-color:rgba(251,191,36,.38)}
.wsl{-webkit-appearance:none;appearance:none;display:block;width:100%;margin:6px 0 10px;accent-color:#d14bff;height:30px;background:none}
.wsl::-webkit-slider-runnable-track{height:6px;border-radius:4px;background:linear-gradient(90deg,var(--bl),var(--vi) 55%,var(--mg))}
.wsl::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-8px;border-radius:50%;border:2px solid #fff;background:#d14bff;box-shadow:0 0 14px rgba(209,75,255,.75)}
.wsl::-moz-range-track{height:6px;border-radius:4px;background:linear-gradient(90deg,var(--bl),var(--vi) 55%,var(--mg))}
.wsl::-moz-range-thumb{width:18px;height:18px;border-radius:50%;border:2px solid #fff;background:#d14bff;box-shadow:0 0 12px rgba(209,75,255,.75)}
.wsl-l{margin-top:8px;display:flex;justify-content:space-between;font:500 11px 'JetBrains Mono',ui-monospace,monospace;color:var(--mut)}
.wt{width:100%;border-collapse:collapse;margin:8px 0 2px;font:500 13px 'JetBrains Mono',ui-monospace,monospace}
.wt th{padding:5px 8px;text-align:left;color:var(--mut);font-weight:500;border-bottom:1px solid rgba(255,255,255,.1)}.wt td{padding:5px 8px;border-bottom:1px solid rgba(255,255,255,.05);color:#e8ebf7}
.wt td:first-child{color:var(--mut)}
.wi{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 10px}
.wi label{display:flex;align-items:center;gap:6px;flex:1 1 150px;min-width:0;font:600 12px 'JetBrains Mono',ui-monospace,monospace;color:var(--mut)}
.wi input{flex:1;min-width:0;min-height:42px;padding:0 12px;border-radius:12px;border:1px solid #2a2a40;background:#0f0f18;color:#fff;font:500 16px 'JetBrains Mono',ui-monospace,monospace;outline:none}
.wi input:focus{border-color:rgba(139,92,246,.6)}
.wlg{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0 0 8px;font:500 12px 'JetBrains Mono',ui-monospace,monospace;color:#d5d8f7}.wlg i{display:inline-block;width:14px;height:4px;border-radius:2px;margin-right:6px;vertical-align:middle}.wlg i.sw{width:16px;height:11px;border-radius:3px;vertical-align:-1px}
.wp{padding:12px 0;border-top:1px solid rgba(255,255,255,.08)}.wp:first-of-type{border-top:0;padding-top:2px}
.wp .pq{overflow-x:auto;overflow-y:hidden;margin:0 0 6px;color:#f3f3fc}
.wp .pk{font:600 11px 'JetBrains Mono',ui-monospace,monospace;color:#c4b5fd;letter-spacing:.08em;text-transform:uppercase}
#rdask .legal{display:none}#rdask .acts{gap:10px;grid-template-columns:repeat(2,minmax(0,1fr))}#rdask .acts .btn{box-sizing:border-box;width:100%;min-height:50px;font-size:15px;font-weight:700;padding-inline:10px}
body:has(.rdpage){padding-bottom:calc(10px + env(safe-area-inset-bottom))!important}.rdend{display:flex;gap:10px;margin:28px 0 0}.rdend .btn{flex:1 1 0;min-width:0;padding-inline:10px}
.fx2>div{min-width:0}
.fbx{display:grid;grid-template-columns:44px minmax(0,1fr) minmax(0,1fr);grid-auto-rows:minmax(44px,auto);gap:3px;margin:0 0 12px;font:700 17px 'Plus Jakarta Sans',system-ui,sans-serif;text-align:center}
.fbx>div{display:grid;place-items:center;border-radius:8px;color:#fff;padding:6px}.fbx>div:nth-child(n+5):not(.fh){min-height:74px}
.fbx .fh{color:var(--mut);font:600 13px 'JetBrains Mono',ui-monospace,monospace}.fbx .fam{background:#fbbf24;color:#2a1d00}
.fsm{display:block;font:500 10.5px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--mut)}
:root.dsk .rdw .fx2{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:22px;align-items:center}
:root.dsk .rdw .fpg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:24px;align-items:start}
:root.dsk .rdw .fpg>.wp:nth-of-type(2){border-top:0;padding-top:2px}
.atg{margin:0 0 10px}.atg>div{display:flex;flex-wrap:wrap;gap:5px;min-height:34px;align-items:center}
.atl{display:grid;place-items:center;height:32px;border-radius:7px;font:700 14px 'Plus Jakarta Sans',system-ui,sans-serif;font-style:normal;color:#fff;border:2px solid transparent;box-sizing:border-box}
.atl.ax{width:50px;background:#d14bff}.atl.a1{width:32px;background:#3d6bff}.atl.neg{border:2px dashed #fff}
.abx{grid-template-columns:44px minmax(0,1fr) minmax(0,1fr)}
.rdw button{font-variant-ligatures:none;font-feature-settings:"calt" 0}
.aws{margin:6px 0 12px;line-height:1.6}.awo{flex-direction:column;align-items:stretch}
@media(min-width:900px){.rdbody{font-size:17px}}
@media(prefers-reduced-motion:reduce){.rdpage{animation:none}}
`;
document.head.appendChild(css);

/* ---------- grafik SVG kecil ---------- */
const nf=v=>{if(v===undefined||v===null||Number.isNaN(v))return '—';if(!isFinite(v))return v>0?'∞':'−∞';
  const a=Math.abs(v);if(a>=1e7)return v.toExponential(2).replace('e+','×10^');if(a>=1000)return (+v.toPrecision(8)).toLocaleString('en');
  return String(+v.toPrecision(7))};
const ticks=(a,b,n)=>{const raw=(b-a)/n,p=Math.pow(10,Math.floor(Math.log10(raw))),m=raw/p,st=(m<1.5?1:m<3.5?2:m<7.5?5:10)*p,o=[];for(let t=Math.ceil(a/st-1e-9)*st;t<=b+1e-9;t+=st)o.push(+t.toFixed(10));return o};
function plot(w,h,x0,x1,y0,y1){
  const pl=38,pr=10,pt=10,pb=24,sx=x=>pl+(x-x0)/(x1-x0)*(w-pl-pr),sy=y=>h-pb-(y-y0)/(y1-y0)*(h-pt-pb);
  return {w,h,x0,x1,y0,y1,sx,sy,ix:px=>x0+(px-pl)/(w-pl-pr)*(x1-x0),
    axes(){let s='';
      ticks(x0,x1,5).forEach(t=>{s+=`<line x1="${sx(t)}" x2="${sx(t)}" y1="${pt}" y2="${h-pb}" stroke="rgba(255,255,255,.06)"/><text x="${sx(t)}" y="${h-8}" fill="${C.mut}" font-size="10" text-anchor="middle" font-family="JetBrains Mono,monospace">${nf(t)}</text>`});
      ticks(y0,y1,4).forEach(t=>{s+=`<line y1="${sy(t)}" y2="${sy(t)}" x1="${pl}" x2="${w-pr}" stroke="rgba(255,255,255,.06)"/><text x="${pl-5}" y="${sy(t)+3.5}" fill="${C.mut}" font-size="10" text-anchor="end" font-family="JetBrains Mono,monospace">${nf(t)}</text>`});
      if(y0<0&&y1>0)s+=`<line x1="${pl}" x2="${w-pr}" y1="${sy(0)}" y2="${sy(0)}" stroke="rgba(255,255,255,.28)"/>`;
      if(x0<0&&x1>0)s+=`<line y1="${pt}" y2="${h-pb}" x1="${sx(0)}" x2="${sx(0)}" stroke="rgba(255,255,255,.28)"/>`;
      return s},
    path(f,a,b,n,skip){let d='',pen=false;const lo=y0-(y1-y0),hi=y1+(y1-y0);
      for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;let y=NaN;if(!(skip&&Math.abs(x-skip)<(b-a)/n*0.5))try{y=f(x)}catch(e){}
        if(!isFinite(y)||y<lo||y>hi){pen=false;continue}
        d+=(pen?'L':'M')+sx(x).toFixed(1)+' '+sy(y).toFixed(1);pen=true}
      return d}};
}
const dot=(P,x,y,col,r,hollow)=>`<circle cx="${P.sx(x)}" cy="${P.sy(y)}" r="${r||5}" fill="${hollow?'#07070d':col}" stroke="${hollow?'#fff':col}" stroke-width="${hollow?2:0}"/>`;
const clampY=(P,y)=>Math.max(P.y0,Math.min(P.y1,y));
const pointerX=(svg,e)=>{const r=svg.getBoundingClientRect();return (e.clientX-r.left)/r.width*svg.viewBox.baseVal.width};
const head=(t,s)=>`<div class="wh"><span>${t}</span><span>${s||''}</span></div>`;
const rich2=el=>{try{if(typeof rich==='function')rich(el)}catch(e){}};
const texTo=(el,s)=>{if(!el)return;el.textContent='$'+s+'$';rich2(el)};

/* ---------- alat 1: mendekati ---------- */
const APP=[
  {name:'Hole in the graph',tex:'f(x)=\\dfrac{x^2-1}{x-1}',a:1,L:2,f:x=>(x*x-1)/(x-1),x0:-0.5,x1:2.5,y0:-0.5,y1:4,fa:'undefined',note:'f(1) is 0/0, so there is no point at x = 1. The limit still exists.'},
  {name:'Value is different',tex:'f(x)=x+1\\ (x\\neq2),\\ f(2)=10',a:2,L:3,f:x=>x+1,x0:0,x1:4,y0:0,y1:11,fa:10,note:'f(2) = 10 does not matter. The nearby values head to 3.'},
  {name:'Plug-in works',tex:'f(x)=2x+1',a:2,L:5,f:x=>2*x+1,x0:0,x1:4,y0:0,y1:10,fa:5,note:'Here f(2) = 5 and the limit is also 5.'},
];
const W={};
W.approach=el=>{
  let pi=0,x=0,trail=[];const P0=()=>APP[pi];
  const lay=()=>{const p=P0();return plot(320,230,p.x0,p.x1,p.y0,p.y1)};
  let P=lay();
  const start=()=>{const p=P0();x=p.a-(p.x1-p.x0)*0.3;trail=[]};start();
  const draw=()=>{
    const p=P0(),d=Math.abs(x-p.a)<1e-12,fx=d?null:p.f(x);
    const svg=el.querySelector('svg');
    svg.innerHTML=P.axes()+`<path d="${P.path(p.f,p.x0,p.x1,160,p.a)}" fill="none" stroke="${C.vi}" stroke-width="2.4"/>`
      +`<line x1="${P.sx(p.a)}" x2="${P.sx(p.a)}" y1="10" y2="206" stroke="${C.line}" stroke-dasharray="4 4"/><line x1="38" x2="310" y1="${P.sy(p.L)}" y2="${P.sy(p.L)}" stroke="${C.cy}" stroke-opacity=".5" stroke-dasharray="4 4"/>`
      +dot(P,p.a,p.L,'#fff',5.5,true)+(typeof p.fa==='number'&&p.fa!==p.L?dot(P,p.a,p.fa,C.am,5):'')
      +(d?'':`<line x1="${P.sx(x)}" x2="${P.sx(x)}" y1="${P.sy(fx)}" y2="206" stroke="${C.mg}" stroke-opacity=".5"/>`+dot(P,x,fx,C.mg,6.5));
    el.querySelector('[data-r=x]').textContent=nf(x);el.querySelector('[data-r=f]').textContent=d?(p.fa==='undefined'?'undefined':String(p.fa)):nf(fx);
    el.querySelector('[data-r=g]').textContent=nf(Math.abs(x-p.a));el.querySelector('[data-r=e]').textContent=d?'—':nf(Math.abs(fx-p.L));
    const v=el.querySelector('.wv');v.className='wv';
    v.innerHTML=d?`At x = ${p.a}: ${E(p.note)}`:`As <b>x</b> gets close to <b>${p.a}</b>, <b>f(x)</b> gets close to <b>${p.L}</b>. ${Math.abs(x-p.a)<0.02?E(p.note):''}`;
    el.querySelector('.wsl').value=x;
    el.querySelector('tbody').innerHTML=trail.map(t=>`<tr><td>${nf(t[0])}</td><td>${nf(t[1])}</td></tr>`).join('')||'<tr><td colspan="2" style="color:var(--mut)">Tap “Closer” to fill this table.</td></tr>';
  };
  const build=()=>{const p=P0();P=lay();
    el.innerHTML=head('Try it · approach a point','Drag the dot, or use the buttons')
      +`<div class="wc">${APP.map((q,i)=>`<button data-wp="${i}" class="${i===pi?'on':''}">${E(q.name)}</button>`).join('')}</div><div class="wf" id="aw-f"></div>`
      +`<svg viewBox="0 0 320 230" role="img" aria-label="Graph of the function with a marker you can move toward x = ${p.a}"></svg>`
      +`<input class="wsl" type="range" min="${p.x0}" max="${p.x1}" step="0.001" value="${x}" aria-label="Move x"><div class="wsl-l"><span>${p.x0}</span><span>x = ${p.a}</span><span>${p.x1}</span></div>`
      +`<div class="wc" style="margin-top:8px"><button class="wbt" data-wc="l">◀ Closer from left</button><button class="wbt" data-wc="r">Closer from right ▶</button><button class="wbt" data-wc="0">Reset</button></div>`
      +`<div class="wr"><div><small>x</small><b data-r="x"></b></div><div><small>f(x)</small><b data-r="f"></b></div><div><small>|x − a|</small><b data-r="g"></b></div><div><small>|f(x) − L|</small><b data-r="e"></b></div></div>`
      +`<div class="wv"></div><table class="wt"><thead><tr><th>x</th><th>f(x)</th></tr></thead><tbody></tbody></table>`;
    texTo(el.querySelector('#aw-f'),p.tex);draw();
    const svg=el.querySelector('svg');let dragging=false;
    const setFrom=e=>{const p=P0();x=Math.max(p.x0,Math.min(p.x1,P.ix(pointerX(svg,e))));draw()};
    svg.addEventListener('pointerdown',e=>{dragging=true;svg.setPointerCapture(e.pointerId);setFrom(e)});
    svg.addEventListener('pointermove',e=>{if(dragging)setFrom(e)});
    ['pointerup','pointercancel'].forEach(n=>svg.addEventListener(n,()=>{dragging=false}));
  };
  const push=()=>{const p=P0();if(Math.abs(x-p.a)>1e-12){trail.push([x,p.f(x)]);if(trail.length>6)trail.shift()}};
  el.addEventListener('input',e=>{if(e.target.classList.contains('wsl')){x=+e.target.value;draw()}});
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const p=P0();
    if(b.dataset.wp!==undefined){pi=+b.dataset.wp;start();return build()}
    if(b.dataset.wc==='0'){start();return draw()}
    if(b.dataset.wc){const side=b.dataset.wc==='l'?-1:1;let gap=Math.abs(x-p.a);
      if(Math.sign(x-p.a)!==side||gap<1e-12)gap=(p.x1-p.x0)*0.2;else gap=Math.max(gap/10,1e-6);
      x=p.a+side*gap;push();draw()}});
  build();
};

/* ---------- alat 2: kiri dan kanan ---------- */
const SID2=[
  {name:'x²−4 over x−2',tex:'\\dfrac{x^2-4}{x-2}\\ \\text{near }2',a:2,f:x=>(x*x-4)/(x-2),x0:0,x1:4,y0:0,y1:8,g0:1.5},
  {name:'|x| over x',tex:'\\dfrac{|x|}{x}\\ \\text{near }0',a:0,f:x=>Math.abs(x)/x,x0:-2,x1:2,y0:-2,y1:2,g0:1.5},
  {name:'1 over x',tex:'\\dfrac{1}{x}\\ \\text{near }0',a:0,f:x=>1/x,x0:-2,x1:2,y0:-6,y1:6,g0:1.5},
  {name:'sin(1/x)',tex:'\\sin\\!\\left(\\dfrac1x\\right)\\ \\text{near }0',a:0,f:x=>Math.sin(1/x),x0:-0.6,x1:0.6,y0:-1.6,y1:1.6,g0:0.5},
];
function behave(p,gap){   // memeriksa nilai di kiri dan kanan pada jarak yang makin kecil
  const side=s=>{const v=[];for(let j=0;j<10;j++)v.push(p.f(p.a+s*gap*Math.pow(10,-j/3)));return v};
  const L=side(-1),R=side(1),end=v=>v.slice(-3),spread=v=>Math.max(...v)-Math.min(...v);
  const big=v=>Math.abs(v[v.length-1])>1e3&&Math.abs(v[v.length-1])>Math.abs(v[v.length-4])*1.5;
  const lc=spread(end(L))<0.01&&!big(L),rc=spread(end(R))<0.01&&!big(R);
  if(lc&&rc){const a=L[L.length-1],b=R[R.length-1];return Math.abs(a-b)<0.01?{k:'exists',v:(a+b)/2}:{k:'jump',l:a,r:b}}
  if(big(L)||big(R))return {k:'big'};return {k:'swing'};
}
W.sides=el=>{
  let pi=0,t=0.2;const P0=()=>SID2[pi];
  const draw=()=>{const p=P0(),P=plot(320,230,p.x0,p.x1,p.y0,p.y1),gap=p.g0*Math.pow(10,-t),xl=p.a-gap,xr=p.a+gap,fl=p.f(xl),fr=p.f(xr);
    el.querySelector('svg').innerHTML=P.axes()+`<path d="${P.path(p.f,p.x0,p.x1,pi===3?900:200,p.a)}" fill="none" stroke="${C.vi}" stroke-width="2.2"/>`
      +`<line x1="${P.sx(p.a)}" x2="${P.sx(p.a)}" y1="10" y2="206" stroke="${C.line}" stroke-dasharray="4 4"/>`
      +[[xl,fl,C.cy],[xr,fr,'#e879f9']].map(([a,b,c])=>isFinite(b)?dot(P,a,clampY(P,b),c,6.5):'').join('');
    el.querySelector('[data-r=l]').textContent=nf(fl);el.querySelector('[data-r=r]').textContent=nf(fr);
    el.querySelector('[data-r=xl]').textContent=nf(xl);el.querySelector('[data-r=xr]').textContent=nf(xr);
    const v=el.querySelector('.wv');
    if(t<1.5){v.className='wv';v.innerHTML='Slide to the right to get closer to <b>x = '+p.a+'</b> from both sides.';return}
    const r=behave(p,gap);
    if(r.k==='exists'){v.className='wv ok';v.innerHTML=`Both sides head to <b>${nf(r.v)}</b>. The limit exists and is about <b>${nf(Math.round(r.v*1000)/1000)}</b>.`}
    else if(r.k==='jump'){v.className='wv no';v.innerHTML=`The left side heads to <b>${nf(r.l)}</b> and the right side to <b>${nf(r.r)}</b>. The sides disagree, so the limit <b>does not exist</b>.`}
    else if(r.k==='big'){v.className='wv no';v.innerHTML='The values grow without bound (very large, and not settling on a number). The limit <b>does not exist</b>.'}
    else{v.className='wv no';v.innerHTML='The values keep swinging up and down instead of settling. The limit <b>does not exist</b>.'}
  };
  const build=()=>{const p=P0();
    el.innerHTML=head('Try it · left and right','Move closer from both sides')
      +`<div class="wc">${SID2.map((q,i)=>`<button data-wp="${i}" class="${i===pi?'on':''}">${E(q.name)}</button>`).join('')}</div><div class="wf" id="sw-f"></div>`
      +`<svg viewBox="0 0 320 230" role="img" aria-label="Graph with a left marker and a right marker approaching x = ${p.a}"></svg>`
      +`<input class="wsl" type="range" min="0" max="4" step="0.01" value="${t}" aria-label="How close to a"><div class="wsl-l"><span>far</span><span>how close?</span><span>very close</span></div>`
      +`<div class="wr"><div class="l"><small>From the left · x</small><b data-r="xl"></b></div><div class="l"><small>f(x)</small><b data-r="l"></b></div><div class="r"><small>From the right · x</small><b data-r="xr"></b></div><div class="r"><small>f(x)</small><b data-r="r"></b></div></div><div class="wv"></div>`;
    texTo(el.querySelector('#sw-f'),p.tex);draw()};
  el.addEventListener('input',e=>{if(e.target.classList.contains('wsl')){t=+e.target.value;draw()}});
  el.addEventListener('click',e=>{const b=e.target.closest('button[data-wp]');if(!b)return;pi=+b.dataset.wp;t=0.2;build()});
  build();
};

/* ---------- alat 3: laboratorium limit ---------- */
const EXS=[['(x^2-9)/(x-3)','3'],['(x^2+x-2)/(x^2-4)','-2'],['1/(x-2)','2'],['sin(5x)/(3x)','0'],['3x^2-x+4','2'],['(3x^2+1)/(x^2-5)','inf']];
W.lab=el=>{
  el.innerHTML=head('Limit lab','Type your own limit')
    +`<div class="wc">${EXS.map((e,i)=>`<button data-we="${i}">${E(e[0])}, x→${e[1]==='inf'?'∞':E(e[1])}</button>`).join('')}</div>`
    +`<div class="wi"><label>f(x) =<input id="lf" value="${EXS[0][0]}" autocapitalize="off" autocomplete="off" spellcheck="false" inputmode="text" aria-label="Function of x"></label><label>x → <input id="la" value="${EXS[0][1]}" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Value x approaches (a number, or inf)"></label></div>`
    +`<button class="wbt p" id="lgo">Check this limit</button><div class="lout" aria-live="polite"></div>`
    +`<p class="mut" style="margin:10px 0 0;font-size:.82rem">Use x, + − * / ^, brackets, sin cos tan sqrt abs. Angles are in radians. Write “inf” for ∞. The table gives an estimate from numbers, not a proof.</p>`;
  const run=()=>{
    const out=el.querySelector('.lout'),ft=el.querySelector('#lf').value,at=el.querySelector('#la').value.trim().toLowerCase();
    let c,a;
    try{c=mmExpr.compile(ft);const inf=/^(inf|infinity|∞|\+inf)$/.test(at),mi=/^(-inf|-∞)$/.test(at);a=inf?Infinity:mi?-Infinity:mmExpr.compile(at).f(0);if(Number.isNaN(a))throw 0}
    catch(e){out.innerHTML='<div class="wv am">I could not read that. Try something like <b>(x^2-9)/(x-3)</b> and a number for x.</div>';return}
    let html='',rows='';
    if(!isFinite(a)){
      const xs=[10,100,1e3,1e4,1e5,1e6].map(v=>a>0?v:-v),vals=xs.map(v=>c.f(v));
      rows=xs.map((v,i)=>`<tr><td>${nf(v)}</td><td>${nf(vals[i])}</td></tr>`).join('');
      const last=vals[5],prev=vals[4],conv=isFinite(last)&&Math.abs(last-prev)<1e-3*Math.max(1,Math.abs(last)),nz=mmExpr.nice(last);
      html=`<div class="wv ${conv?'ok':'am'}">${conv?`As x grows, f(x) settles near <b>${nf(Math.round(last*1e5)/1e5)}</b>${nz&&nz!==String(Math.round(last*1e5)/1e5)?' (that looks like <b>'+nz+'</b>)':''}.`:'The values keep growing or changing. There may be no finite limit.'}</div><table class="wt"><thead><tr><th>x</th><th>f(x)</th></tr></thead><tbody>${rows}</tbody></table>`;
    }else{
      const sub=mmExpr.substitute(c,a),gs=[0.1,0.01,0.001,0.0001],L=gs.map(g=>c.f(a-g)),R=gs.map(g=>c.f(a+g));
      const msg={number:`Substitute x = ${nf(a)}: you get <b>${nf(sub.value)}</b>. If the function is smooth here, that is the limit.`,
        'zero-zero':`Substitute x = ${nf(a)}: you get <b>0/0</b>. That is not an answer. Simplify first (factor and cancel, or use a conjugate or a trig limit).`,
        'k-zero':`Substitute x = ${nf(a)}: you get <b>${nf(sub.num)}/0</b>. The values blow up near ${nf(a)}, so check each side.`,
        undefined:`Substitute x = ${nf(a)}: the result is not a number.`}[sub.kind];
      html=`<div class="wv am">${msg}</div>`;
      rows=gs.map((g,i)=>`<tr><td>${nf(a-g)}</td><td>${nf(L[i])}</td><td>${nf(a+g)}</td><td>${nf(R[i])}</td></tr>`).join('');
      const lv=L[3],rv=R[3],cl=isFinite(lv)&&isFinite(rv)&&Math.abs(lv-rv)<0.01*Math.max(1,Math.abs(lv))&&Math.abs(L[3]-L[2])<0.02*Math.max(1,Math.abs(lv))&&Math.abs(R[3]-R[2])<0.02*Math.max(1,Math.abs(rv));
      const est=(lv+rv)/2,nz=cl?mmExpr.nice(est):null;
      html+=`<table class="wt"><thead><tr><th>x (left)</th><th>f(x)</th><th>x (right)</th><th>f(x)</th></tr></thead><tbody>${rows}</tbody></table>`
        +`<div class="wv ${cl?'ok':'no'}">${cl?`Both sides head to about <b>${nf(Math.round(est*1e5)/1e5)}</b>${nz&&nz!==String(Math.round(est*1e5)/1e5)?' (looks like <b>'+nz+'</b>)':''}. So the limit is probably that value.`:'The two sides do not settle on the same number. The limit may not exist.'}</div>`;
    }
    out.innerHTML=html;
  };
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.we!==undefined){const x=EXS[+b.dataset.we];el.querySelector('#lf').value=x[0];el.querySelector('#la').value=x[1];return run()}
    if(b.id==='lgo')run()});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')run()});
  run();
};

/* ---------- latihan (dipakai bersama): ketik jawaban, cek, petunjuk, solusi ---------- */
const parseSet=str=>{const t=String(str).trim().toLowerCase();if(/^(none|no (real )?(solution|root)s?)$/.test(t))return [];
  const parts=t.split(/\s*(?:,|;|\band\b|\bor\b)\s*/).filter(Boolean);if(!parts.length)throw 0;
  const v=parts.map(q=>{const r=mmExpr.compile(q).f(0);if(!isFinite(r))throw 0;return Math.round(r*1e6)/1e6+0});
  return [...new Set(v)].sort((p,q)=>p-q)};
function mkPractice(PRAC,o){
  return el=>{
  const st=PRAC.map(()=>({sol:false,hint:false,res:null}));
  const draw=()=>{
    el.querySelectorAll('[data-in]').forEach(inp=>{st[+inp.dataset.in].val=inp.value});
    el.innerHTML=head('Your turn',o.sub)+PRAC.map((p,i)=>`<div class="wp" data-i="${i}"><div class="pk">Problem ${i+1}</div><div class="pq" data-q="${i}"></div>
      <div class="wi"><label>${o.lab}<input data-in="${i}" value="${E(st[i].val||'')}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text" aria-label="Answer to problem ${i+1}"></label><button class="wbt p" data-ck="${i}">Check</button></div>
      <div class="wc"><button class="wbt" data-hn="${i}">${st[i].hint?'Hide hint':'Hint'}</button><button class="wbt" data-sl="${i}">${st[i].sol?'Hide solution':'Show solution'}</button></div>
      ${st[i].res?`<div class="wv ${st[i].res.ok?'ok':'no'}">${st[i].res.msg}</div>`:''}
      ${st[i].hint?`<div class="wv am" data-ht="${i}">${inl(p.hint)}</div>`:''}
      ${st[i].sol?`<ol class="lsteps" style="margin-top:10px">${p.sol.map((s,k)=>`<li><span class="ln">${k+1}</span><span class="lt">${inl(s)}</span></li>`).join('')}</ol><div class="lans"><span>Answer</span><div data-at="${i}"></div></div>`:''}</div>`).join('');
    PRAC.forEach((p,i)=>{const q=el.querySelector(`[data-q="${i}"]`);if(q)q.textContent='$$'+p.q+'$$';const a=el.querySelector(`[data-at="${i}"]`);if(a)a.textContent='$$'+p.ansTex+'$$'});rich2(el);
  };
  const check=i=>{const inp=el.querySelector(`[data-in="${i}"]`),p=PRAC[i];st[i].val=inp.value;let v;
    try{v=parseSet(inp.value)}catch(e){st[i].res={ok:false,msg:o.fmt};return draw()}
    const ok=v.length===p.ans.length&&v.every((r,k)=>Math.abs(r-p.ans[k])<=5e-4);
    if(ok)st[i].res={ok:true,msg:'<b>Correct.</b> '+(p.okMsg||'Nice work.')};
    else{const key=v.join(',');st[i].res={ok:false,msg:'<b>Not yet.</b> '+(p.bad&&p.bad[key]!==undefined?inl(p.bad[key]):(o.count&&v.length!==p.ans.length?o.count(p,v):'Check your steps, or open the hint.'))}}
    draw()};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.ck!==undefined)return check(+d.ck);
    if(d.hn!==undefined){const i=+d.hn;st[i].val=el.querySelector(`[data-in="${i}"]`).value;st[i].hint=!st[i].hint;return draw()}
    if(d.sl!==undefined){const i=+d.sl;st[i].val=el.querySelector(`[data-in="${i}"]`).value;st[i].sol=!st[i].sol;return draw()}});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.in!==undefined)check(+e.target.dataset.in)});
  draw();
  };
}
/* ---------- alat 4: coba sendiri (limit) ---------- */
W.practice=mkPractice([
  {q:'\\lim_{x\\to 4}\\dfrac{x^2-16}{x-4}',ans:[8],ansTex:'\\lim_{x\\to 4}\\dfrac{x^2-16}{x-4}=8',hint:'Substituting gives 0/0. Factor the top as a difference of squares.',sol:['Factor: $x^2-16=(x-4)(x+4)$.','Cancel $(x-4)$: we get $x+4$.','Substitute $x=4$: $4+4=8$.'],bad:{'0':'0/0 is not the answer. Simplify first.','16':'It looks like you substituted only in the top. Factor first.'}},
  {q:'\\lim_{x\\to 2}\\dfrac{x^2-5x+6}{x-2}',ans:[-1],ansTex:'\\lim_{x\\to 2}\\dfrac{x^2-5x+6}{x-2}=-1',hint:'Factor the top into two brackets. One of them is (x − 2).',sol:['Factor: $x^2-5x+6=(x-2)(x-3)$.','Cancel $(x-2)$: we get $x-3$.','Substitute $x=2$: $2-3=-1$.'],bad:{'0':'0/0 is not the answer. Factor and cancel first.'}},
  {q:'\\lim_{x\\to 0}\\dfrac{\\sqrt{x+9}-3}{x}',ans:[1/6],okMsg:'Nice work. The conjugate removed the root.',ansTex:'\\lim_{x\\to 0}\\dfrac{\\sqrt{x+9}-3}{x}=\\dfrac16',hint:'There is a square root. Multiply the top and the bottom by $\\sqrt{x+9}+3$.',sol:['Multiply by the conjugate: the top becomes $(x+9)-9=x$.','Cancel $x$: we get $\\dfrac{1}{\\sqrt{x+9}+3}$.','Substitute $x=0$: $\\dfrac{1}{3+3}=\\dfrac16$.'],bad:{'0':'0/0 is not the answer. Use the conjugate.'}},
  {q:'\\lim_{x\\to -1}\\dfrac{x^3+1}{x+1}',ans:[3],ansTex:'\\lim_{x\\to -1}\\dfrac{x^3+1}{x+1}=3',hint:'Use $a^3+b^3=(a+b)(a^2-ab+b^2)$ with $a=x$ and $b=1$.',sol:['Factor: $x^3+1=(x+1)(x^2-x+1)$.','Cancel $(x+1)$: we get $x^2-x+1$.','Substitute $x=-1$: $1+1+1=3$.'],bad:{'0':'0/0 is not the answer. Factor with the sum of cubes.'}},
],{sub:'Type the limit, then check',lab:'= ',fmt:'Please type a number, like <b>8</b> or <b>1/6</b>.'});

/* ---------- grafik parabola (dipakai bersama) ---------- */
const qpoly=(a,b,c)=>{const t=(k,sym,first)=>{if(k===0)return '';const m=Math.abs(k),body=(m===1&&sym)?sym:nf(m)+sym;return (k<0?'-':first?'':'+')+body};
  const r=t(a,'x^2',true)+t(b,'x',!a)+t(c,'',!a&&!b);return r||'0'};
const num=s=>{try{const v=mmExpr.compile(String(s)).f(0);return isFinite(v)?v:NaN}catch(e){return NaN}};
function parab(svg,a,b,c,xr,marks,vline){
  const f=x=>a*x*x+b*x+c;let lo=0,hi=0;for(let i=0;i<=80;i++){const y=f(xr[0]+(xr[1]-xr[0])*i/80);lo=Math.min(lo,y);hi=Math.max(hi,y)}
  marks.forEach(m=>{lo=Math.min(lo,m.y);hi=Math.max(hi,m.y)});const pad=(hi-lo||2)*0.1;
  const P=plot(320,230,xr[0],xr[1],lo-pad,hi+pad);
  svg.innerHTML=P.axes()+(vline!==undefined?`<line x1="${P.sx(vline)}" x2="${P.sx(vline)}" y1="10" y2="206" stroke="${C.cy}" stroke-opacity=".55" stroke-dasharray="4 4"/>`:'')
    +`<path d="${P.path(f,xr[0],xr[1],200)}" fill="none" stroke="${C.vi}" stroke-width="2.4"/>`+marks.map(m=>dot(P,m.x,m.y,m.col,m.r||6)).join('');
  return P;
}
const chipRow=(list,on,attr)=>`<div class="wc">${list.map((q,i)=>`<button ${attr}="${i}" class="${i===on?'on':''}">${E(q)}</button>`).join('')}</div>`;

/* ---------- alat Q1: di mana kurva memotong sumbu x ---------- */
const HQ=[
  {name:'Two roots',a:1,b:-5,c:6,x0:-1,x1:6,roots:[2,3]},
  {name:'Other roots',a:1,b:2,c:-3,x0:-5,x1:3,roots:[-3,1]},
  {name:'One root',a:1,b:-4,c:4,x0:-1,x1:5,roots:[2]},
  {name:'No real root',a:1,b:0,c:1,x0:-4,x1:4,roots:[]},
];
W.hit=el=>{
  let pi=0,x=0;const found=HQ.map(()=>new Set());
  const q=()=>HQ[pi],f=v=>q().a*v*v+q().b*v+q().c;
  const build=()=>{const e=q();x=Math.round((e.x0+0.6)*10)/10;
    el.innerHTML=head('Try it · slide along the curve','Move x and watch y')+chipRow(HQ.map(h=>h.name),pi,'data-wp')
      +`<div class="wf" id="hqf"></div><svg viewBox="0 0 320 230" role="img" aria-label="Parabola with a marker you can slide along it"></svg>`
      +`<input class="wsl" type="range" min="${e.x0}" max="${e.x1}" step="0.1" aria-label="x value"><div class="wsl-l"><span>${e.x0}</span><span>x</span><span>${e.x1}</span></div>`
      +`<div class="wc"><button class="wbt" data-hs="-1">− 0.1</button><button class="wbt" data-hs="1">+ 0.1</button></div>`
      +`<div class="wr"><div><small>x</small><b data-r="x"></b></div><div><small>y = f(x)</small><b data-r="y"></b></div></div><div class="wv"></div><div class="wv am" id="hqn" style="margin-top:8px"></div>`;
    texTo(el.querySelector('#hqf'),'y='+qpoly(e.a,e.b,e.c)+'\\quad\\text{(solve }'+qpoly(e.a,e.b,e.c)+'=0\\text{)}');draw()};
  const draw=()=>{const e=q(),y=Math.round(f(x)*1e6)/1e6+0,isR=e.roots.some(r=>Math.abs(r-x)<1e-9);
    if(isR)found[pi].add(x);
    parab(el.querySelector('svg'),e.a,e.b,e.c,[e.x0,e.x1],[...e.roots.filter(r=>found[pi].has(r)).map(r=>({x:r,y:0,col:C.ok,r:8})),{x,y:f(x),col:C.mg,r:6.5}]);
    el.querySelector('[data-r=x]').textContent=nf(Math.round(x*10)/10);el.querySelector('[data-r=y]').textContent=nf(y);
    const v=el.querySelector('.wv');v.className='wv '+(isR?'ok':'');
    v.innerHTML=isR?`<b>Root found.</b> At x = ${nf(x)} the curve touches the x-axis (y = 0), so x = ${nf(x)} solves the equation.`:y>0?'y is positive here: the curve is <b>above</b> the x-axis.':'y is negative here: the curve is <b>below</b> the x-axis.';
    el.querySelector('#hqn').innerHTML=e.roots.length?`Roots found: <b>${found[pi].size} of ${e.roots.length}</b>${found[pi].size===e.roots.length?(e.roots.length===1?'. The curve only touches the axis, so there is just one root.':'. That is all of them.'):'. Keep sliding.'}`:'This equation has <b>no real root</b>. The curve stays above the axis, so no x gives y = 0.';
    el.querySelector('.wsl').value=x};
  el.addEventListener('input',e=>{if(e.target.classList.contains('wsl')){x=Math.round(+e.target.value*10)/10;draw()}});
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.wp!==undefined){pi=+b.dataset.wp;return build()}
    if(b.dataset.hs!==undefined){const g=q();x=Math.min(g.x1,Math.max(g.x0,Math.round((x+(+b.dataset.hs)*0.1)*10)/10));draw()}});
  build();
};

/* ---------- alat Q2: cari p dan q ---------- */
const FQ=[[5,6],[-1,-12],[-6,9],[2,-15]];
W.factor=el=>{
  let ei=0,showT=false;
  const sg=v=>v<0?'-'+nf(-v):'+'+nf(v);
  const pairs=(c)=>{const o=[];for(let p=-Math.abs(c);p<=Math.abs(c);p++){if(p===0||c%p!==0)continue;const q=c/p;if(p<=q)o.push([p,q])}return o};
  const build=()=>{const [b,c]=FQ[ei],prev=el.querySelector('#fp')?[el.querySelector('#fp').value,el.querySelector('#fq').value]:['',''];
    el.innerHTML=head('Try it · find p and q','Match the sum and the product')+chipRow(FQ.map(z=>'x²'+(z[0]<0?'−':'+')+(Math.abs(z[0])===1?'':Math.abs(z[0]))+'x'+(z[1]<0?'−':'+')+Math.abs(z[1])),ei,'data-wp')
      +`<div class="wf" id="fqf"></div><div class="wi"><label>p =<input id="fp" inputmode="decimal" autocomplete="off" aria-label="p" value="${E(prev[0])}"></label><label>q =<input id="fq" inputmode="decimal" autocomplete="off" aria-label="q" value="${E(prev[1])}"></label></div>`
      +`<div class="wr"><div><small>p + q (need ${nf(b)})</small><b data-r="s">—</b></div><div><small>p × q (need ${nf(c)})</small><b data-r="m">—</b></div></div><div class="wv" id="fv"></div>`
      +`<div class="wc" style="margin-top:10px"><button class="wbt" data-ft="1">${showT?'Hide factor pairs':'Show factor pairs of '+nf(c)}</button></div><div id="ft"></div>`;
    texTo(el.querySelector('#fqf'),qpoly(1,b,c)+'=(x+p)(x+q)');draw()};
  const draw=()=>{const [b,c]=FQ[ei],p=num(el.querySelector('#fp').value),q=num(el.querySelector('#fq').value),v=el.querySelector('#fv'),ok=isFinite(p)&&isFinite(q);
    el.querySelector('[data-r=s]').textContent=ok?nf(p+q):'—';el.querySelector('[data-r=m]').textContent=ok?nf(p*q):'—';
    el.querySelector('[data-r=s]').style.color=ok?(Math.abs(p+q-b)<1e-9?'#5be6d2':'#ff7497'):'';el.querySelector('[data-r=m]').style.color=ok?(Math.abs(p*q-c)<1e-9?'#5be6d2':'#ff7497'):'';
    if(!ok){v.className='wv am';v.textContent='Type two numbers for p and q.'}
    else{const sOK=Math.abs(p+q-b)<1e-9,mOK=Math.abs(p*q-c)<1e-9;
      if(sOK&&mOK){v.className='wv ok';v.innerHTML=`<b>Yes.</b> $${qpoly(1,b,c)}=(x${sg(p)})(x${sg(q)})$, so the roots are $x=${nf(-p)}$ and $x=${nf(-q)}$.`;rich2(v)}
      else{v.className='wv no';v.innerHTML=sOK?'The sum matches but the product does not.':mOK?'The product matches but the sum does not. Try changing the signs.':'Neither matches yet. Look at the product first, then fix the sum.'}}
    el.querySelector('#ft').innerHTML=showT?`<table class="wt"><thead><tr><th>p</th><th>q</th><th>p × q</th><th>p + q</th></tr></thead><tbody>${pairs(c).map(z=>`<tr${z[0]+z[1]===b?' style="color:#5be6d2;font-weight:700"':''}><td>${nf(z[0])}</td><td>${nf(z[1])}</td><td>${nf(c)}</td><td>${nf(z[0]+z[1])}${z[0]+z[1]===b?' ✓':''}</td></tr>`).join('')}</tbody></table>`:''};
  el.addEventListener('input',e=>{if(e.target.id==='fp'||e.target.id==='fq')draw()});
  el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
    if(t.dataset.wp!==undefined){ei=+t.dataset.wp;el.querySelector('#fp').value='';el.querySelector('#fq').value='';return build()}
    if(t.dataset.ft!==undefined){showT=!showT;t.textContent=showT?'Hide factor pairs':'Show factor pairs of '+nf(FQ[ei][1]);draw()}});
  build();
};

/* ---------- alat Q3: area model completing the square ---------- */
const SQ={a:C.mg,b:C.bl,c:C.am};
W.square=el=>{
  let X=4,B=6,corner=false;
  const draw=()=>{const h=B/2,u=200/(X+h),ox=14,oy=10,s=X*u,t=h*u;
    const svg=el.querySelector('svg');
    const bx2=(x,y,w,hh,fill,txt,tc)=>`<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${fill}" stroke="rgba(255,255,255,.4)" stroke-width="1"/>`+(txt&&w>=46&&hh>=26?`<text x="${x+w/2}" y="${y+hh/2+5}" text-anchor="middle" font-size="15" font-weight="700" fill="${tc||'#fff'}" font-family="Plus Jakarta Sans,system-ui,sans-serif">${txt}</text>`:'');
    svg.innerHTML=bx2(ox,oy,s,s,SQ.a,'x²')+bx2(ox+s,oy,t,s,SQ.b,'')+bx2(ox,oy+s,s,t,SQ.b,'')
      +(corner?bx2(ox+s,oy+s,t,t,SQ.c,'(b/2)²','#2a1d00'):`<rect x="${ox+s}" y="${oy+s}" width="${t}" height="${t}" fill="none" stroke="${SQ.c}" stroke-width="2" stroke-dasharray="5 4"/>`);
    const x2=X*X,bx=B*X,cn=h*h,tot=(X+h)*(X+h);
    el.querySelector('[data-r=a]').textContent=nf(x2);el.querySelector('[data-r=b]').textContent=nf(bx);el.querySelector('[data-r=c]').textContent=nf(cn);el.querySelector('[data-r=t]').textContent=nf(tot);
    const v=el.querySelector('.wv');
    v.className='wv '+(corner?'ok':'am');
    v.innerHTML=corner?`With the corner added: ${nf(x2)} + ${nf(bx)} + ${nf(cn)} = <b>${nf(x2+bx+cn)}</b> and (x + ${nf(h)})² = (${nf(X+h)})² = <b>${nf(tot)}</b>. They are equal, for every x and b.`
      :`Without the corner the area is x² + bx = ${nf(x2+bx)}, but the full square would be ${nf(tot)}. The gap is exactly the corner (b/2)² = <b>${nf(cn)}</b>.`;
    el.querySelector('[data-cn]').textContent=corner?'Remove the corner':'Add the missing corner';
    el.querySelector('[data-lx]').textContent=nf(X);el.querySelector('[data-lb]').textContent=nf(B);
    texTo(el.querySelector('#sqf'),'x^2+'+nf(B)+'x+'+nf(cn)+'=(x+'+nf(h)+')^2')};
  el.innerHTML=head('Try it · build the square','Move x and b, then add the corner')
    +`<div class="wf" id="sqf"></div><svg viewBox="0 0 320 230" role="img" aria-label="Area model: a square of side x, two strips and a missing corner"></svg>`
    +`<div class="wlg"><span><i class="sw" style="background:${SQ.a}"></i>x²</span><span><i class="sw" style="background:${SQ.b}"></i>two strips, b/2 by x</span><span><i class="sw" style="background:${SQ.c}"></i>missing corner</span></div>`
    +`<div class="wsl-l"><span>x = <b data-lx></b></span></div><input class="wsl" data-s="x" type="range" min="1" max="8" step="0.5" value="${X}" aria-label="x">`
    +`<div class="wsl-l"><span>b = <b data-lb></b></span></div><input class="wsl" data-s="b" type="range" min="1" max="10" step="1" value="${B}" aria-label="b">`
    +`<div class="wc"><button class="wbt p" data-cn="1"></button></div>`
    +`<div class="wr"><div><small>x²</small><b data-r="a"></b></div><div><small>strips: bx</small><b data-r="b"></b></div><div><small>corner (b/2)²</small><b data-r="c"></b></div><div><small>(x + b/2)²</small><b data-r="t"></b></div></div><div class="wv"></div>`;
  el.addEventListener('input',e=>{const s=e.target.dataset&&e.target.dataset.s;if(s==='x'){X=+e.target.value;draw()}else if(s==='b'){B=+e.target.value;draw()}});
  el.addEventListener('click',e=>{const t=e.target.closest('button');if(t&&t.dataset.cn!==undefined){corner=!corner;draw()}});
  draw();
};

/* ---------- alat Q4: rumus abc langkah demi langkah ---------- */
const QFP=[['Two roots',2,-3,-5],['One root',1,-6,9],['No real root',1,2,5],['Opens down',-1,4,5]];
W.qf=el=>{
  let pi=0;
  const par=v=>'('+nf(v)+')';
  const val=v=>{const n=mmExpr.nice(v);return (n&&n.includes('/'))?n+' = '+nf(Math.round(v*1e4)/1e4):nf(Math.round(v*1e4)/1e4)};
  const build=()=>{const z=QFP[pi];
    el.innerHTML=head('Try it · the quadratic formula','Change a, b, c')+chipRow(QFP.map(q=>q[0]),pi,'data-wp')
      +`<div class="wi"><label>a =<input id="qa" inputmode="decimal" autocomplete="off" value="${z[1]}" aria-label="a"></label><label>b =<input id="qb" inputmode="decimal" autocomplete="off" value="${z[2]}" aria-label="b"></label><label>c =<input id="qc" inputmode="decimal" autocomplete="off" value="${z[3]}" aria-label="c"></label></div><div id="qo"></div>`;draw()};
  const draw=()=>{const A=num(el.querySelector('#qa').value),B=num(el.querySelector('#qb').value),Cc=num(el.querySelector('#qc').value),o=el.querySelector('#qo');
    if(![A,B,Cc].every(isFinite)){o.innerHTML='<div class="wv am">Type a number for a, b and c. Fractions like 1/2 work too.</div>';return}
    if(A===0){o.innerHTML='<div class="wv am">When a = 0 the x² term disappears, so it is not a quadratic any more. Choose a different a.</div>';return}
    let D=B*B-4*A*Cc;if(Math.abs(D)<1e-12)D=0;const vx=-B/(2*A),vy=A*vx*vx+B*vx+Cc,sq=Math.sqrt(Math.max(D,0));
    const r=D>0?[(-B-sq)/(2*A),(-B+sq)/(2*A)].sort((p,q)=>p-q):D===0?[vx]:[];
    const eq=qpoly(A,B,Cc)+'=0';
    let h=`<div class="wf" data-t="${E(eq)}"></div><ol class="lsteps"><li><span class="ln">1</span><span class="lt" data-t="a=${nf(A)},\\ b=${nf(B)},\\ c=${nf(Cc)}"></span></li>`
      +`<li><span class="ln">2</span><span class="lt" data-t="D=b^2-4ac=${par(B)}^2-4${par(A)}${par(Cc)}=${nf(Math.round(D*1e6)/1e6)}"></span></li>`;
    if(D>0)h+=`<li><span class="ln">3</span><span class="lt">D is positive, so there are <b>two</b> real roots.</span></li><li><span class="ln">4</span><span class="lt" data-t="x=\\dfrac{-${par(B)}\\pm\\sqrt{${nf(Math.round(D*1e6)/1e6)}}}{2${par(A)}}"></span></li>`;
    else if(D===0)h+=`<li><span class="ln">3</span><span class="lt">D is zero, so there is <b>one</b> real root: the curve touches the axis.</span></li><li><span class="ln">4</span><span class="lt" data-t="x=\\dfrac{-${par(B)}}{2${par(A)}}"></span></li>`;
    else h+=`<li><span class="ln">3</span><span class="lt">D is negative. A negative number has no real square root, so there are <b>no real roots</b>: the curve never meets the x-axis.</span></li>`;
    h+='</ol>';
    if(r.length){h+=`<div class="wr">${r.map((v,i)=>`<div class="${i?'r':'l'}"><small>${r.length>1?'x'+(i+1):'x'}</small><b>${val(v)}</b></div>`).join('')}</div><div class="wv ok">Check: put ${r.length>1?'each root':'the root'} back into the equation: ${r.map(v=>'f('+nf(Math.round(v*1e4)/1e4)+') = '+nf(Math.round((A*v*v+B*v+Cc)*1e6)/1e6+0)).join(' and ')}.</div>`}
    else h+=`<div class="wv am">The lowest or highest point of the curve is at x = ${val(vx)}, y = ${val(vy)}. It never reaches y = 0.</div>`;
    h+=`<svg viewBox="0 0 320 230" style="margin-top:10px" role="img" aria-label="Graph of the quadratic with its roots and vertex"></svg>`;
    o.innerHTML=h;
    o.querySelectorAll('[data-t]').forEach(n=>{n.textContent='$'+n.dataset.t+'$'});
    const span=Math.max(3,sq/(2*Math.abs(A))+2);
    parab(o.querySelector('svg'),A,B,Cc,[vx-span,vx+span],[...r.map(v=>({x:v,y:0,col:C.mg,r:7})),{x:vx,y:vy,col:C.cy,r:5}]);
    rich2(o)};
  el.addEventListener('input',e=>{if(/^q[abc]$/.test(e.target.id))draw()});
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.wp!==undefined){pi=+b.dataset.wp;build()}});
  build();
};

/* ---------- alat Q5: dari akar ke persamaan ---------- */
W.vieta=el=>{
  let A=1,R=2,S=3;
  const draw=()=>{const B=-A*(R+S),Cc=A*R*S,vx=(R+S)/2,vy=A*vx*vx+B*vx+Cc;
    texTo(el.querySelector('#vf'),qpoly(A,B,Cc)+'=0');
    el.querySelector('[data-r=b]').textContent=nf(B);el.querySelector('[data-r=c]').textContent=nf(Cc);
    el.querySelector('[data-r=s]').textContent=nf(-B/A);el.querySelector('[data-r=p]').textContent=nf(Cc/A);el.querySelector('[data-r=v]').textContent=nf(-B/(2*A));
    el.querySelector('[data-lr]').textContent=nf(R);el.querySelector('[data-ls]').textContent=nf(S);
    const span=Math.max(3,Math.abs(R-S)/2+2.5);
    parab(el.querySelector('svg'),A,B,Cc,[vx-span,vx+span],[{x:R,y:0,col:C.mg,r:7},{x:S,y:0,col:C.mg,r:7},{x:vx,y:vy,col:C.cy,r:5.5}],vx);
    const v=el.querySelector('.wv');v.className='wv';
    v.innerHTML=(R===S?'The two roots are the same, so the curve only touches the axis, and the vertex sits <b>on</b> the axis. ':`The vertex is halfway between the roots: (${nf(R)} + ${nf(S)}) ÷ 2 = <b>${nf(vx)}</b>, and −b ÷ 2a = <b>${nf(-B/(2*A))}</b>. `)+(A>0?'It opens up, so the vertex is the lowest point.':'It opens down, so the vertex is the highest point.')};
  el.innerHTML=head('Try it · roots to equation','Pick the roots r and s')+chipRow(['a = 1','a = 2','a = −1'],0,'data-wa')
    +`<div class="wf" id="vf"></div><svg viewBox="0 0 320 230" role="img" aria-label="Parabola through the chosen roots with its vertex"></svg>`
    +`<div class="wsl-l"><span>r = <b data-lr></b></span></div><input class="wsl" data-s="r" type="range" min="-6" max="6" step="0.5" value="${R}" aria-label="root r">`
    +`<div class="wsl-l"><span>s = <b data-ls></b></span></div><input class="wsl" data-s="s" type="range" min="-6" max="6" step="0.5" value="${S}" aria-label="root s">`
    +`<div class="wr"><div><small>b</small><b data-r="b"></b></div><div><small>c</small><b data-r="c"></b></div><div class="l"><small>sum −b/a</small><b data-r="s"></b></div><div class="r"><small>product c/a</small><b data-r="p"></b></div><div><small>vertex x</small><b data-r="v"></b></div></div><div class="wv"></div>`;
  el.addEventListener('input',e=>{const s=e.target.dataset&&e.target.dataset.s;if(s==='r'){R=+e.target.value;draw()}else if(s==='s'){S=+e.target.value;draw()}});
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.wa===undefined)return;A=[1,2,-1][+b.dataset.wa];el.querySelectorAll('[data-wa]').forEach(n=>n.classList.toggle('on',n===b));draw()});
  draw();
};

/* ---------- latihan: persamaan kuadrat ---------- */
W.qpractice=mkPractice([
  {q:'x^2-7x+12=0',ans:[3,4],ansTex:'x=3\\ \\text{or}\\ x=4',hint:'Find two numbers with product 12 and sum −7. Then the roots are the opposites of those numbers.',sol:['We need $p+q=-7$ and $pq=12$. That gives $p=-3$ and $q=-4$.','So $x^2-7x+12=(x-3)(x-4)=0$.','Set each factor to 0: $x=3$ or $x=4$.'],bad:{'-4,-3':'The roots are the **opposites** of $p$ and $q$. Check by putting your numbers in.'}},
  {q:'2x^2+5x-3=0',ans:[-3,0.5],ansTex:'x=-3\\ \\text{or}\\ x=\\dfrac12',hint:'Try the formula. First find $D=b^2-4ac$ with $a=2$, $b=5$, $c=-3$.',sol:['$D=5^2-4(2)(-3)=25+24=49$, so $\\sqrt D=7$.','$x=\\dfrac{-5\\pm7}{4}$.','$x=\\dfrac{2}{4}=\\dfrac12$ or $x=\\dfrac{-12}{4}=-3$.'],bad:{'-0.5,3':'The signs are flipped. Remember $-b=-5$, not $5$.','-3':'There are two roots here. Use the $\\pm$ to get both.'}},
  {q:'(x-4)^2=25',ans:[-1,9],ansTex:'x=9\\ \\text{or}\\ x=-1',hint:'Take the square root of both sides. Do not forget the $\\pm$.',sol:['Take square roots: $x-4=\\pm5$.','$x-4=5$ gives $x=9$.','$x-4=-5$ gives $x=-1$.'],bad:{'9':'The negative square root also works: $x-4=-5$.','-9,1':'Add 4 to both sides: $x=4\\pm5$.'}},
  {q:'x^2-6x+9=0',ans:[3],ansTex:'x=3',hint:'Notice that $x^2-6x+9$ is a perfect square. What is $D$?',sol:['$x^2-6x+9=(x-3)^2$.','$(x-3)^2=0$ means $x-3=0$.','Check: $D=36-36=0$, so there is exactly one root.'],bad:{'-3':'Check the sign: $(−3)^2−6(−3)+9=36$, not 0.'}},
  {q:'x^2+x+3=0',ans:[],ansTex:'\\text{no real roots}',hint:'Calculate $D=b^2-4ac$. Is it positive, zero or negative?',sol:['$a=1$, $b=1$, $c=3$.','$D=1^2-4(1)(3)=1-12=-11$.','$D<0$, so there are no real roots.'],okMsg:'The discriminant is negative, so the curve never meets the x-axis.'},
],{sub:'Type the roots, separated by commas',lab:'x = ',fmt:'Type numbers separated by commas, like <b>2, 5</b>. If there is no real root, type <b>none</b>.',
  count:(p,v)=>p.ans.length?`This equation has ${p.ans.length} real ${p.ans.length>1?'roots':'root'}, but you gave ${v.length}. Check the discriminant.`:'Calculate D = b² − 4ac first. If D < 0 there is no real root, and you can type none.'});

/* ---------- alat 5: x makin besar ---------- */
const BIG=[
  {name:'3x²+1 over x²−5',tex:'\\dfrac{3x^2+1}{x^2-5}',f:x=>(3*x*x+1)/(x*x-5),L:3,xmin:3,ylo:1,yhi:7},
  {name:'5x+2 over x²+1',tex:'\\dfrac{5x+2}{x^2+1}',f:x=>(5*x+2)/(x*x+1),L:0,xmin:1,ylo:-1,yhi:6},
  {name:'2x³+1 over x²+4',tex:'\\dfrac{2x^3+1}{x^2+4}',f:x=>(2*x**3+1)/(x*x+4),L:null,xmin:1,ylo:0,yhi:null},
  {name:'√(x²+x) − x',tex:'\\sqrt{x^2+x}-x',f:x=>Math.sqrt(x*x+x)-x,L:0.5,xmin:1,ylo:0,yhi:1},
];
W.bigx=el=>{
  let pi=0,k=1.2;const P0=()=>BIG[pi];
  const draw=()=>{const p=P0(),x=Math.pow(10,k),X=Math.max(8,x*1.25),fx=p.f(x);
    let y0=p.ylo,y1=p.yhi;if(y1===null){y1=p.f(X)*1.1}
    const P=plot(320,230,p.xmin,X,y0,y1);
    el.querySelector('svg').innerHTML=P.axes()+(p.L!==null?`<line x1="38" x2="310" y1="${P.sy(p.L)}" y2="${P.sy(p.L)}" stroke="${C.cy}" stroke-dasharray="5 4" stroke-opacity=".8"/><text x="306" y="${P.sy(p.L)-5}" text-anchor="end" fill="${C.cy}" font-size="10.5" font-family="JetBrains Mono,monospace">y = ${p.L}</text>`:'')
      +`<path d="${P.path(p.f,p.xmin,X,260)}" fill="none" stroke="${C.vi}" stroke-width="2.4"/>`+(isFinite(fx)?dot(P,x,clampY(P,fx),C.mg,6.5):'');
    el.querySelector('[data-r=x]').textContent=nf(x);el.querySelector('[data-r=f]').textContent=nf(fx);
    el.querySelector('[data-r=g]').textContent=p.L===null?'grows':nf(Math.abs(fx-p.L));
    const v=el.querySelector('.wv');
    if(p.L===null){v.className='wv no';v.innerHTML='The values keep growing as x grows. There is <b>no finite limit</b>.'}
    else{v.className='wv ok';v.innerHTML=`As x gets huge, f(x) settles at <b>${p.L}</b>. The curve hugs the line y = ${p.L}.`}
  };
  const build=()=>{const p=P0();
    el.innerHTML=head('Try it · make x huge','Slide x up to 1,000,000')
      +`<div class="wc">${BIG.map((q,i)=>`<button data-wp="${i}" class="${i===pi?'on':''}">${E(q.name)}</button>`).join('')}</div><div class="wf" id="bg-f"></div>`
      +`<svg viewBox="0 0 320 230" role="img" aria-label="Graph that zooms out as x grows"></svg>`
      +`<input class="wsl" type="range" min="1" max="6" step="0.01" value="${k}" aria-label="Size of x"><div class="wsl-l"><span>x = 10</span><span>zoom out</span><span>x = 1,000,000</span></div>`
      +`<div class="wr"><div><small>x</small><b data-r="x"></b></div><div><small>f(x)</small><b data-r="f"></b></div><div><small>distance to limit</small><b data-r="g"></b></div></div><div class="wv"></div>`;
    texTo(el.querySelector('#bg-f'),p.tex);draw()};
  el.addEventListener('input',e=>{if(e.target.classList.contains('wsl')){k=+e.target.value;draw()}});
  el.addEventListener('click',e=>{const b=e.target.closest('button[data-wp]');if(!b)return;pi=+b.dataset.wp;build()});
  build();
};

/* ---------- alat 6: lingkaran satuan ---------- */
W.trig=el=>{
  let th=0.9;
  const draw=()=>{const s=Math.sin(th),c=Math.cos(th),t=Math.tan(th),R=150,ox=30,oy=190,X=a=>ox+a*R,Y=a=>oy-a*R,tc=Math.min(t,1.08);
    const svg=el.querySelector('svg');
    svg.innerHTML=`<path d="M ${X(0)} ${Y(0)} L ${X(1)} ${Y(0)} A ${R} ${R} 0 0 0 ${X(0)} ${Y(1)} Z" fill="rgba(139,92,246,.05)" stroke="rgba(255,255,255,.18)"/>`
      +`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(0)}" stroke="rgba(255,255,255,.3)"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(c)}" y2="${Y(s)}" stroke="rgba(255,255,255,.55)"/>`
      +`<line x1="${X(1)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(tc)}" stroke="#e879f9" stroke-width="3.4" stroke-linecap="round"/>${t>1.08?`<path d="M ${X(1)-5} ${Y(1.08)+7} L ${X(1)} ${Y(1.08)} L ${X(1)+5} ${Y(1.08)+7}" fill="none" stroke="#e879f9" stroke-width="2.4"/>`:''}`
      +`<line x1="${X(c)}" y1="${Y(0)}" x2="${X(c)}" y2="${Y(s)}" stroke="${C.cy}" stroke-width="3.4" stroke-linecap="round"/>`
      +`<path d="M ${X(1)} ${Y(0)} A ${R} ${R} 0 0 0 ${X(c)} ${Y(s)}" fill="none" stroke="${C.vi}" stroke-width="3.4" stroke-linecap="round"/>`+dot({sx:X,sy:Y},c,s,'#fff',5);
    el.querySelector('[data-r=s]').textContent=nf(s);el.querySelector('[data-r=a]').textContent=nf(th);el.querySelector('[data-r=t]').textContent=nf(t);
    el.querySelector('[data-r=q]').textContent=nf(s/th);el.querySelector('[data-r=h]').textContent=nf((1-c)/(th*th));
    el.querySelector('.wv').innerHTML=`sin x &lt; x &lt; tan x holds: <b>${nf(s)} &lt; ${nf(th)} &lt; ${nf(t)}</b>. As x shrinks, the three lengths become almost equal, so <b>sin x ÷ x</b> gets close to 1.`;
    el.querySelector('.wsl').value=th;
  };
  el.innerHTML=head('Try it · shrink the angle','x is in radians')
    +`<div class="wlg"><span><i style="background:${C.cy}"></i>sin x (height)</span><span><i style="background:${C.vi}"></i>x (arc)</span><span><i style="background:#e879f9"></i>tan x (tangent)</span></div><svg viewBox="0 0 320 230" role="img" aria-label="Unit circle with the lengths sin x, x and tan x for a small angle"></svg>`
    +`<input class="wsl" type="range" min="0.01" max="1.5" step="0.01" value="${th}" aria-label="Angle x in radians"><div class="wsl-l"><span>x = 0.01</span><span>angle</span><span>x = 1.5</span></div>`
    +`<div class="wc"><button class="wbt" data-wh="1">Halve the angle</button><button class="wbt" data-wh="0">Reset</button></div>`
    +`<div class="wr"><div><small>x</small><b data-r="a"></b></div><div><small>sin x</small><b data-r="s"></b></div><div><small>tan x</small><b data-r="t"></b></div><div><small>sin x ÷ x</small><b data-r="q"></b></div><div><small>(1 − cos x) ÷ x²</small><b data-r="h"></b></div></div><div class="wv"></div>`
    +`<div class="wp" style="margin-top:14px"><div class="pk">Check the pattern sin(ax) ÷ (bx)</div><div class="wi"><label>a =<input id="ta" value="5" inputmode="decimal" aria-label="a"></label><label>b =<input id="tb" value="3" inputmode="decimal" aria-label="b"></label></div><div class="wv" id="tr"></div></div>`;
  const pat=()=>{const a=parseFloat(el.querySelector('#ta').value),b=parseFloat(el.querySelector('#tb').value),o=el.querySelector('#tr');
    if(!isFinite(a)||!isFinite(b)||b===0){o.className='wv am';o.textContent='Type two numbers (b cannot be 0).';return}
    const x=0.001,v=Math.sin(a*x)/(b*x),n=mmExpr.nice(a/b);o.className='wv ok';
    o.innerHTML=`At x = 0.001: sin(${nf(a)}x) ÷ (${nf(b)}x) = <b>${nf(Math.round(v*1e6)/1e6)}</b>. The pattern says the limit is a ÷ b = <b>${nf(Math.round(a/b*1e6)/1e6)}</b>${n&&n.includes('/')?' ('+n+')':''}.`};
  el.addEventListener('input',e=>{if(e.target.classList.contains('wsl')){th=+e.target.value;draw()}else if(e.target.id==='ta'||e.target.id==='tb')pat()});
  el.addEventListener('click',e=>{const b=e.target.closest('button[data-wh]');if(!b)return;th=b.dataset.wh==='1'?Math.max(0.001,th/2):0.9;draw()});
  draw();pat();
};

/* ========== Faktorisasi: alat interaktif ========== */
const FPINK=C.mg,FBLUE=C.bl,FAMB=C.am;
const xp=(p)=>p===0?'x':p>0?'x+'+p:'x−'+(-p);
const xt=(p)=>p===0?'x':p>0?'x+'+p:'x-'+(-p);
const lin=(a,b)=>(a===1?'x':a===-1?'-x':a+'x')+(b>0?'+'+b:b<0?'-'+(-b):'');
const two=(v,c)=>`<div class="fx2"><div class="fxv">${v}</div><div class="fxc">${c}</div></div>`;
const slider=(k,label,min,max,val)=>`<div class="wsl-l"><span>${label} = <b data-l${k}></b></span></div><input class="wsl" data-s="${k}" type="range" min="${min}" max="${max}" step="1" value="${val}" aria-label="${label}">`;

/* F1: model luas (x+p)(x+q) */
W.farea=el=>{
  let p=2,q=3;const X=4;
  const rc=(x,y,w,h,fill,txt,tc)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="rgba(255,255,255,.45)" stroke-width="1"/>`+(txt&&w>=24&&h>=20?`<text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle" font-size="14" font-weight="700" fill="${tc||'#fff'}" font-family="Plus Jakarta Sans,system-ui,sans-serif">${txt}</text>`:'');
  const draw=()=>{const u=Math.min(270/(X+p),190/(X+q)),W0=(X+p)*u,H0=(X+q)*u,ox=(320-W0)/2,oy=(230-H0)/2+8,a=X*u;
    el.querySelector('svg').innerHTML=rc(ox,oy,a,a,FPINK,'x²')+rc(ox+a,oy,p*u,a,FBLUE,p+'x')+rc(ox,oy+a,a,q*u,FBLUE,q+'x')+rc(ox+a,oy+a,p*u,q*u,FAMB,String(p*q),'#2a1d00')
      +`<text x="${ox+W0/2}" y="${oy-7}" text-anchor="middle" font-size="12" fill="#d5d8f7" font-family="JetBrains Mono,monospace">x + ${p}</text><text x="${ox-8}" y="${oy+H0/2}" text-anchor="middle" font-size="12" fill="#d5d8f7" font-family="JetBrains Mono,monospace" transform="rotate(-90 ${ox-8} ${oy+H0/2})">x + ${q}</text>`;
    el.querySelector('[data-lp]').textContent=p;el.querySelector('[data-lq]').textContent=q;
    el.querySelector('[data-r=s]').textContent=p+q;el.querySelector('[data-r=m]').textContent=p*q;
    el.querySelector('.wv').innerHTML=`The two blue strips together are ${p}x + ${q}x = <b>${p+q}x</b>. The amber corner is ${p} × ${q} = <b>${p*q}</b>.`;
    texTo(el.querySelector('#faf'),`(x+${p})(x+${q})=x^2+${p+q}x+${p*q}`)};
  el.innerHTML=head('Try it · a product is an area','Change the two sides')+`<div class="wf" id="faf"></div>`
    +two(`<svg viewBox="0 0 320 230" role="img" aria-label="Rectangle with sides x plus p and x plus q cut into four pieces"></svg><div class="wlg"><span><i class="sw" style="background:${FPINK}"></i>x²</span><span><i class="sw" style="background:${FBLUE}"></i>the two strips</span><span><i class="sw" style="background:${FAMB}"></i>corner p × q</span></div>`,
      slider('p','p',1,6,p)+slider('q','q',1,6,q)+`<div class="wr"><div><small>middle term p + q</small><b data-r="s"></b></div><div><small>last term p × q</small><b data-r="m"></b></div></div><div class="wv"></div>`);
  el.addEventListener('input',e=>{const s=e.target.dataset&&e.target.dataset.s;if(s==='p')p=+e.target.value;else if(s==='q')q=+e.target.value;else return;draw()});
  draw();
};

/* F2: faktor persekutuan terbesar. [suku, pilihan [label, angka, pangkat x]] */
const GCF=[
  {t:[[6,2],[9,1]],o:[[3,0],[1,1],[3,1],[6,1]]},
  {t:[[8,3],[-12,2]],o:[[4,0],[2,2],[4,2],[8,2]]},
  {t:[[5,2],[5,1]],o:[[5,0],[1,1],[5,1],[5,2]]},
  {t:[[10,3],[15,2],[-20,1]],o:[[5,1],[10,1],[5,2],[1,1]]},
];
const mono=(c,d)=>{const x=d===0?'':d===1?'x':'x^'+d;return (x&&c===1)?x:(x&&c===-1)?'-'+x:c+x};
const poly=list=>list.map((t,i)=>{const s=mono(t[0],t[1]);return i&&s[0]!=='-'?'+'+s:s}).join('');
W.fgcf=el=>{
  let ei=0,pick=-1;
  const build=()=>{const g=GCF[ei];
    el.innerHTML=head('Try it · take out a factor','Which one is the greatest?')+chipRow(['Example 1','Example 2','Example 3','Example 4'],ei,'data-wp')+`<div class="wf" id="gf"></div>`
      +`<div class="wc" role="group" aria-label="Factor to take out">${g.o.map((o,i)=>`<button data-wg="${i}" class="${i===pick?'on':''}" aria-pressed="${i===pick}">${E(o[1]===0?String(o[0]):(o[0]===1?'':o[0])+(o[1]===1?'x':'x²'))}</button>`).join('')}</div><div id="go"></div>`;
    texTo(el.querySelector('#gf'),poly(g.t));
    const out=el.querySelector('#go');
    if(pick<0){out.innerHTML='<div class="wv am">Choose a factor above.</div>';return}
    const [k,d]=g.o[pick],fits=g.t.every(t=>t[0]%k===0&&t[1]>=d);
    if(!fits){out.innerHTML=`<div class="wv no">Not every term can be divided by ${E((k===1&&d?'':k)+(d===1?'x':d===2?'x²':''))}. A common factor must divide <b>all</b> terms.</div>`;return}
    const rest=g.t.map(t=>[t[0]/k,t[1]-d]),gc=rest.map(t=>Math.abs(t[0])).reduce((a,b)=>{while(b)[a,b]=[b,a%b];return a}),low=Math.min(...rest.map(t=>t[1])),best=gc===1&&low===0;
    out.innerHTML=`<div class="wf" id="gr"></div><div class="wv ${best?'ok':'am'}">${best?'<b>Greatest common factor.</b> Nothing else can be taken out of the bracket.':'<b>Allowed, but not the greatest.</b> The terms inside still share a factor.'}</div>`;
    texTo(out.querySelector('#gr'),`${poly(g.t)}=${mono(k,d)}(${poly(rest)})`)};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.wp!==undefined){ei=+b.dataset.wp;pick=-1;return build()}
    if(b.dataset.wg!==undefined){pick=+b.dataset.wg;build();const n=el.querySelector(`[data-wg="${pick}"]`);if(n)n.focus({preventScroll:true})}});
  build();
};

/* F3: metode kotak */
const BX=[[5,6],[-7,12],[2,-15],[-3,-10]];
W.fbox=el=>{
  let ei=0,p=1,q=1;
  const draw=()=>{const [b,c]=BX[ei],s=p+q,m=p*q,okS=s===b,okM=m===c;
    const term=(k)=>k===0?'0':k===1?'x':k===-1?'−x':(k<0?'−'+(-k):k)+'x';
    el.querySelector('[data-b]').innerHTML=`<div class="fh"></div><div class="fh">x</div><div class="fh">${p<0?'−'+(-p):'+'+p}</div><div class="fh">x</div><div style="background:${FPINK}">x²</div><div style="background:${FBLUE}">${term(p)}</div><div class="fh">${q<0?'−'+(-q):'+'+q}</div><div style="background:${FBLUE}">${term(q)}</div><div class="fam">${m<0?'−'+(-m):m}</div>`;
    el.querySelector('[data-lp]').textContent=p;el.querySelector('[data-lq]').textContent=q;
    const rs=el.querySelector('[data-r=s]'),rm=el.querySelector('[data-r=m]');rs.textContent=s;rm.textContent=m;rs.style.color=okS?'#5be6d2':'#ff7497';rm.style.color=okM?'#5be6d2':'#ff7497';
    const v=el.querySelector('.wv');
    if(okS&&okM){v.className='wv ok';v.innerHTML=`<b>Match.</b> $${qpoly(1,b,c)}=(${xt(p)})(${xt(q)})$`;rich2(v)}
    else{v.className='wv no';v.textContent=okM?'The product is right. Now the sum must match too: try another pair with the same product.':okS?'The sum is right, but the product is not.':'Start with the product: which pairs multiply to '+c+'?'}};
  const build=()=>{const [b,c]=BX[ei];
    el.innerHTML=head('Try it · fill the box','Make the sum and the product match')+chipRow(BX.map(z=>'x²'+(z[0]<0?'−':'+')+Math.abs(z[0])+'x'+(z[1]<0?'−':'+')+Math.abs(z[1])),ei,'data-wp')+`<div class="wf" id="bxf"></div>`
      +two(`<div class="fbx" data-b aria-label="Box of the four pieces of the product"></div>`,
        slider('p','p',-8,8,p)+slider('q','q',-8,8,q)+`<div class="wr"><div><small>p + q (need ${b})</small><b data-r="s"></b></div><div><small>p × q (need ${c})</small><b data-r="m"></b></div></div><div class="wv" aria-live="polite"></div>`);
    texTo(el.querySelector('#bxf'),qpoly(1,b,c)+'=(x+p)(x+q)');draw()};
  el.addEventListener('input',e=>{const s=e.target.dataset&&e.target.dataset.s;if(s==='p')p=+e.target.value;else if(s==='q')q=+e.target.value;else return;draw()});
  el.addEventListener('click',e=>{const t=e.target.closest('button[data-wp]');if(t){ei=+t.dataset.wp;p=1;q=1;build()}});
  build();
};

/* F4: tebak tanda. [b,c,p,q] */
const SG=[[7,10,2,5],[-9,14,-2,-7],[3,-18,6,-3],[-4,-21,3,-7],[-11,24,-3,-8],[5,-14,7,-2]];
const SGO=['Both positive','Both negative','Different, larger is positive','Different, larger is negative'];
W.fsign=el=>{
  let i=0,pick=-1;
  const build=()=>{const [b,c,p,q]=SG[i],right=c>0?(b>0?0:1):(b>0?2:3);
    el.innerHTML=head('Try it · read the signs',`Question ${i+1} of ${SG.length}`)+`<div class="wf" id="sgf"></div><div class="wc" role="group" aria-label="Signs of p and q">${SGO.map((t,k)=>`<button data-wg="${k}" class="${k===pick?'on':''}" aria-pressed="${k===pick}">${t}</button>`).join('')}</div><div id="so" aria-live="polite"></div><div class="wc" style="margin-top:12px"><button class="wbt p" data-nx="1">Next expression</button></div>`;
    texTo(el.querySelector('#sgf'),qpoly(1,b,c));
    const o=el.querySelector('#so');
    if(pick<0){o.innerHTML='<div class="wv am">What signs will p and q have?</div>';return}
    if(pick!==right){o.innerHTML=`<div class="wv no">Look at c first: it is <b>${c>0?'positive':'negative'}</b>, so the signs are <b>${c>0?'the same':'different'}</b>. Then look at b.</div>`;return}
    o.innerHTML=`<div class="wv ok"><b>Right.</b> $p=${p}$ and $q=${q}$, so $${qpoly(1,b,c)}=(${xt(p)})(${xt(q)})$</div>`;rich2(o)};
  el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
    if(t.dataset.wg!==undefined){pick=+t.dataset.wg;build();const n=el.querySelector(`[data-wg="${pick}"]`);if(n)n.focus({preventScroll:true})}
    else if(t.dataset.nx!==undefined){i=(i+1)%SG.length;pick=-1;build()}});
  build();
};

/* F5: metode ac. [a,b,c, m,n, pilihan pasangan] ; hasil (g x + h)(k x + l) */
const AC=[
  {a:2,b:7,c:3,m:1,n:6,f:[[2,1],[1,3]],o:[[2,3],[1,6],[3,4]]},
  {a:3,b:-10,c:8,m:-6,n:-4,f:[[1,-2],[3,-4]],o:[[-3,-8],[-6,-4],[-2,-12]]},
  {a:6,b:7,c:2,m:3,n:4,f:[[2,1],[3,2]],o:[[2,6],[1,12],[3,4]]},
  {a:4,b:4,c:-3,m:-2,n:6,f:[[2,-1],[2,3]],o:[[-2,6],[-3,4],[1,3]]},
];
W.fac=el=>{
  let ei=0,pick=-1;
  const build=()=>{const z=AC[ei],ac=z.a*z.c;
    el.innerHTML=head('Try it · split the middle term','Choose the pair')+chipRow(AC.map(y=>(y.a+'x²'+(y.b<0?'−':'+')+Math.abs(y.b)+'x'+(y.c<0?'−':'+')+Math.abs(y.c))),ei,'data-wp')+`<div class="wf" id="acf"></div>`
      +`<div class="wr"><div><small>product a × c</small><b>${ac}</b></div><div><small>sum b</small><b>${z.b}</b></div></div><div class="wc" style="margin-top:10px" role="group" aria-label="Pairs">${z.o.map((o,i)=>`<button data-wg="${i}" class="${i===pick?'on':''}" aria-pressed="${i===pick}">${o[0]} and ${o[1]}</button>`).join('')}</div><div id="ao" aria-live="polite"></div>`;
    texTo(el.querySelector('#acf'),qpoly(z.a,z.b,z.c));
    const o=el.querySelector('#ao');
    if(pick<0){o.innerHTML='<div class="wv am">Which pair has that product and that sum?</div>';return}
    const [m,n]=z.o[pick],okM=m*n===ac,okS=m+n===z.b;
    if(!(okM&&okS)){o.innerHTML=`<div class="wv no">${m} × ${n} = <b>${m*n}</b> and ${m} + ${n} = <b>${m+n}</b>. We need product ${ac} and sum ${z.b}.</div>`;return}
    const [[g,h],[k,l]]=z.f,sg=v=>v<0?'-'+(-v):'+'+v,
      /* kelompok: k x (g x + h) + l (g x + h) */
      L=[`${qpoly(z.a,z.b,z.c)}`,`=${z.a}x^2${sg(k*h)}x${sg(l*g)}x${sg(z.c)}`,`=${k===1?'x':k+'x'}(${lin(g,h)})${sg(l)}(${lin(g,h)})`,`=(${lin(g,h)})(${lin(k,l)})`];
    o.innerHTML=`<ol class="lsteps" style="margin-top:12px">${['Start','Split the middle term','Group and take out factors','Take out the shared bracket'].map((t,i)=>`<li><span class="ln">${i+1}</span><span class="lt"><small class="fsm">${t}</small><span data-a="${i}"></span></span></li>`).join('')}</ol>`;
    L.forEach((t,i)=>{o.querySelector(`[data-a="${i}"]`).textContent='$'+t+'$'});rich2(o)};
  el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
    if(t.dataset.wp!==undefined){ei=+t.dataset.wp;pick=-1;return build()}
    if(t.dataset.wg!==undefined){pick=+t.dataset.wg;build();const n=el.querySelector(`[data-wg="${pick}"]`);if(n)n.focus({preventScroll:true})}});
  build();
};

/* F6: selisih kuadrat, potong dan susun ulang */
W.fdsq=el=>{
  let a=7,b=3,moved=false;
  const r=(x,y,w,h,f,extra)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="rgba(255,255,255,.45)" ${extra||''}/>`;
  const tx=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="12" fill="#d5d8f7" font-family="JetBrains Mono,monospace">${s}</text>`;
  const draw=()=>{const u=Math.min(270/(a+b),180/a),d=a-b,oy=28;let s='';
    if(!moved){const ox=(320-a*u)/2;s=r(ox,oy,a*u,d*u,FPINK)+r(ox,oy+d*u,d*u,b*u,FBLUE)+r(ox+d*u,oy+d*u,b*u,b*u,'none','stroke-dasharray="5 4" stroke="'+FAMB+'"')
      +tx(ox+a*u/2,oy-9,'a = '+a)+tx(ox+d*u+b*u/2,oy+d*u+b*u/2+4,'b²')}
    else{const ox=(320-(a+b)*u)/2;s=r(ox,oy,a*u,d*u,FPINK)+r(ox+a*u,oy,b*u,d*u,FBLUE)+tx(ox+(a+b)*u/2,oy-9,'a + b = '+(a+b))+tx(ox+(a+b)*u/2,oy+d*u+18,'height a − b = '+d)}
    el.querySelector('svg').innerHTML=s;
    el.querySelector('[data-la]').textContent=a;el.querySelector('[data-lb]').textContent=b;
    el.querySelector('[data-mv]').textContent=moved?'Put the pieces back':'Rearrange the pieces';
    el.querySelector('.wv').innerHTML=moved?`One rectangle: (a − b)(a + b) = ${d} × ${a+b} = <b>${d*(a+b)}</b>.`:`Big square minus small square: a² − b² = ${a*a} − ${b*b} = <b>${a*a-b*b}</b>.`;
    texTo(el.querySelector('#dsf'),`${a}^2-${b}^2=(${a}-${b})(${a}+${b})`)};
  el.innerHTML=head('Try it · cut and rearrange','Change a and b, then move the piece')+`<div class="wf" id="dsf"></div>`
    +two(`<svg viewBox="0 0 320 230" role="img" aria-label="A square with a smaller square removed, which can be rearranged into a rectangle"></svg><div class="wlg"><span><i class="sw" style="background:${FPINK}"></i>top piece</span><span><i class="sw" style="background:${FBLUE}"></i>side piece</span><span><i class="sw" style="background:${FAMB}"></i>removed square</span></div>`,
      slider('a','a',5,9,a)+slider('b','b',1,4,b)+`<div class="wc"><button class="wbt p" data-mv="1"></button></div><div class="wv" aria-live="polite"></div>`);
  el.addEventListener('input',e=>{const s=e.target.dataset&&e.target.dataset.s;if(s==='a')a=+e.target.value;else if(s==='b')b=+e.target.value;else return;draw()});
  el.addEventListener('click',e=>{if(e.target.closest('button[data-mv]')){moved=!moved;draw()}});
  draw();
};

/* F7: latihan memfaktorkan. Jawaban harus berupa perkalian, setara, dan tidak bisa difaktorkan lagi. */
const gcd2=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a};
function checkFactored(input,target){
  const s=String(input).toLowerCase().replace(/\s+/g,'').replace(/−|–/g,'-').replace(/²/g,'^2').replace(/³/g,'^3').replace(/×|·/g,'*');
  const f=mmExpr.compile(s).f,g=mmExpr.compile(target).f;
  if(![-2.5,-1,0.5,2,3,4.5].every(x=>Math.abs(f(x)-g(x))<1e-7*Math.max(1,Math.abs(g(x)))))return 'wrong';
  let depth=0,groups=[],start=-1;
  for(let i=0;i<s.length;i++){const ch=s[i];
    if(ch==='('){if(!depth)start=i+1;depth++}
    else if(ch===')'){depth--;if(!depth)groups.push(s.slice(start,i))}
    else if(!depth&&(ch==='+'||(ch==='-'&&i>0&&s[i-1]!=='^')))return 'sum';
  }
  if(!groups.length)return 'sum';
  for(const t of groups){const h=mmExpr.compile(t).f,c=h(0),a=(h(1)+h(-1))/2-c,b=(h(1)-h(-1))/2,cs=[a,b,c].map(v=>Math.round(v*1e6)/1e6);
    if(cs.every(Number.isInteger)&&cs.reduce(gcd2,0)>1)return 'common';
    if(cs[0]){const D=cs[1]*cs[1]-4*cs[0]*cs[2];if(D>=0&&Number.isInteger(Math.sqrt(D)))return 'more'}
  }
  return 'ok';
}
const FP=[
  {q:'x^2+7x+12',e:'x^2+7x+12',a:'(x+3)(x+4)',hint:'Two numbers with product 12 and sum 7.',sol:['$3\\cdot 4=12$ and $3+4=7$.','So $x^2+7x+12=(x+3)(x+4)$.']},
  {q:'x^2-2x-15',e:'x^2-2x-15',a:'(x-5)(x+3)',hint:'The product is negative, so the signs differ.',sol:['We need product $-15$ and sum $-2$.','The pair is $-5$ and $3$.']},
  {q:'3x^2+12x',e:'3x^2+12x',a:'3x(x+4)',hint:'Start with the common factor.',sol:['Both terms share $3x$.','$3x^2+12x=3x(x+4)$.']},
  {q:'2x^2-18',e:'2x^2-18',a:'2(x-3)(x+3)',hint:'Take out the common factor, then look at what is left.',sol:['$2x^2-18=2(x^2-9)$.','$x^2-9$ is a difference of squares.']},
  {q:'x^2-10x+25',e:'x^2-10x+25',a:'(x-5)^2',hint:'Is it a perfect square?',sol:['$x^2$ and $25$ are squares, and $2\\cdot x\\cdot 5=10x$.','The middle sign is minus.']},
  {q:'6x^2+7x+2',e:'6x^2+7x+2',a:'(2x+1)(3x+2)',hint:'Use the ac method with product 12 and sum 7.',sol:['The pair is $3$ and $4$: $6x^2+3x+4x+2$.','Group: $3x(2x+1)+2(2x+1)$.']},
];
const FPMSG={wrong:'<b>Not yet.</b> Expand your answer: it does not give the same expression.',sum:'That has the same value, but it is still a sum. Write it as a <b>product</b>, using brackets.',common:'<b>Almost.</b> A bracket still has a common number factor. Take it out too.',more:'<b>Almost.</b> One bracket can still be factored.',ok:'<b>Correct.</b> Factored completely.',bad:'Type it like <b>(x+1)(x+2)</b>. Use ^ for a power.'};
W.fpractice=el=>{
  const st=FP.map(()=>({val:'',res:null,hint:false,sol:false}));
  const draw=()=>{
    el.innerHTML=head('Your turn','Factor each expression completely')+`<div class="fpg">${FP.map((p,i)=>`<div class="wp"><div class="pk">Problem ${i+1}</div><div class="pq" data-q="${i}"></div>
      <div class="wi"><label>= <input data-in="${i}" value="${E(st[i].val)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Factored form for problem ${i+1}"></label><button class="wbt p" data-ck="${i}">Check</button></div>
      <div class="wc"><button class="wbt" data-hn="${i}">${st[i].hint?'Hide hint':'Hint'}</button><button class="wbt" data-sl="${i}">${st[i].sol?'Hide solution':'Show solution'}</button></div>
      <div aria-live="polite">${st[i].res?`<div class="wv ${st[i].res==='ok'?'ok':st[i].res==='wrong'?'no':'am'}">${FPMSG[st[i].res]}</div>`:''}</div>
      ${st[i].hint?`<div class="wv am">${inl(p.hint)}</div>`:''}
      ${st[i].sol?`<ol class="lsteps" style="margin-top:10px">${p.sol.map((x,k)=>`<li><span class="ln">${k+1}</span><span class="lt">${inl(x)}</span></li>`).join('')}</ol><div class="lans"><span>Answer</span><div data-at="${i}"></div></div>`:''}</div>`).join('')}</div>`;
    FP.forEach((p,i)=>{el.querySelector(`[data-q="${i}"]`).textContent='$$'+p.q+'$$';const a=el.querySelector(`[data-at="${i}"]`);if(a)a.textContent='$$'+p.a+'$$'});rich2(el)};
  const check=i=>{const v=st[i].val;try{st[i].res=checkFactored(v,FP[i].e)}catch(e){st[i].res='bad'}draw()};
  el.addEventListener('input',e=>{const d=e.target.dataset;if(d&&d.in!==undefined)st[+d.in].val=e.target.value});
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.ck!==undefined)return check(+d.ck);
    if(d.hn!==undefined){st[+d.hn].hint=!st[+d.hn].hint;return draw()}
    if(d.sl!==undefined){st[+d.sl].sol=!st[+d.sl].sol;return draw()}});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.in!==undefined)check(+e.target.dataset.in)});
  draw();
};

/* ========== Aljabar Dasar: alat interaktif ========== */
const sgn=v=>v<0?'−'+(-v):String(v);
const lx=(a,b)=>{const t=a?(a===1?'x':a===-1?'−x':sgn(a)+'x'):'';return t?(b?t+(b<0?' − ':' + ')+Math.abs(b):t):sgn(b)};
const tex=(a,b)=>lx(a,b).replace(/−/g,'-');

/* A1: substitusi. [tex, fungsi, langkah] */
const AV=[
  {n:'3x + 2',t:'3x+2',f:x=>3*x+2,s:x=>`3(${x})+2=${3*x}+2=${3*x+2}`},
  {n:'10 − 2x',t:'10-2x',f:x=>10-2*x,s:x=>`10-2(${x})=10${x<0?'+'+(-2*x):'-'+2*x}=${10-2*x}`},
  {n:'x² + 1',t:'x^2+1',f:x=>x*x+1,s:x=>`(${x})^2+1=${x*x}+1=${x*x+1}`},
  {n:'4(x − 1)',t:'4(x-1)',f:x=>4*(x-1),s:x=>`4(${x}-1)=4(${x-1})=${4*(x-1)}`},
];
W.aval=el=>{
  let ei=0,x=2;
  const draw=()=>{const z=AV[ei];
    el.querySelector('[data-lx]').textContent=sgn(x);
    el.querySelector('[data-r=x]').textContent=sgn(x);el.querySelector('[data-r=v]').textContent=sgn(z.f(x));
    texTo(el.querySelector('#avs'),z.s(x))};
  const build=()=>{el.innerHTML=head('Try it · put a number in','Choose an expression, then slide x')+chipRow(AV.map(z=>z.n),ei,'data-wp')+`<div class="wf" id="avf"></div>`
      +slider('x','x',-6,6,x)+`<div class="wr"><div><small>number in</small><b data-r="x"></b></div><div><small>value out</small><b data-r="v"></b></div></div><div class="wf" id="avs" aria-live="polite"></div>`;
    texTo(el.querySelector('#avf'),AV[ei].t);draw()};
  el.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.s==='x'){x=+e.target.value;draw()}});
  el.addEventListener('click',e=>{const b=e.target.closest('button[data-wp]');if(b){ei=+b.dataset.wp;build()}});
  build();
};

/* A2: ubin suku sejenis: (a x + b) + (c x + d) */
W.aterms=el=>{
  const v={a:4,b:3,c:-1,d:5};
  const tiles=(n,cls)=>Array.from({length:Math.abs(n)},()=>`<i class="atl ${cls}${n<0?' neg':''}">${n<0?'−':''}${cls==='ax'?'x':'1'}</i>`).join('');
  const draw=()=>{const A=v.a+v.c,B=v.b+v.d;
    for(const k in v)el.querySelector(`[data-l${k}]`).textContent=sgn(v[k]);
    el.querySelector('[data-g1]').innerHTML=tiles(v.a,'ax')+tiles(v.b,'a1')||'<span class="mut">nothing</span>';
    el.querySelector('[data-g2]').innerHTML=tiles(v.c,'ax')+tiles(v.d,'a1')||'<span class="mut">nothing</span>';
    texTo(el.querySelector('#atf'),`(${tex(v.a,v.b)})+(${tex(v.c,v.d)})=${tex(A,B)}`);
    const zx=Math.min(Math.abs(v.a),Math.abs(v.c))*(v.a*v.c<0),z1=Math.min(Math.abs(v.b),Math.abs(v.d))*(v.b*v.d<0);
    el.querySelector('.wv').innerHTML=`x tiles: ${sgn(v.a)} and ${sgn(v.c)} give <b>${sgn(A)}</b>. Unit tiles: ${sgn(v.b)} and ${sgn(v.d)} give <b>${sgn(B)}</b>.${zx||z1?' A tile and its negative cancel to zero.':''}`};
  el.innerHTML=head('Try it · collect like terms','Set the two groups')+`<div class="wf" id="atf"></div>`
    +two(`<div class="atg"><small class="fsm">first group</small><div data-g1></div></div><div class="atg"><small class="fsm">second group</small><div data-g2></div></div><div class="wlg"><span><i class="sw" style="background:${FPINK}"></i>x tile</span><span><i class="sw" style="background:${FBLUE}"></i>unit tile</span><span><i class="sw" style="background:transparent;border:2px dashed #d5d8f7"></i>dashed = negative</span></div>`,
      slider('a','x tiles, group 1',-5,5,v.a)+slider('b','units, group 1',-5,5,v.b)+slider('c','x tiles, group 2',-5,5,v.c)+slider('d','units, group 2',-5,5,v.d)+`<div class="wv" aria-live="polite"></div>`);
  el.addEventListener('input',e=>{const s=e.target.dataset&&e.target.dataset.s;if(s in v){v[s]=+e.target.value;draw()}});
  draw();
};

/* A3: distributif k(x + c) */
W.aexpand=el=>{
  let k=3,c=4;
  const draw=()=>{const m=k*c;
    el.querySelector('[data-lk]').textContent=sgn(k);el.querySelector('[data-lc]').textContent=sgn(c);
    el.querySelector('[data-b]').innerHTML=`<div class="fh">×</div><div class="fh">x</div><div class="fh">${c<0?'−'+(-c):'+'+c}</div><div class="fh">${sgn(k)}</div><div style="background:${FPINK}">${k?lx(k,0):'0'}</div><div style="background:${FBLUE}">${sgn(m)}</div>`;
    texTo(el.querySelector('#aef'),`${k}(${tex(1,c)})=${tex(k,m)}`);
    const o=el.querySelector('.wv');
    o.innerHTML=k<0?`The multiplier is negative, so <b>both signs flip</b>: ${sgn(k)} × x = ${lx(k,0)} and ${sgn(k)} × ${sgn(c)} = ${sgn(m)}.`:`${sgn(k)} multiplies <b>both</b> pieces: ${sgn(k)} × x and ${sgn(k)} × ${sgn(c)}.`};
  el.innerHTML=head('Try it · one number, every term','Change the multiplier and the bracket')+`<div class="wf" id="aef"></div>`
    +two(`<div class="fbx abx" data-b aria-label="The two products inside the bracket"></div>`,slider('k','multiplier',-5,5,k)+slider('c','number in the bracket',-6,6,c)+`<div class="wv" aria-live="polite"></div>`);
  el.addEventListener('input',e=>{const s=e.target.dataset&&e.target.dataset.s;if(s==='k')k=+e.target.value;else if(s==='c')c=+e.target.value;else return;draw()});
  draw();
};

/* A4: timbangan. a x + b = c. Langkah: [operasi, angka] */
const BAL=[
  {a:3,b:2,c:14,o:[['−',2],['÷',3],['+',2]]},
  {a:2,b:-5,c:9,o:[['+',5],['÷',2],['−',5]]},
  {a:4,b:6,c:-2,o:[['−',6],['÷',4],['+',6]]},
  {a:5,b:-3,c:17,o:[['+',3],['÷',5],['−',3]]},
];
W.abalance=el=>{
  let ei=0,s,log,msg;
  const reset=()=>{const z=BAL[ei];s={a:z.a,b:z.b,c:z.c};log=[tex(z.a,z.b)+'='+z.c];msg=null};
  const build=()=>{const z=BAL[ei],done=s.a===1&&s.b===0;
    const pan=(x,t,col)=>`<rect x="${x-62}" y="62" width="124" height="44" rx="10" fill="${col}"/><text x="${x}" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" font-family="Plus Jakarta Sans,system-ui,sans-serif">${t}</text><line x1="${x-62}" x2="${x+62}" y1="110" y2="110" stroke="#d5d8f7" stroke-width="3" stroke-linecap="round"/><line x1="${x}" x2="${x}" y1="110" y2="124" stroke="#d5d8f7" stroke-width="3"/>`;
    el.innerHTML=head('Try it · keep the balance','Get x alone')+chipRow(BAL.map(y=>lx(y.a,y.b)+' = '+sgn(y.c)),ei,'data-wp')
      +two(`<svg viewBox="0 46 320 130" role="img" aria-label="Balance scale: ${E(lx(s.a,s.b))} equals ${s.c}">${pan(82,lx(s.a,s.b),FPINK)}${pan(238,sgn(s.c),FBLUE)}<line x1="82" x2="238" y1="125" y2="125" stroke="#d5d8f7" stroke-width="4" stroke-linecap="round"/><path d="M160 125 L144 164 L176 164 Z" fill="${FAMB}"/><text x="160" y="90" text-anchor="middle" font-size="22" font-weight="700" fill="#d5d8f7">=</text></svg>`,
        `<small class="fsm" style="margin-bottom:6px">apply to both sides</small><div class="wc" role="group" aria-label="Operation on both sides">${z.o.map((o,i)=>`<button data-wg="${i}" ${done?'disabled':''}>${o[0]} ${o[1]}</button>`).join('')}<button data-rs="1">Start again</button></div><div aria-live="polite">${done?`<div class="wv ok"><b>Solved:</b> x = ${sgn(s.c)}. Check: ${z.a}(${sgn(s.c)}) ${z.b<0?'−':'+'} ${Math.abs(z.b)} = ${sgn(z.c)}.</div>`:`<div class="wv ${msg?'no':'am'}">${msg||'Which move brings x closer to being alone?'}</div>`}</div>`)
      +`<div class="wf" id="abl"></div>`;
    texTo(el.querySelector('#abl'),log.join('\\;\\Rightarrow\\;'))};
  const move=i=>{const [op,n]=BAL[ei].o[i];msg=null;
    if(op==='÷'){if(s.b!==0){msg='Allowed, but it creates fractions. Remove the number beside x first.';return build()}s={a:s.a/n,b:0,c:s.c/n}}
    else{const d=op==='+'?n:-n;if(Math.abs(s.b+d)>Math.abs(s.b)){msg=`That keeps the scale level, but moves away from x alone. Undo ${s.b<0?'− '+(-s.b):'+ '+s.b} instead.`;return build()}s={a:s.a,b:s.b+d,c:s.c+d}}
    log.push(tex(s.a,s.b)+'='+s.c);build()};
  el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
    if(t.dataset.wp!==undefined){ei=+t.dataset.wp;reset();return build()}
    if(t.dataset.rs!==undefined){reset();return build()}
    if(t.dataset.wg!==undefined){const i=+t.dataset.wg;move(i);const n=el.querySelector(`[data-wg="${i}"]:not([disabled])`)||el.querySelector('[data-rs]');n.focus({preventScroll:true})}});
  reset();build();
};

/* A5: persamaan panjang, baris demi baris [keterangan, tex] */
const AS=[
  {n:'x on both sides',l:[['Start','5(x+2)=3x+16'],['Expand the bracket','5x+10=3x+16'],['Subtract 3x from both sides','2x+10=16'],['Subtract 10 from both sides','2x=6'],['Divide both sides by 2','x=3']]},
  {n:'two fractions',l:[['Start','\\dfrac{x+3}{2}=\\dfrac{x-1}{3}'],['Multiply both sides by 6','3(x+3)=2(x-1)'],['Expand','3x+9=2x-2'],['Subtract 2x from both sides','x+9=-2'],['Subtract 9 from both sides','x=-11']]},
  {n:'minus before a bracket',l:[['Start','5-2(x-3)=3x-4(1-x)'],['Expand, watching the signs','5-2x+6=3x-4+4x'],['Collect each side','11-2x=7x-4'],['Add 2x to both sides','11=9x-4'],['Add 4 to both sides','15=9x'],['Divide by 9 and simplify','x=\\dfrac{5}{3}']]},
  {n:'no solution',l:[['Start','2(x+1)=2x+5'],['Expand','2x+2=2x+5'],['Subtract 2x: this is false, so no number works','2=5']]},
];
W.asteps=el=>{
  let ei=0,k=1;
  const build=()=>{const z=AS[ei],end=k>=z.l.length;
    el.innerHTML=head('Try it · one line at a time','Guess the move, then reveal it')+chipRow(AS.map(y=>y.n),ei,'data-wp')
      +`<ol class="lsteps" aria-live="polite" style="margin-top:12px">${z.l.slice(0,k).map((r,i)=>`<li><span class="ln">${i+1}</span><span class="lt"><small class="fsm">${r[0]}</small><span data-a="${i}"></span></span></li>`).join('')}</ol><div class="wc"><button class="wbt p" data-nx="1">${end?'Start again':'Show the next line'}</button></div>`;
    z.l.slice(0,k).forEach((r,i)=>{el.querySelector(`[data-a="${i}"]`).textContent='$'+r[1]+'$'});rich2(el)};
  el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
    if(t.dataset.wp!==undefined){ei=+t.dataset.wp;k=1;return build()}
    if(t.dataset.nx!==undefined){k=k>=AS[ei].l.length?1:k+1;build();el.querySelector('[data-nx]').focus({preventScroll:true})}});
  build();
};

/* A6: soal cerita: pilih persamaan yang benar */
const AW=[
  {q:'Maya has x stickers. Ben has 5 more than twice as many. Together they have 38. How many does Maya have?',o:['x + (2x + 5) = 38','x + 2(x + 5) = 38','2x + 5 = 38'],r:0,w:['','2(x + 5) doubles the 5 as well. Ben has twice Maya’s number, then 5 more.','That counts only Ben. The 38 is both of them together.'],s:'3x+5=38\\;\\Rightarrow\\;3x=33\\;\\Rightarrow\\;x=11',a:'Maya has 11 stickers and Ben has 27.'},
  {q:'A theatre sold 40 tickets for 245 dollars. Adult tickets cost 8 dollars and child tickets 5 dollars. How many adult tickets x were sold?',o:['8x + 5x = 245','8x + 5(40 − x) = 245','8x + 5(x − 40) = 245'],r:1,w:['That gives adults and children the same count x. The children are the rest of the 40.','','x − 40 is negative here. The number of child tickets is 40 − x.'],s:'8x+200-5x=245\\;\\Rightarrow\\;3x=45\\;\\Rightarrow\\;x=15',a:'15 adult tickets and 25 child tickets.'},
  {q:'A taxi charges 4 dollars to start and 2 dollars per kilometre. A ride costs 18 dollars. How far is it, in x km?',o:['4x + 2 = 18','(4 + 2)x = 18','4 + 2x = 18'],r:2,w:['The 4 is paid once. The 2 is the part that repeats for each kilometre.','That charges the start fee again on every kilometre.',''],s:'2x=14\\;\\Rightarrow\\;x=7',a:'The ride is 7 km.'},
];
W.aword=el=>{
  let i=0,pick=-1;
  const build=()=>{const z=AW[i];
    el.innerHTML=head('Try it · choose the equation',`Story ${i+1} of ${AW.length}`)+`<p class="aws">${E(z.q)}</p><div class="wc awo" role="group" aria-label="Equations">${z.o.map((t,k)=>`<button data-wg="${k}" class="${k===pick?'on':''}" aria-pressed="${k===pick}">${E(t)}</button>`).join('')}</div><div id="awr" aria-live="polite"></div><div class="wc" style="margin-top:12px"><button class="wbt p" data-nx="1">Next story</button></div>`;
    const o=el.querySelector('#awr');
    if(pick<0){o.innerHTML='<div class="wv am">Which equation says what the story says?</div>';return}
    if(pick!==z.r){o.innerHTML=`<div class="wv no">${E(z.w[pick])}</div>`;return}
    o.innerHTML=`<div class="wf" id="aws"></div><div class="wv ok"><b>Right.</b> ${E(z.a)}</div>`;texTo(o.querySelector('#aws'),z.s)};
  el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
    if(t.dataset.wg!==undefined){pick=+t.dataset.wg;build();el.querySelector(`[data-wg="${pick}"]`).focus({preventScroll:true})}
    else if(t.dataset.nx!==undefined){i=(i+1)%AW.length;pick=-1;build();el.querySelector('[data-nx]').focus({preventScroll:true})}});
  build();
};

/* A7: latihan. kind 'simp' = ekspresi sudah sederhana; 'solve' = nilai x */
function checkAlgebra(input,p){
  let s=String(input).toLowerCase().replace(/\s+/g,'').replace(/−|–/g,'-');
  if(p.kind==='solve'){s=s.replace(/^x=/,'');if(!s||s.includes('x'))throw new Error('number');const v=mmExpr.compile(s).f(0);return Math.abs(v-p.v)<=5e-4?'ok':'wrong'}
  const f=mmExpr.compile(s).f,g=mmExpr.compile(p.e).f;
  if(![-2.5,-1,0,0.5,2,3].every(x=>Math.abs(f(x)-g(x))<1e-7*Math.max(1,Math.abs(g(x)))))return 'wrong';
  const terms=s.replace(/^[+-]/,'').split(/[+-]/);
  if(s.includes('(')||terms.filter(t=>t.includes('x')).length>1||terms.filter(t=>!t.includes('x')).length>1)return 'long';
  return 'ok';
}
const AP=[
  {kind:'simp',q:'7x-2+3x+9',e:'10x+7',a:'10x+7',ask:'Simplify',hint:'Collect the x terms, then the numbers.',sol:['$7x+3x=10x$.','$-2+9=7$.']},
  {kind:'simp',q:'3(2x-5)-2(x-4)',e:'4x-7',a:'4x-7',ask:'Expand and simplify',hint:'The second multiplier is −2, so both of its signs matter.',sol:['$3(2x-5)=6x-15$ and $-2(x-4)=-2x+8$.','Collect: $4x-7$.']},
  {kind:'solve',q:'4x+9=1',v:-2,a:'x=-2',ask:'Solve',hint:'Remove the 9 first.',sol:['Subtract $9$: $4x=-8$.','Divide by $4$: $x=-2$.']},
  {kind:'solve',q:'6(x-1)=2x+10',v:4,a:'x=4',ask:'Solve',hint:'Expand, then bring the x terms together.',sol:['$6x-6=2x+10$.','$4x=16$, so $x=4$.']},
  {kind:'solve',q:'\\dfrac{x}{3}-2=\\dfrac{x}{5}',v:15,a:'x=15',ask:'Solve',hint:'Multiply every term by 15.',sol:['$5x-30=3x$.','$2x=30$, so $x=15$.']},
  {kind:'solve',q:'3x-4=20',text:'Three times a number, minus 4, is 20. What is the number?',v:8,a:'x=8',ask:'Word problem',hint:'Write it as an equation in x first.',sol:['$3x-4=20$.','$3x=24$, so $x=8$.']},
];
const APMSG={ok:'<b>Correct.</b> Nice work.',wrong:'<b>Not yet.</b> Check the signs, or open the hint.',long:'That has the right value, but it can still be tidied. Remove brackets and combine like terms.',bad:'Type it like <b>4x-7</b>.',num:'Type a number, like <b>-2</b> or <b>5/3</b>.'};
W.apractice=el=>{
  const st=AP.map(()=>({val:'',res:null,hint:false,sol:false}));
  const draw=()=>{
    el.innerHTML=head('Your turn','Simplify or solve')+`<div class="fpg">${AP.map((p,i)=>`<div class="wp"><div class="pk">Problem ${i+1} · ${E(p.ask)}</div>${p.text?`<p class="aws">${E(p.text)}</p>`:`<div class="pq" data-q="${i}"></div>`}
      <div class="wi"><label>${p.kind==='solve'?'x =':'='} <input data-in="${i}" value="${E(st[i].val)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Answer to problem ${i+1}"></label><button class="wbt p" data-ck="${i}">Check</button></div>
      <div class="wc"><button class="wbt" data-hn="${i}">${st[i].hint?'Hide hint':'Hint'}</button><button class="wbt" data-sl="${i}">${st[i].sol?'Hide solution':'Show solution'}</button></div>
      <div aria-live="polite">${st[i].res?`<div class="wv ${st[i].res==='ok'?'ok':st[i].res==='wrong'?'no':'am'}">${APMSG[st[i].res]}</div>`:''}</div>
      ${st[i].hint?`<div class="wv am">${inl(p.hint)}</div>`:''}
      ${st[i].sol?`<ol class="lsteps" style="margin-top:10px">${p.sol.map((x,k)=>`<li><span class="ln">${k+1}</span><span class="lt">${inl(x)}</span></li>`).join('')}</ol><div class="lans"><span>Answer</span><div data-at="${i}"></div></div>`:''}</div>`).join('')}</div>`;
    AP.forEach((p,i)=>{const q=el.querySelector(`[data-q="${i}"]`);if(q)q.textContent='$$'+p.q+'$$';const a=el.querySelector(`[data-at="${i}"]`);if(a)a.textContent='$$'+p.a+'$$'});rich2(el)};
  const check=i=>{try{st[i].res=checkAlgebra(st[i].val,AP[i])}catch(e){st[i].res=AP[i].kind==='solve'?'num':'bad'}draw()};
  el.addEventListener('input',e=>{const d=e.target.dataset;if(d&&d.in!==undefined)st[+d.in].val=e.target.value});
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.ck!==undefined)return check(+d.ck);
    if(d.hn!==undefined){st[+d.hn].hint=!st[+d.hn].hint;return draw()}
    if(d.sl!==undefined){st[+d.sl].sol=!st[+d.sl].sol;return draw()}});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.in!==undefined)check(+e.target.dataset.in)});
  draw();
};

/* ---------- halaman bacaan ---------- */
let IDX=null,RD=null;
const index=async()=>IDX||(IDX=await api('/readings').catch(()=>({})));
const book=async c=>{if(RD&&RD.concept===c&&RD.data)return RD.data;return api('/reading/'+encodeURIComponent(c))};
const lbIcon={x:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',v:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'};
function block(b){
  switch(b.type){
    case 'p':return `<p>${inl(b.t)}</p>`;
    case 'h':return `<h3 class="lh">${inl(b.t)}</h3>`;
    case 'list':return `<ul class="lrules">${b.items.map(i=>`<li><span>${inl(i)}</span></li>`).join('')}</ul>`;
    case 'ol':return `<ol class="lsteps">${b.items.map((s,i)=>`<li><span class="ln">${i+1}</span><span class="lt">${inl(s)}</span></li>`).join('')}</ol>`;
    case 'widget':return `<div class="rdw" data-w="${E(b.id)}"></div>`;
    case 'example':return `<div class="lex">${b.tag?`<span class="ltag">${E(b.tag)}</span>`:''}<div class="lq">${E(b.q)}</div><ol class="lsteps">${b.steps.map((s,i)=>`<li><span class="ln">${i+1}</span><span class="lt">${inl(s)}</span></li>`).join('')}</ol><div class="lans"><span>Answer</span><div>${E(b.a)}</div></div></div>`;
    case 'mistake':return `<div class="lm"><div class="lb"><i class="lbi">${lbIcon.x}</i><span>${inl(b.bad)}</span></div><div class="lg"><i class="lgi">${lbIcon.v}</i><span>${inl(b.good)}</span></div></div>`;
    case 'why':return `<div class="rdwhy"><b>${E(b.title||'Why this works')}</b>${b.blocks.map(block).join('')}</div>`;
    case 'takeaway':return `<div class="rdtk"><b>Key takeaways</b>${b.blocks.map(block).join('')}</div>`;
  }
  return '';
}

const TESTI='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.6v12.8a1 1 0 0 0 1.52.85l10.2-6.4a1 1 0 0 0 0-1.7L9.52 4.75A1 1 0 0 0 8 5.6z"/></svg>';
const FLAGI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>';
async function topicTest(btn){
  if(!RD)return;const c=RD.concept;if(btn)btn.disabled=true;saveY();
  try{jdel(RK);S.goal='mastery';S.topics=[c];S.start={mode:'topic',topics:[c]};
    await api('/goal',{student_id:SID,goal_type:'mastery',topics:[c],study_minutes:S.plan?S.plan.minutes:20,study_days:S.plan?S.plan.days:14,exam:S.exam||''});
    return window.startTest()}
  catch(e){alert('Something went wrong ('+e.message+'). Please try again.');if(btn)btn.disabled=false}
}
function readingScreen(){
  if(!RD||!RD.data){const s=jget(RK);if(s&&s.concept)return openReading(s.concept);return window.goalScreen&&window.goalScreen()}
  const d=RD.data,n=d.pages.length,i=Math.max(0,Math.min(n-1,RD.page)),pg=d.pages[i],last=i===n-1;RD.page=i;
  jset(RK,{concept:RD.concept,page:i});const y0=RD.y||0;RD.y=0;posSet(RD.concept,i,y0);
  const nav=()=>`${i?`<button class="btn ghost" data-rdp="1">Back</button>`:''}<button class="btn" ${last?'data-rdtest="1"':'data-rdn="1"'}>${last?'Start topic test':'Next'}</button>`;
  show(`<div class="rdpage"><div class="row rdtop"><button class="x" id="rdx" aria-label="Exit lesson" title="Exit lesson">✕</button><span class="rdc">${E(d.title)} · ${i+1} of ${n}</span><span class="rdacts"><button class="x rptb" id="rdrep" aria-label="Report a problem with this lesson" title="Report a problem">${FLAGI}</button><button class="x rdtest" id="rdtest" aria-label="Go to the topic test" title="Topic test">${TESTI}</button></span></div>
    <div class="rdseg" role="tablist" aria-label="Pages">${d.pages.map((p,k)=>`<button class="${k<i?'d':k===i?'c':''}" data-rdj="${k}" role="tab" aria-selected="${k===i}" aria-label="Page ${k+1}: ${E(p.title)}"></button>`).join('')}</div>
    <div class="rdkick">Page ${i+1} · about ${pg.minutes} min</div><h1 class="rdh">${E(pg.title)}</h1>
    <div class="les rdbody">${pg.blocks.map(block).join('')}</div>
    <div class="rdend">${nav()}</div></div>`);
  app.querySelectorAll('.rdw[data-w]').forEach(el=>{const f=W[el.dataset.w];if(f){try{f(el)}catch(e){el.textContent='This interactive part could not load.'}}});
  rich2(app);window.scrollTo(0,y0);
  if(y0>0){HOLD=Date.now()+800;const want=y0;[80,250,600].forEach(ms=>setTimeout(()=>{if(document.querySelector('.rdpage')&&RD&&RD.page===i&&Math.abs(scrollY-want)<=3||(document.querySelector('.rdpage')&&RD&&RD.page===i&&scrollY<=3))window.scrollTo(0,want)},ms))}
}
window.readingScreen=readingScreen;
async function openReading(c,page){
  try{show('<p class="mut" style="margin-top:28px;text-align:center">Opening the lesson…</p>');const data=await book(c);
    const sv=posGet(c)||{},pg=(typeof page==='number')?page:(sv.page||0),yy=(typeof page==='number')?0:(sv.y||0);
    S.goal='mastery';S.topics=[c];RD={concept:c,data,page:Math.min(pg,data.pages.length-1),y:yy};S.cur={n:'readingScreen',fh:false};readingScreen()}
  catch(e){jdel(RK);S.goal='mastery';alert('This lesson could not be loaded. Please try again.');window.goalScreen&&window.goalScreen()}
}
window.openReading=openReading;
const goPage=n=>{RD.page=n;RD.y=0;readingScreen()};
let HOLD=0;
/* Header tidak sticky: untuk menekan X, user menggulir ke atas. Zona paling atas (< 160px) dianggap "sedang menuju header",
   jadi tidak menimpa posisi baca terakhir pada halaman yang sama. */
const saveY=()=>{if(!(RD&&RD.data&&document.querySelector('.rdpage'))||Date.now()<HOLD)return;
  const q=posGet(RD.concept);if(scrollY<160&&q&&q.page===RD.page&&q.y>=160)return;posSet(RD.concept,RD.page,scrollY)};
let sT=0;addEventListener('scroll',()=>{if(!sT)sT=setTimeout(()=>{sT=0;saveY()},250)},{passive:true});
addEventListener('pagehide',saveY);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveY()});
/* tanya dulu sebelum pindah ke tes: dua tombol sama besar, seperti bar di Master a topic */
function askTest(){const o=document.getElementById('ov');if(!o)return;
  o.innerHTML='<div class="pov still" id="pbk"><div class="pcard" id="rdask"><b style="font-size:1.1rem">Ready for the topic test?</b><p class="mut" style="margin:10px 0 18px">You can keep reading. Your place in the lesson is saved.</p><div class="acts" style="margin:0"><button class="btn ghost" id="rdcont">Continue reading</button><button class="btn" id="rdgo">Start topic test</button></div></div></div>'}
const closeAsk=()=>{const o=document.getElementById('ov');if(o)o.innerHTML=''};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#rdask button');if(!b)return;e.stopImmediatePropagation();
  if(b.id==='rdcont')return closeAsk();
  if(b.id==='rdgo'){closeAsk();return topicTest(null)}},true);

/* ---------- klik ---------- */
app.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(b.id==='rdopen'){e.stopImmediatePropagation();return openReading(S.topics[0])}
  if(!document.querySelector('.rdpage')||!RD)return;
  if(b.dataset.rdn!==undefined){e.stopImmediatePropagation();return goPage(RD.page+1)}
  if(b.dataset.rdp!==undefined){e.stopImmediatePropagation();return goPage(RD.page-1)}
  if(b.dataset.rdj!==undefined){e.stopImmediatePropagation();return goPage(+b.dataset.rdj)}
  if(b.id==='rdx'){e.stopImmediatePropagation();saveY();jdel(RK);S.goal='mastery';return window.goalScreen()}
  if(b.id==='rdtest'){e.stopImmediatePropagation();return askTest()}
  if(b.dataset.rdtest!==undefined){e.stopImmediatePropagation();return topicTest(b)}
  if(b.id==='rdrep'){e.stopImmediatePropagation();return window.openReport&&window.openReport({kind:'lesson',ref:RD.concept+'#'+(RD.page+1),ctx:{screen:'reading',concept:RD.concept,page:RD.page+1,title:RD.data.pages[RD.page].title}})}
},true);

/* ---------- pintu masuk dari "Master a topic" + pulih saat refresh ---------- */
const _g=window.goalScreen;let booted=false;
const decorate=async()=>{
  if(S.goal!=='mastery'||!document.getElementById('gobar'))return;const ix=await index();
  if(S.goal!=='mastery'||!document.getElementById('gobar'))return;
  app.querySelectorAll('[data-t]').forEach(c=>{if(ix[c.dataset.t]&&!c.querySelector('.rdtag')){const t=document.createElement('span');t.className='rec rdtag';t.textContent='Full lesson';c.classList.add('rdhas');c.appendChild(t)}});
  sync();
};
const sync=()=>{const bar0=document.getElementById('gobar');if(!bar0)return;const k=S.topics&&S.topics[0],has=!!(IDX&&k&&IDX[k]&&S.goal==='mastery'),b=document.getElementById('rdopen');
  if(has&&!b){const x=document.createElement('button');x.className='btn ghost';x.id='rdopen';x.textContent=posLabel(k);bar0.insertBefore(x,bar0.firstChild)}
  else if(!has&&b)b.remove();else if(b)b.textContent=posLabel(k)};
window.goalScreen=function(){
  if(!booted){booted=true;const s=jget(RK);if(s&&s.concept&&!jget('mm_exa')){openReading(s.concept);return}}
  const r=_g.apply(this,arguments);decorate();return r;
};
app.addEventListener('click',()=>{setTimeout(sync,0)},true);
app.addEventListener('input',e=>{if(e.target&&e.target.id==='tq')setTimeout(decorate,0)});
})();
/* END app24.js */
