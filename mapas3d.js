// ===== Mapa de exploración en 3D =====
let vex;
const EXP=DEST.map(([n,, ,r,col,q],i)=>{const rr=i?1.3+i*.85:0,a=i*2.4;return{n,col,q,r:n=='Sol'?.8:Math.max(.16,r/34),p:n=='Luna'?null:[rr*Math.cos(a),0,rr*Math.sin(a)],rr}});
(()=>{const t=EXP.find(e=>e.n=='Tierra'),l=EXP.find(e=>e.n=='Luna');l.p=[t.p[0]+.75,.35,t.p[2]+.2];l.rr=0})();
const EXPT={'Más allá':'Plutón'};
function exDibuja(m,C){const n=performance.now(),sol=mv(C.rot,[.4,.6,.7]),est=[];for(let k=0;k<500;k++){const a=azar(k)*6.283,z=azar(k+1)*2-1,s=Math.sqrt(1-z*z),v=mv(C.rot,[s*Math.cos(a)*400,z*400,s*Math.sin(a)*400]);if(v[2]<0)est.push(v)}m.linea(est,[1,1,1,.7],true,2);
 for(const e of EXP){if(e.rr){const o=[];for(let k=0;k<=90;k++){const a=k/90*6.283;o.push(C.cam([e.rr*Math.cos(a),0,e.rr*Math.sin(a)]))}m.linea(o,[.6,.7,1,.22])}
  const q=C.cam(e.p),nom=EXPT[e.n]||e.n;
  if(e.n=='Asteroides'){const L=[];for(let k=0;k<350;k++){const a=azar(k)*6.283+n/60000,r=e.rr+(azar(k+9)-.5)*.5;L.push(C.cam([r*Math.cos(a),(azar(k+5)-.5)*.2,r*Math.sin(a)]))}m.linea(L,[.66,.58,.48,.9],true,2.5)}
  else{m.esfera(nom,q,e.r,mm(C.rot,Ry(n/5000)),sol,e.n=='Sol');if(e.n=='Saturno')m.anillos(q,e.r,mm(C.rot,Rz(-.4)))}
  C.marca(q,e.n,e.col,e.q,0)}}
function exToca(q){ponFiltro('Todas');$('#mbusca').value=q;lista();$('#mbusca').scrollIntoView({behavior:'smooth'})}
pintaExplora=function(){if(!vex)vex=visor($('#explora3'),{dist:21,min:5,max:60,yaw:0,pitch:.75,dibuja:exDibuja,toca:exToca});vex&&vex.arranca()};
$('#atras').addEventListener('click',()=>pintaExplora());
pintaExplora();
