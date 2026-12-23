addEventListener('error',e=>{const d=document.getElementById('err')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'err'}));d.textContent='Error: '+e.message+' ('+(e.filename||'').split('/').pop()+':'+e.lineno+')'});
if(typeof MISIONES=='undefined')document.body.insertAdjacentHTML('afterbegin','<div id="err">No se encontró misiones.js: súbelo junto a index.html (sin carpetas).</div>');
const MIS=typeof MISIONES=='undefined'?[]:MISIONES,GRS=typeof GRUPOS=='undefined'?[]:GRUPOS;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],rad=Math.PI/180,F=d=>+new Date(d+'T00:00:00Z');
// ===== Efemérides aproximadas (elementos keplerianos de la NASA/JPL, 1800-2050) =====
const EL={Mercurio:[.38709927,.20563593,77.45779628,252.25032350,149472.67411175],Venus:[.72333566,.00677672,131.60246718,181.97909950,58517.81538729],Tierra:[1.00000261,.01671123,102.93768193,100.46457166,35999.37244981],Marte:[1.52371034,.0933941,-23.94362959,-4.55343205,19140.30268499],Júpiter:[5.202887,.04838624,14.72847983,34.39644051,3034.74612775],Saturno:[9.53667594,.05386179,92.59887831,49.95424423,1222.49362201],Urano:[19.18916464,.04725744,170.9542763,313.23810451,428.48202785],Neptuno:[30.06992276,.00859048,44.96476227,-55.12002969,218.45945325],Plutón:[39.48168677,.24880766,224.06891629,238.92903833,145.20780515]};
const COL={Mercurio:'#b5b0a8',Venus:'#e5c27a',Tierra:'#4f9bff',Marte:'#d9714a',Júpiter:'#d9a878',Saturno:'#e8c887',Urano:'#9fdde2',Neptuno:'#4466e0',Plutón:'#c9ad93'};
function pos(c,t){const[a,e,w,L0,k]=EL[c],T=(t/864e5+2440587.5-2451545)/36525,M=((L0+k*T-w)%360)*rad;let E=M;for(let i=0;i<9;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
 const nu=2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2)),r=a*(1-e*Math.cos(E)),l=nu+w*rad;return[r*Math.cos(l),r*Math.sin(l)]}
const cr=(P,i,u)=>{const n=P.length,p0=P[Math.max(i-1,0)],p1=P[i],p2=P[i+1],p3=P[Math.min(i+2,n-1)],u2=u*u,u3=u2*u;
 return[0,1].map(k=>.5*(2*p1[k]+(p2[k]-p0[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u2+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*u3))};
// ===== Navegación =====
function vista(id){$$('main>section').forEach(s=>s.hidden=s.id!='v-'+id);$$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==id));if(id=='sats')iniSats();else sats_on=false;if(id=='hangar')iniHangar();else pausaHangar();if(id=='cielo')iniCielo();if(id=='mundos')iniMundos();if(id=='lab')iniLab();if(id!='misiones'){parar();cancelAnimationFrame(escRaf);$('#v-detalle').hidden=true}else{$('#v-detalle').hidden=true;pintaExplora()}}
$$('nav button').forEach(b=>b.onclick=()=>vista(b.dataset.v));
// ===== Misiones =====
let filtro='Todas';
const CATS=['Todas','Luna','Planetas','Tripuladas','Estaciones y telescopios','Sol y asteroides','En memoria'],RES={ok:'✅ Cumplida',activa:'🛰️ En curso',parcial:'⚠️ Parcial, todos a salvo',fallo:'❌ Fallida',tragedia:'🕯️ En memoria'};
const enCat=(m,c)=>c=='Todas'||m.cat.includes(c);
function lista(){const q=$('#mbusca').value.toLowerCase();$('#grid').innerHTML=[...MIS].sort((a,b)=>a.año-b.año).filter(m=>enCat(m,filtro)&&(!q||(m.n+' '+m.año+' '+(m.dest||'')+' '+m.desc+' '+m.fases.map(f=>f[1]).join(' ')).toLowerCase().includes(q))).map(m=>`<button class="card" data-id="${m.id}"><small>${m.año} · ${RES[m.res]}</small><b>${m.n}</b><span>${m.desc}</span></button>`).join('')||'<p>No hay misiones con ese nombre.</p>';
 $$('#grid .card').forEach(b=>b.onclick=()=>abre(b.dataset.id))}
$('#cats').innerHTML=CATS.map(c=>`<button data-f="${c}" class="${c=='Todas'?'on':''}">${c} (${MIS.filter(m=>enCat(m,c)).length})</button>`).join('');
const ponFiltro=c=>{filtro=c;$$('#cats button').forEach(x=>x.classList.toggle('on',x.dataset.f==c));lista()};
$$('#cats button').forEach(b=>b.onclick=()=>ponFiltro(b.dataset.f));$('#mbusca').oninput=lista;
// Mapa de exploración
const DEST=[['Sol',.05,.5,16,'#ffd36b','Parker'],['Mercurio',.15,.33,5,'#b5b0a8','Mercurio'],['Venus',.23,.66,8,'#e5c27a','Venus'],['Tierra',.33,.42,10,'#4f9bff','Órbita'],['Luna',.4,.7,5,'#d8d5c8','Luna'],['Marte',.5,.34,8,'#d9714a','Marte'],['Asteroides',.58,.68,6,'#a8937a','Asteroide'],['Júpiter',.68,.38,16,'#d9a878','Júpiter'],['Saturno',.79,.66,13,'#e8c887','Saturno'],['Urano',.86,.32,9,'#9fdde2','Urano'],['Neptuno',.93,.62,9,'#4466e0','Neptuno'],['Más allá',.95,.2,4,'#fff','Plutón']];
function pintaExplora(){const[c,w,h]=lienzo($('#explora'),170);if(!w)return;for(let i=0;i<90;i++){c.fillStyle='#ffffff55';c.fillRect(i*97.7%w,i*i*13.3%h,1,1)}c.strokeStyle='#ffffff22';c.setLineDash([2,5]);c.beginPath();DEST.forEach(([,x,y],i)=>c[i?'lineTo':'moveTo'](x*w,y*h));c.stroke();c.setLineDash([]);c.font='10px system-ui';c.textAlign='center';
 for(const[n,x,y,r,col]of DEST){c.fillStyle=col;c.shadowColor=col;c.shadowBlur=n=='Sol'?20:8;c.beginPath();c.arc(x*w,y*h,r*Math.min(1,w/420+.15),0,7);c.fill();c.shadowBlur=0;if(n=='Saturno'){c.strokeStyle='#e8c887';c.beginPath();c.ellipse(x*w,y*h,r*1.8,r*.5,-.3,0,7);c.stroke()}c.fillStyle='#cfc9ee';c.fillText(n,x*w,y*h+r+13)}}
$('#explora').onclick=e=>{const r=e.target.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b,d=40;for(const D of DEST){const k=Math.hypot(D[1]*r.width-x,D[2]*r.height-y);if(k<d){d=k;b=D}}if(!b)return;ponFiltro('Todas');$('#mbusca').value=b[5];lista();$('#mbusca').scrollIntoView({behavior:'smooth'})};
// Imágenes reales (Wikipedia y archivo de la NASA); necesitan internet
async function fotos(m){const caja=$('#fotos');caja.innerHTML='<small>Buscando imágenes…</small>';const L=[];
 const json=u=>fetch(u).then(r=>r.ok?r.json():0).catch(()=>0);
 const[wk,na]=await Promise.all([json('https://es.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(m.wiki)),m.nasa?json('https://images-api.nasa.gov/search?media_type=image&page_size=6&q='+encodeURIComponent(m.nasa)):0]);
 if(M!==m)return;
 if(wk?.thumbnail)L.push([wk.thumbnail.source,m.n+' · Wikipedia',wk.content_urls?.desktop?.page]);
 for(const it of(na?.collection?.items||[]).slice(0,6))if(it.links?.[0])L.push([it.links[0].href,(it.data?.[0]?.title||'')+' · NASA',it.links[0].href]);
 caja.innerHTML=L.map(([s,t,u])=>`<a href="${encodeURI(decodeURI(u||s))}" target="_blank" rel="noopener"><img src="${encodeURI(decodeURI(s))}" loading="lazy" alt=""><small>${t.replace(/</g,'&lt;')}</small></a>`).join('')||'<small>No se pudieron cargar imágenes. Revisa la conexión.</small>';
 if(wk?.extract)$('#dd').insertAdjacentHTML('beforeend',`<p><small>Más (Wikipedia): ${wk.extract.replace(/</g,'&lt;')}</small></p>`)}
// Recreación de cada momento
let M,wp,raf,tmax,tmin,escRaf,CI_f=-1,escIni=0;
const NOMESC={L:'Despegue',O:'En órbita',S:'Sobrevuelo',A:'Aterrizaje',R:'Regreso a la Tierra',W:'Caminata espacial',D:'Acoplamiento',F:'Falla a bordo',M:'En memoria'};
function escena(n){if($('#v-detalle').hidden||$('#v-misiones').parentNode.hidden)return;const cv=$('#escena'),r=cv.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){const[c,w,h]=lienzo(cv,320);escenaMision(c,w,h,M,CI_f,n,escIni)}escRaf=requestAnimationFrame(escena)}
function ponEscena(i){if(i===CI_f)return;CI_f=i;escIni=performance.now();const f=M.fases[i];$('#esct').innerHTML=`<b>${NOMESC[f[2]]}</b> · ${f[1]}`}
function abre(id){M=MIS.find(m=>m.id==id);parar();cancelAnimationFrame(escRaf);$('#v-misiones').hidden=true;$('#v-detalle').hidden=false;$('#dt').textContent=M.n;$('#dres').textContent=RES[M.res]+' · '+M.desc;
 wp=M.fases.map(([d,x,e,c])=>M.tipo=='planeta'?{t:F(d),x,c}:{t:F(d),u:c,x});tmin=wp[0].t;tmax=wp.at(-1).t;$('#tl').value=0;abreTrayectoria(M);
 if(TR.tipo=='sol'){tmax=Math.max(tmax,TR.P.at(-1)[0]);tmin=Math.min(tmin,TR.P[0][0])}
 $('#fases').innerHTML=wp.map((w,i)=>`<li><button data-i="${i}"><small>${new Date(w.t).toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}${w.c&&M.tipo=='planeta'?' · '+w.c:''}</small>${w.x}</button></li>`).join('');
 $$('#fases button').forEach(b=>b.onclick=()=>{parar();const i=+b.dataset.i;$('#tl').value=Math.ceil(1000*(wp[i].t-tmin)/(tmax-tmin||1));dibuja();ponEscena(Math.min(i,M.fases.length-1));$('#escena').scrollIntoView({behavior:'smooth',block:'center'})});
 $('#dd').innerHTML=M.hist.split('\n').map(p=>`<p>${p}</p>`).join('');
 $('#dtec').innerHTML=[['Cohete',M.lan],['Masa de la nave',M.masa],['Tripulación',M.trip||'Sin tripulación'],['Duración',M.dur]].filter(x=>x[1]).map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('');
 CI_f=-1;ponEscena(0);dibuja();fotos(M);escRaf=requestAnimationFrame(escena);scrollTo(0,0)}
$('#atras').onclick=()=>{parar();cancelAnimationFrame(escRaf);$('#v-detalle').hidden=true;$('#v-misiones').hidden=false};
const tAct=()=>tmin+(tmax-tmin)*$('#tl').value/1000;
function seg(t){if(wp.length<2)return[0,0];let i=0;while(i<wp.length-2&&t>wp[i+1].t)i++;return[i,Math.max(0,Math.min(1,(t-wp[i].t)/(wp[i+1].t-wp[i].t||1)))]}
function dibuja(){const t=tAct();$('#fecha').textContent=new Date(t).toLocaleDateString('es',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 let k=0;wp.forEach((w,j)=>{if(w.t<=t)k=j});$$('#fases li').forEach((li,j)=>li.classList.toggle('on',j==k));ponEscena(Math.min(k,M.fases.length-1))}
$('#tl').oninput=dibuja;$('#seguir').onclick=()=>{GIRA=!GIRA;$('#seguir').classList.toggle('on',GIRA);if(vm3)vm3.dist*=GIRA?.35:1/.35};
function parar(){cancelAnimationFrame(raf);$('#play').textContent='▶ Reproducir';$('#play').dataset.on=''}
$('#play').onclick=()=>{if($('#play').dataset.on)return parar();if($('#tl').value>=1000)$('#tl').value=0;$('#play').dataset.on=1;$('#play').textContent='⏸ Pausar';
 (function f(){const v=+$('#tl').value+1.2;$('#tl').value=Math.min(1000,v);dibuja();if(v<1000&&$('#play').dataset.on)raf=requestAnimationFrame(f);else parar()})()};
addEventListener('resize',()=>{if(!$('#v-sats').hidden)tamT();if(!$('#v-misiones').hidden)pintaExplora();if(!$('#v-cielo').hidden)pintaCielo()});
// ===== Satélites =====
let sats=[],tierra,tc,TW,TH,land=null,sel=null,sats_on=false,iniciado=0,tick;
const gsel=$('#grupo');gsel.innerHTML=GRS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
function topo(t){const[sx,sy]=t.transform.scale,[tx,ty]=t.transform.translate,arcs=t.arcs.map(a=>{let x=0,y=0;return a.map(([dx,dy])=>[(x+=dx)*sx+tx,(y+=dy)*sy+ty])}),anillo=r=>r.flatMap(i=>i<0?arcs[~i].slice().reverse():arcs[i]),o=t.objects.land,gs=o.type=='GeometryCollection'?o.geometries:[o],out=[];
 for(const g of gs)for(const p of g.type=='Polygon'?[g.arcs]:g.arcs)for(const r of p)out.push(anillo(r));return out}
function tamT(){const d=Math.min(2,devicePixelRatio||1);TW=tierra.clientWidth;TH=TW/2;tierra.width=TW*d;tierra.height=TH*d;tierra.style.height=TH+'px';tc.setTransform(d,0,0,d,0,0);pinta()}
const xy=(lat,lon)=>[(lon+180)/360*TW,(90-lat)/180*TH];
async function carga(g){$('#estado').textContent='Cargando satélites…';sel=null;sats=[];$('#slista').innerHTML='';
 try{const k='tle_'+g;let txt,c=null;try{c=JSON.parse(localStorage.getItem(k)||'null')}catch(e){}
  if(c&&Date.now()-c.t<72e5)txt=c.x;else{try{const ab=new AbortController(),to=setTimeout(()=>ab.abort(),9000);txt=await(await fetch(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${g}&FORMAT=tle`,{signal:ab.signal})).text();clearTimeout(to);try{localStorage.setItem(k,JSON.stringify({t:Date.now(),x:txt}))}catch(e){}}catch(e){if(c)txt=c.x;else throw e}}
  const L=txt.trim().split(/\r?\n/);for(let i=0;i+2<L.length;i+=3)sats.push({n:L[i].trim(),r:satellite.twoline2satrec(L[i+1],L[i+2])});
  if(!sats.length)throw 0;if(sats.length>900){const p=Math.ceil(sats.length/900);sats=sats.filter((_,i)=>i%p==0)}
  $('#estado').textContent=sats.length+' satélites en vivo.'}catch(e){$('#estado').textContent='No se pudo cargar. Se necesita internet y que Celestrak responda.'}
 mueve();slista()}
function slista(){const q=$('#busca').value.toLowerCase();$('#slista').innerHTML=sats.map((s,i)=>[s,i]).filter(([s])=>s.ok&&(!q||s.n.toLowerCase().includes(q))).slice(0,120).map(([s,i])=>`<button data-n="${i}" class="${s==sel?'on':''}">${s.n.replace(/</g,'&lt;')}<small>${s.alt.toFixed(0)} km de altura</small></button>`).join('')}
function mueve(){if(typeof satellite=='undefined'){$('#estado').textContent='No cargó la librería de satélites. Revisa el internet y recarga.';return}const ahora=new Date(),gm=satellite.gstime(ahora);for(const s of sats){const pv=satellite.propagate(s.r,ahora);if(!pv.position){s.ok=0;continue}const gd=satellite.eciToGeodetic(pv.position,gm);s.ok=1;s.lat=satellite.degreesLat(gd.latitude);s.lon=satellite.degreesLong(gd.longitude);s.alt=gd.height;s.v=Math.hypot(pv.velocity.x,pv.velocity.y,pv.velocity.z)}pinta()}
function pinta(){if(!tc)return;tc.fillStyle='#070d26';tc.fillRect(0,0,TW,TH);tc.strokeStyle='#ffffff14';for(let a=-150;a<=180;a+=30){const[x]=xy(0,a);tc.beginPath();tc.moveTo(x,0);tc.lineTo(x,TH);tc.stroke()}for(let a=-60;a<=90;a+=30){const[,y]=xy(a,0);tc.beginPath();tc.moveTo(0,y);tc.lineTo(TW,y);tc.stroke()}
 if(land){tc.fillStyle='#1b3a55';for(const r of land){tc.beginPath();r.forEach(([lo,la],i)=>tc[i?'lineTo':'moveTo'](...xy(la,lo)));tc.fill()}}
 const q=$('#busca').value.toLowerCase();
 for(const s of sats){if(!s.ok||(q&&!s.n.toLowerCase().includes(q)))continue;const[x,y]=xy(s.lat,s.lon);tc.fillStyle=s==sel?'#ffd97d':'#ff8fab';tc.fillRect(x-1.5,y-1.5,3,3)}
 if(sel&&sel.ok){const gm=satellite.gstime(new Date()),now=Date.now();tc.strokeStyle='#ffd97d88';tc.beginPath();let pl=null;for(let k=0;k<=95;k++){const d=new Date(now+k*60e3),pv=satellite.propagate(sel.r,d);if(!pv.position)continue;const gd=satellite.eciToGeodetic(pv.position,satellite.gstime(d)),lo=satellite.degreesLong(gd.longitude),p=xy(satellite.degreesLat(gd.latitude),lo);if(pl===null||Math.abs(lo-pl)>180)tc.moveTo(...p);else tc.lineTo(...p);pl=lo}tc.stroke();
  const[x,y]=xy(sel.lat,sel.lon);tc.fillStyle='#fff';tc.beginPath();tc.arc(x,y,5,0,7);tc.fill();tc.font='12px system-ui';tc.fillText(sel.n,Math.min(x+8,TW-80),y-8);
  $('#info').innerHTML=`<b>${sel.n}</b><br>Altura: ${sel.alt.toFixed(0)} km · Velocidad: ${sel.v.toFixed(2)} km/s<br>Ahora sobre lat ${sel.lat.toFixed(1)}°, lon ${sel.lon.toFixed(1)}°<br><small>La línea amarilla es su recorrido de los próximos 95 minutos.</small>`}}
function iniSats(){sats_on=true;if(!iniciado){iniciado=1;tierra=$('#tierra');tc=tierra.getContext('2d');tamT();
  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json').then(r=>r.json()).then(t=>{land=topo(t);pinta()}).catch(()=>0);
  gsel.onchange=()=>carga(gsel.value);$('#busca').oninput=()=>{slista();pinta()};$('#slista').onclick=e=>{const b=e.target.closest('button');if(!b)return;sel=sats[+b.dataset.n];$$('#slista button').forEach(x=>x.classList.toggle('on',x==b));pinta();tierra.scrollIntoView({behavior:'smooth',block:'start'})};
  tierra.onclick=e=>{const r=tierra.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;let b=null,d=18;for(const s of sats){if(!s.ok)continue;const[x,y]=xy(s.lat,s.lon),k=Math.hypot(x-mx,y-my);if(k<d){d=k;b=s}}sel=b;pinta();slista()};
  tick=setInterval(()=>{if(sats_on)mueve()},1500);carga('stations')}tamT()}
lista();pintaExplora();
