// ===== Trayectorias: posiciones de planetas y solución de Lambert entre encuentros =====
const AU=1.495978707e8,GS=2.959122e-4; // UA, día
// a, e, inclinación, longitud media, long. perihelio, nodo, avance por siglo
const ORB={Mercurio:[.38709927,.20563593,7.0049,252.2503235,77.4577963,48.3307659,149472.67411175],Venus:[.72333566,.00677672,3.3947,181.9790995,131.6024672,76.6798426,58517.81538729],Tierra:[1.00000261,.01671123,0,100.4645717,102.9376819,0,35999.37244981],Marte:[1.52371034,.0933941,1.8497,-4.553432,-23.9436296,49.5595389,19140.30268499],Júpiter:[5.202887,.04838624,1.3044,34.3964405,14.7284798,100.4739091,3034.74612775],Saturno:[9.53667594,.05386179,2.486,49.9542442,92.5988783,113.6624245,1222.49362201],Urano:[19.18916464,.04725744,.7726,313.2381045,170.9542763,74.016925,428.48202785],Neptuno:[30.06992276,.00859048,1.77,-55.1200297,44.9647623,131.7842257,218.4594533],Plutón:[39.482117,.2488273,17.14,238.929038,224.068916,110.303937,145.20780515]};
// cometa y asteroide: a, e, i, nodo, argumento, paso por el perihelio
const CHICOS={'Cometa 67P':[3.463,.641,7.04,50.15,12.78,'2015-08-13'],Dimorphos:[1.643,.383,3.41,73.2,319.3,'2022-10-21']};
const gr=Math.PI/180,dias=t=>t/864e5;
function kep(a,e,i,O,w,M){let E=M%(2*Math.PI);for(let k=0;k<12;k++)E-=(E-e*Math.sin(E)-M%(2*Math.PI))/(1-e*Math.cos(E));const x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E),co=Math.cos(O),so=Math.sin(O),cw=Math.cos(w),sw=Math.sin(w),ci=Math.cos(i),si=Math.sin(i);
 return[(co*cw-so*sw*ci)*x+(-co*sw-so*cw*ci)*y,(so*cw+co*sw*ci)*x+(-so*sw+co*cw*ci)*y,sw*si*x+cw*si*y]}
function cuerpo(n,t){if(CHICOS[n]){const[a,e,i,O,w,tp]=CHICOS[n],M=Math.sqrt(GS/a**3)*(dias(t)-dias(+new Date(tp)));return kep(a,e,i*gr,O*gr,w*gr,M<0?M+Math.ceil(-M/(2*Math.PI))*2*Math.PI:M)}
 const[a,e,i,L,p,O,k]=ORB[n],T=(dias(t)+2440587.5-2451545)/36525,M=((L+k*T-p)%360+360)%360*gr;return kep(a,e,i*gr,O*gr,(p-O)*gr,M)}
const vel=(n,t)=>{const a=cuerpo(n,t-432e5),b=cuerpo(n,t+432e5);return b.map((v,i)=>v-a[i])};
const sum=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]],nor=a=>Math.hypot(...a),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const stC=z=>z>1e-6?(1-Math.cos(Math.sqrt(z)))/z:z<-1e-6?(Math.cosh(Math.sqrt(-z))-1)/-z:.5,stS=z=>{if(z>1e-6){const s=Math.sqrt(z);return(s-Math.sin(s))/s**3}if(z<-1e-6){const s=Math.sqrt(-z);return(Math.sinh(s)-s)/s**3}return 1/6};
// Órbita que sale de r1 y llega a r2 en dt días (universal variables; prueba varias vueltas)
function lambert(r1,r2,dt){const a=nor(r1),b=nor(r2),horario=cruz(r1,r2)[2]<0;let th=Math.acos(Math.max(-1,Math.min(1,dot(r1,r2)/a/b)));if(horario)th=2*Math.PI-th;const A=Math.sin(th)*Math.sqrt(a*b/(1-Math.cos(th))),out=[];
 const y=z=>a+b+A*(z*stS(z)-1)/Math.sqrt(stC(z)),T=z=>{const Y=y(z);return Y<0?NaN:(Math.pow(Y/stC(z),1.5)*stS(z)+A*Math.sqrt(Y))/Math.sqrt(GS)};
 for(let n=0;n<8;n++){const lo=n?4*Math.PI**2*n*n+.02:-60,hi=4*Math.PI**2*(n+1)**2-.02,N=260;let pz=null,pf=null;for(let k=0;k<=N;k++){const z=lo+(hi-lo)*k/N,f=T(z)-dt;if(pf!==null&&isFinite(f)&&isFinite(pf)&&f*pf<=0){let u=pz,v=z,fu=pf;for(let j=0;j<50;j++){const m=(u+v)/2,fm=T(m)-dt;if(fm*fu<=0)v=m;else{u=m;fu=fm}}const Y=y(u),F=1-Y/a,G=A*Math.sqrt(Y/GS);if(Math.abs(G)>1e-9&&Math.abs(T(u)-dt)<1)out.push(sum(r2,r1,-F).map(q=>q/G))}pz=z;pf=f}}
 return out}
// Avanza una órbita solar (integración) y devuelve puntos [t en días, x,y,z]
function integra(r,v,t0,dt,pasos=240){const P=[[t0,...r]];let h=dt/pasos,x=r.slice(),u=v.slice();const ac=p=>{const d=nor(p)**3;return p.map(q=>-GS*q/d)};
 for(let i=1;i<=pasos;i++){const sub=Math.max(1,Math.ceil(h/(nor(x)**1.5*3)));const s=h/sub;for(let j=0;j<sub;j++){const a=ac(x);x=x.map((q,k)=>q+u[k]*s+a[k]*s*s/2);const b=ac(x);u=u.map((q,k)=>q+(a[k]+b[k])*s/2)}P.push([t0+i*h,...x])}return P}
function tramo(n1,t1,n2,t2){const r1=cuerpo(n1,t1),r2=cuerpo(n2,t2),dt=dias(t2-t1),v1=vel(n1,t1),v2=vel(n2,t2),t0=dias(t1);
 // regreso al mismo planeta tras un número casi exacto de vueltas
 if(n1==n2&&nor(sum(r1,r2,-1))<.12*nor(r1)){const T=dt/Math.max(1,Math.round(dt/365.25/2)),a=Math.cbrt(GS*(T/(2*Math.PI))**2),v=Math.sqrt(GS*(2/nor(r1)-1/a)),P=integra(r1,v1.map(q=>q*v/nor(v1)),t0,dt,360),fin=sum(r2,P.at(-1).slice(1),-1);return P.map(([t,...p],i)=>[t,...sum(p,fin,i/360)])}
 let mejor=null,cm=1e9;for(const v of lambert(r1,r2,dt)){const P=integra(r1,v,t0,dt,60);const fin=nor(sum(P.at(-1).slice(1),r2,-1)),costo=nor(sum(v,v1,-1))+(fin>.05*nor(r2)?1:0);if(costo<cm){cm=costo;mejor=v}}
 if(!mejor)return[[t0,...r1],[dias(t2),...r2]];const P=integra(r1,mejor,t0,dt,360),fin=sum(r2,P.at(-1).slice(1),-1);return P.map(([t,...p],i)=>[t,...sum(p,fin,(i/360)**3)])}
// Destino final de las sondas que escapan: longitud y latitud eclípticas, UA por año
const ESCAPE={voyager1:[255,35,3.57],voyager2:[290,-48,3.23],pioneer10:[83,3,2.5],newhorizons:[293,2,2.9]};
function heliocentrica(M){const F_=d=>+new Date(d+'T00:00:00Z');let P=[];const f=M.fases;
 if(M.id=='parker'){ // 7 sobrevuelos de Venus acortan el perihelio (radios solares)
  const R=696340/AU,E=[['2018-08-12',1.01,35.7],['2019-01-01',.94,35.7],['2020-01-01',.82,27.9],['2020-09-01',.79,20.4],['2021-04-28',.74,16],['2021-11-01',.74,13.3],['2023-09-01',.73,11.4],['2024-11-20',.73,9.86],['2025-03-01',.73,9.86]];
  for(let i=0;i<E.length-1;i++){const Q=E[i][2]*R,ap=E[i][1],a=(ap+Q)/2,e=(ap-Q)/(ap+Q),T=2*Math.PI*Math.sqrt(a**3/GS),t0=dias(F_(E[i][0])),t1=dias(F_(E[i+1][0])),n=Math.ceil((t1-t0)/1.2);for(let k=0;k<n;k++){const t=t0+(t1-t0)*k/n;P.push([t,...kep(a,e,3.4*gr,76*gr,150*gr,Math.PI+2*Math.PI*((t-t0)/T))])}}return P}
 const paradas=f.map(x=>[x[3]??'Tierra',F_(x[0])]);
 if(M.id=='clipper')for(const x of paradas);
 if(M.tipo=='luna'){const esc={rosetta:[['Tierra','2004-03-02'],['Tierra','2005-03-04'],['Marte','2007-02-25'],['Tierra','2007-11-13'],['Tierra','2009-11-13'],['Cometa 67P','2014-08-06']],dart:[['Tierra','2021-11-24'],['Dimorphos','2022-09-26']]}[M.id];paradas.length=0;for(const[n,d]of esc)paradas.push([n,F_(d)])}
 for(let i=0;i<paradas.length-1;i++)P=P.concat(tramo(...paradas[i],...paradas[i+1]));
 const[ult,tu]=paradas.at(-1);
 if(ESCAPE[M.id]){const[lo,la,v]=ESCAPE[M.id],d=[Math.cos(la*gr)*Math.cos(lo*gr),Math.cos(la*gr)*Math.sin(lo*gr),Math.sin(la*gr)],r=cuerpo(ult,tu),salida=nor(vel(ult,tu))*.9;for(let k=1;k<=200;k++){const t=k/200*9*365.25,s=Math.min(1,t/500),dist=v*t/365.25;const rumbo=sum(r.map(q=>q/nor(r)),d,s*3);P.push([dias(tu)+t,...sum(r,rumbo.map(q=>q/nor(rumbo)),dist)])}}
 else if(M.tipo=='luna'&&CHICOS[ult]){const fin=M.id=='dart'?tu:F_('2016-09-30');for(let k=1;k<=120;k++){const t=tu+(fin-tu)*k/120;P.push([dias(t),...cuerpo(ult,t)])}}
 return P}
// ----- Tierra-Luna: se integra la gravedad de la Tierra y la Luna (problema de tres cuerpos) -----
const LD=384400,WL=2*Math.PI/27.32/86400;
function vuelo(v,fase,max=12){const MT=398600,ML=4903;let x=6563,y=0,vx=0,vy=v,t=0,P=[[0,x,y]],peri=1e9,ip=0,sale=false;
 const ac=(x,y,t)=>{const a=fase+WL*t,lx=LD*Math.cos(a),ly=LD*Math.sin(a),r=Math.hypot(x,y)**3,d=Math.hypot(x-lx,y-ly)**3,L=LD**3;return[-MT*x/r-ML*(x-lx)/d-ML*lx/L,-MT*y/r-ML*(y-ly)/d-ML*ly/L,Math.cbrt(d)]};
 let a=ac(x,y,0),g=0;while(t<max*86400){const r=Math.hypot(x,y),h=Math.max(1,Math.min(600,Math.min(r/40,a[2]/60)));x+=vx*h+a[0]*h*h/2;y+=vy*h+a[1]*h*h/2;t+=h;const b=ac(x,y,t);vx+=(a[0]+b[0])*h/2;vy+=(a[1]+b[1])*h/2;a=b;
  if(b[2]<peri){peri=b[2];ip=P.length}if(++g%3==0||b[2]<30000)P.push([t,x,y]);const rr=Math.hypot(x,y);if(rr>1e5)sale=true;if(sale&&rr<6500)break;if(b[2]<1737)break}
 P.push([t,x,y]);return{P,peri,ip,fin:Math.hypot(x,y),t}}
