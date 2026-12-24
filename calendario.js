// ===== Calendario lunar, mesversarios y lluvias de estrellas =====
const LLUVIAS={'1-3':'Cuadrántidas','4-22':'Líridas','5-6':'Eta Acuáridas','7-30':'Delta Acuáridas','8-12':'Perseidas','10-21':'Oriónidas','11-17':'Leónidas','12-14':'Gemínidas','12-22':'Úrsidas'};
let calM=new Date(new Date().getFullYear(),new Date().getMonth(),1);
const iconoL=el=>'🌑🌒🌓🌔🌕🌖🌗🌘'.match(/./gu)[Math.floor((el+22.5)/45)%8];
const meses_=d=>(d.getFullYear()-2026)*12+d.getMonth()-8;
function calendario(){const y=calM.getFullYear(),mo=calM.getMonth(),n=new Date(y,mo+1,0).getDate(),ini=(new Date(y,mo,1).getDay()+6)%7,hoy=new Date().toDateString();
 let h=`<div class="ctl"><button id="cal-a">◀</button><b style="flex:1;text-align:center">${calM.toLocaleDateString('es',{month:'long',year:'numeric'})}</b><button id="cal-s">▶</button></div><div class="cal">${['L','M','M','J','V','S','D'].map(d=>`<small>${d}</small>`).join('')}${'<span></span>'.repeat(ini)}`;
 for(let d=1;d<=n;d++){const f=new Date(y,mo,d,20),mv_=d==21&&meses_(f)>0;h+=`<button data-d="${d}" class="${f.toDateString()==hoy?'hoy':''}">${d}<span>${iconoL(lunaDat(+f).el)}</span><i>${mv_?'💞':LLUVIAS[(mo+1)+'-'+d]?'🌠':''}</i></button>`}
 const a=new Date();a.setHours(0,0,0,0);let p=new Date(a.getFullYear(),a.getMonth(),21);if(p<a)p.setMonth(p.getMonth()+1);const falta=Math.round((p-a)/864e5);
 $('#cal').innerHTML=h+`</div><p id="cal-i">💞 ${falta?`Faltan <b>${falta} días</b> para nuestro mes ${meses_(p)}.`:`<b>¡Hoy cumplimos ${meses_(p)} meses!</b>`}<br><small>Toca un día. 💞 mesversario · 🌠 lluvia de estrellas (fecha aproximada del máximo).</small></p>`;
 $('#cal-a').onclick=()=>{calM=new Date(y,mo-1,1);calendario()};$('#cal-s').onclick=()=>{calM=new Date(y,mo+1,1);calendario()};
 $$('#cal [data-d]').forEach(b=>b.onclick=()=>{const d=+b.dataset.d,f=new Date(y,mo,d,20),l=lunaDat(+f),ll=LLUVIAS[(mo+1)+'-'+d];CI.t=+f;refrescaCielo();
  $('#cal-i').innerHTML=`<b>${f.toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'})}</b><br>${iconoL(l.el)} ${nomFase(l.el)}, iluminada ${Math.round(l.ilum*100)} %.${d==21&&meses_(f)>0?`<br>💞 Cumplimos ${meses_(f)} meses.`:''}${ll?`<br>🌠 Lluvia de las ${ll}. Mejor de madrugada y lejos de luces.`:''}<br><small>El cielo de arriba muestra esa noche a las 8 p. m.</small>`})}
const cieloBase=iniCielo;
iniCielo=function(){cieloBase();calendario()};
