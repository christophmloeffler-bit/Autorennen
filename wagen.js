// Die Modelle der Gegner laden und fahrbereit machen (Aufbau federt, Räder drehen und lenken)
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const DATEI=[null,'rivale.json','claus.json','yvi.json','oc.json','anna.json','tina.json'],fertig=[];
// Geburtstage [Tag, Monat]: Felix, Robin, Claus, Yvi, O.C., Anna, Tina. Nur an diesem Tag trägt das Auto eine rote Schleife (Yvis rotes Cabrio eine weiße).
const GEBURTSTAG=[[10,2],[7,5],[26,12],[12,7],[9,1],[6,1],[19,7]];
function schmuecke(id,scene){const h=new Date(),[t,m]=GEBURTSTAG[id]||[];if(h.getDate()!=t||h.getMonth()+1!=m||scene.getObjectByName('Schleife'))return scene;
 try{const g=new T.Group();g.name='Schleife';const rot=new T.MeshStandardMaterial({name:'Schleifenband',color:id==3?0xf3efe6:0xd0061c,roughness:.32,metalness:.08,side:T.DoubleSide,fog:false,envMapIntensity:1.1});
 scene.updateMatrixWorld(true);const inv=scene.matrixWorld.clone().invert(),ziele=[];scene.traverse(o=>{if(!o.isMesh||/Deko/.test(o.material.name))return;for(let p=o;p;p=p.parent)if(/^Rad_/.test(p.name))return;ziele.push(o)});
 const ray=new T.Raycaster(),trifft=(o,d)=>{ray.set(o.clone().applyMatrix4(scene.matrixWorld),d.clone().transformDirection(scene.matrixWorld));const alt=ziele.map(z=>z.material.side);ziele.forEach(z=>z.material.side=T.DoubleSide);const q=ray.intersectObjects(ziele,false)[0];ziele.forEach((z,i)=>z.material.side=alt[i]);return q&&q.point.clone().applyMatrix4(inv)};
 const runter=new T.Vector3(0,-1,0),B=new T.Box3().setFromObject(scene).applyMatrix4(inv),oben=(x,z)=>trifft(new T.Vector3(x,B.max.y+1,z),runter);
 // höchste Stelle des Dachs, Spoiler ausgenommen
 let hx=0,hy=-1;for(let x=B.min.x*.45;x<=B.max.x*.45;x+=.06){const p=oben(x,0);if(p&&p.y>hy+.004){hy=p.y;hx=x}}
 // straff gespanntes Band: konvexe Hülle über den getroffenen Punkten
 const huelle=q=>{const o=[];for(const p of q){while(o.length>1){const a=o[o.length-2],b=o[o.length-1];if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>=0)o.pop();else break}o.push(p)}return o};
 const band=(pkt,quer,name)=>{const p=[],u=[],q=[],b=.085;pkt.forEach((v,i)=>{const a=pkt[Math.max(0,i-1)],c=pkt[Math.min(pkt.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=-(c[1]-a[1])/l*.014,ny=(c[0]-a[0])/l*.014;for(const s of[-b,b])quer?p.push(hx+s,v[1]+ny,v[0]+nx):p.push(v[0]+nx,v[1]+ny,s);if(i){const k=i*2;q.push(k-2,k,k-1,k-1,k,k+1)}});const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setIndex(q);e.computeVertexNormals();const o=new T.Mesh(e,rot);o.name=name;g.add(o)};
 const qs=[],W_=B.max.z+.6;for(let z=-B.max.z;z<=B.max.z;z+=.04){const p=oben(hx,z);p&&p.y>.35&&qs.push([z,p.y])}for(const s of[-1,1])for(let y=.42;y<hy;y+=.06){const p=trifft(new T.Vector3(hx,y,s*W_),new T.Vector3(0,0,-s));p&&qs.push([p.z,y])}
 qs.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const hq=huelle(qs),um=[];{const l=hq[0],r=hq[hq.length-1];if(l[1]>.45)um.push([l[0]-.005,.40]);um.push(...hq);if(r[1]>.45)um.push([r[0]+.005,.40])}band(um,true,'Band_quer');
 const ls=[];for(let x=B.min.x;x<=B.max.x;x+=.05){const p=oben(x,0);p&&p.y>.3&&ls.push([p.x,p.y])}band(huelle(ls),false,'Band_laengs');
 // Schleife: zwei Schlaufen, Knoten, zwei Enden
 const s=new T.Group();s.position.set(hx,hy+.02,0);s.rotation.set(0,.42,-.42);s.scale.setScalar(1.1);g.add(s);
 const streifen=(f,n,b)=>{const p=[],q=[];for(let i=0;i<=n;i++){const[x,y,z,w=1,k=0]=f(i/n);for(const o of[-1,1])p.push(x+o*b*w,y+o*k,z);if(i){const k_=i*2;q.push(k_-2,k_,k_-1,k_-1,k_,k_+1)}}const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setIndex(q);e.computeVertexNormals();s.add(new T.Mesh(e,rot))};
 for(const v of[-1,1]){for(const[gr,hb,xo]of[[1,1,0],[.72,1.25,.10]])streifen(t=>{const r=Math.sin(t*Math.PI),e=Math.sin(t*2*Math.PI);return[xo*r,.10+(.25*r+.20*e)*hb*gr,v*.66*gr*Math.pow(r,.8),.6+.6*r]},44,.15);
  streifen(t=>[.10+.34*t,.08+.12*Math.sin(t*Math.PI)-.05*t,v*(.03+.50*t),.8+.3*t,.03*Math.sin(t*9)],18,.12)}
 const k=new T.Mesh(new T.SphereGeometry(.12,20,14),rot);k.scale.set(1.45,.95,.95);k.position.y=.12;s.add(k);scene.add(g)}catch(e){console.warn('Schleife',e)}return scene}
// Verdeck des Roadsters: bei Regen geschlossen, sonst zurückgeklappt
export const verdeck=(o,zu)=>dachstand(o,zu?0:1);
// Dach öffnen, t von 0 (zu) bis 1 (offen). O.C.s Stoffdach wechselt einfach. Tinas Klappdach bewegt sich: Scheiben herunter,
// Heckklappe auf, die zwei Dachteile (A vorn, B hinten) falten sich nach hinten in den Kofferraum, Klappe zu.
const sanft=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},DM=new T.Matrix4(),DR=new T.Matrix4(),DV=new T.Matrix4();
export function dachstand(o,t){if(!o)return;const L=o.userData.dach??=(()=>{const l=[];o.traverse(q=>{if(/^(Verdeck|Dach)_/.test(q.name)){l.push(q.name)}});return l.length?l:0})();if(!L)return;
 const f=sanft(0,.16,t),k=sanft(.08,.32,t)-sanft(.80,1,t),w=-2.5*sanft(.26,.70,t),s=-.30*sanft(.66,.84,t),P=[1.10,.87],H=[.485,1.205],hx=H[0]-P[0],hy=H[1]-P[1],nx=P[0]+hx*Math.cos(w)-hy*Math.sin(w),ny=P[1]+hx*Math.sin(w)+hy*Math.cos(w);
 o.traverse(q=>{const n=q.name;if(n=='Verdeck_zu')q.visible=t<.5;else if(n=='Verdeck_auf')q.visible=t>=.5;else if(/^Dach_[A-D]$/.test(n)){
  if(!q.userData.b){q.updateMatrix();q.userData.b=q.matrix.toArray();q.matrixAutoUpdate=false}else q.matrixAutoUpdate=false;
  const um=(x,y,a,zx,zy)=>DM.makeTranslation(zx,zy,0).multiply(DR.makeRotationZ(a)).multiply(DV.makeTranslation(-x,-y,0));
  if(n=='Dach_A')um(H[0],H[1],-.06*sanft(.3,.6,t),nx,ny+s+.05*sanft(.3,.7,t));else if(n=='Dach_B')um(P[0],P[1],w,P[0],P[1]+s);else if(n=='Dach_C')um(1.80,.88,-1.85*k,1.80,.88+.02*k);else DM.makeTranslation(0,-.36*f,0);
  q.matrix.fromArray(q.userData.b).premultiply(DM);q.matrixWorldNeedsUpdate=true;q.visible=n=='Dach_C'||(n=='Dach_D'?t<.17:t<.985)}})}
// Fahrerinnen und Fahrer der offenen Autos (fahrer.json). HALS: Drehpunkt des Kopfes je Auto
const HALS={3:[.33,1.06,.33],4:[.49,1.02,.32],6:[.447,.92,.33]};let leuteDa=null;
const holeLeute=()=>leuteDa??=fetch('fahrer.json').then(r=>r.json()).then(j=>new GLTFLoader().parseAsync(Uint8Array.from(atob(j[0]),c=>c.charCodeAt(0)).buffer,'')).then(g=>{g.scene.traverse(o=>{if(o.isMesh)o.material.fog=false});return g.scene}).catch(e=>{console.warn('Fahrer',e);leuteDa=null;return null});
// Kopf drehen (a: nach links/rechts, b: Nicken). Gibt false zurück, wenn niemand im Auto sitzt
export function kopfDrehen(o,a,b=0){const u=o.userData;if(u.kopf===undefined)u.kopf=[3,4,6].find(i=>o.getObjectByName('Kopf_'+i))??0;if(!u.kopf)return false;const q=o.getObjectByName('Kopf_'+u.kopf),[x,y,z]=HALS[u.kopf];if(!q.userData.b){q.updateMatrix();q.userData.b=q.matrix.toArray()}q.matrixAutoUpdate=false;
 DM.makeTranslation(x,y,z).multiply(DR.makeRotationY(a)).multiply(DV.makeRotationZ(b)).multiply(DV.makeTranslation(-x,-y,-z));q.matrix.fromArray(q.userData.b).premultiply(DM);q.matrixWorldNeedsUpdate=true;return true}
export const setzeAuto=(id,scene)=>{schmuecke(id,scene);fertig[id]=Promise.resolve(scene)};
export function holeAuto(id){return fertig[id]??=(async()=>{const r=await fetch(DATEI[id]);if(!r.ok)throw Error(DATEI[id]);const s=atob((await r.json())[0]),leute=id in HALS?holeLeute():null,g=await new GLTFLoader().parseAsync(Uint8Array.from(s,c=>c.charCodeAt(0)).buffer,'');
 g.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,N=m.name;m.fog=false;if(/Deko/.test(N)){m.polygonOffset=true;m.polygonOffsetFactor=-2;m.depthWrite=false;m.side=T.FrontSide;o.renderOrder=4}if(/Glas/.test(N)){m.depthWrite=false;m.side=T.FrontSide;o.renderOrder=5}if(/LED|Rueck/.test(N))m.emissiveIntensity=N=='LED'?4:1.4;if(m.map)m.map.anisotropy=8});schmuecke(id,g.scene);if(leute){const q=await leute;for(const n of q?['Fahrer_','Kopf_']:[]){const p=q.getObjectByName(n+id);if(p)g.scene.add(p.clone())}}return g.scene})().catch(e=>{fertig[id]=undefined;throw e})}
export function montiere(modell,schattenTex,sx,sz){const wagen=new T.Group(),bau=new T.Group(),k=modell.clone(),raeder=[],liste=[];wagen.rotation.order='YXZ';wagen.add(bau);k.position.set(0,0,0);k.traverse(o=>{if(/^Rad_\d$/.test(o.name))liste.push(o)});
 for(const o of liste){const p=new T.Group(),d=new T.Group();p.position.copy(o.position);o.position.set(0,0,0);o.removeFromParent();d.add(o);p.add(d);wagen.add(p);raeder.push({p,d,vorn:p.position.x<0})}
 bau.add(k);wagen.traverse(o=>{if(o.isMesh&&!/Glas|Linse|Deko/.test(o.material.name))o.castShadow=true});
 const ks=new T.Mesh(new T.PlaneGeometry(sx,sz),new T.MeshBasicMaterial({map:schattenTex,transparent:true,depthWrite:false,opacity:.75,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16}));ks.rotation.x=-Math.PI/2;ks.position.y=.06;ks.renderOrder=2;wagen.add(ks);return{wagen,bau,raeder}}
// Vereinfachtes Modell für die Ferne: Punkte, die dicht beieinander liegen, werden zusammengelegt. Es teilt sich alle Daten mit dem Original.
const einfach=new WeakMap();
function vereinfache(o,zelle){const g=o.geometry;if(einfach.has(g))return einfach.get(g);const P=g.attributes.position,I=g.index;if(!I||I.count<900){einfach.set(g,g);return g}
 const s=new T.Vector3().setFromMatrixScale(o.matrixWorld),n=P.count,rep=new Uint32Array(n),K=new Map(),kx=s.x/zelle,ky=s.y/zelle,kz=s.z/zelle;
 for(let i=0;i<n;i++){const k=(Math.round(P.getX(i)*kx)+512)+(Math.round(P.getY(i)*ky)+512)*1024+(Math.round(P.getZ(i)*kz)+512)*1048576,r=K.get(k);if(r===undefined){K.set(k,i);rep[i]=i}else rep[i]=r}
 const A=[],da=new Set();for(let i=0;i<I.count;i+=3){const a=rep[I.getX(i)],b=rep[I.getX(i+1)],c=rep[I.getX(i+2)];if(a==b||b==c||a==c)continue;const m=Math.min(a,b,c),q=a==m?[a,b,c]:b==m?[b,c,a]:[c,a,b],k=q[0]*4294967+q[1]*2053+q[2];if(da.has(k))continue;da.add(k);A.push(a,b,c)}
 const l=new T.BufferGeometry();for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(A):new Uint16Array(A),1));l.boundingSphere=g.boundingSphere;l.boundingBox=g.boundingBox;einfach.set(g,l);return l}
// w: montiertes Auto. Liefert einen Schalter: true zeigt das einfache Modell
export function fernstufe(w,feinheit=.035){const L=[];w.wagen.updateMatrixWorld(true);let vor=0,nach=0;w.wagen.traverse(o=>{if(!o.isMesh||!o.geometry.index||/Deko|Glas|Schleife/.test(o.material.name))return;let rad=false;for(let p=o;p;p=p.parent)if(/^(Rad|Kopf|Fahrer)_/.test(p.name))rad=true;const v=o.geometry,g=vereinfache(o,rad?feinheit*.45:feinheit);vor+=v.index.count/3;nach+=g.index.count/3;if(g!==v)L.push([o,v,g])});let an=false;const f=a=>{if(a==an)return;an=a;for(const[o,v,g]of L)o.geometry=a?g:v};f.zahl=[vor,nach];return f}
