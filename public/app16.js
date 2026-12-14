(()=>{
// Teks soal/solusi/alasan boleh memuat \( ... \) (matematika sebaris, dirender KaTeX) dan {{math}} (tempat rumus tampil
// di tengah kalimat). Semua layar memakai observer ini, jadi tidak perlu mengubah tiap layar.
const RX=/\\\((.+?)\\\)/g;
const css=document.createElement('style');
css.textContent=`.imath{font-size:1.08em;white-space:nowrap}.imath .katex{font-size:1.05em}.mathgap{margin:6px 0}`;
document.head.appendChild(css);
function renderInline(tn){
  const s=tn.nodeValue;if(!s||s.indexOf('\\(')<0)return;
  const frag=document.createDocumentFragment();let last=0,m;RX.lastIndex=0;
  while((m=RX.exec(s))){
    if(m.index>last)frag.appendChild(document.createTextNode(s.slice(last,m.index)));
    const sp=document.createElement('span');sp.className='imath';frag.appendChild(sp);
    if(typeof tex==='function')tex(sp,m[1],false);else sp.textContent=m[1];
    last=m.index+m[0].length;
  }
  if(last<s.length)frag.appendChild(document.createTextNode(s.slice(last)));
  tn.replaceWith(frag);
}
function placeMath(tn){
  const s=tn.nodeValue;if(!s||s.indexOf('{{math}}')<0)return;
  const host=tn.parentElement;const M=host&&host.nextElementSibling&&host.nextElementSibling.classList.contains('math')?host.nextElementSibling:null;
  const [a,b]=s.split('{{math}}');
  if(!M){tn.nodeValue=(a+' '+b).replace(/\s+/g,' ');return}
  tn.nodeValue=a.trimEnd();
  const rest=document.createElement('div');rest.className='mathgap';rest.textContent=b.trim();
  M.after(rest);                                    // sisa kalimat sesudah rumus
  host.after(M);M.classList.add('mathgap');          // rumus pindah tepat sesudah kalimat pertama
}
function scan(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{
    const p=n.parentElement;if(!p||p.closest('.katex,script,style,textarea,.imath'))return NodeFilter.FILTER_REJECT;
    const v=n.nodeValue;return(v.indexOf('\\(')>=0||v.indexOf('{{math}}')>=0)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
  const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  nodes.forEach(n=>{if(n.nodeValue.indexOf('{{math}}')>=0)placeMath(n)});
  nodes.forEach(n=>{if(n.isConnected&&n.nodeValue.indexOf('\\(')>=0)renderInline(n)});
  // simbol yang tertunda saat KaTeX belum siap: rescan setelah flush
}
let busy=false;
const mo=new MutationObserver(()=>{if(busy)return;busy=true;queueMicrotask(()=>{try{scan(document.getElementById('app'));const o=document.getElementById('ov');o&&scan(o)}finally{busy=false}})});
[document.getElementById('app'),document.getElementById('ov')].forEach(e=>e&&mo.observe(e,{childList:true,subtree:true,characterData:true}));
})();
