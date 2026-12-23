const NAV='Navigator';
(()=>{const s=document.createElement('style');s.textContent=`
#nvfab{position:fixed;right:14px;bottom:calc(78px + env(safe-area-inset-bottom,0px));z-index:30;display:flex;align-items:center;gap:7px;height:40px;padding:0 14px 0 4px;border:1.5px solid transparent;border-radius:20px;color:#e8ebf7;font:700 12.5px 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;background:linear-gradient(#141a33,#141a33) padding-box,linear-gradient(135deg,#e879f9,#a855f7 55%,#22d3ee) border-box;box-shadow:0 8px 24px rgba(168,85,247,.35);-webkit-tap-highlight-color:transparent;transition:opacity .2s}
#nvfab:active{filter:brightness(.9)}
#nvfab.off{opacity:0;pointer-events:none}
#nvfab .nvfi{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#a855f7,#06b6d4);color:#fff}
#nvfab .nvfi svg{width:16px;height:16px}
.nvtop{position:fixed;top:0;left:0;right:0;z-index:30;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px;background:rgba(0,0,0,.9);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-bottom:1px solid #1a1a28}
.nvrow{display:flex;align-items:center;gap:12px}
.nvrow .hbtn{flex:none}
.hbtn.nvmore{border:1.5px solid transparent;background:linear-gradient(#0a0a12,#0a0a12) padding-box,linear-gradient(135deg,#3d6bff,#8b5cf6 55%,#d14bff) border-box}
.nvtt{flex:1;min-width:0}
.nvt{font-weight:800;font-size:18px;letter-spacing:-.3px;line-height:1.1}
.nvs{font-size:11.5px;color:#94a3b8;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nvsp{height:var(--nvtop,64px)}
.nvm{max-width:88%;padding:12px 15px;border-radius:18px;margin:10px 0;font-size:16.5px;word-wrap:break-word;scroll-margin-top:calc(var(--nvtop,64px) + 12px);font-family:var(--fc);letter-spacing:.012em}
.nvm.me{margin-left:auto;color:#fff;font-weight:500;line-height:1.55;background:linear-gradient(135deg,#4f8cff,#2f6df6);border-bottom-right-radius:5px;box-shadow:0 6px 18px rgba(47,109,246,.32)}
.nvm.bot{max-width:100%;padding:2px 0;margin:18px 0 6px;border:0;border-radius:0;background:none;line-height:1.75;word-spacing:.04em;color:#e9e9f5}
.nvp{margin:3px 0}
.nvgap{height:10px}
.nvst{display:flex;gap:12px;margin:12px 0;align-items:flex-start}
.nvn{flex:none;width:24px;height:24px;margin-top:2px;border-radius:50%;background:linear-gradient(135deg,#3d6bff,#8b5cf6 55%,#d14bff);color:#fff;font:700 12px/24px 'JetBrains Mono',ui-monospace,monospace;text-align:center}
.nvbl{display:flex;gap:12px;margin:9px 0;align-items:flex-start}
.nvd{flex:none;width:7px;height:7px;margin-top:.7em;border-radius:50%;background:linear-gradient(135deg,#3d6bff,#d14bff)}
.nvtl{display:flex;gap:10px;align-items:baseline;margin:4px 0 12px;padding:11px 13px;border-radius:14px;background:rgba(139,92,246,.1);border:1px solid rgba(139,92,246,.3);color:#f4f2ff}
.nvtlb{flex:none;font:700 11px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.04em;background:linear-gradient(135deg,#6f8dff,#d14bff);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.nvtw{margin:12px 0;overflow-x:auto;border:1px solid #26263a;border-radius:14px}
.nvtb{border-collapse:collapse;width:100%;font-size:14.5px;line-height:1.5}
.nvtb th{background:rgba(139,92,246,.14);color:#e0d8ff;font-weight:600;text-align:left}
.nvtb th,.nvtb td{padding:9px 12px;border-bottom:1px solid #20202f;vertical-align:top}
.nvtb tr:last-child td{border-bottom:0}
.k-hi{color:#ff9f5a;font-weight:600}
.k-md,.k-dv{color:#fbbf24;font-weight:600}
.k-lo,.k-st{color:#5be6d2;font-weight:600}
.k-nw{color:#ff7497;font-weight:600}
.k-tp{color:#b9a8ff;font-weight:600}
.k-mn{color:#67e8f9;font-weight:600}
.nvfn{display:inline-block;font:600 .8em/1.3 'JetBrains Mono',ui-monospace,monospace;vertical-align:1px;white-space:nowrap}
.nvdots{display:inline-flex;gap:4px;margin-left:8px;vertical-align:middle}
.nvdots i{width:6px;height:6px;border-radius:50%;background:#3d6bff;animation:nvb 1s infinite ease-in-out}
.nvdots i:nth-child(2){animation-delay:.15s;background:#8b5cf6}
.nvdots i:nth-child(3){animation-delay:.3s;background:#d14bff}
@keyframes nvb{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.nvdots i{animation:none}}
.nvacts{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.nvacts .btn{flex:1 1 100%;max-width:420px;margin:0;padding:0 16px;min-height:48px;font-size:15px;font-weight:700}
.nvft{display:flex;align-items:center;gap:2px;margin:12px 0 0 -8px}
.nvic{width:34px;height:34px;border:0;border-radius:10px;background:none;color:#8d8da8;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s,color .15s}
.nvic:hover{background:rgba(255,255,255,.06);color:#e9e9f5}.nvic:active{transform:scale(.92)}
.nvic.ok{color:#5be6d2}
.nvic svg{width:18px;height:18px}
.nvmeta{display:flex;flex-direction:column;gap:5px;margin-top:8px;font:500 10.5px 'JetBrains Mono',ui-monospace,monospace;color:#7e7e9a;text-align:left}
.nvtr{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.nvtp{padding:3px 8px;border-radius:10px;background:rgba(34,211,238,.08);border:1px solid rgba(34,211,238,.25);color:#67e8f9}
.nvtp.bad{background:rgba(255,116,151,.1);border-color:rgba(255,116,151,.3);color:#ff7497}
.nvtr i{color:#4a4a66;font-style:normal}
.nvfu{display:grid;gap:8px;margin-top:16px}
.nvfq{display:flex;align-items:center;gap:12px;width:100%;padding:11px 14px;border-radius:14px;border:1px solid #26263a;background:rgba(255,255,255,.02);color:#dcdcf0;font:500 14.5px var(--fc);letter-spacing:.012em;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s,border-color .15s}
.nvfq:hover{background:rgba(139,92,246,.09);border-color:rgba(139,92,246,.45)}.nvfq:active{transform:scale(.985)}
.nvfq svg{flex:none;width:18px;height:18px;color:#8b5cf6}
.nvwarn{display:flex;gap:12px;align-items:flex-start;padding:13px 14px;border-radius:16px;background:rgba(251,191,36,.07);border:1px solid rgba(251,191,36,.38)}
.nvwarn svg{flex:none;width:22px;height:22px;color:#fbbf24;margin-top:1px}
.nvwarn b{display:block;font:700 14.5px var(--fh);color:#fde68a}
.nvwarn p{margin:4px 0 0;font-size:14.5px;line-height:1.55;color:#cfcfe4}
.nvwarn .btn{margin-top:12px;min-height:38px;padding:0 16px;font-size:13.5px}
.nvbar{display:flex!important;align-items:flex-end;gap:10px}
.nvbar .nvin{flex:1;min-width:0;min-height:44px;max-height:120px;resize:none;border:1px solid #26263a;border-radius:22px;background:#0f0f18;color:#e8ebf7;font:inherit;font-family:var(--fc);font-size:16px;line-height:1.4;padding:10px 16px;outline:none;box-sizing:border-box;overflow-y:auto}
.nvbar .nvin::placeholder{color:#7b7b98}
.nvbar .nvin:focus{border-color:rgba(139,92,246,.55)}
.nvbar .btn.nvsend{flex:0 0 40px!important;width:40px!important;height:40px;min-width:0;padding:0!important;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#4a74f5,#9a5be8);color:#fff;box-shadow:0 4px 14px rgba(110,80,255,.4);margin-bottom:2px;transition:opacity .15s,transform .12s}
.nvbar .btn.nvsend:disabled{opacity:.4;box-shadow:none}
.nvbar .btn.nvsend:active:not(:disabled){transform:scale(.92)}
#nvdown{position:fixed;left:50%;bottom:calc(var(--nvh,72px) + 12px);z-index:25;width:34px;height:34px;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#c4b5fd;background:rgba(15,15,24,.82);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid rgba(139,92,246,.45);box-shadow:0 4px 16px rgba(139,92,246,.2);opacity:.9;transform:translateX(-50%);transition:opacity .2s,transform .2s;cursor:pointer}
#nvdown.off{opacity:0;pointer-events:none;transform:translate(-50%,8px)}
`;document.head.appendChild(s)})();
const NAVI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="currentColor" fill-opacity=".25"/></svg>';
const SV=(p,w)=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
const ICO={up:SV('<path d="M12 19V5M5 12l7-7 7 7"/>',3),down:SV('<path d="M12 5v14M5 12l7 7 7-7"/>',2.4),back:SV('<path d="M15 6l-6 6 6 6"/>',2.4),
 copy:SV('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',1.9),
 check:SV('<path d="M5 12.5l4.5 4.5L19 7.5"/>',2.4),
 redo:SV('<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',1.9),
 fu:SV('<path d="M5 5v6a3 3 0 0 0 3 3h11"/><path d="M15 10l4 4-4 4"/>',1.9),
 list:SV('<path d="M4 7h16M4 12h16M4 17h10"/>',2),
 warn:SV('<path d="M12 4l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.6v.01"/>',2)};
const MORE='<svg width="18" height="18" viewBox="0 0 24 24"><defs><linearGradient id="nvmg" gradientUnits="userSpaceOnUse" x1="0" y1="3" x2="0" y2="21"><stop offset="0" stop-color="#3d6bff"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#d14bff"/></linearGradient></defs><circle cx="12" cy="5" r="2.2" fill="url(#nvmg)"/><circle cx="12" cy="12" r="2.2" fill="url(#nvmg)"/><circle cx="12" cy="19" r="2.2" fill="url(#nvmg)"/></svg>';
const NCH=['Plan my study session','Am I ready for Limits?','How have I improved?','I only have 10 minutes today'];
const COARSE=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
const nvCls={high:'k-hi',medium:'k-md',low:'k-lo','needs work':'k-nw',developing:'k-dv',strong:'k-st'};
const NV_TOPICS=['Integer Operations','Basic Algebra','Factoring','Quadratic Equations','Functions','Limits','Limit','Fractions & Decimals','Exponents & Radicals','Logarithms','Linear & Quadratic Inequalities','Ratios, Percent & Word Problems','Systems of Equations','Coordinate Geometry & Graphs','Basic Geometry & Right-Triangle Trig','Probability & Statistics Basics'].sort((a,b)=>b.length-a.length).map(t=>t.replace(/&/g,'&amp;').replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
const NV_TOPIC_RX=new RegExp('\\b('+NV_TOPICS.join('|')+')(?![\\w])','g');

function nvDecor(s){
  s=s.replace(/\b(HIGH|MEDIUM|LOW)\b(?:[\s-]risk)?|\b(high|medium|low)[\s-]risk\b/g,(m,u,l)=>`<span class="${nvCls[(u||l).toLowerCase()]}">${m}</span>`);
  s=s.replace(/(`?)\b(needs(?:[ _-]|\\_)?work|developing|strong)\b\1/gi,(m,t,k)=>{if(/^needs/i.test(k))k=(k[0]==='N'?'Needs':'needs')+' work';return `<span class="${nvCls[k.toLowerCase()]}">${k}</span>`});
  s=s.replace(/`?\b(get_progress|check_readiness|build_session_plan|get_history|get_lesson|propose_practice)\b(?:\(\))?`?/g,'<span class="nvtp nvfn">$1</span>');
  s=s.replace(NV_TOPIC_RX,'<span class="k-tp">$1</span>');
  return s.replace(/\b(\d+\s?(?:minutes|mins|min))\b/gi,'<span class="k-mn">$1</span>');
}
function nvInline(s){
  return s.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/).map((p,i)=>i%2?esc(p):nvDecor(esc(p).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^*\w])\*(?=\S)([^*\n]*?\S)\*(?![*\w])/g,'$1$2'))).join('');
}
const nvCells=l=>l.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(c=>c.trim());
function nvFmt(t){
  let out='',gap=false;
  const L=fixMath(t).replace(/\$\$\s*([\s\S]+?)\s*\$\$/g,(m,x)=>'$$'+x.replace(/\s*\n\s*/g,' ')+'$$').split('\n');
  const solo=L.filter(x=>/^\d+[.)]\s+/.test(x.trim())).length===1; /* satu langkah saja: tanpa nomor */
  for(let i=0;i<L.length;i++){
    const l=L[i].trim();
    if(!l){if(!gap)out+='<div class="nvgap"></div>';gap=true;continue}
    gap=false;
    if(/^([-*_]\s*){3,}$/.test(l))continue;
    if(l[0]==='|'&&i+1<L.length&&/^\|?\s*:?-{2,}/.test(L[i+1].trim())){
      const head=nvCells(l);let j=i+2,rows='';
      while(j<L.length&&L[j].trim()[0]==='|'){rows+='<tr>'+nvCells(L[j]).map(c=>`<td>${nvInline(c)}</td>`).join('')+'</tr>';j++}
      out+=`<div class="nvtw"><table class="nvtb"><thead><tr>${head.map(c=>`<th>${nvInline(c)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
      i=j-1;continue;
    }
    let m=l.match(/^TL;?DR:?\s*(.*)$/i);
    if(m){out+=`<div class="nvtl"><span>${nvInline(m[1])}</span></div>`;continue}
    if(/^\$\$[\s\S]+\$\$$/.test(l)){out+=`<div class="nvmath">${esc(l)}</div>`;continue}
    m=l.match(/^#{1,6}\s+(.*)$/);
    if(m){out+=`<div class="nvp"><b>${nvInline(m[1])}</b></div>`;continue}
    m=l.match(/^(\d+)[.)]\s+(.*)$/);
    if(m){out+=solo?`<div class="nvp">${nvInline(m[2])}</div>`:`<div class="nvst"><span class="nvn">${m[1]}</span><span>${nvInline(m[2])}</span></div>`;continue}
    m=l.match(/^[-•*]\s+(.*)$/);
    if(m){out+=`<div class="nvbl"><span class="nvd"></span><span>${nvInline(m[1])}</span></div>`;continue}
    out+=`<div class="nvp">${nvInline(l)}</div>`;
  }
  return out;
}
/* Teks bersih untuk disalin: markdown rapi seperti hasil salin Claude, bukan isi layar. */
function nvCopyText(t){
  return String(t||'').replace(/\r/g,'').split('\n').map(l=>l.replace(/[ \t]+$/,'')).join('\n').replace(/\n{3,}/g,'\n\n').trim();
}
async function nvCopy(i,btn){
  const m=S.nv.log[i];if(!m)return;const txt=nvCopyText(m.text);let ok=false;
  try{await navigator.clipboard.writeText(txt);ok=true}catch(e){
    try{const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(x){}
  }
  if(!ok||!btn)return;
  btn.classList.add('ok');btn.innerHTML=ICO.check;btn.setAttribute('aria-label','Copied');
  setTimeout(()=>{if(btn.isConnected){btn.classList.remove('ok');btn.innerHTML=ICO.copy;btn.setAttribute('aria-label','Copy reply')}},1500);
}

function nvLayout(){
  const b=document.querySelector('.nvbar'),t=document.getElementById('nvtop'),r=document.documentElement.style;
  if(b)r.setProperty('--nvh',b.offsetHeight+'px');
  if(t)r.setProperty('--nvtop',t.offsetHeight+'px');
}
function nvAtBottom(){return window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-150}
function nvSyncBtn(){const d=document.getElementById('nvdown');if(d)d.classList.toggle('off',nvAtBottom())}
function nvToBottom(smooth){window.scrollTo({top:document.documentElement.scrollHeight,behavior:smooth===false?'auto':'smooth'})}
function nvUpd(){const i=document.getElementById('nvin'),b=document.getElementById('nvsend');if(b)b.disabled=!(i&&i.value.trim())||!!(S.nv&&S.nv.busy)}

function nvHead(){
  const N=S.nv,el=document.getElementById('nvtop');if(!el)return;
  const cur=N.chats.find(c=>c.id===N.cid),sub=cur&&cur.title&&cur.title!=='New chat'?cur.title:'Plans your next step from your own data';
  el.innerHTML=`<div class="nvrow"><button class="hbtn" data-nvback="1" aria-label="Exit Navigator">${ICO.back}</button><button class="hbtn" id="nvlist" aria-label="Chat list">${ICO.list}</button><div class="nvtt"><div class="nvt">${NAV}</div><div class="nvs">${esc(sub)}</div></div><button class="hbtn nvmore" id="nvmore" aria-haspopup="menu" aria-label="Chat options">${MORE}</button></div>`;nvLayout();
}
const nvModel=m=>/nemotron/i.test(m||'')?'NVIDIA Nemotron':/deepseek/i.test(m||'')?'DeepSeek V4 Pro':String(m||'').split('/').pop();
function nvBot(m,i,last,busy){
  if(m.pending)return `<div class="nvm bot"><span class="mut">Checking your results</span><span class="nvdots"><i></i><i></i><i></i></span></div>`;
  if(m.error){
    const lim=m.error==='rate_limited',off=m.error==='offline';
    const title=lim?'Limit reached':off?'You are offline':m.error==='unavailable'?'Navigator is unavailable':'Could not reach Navigator';
    const msg=lim?esc(m.text):off?'Your connection dropped. Reconnect and try again.':m.error==='unavailable'?'The service did not answer. Try again in a moment.':'Your connection looks unstable. Check it and try again.';
    return `<div class="nvm bot"><div class="nvwarn">${ICO.warn}<div><b>${title}</b><p>${msg}</p>${last&&!busy?`<button class="btn ghost" data-nvretry="1">Try again</button>`:''}</div></div></div>`;
  }
  const acts=(m.actions||[]).map(a=>`<button class="btn ghost" data-nvact="${esc(a.type)}" data-nvc="${esc(a.concept||'')}">${esc(a.label)}</button>`).join('');
  const tr=(m.trace||[]).length?`<div class="nvtr"><span>Tools</span>${m.trace.map(t=>`<span class="nvtp ${t.ok?'':'bad'}">${esc(t.tool)}</span>`).join('<i>›</i>')}</div>`:'';
  const model=m.model?`<div>${esc(nvModel(m.model))} · Nebius Token Factory</div>`:'';
  const fu=last&&!busy&&(m.followups||[]).length?`<div class="nvfu">${m.followups.map(q=>`<button class="nvfq" data-nvchip="${esc(q)}">${ICO.fu}<span>${esc(q)}</span></button>`).join('')}</div>`:'';
  return `<div class="nvm bot">${nvFmt(m.text)}${acts?`<div class="nvacts">${acts}</div>`:''}<div class="nvft"><button class="nvic" data-nvcopy="${i}" aria-label="Copy reply">${ICO.copy}</button>${last&&!busy?`<button class="nvic" data-nvredo="1" aria-label="Write a new reply">${ICO.redo}</button>`:''}</div>${tr||model?`<div class="nvmeta">${tr}${model}</div>`:''}${fu}</div>`;
}
function nvRender(){
  const box=document.getElementById('nvlog');if(!box)return;const N=S.nv;
  const nm=(S.prof&&S.prof.name)?', '+esc(S.prof.name):'';
  let h='';
  if(!N.loaded)h+='<div class="mut" style="margin-top:14px">Loading…</div>';
  else if(!N.log.length)h+=`<div class="nvm bot"><div class="nvp">Hi${nm}. I read your results and plan what to do next${S.plan?`, using your ${S.plan.minutes}-minute daily plan`:''}. Pick a question or ask your own.</div></div><div class="chips">${NCH.map(c=>`<button class="chip" data-nvchip="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
  const li=N.log.length-1;
  h+=N.log.map((m,i)=>m.role==='me'?`<div class="nvm me">${esc(m.text)}</div>`:nvBot(m,i,i===li,N.busy)).join('');
  box.innerHTML=h+'<div style="height:calc(var(--nvh,72px) + 24px)"></div>';
  rich(box);
}
function nvShell(){
  show(`<div class="nvtop" id="nvtop"></div><div class="nvsp"></div><div id="nvlog"></div><button id="nvdown" class="off" aria-label="Scroll to latest">${ICO.down}</button><div class="bar nvbar"><textarea id="nvin" class="nvin" rows="1" placeholder="Ask what to do next…" enterkeyhint="enter" autocomplete="off" autocapitalize="sentences"></textarea><button class="btn nvsend" id="nvsend" aria-label="Send" disabled>${ICO.up}</button></div>`);
  nvHead();nvRender();nvLayout();nvUpd();
}
async function navScreen(){
  S.nv=S.nv||{chats:[],cid:null,log:[],busy:false,loaded:false};
  nvShell();
  const N=S.nv;
  try{
    N.chats=await api('/nav/chats/'+SID);
    if(N.cid&&!N.chats.some(c=>c.id===N.cid)){N.cid=null;N.log=[]}
    if(!N.loaded&&!N.cid&&N.chats.length){
      const last=N.chats.slice().sort((a,b)=>a.updated<b.updated?1:-1)[0];
      const r=await api('/nav/chat/'+last.id+'?student_id='+encodeURIComponent(SID));
      N.cid=last.id;N.log=r.messages||[];
    }
  }catch(e){}
  N.loaded=true;
  if(!document.getElementById('nvlog'))return;
  nvHead();nvRender();
  if(N.log.length)setTimeout(()=>{nvToBottom(false);nvSyncBtn()},40);
}
async function nvOpen(id){
  const N=S.nv;if(N.busy||id===N.cid)return;
  let r;try{r=await api('/nav/chat/'+id+'?student_id='+encodeURIComponent(SID))}catch(e){return}
  N.cid=id;N.log=r.messages||[];nvHead();nvRender();
  setTimeout(()=>{nvToBottom(false);nvSyncBtn()},40);
}
/* opt.regen: tulis ulang jawaban terakhir. opt.keep: pesan pengguna sudah ada di layar. */
async function nvSend(text,opt){
  const N=S.nv;opt=opt||{};text=(text||'').trim();if(!text||N.busy)return;
  if(!N.cid){
    let r;try{r=await api('/nav/new',{student_id:SID},{quiet:true})}catch(e){r={}}
    if(r.error==='limit'){const i=document.getElementById('nvin');if(i){i.value=text;nvUpd()}return nvLimit()}
    if(!r.chat_id){alert('Could not start a chat. Please try again.');return}
    N.cid=r.chat_id;
  }
  const cid=N.cid;
  if(!opt.keep)N.log.push({role:'me',text});
  N.log.push({role:'bot',pending:true});
  N.busy=true;nvRender();nvUpd();nvToBottom();
  let r;
  if(navigator.onLine===false)r={error:'offline',reply:''};
  else{try{r=await api('/navigator/send',{student_id:SID,chat_id:cid,message:text,regen:!!opt.regen},{quiet:true})}
  catch(e){r={error:'network',reply:''}}}
  N.busy=false;
  N.log=N.log.filter(m=>!m.pending);
  if(r.error==='no_chat'&&N.cid===cid)N.cid=null;
  if(['offline','network','unavailable','rate_limited'].includes(r.error))N.log.push({role:'bot',error:r.error,text:r.reply||'',retry:{text,regen:!!opt.regen}});
  else{
    try{N.chats=await api('/nav/chats/'+SID,null,{quiet:true})}catch(e){}
    N.log.push({role:'bot',text:r.reply,trace:r.trace||[],actions:r.actions||[],model:r.model,followups:r.followups||[]});
  }
  if(!document.getElementById('nvlog'))return;
  nvHead();nvRender();nvUpd();
  const bots=document.querySelectorAll('#nvlog .nvm.bot'),last=bots[bots.length-1];
  if(last)last.scrollIntoView({behavior:'smooth',block:'start'});
  setTimeout(nvSyncBtn,500);
}
function nvRetry(){
  const N=S.nv,m=N.log[N.log.length-1];if(!m||!m.error||!m.retry||N.busy)return;
  const r=m.retry;N.log.pop();nvSend(r.text,{keep:true,regen:r.regen});
}
function nvRedo(){
  const N=S.nv;if(N.busy)return;
  const li=N.log.length-1,m=N.log[li],u=N.log[li-1];
  if(!m||m.role!=='bot'||m.error||!u||u.role!=='me')return;
  N.log.pop();nvSend(u.text,{keep:true,regen:true});
}
function nvGo(){
  const i=document.getElementById('nvin');if(!i)return;
  const v=i.value;i.value='';i.style.height='auto';nvLayout();nvSend(v);
}
app.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  try{
    if(d.nvback)return goalScreen();
    if(d.nvchip)return nvSend(d.nvchip);
    if(d.nvcopy!==undefined)return nvCopy(+d.nvcopy,b);
    if(d.nvredo)return nvRedo();
    if(d.nvretry)return nvRetry();
    if(b.id==='nvsend')return nvGo();
    if(b.id==='nvdown')return nvToBottom();
    if(d.nvact==='practice')return startPractice(d.nvc);
    if(d.nvact==='lesson')return lessonSheet(d.nvc);
    if(d.nvact==='scan'){S.start={mode:'gaps',topics:[]};return startTest()}
  }catch(err){alert('Something went wrong ('+err.message+')')}
});
app.addEventListener('input',e=>{
  if(e.target.id!=='nvin')return;const t=e.target;
  t.style.height='auto';t.style.height=Math.min(t.scrollHeight,120)+'px';nvUpd();nvLayout();
});
app.addEventListener('keydown',e=>{
  if(e.target.id==='nvin'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!COARSE){e.preventDefault();nvGo()}
});
window.addEventListener('scroll',nvSyncBtn,{passive:true});
window.addEventListener('resize',()=>{nvLayout();nvSyncBtn()});
const nvfab=document.createElement('button');
nvfab.id='nvfab';nvfab.setAttribute('aria-label','Open Navigator');
nvfab.innerHTML='<span class="nvfi">'+NAVI+'</span><span>Navigator</span>';
document.body.appendChild(nvfab);
const nvFabSync=()=>{const hide=!app.children.length||app.querySelector('.prog,.qstrip,.qa,.login,#submit,#nvlog,#pgo,#xnext')||ov.children.length;nvfab.classList.toggle('off',!!hide)};
new MutationObserver(nvFabSync).observe(app,{childList:true});
new MutationObserver(nvFabSync).observe(ov,{childList:true});
nvfab.onclick=()=>navScreen();
nvFabSync();
/* END app4.js */
