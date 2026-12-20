/* mmexpr.js: pembaca ekspresi matematika kecil (tanpa eval) untuk alat interaktif di materi bacaan.
   Mendukung x, pi, e, + - * / ^, kurung, perkalian tersirat (5x, 3(x+1), 2sin(x)), dan sin cos tan sqrt abs ln exp.
   Sudut dalam radian. Dipakai browser (window.mmExpr) dan tes node (module.exports). */
(function(root,f){var m=f();if(typeof module==='object'&&module.exports)module.exports=m;else root.mmExpr=m})(this,function(){
var FN={sin:Math.sin,cos:Math.cos,tan:Math.tan,sqrt:Math.sqrt,abs:Math.abs,ln:Math.log,exp:Math.exp};
function tokenize(s){
  s=String(s).toLowerCase().replace(/\s+/g,'').replace(/×|·/g,'*').replace(/÷/g,'/').replace(/−|–/g,'-').replace(/π/g,'pi').replace(/√/g,'sqrt').replace(/²/g,'^2').replace(/³/g,'^3');
  var t=[],i=0,m;
  while(i<s.length){
    var r=s.slice(i);
    if((m=/^(\d+\.?\d*|\.\d+)/.exec(r))){t.push({k:'n',v:parseFloat(m[1])});i+=m[1].length;continue}
    if((m=/^(sin|cos|tan|sqrt|abs|ln|exp)/.exec(r))){t.push({k:'f',v:m[1]});i+=m[1].length;continue}
    if(r.slice(0,2)==='pi'){t.push({k:'n',v:Math.PI,c:1});i+=2;continue}
    if(r[0]==='e'){t.push({k:'n',v:Math.E,c:1});i++;continue}
    if(r[0]==='x'){t.push({k:'x'});i++;continue}
    if('+-*/^()'.indexOf(r[0])>=0){t.push({k:r[0]});i++;continue}
    throw new Error('Unexpected "'+r[0]+'"');
  }
  return t;
}
// grammar: sum := prod (('+'|'-') prod)* ; prod := unary (('*'|'/'|implicit) unary)* ; unary := '-' unary | pow ; pow := atom ('^' unary)? ; atom := n | x | f atom-or-paren | '(' sum ')'
function parse(src){
  var T=tokenize(src),p=0;
  if(!T.length)throw new Error('Empty');
  var peek=function(){return T[p]},next=function(){return T[p++]};
  function startsAtom(t){return t&&(t.k==='n'||t.k==='x'||t.k==='f'||t.k==='(')}
  function sum(){var a=prod();while(peek()&&(peek().k==='+'||peek().k==='-')){var o=next().k,b=prod();a={t:o,a:a,b:b}}return a}
  function prod(){var a=unary();for(;;){var t=peek();
    if(t&&(t.k==='*'||t.k==='/')){next();var b=unary();a={t:t.k,a:a,b:b}}
    else if(startsAtom(t)){var b2=unary();a={t:'*',a:a,b:b2}}   // perkalian tersirat
    else break}return a}
  function unary(){var t=peek();if(t&&t.k==='-'){next();return {t:'neg',a:unary()}}if(t&&t.k==='+'){next();return unary()}return pow()}
  function pow(){var a=atom();if(peek()&&peek().k==='^'){next();return {t:'^',a:a,b:unary()}}return a}
  function atom(){var t=next();if(!t)throw new Error('Unfinished');
    if(t.k==='n')return {t:'n',v:t.v};
    if(t.k==='x')return {t:'x'};
    if(t.k==='f'){var arg=atom();return {t:'f',f:t.v,a:arg}}
    if(t.k==='('){var e=sum();var c=next();if(!c||c.k!==')')throw new Error('Missing )');return e}
    throw new Error('Unexpected "'+t.k+'"')}
  var e=sum();if(p<T.length)throw new Error('Unexpected "'+T[p].k+'"');return e;
}
function ev(n,x){
  switch(n.t){
    case 'n':return n.v;case 'x':return x;
    case 'neg':return -ev(n.a,x);
    case '+':return ev(n.a,x)+ev(n.b,x);case '-':return ev(n.a,x)-ev(n.b,x);
    case '*':return ev(n.a,x)*ev(n.b,x);case '/':return ev(n.a,x)/ev(n.b,x);
    case '^':return Math.pow(ev(n.a,x),ev(n.b,x));
    case 'f':return FN[n.f](ev(n.a,x));
  }
}
function compile(src){var ast=parse(src);return {ast:ast,f:function(x){return ev(ast,x)}}}
// Substitusi x=a: jenis hasilnya (angka, k/0, 0/0) menurut bentuk pecahan paling luar.
function substitute(c,a){
  var Z=1e-9,r=c.ast;
  if(r.t==='/'){
    var nu=ev(r.a,a),de=ev(r.b,a);
    if(Math.abs(de)<Z&&Math.abs(nu)<Z)return {kind:'zero-zero',num:nu,den:de};
    if(Math.abs(de)<Z)return {kind:'k-zero',num:nu,den:de};
    return {kind:'number',value:nu/de};
  }
  var v=ev(r,a);
  return isFinite(v)?{kind:'number',value:v}:{kind:'undefined',value:v};
}
function nice(v){   // desimal -> pecahan sederhana bila cocok
  if(!isFinite(v))return null;
  if(Math.abs(v-Math.round(v))<1e-6)return String(Math.round(v));
  for(var d=2;d<=12;d++){var n=Math.round(v*d);if(Math.abs(v-n/d)<2e-5*Math.max(1,Math.abs(v)))return n+'/'+d}
  return null;
}
return {compile:compile,substitute:substitute,nice:nice,parse:parse};
});
