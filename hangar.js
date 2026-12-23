// ===== Hangar: cohetes en 3D, comparador y simulador =====
// seg=[largo m, radio base, radio punta, color, nº de parte]. mot=cantidad de motores. Todo en metros.
const COHETES=[
{id:'saturno5',n:'Saturno V',pais:'EE. UU.',año:'1967',alt:110.6,diam:10.1,masa:'2.970 t',emp:'34,5 MN',txt:'Llevó a 24 personas hacia la Luna. Voló 13 veces entre 1967 y 1973.',sim:'saturno5',
 g:[{mot:5,seg:[[42,5.05,5.05,'#f4f4f4',0],[25.2,5.05,5.05,'#f4f4f4',1],[18.8,3.3,3.3,'#f4f4f4',2],[4,3.3,1.9,'#ddd',3],[8,1.9,.05,'#e8e8e8',3],[12.6,.3,.3,'#222',3]]}],
 p:[['Primera etapa S-IC','Cinco motores F-1. Empuja los primeros dos minutos y medio.'],['Segunda etapa S-II','Cinco motores J-2 de hidrógeno y oxígeno.'],['Tercera etapa S-IVB','Pone la nave en órbita y luego la envía a la Luna.'],['Nave Apolo','Módulo de mando y de servicio, más la torre de escape.']]},
{id:'sls',n:'SLS (Artemis)',pais:'EE. UU.',año:'2022',alt:98,diam:8.4,masa:'2.600 t',emp:'39 MN',txt:'El cohete de Artemis. Su etapa central naranja lleva cuatro motores RS-25, herederos del transbordador.',
 g:[{mot:4,seg:[[64.6,4.2,4.2,'#d9723a',0],[4,4.2,2.5,'#eee',2],[13.5,2.5,2.5,'#f4f4f4',2],[3,2.5,1.5,'#ddd',3],[10,.3,.3,'#222',3],[3,1.5,.05,'#ddd',3]]},
  {x:6.2,seg:[[54,1.85,1.85,'#f2f2f2',1],[5,1.85,.05,'#eee',1]]},{x:-6.2,seg:[[54,1.85,1.85,'#f2f2f2',1],[5,1.85,.05,'#eee',1]]}],
 p:[['Etapa central','Tanque naranja de hidrógeno y oxígeno líquidos.'],['Propulsores laterales','Dos cohetes de combustible sólido, los más grandes jamás volados.'],['Etapa superior','Da el impulso final hacia la Luna.'],['Nave Orión','Transporta a la tripulación.']]},
{id:'shuttle',n:'Transbordador (STS)',pais:'EE. UU.',año:'1981',alt:56,diam:8.4,masa:'2.030 t',emp:'30 MN',txt:'135 vuelos entre 1981 y 2011, con cinco orbitadores: Columbia, Challenger, Discovery, Atlantis y Endeavour.',
 g:[{seg:[[46.9,4.2,4.2,'#d9723a',0],[7.1,4.2,.05,'#d9723a',0]]},{x:6.3,seg:[[45.5,1.85,1.85,'#f2f2f2',1],[3,1.85,.05,'#eee',1]]},{x:-6.3,seg:[[45.5,1.85,1.85,'#f2f2f2',1],[3,1.85,.05,'#eee',1]]},{z:5.3,y:2,mot:3,seg:[[30,2.8,2.8,'#f4f4f4',2],[7,2.8,.6,'#222',2]]}],
 p:[['Tanque externo','Es lo único que no se reutilizaba.'],['Propulsores de combustible sólido','Se recuperaban del mar.'],['Orbitador','Despega como cohete y aterriza como avión.']]},
{id:'falcon9',n:'Falcon 9',pais:'EE. UU. (SpaceX)',año:'2010',alt:70,diam:3.7,masa:'549 t',emp:'7,6 MN',txt:'Su primera etapa aterriza y se vuelve a usar. El primer aterrizaje exitoso fue en 2015.',sim:'falcon9',
 g:[{mot:9,seg:[[41.2,1.83,1.83,'#f5f5f5',0],[13.8,1.83,1.83,'#f5f5f5',1],[10,1.83,1.83,'#f5f5f5',2],[5,1.83,.05,'#f5f5f5',2]]}],
 p:[['Primera etapa','Nueve motores Merlin. Regresa a aterrizar.'],['Segunda etapa','Un motor Merlin de vacío; la que llega a órbita.'],['Cofia','Protege la carga durante el ascenso.']]},
{id:'falconheavy',n:'Falcon Heavy',pais:'EE. UU. (SpaceX)',año:'2018',alt:70,diam:12.2,masa:'1.421 t',emp:'22,8 MN',txt:'Su vuelo inaugural llevó un Tesla Roadster al espacio y dos de sus propulsores aterrizaron a la vez.',
 g:[{mot:9,seg:[[41.2,1.83,1.83,'#f5f5f5',0],[13.8,1.83,1.83,'#f5f5f5',1],[10,1.83,1.83,'#f5f5f5',2],[5,1.83,.05,'#f5f5f5',2]]},{x:3.7,mot:9,seg:[[41.2,1.83,1.83,'#f5f5f5',3],[6,1.83,.05,'#f5f5f5',3]]},{x:-3.7,mot:9,seg:[[41.2,1.83,1.83,'#f5f5f5',3],[6,1.83,.05,'#f5f5f5',3]]}],
 p:[['Núcleo central','Un Falcon 9 reforzado.'],['Segunda etapa','Termina de llevar la carga a su órbita.'],['Cofia','Protege la carga.'],['Propulsores laterales','Dos primeras etapas que se separan y regresan.']]},
{id:'starship',n:'Starship',pais:'EE. UU. (SpaceX)',año:'2023',alt:121,diam:9,masa:'≈5.000 t',emp:'≈75 MN',txt:'Diseñada para ser totalmente reutilizable. Su propulsor, Super Heavy, tiene 33 motores Raptor y en 2024 fue atrapado por la torre de lanzamiento. Las medidas cambian entre versiones.',
 g:[{mot:33,seg:[[71,4.5,4.5,'#c9ccd3',0],[43,4.5,4.5,'#c9ccd3',1],[7,4.5,.05,'#c9ccd3',1]]}],
 p:[['Super Heavy','El propulsor: 33 motores y brazos que lo atrapan.'],['Starship (nave)','Acero inoxidable, escudo térmico y aletas para reentrar.']]},
{id:'newglenn',n:'New Glenn',pais:'EE. UU. (Blue Origin)',año:'2025',alt:98,diam:7,masa:'—',emp:'17,1 MN',txt:'De Blue Origin, la empresa de Jeff Bezos. Lleva el nombre de John Glenn y su primera etapa, con siete motores BE-4, es reutilizable. Debutó en enero de 2025.',
 g:[{mot:7,seg:[[58,3.5,3.5,'#2b3b6b',0],[19,3.5,3.5,'#2b3b6b',1],[14,3.5,3.5,'#f2f2f2',2],[7,3.5,.05,'#f2f2f2',2]]}],
 p:[['Primera etapa','Siete motores BE-4. Aterriza en una barcaza.'],['Segunda etapa','Dos motores BE-3U.'],['Cofia de 7 m','Una de las más anchas del mundo.']]},
{id:'soyuz',n:'Soyuz',pais:'URSS / Rusia',año:'1966',alt:46.3,diam:10.3,masa:'≈310 t',emp:'4,1 MN',txt:'Descendiente del cohete R-7 que lanzó el Sputnik y a Gagarin. Es la familia de cohetes más lanzada de la historia.',
 g:[{mot:1,seg:[[27,1.4,1.4,'#c8c8c8',1],[7.5,1.2,1.2,'#c8c8c8',2],[7.8,1.35,1.35,'#f2f2f2',3],[4,1.35,.05,'#f2f2f2',3]]},...[[2.2,0],[-2.2,0],[0,2.2],[0,-2.2]].map(([x,z])=>({x,z,mot:1,seg:[[17,1,1,'#c8c8c8',0],[2.6,1,.05,'#c8c8c8',0]]}))],
 p:[['Propulsores laterales','Cuatro, que se sueltan a los dos minutos.'],['Etapa central','Segunda etapa.'],['Tercera etapa','Termina de poner la carga en órbita.'],['Carga y cofia','Aquí va la nave Soyuz.']]}];
// ----- Visor 3D -----
let T3,esc,cam,ren,grp,cohete,rotY=0,arr=null,hOn=false;
function armar(c){const gr=new THREE.Group();let H=0;
 for(const b of c.g){let y=b.y||0;for(const[l,rb,rt,col,pi]of b.seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,l,28),new THREE.MeshStandardMaterial({color:col,metalness:.35,roughness:.5}));m.position.set(b.x||0,y+l/2,b.z||0);m.userData.pi=pi;gr.add(m);y+=l}H=Math.max(H,y);
  const n=b.mot||0,r0=b.seg[0][1];for(let i=0;i<n;i++){const a=i/n*6.283,r=n>1?(i%2?r0*.6:r0*.3)*(n>9?1:1.4):0,m=new THREE.Mesh(new THREE.CylinderGeometry(.35*Math.min(1,r0/2),.55*Math.min(1,r0/2),2,10),new THREE.MeshStandardMaterial({color:'#2a2a2e'}));m.position.set((b.x||0)+Math.cos(a)*r,(b.y||0)-.9,(b.z||0)+Math.sin(a)*r);gr.add(m)}}
 gr.position.y=-H/2;const w=new THREE.Group();w.add(gr);w.userData.H=H;return w}
function selParte(i){grp.children[0].children.forEach(m=>{if(m.material.emissive)m.material.emissive.setHex(m.userData.pi===i?0x886611:0)});$('#hi').innerHTML=`<b>${i<0?cohete.n:cohete.p[i][0]}</b><br>${i<0?cohete.txt:cohete.p[i][1]}<br><small>${cohete.pais} · ${cohete.año} · ${cohete.alt} m · ${cohete.masa} · empuje ${cohete.emp}</small>`}
function ver(id){cohete=COHETES.find(c=>c.id==id);$('#h-lista').hidden=true;$('#h-ver').hidden=false;$('#hn').textContent=cohete.n;const cv=$('#c3d');
 if(!ren){ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});esc=new THREE.Scene();cam=new THREE.PerspectiveCamera(38,1,1,2000);esc.add(new THREE.HemisphereLight(0xcfe0ff,0x201030,1.1));const d=new THREE.DirectionalLight(0xffffff,1.6);d.position.set(60,80,100);esc.add(d);
  cv.onpointerdown=e=>{arr=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(arr!==null){rotY+=(e.clientX-arr)*.01;arr=e.clientX}};cv.onpointerup=()=>arr=null}
 if(grp)esc.remove(grp);grp=armar(cohete);esc.add(grp);const w=cv.clientWidth,h=cv.clientHeight;ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
 const H=grp.userData.H;cam.position.set(0,0,Math.max(H*1.45,60));cam.lookAt(0,0,0);
 $('#hp').innerHTML=cohete.p.map((p,i)=>`<button data-i="${i}">${p[0]}</button>`).join('');$$('#hp button').forEach(b=>b.onclick=()=>selParte(+b.dataset.i));$('#h-sim').hidden=!cohete.sim;selParte(-1);hOn=true;giro()}
function giro(){if(!hOn||$('#h-ver').hidden)return;if(arr===null)rotY+=.005;grp.rotation.y=rotY;ren.render(esc,cam);requestAnimationFrame(giro)}
function pausaHangar(){hOn=false;paraSim()}
function comparador(){const cv=$('#cmp'),d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=260,c=cv.getContext('2d');cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
 const L=[...COHETES.map(k=>[k.n,k.alt,k.diam,'#8fa8ff']),['Estatua de la Libertad',93,10,'#ffd97d'],['Persona',1.8,.6,'#ff8fab']].sort((a,b)=>b[1]-a[1]),n=L.length,s=(h-52)/121,bw=(w-10)/n;c.textAlign='center';c.font='10px system-ui';
 L.forEach(([nm,a,di,col],i)=>{const x=5+i*bw,bh=a*s,ww=Math.min(bw*.6,Math.max(4,di*s*1.2));c.fillStyle=col;c.fillRect(x+bw/2-ww/2,h-30-bh,ww,bh);c.fillStyle='#fff';c.save();c.translate(x+bw/2,h-26);c.rotate(.9);c.textAlign='left';c.fillText(nm.split(' (')[0]+' '+a+' m',0,6);c.restore()})}
function iniHangar(){if(!$('#hg').innerHTML){$('#hg').innerHTML=COHETES.map(c=>`<button class="card" data-id="${c.id}"><small>${c.pais} · ${c.año}</small><b>${c.n}</b><span>${c.alt} m · ${c.emp}</span></button>`).join('');$$('#hg .card').forEach(b=>b.onclick=()=>ver(b.dataset.id));
  $('#h-atras').onclick=()=>{hOn=false;$('#h-ver').hidden=true;$('#h-lista').hidden=false;comparador()};$('#h-sim').onclick=abreSim;$('#s-atras').onclick=()=>{paraSim();$('#h-simv').hidden=true;ver(cohete.id)}}
 if(typeof THREE=='undefined')$('#hg').insertAdjacentHTML('beforebegin','<p class="tarjeta">No cargó el motor 3D (revisa tu internet).</p>');
 $('#h-lista').hidden=!$('#h-ver').hidden&&$('#h-simv').hidden?true:$('#h-lista').hidden;if($('#h-ver').hidden&&$('#h-simv').hidden){$('#h-lista').hidden=false;comparador()}else if(!$('#h-ver').hidden){hOn=true;giro()}}
// ----- Simulador de lanzamiento -----
const MU=3.986e14,RT=6.371e6,SIMV={
 falcon9:{n:'Falcon 9',CdA:3.2,carga:9000,ka:.09,kt:9,et:[{dry:25600,prop:395700,emp:7.6e6,isp:300},{dry:4000,prop:107500,emp:.98e6,isp:348}]},
 saturno5:{n:'Saturno V',CdA:24,carga:45000,ka:.05,kt:12,et:[{dry:130000,prop:2160000,emp:34.5e6,isp:267},{dry:36000,prop:460000,emp:5.1e6,isp:421},{dry:13000,prop:106000,emp:1e6,isp:421}]}};
function nuevo(id){const V=SIMV[id];return{V,s:0,prop:V.et[0].prop,m:V.et.reduce((a,e)=>a+e.dry+e.prop,0)+V.carga,h:0,x:0,vx:0,vy:0,t:0,phi:Math.PI/2,thr:1,auto:true,man:Math.PI/2,estado:'espera',kick:null,pts:[]}}
function perigeo(S){const r=RT+S.h,E=(S.vx*S.vx+S.vy*S.vy)/2-MU/r;if(E>=0)return 1e9;const a=-MU/(2*E),hh=r*S.vx,e=Math.sqrt(Math.max(0,1+2*E*hh*hh/(MU*MU)));return a*(1-e)-RT}
function paso(S,dt){if(S.estado!='vuelo')return;const e=S.V.et[S.s],r=RT+S.h,g=MU/(r*r),rho=1.225*Math.exp(-S.h/8500),v=Math.hypot(S.vx,S.vy)||1e-9;
 if(S.auto){if(S.h<1000&&S.kick===null)S.phi=Math.PI/2;else{if(S.kick===null)S.kick=S.t;
   if(S.h>75000||S.s>0&&S.vx>3500){const a=Math.max(1,e.emp*S.thr/S.m),vd=(185000-S.h)/80,ay=.25*(vd-S.vy),sn=(ay+g-S.vx*S.vx/r)/a;S.phi=Math.asin(Math.max(-.4,Math.min(.97,sn)))}
   else if(S.t-S.kick<S.V.kt)S.phi=Math.PI/2-S.V.ka;else S.phi=Math.atan2(S.vy,S.vx)}}else S.phi=S.man;
 let T=0;if(S.prop>0){T=e.emp*S.thr;const md=T/(e.isp*9.80665)*dt,u=Math.min(S.prop,md);S.prop-=u;S.m-=u;T*=u/(md||1)}
 const d=.5*rho*v*S.V.CdA/S.m,ax=(T*Math.cos(S.phi))/S.m-d*S.vx-S.vx*S.vy/r,ay=(T*Math.sin(S.phi))/S.m-d*S.vy-g+S.vx*S.vx/r;
 S.vx+=ax*dt;S.vy+=ay*dt;S.h+=S.vy*dt;S.x+=S.vx*dt*RT/r;S.t+=dt;if(S.t%2<dt)S.pts.push([S.x,S.h]);
 if(S.prop<=0&&T===0||S.prop<=0){if(S.s<S.V.et.length-1){S.m-=e.dry;S.s++;S.prop=S.V.et[S.s].prop}else{S.thr=0;if(S.h>100000&&perigeo(S)>110000)S.estado='orbita';else S.estado='fallo'}}
 if(S.h>120000&&S.vy>=0&&perigeo(S)>120000){S.thr=0;S.estado='orbita'}if(S.h<0&&S.t>5)S.estado='fallo'}
let S,sv,sc,wrp=1,rafS,tlast;
function abreSim(){$('#h-ver').hidden=true;$('#h-simv').hidden=false;hOn=false;$('#sn').textContent='Simulador: '+SIMV[cohete.sim].n;S=nuevo(cohete.sim);wrp=1;$$('[data-w]').forEach(b=>b.classList.toggle('on',b.dataset.w=='1'));$('#s-go').textContent='Encender motores';$('#s-msg').innerHTML='Objetivo: llegar a una órbita segura (perigeo sobre 120 km). El piloto automático gobierna el cabeceo; tú manejas el empuje.';
 sv=$('#sim');sc=sv.getContext('2d');dib();$('#s-go').onclick=()=>{if(S.estado=='espera'){S.estado='vuelo';$('#s-go').textContent='Reiniciar';tlast=performance.now();rafS=requestAnimationFrame(bucle)}else{paraSim();S=nuevo(cohete.sim);$('#s-go').textContent='Encender motores';dib()}};
 $('#s-thr').oninput=e=>S.thr=e.target.value/100;$('#s-auto').onchange=e=>S.auto=e.target.checked;$('#s-pit').oninput=e=>S.man=e.target.value*Math.PI/180;$$('[data-w]').forEach(b=>b.onclick=()=>{wrp=+b.dataset.w;$$('[data-w]').forEach(x=>x.classList.toggle('on',x==b))})}
function bucle(n){const dt=Math.min(.05,(n-tlast)/1000)*wrp;tlast=n;for(let i=0;i<Math.ceil(dt/.05);i++)paso(S,Math.min(.05,dt));dib();if(S.estado=='vuelo')rafS=requestAnimationFrame(bucle);else fin()}
function paraSim(){cancelAnimationFrame(rafS)}
function fin(){$('#s-msg').innerHTML=S.estado=='orbita'?`<b>¡Órbita alcanzada, Juliana!</b> Perigeo ${(perigeo(S)/1000).toFixed(0)} km en ${S.t.toFixed(0)} s. Misión cumplida.`:'<b>La misión falló.</b> Reinicia e intenta con otro empuje o activa el piloto automático.'}
function dib(){const d=Math.min(2,devicePixelRatio||1),w=sv.clientWidth,h=300;sv.width=w*d;sv.height=h*d;sc.setTransform(d,0,0,d,0,0);const k=Math.min(1,S.h/120000),hz=h*.78+Math.log10(1+S.h/50)*h*.12;
 const g=sc.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgb(${5+80*(1-k)},${8+130*(1-k)},${30+190*(1-k)})`);g.addColorStop(1,`rgb(${20+120*(1-k)},${30+150*(1-k)},${60+170*(1-k)})`);sc.fillStyle=g;sc.fillRect(0,0,w,h);
 sc.fillStyle='#1b4d8c';sc.beginPath();sc.ellipse(w/2,hz+w*3,w*3.2,w*3,0,0,7);sc.fill();
 sc.save();sc.translate(w/2,h*.42);sc.rotate(Math.PI/2-S.phi);sc.fillStyle='#f4f4f4';sc.fillRect(-6,-26,12,48);sc.beginPath();sc.moveTo(-6,-26);sc.lineTo(0,-40);sc.lineTo(6,-26);sc.fill();if(S.estado=='vuelo'&&S.thr>0&&S.prop>0){sc.fillStyle='#ffb35c';sc.beginPath();sc.moveTo(-5,22);sc.lineTo(0,22+30*S.thr+Math.random()*8);sc.lineTo(5,22);sc.fill()}sc.restore();
 const e=S.V.et[S.s],pr=Math.max(0,S.prop/e.prop),ang=(90-S.phi*180/Math.PI).toFixed(0);
 $('#tel').innerHTML=`Tiempo ${S.t.toFixed(0)} s · Etapa ${S.s+1}/${S.V.et.length}<br>Altura ${(S.h/1000).toFixed(1)} km · Velocidad ${(Math.hypot(S.vx,S.vy)/1000).toFixed(2)} km/s<br>Horizontal ${(S.vx/1000).toFixed(2)} km/s · Vertical ${(S.vy/1000).toFixed(2)} km/s<br>Combustible etapa ${(pr*100).toFixed(0)} % · Inclinación ${ang}°`;
 const tv=$('#tray'),tc2=tv.getContext('2d');tv.width=w*d;tv.height=120*d;tc2.setTransform(d,0,0,d,0,0);tc2.fillStyle='#070a1f';tc2.fillRect(0,0,w,120);tc2.strokeStyle='#ffd97d';tc2.beginPath();S.pts.forEach(([x,y],i)=>{const px=Math.min(w-4,x/3e6*w),py=118-y/200000*110;i?tc2.lineTo(px,py):tc2.moveTo(px,py)});tc2.stroke();tc2.fillStyle='#b9b3d6';tc2.font='10px system-ui';tc2.fillText('Trayectoria: altura (hasta 200 km) frente a distancia recorrida',6,12)}
