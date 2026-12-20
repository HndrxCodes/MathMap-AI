/* app24.js: materi bacaan lengkap per topik (mulai dari Limits) dengan alat interaktif.
   Isi datang dari /api/reading/<topik> (ditulis dan diverifikasi manusia). Tombol bawah muncul saat scroll dan
   benar-benar turun keluar layar setelah scroll berhenti. Halaman terakhir membuka latihan. */
(()=>{
const RK='mm_rd';
const NS='http://www.w3.org/2000/svg';
const jget=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const jdel=k=>{try{localStorage.removeItem(k)}catch(e){}};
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
.rdtop{align-items:center}.rdtop .rdc{font:600 12px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.08em;color:var(--mut);text-transform:uppercase}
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
.rdw .wh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px;font:600 11px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.09em;text-transform:uppercase;color:#c4b5fd}
.rdw .wh span:last-child{color:var(--mut);font-weight:500;letter-spacing:.04em;text-transform:none}
.rdw svg{display:block;width:100%;height:auto;touch-action:pan-y;border-radius:12px;background:#07070d}
.rdw .wf{margin:2px 0 10px;color:#f3f3fc;font-size:1.02rem;overflow-x:auto;overflow-y:hidden}
.wc{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.wc button,.wbt{font:600 13px var(--fh,'Plus Jakarta Sans',system-ui,sans-serif);color:#d5d8f7;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:8px 14px;cursor:pointer;transition:transform .12s,background .2s,border-color .2s}
.wc button:active,.wbt:active{transform:scale(.96)}
.wc button.on{color:#fff;border-color:rgba(255,255,255,.5);background:linear-gradient(135deg,rgba(61,107,255,.55),rgba(139,92,246,.5) 55%,rgba(209,75,255,.5))}
.wbt.p{color:#fff;border-color:transparent;background:linear-gradient(135deg,var(--bl),var(--mg))}
.wbt:disabled{opacity:.4;cursor:default}
.wr{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 4px}
.wr>div{flex:1 1 100px;padding:9px 11px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);min-width:0}
.wr small{display:block;font:500 10.5px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.05em;color:var(--mut);text-transform:uppercase}
.wr b{display:block;margin-top:2px;font:600 15px 'JetBrains Mono',ui-monospace,monospace;color:#fff;overflow-wrap:anywhere}
.wr .l b{color:var(--cy)}.wr .r b{color:#e879f9}
.wv{margin:10px 0 0;padding:10px 12px;border-radius:12px;font-size:.95rem;line-height:1.5;color:#e8ebf7;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1)}
.wv.ok{background:rgba(31,201,178,.08);border-color:rgba(31,201,178,.4)}.wv.no{background:rgba(243,58,106,.08);border-color:rgba(243,58,106,.4)}.wv.am{background:rgba(251,191,36,.07);border-color:rgba(251,191,36,.38)}
.wsl{display:block;width:100%;margin:6px 0 10px;accent-color:#8b5cf6;height:30px;background:none}
.wsl::-webkit-slider-runnable-track{height:6px;border-radius:4px;background:linear-gradient(90deg,var(--bl),var(--vi) 55%,var(--mg))}
.wsl::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-8px;border-radius:50%;border:2px solid #fff;background:#0b0b14;box-shadow:0 0 14px rgba(139,92,246,.8)}
.wsl::-moz-range-track{height:6px;border-radius:4px;background:linear-gradient(90deg,var(--bl),var(--vi) 55%,var(--mg))}
.wsl::-moz-range-thumb{width:18px;height:18px;border-radius:50%;border:2px solid #fff;background:#0b0b14}
.wsl-l{display:flex;justify-content:space-between;font:500 11px 'JetBrains Mono',ui-monospace,monospace;color:var(--mut)}
.wt{width:100%;border-collapse:collapse;margin:8px 0 2px;font:500 13px 'JetBrains Mono',ui-monospace,monospace}
.wt th{padding:5px 8px;text-align:left;color:var(--mut);font-weight:500;border-bottom:1px solid rgba(255,255,255,.1)}.wt td{padding:5px 8px;border-bottom:1px solid rgba(255,255,255,.05);color:#e8ebf7}
.wt td:first-child{color:var(--mut)}
.wi{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 10px}
.wi label{display:flex;align-items:center;gap:6px;flex:1 1 150px;min-width:0;font:600 12px 'JetBrains Mono',ui-monospace,monospace;color:var(--mut)}
.wi input{flex:1;min-width:0;min-height:42px;padding:0 12px;border-radius:12px;border:1px solid #2a2a40;background:#0f0f18;color:#fff;font:500 16px 'JetBrains Mono',ui-monospace,monospace;outline:none}
.wi input:focus{border-color:rgba(139,92,246,.6)}
.wlg{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0 0 8px;font:500 12px 'JetBrains Mono',ui-monospace,monospace;color:#d5d8f7}.wlg i{display:inline-block;width:14px;height:4px;border-radius:2px;margin-right:6px;vertical-align:middle}
.wp{padding:12px 0;border-top:1px solid rgba(255,255,255,.08)}.wp:first-of-type{border-top:0;padding-top:2px}
.wp .pq{overflow-x:auto;overflow-y:hidden;margin:0 0 6px;color:#f3f3fc}
.wp .pk{font:600 11px 'JetBrains Mono',ui-monospace,monospace;color:#c4b5fd;letter-spacing:.08em;text-transform:uppercase}
.rdend{display:flex;gap:10px;margin:30px 0 0}.rdend .btn{flex:1 1 0;min-width:0}.rdend .btn.ghost:not(:only-child){flex:0 0 38%}
.rdbar{transform:translate3d(0,calc((1 - var(--bp,0)) * 115%),0);will-change:transform;pointer-events:none}
.rdbar.act{pointer-events:auto}
.rdbar .btn{white-space:nowrap}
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

/* ---------- alat 4: coba sendiri ---------- */
const PRAC=[
  {q:'\\lim_{x\\to 4}\\dfrac{x^2-16}{x-4}',ans:8,hint:'Substituting gives 0/0. Factor the top as a difference of squares.',sol:['Factor: $x^2-16=(x-4)(x+4)$.','Cancel $(x-4)$: we get $x+4$.','Substitute $x=4$: $4+4=8$.'],bad:{0:'0/0 is not the answer. Simplify first.',16:'It looks like you substituted only in the top. Factor first.'}},
  {q:'\\lim_{x\\to 2}\\dfrac{x^2-5x+6}{x-2}',ans:-1,hint:'Factor the top into two brackets. One of them is (x − 2).',sol:['Factor: $x^2-5x+6=(x-2)(x-3)$.','Cancel $(x-2)$: we get $x-3$.','Substitute $x=2$: $2-3=-1$.'],bad:{0:'0/0 is not the answer. Factor and cancel first.'}},
  {q:'\\lim_{x\\to 0}\\dfrac{\\sqrt{x+9}-3}{x}',ans:1/6,hint:'There is a square root. Multiply the top and the bottom by $\\sqrt{x+9}+3$.',sol:['Multiply by the conjugate: the top becomes $(x+9)-9=x$.','Cancel $x$: we get $\\dfrac{1}{\\sqrt{x+9}+3}$.','Substitute $x=0$: $\\dfrac{1}{3+3}=\\dfrac16$.'],bad:{0:'0/0 is not the answer. Use the conjugate.'}},
  {q:'\\lim_{x\\to -1}\\dfrac{x^3+1}{x+1}',ans:3,hint:'Use $a^3+b^3=(a+b)(a^2-ab+b^2)$ with $a=x$ and $b=1$.',sol:['Factor: $x^3+1=(x+1)(x^2-x+1)$.','Cancel $(x+1)$: we get $x^2-x+1$.','Substitute $x=-1$: $1+1+1=3$.'],bad:{0:'0/0 is not the answer. Factor with the sum of cubes.'}},
];
W.practice=el=>{
  const st=PRAC.map(()=>({sol:false,hint:false,res:null}));
  const draw=()=>{
    el.querySelectorAll('[data-in]').forEach(inp=>{st[+inp.dataset.in].val=inp.value});
    el.innerHTML=head('Your turn','Type the limit, then check')+PRAC.map((p,i)=>`<div class="wp" data-i="${i}"><div class="pk">Problem ${i+1}</div><div class="pq" data-q="${i}"></div>
      <div class="wi"><label>= <input data-in="${i}" value="${E(st[i].val||'')}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text" aria-label="Answer to problem ${i+1}"></label><button class="wbt p" data-ck="${i}">Check</button></div>
      <div class="wc"><button class="wbt" data-hn="${i}">${st[i].hint?'Hide hint':'Hint'}</button><button class="wbt" data-sl="${i}">${st[i].sol?'Hide solution':'Show solution'}</button></div>
      ${st[i].res?`<div class="wv ${st[i].res.ok?'ok':'no'}">${st[i].res.msg}</div>`:''}
      ${st[i].hint?`<div class="wv am" data-ht="${i}">${inl(p.hint)}</div>`:''}
      ${st[i].sol?`<ol class="lsteps" style="margin-top:10px">${p.sol.map((s,k)=>`<li><span class="ln">${k+1}</span><span class="lt">${inl(s)}</span></li>`).join('')}</ol><div class="lans"><span>Answer</span><div>$$${p.q}=${p.ans===1/6?'\\dfrac16':p.ans}$$</div></div>`:''}</div>`).join('');
    PRAC.forEach((p,i)=>{const q=el.querySelector(`[data-q="${i}"]`);if(q){q.textContent='$$'+p.q+'$$'}});rich2(el);
  };
  const check=i=>{const inp=el.querySelector(`[data-in="${i}"]`),p=PRAC[i];st[i].val=inp.value;let v;
    try{v=mmExpr.compile(inp.value).f(0);if(!isFinite(v))throw 0}catch(e){st[i].res={ok:false,msg:'Please type a number, like <b>8</b> or <b>1/6</b>.'};return draw()}
    const tol=Number.isInteger(p.ans)?1e-9:5e-4;
    if(Math.abs(v-p.ans)<=tol)st[i].res={ok:true,msg:'<b>Correct.</b> '+(p.ans===1/6?'Nice work. The conjugate removed the root.':'Nice work.')};
    else st[i].res={ok:false,msg:'<b>Not yet.</b> '+(p.bad[v]!==undefined?p.bad[v]:'Check your steps, or open the hint.')};
    draw()};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.ck!==undefined)return check(+d.ck);
    if(d.hn!==undefined){const i=+d.hn;st[i].val=el.querySelector(`[data-in="${i}"]`).value;st[i].hint=!st[i].hint;return draw()}
    if(d.sl!==undefined){const i=+d.sl;st[i].val=el.querySelector(`[data-in="${i}"]`).value;st[i].sol=!st[i].sol;return draw()}});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.in!==undefined)check(+e.target.dataset.in)});
  draw();
};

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

/* tombol bawah: ditarik masuk oleh scroll, lalu benar-benar turun keluar layar setelah scroll berhenti */
const REACH=110,EXIT_DELAY=700,EXIT_MS=800;
const BM={cur:0,target:0,raf:0,idle:0,exit:null,lastY:0,still:false};
const bar=()=>document.getElementById('rdbar');
const bApply=()=>{const b=bar();if(!b)return;b.style.setProperty('--bp',BM.cur.toFixed(3));b.classList.toggle('act',BM.cur>0.6)};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function bLoop(now){BM.raf=0;
  if(BM.exit){const t=Math.min(1,(now-BM.exit.t0)/EXIT_MS);BM.cur=BM.exit.from*(1-ease(t));BM.target=BM.cur;bApply();if(t<1)bKick();else BM.exit=null;return}
  const d=BM.target-BM.cur;BM.cur=Math.abs(d)<.003?BM.target:BM.cur+d*.3;bApply();if(BM.cur!==BM.target)bKick()}
const bKick=()=>{if(!BM.raf)BM.raf=requestAnimationFrame(bLoop)};
const bLater=ms=>{clearTimeout(BM.idle);BM.idle=setTimeout(bExit,ms)};
function bExit(){BM.idle=0;if(!bar()||BM.still)return;if(red()){BM.cur=BM.target=0;bApply();return}BM.exit={from:BM.cur,t0:performance.now()};bKick()}
function bReset(){clearTimeout(BM.idle);BM.exit=null;BM.lastY=scrollY;BM.still=false;BM.cur=BM.target=0;bApply();bCheck()}
function bCheck(){   // a short page cannot scroll: keep the buttons in place
  const b=bar();if(!b)return;const can=document.documentElement.scrollHeight-innerHeight>96;
  BM.still=!can;if(!can){BM.cur=BM.target=1;BM.exit=null;bApply()}}
addEventListener('scroll',()=>{if(!bar())return;const y=scrollY,dy=Math.abs(y-BM.lastY);BM.lastY=y;if(!dy||BM.still)return;
  BM.exit=null;BM.target=red()?1:Math.min(1,Math.max(BM.target,BM.cur)+dy/REACH);bKick();bLater(EXIT_DELAY)},{passive:true});
addEventListener('resize',()=>{if(bar())bCheck()});
document.addEventListener('focusin',e=>{if(bar()&&e.target.closest&&e.target.closest('#rdbar')){clearTimeout(BM.idle);BM.exit=null;BM.target=1;bKick()}});

function readingScreen(){
  if(!RD||!RD.data){const s=jget(RK);if(s&&s.concept)return openReading(s.concept,s.page||0);return window.goalScreen&&window.goalScreen()}
  const d=RD.data,n=d.pages.length,i=Math.max(0,Math.min(n-1,RD.page)),pg=d.pages[i],last=i===n-1;RD.page=i;
  jset(RK,{concept:RD.concept,page:i});
  const nav=(cls)=>`${i?`<button class="btn ghost" data-rdp="1">Back</button>`:''}<button class="btn" ${last?'data-rdprac="1"':'data-rdn="1"'}>${last?'Start practice':'Next'}</button>`;
  show(`<div class="rdpage"><div class="row rdtop"><button class="x" id="rdx" aria-label="Back to topics">←</button><span class="rdc">${E(d.title)} · ${i+1} of ${n}</span><span style="width:34px"></span></div>
    <div class="rdseg" role="tablist" aria-label="Pages">${d.pages.map((p,k)=>`<button class="${k<i?'d':k===i?'c':''}" data-rdj="${k}" role="tab" aria-selected="${k===i}" aria-label="Page ${k+1}: ${E(p.title)}"></button>`).join('')}</div>
    <div class="rdkick">Page ${i+1} · about ${pg.minutes} min</div><h1 class="rdh">${E(pg.title)}</h1>
    <div class="les rdbody">${pg.blocks.map(block).join('')}</div>
    <div class="rdend">${nav()}</div><div style="height:96px"></div>
    <div class="bar rdbar" id="rdbar">${nav()}</div></div>`);
  app.querySelectorAll('.rdw[data-w]').forEach(el=>{const f=W[el.dataset.w];if(f){try{f(el)}catch(e){el.textContent='This interactive part could not load.'}}});
  rich2(app);bReset();
}
window.readingScreen=readingScreen;
async function openReading(c,page){
  try{show('<p class="mut" style="margin-top:28px;text-align:center">Opening the lesson…</p>');const data=await book(c);
    S.goal='mastery';S.topics=[c];RD={concept:c,data,page:page||0};S.cur={n:'readingScreen',fh:false};readingScreen()}
  catch(e){jdel(RK);S.goal='mastery';alert('This lesson could not be loaded. Please try again.');window.goalScreen&&window.goalScreen()}
}
window.openReading=openReading;
const goPage=n=>{RD.page=n;readingScreen()};

/* ---------- klik ---------- */
app.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(b.id==='rdopen'){e.stopImmediatePropagation();return openReading(S.topics[0],0)}
  if(!document.querySelector('.rdpage')||!RD)return;
  if(b.dataset.rdn!==undefined){e.stopImmediatePropagation();return goPage(RD.page+1)}
  if(b.dataset.rdp!==undefined){e.stopImmediatePropagation();return goPage(RD.page-1)}
  if(b.dataset.rdj!==undefined){e.stopImmediatePropagation();return goPage(+b.dataset.rdj)}
  if(b.id==='rdx'){e.stopImmediatePropagation();jdel(RK);S.goal='mastery';return window.goalScreen()}
  if(b.dataset.rdprac!==undefined){e.stopImmediatePropagation();jdel(RK);S.cur={n:'readingScreen',fh:false};return window.startPractice(RD.concept)}
},true);

/* ---------- pintu masuk dari "Master a topic" + pulih saat refresh ---------- */
const _g=window.goalScreen;let booted=false;
const decorate=async()=>{
  if(S.goal!=='mastery'||!document.getElementById('gobar'))return;const ix=await index();
  if(S.goal!=='mastery'||!document.getElementById('gobar'))return;
  app.querySelectorAll('[data-t]').forEach(c=>{if(ix[c.dataset.t]&&!c.querySelector('.rdtag')){const t=document.createElement('span');t.className='rec rdtag';t.textContent='Full lesson';t.style.cssText='margin-left:8px;vertical-align:middle';const bb=c.querySelector('b');if(bb)bb.appendChild(t)}});
  sync();
};
const sync=()=>{const bar0=document.getElementById('gobar');if(!bar0)return;const k=S.topics&&S.topics[0],has=!!(IDX&&k&&IDX[k]&&S.goal==='mastery'),b=document.getElementById('rdopen');
  if(has&&!b){const x=document.createElement('button');x.className='btn ghost';x.id='rdopen';x.textContent='Read the lesson';bar0.insertBefore(x,bar0.firstChild)}
  else if(!has&&b)b.remove()};
window.goalScreen=function(){
  if(!booted){booted=true;const s=jget(RK);if(s&&s.concept&&!jget('mm_exa')){openReading(s.concept,s.page||0);return}}
  const r=_g.apply(this,arguments);decorate();return r;
};
app.addEventListener('click',()=>{setTimeout(sync,0)},true);
app.addEventListener('input',e=>{if(e.target&&e.target.id==='tq')setTimeout(decorate,0)});
})();
/* END app24.js */
