// Die Modelle der Gegner laden und fahrbereit machen (Aufbau federt, Räder drehen und lenken)
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {auspacken} from './packer.js';
import {felgen,glimmer} from './werk.js';
const DATEI=[null,'robin.json','claus.json','yvi.json','oc.json','anna.json','tina.json','pati.json'],fertig=[];
// Geburtstage [Tag, Monat]: Felix, Robin, Claus, Yvi, O.C., Anna, Tina, Pati. Nur an diesem Tag trägt das Auto eine rote Schleife (Yvis rotes Cabrio eine weiße).
const GEBURTSTAG=[[10,2],[7,5],[26,12],[12,7],[9,1],[6,1],[19,7],[10,11]];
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
const holeLeute=()=>leuteDa??=fetch('fahrer.json').then(r=>r.json()).then(j=>new GLTFLoader().parseAsync(auspacken(j),'')).then(g=>{g.scene.traverse(o=>{if(o.isMesh)o.material.fog=false});return g.scene}).catch(e=>{console.warn('Fahrer',e);leuteDa=null;return null});
// Kopf drehen (a: nach links/rechts, b: Nicken). Gibt false zurück, wenn niemand im Auto sitzt
const KOPF=new WeakMap();
export function kopfDrehen(o,a,b=0){const u=o.userData;if(u.kopf===undefined)u.kopf=[3,4,6].find(i=>o.getObjectByName('Kopf_'+i))??0;if(!u.kopf)return false;let q=KOPF.get(o);if(!q)KOPF.set(o,q=o.getObjectByName('Kopf_'+u.kopf));const [x,y,z]=HALS[u.kopf];if(!q.userData.b){q.updateMatrix();q.userData.b=q.matrix.toArray()}q.matrixAutoUpdate=false;
 DM.makeTranslation(x,y,z).multiply(DR.makeRotationY(a)).multiply(DV.makeRotationZ(b)).multiply(DV.makeTranslation(-x,-y,-z));q.matrix.fromArray(q.userData.b).premultiply(DM);q.matrixWorldNeedsUpdate=true;return true}
export const setzeAuto=(id,scene)=>{felgen(id,scene);schmuecke(id,scene);fertig[id]=Promise.resolve(scene)};
export function holeAuto(id){return fertig[id]??=laden(id).catch(e=>{fertig[id]=undefined;throw e})}
function laden(id){return(async()=>{const r=await fetch(DATEI[id]);if(!r.ok)throw Error(DATEI[id]);const s=auspacken(await r.json()),leute=id in HALS?holeLeute():null,g=await new GLTFLoader().parseAsync(s,'');
 g.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,N=m.name;m.fog=false;if(/Deko/.test(N)){m.polygonOffset=true;m.polygonOffsetFactor=-2;m.depthWrite=false;m.side=T.FrontSide;o.renderOrder=4}if(/Glas/.test(N)){m.depthWrite=false;m.side=T.FrontSide;o.renderOrder=5}if(/LED|Rueck/.test(N))m.emissiveIntensity=N=='LED'?4:1.4;if(m.map)m.map.anisotropy=8});felgen(id,g.scene);schmuecke(id,g.scene);if(leute){const q=await leute;for(const n of q?['Fahrer_','Kopf_']:[]){const p=q.getObjectByName(n+id);if(p)g.scene.add(p.clone())}}return g.scene})().catch(e=>{fertig[id]=undefined;throw e})}
export function montiere(modell,schattenTex,sx,sz){const wagen=new T.Group(),bau=new T.Group(),k=modell.clone(),raeder=[],liste=[];wagen.rotation.order='YXZ';wagen.add(bau);k.position.set(0,0,0);k.traverse(o=>{if(/^Rad_\d$/.test(o.name))liste.push(o)});
 for(const o of liste){const p=new T.Group(),d=new T.Group();p.position.copy(o.position);o.position.set(0,0,0);o.removeFromParent();d.add(o);p.add(d);wagen.add(p);raeder.push({p,d,vorn:p.position.x<0})}
 bau.add(k);wagen.traverse(o=>{if(o.isMesh&&!/Glas|Linse|Deko/.test(o.material.name))o.castShadow=true});
 const ks=new T.Mesh(new T.PlaneGeometry(sx,sz),new T.MeshBasicMaterial({map:schattenTex,transparent:true,depthWrite:false,opacity:.75,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16}));ks.rotation.x=-Math.PI/2;ks.position.y=.06;ks.renderOrder=2;wagen.add(ks);
 const gl=glimmer(sx*.86,sz*.98);gl.position.y=.07;gl.material.opacity=.5;wagen.add(gl);return{wagen,bau,raeder,glimm:gl.userData.stelle}}
// Vereinfachtes Modell für die Ferne: Punkte, die dicht beieinander liegen, werden zusammengelegt. Es teilt sich alle Daten mit dem Original.
const einfach=new WeakMap();
function vereinfache(o,zelle){const g=o.geometry,E=einfach.get(g)||einfach.set(g,new Map()).get(g);if(E.has(zelle))return E.get(zelle);const P=g.attributes.position,I=g.index;if(!zelle||!I||I.count<900){E.set(zelle,g);return g}
 const s=new T.Vector3().setFromMatrixScale(o.matrixWorld),n=P.count,rep=new Uint32Array(n),K=new Map(),kx=s.x/zelle,ky=s.y/zelle,kz=s.z/zelle;
 for(let i=0;i<n;i++){const k=(Math.round(P.getX(i)*kx)+512)+(Math.round(P.getY(i)*ky)+512)*1024+(Math.round(P.getZ(i)*kz)+512)*1048576,r=K.get(k);if(r===undefined){K.set(k,i);rep[i]=i}else rep[i]=r}
 const A=[],da=new Set();for(let i=0;i<I.count;i+=3){const a=rep[I.getX(i)],b=rep[I.getX(i+1)],c=rep[I.getX(i+2)];if(a==b||b==c||a==c)continue;const m=Math.min(a,b,c),q=a==m?[a,b,c]:b==m?[b,c,a]:[c,a,b],k=q[0]*4294967+q[1]*2053+q[2];if(da.has(k))continue;da.add(k);A.push(a,b,c)}
 const l=new T.BufferGeometry();for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(A):new Uint16Array(A),1));l.boundingSphere=g.boundingSphere;l.boundingBox=g.boundingBox;E.set(zelle,l);return l}
// w: montiertes Auto. Liefert einen Schalter: true zeigt das einfache Modell
export function fernstufe(w,feinheit=.035){const L=[];w.wagen.updateMatrixWorld(true);let vor=0,nach=0;w.wagen.traverse(o=>{if(!o.isMesh||!o.geometry.index||/Deko|Glas|Schleife/.test(o.material.name))return;let rad=false;for(let p=o;p;p=p.parent)if(/^(Rad|Kopf|Fahrer)_/.test(p.name))rad=true;const v=o.geometry,g=vereinfache(o,rad?feinheit*.45:feinheit);vor+=v.index.count/3;nach+=g.index.count/3;if(g!==v)L.push([o,v,g])});let an=false;const f=a=>{if(a==an)return;an=a;for(const[o,v,g]of L)o.geometry=a?g:v};f.zahl=[vor,nach];return f}
// ---- Ein Auto zum Fahren verschmelzen
// Jedes Auto besteht aus rund 50 Teilen, die sich nur in Farbe und Glanz unterscheiden. Einzeln gezeichnet kostet das am Handy den größten Teil der Rechenzeit.
// Hier werden sie zu einem Netz je beweglichem Teil: Aufbau, Räder (viermal dasselbe), Kopf, Dachteile. Farbe und Glanz stehen in einer kleinen Tabelle.
function blech(tafel){const n=tafel.length,U={uFa:{value:tafel.map(()=>new T.Vector4())},uGl:{value:tafel.map(()=>new T.Vector4())},uKl:{value:tafel.map(()=>new T.Vector2())}};
 const farben=(nur)=>tafel.forEach((m,i)=>{if(nur&&m.name!='Ruecklicht')return;const e=m.emissive,s=m.emissiveIntensity;U.uGl.value[i].set(e.r*s,e.g*s,e.b*s,m.metalness);if(nur)return;U.uFa.value[i].set(m.color.r,m.color.g,m.color.b,m.roughness);U.uKl.value[i].set(m.clearcoat||0,m.clearcoatRoughness||0)});farben();
 const neu=()=>{const m=new T.MeshPhysicalMaterial({name:'Blech',clearcoat:1,side:T.DoubleSide,fog:false});m.onBeforeCompile=h=>{Object.assign(h.uniforms,U);
  h.vertexShader=h.vertexShader.replace('#include <common>',`#include <common>\nattribute float aK;uniform vec4 uFa[${n}];uniform vec4 uGl[${n}];uniform vec2 uKl[${n}];varying vec4 vFa,vGl;varying vec2 vKl;`).replace('#include <begin_vertex>','#include <begin_vertex>\nint kI=int(aK+.5);vFa=uFa[kI];vGl=uGl[kI];vKl=uKl[kI];');
  h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vFa,vGl;varying vec2 vKl;').replace('#include <color_fragment>','diffuseColor.rgb*=vFa.rgb;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vFa.a;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vGl.a;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vGl.rgb;')
   .replace('#include <lights_physical_fragment>',T.ShaderChunk.lights_physical_fragment.replace('material.clearcoat = clearcoat;','material.clearcoat = vKl.x;').replace('material.clearcoatRoughness = clearcoatRoughness;','material.clearcoatRoughness = vKl.y;'))};
  m.customProgramCacheKey=()=>'blech'+n;return m};return{neu,farben}}
// liste: Netze, inv: macht aus Weltpunkten Punkte des Trägers. nr: Platz des Materials in der Tabelle. knapp: nur die einfache Fassung mit den nötigen Punkten
function vereint(liste,inv,nr,zelle,knapp,nahe=0){const Q=liste.map(o=>{const g=o.geometry,f=vereinfache(o,zelle);return{o,g,f,I:vereinfache(o,nahe).index,J:f.index}}),M=new T.Matrix4(),N=new T.Matrix3(),V=new T.Vector3();let v=0,n=0,m=0;
 for(const q of Q){if(knapp){q.karte=new Map();for(let i=0;i<q.J.count;i++){const k=q.J.getX(i);if(!q.karte.has(k))q.karte.set(k,q.karte.size)}q.z=q.karte.size}else q.z=q.g.attributes.position.count;q.ab=v;v+=q.z;n+=q.I.count;m+=q.J.count}
 const P=new Float32Array(v*3),R=new Int16Array(v*4),K=knapp?null:new Uint8Array(v*4),I=knapp?null:new Uint32Array(n),J=new Uint32Array(m);let a=0,b=0;
 for(const q of Q){M.multiplyMatrices(inv,q.o.matrixWorld);N.getNormalMatrix(M);const p=q.g.attributes.position,r=q.g.attributes.normal,um=M.determinant()<0,k=knapp?0:nr.get(q.o.material);
  const punkt=(i,z)=>{V.fromBufferAttribute(p,i).applyMatrix4(M).toArray(P,z*3);V.fromBufferAttribute(r,i).applyMatrix3(N).normalize();R[z*4]=V.x*32767;R[z*4+1]=V.y*32767;R[z*4+2]=V.z*32767;if(K)K[z*4]=k};
  const leg=(X,Y,o,wo)=>{for(let i=0;i<X.count;i+=3){const x=wo(X.getX(i)),y=wo(X.getX(i+1)),z=wo(X.getX(i+2));Y[o++]=x;Y[o++]=um?z:y;Y[o++]=um?y:z}return o};
  if(knapp){for(const[i,z]of q.karte)punkt(i,q.ab+z);b=leg(q.J,J,b,i=>q.ab+q.karte.get(i))}else{for(let i=0;i<q.z;i++)punkt(i,q.ab+i);a=leg(q.I,I,a,i=>q.ab+i);b=leg(q.J,J,b,i=>q.ab+i)}}
 const aP=new T.BufferAttribute(P,3),aR=new T.BufferAttribute(R,4,true),aK=K&&new T.BufferAttribute(K,4),bau=ix=>{const g=new T.BufferGeometry();g.setAttribute('position',aP);g.setAttribute('normal',aR);if(aK)g.setAttribute('aK',aK);g.setIndex(new T.BufferAttribute(v>65535?ix:new Uint16Array(ix),1));return g},fern=bau(J),nah=knapp?fern:bau(I);
 nah.computeBoundingSphere();fern.boundingSphere=nah.boundingSphere;return{nah,fern}}
const DACH=/^(Dach|Verdeck)_/,LEUTE=/^(Kopf|Fahrer)_/,OHNE=/Glas|Deko|Linse|Schleifenband|Kennzeichen/;
// w: montiertes Auto. Liefert einen Schalter: true zeigt die einfache Fassung für die Ferne
export function verschmelze(w,zelle=.035,schatten=zelle,nahe=0){const W=w.wagen;W.updateMatrixWorld(true);const eben=o=>{const m=o.material;return m.isMeshStandardMaterial&&!m.map&&!m.normalMap&&!m.roughnessMap&&!m.metalnessMap&&!m.emissiveMap&&!m.transparent&&!o.renderOrder&&!OHNE.test(m.name)&&o.geometry.index&&o.geometry.attributes.normal};
 const traeger=new Map(),raeder=new Map(),tafel=[],nr=new Map(),umriss=[],L=[],merke=m=>{if(!nr.has(m)){nr.set(m,tafel.length);tafel.push(m)}};
 W.traverse(o=>{if(!o.isMesh)return;let f=w.bau,rad=null,schleife=false;for(let p=o;p&&p!==W;p=p.parent){if(/^Rad_\d$/.test(p.name))rad=p;else if(DACH.test(p.name)||LEUTE.test(p.name))f=p;if(p.name=='Schleife')schleife=true}if(schleife)return;
  const dach=DACH.test(f.name);if(o.castShadow&&!dach&&o.geometry.index){umriss.push(o);o.castShadow=false}
  if(rad){(raeder.get(rad)||raeder.set(rad,[]).get(rad)).push(o);return}if(!eben(o)||f===o){/* Lack mit Bild bleibt ein eigenes Netz, bekommt aber auch eine einfache Fassung für die Ferne */if(o.isMesh&&!OHNE.test(o.material.name)&&o.geometry.index?.count>9000){const g=vereinfache(o,zelle);if(g!==o.geometry)L.push([o,o.geometry,g,1])}return}merke(o.material);(traeger.get(f)||traeger.set(f,[]).get(f)).push(o)});
 // Räder: gleiche Teile an allen vier Rädern?
 const R=w.raeder.map(r=>({r,o:r.d.children[0]})),R0=raeder.get(R[0]?.o)||[],gleich=R.length==4&&R.every(q=>{const l=raeder.get(q.o)||[];return l.length==R0.length&&l.every((o,i)=>o.geometry===R0[i].geometry&&o.material===R0[i].material)});
 if(gleich)for(const o of R0)if(eben(o))merke(o.material);
 const S=blech(tafel),stoff=S.neu(),inv=new T.Matrix4();
 // Schattenkörper: ein einfaches Netz für das ganze Auto. Es ist nur sichtbar, während die Schatten berechnet werden
 if(umriss.length){const g=vereint(umriss,inv.copy(W.matrixWorld).invert(),null,schatten,true).fern,o=w.umriss=new T.Mesh(g,new T.MeshBasicMaterial({name:'Umriss',side:T.DoubleSide}));o.castShadow=true;o.visible=false;o.userData.umriss=1}
 for(const[f,l]of traeger){const g=vereint(l,inv.copy(f.matrixWorld).invert(),nr,zelle,false,LEUTE.test(f.name)?0:nahe),o=new T.Mesh(g.nah,stoff);o.name='Blech';o.castShadow=DACH.test(f.name);if(f===w.bau)o.onBeforeRender=()=>S.farben(true);L.push([o,g.nah,g.fern]);l.forEach(q=>q.removeFromParent());f.add(o)}
 if(gleich&&R0.length){const o0=R[0].o,basis=inv.copy(o0.matrixWorld).invert(),glatt=R0.filter(eben),rest=R0.filter(o=>!eben(o)),netze=[],M=new T.Matrix4(),kugel=new T.Sphere(new T.Vector3(0,.4,0),3.4);
  const dazu=(g,m,fern)=>{const o=new T.InstancedMesh(g,m,4);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.boundingSphere=kugel;o.name='Blech';netze.push(o);if(fern)L.push([o,g,fern])};
  if(glatt.length){const g=vereint(glatt,basis,nr,zelle*.45,false,nahe);dazu(g.nah,S.neu(),g.fern)}for(const o of rest){const g=o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(basis,o.matrixWorld));dazu(g,o.material.clone())}
  R.forEach(q=>{q.o.updateMatrix();q.r.p.removeFromParent()});const A=netze[0];for(const o of netze)if(o!==A)o.instanceMatrix=A.instanceMatrix;
  // Kurz bevor das Bild entsteht: Lage der vier Räder aus Lenkung und Drehung
  A.updateMatrixWorld=function(k){if(W.visible){R.forEach(({r,o},i)=>{r.p.updateMatrix();r.d.updateMatrix();A.setMatrixAt(i,M.multiplyMatrices(r.p.matrix,r.d.matrix).multiply(o.matrix))});A.instanceMatrix.needsUpdate=true}T.Object3D.prototype.updateMatrixWorld.call(this,k)};for(const o of netze)W.add(o)}
 if(w.umriss)W.add(w.umriss);W.traverse(o=>{for(const m of[o.material].flat())if(m?.transparent&&m.side==T.DoubleSide)m.forceSinglePass=true});
 let an=false;const f=a=>{if(a==an)return;an=a;for(const[o,v,g]of L)o.geometry=a?g:v};f.zahl=[0,0];for(const[,v,g]of L){f.zahl[0]+=v.index.count/3;f.zahl[1]+=g.index.count/3}f.zahl[2]=w.umriss?w.umriss.geometry.index.count/3:0;w.farben=()=>S.farben();w.weg=()=>{for(const[o,v,g,ganz]of L){if(!ganz)v.dispose();g.dispose();if(!ganz)o.material.dispose()}w.umriss?.geometry.dispose()};return f}
