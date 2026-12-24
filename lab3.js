// ===== Laboratorio: acople, viaje a Marte, honda gravitacional, reentrada y mensajes a la velocidad de la luz =====
const L3={ventana:{d:0},honda:{rp:6,s:1},reentrada:{a:6,v:11},mensaje:{i:0,t:'Te quiero'}};
const vivoLab=n=>!$('#v-lab').hidden&&LAB==n;
// ----- Posiciones aproximadas de la Tierra y Marte -----
const diaJ=ms=>(ms-Date.UTC(2000,0,1,12))/864e5,grados=a=>((a%360)+360)%360;
const lonT=d=>grados(100.466+.9856474*d+1.915*Math.sin((357.529+.9856003*d)*rad));
const lonM=d=>grados(355.433+.5240208*d+10.691*Math.sin((19.373+.5240208*d)*rad)+.623*Math.sin(2*(19.373+.5240208*d)*rad));
const radM=d=>1.5237*(1-.0934*Math.cos((19.373+.5240208*d)*rad));
const enOrbita=(r,l)=>[r*Math.cos(l*rad),0,-r*Math.sin(l*rad)];
const distMarte=()=>{const d=diaJ(Date.now()),a=enOrbita(1,lonT(d)),b=enOrbita(radM(d),lonM(d));return Math.hypot(a[0]-b[0],a[2]-b[2])*1.496e8};
// ----- Reentrada -----
function reentra(ang,vel){let h=120000,v=vel*1000,g=ang*rad,x=0,t=0,gmax=0,bajo=false,fin='';const H=[];
 while(t<3000){const dt=.1,r=RT+h,gr=MU/(r*r),rho=1.225*Math.exp(-h/7200),D=rho*v*v/(2*380),Lf=D*.28,gs=Math.hypot(D,Lf)/G0;if(h>8000)gmax=Math.max(gmax,gs);
  const sube=Math.sin(g)<0,L=sube?0:Lf; // al rebotar, la cápsula gira para no seguir subiendo
  v+=(-D+gr*Math.sin(g))*dt;g+=((gr-v*v/r)*Math.cos(g)-L)/Math.max(v,50)*dt;g=Math.max(-1.5,Math.min(1.5708,g));h-=v*Math.sin(g)*dt;x+=v*Math.cos(g)*dt;t+=dt;
  if(h<100000)bajo=true;if(H.length==0||t-H.at(-1)[0]>=2)H.push([t,h,v,gs,x]);
  if(bajo&&h>121000){fin='rebote';break}if(h<8000){fin=gmax>9?'fuerte':'bien';break}}
 return{H,gmax,fin:fin||'rebote',t}}
Object.assign(LABS,{
acople(z){z.innerHTML='<p>Acopla la cápsula a la estación. Cada toque enciende un propulsor un instante, y como en el espacio nada frena, sigues moviéndote hasta que empujes al revés. Llega centrada y a menos de 0,30 m/s.</p><div id="l3" class="v3 alto"></div><div class="ctl mandos"><button data-d="x-">◀</button><button data-d="y+">▲</button><button data-d="y-">▼</button><button data-d="x+">▶</button></div><div class="ctl mandos"><button data-d="z+">⏩ Avanzar</button><button data-d="z-">⏪ Frenar</button><button id="ar">↺</button></div><div id="lx" class="tarjeta"></div>';
 let A;const nueva=()=>A={p:[3.5,-2.5,40],v:[0,0,0],fin:''};nueva();$('#ar').onclick=nueva;let ant=performance.now(),pinta=0;
 $$('#lab-z [data-d]').forEach(b=>b.onclick=()=>{if(A.fin)return;const[e,s]=b.dataset.d,i='xyz'.indexOf(e),k=s=='+'?1:-1;A.v[i]+=e=='z'?-k*.1:k*.08});
 const caja=(x0,y0,z0,x1,y1,z1)=>{const P=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],L=[];P.forEach((a,i)=>{const b=P[(i+1)%4];L.push([[...a,z0],[...b,z0]],[[...a,z1],[...b,z1]],[[...a,z0],[...a,z1]])});return L};
 const anillo=(r,zz)=>Array.from({length:37},(_,k)=>[r*Math.cos(k/36*6.283),r*Math.sin(k/36*6.283),zz]);
 const paneles=[];for(const s of[-1,1])for(const yy of[-4,4]){for(let k=0;k<=8;k++){const x=s*(4+k*1.2);paneles.push([[x,yy-1.6,-5],[x,yy+1.6,-5]])}for(const d of[-1.6,0,1.6])paneles.push([[s*4,yy+d,-5],[s*13.6,yy+d,-5]])}
 caja3('#l3',{dist:10,min:10,max:10,dibuja:(m,C)=>{const n=performance.now(),dt=Math.min(.05,(n-ant)/1000)*3;ant=n;
  if(!A.fin){for(let i=0;i<3;i++)A.p[i]+=A.v[i]*dt*(i==2?1:1);if(A.p[2]<=0){A.p[2]=0;const off=Math.hypot(A.p[0],A.p[1]),vz=-A.v[2],lat=Math.hypot(A.v[0],A.v[1]);
     A.fin=off<.6&&vz<=.305&&lat<=.17?'ok':off<4?'golpe':'fuera'}}
  const q=p=>[p[0]-A.p[0],p[1]-A.p[1],-(A.p[2]+3-p[2])];
  m.esfera('Tierra',[-200,-1500,-1900],1300,mm(Rx(.5),Ry(n/90000)),[.4,.5,.75]);
  const tira=(L,col)=>{for(const[a,b]of L){const pts=Array.from({length:9},(_,k)=>q(a.map((v,i)=>v+(b[i]-v)*k/8)));if(pts.every(p=>p[2]<-.2))m.linea(pts,col)}};
  tira(caja(-2.2,-2.2,-9,2.2,2.2,-1.2),[.85,.87,.95,1]);tira(paneles,[.95,.72,.3,.95]);tira([[[-14,0,-5],[14,0,-5]],[[0,0,-9],[0,8,-9]]],[.7,.72,.8,.9]);
  for(const[r,zz,col]of[[1.2,0,[.6,.95,.7,1]],[.7,0,[1,1,1,.8]],[1.2,-1.2,[.8,.8,.9,.8]]]){const pts=anillo(r,zz).map(q);if(pts[0][2]<-.2)m.linea(pts,col)}
  tira([[[-.5,0,.05],[.5,0,.05]],[[0,-.5,.05],[0,.5,.05]]],[1,.55,.65,1]);
  const c=C.c,cx=C.w/2,cy=C.h/2;c.strokeStyle='#8fe39b99';c.lineWidth=1;c.beginPath();c.arc(cx,cy,22,0,7);c.moveTo(cx-34,cy);c.lineTo(cx-10,cy);c.moveTo(cx+10,cy);c.lineTo(cx+34,cy);c.moveTo(cx,cy-34);c.lineTo(cx,cy-10);c.moveTo(cx,cy+10);c.lineTo(cx,cy+34);c.stroke();
  c.fillStyle='#fff';c.font='12px ui-monospace,monospace';c.textAlign='left';[`Distancia ${A.p[2].toFixed(1)} m`,`Acercándote ${(-A.v[2]).toFixed(2)} m/s`,`Desvío ${A.p[0]>=0?'der':'izq'} ${Math.abs(A.p[0]).toFixed(1)} m`,`Desvío ${A.p[1]>=0?'arriba':'abajo'} ${Math.abs(A.p[1]).toFixed(1)} m`].forEach((s,i)=>c.fillText(s,10,18+i*16));
  if(n-pinta>150){pinta=n;const ay=[];if(Math.abs(A.p[0])>.5)ay.push(A.p[0]>0?'◀':'▶');if(Math.abs(A.p[1])>.5)ay.push(A.p[1]>0?'▼':'▲');$('#lx').innerHTML=A.fin=='ok'?'🎉 <b>¡Acople perfecto!</b> Se cierran los ganchos. Bienvenida a la estación.':A.fin=='golpe'?'💥 <b>Toque demasiado fuerte o torcido.</b> Pulsa ↺ e inténtalo otra vez.':A.fin=='fuera'?'↗️ <b>Pasaste de largo.</b> Corrige el desvío antes de llegar.':ay.length?'Para centrarte empuja: <b>'+ay.join(' ')+'</b>, y luego al revés para detener el desvío.':'Bien centrada. Avanza despacio.'}}})},
ventana(z){const S=L3.ventana;z.innerHTML='<p>No se puede ir a Marte cualquier día: hay que apuntar a donde <b>estará</b> al llegar, unos 8 meses y medio después. Mueve la fecha de salida hasta acertar.</p><div id="l3" class="v3"></div>'+rango('vd','Días desde hoy',0,1100,2,S.d)+'<div class="ctl"><button id="vb">Buscar la próxima ventana</button></div><div id="lx" class="tarjeta"></div>';
 const hoy=diaJ(Date.now()),VIAJE=259,calc=x=>{const d=hoy+x,meta=grados(lonT(d)+180),m=lonM(d+VIAJE),e=((m-meta+540)%360)-180;return{d,meta,m,e}};
 const txt=()=>{const{e}=calc(S.d),f=x=>new Date(Date.now()+x*864e5).toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'}),falta=Math.abs(e)*rad*radM(hoy+S.d+VIAJE)*149.6;$('#lx').innerHTML=datos_([['Sales el',f(S.d)],['Llegas el',f(S.d+VIAJE)],['Marte queda a',falta<6?'¡justo ahí!':Math.round(falta)+' millones de km']])+(Math.abs(e)<5?'🎉 <b>¡Ventana abierta!</b> La nave y Marte llegan al mismo sitio. Hay una cada 26 meses.':e>0?'Marte pasa de largo: llegas detrás de él.':'Marte todavía no ha llegado: te adelantas.')+'<br><small>Ruta de mínimo combustible, con órbitas aproximadas.</small>'};
 $('#vd').oninput=e=>{S.d=+e.target.value;txt()};$('#vb').onclick=()=>{let x=S.d+40;for(;x<S.d+900;x+=2)if(Math.abs(calc(x).e)<3)break;S.d=Math.min(1100,x);$('#vd').value=S.d;txt()};txt();
 caja3('#l3',{dist:12,min:5,max:30,yaw:0,pitch:1.05,dibuja:(m,C)=>{const{d,meta,e}=calc(S.d),n=performance.now(),f=(n/6000)%1,k=3,l0=lonT(d),
   nave=t=>{const a=1.262,ex=.2076,nu=t*Math.PI,r=a*(1-ex*ex)/(1+ex*Math.cos(nu));return enOrbita(r*k,l0+t*180)},sol=p=>mv(C.rot,(n=>p.map(v=>-v/n))(Math.hypot(...p)||1));
  m.esfera('Sol',C.cam([0,0,0]),.55,C.rot,[0,0,1],true);for(const[r,col]of[[1,[.4,.6,1,.45]],[1.524,[1,.55,.35,.45]]])m.linea(anillo3(C,r*k),col);
  m.linea(Array.from({length:61},(_,i)=>C.cam(nave(i/60))),Math.abs(e)<5?[.55,.95,.65,1]:[1,.85,.4,.9]);
  const t=enOrbita(k,l0),mk=enOrbita(radM(d+f*VIAJE)*k,lonM(d+f*VIAJE));
  m.esfera('Tierra',C.cam(t),.25,C.rot,sol(t));m.esfera('Marte',C.cam(mk),.2,C.rot,sol(mk));C.marca(C.cam(t),'Tierra al salir','#8fd0ff',undefined,0);C.marca(C.cam(mk),'Marte','#ffb08a',undefined,0);C.marca(C.cam(nave(f)),'Nave','#fff',undefined,4);C.marca(C.cam(nave(1)),'Punto de llegada','#ffd97d',undefined,3)}})},
honda(z){const S=L3.honda,VP=13.1,VI=8,MJ=1.267e8,RJ=69911;z.innerHTML='<p>Las sondas ganan velocidad gratis pasando cerca de un planeta, como una piedra en una honda. Así las Voyager llegaron tan lejos. Elige por dónde pasar y cuánto acercarte a Júpiter.</p><div class="ctl"><button id="h1">Pasar por detrás</button><button id="h2">Pasar por delante</button></div><div id="l3" class="v3"></div>'+rango('hr','Distancia mínima (radios de Júpiter)',1.2,30,.2,S.rp)+'<div id="lx" class="tarjeta"></div>';
 const geo=()=>{const a=MJ/(VI*VI)/RJ,e=1+S.rp/a,del=2*Math.asin(1/e);return{a,e,del,p:a*(e*e-1)}};
 const txt=()=>{const{del}=geo(),antes=Math.hypot(VP,VI),desp=Math.hypot(VP+S.s*VI*Math.sin(del),VI*Math.cos(del));$('#h1').classList.toggle('on',S.s>0);$('#h2').classList.toggle('on',S.s<0);
  $('#lx').innerHTML=datos_([['Velocidad antes',antes.toFixed(1)+' km/s'],['Velocidad después',desp.toFixed(1)+' km/s'],['Cambio',(desp>antes?'+':'')+(desp-antes).toFixed(1)+' km/s'],['Desvío',Math.round(del/rad)+'°']])+(S.s>0?'Por detrás, Júpiter <b>jala</b> la sonda en la dirección en que él avanza: ella acelera y él se frena una cantidad imperceptible.':'Por delante ocurre lo contrario: la sonda <b>frena</b>. Se usa para llegar a Mercurio o Venus.')+(desp-antes>5?'<br>🎉 <b>¡Gran impulso!</b>':'')};
 $('#h1').onclick=()=>{S.s=1;txt()};$('#h2').onclick=()=>{S.s=-1;txt()};$('#hr').oninput=e=>{S.rp=+e.target.value;txt()};txt();
 caja3('#l3',{dist:60,min:15,max:150,yaw:0,pitch:1.2,dibuja:(m,C)=>{const{e,del,p}=geo(),s=S.s,n=performance.now(),nmax=Math.acos(Math.max(-1,Math.min(1,(p/45-1)/e))),
   pt=nu=>{const r=p/(1+e*Math.cos(nu)),c=Math.cos(del/2),q=Math.sin(del/2);const x=s*r*(-Math.cos(nu)*c+Math.sin(nu)*q),y=r*(Math.cos(nu)*q+Math.sin(nu)*c);return[x,0,-y]};
  m.esfera('Júpiter',C.cam([0,0,0]),1,mm(C.rot,Ry(n/2500)),mv(C.rot,[-.5,.4,.75]));m.linea(Array.from({length:121},(_,i)=>C.cam(pt(-nmax+2*nmax*i/120))),[1,.85,.4,1]);
  m.linea([C.cam([-30,0,0]),C.cam([30,0,0])],[.7,.75,1,.25]);C.marca(C.cam([9,0,3]),'Júpiter avanza →','#cfc9ee',undefined,0);const f=(n/5000)%1,q=pt(-nmax+2*nmax*f);C.marca(C.cam(q),'Sonda','#fff',undefined,5);C.marca(C.cam(pt(-nmax)),'Entra','#8fd0ff',undefined,3);C.marca(C.cam(pt(nmax)),'Sale','#8fe39b',undefined,3)}})},
reentrada(z){const S=L3.reentrada;z.innerHTML='<p>Vuelve a casa sin quemarte. Si entras muy plano, la cápsula rebota en el aire; muy inclinado, el frenazo aplasta a la tripulación. Encuentra el pasillo.</p><div class="ctl"><button data-rv="7.8">Desde la estación</button><button data-rv="11">Desde la Luna</button></div>'+rango('ra','Ángulo de entrada (grados)',.5,12,.1,S.a)+'<div class="ctl"><button id="rg" class="on">☄️ Entrar</button></div><canvas id="lb"></canvas><div id="lx" class="tarjeta">Elige un ángulo y pulsa Entrar.</div>';
 const marcaV=()=>$$('#lab-z [data-rv]').forEach(b=>b.classList.toggle('on',+b.dataset.rv==S.v));
 let R=null,t0=0;const cuadro=n=>{if(!vivoLab('reentrada')||!$('#lb'))return;const[c,w]=lienzo($('#lb'),340),h=340;const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#01020a');g.addColorStop(.7,'#0d2350');g.addColorStop(1,'#5d93cf');c.fillStyle=g;c.fillRect(0,0,w,h);cielo_(c,w,h*.5,n);
  const Y=a=>h-14-Math.min(a,130000)/130000*(h-34),xm=R?R.H.at(-1)[4]:1,X=x=>12+x/xm*(w-50);c.strokeStyle='#ffffff30';c.setLineDash([4,4]);c.beginPath();c.moveTo(0,Y(120000));c.lineTo(w,Y(120000));c.stroke();c.setLineDash([]);c.fillStyle='#cfc9ee';c.font='10px system-ui';c.textAlign='left';c.fillText('Aquí empieza el aire · 120 km',8,Y(120000)-4);
  if(R){const f=Math.min(1,(n-t0)/7000),i=Math.max(0,Math.floor(f*(R.H.length-1))),P=R.H[i];c.lineWidth=2;for(let k=1;k<=i;k++){const a=R.H[k-1],b=R.H[k];c.strokeStyle=b[3]>9?'#ff4b6e':b[3]>4?'#ffb03a':'#ffe9b0';c.beginPath();c.moveTo(X(a[4]),Y(a[1]));c.lineTo(X(b[4]),Y(b[1]));c.stroke()}
   const x=X(P[4]),y=Y(P[1]),fuego=Math.min(1,Math.sqrt(1.225*Math.exp(-P[1]/7200))*P[2]**3/3e10);if(fuego>.05&&f<1){const r=c.createRadialGradient(x,y,0,x,y,10+fuego*30);r.addColorStop(0,'rgba(255,240,200,.95)');r.addColorStop(.4,'rgba(255,130,40,.7)');r.addColorStop(1,'rgba(255,60,20,0)');c.fillStyle=r;c.beginPath();c.arc(x,y,10+fuego*30,0,7);c.fill()}
   if(f>=1&&R.fin!='rebote'){c.strokeStyle='#fff';c.lineWidth=1;c.fillStyle='#ff8fab';c.beginPath();c.arc(x,y-22,13,Math.PI,0);c.fill();c.beginPath();c.moveTo(x-13,y-22);c.lineTo(x,y-4);c.lineTo(x+13,y-22);c.stroke()}
   c.fillStyle='#ddd';c.beginPath();c.moveTo(x,y-6);c.lineTo(x-6,y+4);c.lineTo(x+6,y+4);c.fill();c.fillStyle='#fff';c.font='12px ui-monospace,monospace';c.textAlign='right';c.fillText(`${(P[1]/1000).toFixed(0)} km`,w-8,18);c.fillText(`${(P[2]*3.6/1000).toFixed(1)} mil km/h`,w-8,34);c.fillText(`${P[3].toFixed(1)} g`,w-8,50);
   if(f>=1)$('#lx').innerHTML=datos_([['Fuerza máxima',R.gmax.toFixed(1)+' g'],['Duración',(R.t/60).toFixed(0)+' min']])+(R.fin=='rebote'?'↗️ <b>Rebotaste.</b> Entraste tan plano que la cápsula volvió al espacio. Inclina un poco más.':R.fin=='fuerte'?'💥 <b>Frenazo brutal.</b> Más de 9 g es peligroso. Entra más plano.':'🎉 <b>¡Amerizaje!</b> Estás dentro del pasillo. Los paracaídas te dejan en el mar.')}
  labRaf=requestAnimationFrame(cuadro)};
 const reset=()=>{R=null;$('#lx').textContent='Elige un ángulo y pulsa Entrar.'};
 $$('#lab-z [data-rv]').forEach(b=>b.onclick=()=>{S.v=+b.dataset.rv;marcaV();reset()});$('#ra').oninput=e=>{S.a=+e.target.value;$('#rg').textContent=`☄️ Entrar a ${S.a.toFixed(1)}°`;reset()};$('#rg').textContent=`☄️ Entrar a ${S.a.toFixed(1)}°`;
 $('#rg').onclick=()=>{R=reentra(S.a,S.v);t0=performance.now();$('#lx').textContent='Entrando…'};marcaV();labRaf=requestAnimationFrame(cuadro)},
mensaje(z){const S=L3.mensaje,D=[['Luna','Luna',384400],['Marte','Marte',distMarte()],['Júpiter','Júpiter',6.3e8],['Saturno','Saturno',1.43e9],['Voyager 1','Luna',2.59e10],['Próxima Centauri','Sol',4.01e13],['Andrómeda','Sol',2.4e19]];
 z.innerHTML='<p>Nada viaja más rápido que la luz, y aun así el universo es tan grande que un mensaje tarda. Escribe algo corto y envíalo.</p><div class="ctl"><label style="flex:1">Mensaje <input id="mt" maxlength="30"></label></div><div class="filtros">'+D.map((d,i)=>`<button data-md="${i}">${d[0]}</button>`).join('')+'</div><div id="l3" class="v3"></div><div class="ctl"><button id="me" class="on">📡 Enviar</button></div><div id="lx" class="tarjeta"></div>';
 $('#mt').value=S.t;$('#mt').oninput=e=>{S.t=e.target.value};let t0=0;
 const dur=s=>s<60?s.toFixed(1)+' segundos':s<3600?(s/60).toFixed(1)+' minutos':s<172800?(s/3600).toFixed(1)+' horas':s<3.2e7?Math.round(s/86400)+' días':Math.round(s/3.156e7*10)/10>=100?Math.round(s/3.156e7).toLocaleString('es')+' años':(s/3.156e7).toFixed(1)+' años';
 const txt=()=>{const[n,,d]=D[S.i],s=d/299792.458;$$('#lab-z [data-md]').forEach(b=>b.classList.toggle('on',+b.dataset.md==S.i));$('#lx').innerHTML=datos_([['Distancia a '+n,d<1e12?Math.round(d).toLocaleString('es')+' km':(d/9.461e12).toLocaleString('es',{maximumFractionDigits:1})+' años luz'],['Tarda en llegar',dur(s)],['Ida y respuesta',dur(2*s)]])+'<small>'+(S.i==1?'La distancia a Marte es la de hoy; cambia cada día.':S.i>4?'Si lo envías hoy, llega mucho después de nosotros… pero sigue viajando.':'Así hablan las sondas con la Tierra: con ondas de radio, que viajan como la luz.')+'</small>'};
 $$('#lab-z [data-md]').forEach(b=>b.onclick=()=>{S.i=+b.dataset.md;t0=0;txt()});$('#me').onclick=()=>t0=performance.now();txt();
 caja3('#l3',{dist:11,min:6,max:25,yaw:0,pitch:.25,dibuja:(m,C)=>{const n=performance.now(),[nom,tex,d]=D[S.i],s=d/299792.458,A=[-2.6,0,0],B=[2.6,0,0],sol=mv(C.rot,[.2,.4,.9]);
  m.esfera('Tierra',C.cam(A),.9,mm(C.rot,Ry(n/4000)),sol);m.esfera(tex,C.cam(B),S.i==4?.12:.7,mm(C.rot,Ry(n/6000)),sol,tex=='Sol');C.marca(C.cam([-2.6,-1.35,0]),'Tierra','#8fd0ff',undefined,0);C.marca(C.cam([2.6,-1.35,0]),nom,'#ffd97d',undefined,0);
  m.linea([C.cam([-1.6,0,0]),C.cam([1.7,0,0])],[1,1,1,.18]);
  if(t0){const real=(n-t0)/1000,lento=s<=10,f=Math.min(1,real/(lento?s:10)),x=-1.6+3.3*f;
   for(let k=1;k<=3;k++){const r=.12*k;m.linea(Array.from({length:13},(_,i)=>{const a=-1+i/6;return C.cam([x-.18*k+r*Math.cos(a),r*Math.sin(a)*1.6,0])}),[1,.56,.67,1-k*.22])}
   C.marca(C.cam([x,.75,0]),f<1?S.t:'💌 '+S.t,'#fff',undefined,0);C.marca(C.cam([0,2,0]),f<1?'Han pasado '+dur(f*s):'¡Llegó! Tardó '+dur(s),'#ffd97d',undefined,0);if(!lento)C.marca(C.cam([0,-2.2,0]),'(tiempo acelerado)','#b9b3d6',undefined,0)}}})}});
// Al cambiar de actividad se libera su 3D, para que el celular no se quede sin memoria gráfica.
const labAntes=iniLab;
iniLab=function(){$$('#lab-z .v3 canvas.gl').forEach(k=>k.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext());labAntes()};
