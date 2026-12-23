// ===== Motor 3D (WebGL propio) y texturas de los planetas =====
const CUERPOS={ // radio km, inclinación del eje, atmósfera, dato
Sol:[696340,7,[1,.6,.2],'Una estrella de 1,39 millones de km de ancho. Su luz tarda 8 minutos en llegar.'],
Mercurio:[2440,0,[0,0,0],'El más pequeño y veloz: un año dura 88 días. De día supera 400 °C y de noche baja a -180 °C.'],
Venus:[6052,177,[.9,.75,.45],'Nubes de ácido sulfúrico y 465 °C. Gira al revés que casi todos.'],
Tierra:[6371,23.4,[.35,.6,1],'El único mundo conocido con vida. El 71 % de su superficie es océano.'],
Luna:[1737,6.7,[0,0,0],'Siempre nos muestra la misma cara. Se aleja unos 3,8 cm cada año.'],
Marte:[3390,25,[.8,.45,.3],'El Olympus Mons mide unos 22 km de alto. Sus atardeceres son azules.'],
Júpiter:[69911,3,[.8,.65,.5],'La Gran Mancha Roja es una tormenta más grande que la Tierra. Un día dura 10 horas.'],
Saturno:[58232,26.7,[.85,.75,.55],'Sus anillos miden cientos de miles de km, pero en general solo decenas de metros de grosor.'],
Urano:[25362,98,[.55,.85,.9],'Rueda de lado: cada polo pasa 42 años de luz y 42 de oscuridad.'],
Neptuno:[24622,28,[.3,.45,1],'Tiene los vientos más rápidos conocidos, de unos 2.000 km/h.'],
Plutón:[1188,120,[.5,.6,.8],'Planeta enano con un corazón de hielo de nitrógeno.']};
// continentes aproximados [lon,lat] (se reemplazan por los reales si hay internet)
let TIERRA_POL=[
[[-168,66],[-140,70],[-95,72],[-80,73],[-60,55],[-53,47],[-70,43],[-76,35],[-81,25],[-90,30],[-97,26],[-97,18],[-87,16],[-83,9],[-78,8],[-85,11],[-92,15],[-105,20],[-115,30],[-124,40],[-124,48],[-135,58],[-152,59],[-168,54],[-160,62]],
[[-78,8],[-72,12],[-60,11],[-50,0],[-35,-6],[-39,-15],[-48,-26],[-58,-35],[-65,-42],[-69,-55],[-75,-50],[-71,-30],[-70,-18],[-81,-5],[-77,4]],
[[-17,21],[-10,36],[10,37],[32,31],[43,12],[51,12],[40,-3],[40,-15],[33,-26],[20,-35],[12,-18],[9,0],[8,4],[-8,4],[-17,14]],
[[-10,37],[-9,43],[-1,44],[-5,48],[8,55],[5,62],[20,70],[40,68],[70,73],[105,77],[140,73],[180,68],[180,65],[160,60],[156,51],[142,54],[130,42],[126,34],[122,38],[121,30],[108,18],[105,9],[100,13],[98,8],[94,17],[89,22],[80,13],[77,8],[72,20],[67,25],[57,25],[48,30],[56,24],[55,17],[43,13],[35,28],[36,36],[27,37],[28,41],[22,37],[13,45],[16,40],[9,44],[3,43],[-5,36]],
[[114,-22],[122,-18],[131,-12],[137,-12],[142,-11],[146,-19],[153,-27],[150,-37],[140,-38],[131,-32],[115,-34]],
[[-45,60],[-20,70],[-18,80],[-35,84],[-70,78],[-55,68]],[[-180,-72],[-120,-74],[-60,-64],[0,-70],[60,-67],[120,-66],[180,-72],[180,-90],[-180,-90]],
[[-5,50],[1,51],[-2,58],[-6,57]],[[130,31],[141,36],[145,44],[140,42]],[[44,-25],[50,-15],[44,-16]],[[95,5],[105,-6],[115,-8],[104,-1]],[[132,-2],[150,-9],[138,-8]],[[109,1],[117,7],[119,1],[110,-3]]];
const h3=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)};
function ruido(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),m=(a,b,t)=>a+(b-a)*t;return m(m(m(h3(X,Y,Z),h3(X+1,Y,Z),u),m(h3(X,Y+1,Z),h3(X+1,Y+1,Z),u),v),m(m(h3(X,Y,Z+1),h3(X+1,Y,Z+1),u),m(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),u),v),w)}
const fbm=(x,y,z,o=5)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*ruido(x*f,y*f,z*f);a*=.5;f*=2.03}return s};
const mez=(a,b,t)=>{t=Math.max(0,Math.min(1,t));return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const paleta=(P,t)=>{t=Math.max(0,Math.min(.999,t))*(P.length-1);const i=t|0;return mez(P[i],P[i+1],t-i)};
const TEXC={};
function textura(n){if(TEXC[n])return TEXC[n];const W=n=='Tierra'?1024:512,H=W/2,k=document.createElement('canvas');k.width=W;k.height=H;const c=k.getContext('2d');
 let tierra=null;if(n=='Tierra'){c.fillStyle='#000';c.fillRect(0,0,W,H);c.fillStyle='#fff';for(const r of TIERRA_POL){c.beginPath();r.forEach(([lo,la],i)=>c[i?'lineTo':'moveTo']((lo+180)/360*W,(90-la)/180*H));c.fill()}tierra=c.getImageData(0,0,W,H).data}
 const img=c.createImageData(W,H),D=img.data,crater=[];if(n=='Luna'||n=='Mercurio')for(let i=0;i<420;i++){const a=h3(i,1,2)*2*Math.PI,z=h3(i,3,4)*2-1,s=Math.sqrt(1-z*z);crater.push([s*Math.cos(a),z,s*Math.sin(a),.015+Math.pow(h3(i,5,6),5)*.2,h3(i,7,8)])}
 const alt=new Float32Array(crater.length?W*H:0);
 for(const[cx,cy,cz,r,b]of crater){const la=Math.asin(cy),lo=Math.atan2(cz,cx),j0=Math.max(0,((.5-(la+r)/Math.PI)*H)|0),j1=Math.min(H-1,((.5-(la-r)/Math.PI)*H)|0);for(let j=j0;j<=j1;j++){const l=(.5-j/H)*Math.PI,cl=Math.cos(l),an=Math.min(Math.PI,r/Math.max(.05,cl)*1.3),i0=Math.floor((lo-an)/(2*Math.PI)*W),i1=Math.ceil((lo+an)/(2*Math.PI)*W);for(let i=i0;i<=i1;i++){const g=i/W*2*Math.PI,d=Math.hypot(cl*Math.cos(g)-cx,Math.sin(l)-cy,cl*Math.sin(g)-cz)/r;if(d<1.25)alt[j*W+((i%W)+W)%W]+=(d<.85?-.12*(1-d*d*.7)+(b>.85?.1:0):.16*(1-Math.abs(d-1)*4))}}}
 for(let j=0;j<H;j++){const la=(.5-j/H)*Math.PI,cl=Math.cos(la),y=Math.sin(la),deg=la*180/Math.PI;for(let i=0;i<W;i++){const lo=i/W*2*Math.PI-Math.PI,x=cl*Math.cos(lo),z=cl*Math.sin(lo),p=(j*W+i)*4;let col,a=255;
   const f=fbm(x*3+7,y*3,z*3);
   if(n=='Tierra'){const land=tierra[p]>128,g=fbm(x*9,y*9,z*9);if(land){const seco=Math.max(0,1-Math.abs(Math.abs(deg)-24)/16)+(f-.5);col=mez([38,82,36],[184,150,94],seco*1.1);col=mez(col,[110,96,70],(g-.55)*3);if(Math.abs(deg)>62+f*12)col=[232,238,244]}else{col=mez([6,26,66],[14,62,112],g*1.2);if(Math.abs(deg)>74+f*10)col=[220,232,240]}
     const nube=fbm(x*4+f*3,y*8+f*2,z*4,6);col=mez(col,[248,250,255],(nube-.52)*4)}
   else if(n=='Luna'||n=='Mercurio'){let v=n=='Luna'?150:138;v+=(fbm(x*14,y*14,z*14)-.5)*60+(alt[j*W+i])*260;if(n=='Luna'){const mar=fbm(x*1.7+2,y*1.7,z*1.7);if(mar>.52&&x>-.2)v-=Math.min(55,(mar-.52)*500)}col=[v,v*.98,v*.94]}
   else if(n=='Marte'){col=paleta([[92,44,30],[160,82,48],[196,116,70],[214,148,100]],(f-.25)*1.9);col=mez(col,[76,40,32],(fbm(x*5,y*5,z*5)-.55)*4);const vm=Math.abs(la+.12-.06*Math.sin(lo*3))<.016&&lo>-1.6&&lo<-.4;if(vm)col=mez(col,[60,24,18],.75);if(Math.abs(deg)>76+f*10-5)col=[236,232,228]}
   else if(n=='Júpiter'||n=='Saturno'){const t=fbm(x*6,y*14,z*6),v=y*(n=='Júpiter'?11:9)+(t-.5)*(n=='Júpiter'?3.2:.9),P=n=='Júpiter'?[[238,228,208],[170,112,76],[222,196,160],[146,100,78],[232,212,180]]:[[222,200,150],[196,170,122],[236,218,172],[180,156,112]];const q=(v*1.3%P.length+P.length)%P.length,i0=q|0;col=mez(P[i0],P[(i0+1)%P.length],q-i0);col=mez(col,[255,245,230],(fbm(x*18,y*40,z*18)-.55)*1.5);
     if(n=='Júpiter'){const dx=Math.atan2(Math.sin(lo-.6),Math.cos(lo-.6))/.3,dy=(la+.37)/.13,d=Math.hypot(dx,dy);if(d<1.25)col=mez(col,d<.9?[184,84,56]:[240,222,200],d<.9?.9:.6)}if(Math.abs(deg)>60)col=mez(col,[110,100,96],(Math.abs(deg)-60)/25)}
   else if(n=='Venus'){col=paleta([[176,128,66],[222,182,112],[244,218,160]],(fbm(x*2+f*2,y*7+f,z*2)-.25)*2)}
   else if(n=='Urano'){col=mez([150,212,218],[186,232,232],y*y+(f-.5)*.2)}
   else if(n=='Neptuno'){col=mez([40,72,170],[82,126,220],fbm(x*3,y*12,z*3));if(Math.hypot(Math.atan2(Math.sin(lo),Math.cos(lo))/.35,(la+.35)/.12)<1)col=mez(col,[20,34,100],.7);col=mez(col,[220,230,255],(fbm(x*5,y*30,z*5)-.66)*5)}
   else if(n=='Plutón'){col=paleta([[96,70,60],[176,140,112],[224,204,180]],(f-.25)*2);if(Math.hypot((lo-.2)/.55,(la-.05)/.45)<1+(f-.5))col=[238,230,218]}
   else if(n=='Sol'){col=paleta([[190,60,0],[255,140,20],[255,214,90],[255,246,200]],(fbm(x*16,y*16,z*16)-.22)*1.8)}
   else{const g=fbm(x*8,y*8,z*8),base={Ío:[222,196,92],Europa:[214,204,186],Ganímedes:[150,140,128],Calisto:[96,88,80],Titán:[206,154,70],Encélado:[236,242,248],Tritón:[206,190,184],Caronte:[150,146,144]}[n]||[145,140,135];col=mez(base,mez(base,[60,40,30],.6),(g-.45)*3)}
   D[p]=col[0];D[p+1]=col[1];D[p+2]=col[2];D[p+3]=a}}
 c.putImageData(img,0,0);return TEXC[n]=k}
fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json').then(r=>r.json()).then(t=>{const[sx,sy]=t.transform.scale,[tx,ty]=t.transform.translate,A=t.arcs.map(a=>{let x=0,y=0;return a.map(([dx,dy])=>[(x+=dx)*sx+tx,(y+=dy)*sy+ty])}),o=t.objects.land,P=[];for(const g of o.geometries||[o])for(const p of g.type=='Polygon'?[g.arcs]:g.arcs)for(const r of p)P.push(r.flatMap(i=>i<0?A[~i].slice().reverse():A[i]));TIERRA_POL=P;delete TEXC.Tierra;GLS.forEach(g=>delete g.tex.Tierra)}).catch(()=>0);
const GLS=[];
function motor(cv){const g=cv.getContext('webgl',{antialias:true,alpha:true,preserveDrawingBuffer:true});if(!g)return null;
 const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,'precision mediump float;'+f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw g.getShaderInfoLog(h);g.attachShader(p,h)}g.linkProgram(p);return p};
 const PR='uniform float F,A,N,L;vec4 proy(vec3 p){float w=-p.z;return vec4(p.x*F/A,p.y*F,(log(max(w,N)/N)/L*2.-1.)*w,w);}';
 const esf=prog(PR+'attribute vec3 n;attribute vec2 u;uniform vec3 C;uniform float R;uniform mat3 M;varying vec3 vn,vp;varying vec2 vu;void main(){vn=M*n;vp=C+R*vn;vu=u;gl_Position=proy(vp);}',
  'varying vec3 vn,vp;varying vec2 vu;uniform sampler2D T;uniform vec3 S,AT;uniform float E;void main(){vec3 n=normalize(vn),v=normalize(-vp);vec3 c=texture2D(T,vu).rgb;float d=dot(n,S);float l=max(E,smoothstep(-.12,.35,d)*(.25+.85*max(d,0.)));float r=pow(1.-max(dot(n,v),0.),2.5);gl_FragColor=vec4(c*(l+.04)+AT*r*(E>.5?1.:smoothstep(-.3,.4,d))*1.1,1.);}');
 const lin=prog(PR+'attribute vec3 p;uniform float P;void main(){gl_Position=proy(p);gl_PointSize=P;}','uniform vec4 K;void main(){gl_FragColor=K;}');
 const ani=prog(PR+'attribute vec3 p;attribute vec2 u;uniform vec3 C;uniform mat3 M;uniform float R;varying vec2 vu;void main(){vu=u;gl_Position=proy(C+M*p*R);}','varying vec2 vu;uniform sampler2D T;void main(){gl_FragColor=texture2D(T,vu);}');
 const buf=(d,t=g.ARRAY_BUFFER)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,g.STATIC_DRAW);return b};
 const V=[],U=[],I=[],NA=48,NB=96;for(let j=0;j<=NA;j++)for(let i=0;i<=NB;i++){const la=(.5-j/NA)*Math.PI,lo=i/NB*2*Math.PI-Math.PI;V.push(Math.cos(la)*Math.cos(lo),Math.sin(la),-Math.cos(la)*Math.sin(lo));U.push(i/NB,j/NA)}
 for(let j=0;j<NA;j++)for(let i=0;i<NB;i++){const a=j*(NB+1)+i,b=a+NB+1;I.push(a,b,a+1,a+1,b,b+1)}
 const bv=buf(new Float32Array(V)),bu=buf(new Float32Array(U)),bi=buf(new Uint16Array(I),g.ELEMENT_ARRAY_BUFFER);
 const RV=[],RU=[];for(let i=0;i<=120;i++){const a=i/120*6.2832;RV.push(1.24*Math.cos(a),0,1.24*Math.sin(a),2.3*Math.cos(a),0,2.3*Math.sin(a));RU.push(0,0,1,0)}const rv=buf(new Float32Array(RV)),ru=buf(new Float32Array(RU)),dyn=g.createBuffer();
 const tex={},sube=(k,img)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);return tex[k]=t};
 const anillo=()=>{const k=document.createElement('canvas');k.width=256;k.height=4;const c=k.getContext('2d');for(let i=0;i<256;i++){const t=i/256,hueco=t>.66&&t<.72;c.fillStyle=`rgba(${210-40*h3(i,0,0)},${190-40*h3(i,0,0)},150,${hueco?.05:(t<.2?.25:.85)*(.55+.45*h3(i,1,1))})`;c.fillRect(i,0,1,4)}return k};
 const at=(p,n,b,s)=>{const l=g.getAttribLocation(p,n);g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,s,g.FLOAT,false,0,0)};
 const un=(p,n)=>g.getUniformLocation(p,n);
 let F=2.4,A=1,N=.01,L=14,w=1,h=1;
 const usa=p=>{g.useProgram(p);for(let i=0;i<4;i++)g.disableVertexAttribArray(i);g.uniform1f(un(p,'F'),F);g.uniform1f(un(p,'A'),A);g.uniform1f(un(p,'N'),N);g.uniform1f(un(p,'L'),L)};
 const M={tex,g,
  inicia(dist,ancho,alto){const d=Math.min(2,devicePixelRatio||1);w=ancho;h=alto;if(cv.width!=Math.round(w*d)||cv.height!=Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}g.viewport(0,0,cv.width,cv.height);A=w/h;N=dist*.002;L=Math.log(1e6);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)},
  // p en coordenadas de cámara; devuelve píxeles
  proy:p=>p[2]<0?[w/2+p[0]*F/A/-p[2]*w/2,h/2-p[1]*F/-p[2]*h/2,F/-p[2]*h/2]:null,
  esfera(nom,c,r,rot,sol,emisivo){usa(esf);const t=tex[nom]||sube(nom,textura(nom));at(esf,'n',bv,3);at(esf,'u',bu,2);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,bi);g.bindTexture(g.TEXTURE_2D,t);g.uniform3fv(un(esf,'C'),c);g.uniform1f(un(esf,'R'),r);g.uniformMatrix3fv(un(esf,'M'),false,rot);g.uniform3fv(un(esf,'S'),sol);g.uniform3fv(un(esf,'AT'),(CUERPOS[nom]||[0,0,[0,0,0]])[2]);g.uniform1f(un(esf,'E'),emisivo?1:0);g.drawElements(g.TRIANGLES,I.length,g.UNSIGNED_SHORT,0)},
  anillos(c,r,rot){usa(ani);const t=tex.anillo||(()=>{const k=anillo(),t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,k);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);return tex.anillo=t})();g.bindTexture(g.TEXTURE_2D,t);at(ani,'p',rv,3);at(ani,'u',ru,2);g.uniform3fv(un(ani,'C'),c);g.uniformMatrix3fv(un(ani,'M'),false,rot);g.uniform1f(un(ani,'R'),r);g.drawArrays(g.TRIANGLE_STRIP,0,242)},
  linea(pts,col,puntos,tam){if(!pts.length)return;usa(lin);g.uniform1f(un(lin,'P'),(tam||2)*Math.min(2,devicePixelRatio||1)*.75);g.bindBuffer(g.ARRAY_BUFFER,dyn);g.bufferData(g.ARRAY_BUFFER,new Float32Array(pts.flat()),g.DYNAMIC_DRAW);at(lin,'p',dyn,3);g.uniform4fv(un(lin,'K'),col);g.drawArrays(puntos?g.POINTS:g.LINE_STRIP,0,pts.length)}};
 GLS.push(M);return M}
// matrices 3x3 por columnas
const mm=(a,b)=>[0,1,2,3,4,5,6,7,8].map(i=>{const r=i%3,c=i-r;return a[r]*b[c]+a[r+3]*b[c+1]+a[r+6]*b[c+2]}),mv=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
const Rx=a=>[1,0,0,0,Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a)],Ry=a=>[Math.cos(a),0,-Math.sin(a),0,1,0,Math.sin(a),0,Math.cos(a)],Rz=a=>[Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a),0,0,0,1];
// Visor interactivo: arrastrar gira, pellizcar o rueda acerca. o.dibuja(motor,camara) se llama cada cuadro.
function visor(caja,o){ // se crea un solo contexto 3D por caja y se reutiliza
 const prev=caja._v;if(prev){prev.o=o;Object.assign(prev,{yaw:o.yaw??.6,pitch:o.pitch??.5,dist:o.dist||4,min:o.min||1.2,max:o.max||200});return prev}
 caja.innerHTML='<canvas class="gl"></canvas><canvas class="et"></canvas><div class="zz"><button>＋</button><button>－</button></div>';const[cg,ce]=caja.querySelectorAll('canvas'),m=motor(cg);if(!m){caja.innerHTML='<p>Este celular no permite gráficos 3D.</p>';return null}
 const V={yaw:o.yaw??.6,pitch:o.pitch??.5,dist:o.dist||4,min:o.min||1.2,max:o.max||200,obj:[],vivo:false,o};caja._v=V;
 const zoom=f=>V.dist=Math.max(V.min,Math.min(V.max,V.dist*f)),P=new Map();let mov=0,d0=0;const bz=caja.querySelectorAll('button');bz[0].onclick=()=>zoom(.7);bz[1].onclick=()=>zoom(1.4);
 ce.onpointerdown=e=>{P.set(e.pointerId,[e.clientX,e.clientY]);mov=0;ce.setPointerCapture(e.pointerId)};
 ce.onpointermove=e=>{const a=P.get(e.pointerId);if(!a)return;P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size>1){const[x,y]=[...P.values()],d=Math.hypot(x[0]-y[0],x[1]-y[1]);if(d0)zoom(d0/d);d0=d;mov=99}else{const dx=e.clientX-a[0],dy=e.clientY-a[1];mov+=Math.abs(dx)+Math.abs(dy);V.yaw+=dx*.008;V.pitch=Math.max(-1.5,Math.min(1.5,V.pitch+dy*.008))}};
 ce.onpointerup=ce.onpointercancel=e=>{P.delete(e.pointerId);d0=0;if(mov<8&&e.type=='pointerup'&&V.o.toca){const r=ce.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,k=30;for(const q of V.obj){const d=Math.hypot(q[0]-x,q[1]-y);if(d<k){k=d;b=q[2]}}if(b!==null)V.o.toca(b)}};
 ce.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?.85:1.18)};
 const cuadro=()=>{if(!V.vivo)return;if(!caja.isConnected||!caja.offsetParent){V.vivo=false;return}const w=caja.clientWidth,h=caja.clientHeight,d=Math.min(2,devicePixelRatio||1);if(ce.width!=Math.round(w*d)){ce.width=Math.round(w*d);ce.height=Math.round(h*d)}const c=ce.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
   m.inicia(V.dist,w,h);const rot=mm(Rx(V.pitch),Ry(V.yaw));V.obj=[];
   V.o.dibuja(m,{rot,dist:V.dist,w,h,c,cam:(p,t=[0,0,0])=>{const q=mv(rot,[p[0]-t[0],p[1]-t[1],p[2]-t[2]]);q[2]-=V.dist;return q},
    marca(p,txt,col,id,r=3){const s=m.proy(p);if(!s)return;if(r){c.fillStyle=col;c.beginPath();c.arc(s[0],s[1],r,0,7);c.fill()}if(txt){c.fillStyle='#e8e4ff';c.font='11px system-ui';c.textAlign='center';c.shadowColor='#000';c.shadowBlur=4;c.fillText(txt,s[0],s[1]-r-5);c.shadowBlur=0}if(id!==undefined)V.obj.push([s[0],s[1],id])}});
   requestAnimationFrame(cuadro)};
 V.arranca=()=>{if(!V.vivo){V.vivo=true;requestAnimationFrame(cuadro)}};return V}
// Foto de un planeta (para recreaciones): se dibuja fuera de pantalla y se copia
let FOTO;
function planeta(c,nom,x,y,r,giro=0,incl=.3,luz=[-.5,.4,.75]){if(!FOTO||FOTO.m.g.isContextLost()){const k=document.createElement('canvas');FOTO={k,m:motor(k)}}const{k,m}=FOTO;if(!m)return;const lado=nom=='Saturno'?r*4.8:r*2.3,d=Math.min(2,devicePixelRatio||1),px=Math.min(1400,Math.round(lado*d)),dist=100;
 m.inicia(dist,px/d,px/d);const R=dist*(lado/r<3?2.3:4.8)/2/2.4*(lado/r<3?1:1)/(lado/r<3?1:1),ro=mm(Rx(incl),mm(Rz((CUERPOS[nom]?.[1]||0)*Math.PI/360),Ry(giro))),rad1=dist/2.4*2/(nom=='Saturno'?4.8:2.3),n=Math.hypot(...luz);
 m.esfera(nom,[0,0,-dist],rad1,ro,luz.map(v=>v/n),nom=='Sol');if(nom=='Saturno')m.anillos([0,0,-dist],rad1,ro);c.drawImage(k,x-lado/2,y-lado/2,lado,lado)}
