(() => {
'use strict';
const $=id=>document.getElementById(id),root=document.documentElement,en=root.lang==='en';
const msg=(es,eng)=>en?eng:es;
const fmt=x=>x.toLocaleString(en?'en-US':'es-AR',{maximumFractionDigits:2});
function remember(key,v){try{localStorage.setItem(key,v);return true}catch{return false}}
const range=['prob','loss','review'];
function compute(){
  const [p,c,h]=range.map(i=>+$(i).value), v=Math.round((100-p)*c)/100, allowed=$('permit').checked;
  range.forEach((n,i)=>$(n+'V').textContent=fmt([p,c,h][i])+(i?' u.':' %'));
  const result=$('result');
  result.textContent=!allowed?msg('⊘ Sin autorización','⊘ Not authorized'):v===h?msg('Igual costo','Equal cost'):v<h?msg('✓ Marcar','✓ Flag'):msg('? Preguntar','? Ask');
  result.style.color='var(--'+(!allowed?'abstain':v===h?'ink':v<h?'act':'ask')+')';
  $('calc').textContent=msg('Marcar cuesta en promedio ','Expected cost of flagging is ')+fmt(v)+msg(' u. y consultar, ',' units. Review costs ')+fmt(h)+' u. '+(h>c?msg('Consultar siempre cuesta más.','Review always costs more.'):msg('Umbral de indiferencia ','Break-even threshold ')+fmt(100*(1-h/c))+' %.')+(!allowed?msg(' El permiso prevalece.',' Permission takes precedence.'):'');
}
for(const n of [...range,'permit'])$(n).oninput=compute;
$('reset').onclick=()=>{range.forEach(n=>$(n).value=$(n).defaultValue);$('permit').checked=true;compute()};
compute();
const logkey='ca-iir-journal-v1',tasks=[...document.querySelectorAll('.task')];
try{const obj=JSON.parse(localStorage.getItem(logkey));if(obj&&Array.isArray(obj.done)){tasks.forEach((t,i)=>t.checked=!!obj.done[i]);$('note').value=obj.note||''}}catch{}
function log(write){
 const done=tasks.map(t=>t.checked),n=done.filter(Boolean).length;
 $('done').textContent=n+' / '+tasks.length;
 $('fill').style.width=(100*n/tasks.length)+'%';
 if(write&&!remember(logkey,JSON.stringify({done,note:$('note').value})))$('saveinfo').textContent=msg('Solo en memoria. Exportá antes de salir.','Session only. Export before leaving.');
}
for(const el of [...tasks,$('note')])el.oninput=()=>log(true);
log(false);
$('download').onclick=()=>{
 const data=['Information, Intelligence and Reality',new Date().toLocaleDateString(),...tasks.map(t=>(t.checked?'[x] ':'[ ] ')+t.nextElementSibling.textContent),'',$('note').value].join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download='IIR-90d.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
};
const dialog=document.querySelector('dialog');
if(dialog.showModal)document.querySelectorAll('.zoom').forEach(b=>{
 b.hidden=false;b.onclick=()=>{const f=b.closest('figure').cloneNode(true),close=f.querySelector('button');close.textContent=msg('Cerrar ×','Close ×');close.onclick=()=>dialog.close();dialog.replaceChildren(f);dialog.showModal();dialog.scrollTop=0;close.focus()}
});
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
function langLink(){$('lang').href=(en?'./':'./en.html')+location.hash}
langLink();window.addEventListener('hashchange',langLink);
window.addEventListener('scroll',()=>{$('progress').style.width=(100*scrollY/Math.max(1,root.scrollHeight-innerHeight))+'%'},{passive:true});
function paint(){
 const light=root.dataset.theme==='light',ink=light?'#15130f':'#f5f5f5',tau=2*Math.PI;
 let seed=93;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const c=$('knot').getContext('2d');c.clearRect(0,0,1100,1100);c.fillStyle=c.strokeStyle=ink;
 c.save();c.translate(550,540);
 for(const r of [330,474,496]){c.globalAlpha=.17;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
 for(let i=0;i<120;i++){c.rotate(tau/120);c.globalAlpha=i%10?.36:.9;c.fillRect(0,-497,1.6,i%10?9:23)}
 for(let i=0;i<85;i++){
  const u=i*tau/85;c.beginPath();c.globalAlpha=.1;
  for(let j=0;j<500;j++){
   const t=j*tau/499,r=262+98*Math.cos(3*t)+73*Math.cos(u),x=r*Math.cos(2*t),y=r*Math.sin(2*t),z=134*Math.sin(3*t)+74*Math.sin(u);
   const X=x*.92-.36*y,Y=.29*x+.71*y+.61*z;
   c.lineTo(X,Y);
   if(random()<.27){let s=.8+random()**3*3;c.globalAlpha=.27+.72*random();c.fillRect(X+random()*6,Y+random()*6,s,s);c.globalAlpha=.08}
  }c.stroke()
 }
 c.globalAlpha=1;c.beginPath();c.arc(0,0,7,0,tau);c.fill();c.restore();
 const h=document.querySelector('.blackhole').getContext('2d');
 h.clearRect(0,0,1500,420);h.save();h.translate(750,210);h.rotate(-.095);h.fillStyle='#fff';
 for(let i=0;i<1900;i++){h.globalAlpha=random()*.7;h.fillRect(random()*1600-800,random()*590-295,1.4,1.4)}
 for(let i=0;i<82000;i++){const a=random()*tau,r=125+random()**2*660,x=r*Math.cos(a),y=r*.12*Math.sin(a)+(random()-.5)*(10+r*.04);
 h.globalAlpha=(.91-r/980)*random();h.fillRect(x,y+(Math.sin(a)<0?-120-random()**2*30:20)*Math.exp(-x*x/35000),2,1.5)}
 h.globalAlpha=1;h.shadowColor='#fff';h.shadowBlur=25;
 for(const [r,col] of [[125,'#fff'],[122,'#030303']]){h.fillStyle=col;h.beginPath();h.arc(0,0,r,0,tau);h.fill()}
 h.shadowBlur=0;h.fillStyle='#fff';
 for(let i=0;i<12000;i++){const x=random()*540-270;h.globalAlpha=.65*Math.max(0,1-Math.abs(x)/270);h.fillRect(x,42-18*x*x/72900+random()**2*20,2,1.5)}
 h.restore()
}
$('theme').onclick=()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';remember('ca-theme',root.dataset.theme);paint()};
paint();
})();
