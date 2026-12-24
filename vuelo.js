// ===== Vuelo libre: elige una nave y viaja por el sistema solar =====
// [nombre, modelo 3D, aceleración en g, qué es]. Motores imaginarios: ninguna nave real viaja así.
const NAVES_V=[['Starship','starship',.05,'Nave de SpaceX pensada para Marte.'],['Falcon Heavy','falconheavy',.03,'Cohete pesado de SpaceX.'],['Falcon 9','falcon9',.025,'El cohete reutilizable.'],['Saturno V','saturno5',.04,'El que llevó a la Luna.'],['SLS','sls',.04,'El cohete de Artemis.'],['Transbordador','shuttle',.025,'La nave con alas.'],['New Glenn','newglenn',.03,'De Blue Origin.'],['Soyuz (cohete)','soyuz',.02,'El más usado de la historia.'],['Titan','titan',.02,'Lanzó a las Voyager.'],['Delta','delta',.02,'Lanzó muchas sondas.'],
['Cápsula Dragon','capsula',.02,'Cápsula tripulada moderna.'],['Nave Apolo (CSM)','csm',.02,'Módulo de mando y servicio.'],['Módulo lunar','lm',.015,'El que se posó en la Luna.'],['Nave Soyuz','soyuznave',.015,'Lleva tripulación a la estación.'],['Vostok','vostok',.012,'La nave de Gagarin.'],
['Voyager','sonda',.01,'Lleva el disco de oro.'],['Sonda solar','sondasolar',.012,'Con grandes paneles.'],['Parker','escudo',.03,'La que roza el Sol.'],['Hubble','telescopio',.008,'El telescopio espacial.'],['James Webb','jwst',.008,'Mira el universo en infrarrojo.'],['Estación espacial','iss',.006,'¡Una estación que viaja!'],['Sputnik','sputnik',.01,'El primer satélite.'],['Rover','rover',.008,'Un rover con cohetes.'],['Astronauta','astronauta',.006,'Solo, con su mochila propulsora.']];
const DESTV=['Luna','Mercurio','Venus','Tierra','Marte','Cinturón de asteroides','Júpiter','Saturno','Urano','Neptuno','Plutón','Cometa 67P','Espacio interestelar'];
const UG=9.80665*86400**2/1.495978707e11; // 1 g en UA/día²
let VL={nave:0,de:'Tierra',a:'Marte',modo:'auto',warp:1,k:{},estado:'listo'},v3v,vlRaf,vlAnt;
function lugar(n,t){if(n=='Luna'){const e=cuerpo('Tierra',t),l=lunaDat(t),r=l.dist/1.495978707e8,a=l.lon*rad;return[e[0]+r*Math.cos(a),e[1]+r*Math.sin(a),e[2]]}
 if(n=='Cinturón de asteroides')return[-1.9,1.9,0];if(n=='Espacio interestelar')return[-25,-117,70];return cuerpo(n,t)}
const vlug=(n,t)=>{const h=.02,a=lugar(n,t-h*864e5/2),b=lugar(n,t+h*864e5/2);return b.map((x,i)=>(x-a[i])/h)};
const resta=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],largo=a=>Math.hypot(a[0],a[1],a[2]);
const tolV=()=>VL.a=='Luna'||VL.de=='Luna'&&VL.a=='Tierra'?4e-5:VL.a=='Espacio interestelar'?1:.004;
function vlNuevo(){cancelAnimationFrame(vlRaf);const t=Date.now(),amax=Math.max(.02,NAVES_V[VL.nave][2])*UG;Object.assign(VL,{t,t0:t,p:lugar(VL.de,t),v:vlug(VL.de,t),estado:'listo',rastro:[],dv:0,empuje:0});
 // sale un poco apartada para no quedar dentro del planeta de origen
 const d0=resta(lugar(VL.a,t),VL.p),D=largo(d0);VL.D=D;VL.T=Math.max(.2,2.6*Math.sqrt(D/amax));vlInfo()}
function vlPaso(dt){const amax=Math.max(.02,NAVES_V[VL.nave][2])*UG,r=largo(VL.p),g=VL.p.map(x=>-GS*x/Math.max(r,.05)**3);let a=[0,0,0];
 if(VL.modo=='auto'){const q=lugar(VL.a,VL.t),vq=vlug(VL.a,VL.t),d=resta(q,VL.p),D=largo(d),rapidez=Math.sqrt(2*amax*.55*Math.max(0,D-tolV()*.5)),vd=d.map((x,i)=>vq[i]+x/(D||1)*rapidez),tau=Math.max(dt*2,VL.T/80);
   a=vd.map((x,i)=>(x-VL.v[i])/tau-g[i]);const A=largo(a);if(A>amax)a=a.map(x=>x*amax/A)}
 else{const s=largo(VL.v)||1,u=VL.v.map(x=>x/s),lat=[-u[1],u[0],0],K=VL.k,m=amax*.4;a=u.map((x,i)=>m*((K.mas?1:0)-(K.menos?1:0))*x+m*((K.izq?1:0)-(K.der?1:0))*lat[i])}
 const A=largo(a);VL.empuje=A/amax;VL.dv+=A*dt*1731.46;VL.v=VL.v.map((x,i)=>x+(a[i]+g[i])*dt);VL.p=VL.p.map((x,i)=>x+VL.v[i]*dt);VL.t+=dt*864e5}
function vlBucle(n){if($('#v-vuelo').hidden){VL.estado=VL.estado=='vuelo'?'pausa':VL.estado;$('#vl-go').textContent='▶ Seguir';return}const d=Math.min(.05,(n-vlAnt)/1000);vlAnt=n;
 const dt=d*VL.warp*VL.T/30,k=40;for(let i=0;i<k&&VL.estado=='vuelo';i++){vlPaso(dt/k);if(largo(resta(lugar(VL.a,VL.t),VL.p))<tolV())VL.estado='llego'}
 if(!VL.rastro.length||largo(resta(VL.p,VL.rastro.at(-1)))>VL.D/200)VL.rastro.push(VL.p.slice());if(VL.rastro.length>700)VL.rastro.shift();vlInfo();if(VL.estado=='vuelo')vlRaf=requestAnimationFrame(vlBucle)}
let vlT=0;
function vlInfo(){const q=lugar(VL.a,VL.t),D=largo(resta(q,VL.p)),vr=largo(resta(VL.v,vlug(VL.a,VL.t)))*1731.46,dias_=(VL.t-VL.t0)/864e5,km_=D*149597870.7;
 $('#vl-go').textContent=VL.estado=='vuelo'?'⏸ Pausar':VL.estado=='llego'?'➡️ Seguir desde aquí':VL.estado=='pausa'?'▶ Seguir':'🚀 Despegar';
 if(VL.estado=='vuelo'&&performance.now()-vlT<120)return;vlT=performance.now();
 $('#vl-tel').innerHTML=[['Falta',km_<1e7?Math.round(km_).toLocaleString('es')+' km':D.toFixed(2)+' UA'],['Velocidad respecto al destino',vr.toFixed(1)+' km/s'],['Tiempo de viaje',dias_<3?(dias_*24).toFixed(1)+' h':dias_.toFixed(0)+' días'],['Empuje',Math.round(VL.empuje*100)+' %'],['Δv usado',VL.dv.toFixed(0)+' km/s'],['Combustible','∞']].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('');
 $('#vl-msg').innerHTML=VL.estado=='llego'?`<b>🎉 ¡Juliana, llegaste a ${VL.a}!</b> Pulsa "Seguir desde aquí" y elige otro destino.`:`${NAVES_V[VL.nave][3]} Ruta: <b>${VL.de} → ${VL.a}</b>.`}
function vlDibuja(m,C){const q=lugar(VL.a,VL.t),centro=VL.p.map((x,i)=>(x+q[i])/2),D=Math.max(largo(resta(q,VL.p)),tolV()*4),k=2.6/D,P=v=>C.cam([(v[0]-centro[0])*k,(v[2]-centro[2])*k,-(v[1]-centro[1])*k]),sol=v=>{const n=largo(v)||1;return mv(C.rot,[-v[0]/n,-v[2]/n,v[1]/n])};
 const est=[];for(let i=0;i<500;i++){const a=azar(i)*6.283,z=azar(i+1)*2-1,s=Math.sqrt(1-z*z),v=mv(C.rot,[s*Math.cos(a)*400,z*400,s*Math.sin(a)*400]);if(v[2]<0)est.push(v)}m.linea(est,[1,1,1,.7],true,1.8);
 const ver_=v=>largo(resta(v,centro))*k<60,esfera_=(n,v,r)=>{const c=P(v);m.esfera(n,c,r,mm(C.rot,Ry(performance.now()/6000)),sol(v),n=='Sol');if(n=='Saturno')m.anillos(c,r,mm(C.rot,Rz(-.4)));C.marca(c,n,'#fff',undefined,0)};
 if(ver_([0,0,0]))esfera_('Sol',[0,0,0],Math.min(.3,Math.max(.08,.02*k)));
 for(const n of Object.keys(ORB)){const v=cuerpo(n,VL.t),R=largo(v);if(R*k<60){const o=[];for(let i=0;i<=90;i++)o.push(P(cuerpo(n,VL.t+365.25*R**1.5*864e5*i/90)));m.linea(o,[.6,.7,1,.22])}if(ver_(v))esfera_(n,v,n==VL.a?.28:.13)}
 if(VL.a=='Luna'||VL.de=='Luna'){const l=lugar('Luna',VL.t);if(ver_(l))esfera_('Luna',l,.14)}
 if(!ORB[VL.a]&&VL.a!='Luna')C.marca(P(q),VL.a,'#ffd97d',undefined,6);
 m.linea([P(VL.p),P(q)],[1,.56,.67,.35]);m.linea([...VL.rastro,VL.p].map(P),[1,.85,.4,1]);
 const s=m.proy(P(VL.p));if(s){if(VL.empuje>.05&&VL.estado=='vuelo'){C.c.fillStyle='#ff9a3c';C.c.shadowColor='#ff9a3c';C.c.shadowBlur=18;C.c.beginPath();C.c.arc(s[0],s[1]+24,3+5*VL.empuje+Math.random()*2,0,7);C.c.fill();C.c.shadowBlur=0}dibujaFit(C.c,NAVES_V[VL.nave][1],s[0],s[1],46,performance.now()/1500)}}
function iniVuelo(){if(!$('#vl-nave').options.length){
  $('#vl-nave').innerHTML=NAVES_V.map((n,i)=>`<option value="${i}">${n[0]}</option>`).join('');const op=l=>l.map(n=>`<option>${n}</option>`).join('');$('#vl-de').innerHTML=op(DESTV.slice(0,-1));$('#vl-a').innerHTML=op(DESTV);
  $('#vl-nave').onchange=e=>{VL.nave=+e.target.value;vlNuevo()};$('#vl-de').onchange=e=>{VL.de=e.target.value;if(VL.de==VL.a)$('#vl-a').value=VL.a=VL.de=='Tierra'?'Marte':'Tierra';vlNuevo()};
  $('#vl-a').onchange=e=>{VL.a=e.target.value;if(VL.de==VL.a)$('#vl-de').value=VL.de=VL.a=='Tierra'?'Marte':'Tierra';vlNuevo()};
  $('#vl-modo').onchange=e=>{VL.modo=e.target.value;$('#vl-man').hidden=VL.modo=='auto'};
  $('#vl-go').onclick=()=>{if(VL.estado=='llego'){VL.de=VL.a;VL.a=VL.de=='Tierra'?'Luna':'Tierra';if(VL.de=='Espacio interestelar')VL.de='Tierra',VL.a='Marte';$('#vl-de').value=VL.de;$('#vl-a').value=VL.a;return vlNuevo()}
   if(VL.estado=='vuelo'){VL.estado='pausa';cancelAnimationFrame(vlRaf)}else{VL.estado='vuelo';vlAnt=performance.now();vlRaf=requestAnimationFrame(vlBucle)}vlInfo()};
  $('#vl-re').onclick=vlNuevo;$$('[data-vw]').forEach(b=>b.onclick=()=>{VL.warp=+b.dataset.vw;$$('[data-vw]').forEach(x=>x.classList.toggle('on',x==b))});
  $$('#vl-man button').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();VL.k[b.dataset.k]=1;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=()=>VL.k[b.dataset.k]=0;b.oncontextmenu=e=>e.preventDefault()});
  $('#vl-de').value=VL.de;$('#vl-a').value=VL.a;vlNuevo()}
 if(!v3v)v3v=visor($('#vuelo3'),{dist:6,min:1.5,max:80,yaw:0,pitch:1,dibuja:vlDibuja});v3v&&v3v.arranca()}
const vistaBase=vista;
vista=function(id){vistaBase(id);if(id=='carta')iniCarta();if(id=='vuelo')iniVuelo()};
