// Geisterauto: zeichnet die eigene Fahrt fünfmal je Sekunde auf und lässt die beste beim nächsten Mal durchsichtig mitfahren.
// Rein zum Anschauen: Es stößt nirgends an und beeinflusst kein anderes Auto. Gespeichert wird im Browser, je Strecke, Richtung und Auto.
import * as T from 'three';
import {lies,schreibe} from './packer.js';
import {finde} from './physik.js';
const TAKT=.2,VOR='robin-geist-2-',w360=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Zweite Differenzen: Bei ruhiger Fahrt sind das lauter kleine Zahlen
const packe=l=>{let a=l[0],b=0;return[l[0],schreibe(l.map(v=>{const d=v-a,r=d-b;a=v;b=d;return r}),true)]},hole=([v,t],n)=>{let a=v,b=0;return Array.from(lies(t,n,true),r=>{b+=r;a+=b;return a})};
export function geist({W,ruhig=false}){
 const U={kraft:{value:1}},basis={uniforms:U,transparent:true,depthWrite:false,fog:false,vertexShader:'varying vec3 vN,vP;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vP=-p.xyz;gl_Position=projectionMatrix*p;}'},
  vorab=new T.MeshBasicMaterial({colorWrite:false,transparent:true}),stoff=new T.ShaderMaterial({...basis,depthFunc:T.LessEqualDepth,fragmentShader:'uniform float kraft;varying vec3 vN,vP;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vP))),1.7);gl_FragColor=vec4(mix(vec3(.10,.34,.75),vec3(.62,.88,1.),f),kraft*(.42+.55*f));}'});
 const A=new T.Group();A.visible=false;A.rotation.order='YXZ';const tief=new T.Mesh(new T.BufferGeometry(),vorab),bild=new T.Mesh(tief.geometry,stoff);tief.renderOrder=8;bild.renderOrder=9;tief.frustumCulled=bild.frustumCulled=false;A.add(tief,bild);W.add(A);
 // Alle Teile eines Autos zu einem Netz verschmelzen, in der einfachen Fassung für die Ferne
 const formen=new Map(),form=P=>{if(formen.has(P.id))return formen.get(P.id);const p=[],n=[],ix=[],o=P.w.wagen,V=new T.Vector3(),M=new T.Matrix4(),N=new T.Matrix3();P.w.fern?.(true);o.updateMatrixWorld(true);const inv=o.matrixWorld.clone().invert();
  const geh=(q,sicht)=>{sicht=sicht&&(q.visible||q===o);if(q.isMesh&&(q.userData.umriss||sicht&&q.castShadow&&q.geometry.index&&q.geometry.attributes.normal&&!q.material.isMeshBasicMaterial&&!/Glas|Deko|Linse|Schleife/.test(q.material.name))){const a=q.geometry.attributes,I=q.geometry.index,neu=new Map();M.multiplyMatrices(inv,q.matrixWorld);N.getNormalMatrix(M);for(let i=0;i<I.count;i++){const v=I.getX(i);let k=neu.get(v);if(k===undefined){neu.set(v,k=p.length/3);V.fromBufferAttribute(a.position,v).applyMatrix4(M);p.push(V.x,V.y,V.z);V.fromBufferAttribute(a.normal,v).applyMatrix3(N).normalize();n.push(V.x,V.y,V.z)}ix.push(k)}}for(const c of q.children)geh(c,sicht)};
  geh(o,true);P.w.fern?.(false);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);formen.set(P.id,g);return g};
 let S=null,ort='',an=false,alt=null,spur=[],zeit=0,sprung=0,z=0;
 const lade=()=>{alt=null;try{const o=JSON.parse(localStorage.getItem(VOR+ort)||'null');if(!o||!(o.n>4)||!(o.t>0))return;const x=hole(o.x,o.n),y=hole(o.y,o.n),w=hole(o.w,o.n),g=new Float64Array(o.n),c={x:x[0]/100,y:y[0]/100,i:0,f:0},H=new Float32Array(o.n*2);finde(S,c,S.n>>1);let vor=c.i,sum=0;const n0=S.offen?S.start:vor>S.n/2?S.n:0;sum=vor-n0;
   for(let k=0;k<o.n;k++){c.x=x[k]/100;c.y=y[k]/100;finde(S,c,24);let d=c.i-vor;if(d<-S.n/2)d+=S.n;else if(d>S.n/2)d-=S.n;sum+=d;vor=c.i;g[k]=k?Math.max(g[k-1],sum+c.f):sum+c.f;H[k*2]=S.at(S.h,c.i,c.f);H[k*2+1]=Math.atan((S.at(S.h,c.i+1,0)-S.at(S.h,c.i,0))/S.ds)}
   alt={n:o.n,t:o.t,x,y,w,g,H}}catch(e){alt=null}};
 const X={get da(){return!!alt},get an(){return an},zeit:()=>alt?.t||0,
  // Rennstart: S Streckendaten, P eigenes Auto, k Kennung aus Strecke, Richtung, Auto und Fahrmodus
  start(S_,P,k,a){S=S_;ort=k;an=a;lade();if(alt&&an)tief.geometry=bild.geometry=form(P);A.visible=false;X.neu()},
  schalte(P,a){an=a;if(a&&alt)tief.geometry=bild.geometry=form(P);A.visible=false},
  neu(){spur=[];sprung=0;z=0;zeit=0},aus(){A.visible=false;alt=null;spur=[]},
  // Ein Rechenschritt der eigenen Fahrt, t: Zeit seit dem Start dieser Runde
  takt(t,c){zeit=t;while(spur.length*TAKT<=t+1e-6&&spur.length<9000){const v=spur[spur.length-1],w=v?v[2]/1000+w360(c.psi-v[2]/1000):c.psi;spur.push([Math.round(c.x*100),Math.round(c.y*100),Math.round(w*1000)])}},
  // Fahrt zu Ende. gut: selbst gefahren. Gibt true zurück, wenn sie die neue Vorlage ist
  fertig(t,gut){const s=spur;if(!gut||s.length<20||alt&&alt.t<=t)return false;try{localStorage.setItem(VOR+ort,JSON.stringify({t:Math.round(t*1000)/1000,n:s.length,x:packe(s.map(q=>q[0])),y:packe(s.map(q=>q[1])),w:packe(s.map(q=>q[2]))}));return true}catch(e){return false}},
  // Neue Vorlage gleich verwenden (Rundkurs: nächste Runde)
  frisch(P){lade();if(an&&alt)tief.geometry=bild.geometry=form(P)},
  // Sekunden Rückstand auf den Geist an derselben Stelle der Strecke, negativ: davor
  abstand(t,g){if(!alt||!an)return null;const G=alt.g,n=alt.n;if(g<=G[0]+.5||g>=G[n-1])return null;while(z<n-2&&G[z+1]<g)z++;while(z>0&&G[z]>g)z--;const d=G[z+1]-G[z];return t-(z+(d>1e-6?(g-G[z])/d:0))*TAKT},
  bild(t,ich,laeuft,cam){if(!alt||!an){A.visible=false;return}const u=laeuft?Math.max(0,t)/TAKT:0,k=Math.min(alt.n-2,u|0),f=Math.min(1,u-k),q=(l,i)=>l[Math.max(0,Math.min(alt.n-1,i))],r=(l)=>{const a=q(l,k-1),b=q(l,k),c=q(l,k+1),d=q(l,k+2);return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f)};
   const x=r(alt.x)/100,y=r(alt.y)/100,w=(alt.w[k]+(alt.w[k+1]-alt.w[k])*f)/1000,h=alt.H[k*2]+(alt.H[k*2+2]-alt.H[k*2])*f,st=alt.H[k*2+1]+(alt.H[k*2+3]-alt.H[k*2+1])*f;
   A.position.set(x,h+.03,-y);A.rotation.set(0,w+Math.PI,-st);
   // dicht am eigenen Auto fast unsichtbar, damit er nicht die Sicht nimmt, am Ende blendet er aus
   const d=Math.hypot(x-ich.x,y-ich.y),nah=Math.max(0,Math.min(1,(d-1.5)/6)),kd=cam?Math.max(0,Math.min(1,(Math.hypot(x-cam.x,-y-cam.z)-6.5)/6)):1,ende=kd*Math.max(0,1-Math.max(0,u-(alt.n-1))/5);U.kraft.value=(.16+.84*nah)*ende*(ruhig?1:.92+.08*Math.sin(t*3));A.visible=ende>.01},
  ort:()=>alt&&A.visible?[A.position.x,-A.position.z]:null,
  weg(){for(const g of formen.values())g.dispose();vorab.dispose();stoff.dispose()}};
 return X}
