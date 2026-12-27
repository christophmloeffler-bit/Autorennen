// Siegerehrung: Podest hinter der Ziellinie, die drei schnellsten Autos darauf, Konfetti, eine kleine Fanfare und die Ergebnisse.
import * as T from 'three';
import {bildtex} from './welt.js';
const PLATZ=[[0,.80,'1','#e9b72c'],[2.78,.54,'2','#b9c0c9'],[-2.78,.34,'3','#c07a3c']],BREIT=2.62,LANG=5.3;
export function ehrung({W,ruhig=false,grob=false}){
 const G=new T.Group();G.visible=false;W.add(G);const cam=new T.PerspectiveCamera(36,1,.3,4200);
 const farb=(f,r=.55)=>new T.MeshStandardMaterial({color:f,roughness:r,envMapIntensity:.9});
 PLATZ.forEach(([s,h,nr,gold])=>{const t=bildtex(256,128,(g,w,k)=>{g.fillStyle='#f4f3ef';g.fillRect(0,0,w,k);g.fillStyle=gold;g.fillRect(0,0,w,12);g.font='700 96px Barlow, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(nr,w/2,k/2+10)}),front=new T.MeshStandardMaterial({map:t,roughness:.5}),
   // Seiten hell, oben dunkel gummiert, vorn die Zahl. Der Klotz reicht tief in den Boden, falls die Straße geneigt ist
   o=new T.Mesh(new T.BoxGeometry(LANG,h+1.2,BREIT),[farb(0xe8e6df),farb(0xe8e6df),farb(0x3a3d42,.9),farb(0x222222),farb(0xe8e6df),farb(0xe8e6df)]);o.position.set(0,(h-1.2)/2,-s);o.castShadow=o.receiveShadow=true;G.add(o);
   const f=new T.Mesh(new T.PlaneGeometry(BREIT*.94,h*.92),front);f.rotation.y=Math.PI/2;f.position.set(LANG/2+.012,h*.5,-s);G.add(f)});
 // Konfetti
 const N=ruhig?0:grob?110:220,F=[0xd8161b,0xf08a24,0xffd23f,0x2f9e54,0x3f8fd0,0xf3f4f6,0xb04fc4],K=N?new T.InstancedMesh(new T.PlaneGeometry(.11,.17),new T.MeshBasicMaterial({side:T.DoubleSide,color:0xffffff}),N):null,t=[],M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),EIN=new T.Vector3(1,1,1),zu=()=>Math.random();
 const wurf=(o,hoch)=>Object.assign(o,{x:(zu()-.5)*11,y:hoch?4+zu()*8:7+zu()*5,z:(zu()-.5)*12,a:zu()*6,b:zu()*6,u:2+zu()*5,v:1+zu()*4,s:.9+zu()*1.1,w:zu()*6});
 if(K){K.frustumCulled=false;const c=new T.Color();for(let i=0;i<N;i++){t.push(wurf({},true));K.setColorAt(i,c.setHex(F[i%F.length]).multiplyScalar(.85))}G.add(K)}
 let an=false,zeit=0,L=[],r=6,psi=0,alt=null;
 const X={get an(){return an},cam,G,
  // S Strecke, i Punkt hinter dem Ziel, rang Autos in der Reihenfolge des Einlaufs
  zeige(S,i,rang,feld){an=true;zeit=0;L=rang.slice(0,3);i=(i%S.n+S.n)%S.n;const p=S.punkt(i,0,0),j=(i+1)%S.n,v=(i+S.n-1)%S.n;psi=S.psi[i];r=Math.min(S.rl[i],S.rr[i]);G.position.set(p[0],Math.max(S.h[i],S.h[j],S.h[v])+.02,-p[1]);G.rotation.y=psi;G.updateMatrixWorld(true);G.visible=true;
   for(const P of feld)P.w.wagen.visible=L.includes(P);
   L.forEach((P,k)=>{const[s,h]=PLATZ[k],w=P.w;w.fern?.(false);V.set(0,h+.01,-s).applyMatrix4(G.matrixWorld);w.wagen.position.copy(V);w.wagen.rotation.set(0,psi+Math.PI,0);w.bau.rotation.set(0,0,0);w.bau.position.y=0;for(const q of w.raeder)if(q.vorn)q.p.rotation.y=k==1?.35:k==2?-.35:.3;w.wagen.traverse(o=>{if(/^(Fahrer|Kopf)_/.test(o.name))o.visible=true})})},
  aus(){an=false;G.visible=false},
  // w,h Bildgröße. Quer stehen die Ergebnisse rechts, hochkant unten: Das Podest rückt in den freien Teil
  schritt(dt,w,h){zeit+=dt;const a=w/h,quer=a>1.15,frei=quer?.54:1;cam.fov=quer?36:48;cam.aspect=a;const hw=Math.tan(cam.fov*Math.PI/360)*a*frei,d=Math.max(8.5,Math.min(21,5.35/hw)),m=Math.asin(Math.min(.5,(r-.7)/d)),sw=ruhig?.45:Math.sin(zeit*.33+.9),g=m*sw,rein=ruhig?0:Math.exp(-zeit*1.6)*5;
   V.set(Math.cos(g)*(d+rein),1.9+d*.10+rein*.3,-Math.sin(g)*(d+rein)).applyMatrix4(G.matrixWorld);cam.position.copy(V);V.set(0,.95,0).applyMatrix4(G.matrixWorld);cam.lookAt(V);
   if(quer)cam.setViewOffset(w,h,w*.215,h*.02,w,h);else cam.setViewOffset(w,h,0,h*.20,w,h);cam.updateProjectionMatrix();cam.updateMatrixWorld();
   if(K&&dt){t.forEach((o,i)=>{o.y-=o.s*dt;o.a+=o.u*dt;o.b+=o.v*dt;o.w+=dt*1.7;if(o.y<.02){if(zeit<14)wurf(o,false);else o.y=.02,o.u=o.v=0,o.a=Math.PI/2,o.b=0}const x=o.x+(o.y>.1?Math.sin(o.w)*.35:0);K.setMatrixAt(i,M.compose(V.set(x,o.y,o.z),Q.setFromEuler(E.set(o.a,o.b,0)),EIN))});K.instanceMatrix.needsUpdate=true}},
  // Kurze Fanfare aus drei Bläserstimmen
  fanfare(A,ziel){if(!A||!ziel)return;const s=A.currentTime+.1,ton=(f,b,l,v)=>{for(const[m,g]of[[1,.5],[1.004,.35],[2,.10]]){const o=A.createOscillator(),e=A.createGain(),q=A.createBiquadFilter();o.type='sawtooth';o.frequency.value=f*m;q.type='lowpass';q.frequency.setValueAtTime(500,s+b);q.frequency.linearRampToValueAtTime(2600,s+b+.06);q.frequency.linearRampToValueAtTime(1500,s+b+l);e.gain.setValueAtTime(0,s+b);e.gain.linearRampToValueAtTime(v*g,s+b+.03);e.gain.setValueAtTime(v*g,s+b+l*.75);e.gain.linearRampToValueAtTime(0,s+b+l);o.connect(q);q.connect(e);e.connect(ziel);o.start(s+b);o.stop(s+b+l+.05)}};
   for(const[b,l,...n]of[[0,.16,392],[.18,.16,392],[.36,.16,392],[.54,.42,523.3,329.6],[1.0,.20,440,349.2],[1.24,.20,493.9,392],[1.5,1.3,523.3,392,329.6,261.6]])n.forEach((f,i)=>ton(f,b,l,i?.10:.17))}};
 return X}
