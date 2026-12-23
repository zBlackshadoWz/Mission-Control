// ===== Naves: modelos y dibujo 3D propio (sin librerías, funciona sin internet) =====
// Medidas en metros. Cada nave es una lista de caras {v:vértices, c:color, p:parte, e:etapa}.
const BL='#eef0f2',NG='#1d1f24',GR='#8d939c',NA='#c96a2b',AC='#b9bfc8';
function creaModelo(){const F=[];
 const cara=(v,c,p,e,b=0)=>F.push({v,c,p,e,b});
 // cuerpo de revolución: perfil [[y,radio],...] ; pinta(ang,y) da el color
 function torno(perfil,pinta,p,e,x=0,z=0,n=40,paso=2.2){for(let k=0;k<perfil.length-1;k++){const[y0,r0]=perfil[k],[y1,r1]=perfil[k+1],m=Math.max(1,Math.ceil((y1-y0)/paso));
   for(let j=0;j<m;j++){const ya=y0+(y1-y0)*j/m,yb=y0+(y1-y0)*(j+1)/m,ra=r0+(r1-r0)*j/m,rb=r0+(r1-r0)*(j+1)/m;
    for(let i=0;i<n;i++){const a=i/n*2*Math.PI,d=(i+1)/n*2*Math.PI,c=typeof pinta=='function'?pinta((a+d)/2,(ya+yb)/2):pinta;
     cara([[x+ra*Math.sin(a),ya,z+ra*Math.cos(a)],[x+ra*Math.sin(d),ya,z+ra*Math.cos(d)],[x+rb*Math.sin(d),yb,z+rb*Math.cos(d)],[x+rb*Math.sin(a),yb,z+rb*Math.cos(a)]],c,p,e)}}}}
 const ojiva=(y,L,r,q=1.8)=>Array.from({length:11},(_,i)=>{const t=i/10;return[y+L*t,Math.max(.03,r*Math.pow(1-Math.pow(t,q),.62))]});
 function motores(y,lista,r,p,e,x=0,z=0){for(const[mx,mz]of lista)torno([[y-r*2.1,r],[y-r*1.1,r*.72],[y,r*.4]],(a,h)=>h<y-r*1.5?'#6d5a4e':'#4b4e56',p,e,x+mx,z+mz,12,9)}
 const anillo=(n,R,f=0)=>Array.from({length:n},(_,i)=>{const a=f+i/n*2*Math.PI;return[R*Math.sin(a),R*Math.cos(a)]});
 // aleta plana: puntos [distancia al eje, altura] en la dirección ang
 function aleta(ang,pts,c,p,e,x=0,z=0){const s=Math.sin(ang),k=Math.cos(ang);cara(pts.map(([d,y])=>[x+d*s,y,z+d*k]),c,p,e,.02)}
 return{F,cara,torno,ojiva,motores,anillo,aleta}}

const franja=(y,a,b)=>y>a&&y<b;
const MODELOS={
saturno5(){const M=creaModelo(),{torno,aleta,motores,anillo,ojiva}=M,cuad=a=>Math.floor((a+.4)/(Math.PI/4))%2==0;
 torno([[0,5.05],[42,5.05]],(a,y)=>y<3?(cuad(a)?NG:BL):franja(y,14,24)&&cuad(a)?NG:franja(y,38,42)?NG:BL,0,0);
 torno([[42,5.05],[67,5.05]],(a,y)=>franja(y,42,45)&&cuad(a)?NG:franja(y,64.5,67)?'#c8ccd2':BL,1,1);
 torno([[67,5.05],[72,3.3]],(a,y)=>cuad(a)?NG:BL,2,2);
 torno([[72,3.3],[86,3.3]],(a,y)=>y>84?NG:BL,2,2);
 torno([[86,3.3],[94,1.95]],BL,3,3);torno([[94,1.95],[98,1.95]],AC,3,3);torno(ojiva(98,3.6,1.95,1.3),'#d9dce1',3,3);
 torno([[101.4,.35],[108,.35]],(a,y)=>Math.floor(y)%2?NG:'#b03a2e',3,3,0,0,8);torno([[108,.6],[110,.45],[110.6,.05]],BL,3,3,0,0,10);
 for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;aleta(a,[[5,0],[9.2,0],[7.4,6],[5,9]],i%2?BL:NG,0,0)}
 motores(0,[[0,0],...anillo(4,3.5,Math.PI/4)],1.7,0,0);motores(42,[[0,0],...anillo(4,2.6,Math.PI/4)],.9,1,1);motores(67,[[0,0]],.9,2,2);return M},
sls(){const M=creaModelo(),{torno,motores,anillo,ojiva}=M;
 torno([[0,4.2],[64,4.2]],(a,y)=>y<4?'#d8d8d4':franja(y,40,42)||franja(y,62,64)?'#a4521f':NA,0,0);
 torno([[64,4.2],[69,2.6]],BL,2,1);torno([[69,2.6],[82,2.6]],(a,y)=>franja(y,80,82)?NG:BL,2,1);
 torno([[82,2.6],[86,2.5]],AC,3,1);torno(ojiva(86,4,2.5,1.2),'#d9dce1',3,1);torno([[89.5,.3],[97,.3],[98,.05]],BL,3,1,0,0,8);
 for(const s of[1,-1]){torno([[-1,1.9],[52,1.85]],(a,y)=>franja(y,8,9)||franja(y,30,31)||franja(y,45,46)?NG:BL,1,0,s*6.2,0,24);torno(ojiva(52,7,1.85,1.2),BL,1,0,s*6.2,0,24);motores(-1,[[0,0]],1.3,1,0,s*6.2)}
 motores(0,anillo(4,2.4,Math.PI/4),1.15,0,0);return M},
shuttle(){const M=creaModelo(),{torno,motores,ojiva,cara}=M;
 torno([[2,4.2],[40,4.2]],(a,y)=>franja(y,29,31)?'#9c4d1d':NA,0,0);torno(ojiva(40,10,4.2,1.5),NA,0,0);
 for(const s of[1,-1]){torno([[0,1.85],[43,1.85]],(a,y)=>franja(y,10,11)||franja(y,28,29)?NG:BL,1,0,s*6.2,0,24);torno(ojiva(43,5.5,1.85,1.3),BL,1,0,s*6.2,0,24);motores(0,[[0,0]],1.3,1,0,s*6.2)}
 const Z=6.6;torno([[4,2.5],[29,2.5]],(a,y)=>Math.cos(a)<-.3?NG:franja(y,27.5,29)&&Math.cos(a)>.3?'#b9bcc2':BL,2,0,0,Z,32);
 torno(ojiva(29,9,2.5,1.7),(a,y)=>y>35.5||Math.cos(a)<-.3?NG:franja(y,31.5,33)&&Math.cos(a)>.5?'#141c2b':BL,2,0,0,Z,32);
 for(const s of[1,-1]){const borde=[[4,11.5],[7,11.5],[10,8],[13,6],[17,4.6],[21,3.4],[25,2.6]];
  for(let i=0;i<borde.length-1;i++){const[y0,w0]=borde[i],[y1,w1]=borde[i+1];cara([[s*2.3,y0,Z-1],[s*w0,y0,Z-1],[s*w1,y1,Z-1],[s*2.3,y1,Z-1]],y0<7?'#cfd2d6':BL,2,0,.03);cara([[s*w0,y0,Z-1.15],[s*w0,y0,Z-.85],[s*w1,y1,Z-.85],[s*w1,y1,Z-1.15]],NG,2,0)}}
 cara([[0,5,Z+2.3],[0,4,Z+8.5],[0,7.5,Z+8.5],[0,14,Z+2.3]],BL,2,0,.02);motores(4,[[0,1],[-1.2,-.7],[1.2,-.7]],.85,2,0,0,Z);return M},
falcon(pesado){const M=creaModelo(),{torno,motores,anillo,ojiva,aleta,cara}=M,motor9=[[0,0],...anillo(8,1.25)];
 const booster=(x,p,e,punta)=>{torno([[0,1.83],[37,1.83]],(a,y)=>y<2.5?NG:y<14?(Math.sin(a*7+y)>.6?'#cfccc6':'#dddbd6'):BL,p,e,x,0,32);
  if(punta)torno(ojiva(37,8,1.83,1.6),(a,y)=>y<38?NG:BL,p,e,x,0,32);else torno([[37,1.83],[44,1.83]],NG,p,e,x,0,32);
  for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;aleta(a,[[1.83,34],[3.5,34.3],[3.5,36],[1.83,36.3]],'#5a5e66',p,e,x);
   const s=Math.sin(a),k=Math.cos(a);cara([[x+1.9*s-.45*k,13,1.9*k+.45*s],[x+1.9*s+.45*k,13,1.9*k-.45*s],[x+2.05*s+.15*k,1,2.05*k-.15*s],[x+2.05*s-.15*k,1,2.05*k+.15*s]],NG,p,e,.05)}
  motores(0,motor9,.46,p,e,x)};
 booster(0,0,pesado?1:0,false);
 if(pesado){booster(3.9,3,0,true);booster(-3.9,3,0,true)}
 const u=pesado?2:1;torno([[44,1.83],[57,1.83]],(a,y)=>franja(y,44,44.6)?NG:BL,1,u,0,0,32);motores(44,[[0,0]],.9,1,u);
 torno([[57,1.83],[58.5,2.6],[64,2.6]],BL,2,u,0,0,32);torno(ojiva(64,6.5,2.6,2),BL,2,u,0,0,32);return M},
falconheavy(){return this.falcon(true)},falcon9(){return this.falcon(false)},
starship(){const M=creaModelo(),{torno,motores,anillo,ojiva,aleta}=M,acero=(a,y)=>Math.floor(y/1.9)%2?'#b4bac3':'#c3c9d1',losa=(a,y)=>Math.cos(a)<.05?((Math.floor(a*14)+Math.floor(y))%2?'#17181c':'#202228'):acero(a,y);
 torno([[0,4.5],[69,4.5]],(a,y)=>y<2?'#6f747d':acero(a,y),0,0);torno([[69,4.5],[72,4.5]],(a,y)=>Math.floor(a*9)%2?NG:'#777d86',0,0);
 for(let i=0;i<3;i++)aleta([1.57,-1.57,3.14][i],[[4.5,62],[7,62.5],[7,68],[4.5,68.5]],'#5f646d',0,0);
 torno([[72,4.5],[106,4.5]],losa,1,1);torno(ojiva(106,15,4.5,1.9),losa,1,1);
 for(const s of[1,-1]){aleta(s*1.57,[[4.4,73],[9,73],[9,82],[4.4,89]],'#24262c',1,1);aleta(s*1.57,[[3.9,108],[7,108],[5.6,113],[2.7,117]],'#24262c',1,1)}
 motores(0,[...anillo(3,1),...anillo(10,2.3),...anillo(20,3.8)],.46,0,0);motores(72,[...anillo(3,1.1),...anillo(3,3,1)],.9,1,1);return M},
newglenn(){const M=creaModelo(),{torno,motores,anillo,ojiva,aleta}=M,az='#24365f';
 torno([[0,3.5],[57,3.5]],(a,y)=>y<9?az:franja(y,9,10)?'#3f6fc4':y>52?az:BL,0,0);
 for(const s of[1,-1]){aleta(s*1.57,[[3.5,1],[6.2,0],[5.4,7],[3.5,11]],az,0,0);aleta(s*1.57,[[3.5,49],[6,51],[6,55],[3.5,56]],az,0,0)}
 torno([[57,3.5],[76,3.5]],(a,y)=>y<58.5?NG:BL,1,1);torno([[76,3.5],[87,3.5]],BL,2,1);torno(ojiva(87,11,3.5,2),BL,2,1);
 motores(0,[[0,0],...anillo(6,2.3)],.8,0,0);motores(57,[[-1.2,0],[1.2,0]],.9,1,1);return M},
soyuz(){const M=creaModelo(),{torno,motores,anillo,ojiva}=M,g='#b9bbb4',na='#d8772f';
 torno([[2,1.3],[27,1.05]],g,1,0,0,0,28);torno([[27,1.05],[29,1.05]],(a,y)=>Math.floor(a*10)%2?NG:'#555',1,0,0,0,28);
 torno([[29,1.35],[36,1.35]],g,2,1);torno([[36,1.35],[37.5,1.6],[41,1.6]],BL,3,1);torno(ojiva(41,4,1.6,1.6),BL,3,1);torno([[44.6,.25],[46,.25],[46.3,.03]],na,3,1,0,0,8);
 for(const[x,z]of anillo(4,2.35)){torno([[0,1.34],[7,1.2],[19,.25]],(a,y)=>y<1.5?na:y>14?na:g,0,0,x,z,20);motores(0,anillo(4,.62,.78),.36,0,0,x,z)}
 motores(2,anillo(4,.62,.78),.36,1,0);return M}};

const CACHE={};const modelo=id=>CACHE[id]||(CACHE[id]=MODELOS[id]().F);
const rgb=h=>{const n=parseInt(h.slice(1),16);return h.length==4?[(n>>8)*17,(n>>4&15)*17,(n&15)*17]:[n>>16,n>>8&255,n&255]};
// Dibuja la nave: (cx,cy) es el centro, esc son píxeles por metro, rot gira sobre su eje.
function dibujaNave(c,id,o){const{cx,cy,esc,rot=0,incl=.13,parte=-1,desde=0}=o,cr=Math.cos(rot),sr=Math.sin(rot),ct=Math.cos(incl),st=Math.sin(incl);
 const todas=modelo(id),F=todas.filter(f=>f.e>=desde);let lo=1e9,hi=-1e9;for(const f of F)for(const v of f.v){if(v[1]<lo)lo=v[1];if(v[1]>hi)hi=v[1]}const med=(lo+hi)/2;
 const L=F.map(f=>{let z=0;const q=f.v.map(([x,y,w])=>{const X=x*cr+w*sr,Z=w*cr-x*sr,Y=y-med,y2=Y*ct-Z*st,z2=Z*ct+Y*st;z+=z2;return[cx+X*esc,cy-y2*esc,X,y2,z2]});return{f,q,z:z/q.length+f.b}}).sort((a,b)=>a.z-b.z);
 for(const{f,q}of L){const a=q[0],b=q[1],d=q[q.length-1];let nx=(b[3]-a[3])*(d[4]-a[4])-(b[4]-a[4])*(d[3]-a[3]),ny=(b[4]-a[4])*(d[2]-a[2])-(b[2]-a[2])*(d[4]-a[4]),nz=(b[2]-a[2])*(d[3]-a[3])-(b[3]-a[3])*(d[2]-a[2]);
  const m=Math.hypot(nx,ny,nz)||1;nx/=m;ny/=m;nz/=m;if(nz<0){nx=-nx;ny=-ny;nz=-nz}
  const luz=Math.max(0,-.55*nx+.35*ny+.76*nz),br=Math.pow(Math.max(0,-.34*nx+.2*ny+.92*nz),24)*70,k=.3+.78*luz;let[r,g,bb]=rgb(f.c).map(v=>v*k+br);
  if(parte>=0){if(f.p==parte){r=r*.55+120;g=g*.55+95;bb*=.5}else{r*=.5;g*=.5;bb*=.55}}
  c.fillStyle=c.strokeStyle=`rgb(${r|0},${g|0},${bb|0})`;c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();c.lineWidth=.7;c.stroke()}
 return{alto:(hi-lo)*esc}}
function lienzo(cv,h){const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth;h=h||cv.clientHeight;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);return[c,w,h]}
