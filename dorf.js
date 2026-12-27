// Ortsdurchfahrten: Höfe bis an die Häuser, Mauern und Tore dazwischen, geflickter Asphalt, parkende Autos, Hängelampen, Gärten.
// Alles liegt außerhalb der Fahrbahnbegrenzung und wird zu wenigen großen Netzen zusammengefasst.
import * as T from 'three';
import {hash,zu} from './welt.js';
import {makro} from './grafik.js';
// Abschnitte mit Hängelampen am Seil über der Straße
export const HAENGT=[[984,1100]];
// Wo laut Videos Autos am Straßenrand stehen: [von, bis, Seite, Anteil]
const PARKT=[[1798,1812,-1,.8],[2080,2092,-1,.6],[2172,2188,-1,1],[2172,2182,1,.5],[2946,2952,1,.6],[2958,2992,-1,.75],[3288,3322,-1,.9],[60,118,1,.3],[1372,1450,1,.35],[1372,1450,-1,.3],[1016,1100,1,.25]];
export function dorfkern({S,W,n,modern,PB,L,PO,dorf,nah,seite,FA,offen,steg,hoehe,eck,G,asph,pfl,belegt,frei,box,setze,ecke,leu,bildtex,dun,vorn}){
 const im=i=>i>=0&&i<n-1&&!!dorf(i),R={1:S.rl,'-1':S.rr},w_={1:S.wl,'-1':S.wr},zu_=(i,s)=>offen.has(i+'_'+s)||steg.has(i+'_'+s),eng=S.zonen.filter(z=>z.schmal),schmal=i=>eng.some(z=>i>=z.a&&i<z.b);
 const mesh=(g,m,sch)=>{const o=new T.Mesh(g,m);o.castShadow=!!sch;o.receiveShadow=true;o.frustumCulled=false;W.add(o);return o},geo=(p,ix,uv,col,N)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();return g};
 // ---- Lücken zwischen zwei Häusern: Hofmauer, Tor oder Bretterwand auf Höhe der Hausfront
 const E={1:new Float32Array(n),'-1':new Float32Array(n)};
 for(const s of[1,-1]){for(let i=0;i<n;i++)if(vorn(i,s))E[s][i]=FA[s][i]+.35;
  for(let i=1;i<n-1;i++){if(!vorn(i,s)||vorn(i+1,s))continue;let j=i+1;while(j<i+8&&!vorn(j,s)&&im(j)&&!zu_(j,s))j++;if(j>=i+8||!vorn(j,s)||zu_(i,s))continue;
   const a=FA[s][i]+.3,b=FA[s][j]+.3,q=hash(i,s+11),typ=q<.5?9:q<.78?8:0,f=q<.5?[.72,.66,.60]:q<.64?[.26,.17,.11]:[.80,.72,.58],h=q<.5?1.5+hash(i,3)*.9:q<.64?2.5:2.1;for(let k=i+1;k<j;k++)E[s][k]=a+(b-a)*(k-i)/(j-i);if(q>=.78)continue;
   for(let k=i;k<j;k++){const e0=a+(b-a)*(k-i)/(j-i),e1=a+(b-a)*(k+1-i)/(j-i),P=S.punkt(k,0,s*e0),Q=S.punkt(k+1,0,s*e1),P2=S.punkt(k,0,s*(e0+.32)),Q2=S.punkt(k+1,0,s*(e1+.32)),y0=S.h[k]-1.6,y1=S.h[k+1]-1.6,t0=S.h[k]+h,t1=S.h[k+1]+h,l=Math.hypot(P[0]-Q[0],P[1]-Q[1])/3.2,v=(h+1.6)/3.2;
    const A=[P[0],y0,-P[1]],B=[Q[0],y1,-Q[1]],C=[Q[0],t1,-Q[1]],D=[P[0],t0,-P[1]],C2=[Q2[0],t1,-Q2[1]],D2=[P2[0],t0,-P2[1]],A2=[P2[0],y0,-P2[1]],B2=[Q2[0],y1,-Q2[1]],uv=[[0,0],[l,0],[l,v],[0,v]],d=[0,1,2,0,2,3],r=[0,2,1,0,3,2];
    eck(G[typ],[A,B,C,D],uv,f,s>0?d:r);eck(G[typ],[A2,B2,C2,D2],uv,f,s>0?r:d);eck(G[typ],[D,C,C2,D2],[[0,0],[l,0],[l,.1],[0,.1]],f.map(x=>x*.8),s>0?d:r)}}}
 // ---- Hofflächen vom Gehweg bis an die Hausfront
 {const p=[],uv=[],ix=[],col=[];for(const s of[1,-1]){let vor=-1;for(let i=0;i<n;i++){if(!im(i)||!E[s][i]||zu_(i,s)||zu_(i-1,s)||zu_(i+1,s)){vor=-1;if(!(im(i)&&!zu_(i,s)&&(E[s][i-1]||E[s][i+1])))continue}
   const r=R[s][i]+.06,e=E[s][i]||r+1.2,o=p.length/3,v=.82+.3*hash(i>>2,s+7);for(const[t,y]of[[0,.088],[.5,.06],[1,.02]]){const q=S.punkt(i,0,s*(r+(Math.max(e,r+.4)-r)*t));p.push(q[0],S.h[i]+y,-q[1]);uv.push(q[0]/4,q[1]/4);col.push(v,v*.97,v*.92)}
   if(vor>=0)for(const m of[0,1]){const a=vor+m,b=a+1,c=o+m,d=c+1;s>0?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}vor=o}}
  if(ix.length)mesh(geo(p,ix,uv,col),makro(PB({map:asph,vertexColors:true,color:0xb3a998,roughness:.95,...PO(-1)}),{s:1/14,st:.5}))}
 // ---- Flickenteppich: Asphaltflicken mit Fugen, Leitungsgräben und Schachtdeckel. In der Engstelle dicht an dicht
 {const p=[],uv=[],ix=[],col=[],flick=(i,f,len,e0,e1,c,fuge)=>{const N=Math.max(1,Math.ceil(len/5)),o=p.length/3,jit=()=>(zu()-.5)*.16;let ok=true;const reihe=[];for(let k=0;k<=N;k++){const t=i+f+len/5*k/N,j=t|0;if(j>=n-2||j<1){ok=false;break}const g=t-j,lim=.10,a=Math.max(-S.wr[j]+lim,e0+jit()),b=Math.min(S.wl[j]-lim,e1+jit());if(b-a<.25){ok=false;break}reihe.push([j,g,a,b])}if(!ok)return;
   const setz=(L_,R_,y,c)=>{const o=p.length/3;reihe.forEach((q,k)=>{for(const e of[L_(q,k),R_(q,k)]){const v=S.punkt(q[0],q[1],e);p.push(v[0],S.at(S.h,q[0],q[1])+y,-v[1]);uv.push(v[0]/2.6,v[1]/2.6);col.push(...c)}if(k){const a=o+k*2-2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}})};
   if(fuge){const u=.055;setz(q=>q[2]-u,q=>q[3]+u,.0325,[.24,.24,.25])}setz(q=>q[2],q=>q[3],.0335,c)};
  const ton=()=>{const v=zu(),t=v<.36?.66+zu()*.16:v<.74?.88+zu()*.14:1.10+zu()*.16;return[t,t*.99,t*.975]};
  for(let i=2;i<n-8;i++){const ort=im(i),e=eng.some(z=>i>=z.a-22&&i<z.b+4);let m=e?1.9:ort?.30:.04;for(;m>0;m--){if(zu()>=m)continue;const lang=zu()<(e?.30:.4),b=lang?.45+zu()*.5:.7+zu()*1.9,l=lang?9+zu()*24:.9+zu()*(e?5.5:4),W_=S.wl[i]+S.wr[i],x=-S.wr[i]+zu()*Math.max(.2,W_-b);flick(i,zu(),l,x,x+b,ton(),zu()<.8)}}
  // Schachtdeckel
  for(let i=6;i<n-6;i++)if(im(i)&&hash(i,77)<.13){const e=(hash(i,5)-.5)*2.4,c=S.punkt(i,0,e),o=p.length/3,h=S.h[i];p.push(c[0],h+.0345,-c[1]);uv.push(0,0);col.push(.42,.40,.39);for(let k=0;k<12;k++){const a=k/12*6.2832,X=c[0]+Math.cos(a)*.34,Y=c[1]+Math.sin(a)*.34;p.push(X,S.h[i]+.0345,-Y);uv.push(X,Y);col.push(.3,.29,.28);ix.push(o,o+1+k,o+1+(k+1)%12)}}
  const m=makro(PB({map:asph,vertexColors:true,color:modern?0xd9d7d6:0xffffff,roughness:.95,...PO(3)}),{s:1/30,st:.3});m.userData.nass=1;m.side=T.DoubleSide;const g=geo(p,ix,uv,col),N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,0);mesh(g,m)}
 // ---- Parkende Autos, frei erfunden: Kleinwagen, Kombi, Transporter
 {const p=[],ix=[],col=[],F=[[.62,.63,.65],[.08,.08,.09],[.82,.82,.80],[.16,.22,.36],[.42,.06,.06],[.28,.30,.32],[.46,.50,.46],[.13,.24,.20]],GL=[.035,.045,.055],RU=[.03,.03,.032];
  const flaeche=(P,c)=>{const o=p.length/3;for(const q of P){p.push(...q);col.push(...c)}for(let k=1;k<P.length-1;k++)ix.push(o,o+k,o+k+1)};
  const auto=(x,y,h,psi,art,c)=>{const C=Math.cos(psi),N=Math.sin(psi),k=art==2?1.18:1,H=art==2?1.35:1,P=(a,z,b)=>[x+C*a*k-N*b,h+z*H,-(y+N*a*k+C*b)];
   const unten=[[-2.02,.28],[-2.06,.62],[-1.92,.80],[-.98,.95],[1.98,.98],[2.05,.70],[2.02,.28]],oben=art==0?[[-1.02,.94],[-.38,1.42],[1.10,1.46],[1.86,.97]]:art==1?[[-1.02,.94],[-.38,1.42],[1.62,1.45],[2.0,.97]]:[[-1.45,.94],[-.95,1.55],[1.96,1.60],[2.0,.97]],b=.87,b1=.84,b2=art==2?.80:.64;
   for(const s of[1,-1]){const Q=unten.map(q=>P(q[0],q[1],s*b));flaeche(s>0?Q.slice().reverse():Q,c);const O=oben.map((q,i)=>P(q[0],q[1],s*(i==0||i==3?b1:b2)));flaeche(s>0?O.slice().reverse():O,art==2?c:GL);if(art==2){const g=[[-1.30,.98],[-.92,1.44],[-.25,1.46],[-.25,.98]].map((q,i)=>P(q[0],q[1],s*(i==0||i==3?b1+.012:b2+.022)));flaeche(s>0?g.reverse():g,GL)}
    for(const a of[-1.28,1.30]){const K=[];for(let t=0;t<10;t++){const w=t/10*6.2832;K.push(P(a+Math.cos(w)*.32/k,(.32+Math.sin(w)*.32)/H,s*(b+.015)))}flaeche(s>0?K.slice().reverse():K,RU);flaeche((s>0?K.slice().reverse():K).map((q,i,A)=>{const m=P(a,.32/H,s*(b+.03));return[m[0]+(q[0]-m[0])*.58,m[1]+(q[1]-m[1])*.58,m[2]+(q[2]-m[2])*.58]}),[.42,.43,.45])}
    const l=(a,z,d,f)=>{const g=[P(a,z,s*.78),P(a,z,s*.45),P(a,z+.13,s*.45),P(a,z+.13,s*.78)];flaeche((s>0)==d?g:g.reverse(),f)};l(-2.075,.60,false,[.92,.92,.88]);l(2.065,.72,true,[.45,.02,.02])}
   for(let i=0;i<unten.length-1;i++)flaeche([P(unten[i][0],unten[i][1],b),P(unten[i][0],unten[i][1],-b),P(unten[i+1][0],unten[i+1][1],-b),P(unten[i+1][0],unten[i+1][1],b)].reverse(),c);
   for(let i=0;i<3;i++){const u=i==0?b1:b2,v=i==2?b1:b2;flaeche([P(oben[i][0],oben[i][1],u),P(oben[i][0],oben[i][1],-u),P(oben[i+1][0],oben[i+1][1],-v),P(oben[i+1][0],oben[i+1][1],v)].reverse(),i==1?c:GL)}};
  const platz=new Set();for(const[a,b,s,an]of PARKT)for(let i=a;i<b;i++){if(!im(i)||zu_(i,s)||zu_(i-1,s)||zu_(i+1,s)||platz.has((i-1)+'_'+s)||hash(i,s+31)>an)continue;const e=R[s][i]+1.02;if(!E[s][i]||FA[s][i]<e+1.15||FA[s][i+1]<e+1.15||FA[s][Math.max(0,i-1)]<e+1.15)continue;platz.add(i+'_'+s);const q=S.punkt(i,.4,s*(e+hash(i,9)*.12)),t=hash(i,s+3);auto(q[0],q[1],S.at(S.h,i,.4)+.06,q[2]+(s>0?0:Math.PI),t<.55?0:t<.86?1:2,F[hash(i,s+19)*F.length|0])}
  // einzelne Autos in den Höfen
  for(let i=8;i<n-8;i++)for(const s of[1,-1]){if(!vorn(i,s)||zu_(i,s)||hash(i,s+41)>.10||platz.has(i+'_'+s)||platz.has((i-1)+'_'+s)||platz.has((i+1)+'_'+s))continue;const e=R[s][i]+1.5;if(!E[s][i]||FA[s][i]<e+1.3||FA[s][i+1]<e+1.3||FA[s][i-1]<e+1.3)continue;platz.add(i+'_'+s);const q=S.punkt(i,0,s*e);auto(q[0],q[1],S.h[i]+.05,q[2]+(hash(i,6)<.5?0:Math.PI)+(hash(i,8)-.5)*.12,hash(i,4)<.7?0:1,F[hash(i,s+23)*F.length|0])}
  if(ix.length){const g0=geo(p,ix,null,col).toNonIndexed();g0.computeVertexNormals();const m=g0.attributes.position.count,I=new Uint32Array(m);for(let i=0;i<m;i++)I[i]=i;g0.setIndex(new T.BufferAttribute(I,1));const o=mesh(g0,PB({vertexColors:true,roughness:.34,metalness:.25,envMapIntensity:.9},true),true);o.material.side=T.DoubleSide;W.userData.parker=platz.size}}
 // ---- Hängelampen am Seil quer über die Straße
 {const st=Math.max(4,Math.round(40/S.ds)),haengt=i=>HAENGT.some(q=>i>=q[0]&&i<q[1]),seil=L({color:0x24262a}),ka=L({color:0x9aa0a4}),gl=leu(L({color:0xf4f1e2}),1.2);W.userData.haengt=haengt;for(let i=st>>1;i<n-3;i+=st){if(!im(i)||!haengt(i))continue;const g=setze(ecke(i,0)),a=Math.min(12,FA[1][i]>40?R[1][i]+1:FA[1][i]),b=Math.min(12,FA[-1][i]>40?R[-1][i]+1:FA[-1][i]);
   // z zeigt nach rechts
   const l=box(g,0,6.62,(b-a)/2,.022,.022,a+b,seil);l.castShadow=false;box(g,0,6.38,0,.26,.14,.62,ka);const u=box(g,0,6.29,0,.22,.05,.54,gl);u.castShadow=false;box(g,0,6.52,0,.03,.24,.03,seil);for(const[e,s]of[[-a,1],[b,-1]])if(FA[s][i]>40||FA[s][i]>9)box(g,0,3.3,e,.16,6.8,.16,ka)}}
 // ---- Vorfahrtstraße: gelbe Raute vor den Einmündungen im Ort
 {const t=bildtex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.translate(64,64);g.rotate(Math.PI/4);g.fillStyle='#f4f4f0';g.fillRect(-43,-43,86,86);g.strokeStyle='#222';g.lineWidth=2;g.strokeRect(-43,-43,86,86);g.fillStyle='#f6bd00';g.fillRect(-29,-29,58,58)}),m=leu(L({map:t,transparent:true,alphaTest:.5}),.15);let zul=-99;
  for(const q of S.luecke.slice().sort((a,b)=>a[0]-b[0])){const i=Math.floor(q[0])-3,j=Math.ceil(q[1])+3;if(!im(i)||!im(j)||i-zul<22)continue;zul=i;for(const[k,s]of[[i,-1],[j,1]]){if(zu_(k,s))continue;const g=setze(ecke(k,s*(w_[s][k]+.55)),s>0?Math.PI:0),o=new T.Mesh(new T.PlaneGeometry(.95,.95),m);o.position.set(-.05,2.55,0);o.rotation.y=-Math.PI/2;g.add(o);box(g,0,1.4,0,.06,2.8,.06,dun)}}}
 // ---- Gärten: Bäume und Büsche zwischen und hinter den Häusern
 const B=[];{const orte=S.namen,z=modern?1500:420;for(let q=0;q<z;q++){const o=orte[zu()*orte.length|0],i=Math.min(n-2,o[0]+zu()*(o[1]-o[0])|0),s=zu()<.5?-1:1,e=R[s][i]+5+zu()**1.3*75,p=S.punkt(i,zu(),s*e),[d,j]=nah(p[0],p[1]);if(j<0||d<R[s][j]+4.5||belegt.has(Math.floor(p[0]/6)+'_'+Math.floor(p[1]/6))||frei.some(f=>Math.abs(f[0]-p[0])<f[2]&&Math.abs(f[1]-p[1])<f[2]))continue;if(FA[s][j]<40&&d<FA[s][j]+1)continue;const h=hoehe(p[0],p[1]);if(h===null)continue;const busch=zu()<.45,v=.74+zu()*.42;B.push(busch?{x:p[0],y:h-.7,z:-p[1],h:1.8+zu()*1.6,b:1.2+zu()*.5,art:1,f:[v*1.05,v,v*.78]}:{x:p[0],y:h-.3,z:-p[1],h:4.5+zu()*6,art:zu()<.13?0:1,f:[v*(.95+zu()*.3),v,v*.84]})}}
 return B}
