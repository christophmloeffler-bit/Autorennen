// Silvester: Raketen, Vulkane und Knaller in den Orten. Nur am 31. Dezember und am 1. Januar, nur bei Nachtfahrt.
// Alle Funken stecken in einem einzigen Netz und fliegen auf der Grafikkarte, der Rechner gibt nur Ort, Zeit und Farbe jeder Rakete vor.
import * as T from 'three';
export const silvester=(d=new Date())=>d.getMonth()==11&&d.getDate()==31||d.getMonth()==0&&d.getDate()==1;
const FARBEN=[[1,.16,.10],[.16,1,.26],[.22,.42,1],[1,.62,.16],[1,.92,.80],[.78,.24,1],[.12,.90,.95],[1,.28,.62]],zu=Math.random,aus=l=>l[zu()*l.length|0];
export function feuerwerk({W,R:R_,modern}){
 const N=modern?30:19,M=modern?90:60,E=modern?7:5,u=W.userData; // Raketen gleichzeitig, Funken je Rakete, Bildpunkte je Funkenspur
 const p=new Float32Array(N*M*E*3),q=new Float32Array(N*M*E*4);for(let n=0,k=0;n<N;n++)for(let m=0;m<M;m++){
  // gleichmäßig über die Kugel verteilt, leicht verwackelt
  const z=1-2*(m+.5)/M,r=Math.sqrt(1-z*z),a=m*2.39996+zu()*.25,f=.86+zu()*.22;for(let e=0;e<E;e++,k++){p.set([Math.cos(a)*r*f,z*f,Math.sin(a)*r*f],k*3);q.set([n,e/E,zu(),m/M],k*4)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('q',new T.BufferAttribute(q,4));
 const A=Array.from({length:N},()=>new T.Vector4(0,0,0,-99)),B=Array.from({length:N},()=>new T.Vector4()),C=Array.from({length:N},()=>new T.Vector4()),D=Array.from({length:N},()=>new T.Vector4());
 // A Abschussort und Zeit, B Zielhöhe, Steigzeit, Radius, Art (0 Kugel, 1 Goldregen, 2 Ring, 3 Knistern, 4 Vulkan), C erste Farbe, D zweite Farbe und Brenndauer
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},px:{value:700},pr:{value:1},A:{value:A},B:{value:B},C:{value:C},D:{value:D}},
  vertexShader:`attribute vec4 q;uniform float t,px,pr;uniform vec4 A[${N}],B[${N}],C[${N}],D[${N}];varying vec4 f;
void main(){int n=int(q.x+.5);vec4 a=A[n],b=B[n],d=D[n];vec3 c=mix(C[n].rgb,d.rgb,step(.5,fract(q.w*${M}.*.5)*step(.5,C[n].a)));float s=t-a.w,art=b.w,hell=0.,gr=1.;vec3 P=a.xyz;
if(s>0.&&art>3.5){ // Vulkan: Funken steigen auf und fallen im Bogen, immer wieder
 float z=.75+q.z*.5,h=mod(s+q.w*7.,z)-q.y*.07;if(h>0.&&s<d.a&&s-h>-.05){vec3 v=vec3(position.x*.9,5.+3.4*q.z,position.z*.9);P+=v*h-vec3(0.,4.6*h*h,0.);hell=(1.-h/z)*(1.-q.y)*1.1*smoothstep(0.,.5,s)*smoothstep(d.a,d.a-.8,s);gr=.10;}}
else if(s>0.&&s<b.y){ // Aufstieg mit kurzem Schweif
 float k=q.w*${M}.;if(k<9.){float h=max(0.,s-(k+q.y)*.030),w=h/b.y;P.y+=(b.x)*(1.-(1.-w)*(1.-w));P.x+=sin(h*9.+q.x)*.35;hell=(1.-k/9.)*.75;gr=.55;c=vec3(1.,.72,.36);}}
else if(s>=b.y){float h=s-b.y-q.y*(art==1.?.40:.20),l=d.a;if(h>0.&&h<l){vec3 r=position;if(art==2.)r=normalize(vec3(r.x,r.y*.10,r.z))*(.96+.08*q.z);float k=art==1.?1.5:2.6,w=(1.-exp(-k*h))/(1.-exp(-k*1.6));if(art==2.){float o=q.x*1.7;r.yz=mat2(cos(o),sin(o),-sin(o),cos(o))*r.yz;}
 P+=vec3(0.,b.x,0.)+r*b.z*w-vec3(0.,(art==1.?3.6:1.9)*h*h,0.);hell=pow(1.-h/l,1.25)*(1.-q.y*.86);gr=.80;if(art==3.&&h>.55)hell*=2.4*step(.62,fract(sin(q.z*91.+floor(t*17.)*7.7)*431.7));hell*=1.5+2.4*exp(-h*7.);}}
if(hell<=.004){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;f=vec4(0.);return;}
vec4 v=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*v;float e=gr*px*projectionMatrix[1][1]/max(1.,-v.z);gl_PointSize=clamp(e,2.2*pr,${modern?'15.':'11.'}*pr);f=vec4(c,hell*min(1.,.45+e/pr*.35));}`,
  fragmentShader:`varying vec4 f;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float k=(1.-d)*(1.-d);gl_FragColor=vec4((f.rgb*1.25+vec3(.75)*smoothstep(.45,0.,d))*f.a*(.35*(1.-d)+k),1.);
#include <colorspace_fragment>
}`});
 const o=new T.Points(g,m);o.name='Feuerwerk';o.frustumCulled=false;o.renderOrder=8;o.visible=false;o.userData.beweglich=1;W.add(o);
 // ---- Töne: vorab gerechnete Knalle, leiser und dumpfer mit der Entfernung und so spät, wie der Schall eben braucht
 // Sie haben einen eigenen Ausgang: Zusammen mit dem Motor würde der Pegelwächter sie wegdrücken
 let kn=null,aus_=null;const heul=[],laeuft=[];const wohin=t=>{const A_=t.A,d=t.V.druck;if(aus_?.d!==d){const c=A_.createDynamicsCompressor(),g=A_.createGain();c.threshold.value=-9;c.knee.value=8;c.ratio.value=5;c.attack.value=.002;c.release.value=.12;g.gain.value=.95;c.connect(g);g.connect(d.spaet||d);aus_={d,c}}return aus_.c},R=24000,bau=A_=>kn=[.9,1.1,.7].map((l,i)=>{const b=A_.createBuffer(1,l*R|0,R),d=b.getChannelData(0);let y=0;for(let k=0;k<d.length;k++){const s=k/R;y+=((zu()*2-1)-y)*(.55*Math.exp(-s*16)+.055);d[k]=y*(Math.min(1,s*900))*(2.6*Math.exp(-s*(17+i*5))+1.5*Math.exp(-s*4.6))}return b}),
 knall=(t,w,laut,x,z,ich,spaet=0,hoch=1)=>{if(!t?.A||!t.V?.druck||t.A.state!='running')return;const A_=t.A,d=Math.hypot(x-ich.x,z+ich.y),v=laut*2.6*Math.min(1,95/(d+45));if(v<.012)return;if(!kn)bau(A_);const s=A_.createBufferSource(),l=A_.createBiquadFilter(),g=A_.createGain(),n=A_.createStereoPanner?.(),wann=A_.currentTime+spaet+d/343;s.buffer=kn[w];s.playbackRate.value=hoch*(.85+zu()*.3);l.type='lowpass';l.frequency.value=Math.max(1300,9500*Math.exp(-d/260));g.gain.value=v;
   if(n){n.pan.value=Math.max(-.8,Math.min(.8,(-(x-ich.x)*Math.sin(ich.psi)+(-z-ich.y)*Math.cos(ich.psi))/-Math.max(20,d)));s.connect(l).connect(g).connect(n).connect(wohin(t))}else s.connect(l).connect(g).connect(wohin(t));s.start(wann);s.stop(wann+1.4)},
 // Heuler: fünf vorab gerechnete Töne. Schrill mit Obertönen, die Stimme zittert schnell, dazu etwas Zischen vom Treibsatz.
 // 0 steigt, 1 steigt und fällt, 2 heult wie eine Sirene, 3 trällert, 4 kurz und fallend für die Pfeifer nach dem Knall
 KURVE=[u=>1050*2.7**(u**1.25),u=>(u<.42?1300+1750*Math.sin(u/.42*Math.PI/2):3050-1500*((u-.42)/.58)**1.3),(u,s)=>1500+900*u+520*Math.sin(s*14),(u,s)=>(950+1500*u)*(1+.13*Math.sin(s*58)),u=>3000*.42**u],
 baueHeul=A_=>{const i=heul.length,l=i==4?.8:1.6,b=A_.createBuffer(1,l*R|0,R),d=b.getChannelData(0),k=KURVE[i];let p=0,y=0;for(let n=0;n<d.length;n++){const s=n/R,u=s/l,f=k(u,s)*(1+.014*Math.sin(s*214)+.007*Math.sin(s*337));p+=f/R*6.28318;const r=zu()*2-1;y+=(r-y)*.5;
   d[n]=((Math.sin(p)+.42*Math.sin(2*p+.6)+.20*Math.sin(3*p))*(.80+.20*Math.sin(s*173))*.55+(r-y)*.20)*Math.min(1,s*16)*Math.min(1,(l-s)*14)*(.62+.38*u)}heul.push(b)},
 // wie der Knall: aus der richtigen Richtung, mit der Entfernung leiser und dumpfer. Höchstens vier gleichzeitig
 pfiff=(t,x,z,ich,dauer,art,laut=1,spaet=0)=>{if(!t?.A||!t.V?.druck||t.A.state!='running'||!heul[art])return;const A_=t.A,d=Math.hypot(x-ich.x,z+ich.y),v=.40*laut*Math.min(1,120/(d+60));if(v<.02||laeuft.filter(q=>q>A_.currentTime).length>=(modern?4:3))return;
   const s=A_.createBufferSource(),l=A_.createBiquadFilter(),g=A_.createGain(),n=A_.createStereoPanner?.(),w=A_.currentTime+spaet+d/343;s.buffer=heul[art];s.playbackRate.value=heul[art].duration/dauer*(art==4?1:.94+zu()*.12);l.type='lowpass';l.frequency.value=Math.max(2600,9500*Math.exp(-d/420));g.gain.value=v;laeuft.push(w+dauer);if(laeuft.length>8)laeuft.shift();
   if(n){n.pan.value=Math.max(-.8,Math.min(.8,(-(x-ich.x)*Math.sin(ich.psi)+(-z-ich.y)*Math.cos(ich.psi))/-Math.max(20,d)));s.connect(l).connect(g).connect(n).connect(wohin(t))}else s.connect(l).connect(g).connect(wohin(t));s.start(w);s.stop(w+dauer+.1)};
 let an=false,zeit=0,ende=0,bald=.4,boden=1,nr=0,blitz=0,grund=0,zuletzt=-1;const offen=[]; // offen: Knalle, die beim Platzen kommen
 const platz=()=>{for(let k=0;k<N;k++){const j=(nr+k)%N;if(zeit>A[j].w+(B[j].w>3.5?0:B[j].y)+D[j].w){nr=j+1;return j}}return-1};
 const hemi=()=>u.hemi;
 return{get an(){return an},netz:o,
  setze(x){if(x==an)return;an=x;o.visible=x;offen.length=0;ende=0;for(const a of A)a.w=-99;if(!x&&zuletzt>=0&&hemi().intensity==zuletzt)hemi().intensity=grund;zuletzt=-1;blitz=0},
  // Abschlussfeuerwerk im Ziel, d Sekunden lang, zum Schluss am dichtesten
  finale(d){if(!an)return;ende=zeit+d;bald=Math.min(bald,.25)},stille(){ende=0},
  // S: Strecke in Fahrtrichtung, c: eigenes Auto, ton: {A,V}, h: Bildhöhe in Punkten
  schritt(dt,S,c,ton,h){if(!an)return;const pr=R_.getPixelRatio();m.uniforms.px.value=h/2*pr;m.uniforms.pr.value=pr;if(dt){zeit+=dt;m.uniforms.t.value=zeit;/* je Bild ein Ton, damit nichts stockt */if(heul.length<5&&ton?.A)baueHeul(ton.A);
    // Der nächste Ort vor dem Auto, höchstens zwei Kilometer weit
    let a=c.i+6,b=c.i+90,nah=1;const fin=zeit<ende,rest=ende-zeit;if(S.offen&&!fin&&c.i<S.zielI-60){const O=S.namen.find(q=>q[1]>c.i+8);if(!O||O[0]>c.i+420)a=-1;else{a=Math.max(c.i+6,O[0]);b=Math.min(O[1],Math.max(a+26,c.i+115));nah=O[0]-c.i<60?1:O[0]-c.i<180?.7:.45}}
    if(a>=0&&(bald-=dt)<=0){bald=fin?(rest<2.6?.05+zu()*.09:.10+zu()*.20)*(modern?1:1.5):(.12+zu()*.5)/nah*(modern?1:1.35);const j=platz();if(j>=0){const w=zu();
       // Im Ort vor dem Auto und so hoch, dass die Rakete im Bild über den Dächern platzt, sonst weit weg über dem nächsten Ort
       let P,hoehe,gross=1,i=Math.min(S.n-3,Math.floor(a+zu()*(b-a))%S.n);const fern=S.offen&&!fin&&a>c.i+45;if(fern){P=S.punkt(i,0,(zu()-.5)*150);hoehe=70+zu()*70;gross=1.35}
       else{const d=150+zu()*zu()*300,s=(zu()-.5)*d*.9,C=Math.cos(c.psi),Q=Math.sin(c.psi);P=[c.x+C*d-Q*s,c.y+Q*d+C*s];i=c.i;hoehe=Math.max(24,d*(.12+zu()*(fin?.20:.14)));if(fin)gross=1.2+zu()*.35}
       const art=fin&&rest<2.6?(w<.6?1:3):w<.44?0:w<.64?1:w<.78?2:3,auf=1.0+hoehe/110*.7,r=((art==1?25:art==2?22:20)+zu()*13)*gross*Math.min(1,.55+hoehe/90),f=art==1?FARBEN[3]:aus(FARBEN),f2=zu()<.45?aus(FARBEN):f;
       A[j].set(P[0],S.h[i]+2,-P[1],zeit);B[j].set(hoehe,auf,r,art);C[j].set(...f,f2==f?0:1);D[j].set(...f2,art==1?3.3:art==3?2.5:2.1);offen.push([zeit+auf,P[0],-P[1],art,f]);if(zu()<(fin?.45:.6))pfiff(ton,P[0],-P[1],c,auf,zu()*4|0)}}
    // Vulkane und Knallfrösche am Straßenrand, nur im Ort selbst
    if((boden-=dt)<=0){boden=.9+zu()*1.8;const i=c.i+14+(zu()*52|0),im=S.offen?S.namen.some(q=>i>=q[0]&&i<=q[1])&&i<S.n-4:true,k=S.offen?i:i%S.n;if(im){const s=zu()<.5?1:-1,P=S.punkt(k,0,s*((s>0?S.rl:S.rr)[k]+1.1));if(zu()<.55){const j=platz();if(j>=0){const f=aus(FARBEN);A[j].set(P[0],S.h[k]+.15,-P[1],zeit);B[j].set(0,0,0,4);C[j].set(...(zu()<.6?FARBEN[3]:f),1);D[j].set(1,.9,.7,4.5)}}
       else{const z=2+(zu()*6|0);let v=0;for(let q=0;q<z;q++){knall(ton,2,.34,P[0],-P[1],c,v,1.7);v+=.07+zu()*.16}}}}
    for(let k=offen.length-1;k>=0;k--)if(zeit>=offen[k][0]){const[,x,z,art,f]=offen.splice(k,1)[0],d=Math.hypot(x-c.x,z+c.y);knall(ton,art==1?1:0,.62,x,z,c);if(art==3)for(let q=0;q<7;q++)knall(ton,2,.13,x,z,c,.55+zu()*1.3,2.1);if(zu()<.3)for(let q=0;q<3;q++)pfiff(ton,x+zu()*30-15,z+zu()*30-15,c,.5+zu()*.4,4,.55,.12+q*.13);if(d<420)blitz=Math.min(1,blitz+.55*(1-d/420))}
    // Der Schein erhellt kurz die Umgebung, weich und nur ein wenig
    blitz*=Math.exp(-dt*3.4);const H=hemi();if(H.intensity!==zuletzt)grund=H.intensity;zuletzt=H.intensity=grund*(1+blitz*.8)}},
  weg(){g.dispose();m.dispose()}}}
