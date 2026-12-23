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
function vista(id){$$('main>section').forEach(s=>s.hidden=s.id!='v-'+id);$$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==id));if(id=='sats')iniSats();else sats_on=false;if(id=='hangar')iniHangar();else pausaHangar();if(id!='misiones')parar()}
$$('nav button').forEach(b=>b.onclick=()=>vista(b.dataset.v));
// ===== Misiones =====
let filtro='todas';
function lista(){$('#grid').innerHTML=MIS.filter(m=>filtro=='todas'||m.tipo==filtro).map(m=>`<button class="card" data-id="${m.id}"><small>${m.tipo=='luna'?'Luna':'Planetas'} · ${m.año}</small><b>${m.n}</b><span>${m.desc}</span></button>`).join('');
 $$('.card').forEach(b=>b.onclick=()=>abre(b.dataset.id))}
$$('.filtros [data-f]').forEach(b=>b.onclick=()=>{filtro=b.dataset.f;$$('.filtros [data-f]').forEach(x=>x.classList.toggle('on',x==b));lista()});
let M,wp,cv,cx,W,H,raf,tmax,tmin;
const PL=[[.18,.5],[.38,.3],[.66,.34],[.8,.42],[.9,.5],[.8,.58],[.66,.66],[.38,.7],[.2,.54]];
function abre(id){M=MIS.find(m=>m.id==id);$('#v-misiones').hidden=true;$('#v-detalle').hidden=false;$('#dt').textContent=M.n;$('#dd').textContent=M.desc;
 if(M.tipo=='luna')wp=M.fases.map(([d,u,x])=>({t:F(d),u,x}));
 else{wp=M.fases.map(([d,c,x])=>({t:F(d),p:pos(c,F(d)),x,c}));if(M.sale){const l=wp.at(-1);wp.push({t:l.t+9*365.25*864e5,p:[l.p[0]*1.5,l.p[1]*1.5],x:'Sigue su viaje hacia el espacio profundo.'})}}
 tmin=wp[0].t;tmax=wp.at(-1).t;cv=$('#mapa');cx=cv.getContext('2d');tam();$('#tl').value=0;
 $('#fases').innerHTML=wp.map((w,i)=>`<li><button data-i="${i}"><small>${new Date(w.t).toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}${w.c?' · '+w.c:''}</small>${w.x}</button></li>`).join('');
 $$('#fases button').forEach(b=>b.onclick=()=>{$('#tl').value=1000*(wp[b.dataset.i].t-tmin)/(tmax-tmin);dibuja()});dibuja()}
function tam(){const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth;W=w;H=M.tipo=='luna'?w*.55:Math.min(w,520);cv.width=w*d;cv.height=H*d;cv.style.height=H+'px';cx.setTransform(d,0,0,d,0,0)}
$('#atras').onclick=()=>{parar();$('#v-detalle').hidden=true;$('#v-misiones').hidden=false};
const tAct=()=>tmin+(tmax-tmin)*$('#tl').value/1000;
function seg(t){let i=0;while(i<wp.length-2&&t>wp[i+1].t)i++;return[i,Math.max(0,Math.min(1,(t-wp[i].t)/(wp[i+1].t-wp[i].t)))]}
function dibuja(){const t=tAct(),[i,u]=seg(t);cx.clearRect(0,0,W,H);
 $('#fecha').textContent=new Date(t).toLocaleDateString('es',{month:'short',year:'numeric',timeZone:'UTC'});
 $$('#fases li').forEach((li,k)=>li.classList.toggle('on',wp[k].t<=t&&(k==wp.length-1||wp[k+1].t>t)));
 if(M.tipo=='luna')lunar(t,i,u);else planetas(t,i,u)}
function planetas(t,i,u){const P=wp.map(w=>w.p),maxR=Math.max(1.6,...P.map(p=>Math.hypot(...p)))*1.08,S=Math.min(W,H)/2*.92/Math.sqrt(maxR),X=W/2,Y=H/2;
 const m=([x,y])=>{const r=Math.hypot(x,y),a=Math.atan2(y,x),q=S*Math.sqrt(r);return[X+q*Math.cos(a),Y-q*Math.sin(a)]};
 cx.strokeStyle='#ffffff1f';cx.lineWidth=1;cx.font='11px system-ui';cx.textAlign='center';
 for(const c in EL){if(EL[c][0]>maxR*1.1)continue;cx.beginPath();cx.arc(X,Y,S*Math.sqrt(EL[c][0]),0,7);cx.stroke()}
 cx.fillStyle='#ffd36b';cx.beginPath();cx.arc(X,Y,5,0,7);cx.fill();
 for(const c in EL){if(EL[c][0]>maxR*1.1)continue;const[px,py]=m(pos(c,t));cx.fillStyle=COL[c];cx.beginPath();cx.arc(px,py,c=='Júpiter'||c=='Saturno'?5:3.5,0,7);cx.fill();cx.fillStyle='#cfc9ee';cx.fillText(c,px,py-9)}
 const trazo=(hasta,col,w)=>{cx.strokeStyle=col;cx.lineWidth=w;cx.beginPath();let ini=1;for(let a=0;a<P.length-1;a++)for(let k=0;k<=30;k++){const v=k/30;if(a>hasta[0]||(a==hasta[0]&&v>hasta[1]))break;const q=m(cr(P,a,v));if(ini){cx.moveTo(...q);ini=0}else cx.lineTo(...q)}cx.stroke()};
 trazo([P.length,1],'#ff8fab44',1.5);trazo([i,u],'#ffd97d',2.5);
 const[px,py]=m(cr(P,i,u));cx.fillStyle='#fff';cx.shadowColor='#ffd97d';cx.shadowBlur=12;cx.beginPath();cx.arc(px,py,4.5,0,7);cx.fill();cx.shadowBlur=0}
function lunar(t,i,u){const pt=s=>{const n=PL.length-1,q=Math.min(s,.9999)*n,k=Math.floor(q),r=cr(PL,k,q-k);return[r[0]*W,r[1]*H]},us=wp[i].u+(wp[i+1].u-wp[i].u)*u;
 const g=cx.createRadialGradient(W*.12,H*.5,2,W*.12,H*.5,W*.08);g.addColorStop(0,'#8fc4ff');g.addColorStop(1,'#1c4c9c');cx.fillStyle=g;cx.beginPath();cx.arc(W*.12,H*.5,W*.08,0,7);cx.fill();
 cx.fillStyle='#bdbab2';cx.beginPath();cx.arc(W*.9,H*.5,W*.03,0,7);cx.fill();cx.fillStyle='#cfc9ee';cx.font='11px system-ui';cx.textAlign='center';cx.fillText('Tierra',W*.12,H*.5+W*.08+14);cx.fillText('Luna (distancias no están a escala)',W*.78,H*.88);
 const ruta=(h,c,w)=>{cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();for(let s=0;s<=h;s+=.01)s?cx.lineTo(...pt(s)):cx.moveTo(...pt(s));cx.stroke()};
 ruta(1,'#ff8fab44',1.5);ruta(us,'#ffd97d',2.5);const[px,py]=pt(us);cx.fillStyle='#fff';cx.shadowColor='#ffd97d';cx.shadowBlur=12;cx.beginPath();cx.arc(px,py,4.5,0,7);cx.fill();cx.shadowBlur=0}
$('#tl').oninput=dibuja;
function parar(){cancelAnimationFrame(raf);$('#play').textContent='▶ Reproducir';$('#play').dataset.on=''}
$('#play').onclick=()=>{if($('#play').dataset.on)return parar();if($('#tl').value>=1000)$('#tl').value=0;$('#play').dataset.on=1;$('#play').textContent='⏸ Pausar';
 (function f(){const v=+$('#tl').value+3;$('#tl').value=Math.min(1000,v);dibuja();if(v<1000&&$('#play').dataset.on)raf=requestAnimationFrame(f);else parar()})()};
addEventListener('resize',()=>{if(!$('#v-detalle').hidden){tam();dibuja()}else if(!$('#v-sats').hidden)tamT()});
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
function mueve(){const ahora=new Date(),gm=satellite.gstime(ahora);for(const s of sats){const pv=satellite.propagate(s.r,ahora);if(!pv.position){s.ok=0;continue}const gd=satellite.eciToGeodetic(pv.position,gm);s.ok=1;s.lat=satellite.degreesLat(gd.latitude);s.lon=satellite.degreesLong(gd.longitude);s.alt=gd.height;s.v=Math.hypot(pv.velocity.x,pv.velocity.y,pv.velocity.z)}pinta()}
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
lista();
