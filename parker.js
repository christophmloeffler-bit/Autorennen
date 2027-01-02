// Parkende Autos, frei erfunden und ohne Marken: Kleinwagen, Kompakter, Kombi, Geländewagen, Bus und Limousine.
// Jede Bauart wird einmal aus gewölbten Flächen gebaut und dann nur noch in große gemeinsame Netze kopiert (Lack, Glas, Rest).
import * as T from 'three';
const kl=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// weiche Kurve durch Stützpunkte [x, y]
const kurve=P=>x=>{if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(x<=P[i][0]){const a=P[i-1],b=P[i],t=(x-a[0])/(b[0]-a[0]),m0=i>1?(b[1]-P[i-2][1])/(b[0]-P[i-2][0]):(b[1]-a[1])/(b[0]-a[0]),m1=i<P.length-1?(P[i+1][1]-a[1])/(P[i+1][0]-a[0]):(b[1]-a[1])/(b[0]-a[0]),h=b[0]-a[0],t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*h*m0+(-2*t3+3*t2)*b[1]+(t3-t2)*h*m1}return P[P.length-1][1]};
// L Länge, B halbe Breite, H Höhe, G Gürtellinie, R Rad; f0/f1 Frontscheibe unten/oben, h1/h0 Heck oben/unten (Anteile der Länge), k Haube vorn
export const ARTEN=[
 {L:3.75,B:.83,H:1.48,G:.92,R:.295,f0:.23,f1:.42,h1:.90,h0:.985,k:.74,st:[.62]},
 {L:4.28,B:.89,H:1.46,G:.93,R:.315,f0:.27,f1:.45,h1:.87,h0:.985,k:.73,st:[.64]},
 {L:4.68,B:.90,H:1.47,G:.94,R:.32,f0:.27,f1:.43,h1:.90,h0:.985,k:.72,st:[.58,.79],reling:1},
 {L:4.45,B:.92,H:1.67,G:1.07,R:.355,f0:.25,f1:.41,h1:.90,h0:.985,k:.90,st:[.61],reling:1,hoch:.07},
 {L:4.85,B:.95,H:1.93,G:1.12,R:.335,f0:.14,f1:.29,h1:.965,h0:.995,k:.86,st:[.42,.70],hoch:.03},
 {L:4.62,B:.90,H:1.43,G:.94,R:.32,f0:.28,f1:.45,h1:.735,h0:.90,k:.72,st:[.62],heck:.96}];
function baue(A){const L=A.L,B=A.B,X=t=>-L/2+t*L,hoch=A.hoch||0,N={lack:{p:[],n:[],i:[]},glas:{p:[],n:[],i:[]},rest:{p:[],n:[],c:[],i:[]}};
 // Fläche aus einem Raster f(u,v) -> [x, y(quer), z(hoch)]; Normalen weich aus den Nachbarn; um: Umlaufsinn
 const V=()=>new T.Vector3(),fl=(ziel,f,nu,nv,c,um)=>{const o=ziel.p.length/3,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));const g=(i,j)=>P[kl(j,0,nv)*(nu+1)+kl(i,0,nu)],a=V(),b=V();
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=g(i,j),u1=g(i+1,j),u0=g(i-1,j),v1=g(i,j+1),v0=g(i,j-1);a.set(u1[0]-u0[0],u1[1]-u0[1],u1[2]-u0[2]);b.set(v1[0]-v0[0],v1[1]-v0[1],v1[2]-v0[2]);a.cross(b).normalize().multiplyScalar(um);if(!isFinite(a.x)||a.lengthSq()<.5)a.set(0,0,1);if(Math.abs(q[1])<1e-5){a.y=0;a.normalize()}ziel.p.push(...q);ziel.n.push(a.x,a.y,a.z);if(ziel.c)ziel.c.push(...c)}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=o+j*(nu+1)+i,m=k+nu+1;um>0?ziel.i.push(k,k+1,m,k+1,m+1,m):ziel.i.push(k,m,k+1,k+1,m,m+1)}};
 // ---- Unterteil: Querschnitt u entlang der Länge, v vom Schweller (0) zur Haubenmitte (1)
 const W=kurve([[0,B*.82],[.012,B*.89],[.05,B*.955],[.15,B*.995],[.5,B],[.84,B*.995],[.955,B*.965],[.988,B*.91],[1,B*.85]]),zu=kurve([[0,.25+hoch],[.03,.20+hoch],[.10,.185+hoch],[.9,.195+hoch],[.97,.23+hoch],[1,.30+hoch]]),hinten=A.heck||0,
  zo=kurve(hinten?[[0,A.k-.07],[.02,A.k-.005],[.08,A.k+.055],[A.f0*.7,A.G-.045],[A.f0,A.G-.01],[.5,A.G],[A.h0,hinten],[.965,hinten-.02],[1,hinten-.14]]:[[0,A.k-.07],[.02,A.k-.005],[.08,A.k+.055],[A.f0*.7,A.G-.045],[A.f0,A.G-.01],[.5,A.G],[.9,A.G+.01],[1,A.G-.06]]),
  Q=[[.945,0],[.99,.10],[1,.34],[.992,.60],[.965,.82],[.90,.955],[.72,1.0],[.36,1.028],[0,1.03]],qk=[0,1].map(d=>kurve(Q.map((q,i)=>[i/(Q.length-1),q[d]]))),
  unter=(u,v)=>{const w=W(u),a=zu(u),b=zo(u);return[X(u),w*qk[0](v),a+(b-a)*qk[1](v)]},U=[0,.012,.035,.08,.15,.24,.36,.5,.64,.76,.86,.93,.968,.99,1],uk=t=>{const x=t*(U.length-1),i=Math.min(U.length-2,x|0);return mix(U[i],U[i+1],x-i)};
 for(const s of[1,-1]){const g=f=>(u,v)=>{const q=f(u,v);return[q[0],s*q[1],q[2]]},R_=N.rest;fl(N.lack,g((u,v)=>unter(uk(u),v)),14,8,0,-s);
  // Bug und Heck schließen
  fl(N.lack,g((u,v)=>{const q=unter(0,v);return[q[0]-.012*(1-u)*Math.sin(v*3),q[1]*u,q[2]]}),2,8,0,-s);fl(N.lack,g((u,v)=>{const q=unter(1,v);return[q[0]+.012*u*0,q[1]*(1-u),q[2]]}),2,8,0,-s);
  // Auflage auf dem Unterteil: u0..u1, v0..v1, etwas nach außen
  const auf=(ziel,u0,u1,v0,v1,c,d=.006,nu=3,nv=2)=>fl(ziel,g((a,b)=>{const u=mix(u0,u1,a),v=mix(v0,v1,b),q=unter(u,v),e=u<.03?-d:u>.97?d:0;return[q[0]+e,q[1]+d*(v<.7?1:.3),q[2]+(v>.7?d:0)]}),nu,nv,c,-s);
  const DU=[.022,.023,.026],SI=[.72,.73,.75];auf(R_,.10,.90,0,.13,DU,.004,6,1);
  // Scheinwerfer und Rücklichter ziehen sich um die Ecke
  const LI=[.33,.37,.42],RO=[.30,.010,.012],ec=(x,d,y0,y1,z0,z1,c,um)=>fl(R_,g((u,v)=>[x+d,mix(y0,y1,u),mix(z0,z1,v)]),2,2,c,um*s),hl=A.k-.225,hr=hinten?hinten-.30:A.G-.30;
  // vorn: Klarglas mit dunklem Rahmen und Lichtpunkt, hinten: rote Leuchte bis um die Ecke
  auf(R_,.001,.052,.50,.70,LI,.007,5,3);ec(X(0),-.016,B*.47,B*.815,hl,hl+.125,LI,-1);ec(X(0),-.021,B*.52,B*.66,hl+.03,hl+.095,[.92,.93,.95],-1);
  if(A.H>1.8){ec(X(1),.012,B*.70,B*.845,.72,1.10,RO,1);auf(R_,.978,.999,.60,.90,RO,.007,3,3)}else{auf(R_,.962,.999,.52,.74,RO,.007,4,3);ec(X(1),.012,B*.52,B*.845,hr,hr+.15,RO,1);ec(X(1),.016,B*.56,B*.66,hr+.04,hr+.11,[.62,.60,.58],1)}
  // Türfugen, Griffe
  const T0=A.f0+.045,fu=[T0,A.st[0]+.012,(A.st[1]||A.h1)-.02];for(const t of fu)auf(R_,t,t+.0032,.14,.90,[.03,.03,.032],.0025,1,6);for(const t of fu.slice(1))auf(R_,t-.052,t-.016,.70,.745,SI,.012,1,1);
  // ---- Aufbau: u entlang des Dachs, v von der Gürtellinie zur Dachkante
  const vorn=v=>mix(A.f0,A.f1,v),heck=v=>mix(A.h0,A.h1,v),dz=t=>A.H+hoch*0-.055*sst(.62,1,t)-.045*sst(.30,0,t),
   seite=(u,v)=>{const x=mix(vorn(v),heck(v),u),z0=zo(x)-.012,w=Math.min(W(x),B)*.905,w1=A.B*(A.H>1.8?.80:.70)*(1-.09*sst(.75,1,u)-.05*sst(.18,0,u));return[X(x),mix(w,w1,v)+Math.sin(v*Math.PI)*.028,mix(z0,dz(u)-.075,v)]};
  fl(N.lack,g(seite),8,4,0,-s);
  // Dach mit weicher Kante bis zur Mitte
  fl(N.lack,g((u,v)=>{const q=seite(u,1),a=v*Math.PI/2;return[q[0]+(u<.01?-1:0)*0,q[1]*Math.cos(a)**.75,q[2]+.075*Math.sin(a)**.6]}),8,5,0,-s);
  // Front- und Heckscheibe samt Rahmen
  const quer=(rand,d,b)=>(u,v)=>{const q=seite(rand,v),w=1-u;return[q[0]+d*(1-w*w)*b,q[1]*w,q[2]+(v>.99?.075*Math.sin((1-w)*Math.PI/2)**.6:0)*0+.055*v*(1-w*w)]};
  fl(N.lack,g(quer(0,-1,.07)),4,3,0,-s);fl(N.lack,g(quer(1,1,.05)),4,3,0,-s);
  const scheibe=(rand,d,b,a0,a1,v0,v1)=>fl(N.glas,g((u,v)=>{const q=quer(rand,d,b)(mix(a0,1,u),mix(v0,v1,v));return[q[0]+d*.007,q[1],q[2]+.004]}),4,3,0,-s);scheibe(0,-1,.07,.085,1,.05,.93);scheibe(1,1,.05,.13,1,A.heck?.08:.16,.90);
  // Seitenscheiben zwischen den Säulen
  const sx=t=>(t-mix(A.f0,A.f1,.5))/(mix(A.h0,A.h1,.5)-mix(A.f0,A.f1,.5)),gr=[.055,...A.st.map(sx),A.heck?.90:.93];for(let i=0;i<gr.length-1;i++)fl(N.glas,g((u,v)=>{const a=mix(gr[i]+.012,gr[i+1]-.012,u),q=seite(a,mix(.10,.90,v));return[q[0],q[1]+.006,q[2]]}),3,3,0,-s);
  for(const t of A.st.map(sx))fl(R_,g((u,v)=>{const q=seite(t-.012+u*.024,mix(.10,.90,v));return[q[0],q[1]+.005,q[2]]}),1,3,DU,-s);
  if(A.reling)fl(R_,g((u,v)=>{const q=seite(mix(.10,.93,u),1),a=v*6.2832;return[q[0],q[1]*.93+.013*Math.cos(a),q[2]+.085+.013*Math.sin(a)-.05*Math.max(0,Math.abs(u-.5)-.46)*20]}),8,5,SI,-s);
  // Außenspiegel
  {const q=seite(.075,.06),m=[q[0]+.02,q[1]+.105,q[2]+.055];fl(N.lack,(u,v)=>{const a=u*6.2832,b=(v-.5)*Math.PI;return[m[0]+.055*Math.cos(b)*Math.cos(a),s*(m[1]+.095*Math.sin(b)),m[2]+.065*Math.cos(b)*Math.sin(a)]},8,4,0,-s)}
  // ---- Räder: Radhaus, Reifen, Felge mit fünf Speichen
  for(const t of[.185,.80]){const x=X(t)+(t<.5?0:.01),r=A.R,y=W(t)*.995,kreis=(r0,r1,y0,y1,c,n=20,ziel=R_)=>fl(ziel,g((u,v)=>{const a=u*6.2832,q=mix(r0,r1,v);return[x+q*Math.cos(a),mix(y0,y1,v),r+q*Math.sin(a)]}),n,1,c,s);
   // Radhaus nur oberhalb der Straße
   fl(R_,g((u,v)=>{const a=-.35+u*(Math.PI+.7),q=v*(r+.052);return[x+q*Math.cos(a),y+.004,Math.max(.12,r+q*Math.sin(a))]}),14,1,[.012,.012,.013],s);
   const GU=[.030,.030,.032];kreis(r*.985,r*.985,y-.10,y-.004,GU);kreis(r*.985,r*.90,y-.004,y+.010,GU);kreis(r*.90,r*.68,y+.010,y+.008,GU);kreis(r*.68,r*.62,y+.010,y+.004,[.60,.61,.63]);kreis(r*.62,0,y+.0,y+.0,[.045,.046,.05],14);
   for(let k=0;k<5;k++){const a=k/5*6.2832+.3;fl(R_,g((u,v)=>{const q=mix(r*.10,r*.65,v),b=mix(.040,.026,v)*(u-.5)*2,C=Math.cos(a),S=Math.sin(a);return[x+q*C-b*S,y+.010+.004*(1-Math.abs(u-.5)*2),r+q*S+b*C]}),2,1,[.60,.61,.63],s)}kreis(r*.17,0,y+.013,y+.016,[.42,.43,.45],10)}
  // Kühlergrill, Lufteinlass, Kennzeichen, Stoßfängerkante
  const bug=(b,z0,z1,c,d)=>fl(R_,g((u,v)=>[X(0)-.014-d,mix(b,0,u),mix(z0,z1,v)]),1,1,c,-s),heckf=(b,z0,z1,c,d)=>fl(R_,g((u,v)=>[X(1)+.004+d,mix(b,0,u),mix(z0,z1,v)]),1,1,c,s);
  bug(B*.44,A.k-.215,A.k-.12,DU,.006);bug(B*.62,.30+hoch,.41+hoch,DU,.006);bug(.255,.43+hoch*.8,.535+hoch*.8,[.80,.80,.78],.016);heckf(B*.76,.33+hoch,.43+hoch,DU,.006);heckf(.255,A.heck?.60:.70+hoch,A.heck?.71:.81+hoch,[.80,.80,.78],.012)}
 return N}
const fertig=[];
// Lage eines Wagens im Raum: q = [x, y, h, Winkel, …], q.nick und q.roll sind die Neigung des Bodens längs und quer
const eu=new T.Euler();export const lage=(q,m=new T.Matrix4())=>m.makeRotationFromEuler(eu.set(Math.atan(q.roll||0),q[3],Math.atan(q.nick||0),'YZX')).setPosition(q[0],q[2],-q[1]);
// Setzt stehende Fahrzeuge mit allen vier Rädern auf den Boden, der dort wirklich gezeichnet wird (Gehweg, Hof, Wiese, Parkplatz).
// liste: [x, y, ungefähre Höhe, Winkel, …] mit q.rad = [Achse vorn, Achse hinten, halbe Spur]
export function aufsetzen(W,liste){W.updateMatrixWorld(true);const P=[],Z=new Map(),key=(a,b)=>(a+8192)*16384+b+8192,I=T.MathUtils;
 for(const q of liste){const A=ARTEN[q[4]],r=q.rad??=[A.L*-.315,A.L*.30,A.B-.08],C=Math.cos(q[3]),s=Math.sin(q[3]);q.fuss=[[r[0],r[2]],[r[0],-r[2]],[r[1],r[2]],[r[1],-r[2]]].map(([X,Y])=>{const a={x:q[0]+C*X-s*Y,y:-(q[1]+s*X+C*Y),h:q[2],b:-1e9},k=key(Math.floor(a.x/4),Math.floor(a.y/4));P.push(a);(Z.get(k)||Z.set(k,[]).get(k)).push(a);return a})}
 W.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible||o.userData.beweglich||o.userData.wagen||o.material.transparent||o.material.alphaTest>0)return;const g=o.geometry,p=g.attributes.position;if(!p||p.isInterleavedBufferAttribute)return;const E=o.matrixWorld.elements,Q=p.array,ix=g.index?.array,m=ix?ix.length:p.count,A=new Float32Array(p.count*3);
  for(let i=0,l=p.count*3;i<l;i+=3){const x=Q[i],y=Q[i+1],z=Q[i+2];A[i]=E[0]*x+E[4]*y+E[8]*z+E[12];A[i+1]=E[1]*x+E[5]*y+E[9]*z+E[13];A[i+2]=E[2]*x+E[6]*y+E[10]*z+E[14]}
  for(let i=0;i<m;i+=3){const a=(ix?ix[i]:i)*3,b=(ix?ix[i+1]:i+1)*3,c=(ix?ix[i+2]:i+2)*3,ux=A[b]-A[a],uz=A[b+2]-A[a+2],vx=A[c]-A[a],vz=A[c+2]-A[a+2],d=ux*vz-vx*uz;if(Math.abs(d)<1e-6)continue;
   const uy=A[b+1]-A[a+1],vy=A[c+1]-A[a+1],nx=uy*vz-uz*vy,nz=ux*vy-uy*vx;if(nx*nx+nz*nz>.36*d*d)continue;// nur was flach genug ist, um darauf zu stehen
   const x0=Math.floor(Math.min(A[a],A[b],A[c])/4),x1=Math.floor(Math.max(A[a],A[b],A[c])/4),z0=Math.floor(Math.min(A[a+2],A[b+2],A[c+2])/4),z1=Math.floor(Math.max(A[a+2],A[b+2],A[c+2])/4),
    tu=q=>{const X=q.x-A[a],Y=q.y-A[a+2],u=(X*vz-vx*Y)/d,v=(ux*Y-X*uz)/d;if(u<-1e-4||v<-1e-4||u+v>1.0001)return;const h=A[a+1]+u*uy+v*vy;if(h>q.b&&h<q.h+.45&&h>q.h-1.6)q.b=h};
   if((x1-x0+1)*(z1-z0+1)>P.length)for(const q of P)tu(q);else for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const l=Z.get(key(x,z));if(l)for(const q of l)tu(q)}}});
 for(const q of liste){const b=q.fuss.map(a=>a.b>-1e8?a.b:null),r=q.rad;delete q.fuss;if(b.includes(null)){q.lose=1;continue}const v=(b[0]+b[1])/2,h=(b[2]+b[3])/2,L=r[1]-r[0];q.nick=I.clamp((h-v)/L,-.2,.2);q.roll=I.clamp((b[0]+b[2]-b[1]-b[3])/(4*r[2]),-.16,.16);
  // Ist der Boden in sich verdreht, sinkt der Wagen so weit ein, dass kein Rad in der Luft hängt (höchstens 8 cm)
  const mitte=(v*r[1]-h*r[0])/L,luft=Math.max(...[[r[0],r[2]],[r[0],-r[2]],[r[1],r[2]],[r[1],-r[2]]].map(([X,Y],k)=>mitte+q.nick*X+q.roll*Y-b[k]));q.luft=luft;q[2]=mitte-Math.min(.08,Math.max(0,luft)*.8)-.014}
 return liste}
// Weiche Schatten direkt unter stehenden Wagen, alle in einem Netz. Ohne sie scheinen die Autos zu schweben
export function unterschatten(liste){const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');for(let k=0;k<22;k++){x.fillStyle=`rgba(0,0,0,${.045+k*.0042})`;x.beginPath();x.roundRect(1+k*.62,1+k*.62,126-k*1.24,62-k*1.24,Math.max(4,15-k*.5));x.fill()}
 const p=[],uv=[],ix=[],v=new T.Vector3(),m=new T.Matrix4();for(const q of liste){const A=ARTEN[q[4]],l=(q.gr?q.gr[0]:A.L)*.56+.12,b=(q.gr?q.gr[1]:A.B*2)*.58+.14,o=p.length/3;lage(q,m);for(const[a,s]of[[-1,-1],[1,-1],[1,1],[-1,1]]){v.set(a*l,.034,s*b).applyMatrix4(m);p.push(v.x,v.y,v.z);uv.push((a+1)/2,(s+1)/2)}ix.push(o,o+2,o+1,o,o+3,o+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);const t=new T.CanvasTexture(c),o=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:.92,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16}));o.name='Parker_schatten';o.renderOrder=2;o.frustumCulled=false;o.userData.weg=()=>t.dispose();return o}
// Autos hinstellen: liste [x, y, h, Winkel, Art, Farbe]. Liefert drei Netze
export function parker(liste,PB,modern){const Z={lack:{p:[],n:[],c:[],i:[]},glas:{p:[],n:[],c:[],i:[]},rest:{p:[],n:[],c:[],i:[]}};
 for(const q of liste){const[x,y,h,psi,art,f]=q,N=fertig[art]??=baue(ARTEN[art]),E=lage(q).elements;for(const k in Z){const a=N[k],z=Z[k],o=z.p.length/3;for(let i=0;i<a.p.length;i+=3){const X=a.p[i],Y=a.p[i+2],Q=-a.p[i+1],u=a.n[i],v=a.n[i+2],w=-a.n[i+1];z.p.push(E[0]*X+E[4]*Y+E[8]*Q+E[12],E[1]*X+E[5]*Y+E[9]*Q+E[13],E[2]*X+E[6]*Y+E[10]*Q+E[14]);z.n.push(E[0]*u+E[4]*v+E[8]*w,E[1]*u+E[5]*v+E[9]*w,E[2]*u+E[6]*v+E[10]*w)}
   if(k=='lack')for(let i=0;i<a.p.length;i+=3)z.c.push(...f);else if(k=='rest')for(const c of a.c)z.c.push(c);else for(let i=0;i<a.p.length;i+=3)z.c.push(.022,.028,.034);for(const i of a.i)z.i.push(o+i)}}
 const mat={lack:PB({vertexColors:true,roughness:.26,metalness:.22,envMapIntensity:1.05},true),glas:PB({vertexColors:true,roughness:.07,metalness:.1,envMapIntensity:1.25},true),rest:PB({vertexColors:true,roughness:.62},true)};
 return Object.keys(Z).filter(k=>Z[k].i.length).map(k=>{const z=Z[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(z.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(z.n,3));g.setAttribute('color',new T.Float32BufferAttribute(z.c,3));g.setIndex(z.i);const m=mat[k];m.side=T.DoubleSide;const o=new T.Mesh(g,m);o.name='Parker_'+k;return o})}
// Höhe des gezeichneten Bodens unter einzelnen Punkten {x,z,h}: b ist die höchste Fläche, die nicht über h+.5 liegt
export function bodenhoehe(W,P){if(!P.length)return P;W.updateMatrixWorld(true);const Z=new Map(),key=(a,b)=>(a+8192)*16384+b+8192;for(const a of P){a.b=-1e9;const k=key(Math.floor(a.x/8),Math.floor(a.z/8));(Z.get(k)||Z.set(k,[]).get(k)).push(a)}
 W.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible||o.userData.beweglich||o.userData.wagen||o.material.transparent||o.material.alphaTest>0)return;const g=o.geometry,p=g.attributes.position;if(!p||p.isInterleavedBufferAttribute||p.count<120)return;const E=o.matrixWorld.elements,Q=p.array,ix=g.index?.array,m=ix?ix.length:p.count;
  const A=new Float32Array(p.count*3);for(let i=0,l=p.count*3;i<l;i+=3){const x=Q[i],y=Q[i+1],z=Q[i+2];A[i]=E[0]*x+E[4]*y+E[8]*z+E[12];A[i+1]=E[1]*x+E[5]*y+E[9]*z+E[13];A[i+2]=E[2]*x+E[6]*y+E[10]*z+E[14]}
  for(let i=0;i<m;i+=3){const a=(ix?ix[i]:i)*3,b=(ix?ix[i+1]:i+1)*3,c=(ix?ix[i+2]:i+2)*3,x0=Math.floor(Math.min(A[a],A[b],A[c])/8),x1=Math.floor(Math.max(A[a],A[b],A[c])/8),z0=Math.floor(Math.min(A[a+2],A[b+2],A[c+2])/8),z1=Math.floor(Math.max(A[a+2],A[b+2],A[c+2])/8);if((x1-x0+1)*(z1-z0+1)>400)continue;
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const l=Z.get(key(x,z));if(!l)continue;const ux=A[b]-A[a],uz=A[b+2]-A[a+2],vx=A[c]-A[a],vz=A[c+2]-A[a+2],d=ux*vz-vx*uz;if(Math.abs(d)<.05)continue;
    for(const q of l){const X=q.x-A[a],Y=q.z-A[a+2],u=(X*vz-vx*Y)/d,v=(ux*Y-X*uz)/d;if(u<-1e-4||v<-1e-4||u+v>1.0001)continue;const h=A[a+1]+u*(A[b+1]-A[a+1])+v*(A[c+1]-A[a+1]);if(h>q.b&&h<q.h+.5)q.b=h}}}});return P}
