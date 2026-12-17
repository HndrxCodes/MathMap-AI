(()=>{const s=document.createElement('style');s.textContent=`
.nvsh{max-width:560px}
.nvsh .row b{font-size:1.1rem}
.nvcnt{font:500 12px 'JetBrains Mono',ui-monospace,monospace;color:var(--mut)}
.nvnote{margin:12px 0 0;padding:10px 12px;border-radius:12px;background:rgba(251,191,36,.07);border:1px solid rgba(251,191,36,.35);color:#fde68a;font-size:.86rem;line-height:1.5}
.nvlist{flex:1;overflow-y:auto;margin:10px -6px 0;padding:0 6px}
.nvgh{margin:14px 0 4px;font:600 11px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.05em;color:var(--mut);text-transform:uppercase}
.nvgh:first-child{margin-top:4px}
.nvli{display:flex;align-items:center;gap:4px;padding:2px 0;border-top:1px solid #1d1d2c}
.nvgh+.nvli{border-top:0}
.nvopen{flex:1;min-width:0;display:block;padding:11px 10px;border:0;border-radius:12px;background:none;text-align:left;cursor:pointer;color:inherit;-webkit-tap-highlight-color:transparent}
.nvopen:active{background:rgba(255,255,255,.05)}
.nvopen b{display:block;font-size:.95rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nvopen span{display:block;margin-top:2px;font-size:.76rem;color:var(--mut)}
.nvli.cur .nvopen b{background:linear-gradient(135deg,#6f8dff,#d14bff);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.nvmini{flex:none;width:38px;height:38px;border:0;border-radius:11px;background:none;color:#7e7e9a;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s,color .15s}
.nvmini svg{width:18px;height:18px}
.nvmini:active{background:rgba(255,255,255,.07)}
.nvmini.on{color:#b9a8ff}.nvmini.on svg{fill:rgba(139,92,246,.35)}
.nvmini.arm{width:auto;padding:0 12px;font:600 12.5px 'Plus Jakarta Sans',system-ui,sans-serif;color:#ff7497;background:rgba(243,58,106,.12)}
.nvfoot{display:grid;gap:8px;margin-top:12px}
.nvfoot .btn{width:100%;min-height:44px}
`;document.head.appendChild(s)})();
const NI={plus:SV('<path d="M12 5v14M5 12h14"/>',2.2),trash:SV('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',1.9),
  pin:SV('<path d="M9 4h6l-1 6 3 3v2H7v-2l3-3z"/><path d="M12 15v5"/>',1.8)};
const NV_MAX=15;
/* Daftar sesi chat ada di tombol titik tiga: baru, buka, sematkan, hapus. */
function nvSheet(note){
  const N=S.nv,full=N.chats.length>=NV_MAX,oldL=document.querySelector('.nvlist'),st=oldL?oldL.scrollTop:0;
  const byNew=(a,b)=>a.updated<b.updated?1:-1;
  const pinned=N.chats.filter(c=>c.pinned).sort(byNew),rest=N.chats.filter(c=>!c.pinned).sort(byNew);
  const row=c=>{const w=stamp(c.updated);return `<div class="nvli ${c.id===N.cid?'cur':''}"><button class="nvopen" data-nvopen="${esc(c.id)}"><b>${esc(c.title)}</b><span>${esc(w.g)}, ${esc(w.t)}</span></button><button class="nvmini ${c.pinned?'on':''}" data-nvpin="${esc(c.id)}" aria-label="${c.pinned?'Unpin':'Pin'} chat" aria-pressed="${c.pinned?'true':'false'}">${NI.pin}</button><button class="nvmini" data-nvdel="${esc(c.id)}" aria-label="Delete chat">${NI.trash}</button></div>`};
  const list=(pinned.length?`<div class="nvgh">Pinned</div>${pinned.map(row).join('')}`:'')+(rest.length?`<div class="nvgh">${pinned.length?'Recent':'All chats'}</div>${rest.map(row).join('')}`:'')||'<p class="mut" style="margin:18px 0 0">No chats yet. Ask Navigator something to start one.</p>';
  const canClear=!!(N.cid&&N.log.length&&!N.busy);
  ov.innerHTML=`<div class="ov" id="nvsbk"><div class="sheet tall nvsh" role="dialog" aria-label="Chats"><div class="row"><div><b>Chats</b> <span class="nvcnt">${N.chats.length} of ${NV_MAX}</span></div><button class="x" id="tclose" aria-label="Close">✕</button></div>${note?`<div class="nvnote">${esc(note)}</div>`:''}<button class="btn" style="width:100%;margin-top:14px" data-nvm="new" ${full||(!N.log.length&&!N.cid)?'disabled':''}><span style="display:inline-flex">${NI.plus}</span>New chat</button>${full?`<p class="mut" style="margin:8px 0 0;font-size:.82rem">You can keep up to ${NV_MAX} chats. Delete one to start a new chat.</p>`:''}<div class="nvlist">${list}</div>${canClear?`<div class="nvfoot"><button class="btn ghost" data-nvm="clear">Clear this chat</button></div>`:''}</div></div>`;
  const nl=document.querySelector('.nvlist');if(nl&&st)nl.scrollTop=st;
}
function nvLimit(){nvSheet(`You have ${NV_MAX} chats, the most you can keep. Delete one to start a new chat.`)}
function nvNewChat(){
  const N=S.nv;if(N.busy)return;
  if(N.chats.length>=NV_MAX)return nvLimit();
  N.cid=null;N.log=[];closeOv();nvHead();nvRender();
  const i=document.getElementById('nvin');if(i)i.focus();
}
function nvAskClear(){
  const N=S.nv;if(N.busy||!N.log.length)return;
  ov.innerHTML=`<div class="pov" id="pbk"><div class="pcard"><b style="font-size:1.1rem">Clear this chat?</b><p class="mut" style="margin:10px 0 18px">All messages in this chat will be deleted. This can't be undone.</p><div class="row" style="gap:10px"><button class="btn ghost" style="flex:1" id="tclose">Cancel</button><button class="btn" style="flex:1" data-nvdo="clear">Yes, clear it</button></div></div></div>`;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b&&b.id==='nvmore'){return nvSheet()}
});
ov.addEventListener('click',async e=>{
  const b=e.target.closest('button');
  if(!b){if(e.target.id==='nvsbk')closeOv();return}
  const d=b.dataset,N=S.nv;
  try{
    if(d.nvm==='new')return nvNewChat();
    if(d.nvm==='clear')return nvAskClear();
    if(d.nvopen){closeOv();return nvOpen(d.nvopen)}
    if(d.nvpin){
      const c=N.chats.find(x=>x.id===d.nvpin);if(!c)return;
      c.pinned=!c.pinned;nvSheet();                      // tampil dulu, simpan di belakang
      try{await api('/nav/pin',{student_id:SID,chat_id:c.id,pinned:c.pinned})}catch(x){c.pinned=!c.pinned;nvSheet('Could not save the pin. Check your connection.')}
      return;
    }
    if(d.nvdel){
      if(d.arm!=='1'){b.dataset.arm='1';b.textContent='Delete?';b.classList.add('arm');setTimeout(()=>{if(b.isConnected&&b.dataset.arm==='1'){b.dataset.arm='';b.classList.remove('arm');b.innerHTML=NI.trash}},3000);return}
      b.disabled=true;
      await api('/nav/delete',{student_id:SID,chat_id:d.nvdel});
      if(d.nvdel===N.cid){N.cid=null;N.log=[]}
      try{N.chats=await api('/nav/chats/'+SID)}catch(x){N.chats=N.chats.filter(c=>c.id!==d.nvdel)}
      nvSheet();nvHead();nvRender();return;
    }
    if(d.nvdo==='clear'){
      closeOv();
      if(N.cid)await api('/nav/clear',{student_id:SID,chat_id:N.cid});
      N.log=[];
      try{N.chats=await api('/nav/chats/'+SID)}catch(x){}
      nvHead();nvRender();
    }
  }catch(err){alert('Something went wrong ('+err.message+')');b.disabled=false}
});
ov.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b&&b.id==='pfreset'&&S.pf&&S.pf.arm){
    try{fetch('/api/nav/purge',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({student_id:SID}),keepalive:true})}catch(x){}
  }
},true);
/* END app5.js */
