// Landschaft der Nürburgring-Strecke und gemeinsame Bausteine für alle Strecken. Welt: X = Ost, Y = oben, Z = Süd.
import * as T from 'three';
import {spurig} from './ober.js';
import {SONNE,himmel,umgebung,makro,asphalt,gras,kiesbild,curb,farbband,gummi,bremsspur,fassade,publikum,wald,bueschel,buendel,tex} from './grafik.js';
import {atem} from './laden.js';
let sd=7;const zu=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},kl=(x,a,b)=>x<a?a:x>b?b:x,sst=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const rau=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return a+(b-a)*s+(c-a)*t+(a-b-c+d)*s*t};
const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*rau(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
function bildtex(w,h,f,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}
const korn=(g,w,h,r,gr,b,st)=>{const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const x=i%w,y=i/w|0,n=(zu()-.5)*st+(rau(x/9,y/9)-.5)*st*.5;d.data[i*4]=r+n;d.data[i*4+1]=gr+n;d.data[i*4+2]=b+n*.9;d.data[i*4+3]=255}const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(d,0,0);g.drawImage(c,0,0,w,h)};
// wie bildtex, aber mit doppelter Auflösung gezeichnet
export function scharf(w,h,f,rx=1,ry=1,k=2){return bildtex(w*k,h*k,g=>{g.scale(k,k);f(g,w,h)},rx,ry)}
export{zu,kl,sst,hash,rau,fbm,bildtex,korn,umgebung};
// Himmel, Licht, Fahrbahn, Leitplanken, Start und Ziel
export const dunkel=m=>{m.userData.dunkel=1;return m};
export function basis(S,modern,R){
 sd=7; // jede Welt sieht immer gleich aus, egal welche vorher geladen war
 const W=new T.Scene(),n=S.n,nebel=new T.Color(S.eng?0xc4d3dc:0xbccbd6);W.fog=new T.Fog(nebel,S.eng?500:260,S.eng?4200:3000);W.userData.frei=[];
 // ---- Himmel
 const rt=himmel(R,{hoch:modern,horizont:nebel.getHex(),boden:S.eng?0x2c5468:0x46563a}),him=rt.texture;W.userData.himmel=rt;W.userData.bodenfarbe=S.eng?0x2c5468:0x46563a;W.userData.stadt=!!S.eng;W.userData.frei.push(()=>rt.dispose());
 const kuppel=new T.Mesh(new T.SphereGeometry(3600,40,24),new T.MeshBasicMaterial({map:him,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}));kuppel.renderOrder=-10;W.add(kuppel);
 const sonne=new T.DirectionalLight(0xffe9cc,S.eng?3.5:3.7);sonne.castShadow=true;let gs=modern?4096:1536;const bw=modern?44:15;sonne.shadow.mapSize.set(gs,gs);W.userData.sparsam=()=>{if(gs>2048){gs=2048;sonne.shadow.mapSize.set(gs,gs);sonne.shadow.map?.dispose();sonne.shadow.map=null}};const sc=sonne.shadow.camera;sc.left=sc.bottom=-bw;sc.right=sc.top=bw;sc.near=1;sc.far=330;sonne.shadow.bias=-.0004;sonne.shadow.normalBias=modern?.035:.03;sonne.shadow.radius=modern?1.6:1.2;W.add(sonne,sonne.target);
 // Schattenbereich vor die Kamera legen und auf ganze Bildpunkte runden, damit Schatten beim Fahren nicht flimmern
 {const rx=new T.Vector3().crossVectors(new T.Vector3(0,1,0),SONNE).normalize(),ry=new T.Vector3().crossVectors(SONNE,rx).normalize(),q=new T.Vector3();W.userData.schatten=(p,v)=>{const px=2*bw/gs;q.copy(v).setY(0).normalize().multiplyScalar(bw*.62).add(p);const a=Math.round(q.dot(rx)/px)*px,b=Math.round(q.dot(ry)/px)*px,c=q.dot(SONNE);q.copy(rx).multiplyScalar(a).addScaledVector(ry,b).addScaledVector(SONNE,c);sonne.target.position.copy(q);sonne.position.copy(q).addScaledVector(SONNE,160)}}
 const hemi=new T.HemisphereLight(S.eng?0xdbe3ea:0xc8daee,S.eng?0x9c917e:0x787a5c,(S.eng?1.75:1.2)*(modern?1:1.35));W.add(hemi);W.userData.hemi=hemi;W.userData.strasse=[];
 // ---- Bänder entlang der Strecke
 const pk=(i,e)=>S.punkt(i,0,e);
 function band(a,b,ha,hb,vm,mat,{maske,um=1,stufen=1,norm=true,prof}={}){const pos=[],uv=[],ix=[],N=[];const F=x=>typeof x=='function'?x:()=>x;a=F(a);b=F(b);ha=F(ha);hb=F(hb);
  for(let i=0;i<=n;i++){const k=i%n;for(let q=0;q<=stufen;q++){const t=q/stufen,e=a(k)+(b(k)-a(k))*t,p=pk(k,e);pos.push(p[0],S.h[k]+ha(k)+(hb(k)-ha(k))*t+(prof?prof(t):0),-p[1]);uv.push(t*um,i*S.ds/vm)}}
  const m=stufen+1;for(let i=0;i<n;i++)if(!(S.offen&&i==n-1)&&(!maske||maske(i)))for(let q=0;q<stufen;q++){const o=i*m+q;norm?ix.push(o,o+1,o+m,o+1,o+m+1,o+m):ix.push(o,o+m,o+1,o+1,o+m,o+m+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();if(norm){const A=g.attributes.normal;for(let i=0;i<A.count;i++)A.setXYZ(i,0,1,0)}
  const o=new T.Mesh(g,mat);o.receiveShadow=norm;o.frustumCulled=false;W.add(o);return o}
  // Geschwungenes Querschnittsprofil entlang einer Kante. pts: [Abstand zur Strecke hin, Höhe]
 function profil(r,s,pts,mat,{maske,vm=4,quer}={}){const pos=[],uv=[],ix=[],m=pts.length,la=[0];for(let q=1;q<m;q++)la.push(la[q-1]+Math.hypot(pts[q][0]-pts[q-1][0],pts[q][1]-pts[q-1][1]));/* quer: Steinlagen liegen waagerecht */for(let i=0;i<=n;i++){const k=i%n;for(let q=0;q<m;q++){const p=pk(k,r(k)-s*pts[q][0]);pos.push(p[0],S.h[k]+pts[q][1],-p[1]);quer?uv.push(i*S.ds/vm,la[q]/vm):uv.push(q/(m-1),i*S.ds/vm)}}for(let i=0;i<n;i++)if(!(S.offen&&i==n-1)&&(!maske||maske(i)))for(let q=0;q<m-1;q++){const o=i*m+q;s>0?ix.push(o,o+m,o+1,o+1,o+m,o+m+1):ix.push(o,o+1,o+m,o+1,o+m+1,o+m)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,mat);o.castShadow=modern;o.receiveShadow=true;o.frustumCulled=false;W.add(o);return o}
 // volle Stufe: Oberflächen mit Relief und Glanz, sparsame Stufe: einfacher Lack
 const voll=o=>{for(const k in o)if(o[k]===undefined)delete o[k];return o};
 const PB=({normalMap,roughnessMap,metalnessMap,envMapIntensity=1,roughness=.9,metalness=0,normalScale,...o},immer)=>modern||immer?new T.MeshStandardMaterial({side:T.DoubleSide,roughness,metalness,envMapIntensity,...(modern?voll({normalMap,roughnessMap,metalnessMap}):{}),...(modern&&normalScale?{normalScale:new T.Vector2(normalScale,normalScale)}:{}),...o}):new T.MeshLambertMaterial({side:T.DoubleSide,...o});
 const L=(o)=>new T.MeshLambertMaterial({side:T.DoubleSide,...o}),PO=(k)=>({polygonOffset:true,polygonOffsetFactor:-k,polygonOffsetUnits:-k*2});
 const wl=i=>S.wl[i],wr=i=>-S.wr[i],rl=i=>S.rl[i],rr=i=>-S.rr[i];
 const kurve=(i,w=5,g=.0045)=>{let m=0;for(let q=-w;q<=w;q++){const k=S.k[((i+q)%n+n)%n];if(Math.abs(k)>Math.abs(m))m=k}return Math.abs(m)>g?m:0};
 // Asphalt mit Körnung, Rissen, Gummiabrieb und Bremsspuren
 const AS=asphalt(modern),asph=AS.map;
 const SP=S.land?spurig:m=>m,tro=SP(makro(PB({...AS,roughness:1,envMapIntensity:.6,color:modern?(S.land?new T.Color(1.10,1.05,.985):new T.Color(0xf4f0ea)):new T.Color(1.55,1.52,1.48),normalScale:.9,...PO(2)}),{s:1/46,st:.42,bruch:.63}));W.userData.strasse.push({mesh:band(wl,wr,.03,.03,6.5,tro,{um:2}),trocken:tro,baue:()=>SP(makro(PB({...AS,roughness:.9,envMapIntensity:1.1,color:0xf4f0ea,normalScale:.55,...PO(2)},true),{s:1/46,st:.42,bruch:.63}))});
 const spur=gummi();if(!S.land)band(i=>S.e[i]+1.95,i=>S.e[i]-1.95,.034,.034,11,L({map:spur,transparent:true,depthWrite:false,...PO(3)}));
 const bs=bremsspur(),bremst=i=>{for(let q=0;q<7;q++)if(S.v[(i+q)%n]-S.v[(i+q+1)%n]>.45*S.ds/5)return true;return false};if(!S.land)band(i=>S.e[i]+2.1,i=>S.e[i]-1.9,.036,.036,17,L({map:bs,transparent:true,depthWrite:false,...PO(3.5)}),{maske:bremst});
 const fb=farbband(),weiss=L({map:fb,color:0xf4f3ee,transparent:true,depthWrite:false,...PO(4)});const aus=i=>!S.land||!S.namen.some(q=>i>=q[0]+3&&i<q[1]-3);/* im Ort gibt es Bordsteine statt Randlinien */band(i=>wl(i)-.12,i=>wl(i)-.36,.036,.036,2.2,weiss,{maske:aus});band(i=>wr(i)+.36,i=>wr(i)+.12,.036,.036,2.2,weiss,{maske:aus});
 // Startplätze
 {const pos=[],uv=[],ix=[],Q=(i,e,x0,x1,z0,z1)=>{const p=S.punkt(((i%n)+n)%n,0,e),c=Math.cos(p[2]),s=Math.sin(p[2]),h=S.h[((i%n)+n)%n]+.037,o=pos.length/3;for(const[x,z]of[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){pos.push(p[0]+c*x-s*z,h,-(p[1]+s*x+c*z));uv.push(x*.8+i,z*.8)}ix.push(o,o+1,o+2,o,o+2,o+3)};
  for(let k=0;k<12;k++){const i=(S.start||0)-3-k*2,e=k%2?-2.6:2.6,g=S.eng?3.1:2.95;if(Math.abs(e)+1.3>Math.min(S.wl[((i%n)+n)%n],S.wr[((i%n)+n)%n]))continue;Q(i,e,g-.16,g,-1.3,1.3);Q(i,e,g-1.1,g-.16,-1.3,-1.16);Q(i,e,g-1.1,g-.16,1.16,1.3)}
  // Startplätze für die Rückfahrt
  if(S.land)for(let k=0;k<12;k++){const i=S.zielI+5+k*2,e=k%2?2.6:-2.6,g=-2.95;if(i>n-2)break;Q(i,e,g,g+.16,-1.3,1.3);Q(i,e,g+.16,g+1.1,-1.3,-1.16);Q(i,e,g+.16,g+1.1,1.16,1.3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,weiss);m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=1;W.add(m)}
 // Randsteine rot-weiß
 const CU=curb(),kpr=t=>.028*Math.sin(Math.PI*t),kma=PB({...CU,normalScale:.9,...PO(4)});
 const im=i=>S.tunnel&&i>=S.tunnel[0]&&i<S.tunnel[1],mk=i=>!S.land&&!!kurve(i)&&!im(i);band(i=>wl(i)+1.15,i=>wl(i),.09,.035,3,kma,{maske:mk,stufen:4,prof:kpr});band(i=>wr(i),i=>wr(i)-1.15,.035,.09,3,kma,{maske:mk,stufen:4,prof:kpr});
 // Leitplanken, Reifenstapel, Banden
 const stahl=scharf(256,256,(g,w,h)=>{korn(g,w,h,176,181,186,20);for(let i=0;i<26;i++){g.fillStyle=`rgba(${60+zu()*50|0},${58+zu()*40|0},52,${.05+zu()*.12})`;g.fillRect(zu()*w,zu()*h,4+zu()*40,2+zu()*50)}g.fillStyle='rgba(30,34,38,.75)';g.fillRect(0,0,w,1.5);for(const x of[.2,.8])for(const y of[7,17]){g.fillStyle='rgba(40,44,48,.9)';g.beginPath();g.arc(x*w,y,3.2,0,7);g.fill();g.fillStyle='#c8cdd2';g.beginPath();g.arc(x*w-.6,y-.6,2,0,7);g.fill()}});
 const reif=bildtex(128,128,(g,w,h)=>{g.fillStyle='#17181a';g.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=0;c<2;c++){const v=g.createLinearGradient(0,c*64,0,c*64+64);v.addColorStop(0,'#0c0d0e');v.addColorStop(.5,'#3c3e42');v.addColorStop(1,'#0c0d0e');g.fillStyle=v;g.fillRect(r*32+2,c*64,28,64)}g.fillStyle='#d9d7d0';g.fillRect(98,0,28,64);g.fillStyle='#bb1a1f';g.fillRect(98,64,28,64)});
 const banner=bildtex(1024,640,(g,w,h)=>{const F=[['#b5141a','#fff','ROBIN RACING'],['#f2f2ee','#111','FELIX MOTORSPORT'],['#101114','#ff3b8d','V12  5,0 LITER'],['#0f4f8f','#fff',S.eng?'CÔTE D’AZUR':S.land?'WETTERAU':S.park?'GRAN PREMIO':'GRÜNE HÖLLE'],['#f2c414','#111','TEAM TOTENKOPF']],b=h/5;F.forEach((f,i)=>{g.fillStyle=f[0];g.fillRect(0,i*b,w,b);g.fillStyle=f[1];g.font='700 92px Barlow, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(f[2],w/2,i*b+b/2+5,w-60);const v=g.createLinearGradient(0,i*b,0,i*b+b);v.addColorStop(0,'rgba(255,255,255,.10)');v.addColorStop(.2,'rgba(255,255,255,0)');v.addColorStop(1,'rgba(0,0,0,.22)');g.fillStyle=v;g.fillRect(0,i*b,w,b);g.fillStyle='rgba(0,0,0,.35)';for(const x of[0,.25,.5,.75])g.fillRect(x*w,i*b,2,b)});for(let i=0;i<500;i++){g.fillStyle=`rgba(${zu()*60|0},${zu()*50|0},30,.07)`;g.fillRect(zu()*w,zu()*h,2+zu()*30,1+zu()*3)}});
 const st=PB({map:stahl,roughness:.42,metalness:.72,color:0xd4d8dc},true),re=L({map:reif}),decke=L({color:0x26282b});
 const WP=(modern?[[0,0],[.045,.022],[.082,.055],[.082,.085],[.035,.125],[.022,.155],[.035,.185],[.082,.225],[.082,.255],[.045,.288],[0,.31]]:[[0,0],[.08,.06],[.02,.155],[.08,.25],[0,.31]]);
 const TW=[];for(let j=0;j<4;j++)for(const[a,b]of modern?[[.50,.01],[.585,.06],[.615,.14],[.585,.22],[.50,.27]]:[[.50,.01],[.61,.14],[.50,.27]])TW.push([a,j*.28+b]);
 if(!S.land)for(const[s,r]of[[1,rl],[-1,rr]]){for(const y of[.34,.69])profil(r,s,WP.map(q=>[q[0],q[1]+y]),st,{vm:4});const ma=i=>{const k=kurve(i,7,.007);return k&&s*k<0&&!im(i)};profil(r,s,TW,re,{vm:1.2,maske:ma});band(i=>r(i)-s*.02,i=>r(i)-s*.56,1.115,1.115,4,decke,{maske:ma})}
 // Pfosten der Leitplanken
 if(!S.land){const O=[],M=new T.Matrix4(),Q=new T.Quaternion(),U=new T.Vector3(0,1,0),sp=Math.max(1,Math.round(4/S.ds));for(const[s,r]of[[1,rl],[-1,rr]])for(let i=0;i<n;i+=sp){const p=S.punkt(i,0,r(i)+s*.075);O.push(M.clone().compose(new T.Vector3(p[0],S.h[i]+.42,-p[1]),Q.setFromAxisAngle(U,p[2]),new T.Vector3(.09,1.22,.14)))}const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),PB({color:0x8d9398,roughness:.5,metalness:.6},true),O.length);O.forEach((q,i)=>m.setMatrixAt(i,q));m.frustumCulled=false;m.castShadow=modern;W.add(m)}
 // Banner einzeln, damit die Schrift richtig herum steht
 const bmat=new T.MeshLambertMaterial({map:banner,side:T.DoubleSide}),leu=(m,k)=>{m.userData.leucht=k;return m},bg=[],kasten=new T.Object3D();
 const gerade=(i,l=7)=>{for(let q=0;q<=l;q++)if(Math.abs(S.k[(i+q)%n])>.0016)return false;return true};
 {const pos=[],uv=[],ix=[];let c=0;for(const[s,r]of[[1,rl],[-1,rr]])for(let i=0;i<n;i+=2)if(!im(i)&&gerade(i,2)&&(S.land?i>S.zielI-24&&i<S.zielI-3:i<60||i>n-70||hash(i>>4,s+5)>.45)){const a=pk(i,r(i)+s*.35),b=pk((i+2)%n,r((i+2)%n)+s*.35),ha=S.h[i]+1.0,hb=S.h[(i+2)%n]+1.0,f=(i>>3)%5,o=pos.length/3;
   // von der Strecke aus gelesen: links läuft in Fahrtrichtung, rechts dagegen
   pos.push(a[0],ha,-a[1],b[0],hb,-b[1],b[0],hb+1.15,-b[1],a[0],ha+1.15,-a[1]);const q=s>0?[0,1]:[1,0],v0=1-(f+1)/5+.004,v1=1-f/5-.004;uv.push(q[0],v0,q[1],v0,q[1],v1,q[0],v1);ix.push(o,o+1,o+2,o,o+2,o+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,bmat);m.frustumCulled=false;m.castShadow=modern;m.receiveShadow=true;W.add(m)}
 const frei=[],ecke=(i,e)=>{i=((i%n)+n)%n;const p=S.punkt(i,0,e);return{x:p[0],y:p[1],psi:p[2],h:S.h[i]}};
 const publ=publikum(),pm=new T.MeshLambertMaterial({map:publ,side:T.DoubleSide,alphaTest:.5}),beton=PB({map:scharf(256,256,(g,w,h)=>{korn(g,w,h,164,163,158,22);for(let i=0;i<40;i++){g.fillStyle=`rgba(50,46,40,${zu()*.09})`;g.fillRect(zu()*w,0,1+zu()*7,h*zu())}}),roughness:.9}),blech=PB({map:scharf(256,256,(g,w,h)=>{for(let i=0;i<16;i++){const v=g.createLinearGradient(i*16,0,i*16+16,0);v.addColorStop(0,'#b9bec3');v.addColorStop(.35,'#e6e9eb');v.addColorStop(.5,'#9da3a9');v.addColorStop(1,'#c3c8cc');g.fillStyle=v;g.fillRect(i*16,0,16,h)}},3,6),roughness:.5,metalness:.3});
 const sitz=L({color:0x4a525c});
 const maschen=scharf(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(120,127,133,.95)';g.lineWidth=1.1;for(let i=-8;i<=16;i++){g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16+w,h);g.moveTo(i*16,0);g.lineTo(i*16-w,h);g.stroke()}g.fillStyle='#7b8288';g.fillRect(0,0,w,3)}),zm=new T.MeshLambertMaterial({map:maschen,transparent:true,depthWrite:false,side:T.DoubleSide});
 const kg=new T.BoxGeometry(1,1,1),box=(gr,x,y,z,a,b,c,m)=>{const o=new T.Mesh(kg,m);o.position.set(x,y,z);o.scale.set(a,b,c);o.castShadow=o.receiveShadow=true;gr.add(o);return o};
 const grau=L({color:0x8f959b}),dun=L({color:0x2d3136}),hell=L({color:0xe4e6e6}),rot=L({color:0xb5141a});
 function setze(p,dreh=0){const g=new T.Group();g.position.set(p.x,p.h,-p.y);g.rotation.y=p.psi+dreh;W.add(g);frei.push([p.x,p.y]);return g} // lokal +X = Fahrtrichtung, -Z = links
 function tribuene(i,s,len=46){const p=ecke(i,s*((s>0?S.rl:S.rr)[((i%n)+n)%n]+5)),g=setze(p),z=-s;
  // Betonstufen und in jeder Reihe ein Streifen Publikum
  for(let r=0;r<13;r++){const y=1.62+r*.715,q=z*(.35+r*1.14);box(g,0,y-.6,q+z*.57,len,1.2,1.14,sitz);const pl=new T.PlaneGeometry(len,1.2),u=pl.attributes.uv,o=zu(),v=zu()*4|0;for(let k=0;k<4;k++)u.setXY(k,o+u.getX(k)*len/23,(v+u.getY(k))/4);const m=new T.Mesh(pl,pm);m.position.set(0,y+.56,q+z*.62);m.rotation.y=s>0?0:Math.PI;m.receiveShadow=true;g.add(m)}
  box(g,0,.75,z*.1,len,2.5,.3,beton);box(g,0,2.45,z*.1,len,.06,.06,dun);box(g,0,2.2,z*.1,len,.05,.05,dun);box(g,0,5.4,z*15.4,len,12.9,.4,beton);for(const q of[-1,1])box(g,q*(len/2+.15),3.4,z*8,.3,7,15,beton);
  const d=box(g,0,14.9,z*8,len+3,.22,18,blech);d.rotation.x=z*.07;box(g,0,14.35,z*-.7,len+3,1.0,.3,hell);for(let q=-3;q<=3;q++){const x=q*len/6.6;box(g,x,10,z*15,.4,10,.4,dun);const t=box(g,x,14.2,z*8,.28,.5,17,dun);t.rotation.x=z*.07;const h=box(g,x,12.4,z*11.8,.2,.2,8,dun);h.rotation.x=z*-.55}
  if(!S.eng){const f=new T.Mesh(new T.PlaneGeometry(len,3.4),zm);f.geometry.attributes.uv.array.forEach((v,k,a)=>{a[k]=v*(k%2?3:len/1.1)});f.position.set(0,2.5,z*-3.6);f.renderOrder=3;g.add(f);for(let q=0;q<=8;q++)box(g,-len/2+q*len/8,2.3,z*-3.55,.09,3.9,.09,dun)}}
 // Start und Ziel
 {const i0=(S.start||0)+2,p=ecke(i0,0),g=setze(p),wL=S.rl[i0]+1.4,wR=S.rr[i0]+1.4,schild=txt=>bildtex(2048,128,(g,w,h)=>{g.fillStyle='#0d0e10';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='700 96px Barlow, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+6);for(let i=0;i<8;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#fff':'#111';g.fillRect(i*32,j*32,32,32);g.fillRect(w-256+i*32,j*32,32,32)}}),sch=schild(S.titel||'NÜRBURGRING'),sch2=S.land?schild('ZIEL  RANSTADT'):sch;
  for(const z of[-wL,wR])box(g,0,3.6,z,.8,7.6,.8,dun);const b=wL+wR,m=(wR-wL)/2;box(g,0,7.4,m,1.0,2.0,b,dun);for(const s of[-1,1]){const q=new T.Mesh(new T.PlaneGeometry(b,1.7),new T.MeshBasicMaterial({map:s>0?sch2:sch}));q.position.set(s*.52,7.4,m);q.rotation.y=s*Math.PI/2;g.add(q)}
  const zl=bildtex(256,32,(g)=>{for(let i=0;i<32;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#f4f4f0':'#141414';g.fillRect(i*8,j*8,8,8)}}),a=wl(i0),c=wr(i0),q=new T.Mesh(new T.PlaneGeometry(1.6,a-c),L({map:zl,...PO(6)}));zl.rotation=Math.PI/2;q.rotation.x=-Math.PI/2;q.position.set(-6,.045,-(a+c)/2);q.receiveShadow=true;g.add(q);
  const am=[];for(let i=0;i<5;i++){box(g,-.56,5.5,-3.2+i*1.6,.35,1.25,1.25,dun);const l=new T.Mesh(new T.CircleGeometry(.44,24),new T.MeshBasicMaterial({color:0x2a0505}));l.position.set(-.75,5.5,-3.2+i*1.6);l.rotation.y=-Math.PI/2;g.add(l);am.push(l.material)}
  W.userData.ampel=k=>am.forEach((m,i)=>m.color.set(i<k?0xff1a12:0x2a0505))}
 W.userData.folge=p=>{kuppel.position.set(p.x,p.y-20,p.z)};W.userData.sonne=sonne;
 return{leu,PB,profil,beton,W,n,pk,band,L,PO,wl,wr,rl,rr,kurve,gerade,ecke,setze,tribuene,box,frei,grau,dun,hell,rot,sonne,kuppel,asph,im,stahl:st}}
export async function baueWelt(S,modern,R){
 const{leu,PB,beton,W,n,pk,band,L,PO,wl,wr,rl,rr,kurve,gerade,ecke,setze,tribuene,box,frei,grau,dun,hell,rot}=basis(S,modern,R);
 // Gras
 const gt2=gras(modern),GM=makro(L({map:gt2}),{s:1/38,st:.5,bruch:.37});
 band(i=>rl(i)+Math.min(13,rl(i)*.45),i=>rl(i)+.2,-2.6,-.05,7,GM,{um:2,stufen:2});band(i=>rr(i)-.2,i=>rr(i)-Math.min(13,-rr(i)*.45),-.05,-2.6,7,GM,{um:2,stufen:2});
 band(i=>rl(i)+.3,i=>wl(i)-.5,-.03,-.03,7,GM,{um:2.2});band(i=>wr(i)+.5,i=>rr(i)-.3,-.03,-.03,7,GM,{um:2.2});
 // Kiesbetten
 const KI=kiesbild(modern),kma=makro(PB({...KI,normalScale:1,...PO(1)}),{s:1/30,st:.3});
 const auslauf=(s)=>i=>{const k=kurve(i,9);return k&&s*k<0&&(s>0?S.rl[i]-S.wl[i]:S.rr[i]-S.wr[i])>9};
 band(i=>Math.max(rl(i)-1.6,wl(i)+4.6),i=>wl(i)+4.5,0,0,3.2,kma,{maske:auslauf(1),um:4});band(i=>wr(i)-4.5,i=>Math.min(rr(i)+1.6,wr(i)-4.6),0,0,3.2,kma,{maske:auslauf(-1),um:4});
 await atem(0.333);
 // ---- Gelände
 const gx0=-2300,gx1=1850,gy0=-2500,gy1=2100,st0=18,nx=Math.ceil((gx1-gx0)/st0),ny=Math.ceil((gy1-gy0)/st0),burg=[345,1075];
 const nah=(x,y)=>{let d=1e18,b=0;for(let i=0;i<n;i+=3){const q=(S.x[i]-x)**2+(S.y[i]-y)**2;if(q<d){d=q;b=i}}return[Math.sqrt(d),b]};
 const grob=[];for(let i=0;i<n;i+=8)grob.push([S.x[i],S.y[i],S.h[i]]);
 function gel(x,y){const[d,b]=nah(x,y);let s=0,w=0;for(const g of grob){const q=1/((((x-g[0])**2+(y-g[1])**2)/400+1)**2);s+=q*g[2];w+=q}
  const f=sst(60,700,d),bd=Math.hypot(x-burg[0],y-burg[1]);return[s/w-1.25+f*((fbm(x/620+5,y/620+3,4)-.47)*150)+sst(25,130,d)*(fbm(x/90,y/90,2)-.35)*5+88*Math.exp(-((bd/250)**2))*sst(200,480,d),d,b]}
 const hh=new Float32Array((nx+1)*(ny+1)),dd=new Float32Array(hh.length);
 {const pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=gx0+i*st0,y=gy0+j*st0,[h,d]=gel(x,y);hh[j*(nx+1)+i]=h;dd[j*(nx+1)+i]=d;pos.push(x,h,-y);uv.push(x/7,y/7);const v=fbm(x/160,y/160,3),wd=sst(.42,.55,fbm(x/230+40,y/230,3))*sst(35,90,d);const a=[.78+.5*v,.86+.36*v,.72+.4*v];col.push(a[0]*(1-.42*wd),a[1]*(1-.34*wd),a[2]*(1-.35*wd));if(i<nx&&j<ny){const o=j*(nx+1)+i;ix.push(o,o+1,o+nx+2,o,o+nx+2,o+nx+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,makro(new T.MeshLambertMaterial({map:gt2,vertexColors:true}),{s:1/110,st:.55,bruch:.37}));m.receiveShadow=true;W.add(m)}
 const hoehe=(x,y)=>{const a=kl((x-gx0)/st0,0,nx-.001),b=kl((y-gy0)/st0,0,ny-.001),i=a|0,j=b|0,u=a-i,v=b-j,o=j*(nx+1)+i;return(hh[o]*(1-u)+hh[o+1]*u)*(1-v)+(hh[o+nx+1]*(1-u)+hh[o+nx+2]*u)*v};
 // Ferne Eifelhügel
 for(const[r,hb,c]of[[2500,70,0x6f8a7a],[3050,125,0x93a9b4]]){const pos=[],ix=[],m=160;for(let i=0;i<=m;i++){const a=i/m*Math.PI*2,q=560+hb*(.35+1.3*fbm(Math.cos(a)*3.4+r,Math.sin(a)*3.4+7,4));pos.push(Math.cos(a)*r-200,380,Math.sin(a)*r+250,Math.cos(a)*r-200,q,Math.sin(a)*r+250);if(i<m){const o=i*2;ix.push(o,o+2,o+1,o+1,o+2,o+3)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);const x=new T.Mesh(g,dunkel(new T.MeshBasicMaterial({color:c,side:T.DoubleSide,fog:false,toneMapped:false})));x.renderOrder=-9;x.material.depthWrite=false;W.add(x)}
 for(const i of[-46,-36,-26,-16,-6,4,14,24])tribuene(i,1);tribuene(74,1,38);tribuene(452,1,44);tribuene(878,1,34);tribuene(330,1,40);tribuene(560,1,40);tribuene(152,-1,40);
 // Boxengasse und Boxengebäude innen
 {const tor=scharf(1024,128,(g,w,h)=>{g.fillStyle='#d6d9da';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle='#15171a';g.fillRect(i*128+10,34,108,94);g.fillStyle=['#b5141a','#e8b21a','#1a5c9c','#d6418c'][i%4];g.fillRect(i*128+10,16,108,14);g.fillStyle='#f4f4f0';g.font='700 13px Arial';g.fillText('BOX '+(i+1),i*128+42,28);g.fillStyle='rgba(255,240,200,.35)';g.fillRect(i*128+20,42,88,8)}},4,1),fen=scharf(512,64,(g,w,h)=>{g.fillStyle='#cfd3d5';g.fillRect(0,0,w,h);for(let i=0;i<16;i++){const v=g.createLinearGradient(0,8,0,56);v.addColorStop(0,'#86a8c0');v.addColorStop(1,'#27323b');g.fillStyle=v;g.fillRect(i*32+2,8,28,48)}},6,1);
  const p=ecke(-10,-(S.rr[n-10]+26)),g=setze(p);frei.push([ecke(-35,-60).x,ecke(-35,-60).y],[ecke(15,-60).x,ecke(15,-60).y]);const lg=250;
  const as=box(g,0,-.35,-3,lg+40,.8,42,L({color:0x5d6063}));const f=(y,h,m,z)=>{const o=new T.Mesh(new T.PlaneGeometry(lg,h),m);o.position.set(0,y,z);o.rotation.y=Math.PI;g.add(o)};
  box(g,0,2.6,8,lg,5.2,14,hell);f(2.6,5.2,leu(PB({...fassade(tor,1.2)}),.35),.96);box(g,0,7.4,9,lg,4.2,12,hell);f(7.4,3.6,leu(PB({...fassade(fen,1.2)}),.8),2.96);box(g,0,9.9,7.5,lg+4,.5,17,hell);box(g,-lg/2+12,16,9,13,14,13,hell);const t=new T.Mesh(new T.PlaneGeometry(13,5),L({map:fen}));t.position.set(-lg/2+12,20,2.45);t.rotation.y=Math.PI;g.add(t)
  for(let i=0;i<7;i++){const c=box(g,-95+i*31,1.6,-4,8+zu()*5,3,2.6,[rot,hell,dun,L({color:0x1a5c9c})][i%4]);}}
 // Die Nürburg auf ihrem Berg
 {const h=hoehe(...burg),g=new T.Group();g.position.set(burg[0],h-2,-burg[1]);W.add(g);const stein=bildtex(256,256,(g,w,h)=>{korn(g,w,h,122,114,102,36);g.strokeStyle='rgba(50,45,40,.5)';for(let y=0;y<h;y+=12)for(let x=(y/12%2)*11;x<w;x+=22)g.strokeRect(x,y,22,12)},5,4),m=L({map:stein});
  const z=(x,y,r,h)=>{const o=new T.Mesh(new T.CylinderGeometry(r*.94,r,h,24),m);o.position.set(x,h/2,y);g.add(o);for(let i=0;i<10;i++){const a=i/10*6.283;box(g,x+Math.cos(a)*r*.86,h+.8,y+Math.sin(a)*r*.86,1.5,1.7,1.5,m)}};z(0,0,7.5,34);z(-26,14,4.5,17);z(24,16,4.5,14);z(20,-20,4.5,16);z(-24,-16,4,12);
  box(g,0,5,17,50,11,2,m);box(g,23,4.5,-2,2,10,36,m);box(g,-26,4.5,-2,2,10,30,m);box(g,-2,4.5,-19,44,9,2,m)}
 await atem(0.667);
 // ---- Wald
 const baeume=[],ziel=modern?11500:5500;let c=0;
 for(let q=0;q<90000&&c<ziel;q++){const i=zu()*n|0,far=zu(),e=(zu()<.5?-1:1)*(14+far*far*620),p=S.punkt(i,0,e);const[d,b]=nah(p[0],p[1]);if(d<Math.max(S.rl[b],S.rr[b])+11)continue;const wd=fbm(p[0]/230+40,p[1]/230,3);if(wd<.44&&zu()>.05)continue;if(d<55&&zu()>.6)continue;if(frei.some(f=>Math.hypot(f[0]-p[0],f[1]-p[1])<48))continue;
  if((i<75||i>n-85)&&Math.abs(e)<95)continue;const art=fbm(p[0]/150,p[1]/150+30,2)+zu()*.3>.5?0:1,h=art?9+zu()*7:13+zu()*12,v=.78+zu()*.5;baeume.push({x:p[0],y:hoehe(p[0],p[1])-.35,z:-p[1],h,art,f:[v*(.95+zu()*.22),v,v*.9]});c++}
 const wf=wald(W,R,baeume,modern);let gf=null;
 // Grasbüschel zwischen Curb und Leitplanke
 if(modern){const A=[];for(let i=0;i<n;i+=8){const l=[];for(const s of[1,-1]){const ki=auslauf(s);for(let k=0;k<720;k++){const j=(i+zu()*8)|0,f=zu(),q=j%n,a=(s>0?S.wl:S.wr)[q]+(kurve(q)?1.35:.45),b=(s>0?S.rl:S.rr)[q]-.35,e=a+Math.pow(zu(),.8)*(b-a);if(b-a<.8||(ki(q)&&e>a+2.9&&e<b-1.0))continue;const p=S.punkt(q,f,s*e);l.push([p[0],S.at(S.h,q,f)-.05,-p[1]])}}A.push(l)}gf=bueschel(W,A)}
 W.userData.winter=a=>{wf.winter(a);gf?.winter(a)};buendel(W);const alt=W.userData.folge;W.userData.folge=p=>{alt(p);wf(p);gf?.(p)};const sp=W.userData.sparsam;W.userData.sparsam=()=>{sp();gf?.aus();gf=null};
 W.userData.hoehe=hoehe;
 return W}
