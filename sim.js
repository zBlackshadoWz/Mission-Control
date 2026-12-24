// ===== Simulador de lanzamiento: física 2D sobre una Tierra redonda, programable =====
// Física realista: la Tierra gira (y regala velocidad según el sitio), el aire gira con ella, frena más cerca de la
// velocidad del sonido, los motores rinden algo menos al nivel del mar y la nave se parte si va muy torcida.
// Sigue simplificado: vuelo en un solo plano, hacia el este, y atmósfera exponencial.
const SITIOS={ksc:['Cabo Cañaveral (EE. UU.)',28.5],kourou:['Kourou (Guayana Francesa)',5.2],baikonur:['Baikonur (Kazajistán)',45.9],starbase:['Starbase (Texas)',26],bogota:['Desde Bogotá (imaginario)',4.65]};
const SITIO_DE={soyuz:'baikonur',starship:'starbase'};
function prepara(S,lat){S.real=true;S.lat=lat;S.vrot=465.1*Math.cos(lat*Math.PI/180);S.vx=S.vrot;S.cofia=Math.round(S.V.carga*.12);S.m+=S.cofia;S.costa=0;S.aoa=0;S.mach=0;S.falla=null;S.roto=0;return S}
const sonidoV=h=>h<11000?340-h*.0041:295;
const MU=3.986e14,RT=6.371e6,G0=9.80665;
const prog=(k,a,v,x)=>`# Sube vertical y luego inclínate poco a poco\ncuando alt > 1 cabeceo ${k}\ncuando alt > ${a} cabeceo prograde\n# Cuando ya vas rápido de lado, apunta a la órbita\ncuando vx > ${v} cabeceo orbita\ncuando alt > ${x} cabeceo orbita`;
const SIMV={
 falcon9:{n:'Falcon 9',CdA:3.2,carga:9000,ka:.09,kt:9,prog:prog(5,2.6,3.5,75),et:[{dry:25600,prop:395700,emp:7.6e6,isp:300},{dry:4000,prop:107500,emp:.98e6,isp:348}]},
 falconheavy:{n:'Falcon Heavy',CdA:9,carga:20000,ka:.09,kt:9,prog:prog(5,2.6,3.5,75),et:[{dry:51200,prop:990000,emp:22.8e6,isp:296},{dry:25600,prop:197000,emp:7.6e6,isp:305},{dry:4000,prop:107500,emp:.98e6,isp:348}]},
 saturno5:{n:'Saturno V',CdA:24,carga:45000,ka:.05,kt:12,prog:prog(3,3.2,3.5,75),et:[{dry:130000,prop:2160000,emp:34.5e6,isp:267},{dry:36000,prop:460000,emp:5.1e6,isp:421},{dry:13000,prop:106000,emp:1e6,isp:421}]},
 starship:{n:'Starship',CdA:30,carga:100000,ka:.09,kt:10,prog:prog(5,3,3.5,75),et:[{dry:275000,prop:3300000,emp:74e6,isp:327},{dry:120000,prop:1200000,emp:14.7e6,isp:363}]},
 sls:{n:'SLS',CdA:22,carga:27000,ka:.07,kt:10,prog:prog(4,3,3.5,75),et:[{dry:250000,prop:1700000,emp:39e6,isp:300},{dry:90000,prop:600000,emp:8e6,isp:440}]},
 shuttle:{n:'Transbordador',CdA:25,carga:25000,ka:.08,kt:10,prog:prog(5,3,3.5,75),et:[{dry:180000,prop:1000000,emp:30e6,isp:290},{dry:85000,prop:620000,emp:6.6e6,isp:452}]},
 soyuz:{n:'Soyuz',CdA:6,carga:7000,ka:.05,kt:9,prog:prog(3,2.6,3.5,75),et:[{dry:22000,prop:200000,emp:4.5e6,isp:300},{dry:7000,prop:90000,emp:1.2e6,isp:320},{dry:2500,prop:25000,emp:.42e6,isp:359}]},
 newglenn:{n:'New Glenn',CdA:16,carga:20000,ka:.08,kt:10,prog:prog(5,3,3.5,75),et:[{dry:110000,prop:1000000,emp:17.1e6,isp:315},{dry:22000,prop:170000,emp:1.56e6,isp:430}]}};
function nuevo(id){const V=SIMV[id];return{id,V,s:0,prop:V.et[0].prop,m:V.et.reduce((a,e)=>a+e.dry+e.prop,V.carga),h:0,x:0,vx:0,vy:0,t:0,phi:Math.PI/2,thr:1,modo:'auto',man:Math.PI/2,estado:'espera',kick:null,ev:[],hist:[],qmax:0,q:0,mq:0,rules:[],g:0}}
function orb(S){const r=RT+S.h,E=(S.vx*S.vx+S.vy*S.vy)/2-MU/r;if(E>=0)return null;const a=-MU/(2*E),hh=r*S.vx,e=Math.sqrt(Math.max(0,1+2*E*hh*hh/(MU*MU)));return{a,e,rp:a*(1-e),ra:a*(1+e),T:2*Math.PI*Math.sqrt(a**3/MU),p:a*(1-e*e),r}}
const perigeo=S=>{const o=orb(S);return o?o.rp-RT:1e9};
function parsea(txt){const R=[],err=[];txt.split('\n').forEach((l,i)=>{l=l.trim().toLowerCase().replace('órbita','orbita');if(!l||l[0]=='#')return;const m=l.match(/^cuando\s+(t|alt|vel|vx|vy|apo|peri|etapa|comb)\s*(>|<)\s*(-?[\d.]+)\s+(?:(empuje)\s+(\d+|cortar)|(cabeceo)\s+(-?[\d.]+|prograde|orbita))$/);
 if(!m)return err.push('Línea '+(i+1)+': no la entiendo ("'+l.replace(/</g,'&lt;')+'")');const v=+m[3],gt=m[2]=='>';R.push({k:m[1],f:e=>gt?e>v:e<v,a:m[4]||m[6],v:m[5]||m[7]})});return{R,err}}
function lazo(S,a,g,r){const vd=(185000-S.h)/80,ay=.25*(vd-S.vy),sn=(ay+g-S.vx*S.vx/r)/Math.max(1,a);return Math.asin(Math.max(-.4,Math.min(.97,sn)))}
const evt=(S,t)=>S.ev.push([S.t,t]);
function paso(S,dt){if(S.estado!='vuelo')return;const e=S.V.et[S.s],r=RT+S.h,g=MU/(r*r),rho=1.225*Math.exp(-S.h/8500),v=Math.hypot(S.vx,S.vy)||1e-9,o=orb(S);
 const suelo=S.real?S.vrot*r/RT:0,ux=S.vx-suelo,va=Math.hypot(ux,S.vy)||1e-9,prograde=()=>Math.atan2(S.vy,S.real&&S.h<60000?ux:S.vx),
  rinde=S.real?1-.08*rho/1.225:1,motor=rinde*(S.falla&&S.falla.ya&&S.s==0?.93:1),a=e.emp*S.thr*motor/S.m;
 if(S.modo=='auto'){if(S.h<1000&&S.kick===null)S.phi=Math.PI/2;else{if(S.kick===null){S.kick=S.t;evt(S,'Inicia el giro por gravedad')}
   if(S.h>75000||S.s>0&&S.vx>3500)S.phi=lazo(S,a,g,r);else if(S.t-S.kick<S.V.kt)S.phi=Math.PI/2-S.V.ka;else S.phi=va<30?Math.PI/2:prograde()}
  if(S.real){const max=4*G0*S.m/(e.emp*motor);S.thr=Math.min(S.man_thr??1,S.q>30000?.75:1,max)}}
 else if(S.modo=='prog'){const env={t:S.t,alt:S.h/1000,vel:v/1000,vx:S.vx/1000,vy:S.vy/1000,apo:o?(o.ra-RT)/1000:9e9,peri:o?(o.rp-RT)/1000:-6371,etapa:S.s+1,comb:S.prop/e.prop*100};let phi=Math.PI/2,thr=null;
  for(const R of S.rules)if(R.f(env[R.k])){if(R.a=='empuje')thr=R.v=='cortar'?0:+R.v/100;else phi=R.v=='prograde'?prograde():R.v=='orbita'?lazo(S,a,g,r):Math.PI/2-(+R.v)*Math.PI/180}
  S.phi=phi;if(thr!==null)S.thr=Math.max(0,Math.min(1,thr))}else S.phi=S.man;
 let T=0;if(S.prop>0&&!(S.costa>0)){T=e.emp*S.thr;const md=T/(e.isp*G0)*dt,inf=S.inf&&S.s==S.V.et.length-1&&S.prop-md<e.prop*.15,u=inf?0:Math.min(S.prop,md);S.prop-=u;S.m-=u;if(!inf)T*=u/(md||1);T*=motor}
 if(S.costa>0)S.costa-=dt;
 S.q=.5*rho*va*va;S.mach=va/sonidoV(S.h);S.aoa=va>60&&T>0?Math.abs(Math.atan2(Math.sin(S.phi-Math.atan2(S.vy,ux)),Math.cos(S.phi-Math.atan2(S.vy,ux)))):0;
 if(S.real&&S.mach>=1&&!S.son&&S.h<60000){S.son=1;evt(S,'Rompe la barrera del sonido')}
 if(S.real&&S.falla&&!S.falla.ya&&S.t>=S.falla.t&&S.s==0){S.falla.ya=1;evt(S,'⚠️ Se apaga un motor: la nave sigue con los demás')}
 if(S.cofia&&S.h>110000){S.m-=S.cofia;S.cofia=0;evt(S,'Se desprende la cofia: ya no hay aire del que proteger la carga')}
 if(S.real&&S.q*Math.sin(Math.min(S.aoa,1.5708))>12000){S.estado='fallo';S.roto=1;S.thr=0;evt(S,'💥 La nave se partió: iba demasiado torcida contra el aire');return}
 if(S.q>S.qmax)S.qmax=S.q;else if(!S.mq&&S.qmax>5000&&S.q<S.qmax*.97){S.mq=1;evt(S,'Max-Q, la presión del aire más fuerte: '+(S.qmax/1000).toFixed(1)+' kPa')}
 const cd=S.real?1+1.1*Math.exp(-(((S.mach-1.15)/.45)**2)):1,d=.5*rho*va*S.V.CdA*cd/S.m,ax=T*Math.cos(S.phi)/S.m-d*ux-S.vx*S.vy/r,ay=T*Math.sin(S.phi)/S.m-d*S.vy-g+S.vx*S.vx/r;
 S.g=Math.hypot(T*Math.cos(S.phi)/S.m-d*ux,T*Math.sin(S.phi)/S.m-d*S.vy)/G0;S.vx+=ax*dt;S.vy+=ay*dt;S.h+=S.vy*dt;S.x+=S.vx*dt*RT/r;S.t+=dt;
 if(S.h<=0){S.h=0;if(S.vy<0){S.vy=0;S.vx=S.vrot||0;if(S.t>5){S.estado='fallo';evt(S,'La nave volvió al suelo')}}}
 if(!S.hist.length||S.t-S.hist.at(-1)[0]>=3)S.hist.push([S.t,S.h,Math.hypot(S.vx,S.vy)]);
 if(S.prop<=0&&S.estado=='vuelo'){evt(S,'Etapa '+(S.s+1)+' sin combustible');if(S.s<S.V.et.length-1){S.m-=e.dry;S.s++;S.prop=S.V.et[S.s].prop;S.costa=S.real?2.5:0;evt(S,'Separación: enciende la etapa '+(S.s+1))}else{S.thr=0;S.estado=S.h>100000&&perigeo(S)>110000?'orbita':'fallo'}}
 if(S.h>120000&&S.vy>=0&&perigeo(S)>120000&&S.estado=='vuelo'){S.thr=0;S.estado='orbita';evt(S,'Corte de motores: órbita estable')}
 if(S.t>3000&&S.estado=='vuelo'){S.estado='fallo';evt(S,'Se acabó el tiempo de la prueba')}}
// Δv que queda en la nave (ecuación del cohete)
function dvResto(S){let m=S.m,t=0;for(let i=S.s;i<S.V.et.length;i++){const e=S.V.et[i],p=i==S.s?S.prop:e.prop;t+=e.isp*G0*Math.log(m/(m-p));m-=p+e.dry}return t}

// ----- Pantalla -----
let S,wrp=4,rafS,tlast;
function abreSim(){$('#h-ver').hidden=true;$('#h-simv').hidden=false;hOn=false;const V=SIMV[cohete.sim];$('#sn').textContent='Simulador: '+V.n;$('#prog').value=V.prog;$('#s-sitio').innerHTML=Object.entries(SITIOS).map(([k,[n]])=>`<option value="${k}">${n}</option>`).join('');$('#s-thr').value=100;$('#s-pit').value=0;scrollTo(0,0);
 $('#s-go').onclick=()=>{if(S.estado!='espera')return reinicia();const p=parsea($('#prog').value);S.modo=$('#s-modo').value;if(S.modo=='prog'&&p.err.length){$('#s-msg').innerHTML=p.err.join('<br>');$('#s-msg').scrollIntoView({block:'center'});return}
  S.rules=p.R;if($('#s-falla').checked)S.falla={t:65+Math.random()*35};S.man_thr=$('#s-thr').value/100;S.inf=$('#s-inf').checked;S.thr=$('#s-thr').value/100;S.man=(90-$('#s-pit').value)*Math.PI/180;S.estado='cuenta';S.cuenta=8;iniSonido();$('#s-go').textContent='↺ Reiniciar';$('#s-msg').textContent='Cuenta regresiva…';tlast=performance.now();rafS=requestAnimationFrame(bucle)};
 $('#s-thr').oninput=e=>{S.thr=S.man_thr=e.target.value/100};$('#s-sitio').onchange=()=>reinicia();$('#s-sitio').value=SITIO_DE[V===SIMV.soyuz?'soyuz':V===SIMV.starship?'starship':'']||'ksc';$('#s-modo').onchange=e=>{S.modo=e.target.value;S.rules=parsea($('#prog').value).R;ayudaModo()};$('#s-pit').oninput=e=>{S.man=(90-e.target.value)*Math.PI/180};
 $$('[data-w]').forEach(b=>b.onclick=()=>{wrp=+b.dataset.w;marcaW()});$$('[data-pr]').forEach(b=>b.onclick=()=>{const k=b.dataset.pr;$('#prog').value=k=='ok'?V.prog:k=='reto'?'# RETO: con este programa la nave se cae.\n# Arréglalo para que llegue a órbita.\ncuando alt > 1 cabeceo 2\ncuando alt > 30 cabeceo 20':'# Escribe aquí tus reglas\n';$('#s-modo').value='prog';if(k=='reto')$('#s-inf').checked=false;reinicia()});marcaW();reinicia()}
const marcaW=()=>$$('[data-w]').forEach(x=>x.classList.toggle('on',+x.dataset.w==wrp));
function ayudaModo(){$('#s-ayuda').textContent={auto:'La computadora inclina la nave. Tú solo manejas el empuje.',prog:'La nave obedece las reglas que escribiste más abajo.',man:'Tú mueves la inclinación: 0° es vertical y 90° es horizontal.'}[$('#s-modo').value];$('#s-pit').disabled=$('#s-modo').value!='man'}
function reinicia(){paraSim();S=prepara(nuevo(cohete.sim),SITIOS[$('#s-sitio').value][1]);S.modo=$('#s-modo').value;$('#s-go').textContent='🔥 Encender motores';$('#s-msg').innerHTML=`Objetivo: una órbita estable, con el perigeo por encima de 120 km.<br><small>El giro de la Tierra ya te regala ${Math.round(S.vrot*3.6).toLocaleString('es')} km/h hacia el este. Cerca del ecuador, más.</small>`;ayudaModo();dib()}
function bucle(n){const d0=Math.max(0,Math.min(.05,(n-tlast)/1000)),dt=d0*wrp;tlast=n;if(S.estado=='cuenta'){S.cuenta-=d0;if(S.cuenta<=0){S.estado='vuelo';evt(S,'Despegue');$('#s-msg').textContent='En vuelo…'}}else{const k=Math.max(1,Math.ceil(dt/.05));for(let i=0;i<k;i++)paso(S,dt/k)}dib();if(S.estado=='vuelo'||S.estado=='cuenta')rafS=requestAnimationFrame(bucle);else fin()}
function paraSim(){cancelAnimationFrame(rafS);if(GAN)GAN.gain.value=0;if(S&&S.estado=='vuelo')S.estado='pausa'}
function fin(){const o=orb(S);$('#s-msg').innerHTML=S.estado=='orbita'?`<b>🎉 ¡Órbita alcanzada, Juliana!</b><br>Perigeo ${km(o.rp-RT)} · apogeo ${km(o.ra-RT)} · una vuelta cada ${(o.T/60).toFixed(1)} min.<br><button id="s-viaje" class="on">🛸 Seguir el viaje a otro mundo</button>`:S.roto?'<b>💥 La nave se partió.</b><br>En el aire denso hay que apuntar casi hacia donde ya te mueves. Gira despacio y deja que la gravedad haga la curva.':'<b>La misión falló.</b><br>Para no caer hace falta unos 7,8 km/s de lado. Prueba inclinarte antes (o después), o vuelve al programa que funciona.'}
document.addEventListener('click',e=>{if(e.target.id!='s-viaje')return;VL.nave=Math.max(0,NAVES_V.findIndex(n=>n[1]==S.id));VL.de='Tierra';VL.a='Luna';vista('vuelo');$('#vl-nave').value=VL.nave;$('#vl-de').value='Tierra';$('#vl-a').value='Luna';vlNuevo()});
const km=m=>Math.round(m/1000).toLocaleString('es')+' km';
function nota(){const v=Math.hypot(S.vx,S.vy);return S.estado=='espera'?'Un cohete no solo sube: para quedarse en órbita debe ir a unos 7,8 km/s de lado. Orbitar es caer alrededor de la Tierra sin llegar a tocarla.':S.estado=='orbita'?'La nave sigue cayendo, pero va tan rápido que el suelo se curva antes de que lo toque. Eso es una órbita.':S.h<12000?'Atraviesa el aire más denso. Sube casi vertical para salir rápido y se inclina apenas: la gravedad hará el resto del giro.':S.h<80000?'El aire ya casi no frena. Cada metro por segundo horizontal cuenta.':v<7000?'En el espacio, el empuje se usa para ganar velocidad de lado. Mientras el perigeo sea negativo, la trayectoria todavía choca con la Tierra.':'Falta muy poco: mira cómo el perigeo sube rápido.'}
function dib(){const[c,w,h]=lienzo($('#sim'),440),sp=[...S.ev].reverse().find(e=>e[1].startsWith('Separación')),vivo=S.estado=='vuelo';
 escenaLanzamiento(c,w,h,{id:S.id,desde:S.s,h:S.h,t:S.estado=='cuenta'?-S.cuenta:S.t,ang:Math.PI/2-S.phi,empuje:S.estado=='cuenta'?(S.cuenta<3?S.thr:0):vivo&&S.prop>0?S.thr:0,sep:sp?S.t-sp[0]:99});
 if(S.roto){c.save();for(let i=0;i<60;i++){const a=azar(i)*6.283,d=azar(i+3)*90,x=w/2+Math.cos(a)*d,y=h*.55+Math.sin(a)*d*.8;const g=c.createRadialGradient(x,y,0,x,y,6+azar(i+7)*30);g.addColorStop(0,i%3?'rgba(255,190,80,.8)':'rgba(120,110,110,.8)');g.addColorStop(1,'rgba(90,30,10,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,36,0,7);c.fill()}c.restore()}
 c.fillStyle='#0008';c.fillRect(0,0,w,44);c.fillStyle='#fff';c.font='bold 13px ui-monospace,monospace';c.textAlign='left';const T=S.estado=='cuenta'?'T- '+Math.ceil(S.cuenta):`T+ ${Math.floor(S.t/60)}:${String(Math.floor(S.t%60)).padStart(2,'0')}`;c.fillText(T,10,18);c.fillText(km(S.h),10,35);c.textAlign='right';c.fillText((Math.hypot(S.vx,S.vy)/1000).toFixed(2)+' km/s',w-10,18);c.fillText('Etapa '+(S.s+1)+'/'+S.V.et.length,w-10,35);
 if(S.estado=='cuenta'){c.textAlign='center';c.font='bold 54px system-ui';c.fillText(Math.ceil(S.cuenta),w/2,110);c.font='13px system-ui';c.fillText(S.cuenta<3?'Encendido de motores':'Todos los sistemas en orden',w/2,134)}
 sonido();datos();orbita();grafica()}
// rugido de los motores (se genera en el celular)
let AU_,GAN;
function iniSonido(){if(AU_)return AU_.resume();const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AU_=new A();const b=AU_.createBuffer(1,AU_.sampleRate*2,AU_.sampleRate),d=b.getChannelData(0);let u=0;for(let i=0;i<d.length;i++){u=(u+.03*(Math.random()*2-1))/1.02;d[i]=u*4}const f=AU_.createBufferSource(),p=AU_.createBiquadFilter();f.buffer=b;f.loop=true;p.type='lowpass';p.frequency.value=420;GAN=AU_.createGain();GAN.gain.value=0;f.connect(p).connect(GAN).connect(AU_.destination);f.start()}
function sonido(){if(!GAN)return;const on=$('#s-son').checked&&(S.estado=='vuelo'&&S.prop>0&&S.thr>0||S.estado=='cuenta'&&S.cuenta<3);GAN.gain.setTargetAtTime(on?.55*S.thr*Math.max(.12,1-S.h/70000):0,AU_.currentTime,.15)}
function datos(){const e=S.V.et[S.s],o=orb(S),v=Math.hypot(S.vx,S.vy),r=RT+S.h,quieto=S.h<1;
 const peri=quieto?null:o?o.rp-RT:null,apo=quieto?null:o?o.ra-RT:null;
 const caja=(a,b,cl='')=>`<div class="${cl}"><small>${a}</small><b>${b}</b></div>`;
 $('#orbd').innerHTML=caja('Perigeo (punto más bajo)',peri===null?'—':km(peri),peri>120000?'bien':'mal')+caja('Apogeo (punto más alto)',apo===null?'—':km(apo),apo>120000?'bien':'')+caja('Periodo',o&&peri>0?(o.T/60).toFixed(1)+' min':'—')+caja('Excentricidad',o&&!quieto?o.e.toFixed(3):'—');
 $('#semaforo').textContent=quieto?'⚪ En la plataforma':!o?'🟡 Trayectoria de escape':peri>120000?'🟢 Órbita estable':peri>0?'🟡 El perigeo roza la atmósfera: caería pronto':'🔴 Suborbital: todavía chocaría con la Tierra';
 $('#tel').innerHTML=[['Altura',km(S.h)],['Distancia recorrida',km(Math.max(0,S.x-S.vrot*S.t))],['Sobre el suelo',Math.round(Math.hypot(S.vx-S.vrot*r/RT,S.vy)*3.6).toLocaleString('es')+' km/h'],['Número de Mach',S.h<80000?S.mach.toFixed(2):'—'],['Ángulo contra el aire',S.h<80000?Math.round(S.aoa*180/Math.PI)+'°':'—'],['Velocidad total',(v/1000).toFixed(2)+' km/s'],['Horizontal',(S.vx/1000).toFixed(2)+' km/s'],['Vertical',(S.vy/1000).toFixed(2)+' km/s'],['Para orbitar ahí',(Math.sqrt(MU/r)/1000).toFixed(2)+' km/s'],['Inclinación',Math.round(90-S.phi*180/Math.PI)+'°'],['Masa',Math.round(S.m/1000).toLocaleString('es')+' t'],['Empuje',(S.estado=='vuelo'&&S.prop>0&&!(S.costa>0)?e.emp*S.thr/1e6:0).toFixed(1)+' MN'],['Empuje/peso',(e.emp*S.thr/(S.m*MU/(r*r))).toFixed(2)],['Fuerza G',(S.estado=='vuelo'?S.g:S.estado=='orbita'?0:1).toFixed(1)+' g'],['Presión del aire',(S.q/1000).toFixed(1)+' kPa'],['Combustible etapa',Math.round(S.prop/e.prop*100)+' %'],['Δv disponible',(dvResto(S)/1000).toFixed(1)+' km/s']].map(([a,b])=>caja(a,b)).join('');
 $('#didac').textContent=nota();$('#evs').innerHTML=S.ev.map(([t,x])=>`<li>T+${t.toFixed(0)} s · ${x}</li>`).join('')}
// Mapa de la órbita. La altura está ampliada 4 veces para que se note.
function orbita(){const[c,w,h]=lienzo($('#orb'),280),o=orb(S),AMP=4,R=RT,alt=r=>R+(r-RT)*AMP,quieto=S.h<1;
 const max=Math.max(R+200000*AMP,o&&!quieto?Math.min(alt(o.ra),R*3):0),k=Math.min(w,h)/2*.9/max,cx=w/2,cy=h/2,pt=(r,th)=>[cx+alt(r)*k*Math.sin(th),cy-alt(r)*k*Math.cos(th)];
 const g=c.createRadialGradient(cx-R*k*.3,cy-R*k*.3,2,cx,cy,R*k);g.addColorStop(0,'#4f9bff');g.addColorStop(1,'#0e2a55');c.fillStyle=g;c.beginPath();c.arc(cx,cy,R*k,0,7);c.fill();
 c.setLineDash([3,4]);c.strokeStyle='#8fd0ff88';c.beginPath();c.arc(cx,cy,alt(RT+120000)*k,0,7);c.stroke();c.setLineDash([]);
 const th=S.x/RT;if(o&&!quieto&&o.e>1e-4){const nu=(S.vy>=0?1:-1)*Math.acos(Math.max(-1,Math.min(1,(o.p/o.r-1)/o.e))),om=th-nu;c.strokeStyle=o.rp-RT>120000?'#8fe39b':'#ff8fab';c.lineWidth=2;c.beginPath();let dib=false;
   for(let i=0;i<=240;i++){const f=i/240*2*Math.PI,r=o.p/(1+o.e*Math.cos(f));if(r<RT-60000){dib=false;continue}const p=pt(r,om+f);dib?c.lineTo(...p):c.moveTo(...p);dib=true}c.stroke();c.lineWidth=1;
   const marca=(r,a,t,col)=>{if(r<RT)return;const[x,y]=pt(r,a);c.fillStyle=col;c.beginPath();c.arc(x,y,4,0,7);c.fill();c.fillText(t,x+6,y+4)};c.font='11px system-ui';marca(o.ra,om+Math.PI,'Apogeo','#ffd97d');marca(o.rp,om,'Perigeo','#8fd0ff')}
 const[x,y]=pt(RT+S.h,th);c.fillStyle='#fff';c.shadowColor='#fff';c.shadowBlur=10;c.beginPath();c.arc(x,y,4,0,7);c.fill();c.shadowBlur=0;c.fillStyle='#b9b3d6';c.font='10px system-ui';c.fillText('Alturas ampliadas ×4 · línea punteada: 120 km',6,h-6)}
function grafica(){const[c,w,h]=lienzo($('#graf'),130),H=S.hist,tm=Math.max(120,S.t),linea=(i,max,col)=>{c.strokeStyle=col;c.lineWidth=2;c.beginPath();H.forEach((p,k)=>c[k?'lineTo':'moveTo'](6+p[0]/tm*(w-12),h-8-Math.min(1,p[i]/max)*(h-28)));c.stroke()};
 linea(1,250000,'#ffd97d');linea(2,8000,'#ff8fab');c.font='11px system-ui';c.fillStyle='#ffd97d';c.fillText('Altura (hasta 250 km)',8,13);c.fillStyle='#ff8fab';c.fillText('Velocidad (hasta 8 km/s)',140,13)}
