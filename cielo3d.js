// ===== Cielo en 3D (mirar alrededor) y universo observable =====
const C3={yaw:0,pitch:.35,fov:85,u:null};
const dirH=(ra,dec)=>{const[al,az]=altaz(ra,dec);return dirA(al,az)},dirA=(al,az)=>{const a=al*rad,z=az*rad;return[Math.cos(a)*Math.sin(z),Math.sin(a),Math.cos(a)*Math.cos(z)]};
pintaCielo=function(){const[c,w,h]=lienzo($('#cielo'));if(!w||CI.modo=='uni')return;CI.obj=[];
 const cy=Math.cos(C3.yaw),sy=Math.sin(C3.yaw),cp=Math.cos(C3.pitch),sp=Math.sin(C3.pitch),f=w/2/Math.tan(C3.fov*rad/2);
 // cámara en el centro de la esfera: x=este, y=arriba, z=norte
 const P=v=>{const x=v[0]*cy-v[2]*sy,z=v[0]*sy+v[2]*cy,y=v[1]*cp-z*sp,d=v[1]*sp+z*cp;return d>.15?[w/2+x/d*f,h/2-y/d*f]:null},Q=(ra,dec)=>{const v=dirH(ra,dec);return CI.modo=='hoy'&&v[1]<0?null:P(v)};
 const dia=altaz(...ecu(lonSol(CI.t),0))[0],g=c.createLinearGradient(0,0,0,h),col=CI.modo!='hoy'?['#010209','#050a1c']:dia>0?['#1c4a8c','#6ea3d8']:dia>-12?['#0c1540','#4a3560']:['#02030c','#0b1230'];g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let l=0;l<360;l+=3){const p=Q(...galEc(l));if(!p)continue;const k=Math.max(0,Math.cos(l*rad)),r=f*(.07+.08*k),gr_=c.createRadialGradient(p[0],p[1],0,p[0],p[1],r);gr_.addColorStop(0,`rgba(190,180,255,${.07+.09*k})`);gr_.addColorStop(1,'#0000');c.fillStyle=gr_;c.fillRect(p[0]-r,p[1]-r,2*r,2*r)}
 for(let i=0;i<1800;i++){const p=Q((i*7.13798)%24,Math.asin((i*.6180339%1)*2-1)/rad);if(p){c.fillStyle=i%7?'#ffffff55':'#ffffffaa';c.fillRect(p[0],p[1],1.2,1.2)}}
 c.font='11px system-ui';c.textAlign='center';c.lineWidth=1;
 for(const n in CONS){let sx=0,sz=0,k=0;c.strokeStyle='#7f9cff77';for(const tr of CONS[n].split('|')){let ant=null;for(const s of tr.split(' ')){const e=EST[s.replace('_',' ')],p=Q(e[0],e[1]);if(p){if(ant){c.beginPath();c.moveTo(...ant);c.lineTo(...p);c.stroke()}sx+=p[0];sz+=p[1];k++}ant=p}}if(k>1){c.fillStyle='#8fa8ffcc';c.fillText(n,sx/k,sz/k-6)}}
 const punto=(p,r,col,nom,info,rot)=>{c.fillStyle=col;c.shadowColor=col;c.shadowBlur=r*3;c.beginPath();c.arc(p[0],p[1],r,0,7);c.fill();c.shadowBlur=0;if(rot){c.fillStyle='#e8e4ff';c.fillText(nom,p[0],p[1]-r-5)}CI.obj.push({p,nom,info})};
 for(const n in EST){const[ra,dec,mg]=EST[n],p=Q(ra,dec);if(p)punto(p,Math.max(1,3.4-mg*.8),['Betelgeuse','Antares','Aldebarán','Arturo','Gacrux'].includes(n)?'#ffbf8a':'#dfe8ff',n,'Estrella de magnitud '+mg+(DIST[n]?', a unos '+DIST[n].toLocaleString('es')+' años luz. La luz que ves salió hace ese tiempo.':'.'),mg<1.3||C3.fov<50)}
 for(const[n,ra,dec,tp,info]of PROF){const p=Q(ra,dec);if(!p)continue;const k={g:'#c9a6ff',n:'#ff8fab',c:'#8fe3ff',a:'#ffb35c'}[tp];c.strokeStyle=k;c.beginPath();tp=='g'?c.ellipse(p[0],p[1],9,4.5,.6,0,7):c.arc(p[0],p[1],6,0,7);c.stroke();CI.obj.push({p,nom:n,info});if(C3.fov<60){c.fillStyle=k;c.fillText(n.split(' · ').pop(),p[0],p[1]+19)}}
 const E=pos('Tierra',CI.t);for(const n in PLI){const q=pos(n,CI.t),dx=q[0]-E[0],dy=q[1]-E[1],p=Q(...ecu(norm(Math.atan2(dy,dx)/rad),0));if(p)punto(p,n=='Venus'||n=='Júpiter'?5:3.5,COL[n],n,PLI[n]+' Ahora está a '+(Math.hypot(dx,dy)*149.6).toFixed(0)+' millones de km.',true)}
 const lu=lunaDat(CI.t),pl=Q(...lu.ec);if(pl)punto(pl,9,'#f1eedc','Luna',nomFase(lu.el)+', iluminada al '+Math.round(lu.ilum*100)+' %.',true);
 const ps=Q(...ecu(lonSol(CI.t),0));if(ps)punto(ps,11,'#ffd36b','Sol','Nuestra estrella. Su luz tarda 8 minutos en llegar.',true);
 if(CI.modo=='hoy'){ // suelo y puntos cardinales
  const H=[];for(let az=0;az<360;az+=3)H.push([P(dirA(0,az)),P(dirA(0,az+3)),P(dirA(-70,az+3)),P(dirA(-70,az))]);c.fillStyle='#07120e';for(const q of H)if(q.every(Boolean)){c.beginPath();q.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.closePath();c.fill();c.strokeStyle='#07120e';c.stroke()}
  c.fillStyle='#ffd97d';c.font='bold 15px system-ui';for(const[t,az]of[['N',0],['E',90],['S',180],['O',270]]){const p=P(dirA(2,az));if(p)c.fillText(t,p[0],p[1])}}
 const o=CI.obj.find(o=>o.nom==CI.sel);if(o){c.strokeStyle='#ffd97d';c.lineWidth=2;c.beginPath();c.arc(o.p[0],o.p[1],13,0,7);c.stroke()}};
const DIST={Sirio:8.6,Canopo:310,'Alfa Centauri':4.37,Arturo:37,Vega:25,Capella:43,Rigel:860,Proción:11.5,Achernar:139,Betelgeuse:550,Hadar:390,Altair:16.7,Acrux:320,Aldebarán:65,Antares:550,Espiga:250,Pólux:34,Fomalhaut:25,Deneb:2600,Polaris:430};
// --- Universo observable: distancia en escala logarítmica ---
const UNI=[['Sol (nosotros)',0,0,0,'Aquí estamos.'],...Object.entries(DIST).map(([n,d])=>[n,EST[n][0],EST[n][1],d,'Estrella a '+d.toLocaleString('es')+' años luz.']),
 ...[['M45 · Pléyades',440],['M42 · Nebulosa de Orión',1350],['M57 · Nebulosa del Anillo',2300],['M1 · Nebulosa del Cangrejo',6500],['Centro galáctico · Sagitario A*',26000],['Nube Mayor de Magallanes',160000],['M31 · Galaxia de Andrómeda',2.5e6],['M51 · Galaxia del Remolino',2.3e7],['M104 · Galaxia del Sombrero',3e7],['M87',5.4e7]].map(([n,d])=>{const o=PROF.find(x=>x[0]==n);return[n,o[1],o[2],d,o[4]]}),
 ['Cuásar 3C 273',12.485,2.05,2.4e9,'El núcleo brillantísimo de una galaxia lejana. Su luz viajó unos 2.400 millones de años.'],['Borde del universo observable',12,60,4.65e10,'Unos 46.000 millones de años luz. No es una pared: es lo más lejos de donde nos ha podido llegar información.']];
const escU=d=>d?Math.log10(d):0,dirU=(ra,dec,r)=>{const a=ra*15*rad,d=dec*rad;return[r*Math.cos(d)*Math.cos(a),r*Math.sin(d),-r*Math.cos(d)*Math.sin(a)]};
function uDibuja(m,C){const R=escU(4.65e10),web=[];for(let k=0;k<2600;k++){const p=dirU(azar(k)*24,Math.asin(azar(k+1)*2-1)/rad,6.3+azar(k+2)*(R-6.3));web.push(C.cam(p))}m.linea(web,[.55,.6,1,.45],true,1.6);
 for(const[r,t]of[[1,'10 años luz'],[3,'1.000 años luz'],[5,'100.000 años luz'],[7,'10 millones'],[9,'1.000 millones'],[R,'46.000 millones']]){const o=[];for(let k=0;k<=96;k++){const a=k/96*6.283;o.push(C.cam([r*Math.cos(a),0,r*Math.sin(a)]))}m.linea(o,[.5,.6,1,.35]);C.marca(C.cam([0,0,r]),t,'#8fa8ff',undefined,0)}
 UNI.forEach(([n,ra,dec,d],i)=>{const p=dirU(ra,dec,escU(d)),q=C.cam(p);m.linea([C.cam([0,0,0]),q],[.7,.7,1,.12]);C.marca(q,d>=1e5||!d||C.dist<16?n.split(' · ').pop():'',d==0?'#ffd97d':d<1e4?'#dfe8ff':d<1e6?'#ff8fab':'#c9a6ff',i,d?3:6)})}
function uToca(i){const[n,,,d,t]=UNI[i];$('#ci').innerHTML=`<b>${n}</b><br>${t}${d?'<br><small>Distancia: '+d.toLocaleString('es')+' años luz (aproximada).</small>':''}`}
function modoCielo(){const u=CI.modo=='uni';$('#cielo').hidden=u;$('#uni3').hidden=!u;$$('[data-ci]').forEach(b=>b.classList.toggle('on',b.dataset.ci==CI.modo));
 if(u){if(!C3.u)C3.u=visor($('#uni3'),{dist:28,min:4,max:60,pitch:.55,dibuja:uDibuja,toca:uToca});C3.u&&C3.u.arranca();$('#ci').innerHTML='Cada anillo es 100 veces más lejos que el anterior. Gira, acerca y toca un objeto. Los puntos del fondo solo ilustran las galaxias lejanas.'}else pintaCielo()}
iniCielo=function(){if(!CI.listo){CI.listo=1;const cv=$('#cielo'),P=new Map();let mov=0,d0=0;
  const zoom=k=>{C3.fov=Math.max(12,Math.min(110,C3.fov/k));pintaCielo()};
  cv.onpointerdown=e=>{P.set(e.pointerId,[e.clientX,e.clientY]);mov=0;cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{const a=P.get(e.pointerId);if(!a)return;P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size==2){const[m,n]=[...P.values()],d=Math.hypot(m[0]-n[0],m[1]-n[1]);if(d0)zoom(d/d0);d0=d;mov=99}else{const dx=e.clientX-a[0],dy=e.clientY-a[1],k=C3.fov*rad/cv.clientWidth;mov+=Math.abs(dx)+Math.abs(dy);C3.yaw-=dx*k;C3.pitch=Math.max(-1.5,Math.min(1.5,C3.pitch+dy*k));pintaCielo()}};
  cv.onpointerup=cv.onpointercancel=e=>{P.delete(e.pointerId);d0=0;if(mov<8&&e.type=='pointerup'){const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,m=26;for(const o of CI.obj){const k=Math.hypot(o.p[0]-x,o.p[1]-y);if(k<m){m=k;b=o}}if(b){CI.sel=b.nom;$('#ci').innerHTML=`<b>${b.nom}</b><br>${b.info}${CUERPOS[b.nom]?'<br><button id="ci3">🪐 Verlo en 3D</button>':''}`;if($('#ci3'))$('#ci3').onclick=()=>{MU_=b.nom;vista('mundos')};pintaCielo()}}};
  cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.15:.87)};$('#ci-mas').onclick=()=>zoom(1.35);$('#ci-menos').onclick=()=>zoom(.74);
  $$('[data-ci]').forEach(b=>b.onclick=()=>{CI.modo=b.dataset.ci;modoCielo()});
  $('#ci-fecha').onchange=e=>{const t=+new Date(e.target.value);if(t){CI.t=t;refrescaCielo()}};
  $('#ci-ahora').onclick=()=>{CI.t=Date.now();refrescaCielo()};$('#ci-primer').onclick=()=>{CI.t=+new Date('2026-09-21T20:00:00-05:00');refrescaCielo()};
  $('#ci-gps').onclick=()=>navigator.geolocation?.getCurrentPosition(p=>{CI.lat=p.coords.latitude;CI.lon=p.coords.longitude;CI.lugar='Tu ubicación';refrescaCielo()},()=>{$('#ci-lugar').textContent='No se pudo obtener la ubicación; sigo con Bogotá.'})}
 refrescaCielo();modoCielo()};
