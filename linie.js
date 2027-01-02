// Fahrlinie als Hilfe: ein Strich auf der Ideallinie. Grün heißt Gas, gelb vorsichtig, rot bremsen. Sie zeigt nur an und greift nie ein.
import * as T from 'three';
import {bremsprofil,AUTOS} from './physik.js';
const N=44,ABST=5.2,LANG=3,BREIT=.52,GR=[.10,.85,.25],GE=[1,.72,.04],RO=[1,.07,.04];
export function fahrlinie(W){
 const p=new Float32Array(N*12),c=new Float32Array(N*16),ix=[];for(let k=0;k<N;k++){const o=k*4;ix.push(o,o+1,o+2,o+1,o+3,o+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(c,4).setUsage(T.DynamicDrawUsage));g.setIndex(ix);
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-10,polygonOffsetUnits:-20}),o=new T.Mesh(g,m);o.name='Fahrlinie';o.frustumCulled=false;o.renderOrder=3;o.visible=false;o.userData.beweglich=1;W.add(o);
 const punkt=(S,s,r)=>{const q=s/S.ds,i=Math.floor(q),f=q-i;r[0]=S.at(S.lx,i,f);r[1]=S.at(S.h,i,f)+.055;r[2]=-S.at(S.ly,i,f);return r},a=[0,0,0],b=[0,0,0];
 return{netz:o,aus(){o.visible=false},
  // Vor jedem Bild für den Fahrer, dessen Ansicht gerade gezeichnet wird
  zeige(S,C,an){o.visible=an;if(!an)return;const bp=bremsprofil(S),D=AUTOS[C.typ],ki=Math.sqrt(D.ki),v=Math.max(0,C.v),s0=(C.i+C.f)*S.ds,k0=Math.ceil((s0+5)/ABST),ende=S.offen?(S.n-2)*S.ds:1e12,weit=60+Math.min(170,v*3.4);
   for(let k=0;k<N;k++){const s=(k0+k)*ABST,d=s-s0,O=k*12,Q=k*16;let al=Math.min(1,(d-4)/7)*Math.min(1,Math.max(0,(weit-d)/40))*.92;if(s+LANG>ende)al=0;
    if(al<=.01){for(let j=0;j<4;j++)c[Q+j*4+3]=0;continue}
    punkt(S,s,a);punkt(S,s+LANG,b);const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*BREIT/2,nz=dx/l*BREIT/2;
    p[O]=a[0]+nx;p[O+1]=a[1];p[O+2]=a[2]+nz;p[O+3]=a[0]-nx;p[O+4]=a[1];p[O+5]=a[2]-nz;p[O+6]=b[0]+nx;p[O+7]=b[1];p[O+8]=b[2]+nz;p[O+9]=b[0]-nx;p[O+10]=b[1];p[O+11]=b[2]-nz;
    const r=v/Math.max(3,S.at(bp,Math.floor(s/S.ds),s/S.ds%1)*ki),t=Math.max(0,Math.min(1,(r-.88)/.10)),u=Math.max(0,Math.min(1,(r-1)/.08));
    for(let j=0;j<4;j++){for(let e=0;e<3;e++){const x=GR[e]+(GE[e]-GR[e])*t;c[Q+j*4+e]=x+(RO[e]-x)*u}c[Q+j*4+3]=al}}
   g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true}}}
