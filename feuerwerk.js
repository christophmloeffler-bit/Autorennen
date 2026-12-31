// Silvester: Raketen, Vulkane und Knaller in den Orten. Nur am 31. Dezember und am 1. Januar, nur bei Nachtfahrt.
// Alle Funken stecken in einem einzigen Netz und fliegen auf der Grafikkarte, der Rechner gibt nur Ort, Zeit und Farbe jeder Rakete vor.
import * as T from 'three';
export const silvester=(d=new Date())=>d.getMonth()==11&&d.getDate()==31||d.getMonth()==0&&d.getDate()==1;
// ---- Die Töne: echte Aufnahmen aus raketen.mp3 (Quellen in der Hilfe). TEIL: [Anfang, Länge] in Sekunden,
// k Knalle (0–6 große, 7–10 kleine Kracher), n Knistern, h Heuler
const TEIL={"k":[[0.15,1.4],[1.7,1.4],[3.25,1.4],[4.8,1.6],[6.55,1.9],[8.6,1.5],[10.25,1.5],[11.9,0.38],[12.43,0.38],[12.96,0.38],[13.49,0.42]],"n":[[14.06,1.15],[15.36,1.5]],"h":[[17.01,1.79],[18.95,1.18],[20.28,0.83],[21.26,1.09],[22.5,0.95]]};
async function aufnahmen(A){const r=await fetch('raketen.mp3');if(!r.ok)throw Error('raketen.mp3');const b=await A.decodeAudioData(await r.arrayBuffer()),d=b.getChannelData(0),R=b.sampleRate;
 // Je nach Browser beginnt eine MP3 ein paar Hundertstel später. Der erste Knall verrät, wie viel
 let v=0,m=0;const[p0]=TEIL.k[0],ab=Math.max(0,(p0-.12)*R|0),bis=(p0+.16)*R|0;for(let i=ab;i<bis;i++)m=Math.max(m,Math.abs(d[i]));for(let i=ab;i<bis;i++)if(Math.abs(d[i])>m*.3){v=i/R-p0-.004;break}
 const o={};for(const k in TEIL)o[k]=TEIL[k].map(([p,l])=>{const a=Math.max(0,(p+v)*R|0),n=Math.min(d.length-a,l*R|0),c=A.createBuffer(1,n,R);c.getChannelData(0).set(d.subarray(a,a+n));return c});return o}
// Klappt das Laden nicht, springen diese gerechneten Töne ein. KR: Abtastrate
export const KR=32000;const rau=()=>Math.random()*2-1;
// Knall im Freien: harter Riss, kurzer Druckstoß im Bauch und danach nur ein leises, unregelmäßiges Grollen von Hängen und Häusern.
// Kein gleichmäßig ausklingendes Rauschen, denn das klingt nach einem hohlen Raum. n: 0 normal, 1 schwer, 2 kleiner Kracher
export function knallTon(n){const l=[1.5,1.9,.35][n],N=l*KR|0,d=new Float32Array(N),tief=[78,58,150][n],bauch=[.10,.15,.035][n],hall=[.16,.22,.05][n],gro=new Float32Array(KR*.09|0);let a=0,b=0,p=0;
 for(let i=0;i<N;i++){const s=i/KR,r=rau(),f=.10+.75*Math.exp(-s*55);a+=(r-a)*f;b+=(a-b)*.75;p+=6.28318*tief*(.55+1.1*Math.exp(-s*26))/KR;
  d[i]=r*1.0*Math.exp(-s*(n==2?420:300))+(r-a)*.55*Math.exp(-s*(n==2?170:85))+b*2.1*Math.exp(-s*(n==2?70:23))+Math.sin(p)*1.15*Math.exp(-s/bauch)*Math.min(1,s*700)}
 // Grollen: viele kurze dumpfe Stöße, unregelmäßig verteilt, immer leiser
 {let y=0,z=0,w=0;for(let i=0;i<N;i++){const s=i/KR;w+=(rau()-w)*.03;z+=(w-z)*.05;d[i]+=z*hall*9*Math.min(1,s*14)*Math.exp(-s*3.4)}z=0;for(let i=0;i<gro.length;i++){const u=i/gro.length;y+=(rau()-y)*.055;z+=(y-z)*.09;gro[i]=z*Math.sin(u*Math.PI)**1.5*6}}
 for(let k=0,m=n==2?3:n?34:24;k<m;k++){const s=.05+(l-.2)*Math.random()**1.5,v=hall*Math.exp(-s*2.6)*(.35+Math.random()),o=s*KR|0,q=.7+Math.random()*.7;for(let i=0;o+i<N&&i*q<gro.length-1;i++)d[o+i]+=gro[i*q|0]*v*2.4}
 let m=0;for(let i=0;i<N;i++){d[i]=Math.tanh(d[i]*1.15);m=Math.max(m,Math.abs(d[i]))}for(let i=0;i<N;i++)d[i]*=.98/m*Math.min(1,(N-i)/(KR*.05));return d}
// Heuler: tiefe, raue Stimme wie eine Sirene, zwei leicht verstimmte Sägezähne durch einen wandernden Klangkörper („huuuiiiuuu“), dazu das Fauchen des Treibsatzes.
// 0 heult einmal auf, 1 auf und wieder ab, 2 zweimal auf und ab, 3 kreischt rau, 4 kurz und fallend für die kleinen nach dem Knall
const BOGEN=[u=>330+870*u**1.7,u=>340+820*Math.sin(Math.min(1,u*1.08)*Math.PI)**1.2,u=>360+260*u+470*Math.abs(Math.sin(u*Math.PI*2))**1.3,(u,s)=>(430+650*u)*(1+.10*Math.sin(s*6.28318*23)),u=>1150*.36**u];
export function heulTon(n){const l=n==4?.8:1.7,N=l*KR|0,d=new Float32Array(N),K=BOGEN[n];let p=0,q=0,z=0,j=0,lp=0,b1=0,b2=0,c1=0,c2=0,h=0,m=0;const saege=x=>2*(x-Math.floor(x))-1;
 for(let i=0;i<N;i++){const s=i/KR,u=s/l,r=rau();j+=(r-j)*.004;const f=K(u,s)*(1+j*.55+.012*Math.sin(s*31));p+=f/KR;q+=f*1.009/KR;z+=f*.5/KR;
  const x=(saege(p)+saege(q)*.8)*.5+saege(z)*.16;
  // Klangkörper: zwei Resonanzen, die mit der Tonhöhe aufgehen
  const w1=6.28318*(520+f*.75)/KR,w2=6.28318*(1500+f*1.15)/KR;b1+=w1*b2;b2+=w1*(x-b1-b2*.42);c1+=w2*c2;c2+=w2*(x-c1-c2*.38);lp+=(x-lp)*.16;h+=(r-h)*.22;
  const rauh=n==3?.55+.45*Math.sin(s*6.28318*46):.80+.20*Math.sin(s*6.28318*34+j*30);
  d[i]=((lp*.55+b2*.42+c2*.20)*rauh+(r-h)*.10+h*.07)*Math.min(1,s*9)*Math.min(1,(l-s)*11)*(.55+.45*Math.sin(Math.min(1,u*1.4)*Math.PI/2));m=Math.max(m,Math.abs(d[i]))}
 for(let i=0;i<N;i++)d[i]*=.9/m;return d}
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
 let aus_=null;const kn=[],heul=[],laeuft=[];const wohin=t=>{const A_=t.A,d=t.V.druck;if(aus_?.d!==d){const c=A_.createDynamicsCompressor(),g=A_.createGain();c.threshold.value=-7;c.knee.value=6;c.ratio.value=4;/* spät zupacken, sonst verliert der Knall seine Spitze und klingt dumpf */c.attack.value=.007;c.release.value=.09;g.gain.value=.95;c.connect(g);g.connect(d.spaet||d);aus_={d,c}}return aus_.c},
 // Einen Ton aus der richtigen Richtung abspielen: mit der Entfernung leiser und dumpfer und so spät, wie der Schall eben braucht
 spiel=(t,buf,rate,v,x,z,ich,spaet,weich,ab=0)=>{const A_=t.A,d=Math.hypot(x-ich.x,z+ich.y),s=A_.createBufferSource(),l=A_.createBiquadFilter(),g=A_.createGain(),n=A_.createStereoPanner?.(),w=A_.currentTime+spaet+d/343;s.buffer=buf;s.playbackRate.value=rate;l.type='lowpass';l.frequency.value=Math.max(echt?4500:3200,16000*Math.exp(-d/weich));g.gain.value=v;
   if(n){n.pan.value=Math.max(-.8,Math.min(.8,(-(x-ich.x)*Math.sin(ich.psi)+(-z-ich.y)*Math.cos(ich.psi))/-Math.max(20,d)));s.connect(l).connect(g).connect(n).connect(wohin(t))}else s.connect(l).connect(g).connect(wohin(t));s.start(w,ab);s.onended=()=>(n||g).disconnect();return w},
 bereit=t=>t?.A&&t.V?.druck&&t.A.state=='running',weit=(x,z,ich)=>Math.hypot(x-ich.x,z+ich.y),
 // w: 0 und 1 große Knalle, 2 kleiner Kracher
 knall=(t,w,laut,x,z,ich,spaet=0,hoch=1)=>{if(!bereit(t))return;const v=laut*2.6*Math.min(1,95/(weit(x,z,ich)+45));if(v<.012)return;if(echt)spiel(t,echt.k[w==2?7+(zu()*4|0):zu()*7|0],w==2?.95+zu()*.35:.80+zu()*.32,v*(w==2?1.3:1.9),x,z,ich,spaet,600);else if(kn[w])spiel(t,kn[w],hoch*(.85+zu()*.3),v,x,z,ich,spaet,420)},
 knistern=(t,laut,x,z,ich,spaet)=>{if(!bereit(t))return;const v=laut*2.6*Math.min(1,95/(weit(x,z,ich)+45));if(v<.012)return;if(echt)spiel(t,aus(echt.n),.9+zu()*.25,v,x,z,ich,spaet,600);else for(let q=0;q<7;q++)knall(t,2,laut*.45,x,z,ich,spaet+zu()*1.3,2.1)},
 // Heuler: Der Ton endet genau mit dem Knall. Höchstens vier gleichzeitig. klein: die Pfeifer nach dem Knall
 pfiff=(t,x,z,ich,dauer,art,laut=1,spaet=0,klein=false)=>{if(!bereit(t))return;const v=.42*laut*Math.min(1,120/(weit(x,z,ich)+60)),A_=t.A;if(v<.02||laeuft.filter(q=>q>A_.currentTime).length>=(modern?4:3))return;let w;
   if(echt){const i=klein?2+(zu()*3|0):zu()*5|0,b=echt.h[i],q=klein?1.05+zu()*.4:Math.max(i<2?.70:.54,Math.min(i<2?1.02:.82,b.duration/dauer*(.95+zu()*.1))),l=b.duration/q;w=spiel(t,b,q,v*(i<2?1.05:.9),x,z,ich,spaet+(klein?0:Math.max(0,dauer-l)),600,klein?0:Math.max(0,l-dauer)*q)}
   else if(heul[art])w=spiel(t,heul[art],heul[art].duration/dauer*(art==4?1:.94+zu()*.12),v,x,z,ich,spaet,420);if(w){laeuft.push(w+dauer);if(laeuft.length>8)laeuft.shift()}};
 let echt=null,laedt=false;
 let an=false,zeit=0,ende=0,bald=.4,boden=1,nr=0,blitz=0,grund=0,zuletzt=-1;const offen=[]; // offen: Knalle, die beim Platzen kommen
 const platz=()=>{for(let k=0;k<N;k++){const j=(nr+k)%N;if(zeit>A[j].w+(B[j].w>3.5?0:B[j].y)+D[j].w){nr=j+1;return j}}return-1};
 const hemi=()=>u.hemi;
 return{get an(){return an},netz:o,
  setze(x){if(x==an)return;an=x;o.visible=x;offen.length=0;ende=0;for(const a of A)a.w=-99;if(!x&&zuletzt>=0&&hemi().intensity==zuletzt)hemi().intensity=grund;zuletzt=-1;blitz=0},
  // Abschlussfeuerwerk im Ziel, d Sekunden lang, zum Schluss am dichtesten
  finale(d){if(!an)return;ende=zeit+d;bald=Math.min(bald,.25)},stille(){ende=0},
  // S: Strecke in Fahrtrichtung, c: eigenes Auto, ton: {A,V}, h: Bildhöhe in Punkten
  schritt(dt,S,c,ton,h){if(!an)return;const pr=R_.getPixelRatio();m.uniforms.px.value=h/2*pr;m.uniforms.pr.value=pr;if(dt){zeit+=dt;m.uniforms.t.value=zeit;/* je Bild ein Ton, damit nichts stockt */if(!laedt&&ton?.A){laedt=true;aufnahmen(ton.A).then(o=>{echt=o},e=>{console.warn('Feuerwerk',e);echt=false})}if(echt===false&&heul.length<5&&ton?.A){if(kn.length<3)kn.push(tonAus(ton.A,knallTon(kn.length)));else heul.push(tonAus(ton.A,heulTon(heul.length)))}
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
    for(let k=offen.length-1;k>=0;k--)if(zeit>=offen[k][0]){const[,x,z,art,f]=offen.splice(k,1)[0],d=Math.hypot(x-c.x,z+c.y);knall(ton,art==1?1:0,.62,x,z,c);if(art==3||echt&&zu()<.18)knistern(ton,.30,x,z,c,.35);if(zu()<.22)for(let q=0;q<3;q++)pfiff(ton,x+zu()*30-15,z+zu()*30-15,c,.5+zu()*.4,4,.45,.15+q*.16,true);if(d<420)blitz=Math.min(1,blitz+.55*(1-d/420))}
    // Der Schein erhellt kurz die Umgebung, weich und nur ein wenig
    blitz*=Math.exp(-dt*3.4);const H=hemi();if(H.intensity!==zuletzt)grund=H.intensity;zuletzt=H.intensity=grund*(1+blitz*.8)}},
  weg(){g.dispose();m.dispose()}}}
