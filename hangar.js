// ===== Hangar: datos de las naves, visor 3D y comparador (el simulador está en sim.js) =====
const COHETES=[
{id:'saturno5',n:'Saturno V',pais:'EE. UU.',año:'1967',alt:110.6,diam:10.1,masa:'2.970 t',emp:'34,5 MN',txt:'Llevó a 24 personas hacia la Luna. Voló 13 veces entre 1967 y 1973.',sim:'saturno5',
 p:[['Primera etapa S-IC','Cinco motores F-1. Empuja los primeros dos minutos y medio.'],['Segunda etapa S-II','Cinco motores J-2 de hidrógeno y oxígeno.'],['Tercera etapa S-IVB','Pone la nave en órbita y luego la envía a la Luna.'],['Nave Apolo','Módulo de mando y de servicio, más la torre de escape.']]},
{id:'sls',n:'SLS (Artemis)',pais:'EE. UU.',año:'2022',alt:98,diam:8.4,masa:'2.600 t',emp:'39 MN',sim:'sls',txt:'El cohete de Artemis. Su etapa central naranja lleva cuatro motores RS-25, herederos del transbordador.',
 p:[['Etapa central','Tanque naranja de hidrógeno y oxígeno líquidos.'],['Propulsores laterales','Dos cohetes de combustible sólido, los más grandes jamás volados.'],['Etapa superior','Da el impulso final hacia la Luna.'],['Nave Orión','Transporta a la tripulación.']]},
{id:'shuttle',n:'Transbordador (STS)',pais:'EE. UU.',año:'1981',alt:56,diam:8.4,masa:'2.030 t',emp:'30 MN',sim:'shuttle',txt:'135 vuelos entre 1981 y 2011, con cinco orbitadores: Columbia, Challenger, Discovery, Atlantis y Endeavour.',
 p:[['Tanque externo','Es lo único que no se reutilizaba.'],['Propulsores de combustible sólido','Se recuperaban del mar.'],['Orbitador','Despega como cohete y aterriza como avión.']]},
{id:'falcon9',n:'Falcon 9',pais:'EE. UU. (SpaceX)',año:'2010',alt:70,diam:3.7,masa:'549 t',emp:'7,6 MN',txt:'Su primera etapa aterriza y se vuelve a usar. El primer aterrizaje exitoso fue en 2015.',sim:'falcon9',
 p:[['Primera etapa','Nueve motores Merlin. Regresa a aterrizar.'],['Segunda etapa','Un motor Merlin de vacío; la que llega a órbita.'],['Cofia','Protege la carga durante el ascenso.']]},
{id:'falconheavy',n:'Falcon Heavy',pais:'EE. UU. (SpaceX)',año:'2018',sim:'falconheavy',alt:70,diam:12.2,masa:'1.421 t',emp:'22,8 MN',txt:'Su vuelo inaugural llevó un Tesla Roadster al espacio y dos de sus propulsores aterrizaron a la vez.',
 p:[['Núcleo central','Un Falcon 9 reforzado.'],['Segunda etapa','Termina de llevar la carga a su órbita.'],['Cofia','Protege la carga.'],['Propulsores laterales','Dos primeras etapas que se separan y regresan.']]},
{id:'starship',n:'Starship',pais:'EE. UU. (SpaceX)',año:'2023',sim:'starship',alt:121,diam:9,masa:'≈5.000 t',emp:'≈75 MN',txt:'Diseñada para ser totalmente reutilizable. Su propulsor, Super Heavy, tiene 33 motores Raptor y en 2024 fue atrapado por la torre de lanzamiento. Las medidas cambian entre versiones.',
 p:[['Super Heavy','El propulsor: 33 motores y brazos que lo atrapan.'],['Starship (nave)','Acero inoxidable, escudo térmico y aletas para reentrar.']]},
{id:'newglenn',n:'New Glenn',pais:'EE. UU. (Blue Origin)',año:'2025',sim:'newglenn',alt:98,diam:7,masa:'—',emp:'17,1 MN',txt:'De Blue Origin, la empresa de Jeff Bezos. Lleva el nombre de John Glenn y su primera etapa, con siete motores BE-4, es reutilizable. Debutó en enero de 2025.',
 p:[['Primera etapa','Siete motores BE-4. Aterriza en una barcaza.'],['Segunda etapa','Dos motores BE-3U.'],['Cofia de 7 m','Una de las más anchas del mundo.']]},
{id:'soyuz',n:'Soyuz',pais:'URSS / Rusia',año:'1966',alt:46.3,diam:10.3,masa:'≈310 t',emp:'4,1 MN',sim:'soyuz',txt:'Descendiente del cohete R-7 que lanzó el Sputnik y a Gagarin. Es la familia de cohetes más lanzada de la historia.',
 p:[['Propulsores laterales','Cuatro, que se sueltan a los dos minutos.'],['Etapa central','Segunda etapa.'],['Tercera etapa','Termina de poner la carga en órbita.'],['Carga y cofia','Aquí va la nave Soyuz.']]}];
// ----- Visor 3D -----
let cohete,rotY=.5,zoom=1,arr=null,hOn=false,parteSel=-1;
function selParte(i){parteSel=i;$$('#hp button').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));$('#hi').innerHTML=`<b>${i<0?cohete.n:cohete.p[i][0]}</b><br>${i<0?cohete.txt:cohete.p[i][1]}<div class="datos">${[['País',cohete.pais],['Primer vuelo',cohete.año],['Altura',cohete.alt+' m'],['Ancho',cohete.diam+' m'],['Masa',cohete.masa],['Empuje',cohete.emp]].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}</div>`}
function ver(id){cohete=COHETES.find(c=>c.id==id);$('#h-lista').hidden=true;$('#h-ver').hidden=false;$('#hn').textContent=cohete.n;zoom=1;rotY=.5;
 $('#hp').innerHTML='<button data-i="-1">Toda la nave</button>'+cohete.p.map((p,i)=>`<button data-i="${i}">${p[0]}</button>`).join('');$$('#hp button').forEach(b=>b.onclick=()=>selParte(+b.dataset.i));
 $('#h-sim').hidden=!cohete.sim;selParte(-1);const era=hOn;hOn=true;if(!era)giro();scrollTo(0,0)}
function giro(){if(!hOn||$('#h-ver').hidden||$('#v-hangar').hidden){hOn=false;return}if(arr===null)rotY+=.006;const[c,w,h]=lienzo($('#c3d'));
 const luz=c.createRadialGradient(w/2,h*.92,5,w/2,h*.92,w*.55);luz.addColorStop(0,'#8fa8ff33');luz.addColorStop(1,'#0000');c.fillStyle=luz;c.fillRect(0,0,w,h);
 dibujaNave(c,cohete.id,{cx:w/2,cy:h/2,esc:zoom*Math.min(h*.88/(cohete.alt+6),w*.9/(cohete.diam+10)),rot:rotY,parte:parteSel});requestAnimationFrame(giro)}
function pausaHangar(){hOn=false;paraSim()}
function comparador(){const[c,w,h]=lienzo($('#cmp'));const L=[...COHETES].sort((a,b)=>b.alt-a.alt),s=(h-60)/125,bw=w/(L.length+1.6),base=h-40;
 c.strokeStyle='#ffffff14';c.fillStyle='#8c86ad';c.font='10px system-ui';for(let m=0;m<=100;m+=25){const y=base-m*s;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();c.fillText(m+' m',2,y-2)}
 L.forEach((k,i)=>{const x=bw*(i+.9);dibujaNave(c,k.id,{cx:x,cy:base-k.alt*s/2,esc:s,rot:.5,incl:0});c.save();c.translate(x-4,base+10);c.rotate(.75);c.fillStyle='#fff';c.fillText(k.n.split(' (')[0],0,0);c.restore()});
 const x=bw*(L.length+1);c.fillStyle='#ff8fab';c.fillRect(x,base-1.8*s,2,1.8*s);c.beginPath();c.arc(x+1,base-1.8*s-2,2,0,7);c.fill();c.fillText('Persona',x-16,base+12)}
function iniHangar(){if(!$('#hg').innerHTML){$('#hg').innerHTML=COHETES.map(k=>`<button class="card nave" data-id="${k.id}"><canvas></canvas><small>${k.pais} · ${k.año}</small><b>${k.n}</b><span>${k.alt} m · ${k.emp}${k.sim?' · 🚀 simulable':''}</span></button>`).join('');
  $$('#hg .card').forEach(b=>b.onclick=()=>ver(b.dataset.id));
  $('#h-atras').onclick=()=>{hOn=false;$('#h-ver').hidden=true;$('#h-lista').hidden=false;pintaLista()};$('#h-sim').onclick=abreSim;$('#s-atras').onclick=()=>{paraSim();$('#h-simv').hidden=true;ver(cohete.id)};
  const cv=$('#c3d');let dist=0;const P=new Map();
  cv.onpointerdown=e=>{P.set(e.pointerId,e);arr=e.clientX;cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,e);if(P.size==2){const[a,b]=[...P.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(dist)zoom=Math.max(.8,Math.min(3,zoom*d/dist));dist=d}else{rotY+=(e.clientX-arr)*.012;arr=e.clientX}};
  cv.onpointerup=cv.onpointercancel=e=>{P.delete(e.pointerId);dist=0;arr=P.size?[...P.values()][0].clientX:null};
  cv.onwheel=e=>{e.preventDefault();zoom=Math.max(.8,Math.min(3,zoom*(e.deltaY<0?1.1:.9)))}}
 if(!$('#h-ver').hidden){if(!hOn){hOn=true;giro()}}else if($('#h-simv').hidden){$('#h-lista').hidden=false;pintaLista()}}
function pintaLista(){$$('#hg .card').forEach(b=>{const k=COHETES.find(c=>c.id==b.dataset.id),[c,w,h]=lienzo(b.querySelector('canvas'));dibujaNave(c,k.id,{cx:w/2,cy:h/2,esc:(h-10)/(k.alt+4),rot:.5,incl:.08})});comparador()}
