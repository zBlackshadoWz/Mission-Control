// ===== Menú de 5 botones: agrupa las secciones sin quitar ninguna =====
(()=>{const G=[['Explorar','🔭',['misiones','mundos','sats']],['Volar','🚀',['vuelo','hangar']],['Lab','🧪',['lab']],['Cielo','🌌',['cielo']],['Carta','💌',['carta']]];
 const NOM={misiones:'Misiones',mundos:'Mundos',sats:'Satélites',vuelo:'Vuelo libre',hangar:'Hangar'},ult=G.map(g=>g[2][0]);
 const nav=document.querySelector('nav'),viejo={};nav.querySelectorAll('button[data-v]').forEach(b=>{viejo[b.dataset.v]=b;b.style.display='none'});
 const css=document.createElement('style');css.textContent='nav .grupo{flex:1;font-size:22px}nav .grupo span{display:block;font-size:12px}#subm{display:flex;gap:8px;padding:10px 12px 0}#subm[hidden]{display:none}#subm button{flex:1;padding:10px 4px;font-size:14px}';document.head.appendChild(css);
 const sub=document.createElement('div');sub.id='subm';const main=document.querySelector('main');main.parentNode.insertBefore(sub,main);
 const grupos=G.map(([n,i,v],k)=>{const b=document.createElement('button');b.className='grupo';b.innerHTML=i+'<span>'+n+'</span>';b.onclick=()=>viejo[ult[k]].click();nav.appendChild(b);return b});
 function marca(id){const k=G.findIndex(g=>g[2].includes(id));if(k<0)return;ult[k]=id;grupos.forEach((b,i)=>b.classList.toggle('on',i==k));
  const v=G[k][2];sub.hidden=v.length<2;sub.innerHTML=v.map(x=>`<button data-s="${x}" class="${x==id?'on':''}">${NOM[x]||x}</button>`).join('');
  sub.querySelectorAll('button').forEach(b=>b.onclick=()=>viejo[b.dataset.s].click());if(id=='carta')ajustaCarta()}
 const antes=vista;vista=function(id){antes(id);marca(id)};
 marca('misiones')})();
