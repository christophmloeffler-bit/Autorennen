// Entpackt die Automodelle. Gespeichert sind nur kleine Abweichungen von einer Vorhersage, als Text aus druckbaren Zeichen,
// den der Server beim Verschicken noch einmal gut zusammendrücken kann. Heraus kommt ein gewöhnliches GLB für den GLTFLoader.
// Gepackt wird mit pack.mjs (liegt nicht im Spiel, die Regeln hier und dort müssen zusammenpassen).
// Zeichen: 93 Stück (ohne " und \), Zahlen ab 80 brauchen zwei, sehr große vier.
const Z=[];for(let c=32;c<127;c++)if(c!=34&&c!=92)Z.push(c);
const W=new Int32Array(128);Z.forEach((c,i)=>W[c]=i);
export const ALPHABET=Z;
// Liest n Zahlen. zz: mit Vorzeichen (0,-1,1,-2,2 …)
export function lies(t,n,zz){const o=new Int32Array(n);let p=0;for(let i=0;i<n;i++){let v=W[t.charCodeAt(p++)];if(v>=80){if(v<92)v=80+(v-80)*93+W[t.charCodeAt(p++)];else{v=(W[t.charCodeAt(p)]*93+W[t.charCodeAt(p+1)])*93+W[t.charCodeAt(p+2)];p+=3}}o[i]=zz?v&1?-(v+1>>1):v>>1:v}return o}
// Vorhersage für Punkt v: liegt er an einer Kante, die schon vorkam, wird das Dreieck daneben gespiegelt, sonst zählt der letzte bekannte Punkt.
// Ergebnis je Punkt: drei Vorgänger a,b,c mit Schätzwert a+b-c
export function vorgaenger(I,n){const A=new Int32Array(n*3);let neu=0;for(let t=0;t<I.length&&neu<n;t+=3)for(let k=0;k<3;k++){const v=I[t+k];if(v!=neu)continue;neu++;const x=I[t+(k+1)%3],y=I[t+(k+2)%3];let a=v?v-1:0,b=a,c=a;
  if(x<v&&y<v){a=x;b=y;c=y;for(let s=t-3,g=0;s>=0&&g<12;s-=3,g++){const p=I[s],q=I[s+1],r=I[s+2],hx=p==x||q==x||r==x,hy=p==y||q==y||r==y;if(hx&&hy){c=p!=x&&p!=y?p:q!=x&&q!=y?q:r;break}}}else if(x<v)a=b=c=x;else if(y<v)a=b=c=y;
  A[v*3]=a;A[v*3+1]=b;A[v*3+2]=c}return A}
export function indizes(t,m){const c=lies(t,m,false),I=new Uint32Array(m);let h=0;for(let i=0;i<m;i++){I[i]=h-c[i];if(!c[i])h++}return I}
// Summe der Flächennormalen je Punkt, auf ein Achteck abgewickelt: das ist die Vorhersage für die Normale
export function normalen(P,I,n){const S=new Float64Array(n*3);for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const i of[a,b,c]){S[i]+=x;S[i+1]+=y;S[i+2]+=z}}return S}
export const NB=1023;
export function achteck(x,y,z,o){const l=Math.abs(x)+Math.abs(y)+Math.abs(z);if(!l){o[0]=o[1]=0;return}let u=x/l,v=y/l;if(z<0){const a=(1-Math.abs(v))*(u<0?-1:1);v=(1-Math.abs(u))*(v<0?-1:1);u=a}o[0]=Math.round(u*NB);o[1]=Math.round(v*NB)}
export function entpacke(d){const j=JSON.stringify(d.gltf),jb=new TextEncoder().encode(j),jl=jb.length+3&~3,L=20+jl+8+d.laenge,buf=new ArrayBuffer(L),D=new DataView(buf),U=new Uint8Array(buf);
 [0x46546C67,2,L,jl,0x4E4F534A].forEach((v,i)=>D.setUint32(i*4,v,true));U.fill(32,20,20+jl);U.set(jb,20);D.setUint32(20+jl,d.laenge,true);D.setUint32(24+jl,0x004E4942,true);const o0=28+jl,o=[0,0];
 for(const b of d.bilder){const s=atob(b.d);for(let i=0;i<s.length;i++)U[o0+b.o+i]=s.charCodeAt(i)}
 for(const q of d.teile){const n=q.n,m=q.m,I=indizes(q.i,m);if(q.kurz){const X=new Uint16Array(buf,o0+q.oi,m);X.set(I)}else new Uint32Array(buf,o0+q.oi,m).set(I);
  const G=vorgaenger(I,n),P=new Int32Array(n*3);for(let k=0;k<3;k++){const r=lies(q.p[k],n,true);for(let v=0;v<n;v++)P[v*3+k]=(v?P[G[v*3]*3+k]+P[G[v*3+1]*3+k]-P[G[v*3+2]*3+k]:0)+r[v]}
  const X=new Int16Array(buf,o0+q.op,n*4);for(let v=0;v<n;v++)for(let k=0;k<3;k++)X[v*4+k]=P[v*3+k]*q.s;
  const S=normalen(P,I,n),a=lies(q.u,n,true),b=lies(q.v,n,true),F=lies(q.f,q.nf,false),N=new Int16Array(buf,o0+q.on,n*4);let f=1,fi=0,rest=F[0];
  for(let v=0;v<n;v++){while(!rest){f=-f;rest=F[++fi]}rest--;achteck(S[v*3]*f,S[v*3+1]*f,S[v*3+2]*f,o);let x=(o[0]+a[v])/NB,y=(o[1]+b[v])/NB,z=1-Math.abs(x)-Math.abs(y);if(z<0){const t=(1-Math.abs(y))*(x<0?-1:1);y=(1-Math.abs(x))*(y<0?-1:1);x=t}const l=32767/Math.hypot(x,y,z);N[v*4]=Math.round(x*l);N[v*4+1]=Math.round(y*l);N[v*4+2]=Math.round(z*l)}
  if(q.t){const T=new Uint16Array(buf,o0+q.ot,n*2),K=new Int32Array(n);for(let k=0;k<2;k++){const r=lies(q.t[k],n,true);for(let v=0;v<n;v++){K[v]=(v?K[G[v*3]]+K[G[v*3+1]]-K[G[v*3+2]]:0)+r[v];T[v*2+k]=Math.min(65535,K[v]*q.ts)}}}}
 return buf}
// Liest eine Modelldatei, gepackt oder in der alten Form
export const auspacken=j=>Array.isArray(j)?Uint8Array.from(atob(j[0]),c=>c.charCodeAt(0)).buffer:entpacke(j);
// Gegenstück zu lies: Zahlen als kurzer Text, auch für das Geisterauto
export function schreibe(l,zz){let s='';const c=i=>String.fromCharCode(Z[i]);for(let v of l){if(zz)v=v<0?-v*2-1:v*2;v=Math.min(804356,v);if(v<80)s+=c(v);else if(v<1196){v-=80;s+=c(80+(v/93|0))+c(v%93)}else s+=c(92)+c(v/8649|0)+c((v/93|0)%93)+c(v%93)}return s}
