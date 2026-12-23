// ===== Simulador de lanzamiento: física 2D sobre una Tierra redonda, programable =====
// Simplificado: sin rotación terrestre, empuje y consumo constantes por etapa, atmósfera exponencial.
const MU=3.986e14,RT=6.371e6,G0=9.80665;
const prog=(k,a,v,x)=>`# Sube vertical y luego inclínate poco a poco\ncuando alt > 1 cabeceo ${k}\ncuando alt > ${a} cabeceo prograde\n# Cuando ya vas rápido de lado, apunta a la órbita\ncuando vx > ${v} cabeceo orbita\ncuando alt > ${x} cabeceo orbita`;
const SIMV={
 falcon9:{n:'Falcon 9',CdA:3.2,carga:9000,ka:.09,kt:9,prog:prog(5,2.6,3.5,75),et:[{dry:25600,prop:395700,emp:7.6e6,isp:300},{dry:4000,prop:107500,emp:.98e6,isp:348}]},
 falconheavy:{n:'Falcon Heavy',CdA:9,carga:20000,ka:.09,kt:9,prog:prog(5,2.6,3.5,75),et:[{dry:51200,prop:990000,emp:22.8e6,isp:296},{dry:25600,prop:197000,emp:7.6e6,isp:305},{dry:4000,prop:107500,emp:.98e6,isp:348}]},
 saturno5:{n:'Saturno V',CdA:24,carga:45000,ka:.05,kt:12,prog:prog(3,3.2,3.5,75),et:[{dry:130000,prop:2160000,emp:34.5e6,isp:267},{dry:36000,prop:460000,emp:5.1e6,isp:421},{dry:13000,prop:106000,emp:1e6,isp:421}]},
 starship:{n:'Starship',CdA:30,carga:100000,ka:.09,kt:10,prog:prog(5,3,3.5,75),et:[{dry:275000,prop:3300000,emp:74e6,isp:327},{dry:120000,prop:1200000,emp:14.7e6,isp:363}]},
 newglenn:{n:'New Glenn',CdA:16,carga:20000,ka:.08,kt:10,prog:prog(5,3,3.5,75),et:[{dry:110000,prop:1000000,emp:17.1e6,isp:315},{dry:22000,prop:170000,emp:1.56e6,isp:430}]}};
function nuevo(id){const V=SIMV[id];return{id,V,s:0,prop:V.et[0].prop,m:V.et.reduce((a,e)=>a+e.dry+e.prop,V.carga),h:0,x:0,vx:0,vy:0,t:0,phi:Math.PI/2,thr:1,modo:'auto',man:Math.PI/2,estado:'espera',kick:null,ev:[],hist:[],qmax:0,q:0,mq:0,rules:[],g:0}}
function orb(S){const r=RT+S.h,E=(S.vx*S.vx+S.vy*S.vy)/2-MU/r;if(E>=0)return null;const a=-MU/(2*E),hh=r*S.vx,e=Math.sqrt(Math.max(0,1+2*E*hh*hh/(MU*MU)));return{a,e,rp:a*(1-e),ra:a*(1+e),T:2*Math.PI*Math.sqrt(a**3/MU),p:a*(1-e*e),r}}
const perigeo=S=>{const o=orb(S);return o?o.rp-RT:1e9};
function parsea(txt){const R=[],err=[];txt.split('\n').forEach((l,i)=>{l=l.trim().toLowerCase().replace('órbita','orbita');if(!l||l[0]=='#')return;const m=l.match(/^cuando\s+(t|alt|vel|vx|vy|apo|peri|etapa|comb)\s*(>|<)\s*(-?[\d.]+)\s+(?:(empuje)\s+(\d+|cortar)|(cabeceo)\s+(-?[\d.]+|prograde|orbita))$/);
 if(!m)return err.push('Línea '+(i+1)+': no la entiendo ("'+l.replace(/</g,'&lt;')+'")');const v=+m[3],gt=m[2]=='>';R.push({k:m[1],f:e=>gt?e>v:e<v,a:m[4]||m[6],v:m[5]||m[7]})});return{R,err}}
function lazo(S,a,g,r){const vd=(185000-S.h)/80,ay=.25*(vd-S.vy),sn=(ay+g-S.vx*S.vx/r)/Math.max(1,a);return Math.asin(Math.max(-.4,Math.min(.97,sn)))}
const evt=(S,t)=>S.ev.push([S.t,t]);
function paso(S,dt){if(S.estado!='vuelo')return;const e=S.V.et[S.s],r=RT+S.h,g=MU/(r*r),rho=1.225*Math.exp(-S.h/8500),v=Math.hypot(S.vx,S.vy)||1e-9,a=e.emp*S.thr/S.m,o=orb(S);
 if(S.modo=='auto'){if(S.h<1000&&S.kick===null)S.phi=Math.PI/2;else{if(S.kick===null){S.kick=S.t;evt(S,'Inicia el giro por gravedad')}
   if(S.h>75000||S.s>0&&S.vx>3500)S.phi=lazo(S,a,g,r);else if(S.t-S.kick<S.V.kt)S.phi=Math.PI/2-S.V.ka;else S.phi=Math.atan2(S.vy,S.vx)}}
 else if(S.modo=='prog'){const env={t:S.t,alt:S.h/1000,vel:v/1000,vx:S.vx/1000,vy:S.vy/1000,apo:o?(o.ra-RT)/1000:9e9,peri:o?(o.rp-RT)/1000:-6371,etapa:S.s+1,comb:S.prop/e.prop*100};let phi=Math.PI/2,thr=null;
  for(const R of S.rules)if(R.f(env[R.k])){if(R.a=='empuje')thr=R.v=='cortar'?0:+R.v/100;else phi=R.v=='prograde'?Math.atan2(S.vy,S.vx):R.v=='orbita'?lazo(S,a,g,r):Math.PI/2-(+R.v)*Math.PI/180}
  S.phi=phi;if(thr!==null)S.thr=Math.max(0,Math.min(1,thr))}else S.phi=S.man;
 let T=0;if(S.prop>0){T=e.emp*S.thr;const md=T/(e.isp*G0)*dt,u=Math.min(S.prop,md);S.prop-=u;S.m-=u;T*=u/(md||1)}
 S.q=.5*rho*v*v;if(S.q>S.qmax)S.qmax=S.q;else if(!S.mq&&S.qmax>5000&&S.q<S.qmax*.97){S.mq=1;evt(S,'Max-Q, la presión del aire más fuerte: '+(S.qmax/1000).toFixed(1)+' kPa')}
 const d=.5*rho*v*S.V.CdA/S.m,ax=T*Math.cos(S.phi)/S.m-d*S.vx-S.vx*S.vy/r,ay=T*Math.sin(S.phi)/S.m-d*S.vy-g+S.vx*S.vx/r;
 S.g=Math.hypot(T/S.m-0,d*v)/G0;S.vx+=ax*dt;S.vy+=ay*dt;S.h+=S.vy*dt;S.x+=S.vx*dt*RT/r;S.t+=dt;
 if(S.h<=0){S.h=0;if(S.vy<0){S.vy=0;S.vx=0;if(S.t>5){S.estado='fallo';evt(S,'La nave volvió al suelo')}}}
 if(!S.hist.length||S.t-S.hist.at(-1)[0]>=3)S.hist.push([S.t,S.h,Math.hypot(S.vx,S.vy)]);
 if(S.prop<=0&&S.estado=='vuelo'){evt(S,'Etapa '+(S.s+1)+' sin combustible');if(S.s<S.V.et.length-1){S.m-=e.dry;S.s++;S.prop=S.V.et[S.s].prop;evt(S,'Separación: enciende la etapa '+(S.s+1))}else{S.thr=0;S.estado=S.h>100000&&perigeo(S)>110000?'orbita':'fallo'}}
 if(S.h>120000&&S.vy>=0&&perigeo(S)>120000&&S.estado=='vuelo'){S.thr=0;S.estado='orbita';evt(S,'Corte de motores: órbita estable')}
 if(S.t>3000&&S.estado=='vuelo'){S.estado='fallo';evt(S,'Se acabó el tiempo de la prueba')}}
// Δv que queda en la nave (ecuación del cohete)
function dvResto(S){let m=S.m,t=0;for(let i=S.s;i<S.V.et.length;i++){const e=S.V.et[i],p=i==S.s?S.prop:e.prop;t+=e.isp*G0*Math.log(m/(m-p));m-=p+e.dry}return t}

// ----- Pantalla -----
let S,wrp=4,rafS,tlast;
function abreSim(){$('#h-ver').hidden=true;$('#h-simv').hidden=false;hOn=false;const V=SIMV[cohete.sim];$('#sn').textContent='Simulador: '+V.n;$('#prog').value=V.prog;$('#s-thr').value=100;$('#s-pit').value=0;reinicia();scrollTo(0,0);
 $('#s-go').onclick=()=>{if(S.estado!='espera')return reinicia();const p=parsea($('#prog').value);S.modo=$('#s-modo').value;if(S.modo=='prog'&&p.err.length){$('#s-msg').innerHTML=p.err.join('<br>');$('#s-msg').scrollIntoView({block:'center'});return}
  S.rules=p.R;S.thr=$('#s-thr').value/100;S.man=(90-$('#s-pit').value)*Math.PI/180;S.estado='vuelo';evt(S,'Despegue');$('#s-go').textContent='↺ Reiniciar';$('#s-msg').textContent='En vuelo…';tlast=performance.now();rafS=requestAnimationFrame(bucle)};
 $('#s-thr').oninput=e=>{S.thr=e.target.value/100};$('#s-modo').onchange=e=>{S.modo=e.target.value;S.rules=parsea($('#prog').value).R;ayudaModo()};$('#s-pit').oninput=e=>{S.man=(90-e.target.value)*Math.PI/180};
 $$('[data-w]').forEach(b=>b.onclick=()=>{wrp=+b.dataset.w;marcaW()});$$('[data-pr]').forEach(b=>b.onclick=()=>{const k=b.dataset.pr;$('#prog').value=k=='ok'?V.prog:k=='reto'?'# RETO: con este programa la nave se cae.\n# Arréglalo para que llegue a órbita.\ncuando alt > 1 cabeceo 2\ncuando alt > 30 cabeceo 20':'# Escribe aquí tus reglas\n';$('#s-modo').value='prog';reinicia()});marcaW()}
const marcaW=()=>$$('[data-w]').forEach(x=>x.classList.toggle('on',+x.dataset.w==wrp));
function ayudaModo(){$('#s-ayuda').textContent={auto:'La computadora inclina la nave. Tú solo manejas el empuje.',prog:'La nave obedece las reglas que escribiste más abajo.',man:'Tú mueves la inclinación: 0° es vertical y 90° es horizontal.'}[$('#s-modo').value];$('#s-pit').disabled=$('#s-modo').value!='man'}
function reinicia(){paraSim();S=nuevo(cohete.sim);S.modo=$('#s-modo').value;$('#s-go').textContent='🔥 Encender motores';$('#s-msg').textContent='Objetivo: una órbita estable, con el perigeo por encima de 120 km.';ayudaModo();dib()}
function bucle(n){const dt=Math.min(.05,(n-tlast)/1000)*wrp;tlast=n;const k=Math.ceil(dt/.05);for(let i=0;i<k;i++)paso(S,dt/k);dib();if(S.estado=='vuelo')rafS=requestAnimationFrame(bucle);else fin()}
function paraSim(){cancelAnimationFrame(rafS);if(S&&S.estado=='vuelo')S.estado='pausa'}
function fin(){const o=orb(S);$('#s-msg').innerHTML=S.estado=='orbita'?`<b>🎉 ¡Órbita alcanzada, Juliana!</b><br>Perigeo ${km(o.rp-RT)} · apogeo ${km(o.ra-RT)} · una vuelta cada ${(o.T/60).toFixed(1)} min.`:'<b>La misión falló.</b><br>Para no caer hace falta unos 7,8 km/s de lado. Prueba inclinarte antes (o después), o vuelve al programa que funciona.'}
const km=m=>Math.round(m/1000).toLocaleString('es')+' km';
function nota(){const v=Math.hypot(S.vx,S.vy);return S.estado=='espera'?'Un cohete no solo sube: para quedarse en órbita debe ir a unos 7,8 km/s de lado. Orbitar es caer alrededor de la Tierra sin llegar a tocarla.':S.estado=='orbita'?'La nave sigue cayendo, pero va tan rápido que el suelo se curva antes de que lo toque. Eso es una órbita.':S.h<12000?'Atraviesa el aire más denso. Sube casi vertical para salir rápido y se inclina apenas: la gravedad hará el resto del giro.':S.h<80000?'El aire ya casi no frena. Cada metro por segundo horizontal cuenta.':v<7000?'En el espacio, el empuje se usa para ganar velocidad de lado. Mientras el perigeo sea negativo, la trayectoria todavía choca con la Tierra.':'Falta muy poco: mira cómo el perigeo sube rápido.'}
function dib(){const[c,w,h]=lienzo($('#sim'),340),k=Math.min(1,S.h/90000),mez=(a,b)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k))})`;
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,mez([60,120,200],[2,3,12]));g.addColorStop(1,mez([175,212,245],[10,18,48]));c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='#fff';for(let i=0;i<70;i++){c.globalAlpha=k*(.3+.7*(i%5)/5);c.fillRect((i*97.3)%w,(i*i*31.7+i*53.7)%(h*.8),1.4,1.4)}c.globalAlpha=1;
 const hz=h-42+Math.min(1,S.h/60000)*14+Math.min(S.h/6,30),R=w*2.4-Math.min(S.h/250,w*1.2);const tg=c.createLinearGradient(0,hz,0,h);tg.addColorStop(0,S.h<15000?'#3f6b45':'#2f74c0');tg.addColorStop(1,'#0c2547');
 c.fillStyle=tg;c.beginPath();c.arc(w/2,hz+R,R,0,7);c.fill();if(S.h>15000){c.strokeStyle='#8fd0ffaa';c.lineWidth=3;c.stroke()}
 if(S.h<600){const px=w/2,by=hz-S.h/3;c.fillStyle='#6b6f78';c.fillRect(px-60,hz-2,120,8);c.strokeStyle='#a3483b';c.lineWidth=2;c.beginPath();for(let y=0;y<150;y+=15){c.moveTo(px+34,hz-y);c.lineTo(px+48,hz-y-15);c.moveTo(px+48,hz-y);c.lineTo(px+34,hz-y-15)}c.moveTo(px+34,hz);c.lineTo(px+34,hz-160);c.moveTo(px+48,hz);c.lineTo(px+48,hz-160);c.stroke()}
 // etapas ya separadas quedan fuera del dibujo
 const todas=modelo(S.id),ys=todas.filter(f=>f.e>=S.s).flatMap(f=>f.v.map(v=>v[1])),alto=Math.max(...ys)-Math.min(...ys),esc=Math.min(190/alto,3.4),ang=Math.PI/2-S.phi,cy=S.h<600?hz-alto*esc/2-S.h/6:h*.46;
 c.save();c.translate(w/2,Math.max(h*.46,cy));c.rotate(ang);
 if(S.estado=='vuelo'&&S.thr>0&&S.prop>0){const b=alto*esc/2,L=(40+45*S.thr+Math.random()*14)*(1+k*.5),an=(S.s?7:13)*(1+k*1.6);const f=c.createLinearGradient(0,b,0,b+L);f.addColorStop(0,'#fff');f.addColorStop(.2,'#ffe08a');f.addColorStop(.6,'#ff7a2aaa');f.addColorStop(1,'#ff3a0000');c.fillStyle=f;c.beginPath();c.moveTo(-an*.6,b-4);c.quadraticCurveTo(-an*1.4,b+L*.45,0,b+L);c.quadraticCurveTo(an*1.4,b+L*.45,an*.6,b-4);c.fill()}
 dibujaNave(c,S.id,{cx:0,cy:0,esc,rot:.5,incl:0,desde:S.s});c.restore();
 c.fillStyle='#fff';c.shadowColor='#000';c.shadowBlur=4;c.font='bold 13px system-ui';c.textAlign='left';c.fillText(`T+ ${Math.floor(S.t/60)}:${String(Math.floor(S.t%60)).padStart(2,'0')}`,10,20);c.fillText(km(S.h),10,38);c.textAlign='right';c.fillText((Math.hypot(S.vx,S.vy)/1000).toFixed(2)+' km/s',w-10,20);c.fillText('Etapa '+(S.s+1)+'/'+S.V.et.length,w-10,38);c.shadowBlur=0;
 datos();orbita();grafica()}
function datos(){const e=S.V.et[S.s],o=orb(S),v=Math.hypot(S.vx,S.vy),r=RT+S.h,quieto=S.h<1&&v<1;
 const peri=quieto?null:o?o.rp-RT:null,apo=quieto?null:o?o.ra-RT:null;
 const caja=(a,b,cl='')=>`<div class="${cl}"><small>${a}</small><b>${b}</b></div>`;
 $('#orbd').innerHTML=caja('Perigeo (punto más bajo)',peri===null?'—':km(peri),peri>120000?'bien':'mal')+caja('Apogeo (punto más alto)',apo===null?'—':km(apo),apo>120000?'bien':'')+caja('Periodo',o&&peri>0?(o.T/60).toFixed(1)+' min':'—')+caja('Excentricidad',o&&!quieto?o.e.toFixed(3):'—');
 $('#semaforo').textContent=quieto?'⚪ En la plataforma':!o?'🟡 Trayectoria de escape':peri>120000?'🟢 Órbita estable':peri>0?'🟡 El perigeo roza la atmósfera: caería pronto':'🔴 Suborbital: todavía chocaría con la Tierra';
 $('#tel').innerHTML=[['Altura',km(S.h)],['Distancia recorrida',km(S.x)],['Velocidad total',(v/1000).toFixed(2)+' km/s'],['Horizontal',(S.vx/1000).toFixed(2)+' km/s'],['Vertical',(S.vy/1000).toFixed(2)+' km/s'],['Para orbitar ahí',(Math.sqrt(MU/r)/1000).toFixed(2)+' km/s'],['Inclinación',Math.round(90-S.phi*180/Math.PI)+'°'],['Masa',Math.round(S.m/1000).toLocaleString('es')+' t'],['Empuje',(S.estado=='vuelo'?e.emp*S.thr/1e6:0).toFixed(1)+' MN'],['Empuje/peso',(e.emp*S.thr/(S.m*MU/(r*r))).toFixed(2)],['Fuerza G',(S.estado=='vuelo'?S.g:S.estado=='orbita'?0:1).toFixed(1)+' g'],['Presión del aire',(S.q/1000).toFixed(1)+' kPa'],['Combustible etapa',Math.round(S.prop/e.prop*100)+' %'],['Δv disponible',(dvResto(S)/1000).toFixed(1)+' km/s']].map(([a,b])=>caja(a,b)).join('');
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
