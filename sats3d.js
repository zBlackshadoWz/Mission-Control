// ===== Satélites en 3D: datos de Celestrak (o una simulación si no responden) =====
const S3C=[['Starlink',[.45,.85,1,.95],'#73d9ff'],['OneWeb',[.75,.6,1,1],'#bf99ff'],['Navegación',[1,.85,.35,1],'#ffd959'],['Geoestacionarios',[1,.55,.3,1],'#ff8c4d'],['Estaciones',[1,.3,.45,1],'#ff4d73'],['Otros',[.8,.85,.9,.75],'#ccd9e6']];
const S3={L:[],real:false,msg:'',i:0,cargado:0,ver:S3C.map(()=>true),sel:null,noche:false};
let v3s,s3ini=0;
const geo3=(lat,lon,r)=>{const a=lat*rad,o=lon*rad;return[r*Math.cos(a)*Math.cos(o),r*Math.sin(a),-r*Math.cos(a)*Math.sin(o)]};
const s3cat=(n,rev)=>/STARLINK/.test(n)?0:/ONEWEB/.test(n)?1:/NAVSTAR|GPS |GALILEO|GSAT0|GLONASS|COSMOS 2[45]\d\d|BEIDOU/.test(n)?2:/^ISS \(|TIANGONG|^CSS \(/.test(n)?4:rev>.99&&rev<1.01?3:5;
function s3sim(){const L=[];const capa=(nom,c,planos,por,inc,alt,fase=0)=>{for(let p=0;p<planos;p++)for(let k=0;k<por;k++)L.push({n:nom+' (simulado) '+(L.length+1),c,inc,alt,T:2*Math.PI*Math.sqrt((6371+alt)**3/398600),O:(p+fase)/planos*2*Math.PI,u:(k+azar(L.length+3)*.7)/por*2*Math.PI,v:Math.sqrt(398600/(6371+alt))})};
 capa('STARLINK',0,72,22,53,550);capa('STARLINK',0,72,22,53.2,540,.5);capa('STARLINK',0,36,20,70,570);capa('STARLINK',0,10,50,97.6,560);capa('ONEWEB',1,12,50,87.9,1200);capa('GPS',2,6,5,55,20180);capa('GALILEO',2,3,8,56,23222);capa('GLONASS',2,3,8,64.8,19130);capa('GEO',3,1,200,0,35786);
 for(let k=0;k<1200;k++){capa('Satélite',5,1,1,30+azar(k)*68,420+azar(k+7)**2*1300);Object.assign(L[L.length-1],{O:azar(k+1)*6.283,u:azar(k+2)*6.283})}
 capa('ISS',4,1,1,51.6,420);capa('Tiangong',4,1,1,41.5,390,.4);return L}
function s3sitio(s,d,gm){if(!s.r){const u=s.u+2*Math.PI*d/1000/s.T,i=s.inc*rad,x=Math.cos(u),y=Math.sin(u)*Math.cos(i),z=Math.sin(u)*Math.sin(i),O=s.O-(gm??0);
   s.lat=Math.asin(z)*180/Math.PI;s.lon=((Math.atan2(x*Math.sin(O)+y*Math.cos(O),x*Math.cos(O)-y*Math.sin(O))*180/Math.PI)+540)%360-180;return true}
 const pv=satellite.propagate(s.r,new Date(d));if(!pv||!pv.position)return false;const g=satellite.eciToGeodetic(pv.position,gm);s.lat=satellite.degreesLat(g.latitude);s.lon=satellite.degreesLong(g.longitude);s.alt=g.height;s.v=Math.hypot(pv.velocity.x,pv.velocity.y,pv.velocity.z);return isFinite(s.alt)&&s.alt>0}
const s3gm=d=>((280.46061837+360.98564736629*dd(d))%360)*rad;
// actualiza por tandas para que el celular no se trabe
function s3avanza(n=700){const L=S3.L;if(!L.length)return;const d=Date.now(),gm=s3gm(d);for(let k=0;k<Math.min(n,L.length);k++){const s=L[S3.i++%L.length];s.ok=s3sitio(s,d,gm);if(s.ok)s.p=geo3(s.lat,s.lon,1+s.alt/6371)}S3.i%=L.length}
function s3usa(L,real,msg){S3.L=L;S3.real=real;S3.msg=msg;S3.sel=null;S3.i=0;s3avanza(L.length);if($('#estado')){$('#estado').textContent=msg;s3lista();s3chips()}}
async function s3carga(){if(S3.cargado)return;S3.cargado=1;s3usa(s3sim(),false,'Mostrando una simulación mientras llegan los datos…');
 try{if(typeof satellite=='undefined')throw 0;const U='https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=tle';let caja=null,vieja=null,txt='';
  try{caja=await caches.open('tle');vieja=await caja.match(U)}catch(e){}
  if(vieja&&Date.now()-+vieja.headers.get('x-t')<72e5)txt=await vieja.text();
  else try{const ab=new AbortController(),to=setTimeout(()=>ab.abort(),30000),r=await fetch(U,{signal:ab.signal});if(!r.ok)throw 0;txt=await r.text();clearTimeout(to);if(!/^1 /m.test(txt))throw 0;try{await caja.put(U,new Response(txt,{headers:{'x-t':Date.now()}}))}catch(e){}}catch(e){if(!vieja)throw e;txt=await vieja.text()}
  const l=txt.trim().split(/\r?\n/),L=[];for(let i=0;i+2<l.length;i+=3){const r=satellite.twoline2satrec(l[i+1],l[i+2]),n=l[i].trim();L.push({n,r,c:s3cat(n,r.no*1440/(2*Math.PI))})}
  if(!L.length)throw 0;s3usa(L,true,L.length.toLocaleString('es')+' satélites activos de Celestrak, en su posición calculada para ahora.')}
 catch(e){S3.cargado=0;S3.msg='Celestrak no respondió: lo que ves es una SIMULACIÓN, no posiciones reales. Vuelve a entrar más tarde.';if($('#estado'))$('#estado').textContent=S3.msg}}
function s3chips(){$('#s3cats').innerHTML=S3C.map(([n,,col],i)=>`<button data-c="${i}" style="border-color:${col};opacity:${S3.ver[i]?1:.35}">● ${n} (${S3.L.filter(s=>s.c==i).length})</button>`).join('')+`<button id="s3n">${S3.noche?'🌗 Día y noche':'☀️ Todo iluminado'}</button>`;
 $$('#s3cats [data-c]').forEach(b=>b.onclick=()=>{const i=+b.dataset.c;S3.ver[i]=!S3.ver[i];s3chips();s3lista()});$('#s3n').onclick=()=>{S3.noche=!S3.noche;s3chips()}}
function s3lista(){const q=$('#busca').value.toLowerCase(),F=[];for(let i=0;i<S3.L.length&&F.length<60;i++){const s=S3.L[i];if(s.ok&&S3.ver[s.c]&&(q?s.n.toLowerCase().includes(q):s.c==4||i%97==0))F.push(i)}
 $('#slista').innerHTML=F.map(i=>`<button data-n="${i}">${S3.L[i].n.replace(/</g,'&lt;')}<small>${S3.L[i].alt.toFixed(0)} km</small></button>`).join('')||'<small>Ninguno con ese nombre.</small>'}
function s3elige(s){S3.sel=s;const T=s.r?2*Math.PI/s.r.no*60:s.T,d=Date.now();s.orb=[];for(let k=0;k<=180;k++){const q={...s},t=d+T*1000*k/180;if(s3sitio(q,t,s3gm(t)))s.orb.push(geo3(q.lat,q.lon,1+q.alt/6371))}s.per=T/60;s3info()}
function s3info(){const s=S3.sel;if(!s)return;$('#info').innerHTML=`<b>${s.n.replace(/</g,'&lt;')}</b> · ${S3C[s.c][0]}<div class="datos">${[['Altura',s.alt.toFixed(0)+' km'],['Velocidad',(s.v*3600).toLocaleString('es',{maximumFractionDigits:0})+' km/h'],['Una vuelta',s.per.toFixed(0)+' min'],['Ahora sobre',s.lat.toFixed(1)+'°, '+s.lon.toFixed(1)+'°']].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}</div><small>La línea dorada es su próxima vuelta vista desde el suelo que gira.</small>`}
let s3t=0;
function s3dibuja(m,C){s3avanza();const t=Date.now(),[ra,dec]=ecu(lonSol(t),0),sol=mv(C.rot,geo3(dec,ra*15-s3gm(t)/rad,1));
 m.esfera('Tierra',C.cam([0,0,0]),1,C.rot,sol,!S3.noche);
 const G=S3C.map(()=>[]);for(const s of S3.L)if(s.ok&&S3.ver[s.c])G[s.c].push(C.cam(s.p));
 G.forEach((p,i)=>m.linea(p,S3C[i][1],true,i==4?5:i==0?1.6:2.2));
 V3marcas(C);const s=S3.sel;if(s&&s.ok){m.linea(s.orb.map(p=>C.cam(p)),[1,.85,.4,.9]);const q=C.cam(s.p);if(visible3(C,s.p))C.marca(q,s.n,'#fff',undefined,5);if(t-s3t>1000){s3t=t;s3info()}}}
// ¿el punto está delante de la Tierra (radio 1)?
function visible3(C,p){const q=C.cam(p),o=C.cam([0,0,0]),d=[q[0],q[1],q[2]],k=Math.max(0,Math.min(1,(o[0]*d[0]+o[1]*d[1]+o[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2))),h=Math.hypot(o[0]-d[0]*k,o[1]-d[1]*k,o[2]-d[2]*k);return h>.995}
function V3marcas(C){const p=geo3(4.65,-74.08,1.01);if(visible3(C,p))C.marca(C.cam(p),'Juliana y Samuel 💫','#ff8fab',undefined,4)}
function s3toca(x,y){let b=null,d=18;const C=v3s.ultimo;if(!C)return;for(const s of S3.L){if(!s.ok||!S3.ver[s.c])continue;const q=C.cam(s.p);if(q[2]>=0)continue;const px=C.w/2+q[0]*2.4/(C.w/C.h)/-q[2]*C.w/2,py=C.h/2-q[1]*2.4/-q[2]*C.h/2,k=Math.hypot(px-x,py-y)-(s.c==4?8:0);if(k<d&&visible3(C,s.p)){d=k;b=s}}if(b)s3elige(b)}
tamT=()=>{};
iniSats=function(){sats_on=true;if(!s3ini){s3ini=1;const caja=$('#tierra3');v3s=visor(caja,{dist:4.6,min:1.6,max:40,yaw:-.28,pitch:.25,dibuja:(m,C)=>{v3s.ultimo=C;s3dibuja(m,C)}});if(!v3s)return;
  const ce=caja.querySelector('.et');let ini=null;ce.addEventListener('pointerdown',e=>ini=[e.clientX,e.clientY]);ce.addEventListener('pointerup',e=>{if(ini&&Math.hypot(e.clientX-ini[0],e.clientY-ini[1])<8){const r=ce.getBoundingClientRect();s3toca(e.clientX-r.left,e.clientY-r.top)}ini=null});
  $('#busca').oninput=s3lista;$('#slista').onclick=e=>{const b=e.target.closest('button');if(!b)return;s3elige(S3.L[+b.dataset.n]);caja.scrollIntoView({behavior:'smooth',block:'center'})}}
 $('#estado').textContent=S3.msg;s3chips();s3lista();s3carga();v3s&&v3s.arranca()};
// El enjambre también aparece sobre la Tierra en "Mundos" (alturas comprimidas)
const mundoBase=pintaMundo;
pintaMundo=function(m,C){mundoBase(m,C);if(MU_!='Tierra')return;s3carga();s3avanza(400);const n=performance.now(),R=mm(C.rot,mm(Rz(-23.4*rad*.5),Ry(n/9000))),G=S3C.map(()=>[]);
 for(const s of S3.L){if(!s.ok)continue;const k=(1.03+Math.sqrt(s.alt/35786)*2.1)/(1+s.alt/6371),q=mv(R,[s.p[0]*k,s.p[1]*k,s.p[2]*k]);q[2]-=C.dist;G[s.c].push(q)}
 G.forEach((p,i)=>m.linea(p,S3C[i][1],true,i==4?4:1.4))};
