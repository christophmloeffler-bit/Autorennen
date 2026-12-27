// Leitkegel, Baken und Leitpfosten, die beim Anfahren wegfliegen. Nur fürs Auge: Die Autos werden davon nicht langsamer, jedes Gerät rechnet für sich.
// Gerechnet wird nur, was gerade fliegt. Steht alles, kostet es nichts.
import * as T from 'three';
export function umwurf({S,W,nah,hoehe,dorf,FA,modern}){
 const D=[],netze=[],gitter=new Map(),Z=6,key=(x,z)=>Math.floor(x/Z)+'_'+Math.floor(z/Z),ein=o=>{o.k=key(o.x,o.z);(gitter.get(o.k)||gitter.set(o.k,[]).get(o.k)).push(o)},aus=o=>{const l=gitter.get(o.k),i=l?l.indexOf(o):-1;if(i>=0)l.splice(i,1)};
 const M=new T.Matrix4(),E=new T.Vector3(1,1,1),P=new T.Vector3(),Q=new T.Quaternion(),q2=new T.Quaternion(),ax=new T.Vector3(),U=new T.Vector3(0,1,0),V=new T.Vector3();let fliegt=[];
 // Teile einer Sorte: liste [x,y,z,drehung], geos [[geometrie, material]]. r: Radius, h: Höhe, w: Gewicht (1 leicht), flach: Höhe der Mitte im Liegen
 const dazu=(liste,geos,{r=.17,h=.6,w=1,flach=.12})=>{if(!liste.length)return;const n=geos.map(([g,m])=>{const o=new T.InstancedMesh(g,m,liste.length);o.frustumCulled=false;o.castShadow=modern;o.receiveShadow=true;o.userData.beweglich=1;W.add(o);netze.push(o);return o});
  liste.forEach((l,i)=>{const o={i,n,r,h,w,flach,x:l[0],y:l[1],z:l[2],q:new T.Quaternion().setFromAxisAngle(U,l[3]),s:null,auf:false};o.s0=[l[0],l[1],l[2],o.q.clone()];ein(o);D.push(o);stell(o)})};
 // Drehpunkt ist die halbe Höhe, damit es sich um die Mitte überschlägt
 const stell=o=>{P.set(0,-o.h/2,0).applyQuaternion(o.q).add(V.set(o.x,o.y+o.h/2,o.z));M.compose(P,o.q,E);for(const n of o.n){n.setMatrixAt(o.i,M);n.instanceMatrix.needsUpdate=true}};
 const boden=o=>{const[d,j]=nah(o.x,-o.z,60);if(j<0)return o.y;const s=-(o.x-S.x[j])*Math.sin(S.psi[j])+(-o.z-S.y[j])*Math.cos(S.psi[j])>0?1:-1,r=(s>0?S.rl:S.rr)[j],g=S.h[j]+(d>(s>0?S.wl:S.wr)[j]?.06:.03);o.wand=FA[s][j]<40?FA[s][j]-.25-d:9;o.nx=(S.x[j]-o.x)/(d||1);o.nz=(-S.y[j]-o.z)/(d||1);if(d<=r)return g;return Math.max(g-(d-r)*(dorf(j)?.05:.48),(hoehe(o.x,-o.z)??-1e3)+.04)};
 const stoss=(o,c,D_,vor,quer)=>{const v=c.v,t=Math.min(24,Math.abs(v))*Math.sign(v),C=Math.cos(c.psi),N=Math.sin(c.psi),k=o.w*(.95+Math.random()*.55),s=(quer/(D_.breite/2)*.8+(Math.random()-.5)*1.1)*Math.abs(t)*.30;
  // vorwärts, zur Seite, nach oben (Welt: z ist minus y)
  const f=t*k,w=s*o.w;if(!o.s){o.s={};aus(o);fliegt.push(o)}const a=o.s;a.vx=C*f-N*w;a.vz=-(N*f+C*w);a.vy=Math.min(7.5,1+Math.abs(t)*(.13+Math.random()*.17)*o.w);a.w=new T.Vector3(-N+(Math.random()-.5)*.6,(Math.random()-.5)*1.2,-C+(Math.random()-.5)*.6).normalize().multiplyScalar(-Math.sign(v)*Math.min(17,3+Math.abs(t)*.75)*(.6+Math.random()*.6));a.t=0;a.ruh=0;a.pause=.25;o.auf=true;return Math.abs(t)};
 let treffer=0;const X={dazu,get anzahl(){return D.length},get fliegt(){return fliegt.length},
  zurueck(){for(const o of D)if(o.auf){if(!o.s)aus(o);[o.x,o.y,o.z]=o.s0;o.q.copy(o.s0[3]);o.s=null;o.auf=false;ein(o);stell(o)}fliegt=[]},
  // Liefert die Wucht des kräftigsten Treffers je Auto: [auto, tempo]
  schritt(dt,autos){if(!dt)return null;let laut=null;for(const P_ of autos){const c=P_.c,L=P_.D;if(Math.abs(c.v)<1.2)continue;const C=Math.cos(c.psi),N=Math.sin(c.psi),pruef=o=>{if(o.s?.pause>0)return;const dx=o.x-c.x,dy=-o.z-c.y,vor=dx*C+dy*N,quer=-dx*N+dy*C;if(Math.abs(vor)>L.laenge/2+o.r+.1||Math.abs(quer)>L.breite/2+o.r)return;if(o.y>P_.w.wagen.position.y+1.1)return;if(!o.auf&&P_.zahl)P_.zahl.k++;const w=stoss(o,c,L,vor,quer);if(!laut||w>laut[1])laut=[P_,w]};
    const a=Math.floor(c.x/Z),b=Math.floor(-c.y/Z);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const l=gitter.get((a+i)+'_'+(b+j));if(l?.length)for(const o of l.slice())pruef(o)}for(const o of fliegt)pruef(o)}
   if(!fliegt.length)return laut;
   dt=Math.min(dt,.05);for(const o of fliegt){const s=o.s;s.t+=dt;s.pause-=dt;s.vy-=9.81*dt;o.x+=s.vx*dt;o.y+=s.vy*dt;o.z+=s.vz*dt;const g=boden(o);
     // an der Hauswand prallt es ab
     if(o.wand<0){const n=s.vx*o.nx+s.vz*o.nz;if(n<0){s.vx-=1.45*n*o.nx;s.vz-=1.45*n*o.nz}o.x-=o.nx*o.wand;o.z-=o.nz*o.wand}
     const W_=s.w.length();if(W_>.01){Q.setFromAxisAngle(ax.copy(s.w).divideScalar(W_),W_*dt);o.q.premultiply(Q)}
     // Bodenabstand je nach Lage: stehend halbe Höhe, liegend flach
     V.copy(U).applyQuaternion(o.q);const auf=Math.abs(V.y),tief=o.h/2*auf+o.flach*(1-auf),fuss=o.y+o.h/2-tief;
     if(fuss<g){o.y+=g-fuss;if(s.vy<0){const hart=-s.vy;s.vy=hart>1.1?hart*(.30+Math.random()*.12):0;const re=hart>1.1?.70:Math.exp(-dt*5.5);s.vx*=re;s.vz*=re;s.w.multiplyScalar(hart>1.1?.62:Math.exp(-dt*6))}
       // legt sich auf die Seite
       if(Math.hypot(s.vx,s.vz)<3.5){ax.set(V.x,0,V.z);if(ax.lengthSq()<.02)ax.set(1,0,0);ax.normalize();q2.setFromUnitVectors(V,ax);Q.identity().slerp(q2,1-Math.exp(-dt*9));o.q.premultiply(Q).normalize()}
       s.ruh=Math.hypot(s.vx,s.vz)<.25&&auf<.12?s.ruh+dt:0}
     if(s.ruh>.25||s.t>9){o.s=null;ein(o)}stell(o)}
   fliegt=fliegt.filter(o=>o.s);return laut}};
 return W.userData.umwurf=X}
