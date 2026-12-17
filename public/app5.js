(()=>{const s=document.createElement('style');s.textContent=`
.nvdov{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.6);animation:nvfade .2s ease}
@keyframes nvfade{from{opacity:0}to{opacity:1}}
.nvdr{position:absolute;top:0;bottom:0;left:0;width:min(86vw,340px);display:flex;flex-direction:column;padding:calc(16px + env(safe-area-inset-top,0px)) 14px calc(16px + env(safe-area-inset-bottom,0px));background:#0a0a12;border-right:1px solid #22223a;box-shadow:16px 0 48px rgba(0,0,0,.55);animation:nvslide .28s cubic-bezier(.22,1,.36,1)}
@keyframes nvslide{from{transform:translateX(-100%)}to{transform:none}}
.nvdh{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 4px}
.nvdh b{font-size:1.1rem}
.nvcnt{margin-left:8px;font:500 12px 'JetBrains Mono',ui-monospace,monospace;color:var(--mut)}
.nvnote{margin:12px 4px 0;padding:10px 12px;border-radius:12px;background:rgba(251,191,36,.07);border:1px solid rgba(251,191,36,.35);color:#fde68a;font-size:.86rem;line-height:1.5}
.nvlist{flex:1;overflow-y:auto;margin:8px -6px 0;padding:0 6px}
.nvgh{margin:16px 6px 4px;font:600 11px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.05em;color:var(--mut);text-transform:uppercase}
.nvgh:first-child{margin-top:8px}
.nvopen{display:flex;align-items:center;gap:10px;width:100%;padding:12px 10px;border:0;border-radius:12px;background:none;text-align:left;cursor:pointer;color:inherit;-webkit-tap-highlight-color:transparent}
.nvopen:active{background:rgba(255,255,255,.06)}
.nvopen.cur{background:rgba(139,92,246,.12)}
.nvopen div{flex:1;min-width:0}
.nvopen b{display:block;font-size:.95rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nvopen span{display:block;margin-top:2px;font-size:.76rem;color:var(--mut)}
.nvopen svg{flex:none;width:15px;height:15px;color:#b9a8ff}
#nvmenu{position:fixed;top:calc(var(--nvtop,64px) - 4px);right:16px;z-index:70;min-width:224px;padding:6px;border-radius:16px;background:#12121d;border:1px solid #2a2a40;box-shadow:0 16px 44px rgba(0,0,0,.6);transform-origin:top right;animation:nvpop .16s cubic-bezier(.22,1,.36,1)}
@keyframes nvpop{from{opacity:0;transform:scale(.94) translateY(-4px)}to{opacity:1;transform:none}}
#nvmenu button{display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:0;border-radius:11px;background:none;color:#e9e9f5;font:600 14.5px var(--fh);text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
#nvmenu button:active:not(:disabled){background:rgba(255,255,255,.07)}
#nvmenu button:disabled{opacity:.38;cursor:default}
#nvmenu svg{flex:none;width:18px;height:18px}
#nvmenu hr{border:0;border-top:1px solid #26263a;margin:5px 4px}
#nvmenu .dng{color:#ff7497}
#nvmenu small{display:block;margin-top:1px;font:400 11.5px var(--fc);color:var(--mut)}
`;document.head.appendChild(s)})();
const NI={plus:SV('<path d="M12 5v14M5 12h14"/>',2.2),trash:SV('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',1.9),
  pin:SV('<path d="M9 4h6l-1 6 3 3v2H7v-2l3-3z"/><path d="M12 15v5"/>',1.8),x:SV('<path d="M6 6l12 12M18 6L6 18"/>',2.2)};
const NV_MAX=15;
const nvCur=()=>S.nv.chats.find(c=>c.id===S.nv.cid);
function nvMenuClose(){const m=document.getElementById('nvmenu');if(m)m.remove()}
/* Titik tiga: tindakan untuk chat yang sedang dibuka (seperti menu titik tiga di Claude). */
function nvMenu(){
  if(document.getElementById('nvmenu'))return nvMenuClose();
  const N=S.nv,c=nvCur(),full=N.chats.length>=NV_MAX,empty=!N.cid&&!N.log.length;
  const m=document.createElement('div');m.id='nvmenu';m.setAttribute('role','menu');
  m.innerHTML=`<button role="menuitem" data-nvm="new" ${empty||full||N.busy?'disabled':''}>${NI.plus}<span>New chat${full?`<small>You can keep 15 chats. Delete one first.</small>`:''}</span></button>
<button role="menuitem" data-nvm="pin" ${c?'':'disabled'}>${NI.pin}<span>${c&&c.pinned?'Unpin chat':'Pin chat'}</span></button><hr>
<button role="menuitem" class="dng" data-nvm="del" ${c&&!N.busy?'':'disabled'}>${NI.trash}<span>Delete chat</span></button>`;
  document.body.appendChild(m);
}
/* Daftar chat: laci dari kiri, terpisah dari tombol tindakan. */
function nvDrawer(note){
  const N=S.nv,byNew=(a,b)=>a.updated<b.updated?1:-1;
  const pinned=N.chats.filter(c=>c.pinned).sort(byNew),rest=N.chats.filter(c=>!c.pinned).sort(byNew);
  const row=c=>{const w=stamp(c.updated);return `<button class="nvopen ${c.id===N.cid?'cur':''}" data-nvopen="${esc(c.id)}"><div><b>${esc(c.title)}</b><span>${esc(w.g)}, ${esc(w.t)}</span></div>${c.pinned?NI.pin:''}</button>`};
  const list=(pinned.length?`<div class="nvgh">Pinned</div>${pinned.map(row).join('')}`:'')+(rest.length?`<div class="nvgh">${pinned.length?'Recent':'All chats'}</div>${rest.map(row).join('')}`:'')||'<p class="mut" style="margin:18px 6px 0">No chats yet. Ask Navigator something to start one.</p>';
  ov.innerHTML=`<div class="nvdov" id="nvsbk"><aside class="nvdr" role="dialog" aria-label="Chats"><div class="nvdh"><div><b>Chats</b><span class="nvcnt">${N.chats.length} of ${NV_MAX}</span></div><button class="x" id="tclose" aria-label="Close">✕</button></div>${note?`<div class="nvnote">${esc(note)}</div>`:''}<div class="nvlist">${list}</div></aside></div>`;
}
function nvLimit(){nvDrawer('You have 15 chats, the most you can keep. Open one and delete it from the ⋮ menu to start a new chat.')}
function nvNewChat(){
  const N=S.nv;if(N.busy)return;
  if(N.chats.length>=NV_MAX)return nvLimit();
  N.cid=null;N.log=[];nvHead();nvRender();           // chat lama tetap tersimpan di daftar
  const i=document.getElementById('nvin');if(i)i.focus();
}
function nvAskDelete(){
  const N=S.nv,c=nvCur();if(!c||N.busy)return;
  ov.innerHTML=`<div class="pov" id="pbk"><div class="pcard"><b style="font-size:1.1rem">Delete this chat?</b><p class="mut" style="margin:10px 0 18px">&ldquo;${esc(c.title)}&rdquo; and all its messages will be deleted. This can't be undone.</p><div class="row" style="gap:10px"><button class="btn ghost" style="flex:1" id="tclose">Cancel</button><button class="btn" style="flex:1;background:linear-gradient(135deg,#f33a6a,#c81e50);box-shadow:0 6px 20px rgba(243,58,106,.35)" data-nvdo="del">Delete</button></div></div></div>`;
}
document.addEventListener('click',e=>{
  const t=e.target,b=t.closest&&t.closest('button');
  if(b&&b.id==='nvmore'){e.stopPropagation();return nvMenu()}
  if(b&&b.id==='nvlist'){nvMenuClose();return nvDrawer()}
  const m=document.getElementById('nvmenu');
  if(m&&!(t.closest&&t.closest('#nvmenu')))nvMenuClose();
  if(b&&b.closest&&b.closest('#nvmenu')){
    const a=b.dataset.nvm;nvMenuClose();
    if(a==='new')return nvNewChat();
    if(a==='del')return nvAskDelete();
    if(a==='pin'){
      const c=nvCur();if(!c)return;c.pinned=!c.pinned;
      api('/nav/pin',{student_id:SID,chat_id:c.id,pinned:c.pinned},{quiet:true}).catch(()=>{c.pinned=!c.pinned});
    }
  }
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')nvMenuClose()});
window.addEventListener('scroll',nvMenuClose,{passive:true});
ov.addEventListener('click',async e=>{
  const b=e.target.closest('button');
  if(!b){if(e.target.id==='nvsbk')closeOv();return}
  const d=b.dataset,N=S.nv;
  try{
    if(d.nvopen){closeOv();return nvOpen(d.nvopen)}
    if(d.nvdo==='del'){
      const id=N.cid;closeOv();if(!id)return;
      await api('/nav/delete',{student_id:SID,chat_id:id});
      N.cid=null;N.log=[];
      try{N.chats=await api('/nav/chats/'+SID,null,{quiet:true})}catch(x){N.chats=N.chats.filter(c=>c.id!==id)}
      nvHead();nvRender();
    }
  }catch(err){}
});
ov.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b&&b.id==='pfreset'&&S.pf&&S.pf.arm){
    try{fetch('/api/nav/purge',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({student_id:SID}),keepalive:true})}catch(x){}
  }
},true);
/* END app5.js */
