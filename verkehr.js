// Gegenverkehr auf der Landstraße: Autos, Kleinbus, Linienbus und Traktor mit Anhänger. Zum Ein- und Ausschalten.
// Alle halten sich an ihre Spur und ans Tempolimit und warten vor der Engstelle in Selters, bis das Rennen durch ist.
// Der Startplan hängt nur von der Nummer des Rennens ab, so sehen alle Geräte dasselbe. Frei gestaltet, ohne Marken.
import * as T from 'three';
import {parker} from './parker.js';
import {AUTOS} from './physik.js';
const kl=(v,a,b)=>Math.min(b,Math.max(a,v));
// Mehrere einfache Körper zu einem Netz mit Farben je Ecke zusammenfassen
function sammler(){const p=[],n=[],c=[],ix=[],M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion(),V=new T.Vector3(),X={
 dazu(g,f,x=0,y=0,z=0,rx=0,ry=0,rz=0){M.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),new T.Vector3(1,1,1));g=g.index?g:g;g.applyMatrix4(M);const o=p.length/3,a=g.attributes;for(let i=0;i<a.position.count;i++){p.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));n.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));c.push(...f)}if(g.index)for(let i=0;i<g.index.count;i++)ix.push(o+g.index.getX(i));else for(let i=0;i<a.position.count;i++)ix.push(o+i);return X},
 box(f,x,y,z,l,h,b,rz=0,ry=0){return X.dazu(new T.BoxGeometry(l,h,b),f,x,y,z,0,ry,rz)},
 rad(x,r,b,z,f=[.62,.63,.64]){for(const s of[1,-1]){X.dazu(new T.CylinderGeometry(r,r,b,22),[.022,.022,.024],x,r,s*z,Math.PI/2);X.dazu(new T.CylinderGeometry(r*.60,r*.60,b+.03,18),f,x,r,s*z,Math.PI/2);X.dazu(new T.CylinderGeometry(r*.20,r*.20,b+.07,10),f.map(v=>v*.55),x,r,s*z,Math.PI/2)}return X},
 fertig(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g}};return X}
// Kasten mit runden Kanten, Länge entlang x
const rund=(l,h,b,r,f=.10)=>{const s=new T.Shape(),w=b/2-f,k=h/2-f;s.moveTo(-w+r,-k);s.lineTo(w-r,-k);s.quadraticCurveTo(w,-k,w,-k+r);s.lineTo(w,k-r);s.quadraticCurveTo(w,k,w-r,k);s.lineTo(-w+r,k);s.quadraticCurveTo(-w,k,-w,k-r);s.lineTo(-w,-k+r);s.quadraticCurveTo(-w,-k,-w+r,-k);const g=new T.ExtrudeGeometry(s,{depth:l-2*f,bevelEnabled:true,bevelThickness:f,bevelSize:f,bevelSegments:3,curveSegments:5});g.translate(0,0,-l/2+f);g.rotateY(Math.PI/2);return g};
// Alle Modelle schauen nach -x, also dem Rennen entgegen
function linienbus(){const K=sammler(),G=sammler(),W=[.80,.81,.80],T_=[.02,.30,.34],D=[.03,.03,.034],L=11.6;
 K.dazu(rund(L,2.62,2.5,.12),W,0,1.68,0);for(const s of[1,-1]){K.box(T_,.1,.72,s*1.253,L-.75,.46,.012);K.box([.86,.62,.05],.1,.985,s*1.254,L-.75,.05,.012);K.box(D,0,.30,s*1.12,L-.5,.16,.2)}
 K.box([.62,.64,.65],1.2,3.06,0,5.2,.20,1.7);K.box([.62,.64,.65],-3.4,3.04,0,1.5,.16,1.5);
 for(const s of[1,-1]){const tuer=s<0?[[-4.75,1.15],[.35,1.35]]:[];for(let x=-5.1;x<5.2;x+=1.42)if(!tuer.some(t=>x+1.34>t[0]-t[1]/2&&x<t[0]+t[1]/2))G.box([.02,.026,.032],x+.67,2.12,s*1.254,1.34,1.02,.014);for(const[x,b]of tuer){G.box([.02,.026,.032],x,1.62,s*1.258,b,2.12,.014);K.box([.5,.5,.5],x,1.62,s*1.266,.035,2.12,.008)}}
 G.box([.02,.026,.032],-L/2-.004,1.92,0,.014,1.42,2.20);K.box(D,-L/2-.006,2.80,0,.016,.32,1.75);G.box([.02,.026,.032],L/2+.004,2.18,0,.014,.95,1.9);
 K.box(T_,-L/2-.004,.76,0,.014,.55,2.2);K.box(D,-L/2-.02,.44,0,.06,.20,2.25);K.box(D,L/2+.02,.46,0,.06,.24,2.25);K.box([.82,.82,.80],-L/2-.02,.62,0,.02,.11,.50);
 for(const s of[1,-1]){K.box([.88,.89,.86],-L/2-.016,.84,s*.88,.03,.17,.36);K.box([.36,.012,.012],L/2+.016,1.10,s*1.06,.03,.36,.13);K.box(D,-L/2-.12,2.25,s*1.40,.10,.46,.20);K.box(D,-L/2-.02,2.52,s*1.33,.22,.05,.05)}
 for(const x of[-3.55,2.75])for(const s of[1,-1])K.dazu(new T.CylinderGeometry(.60,.60,.05,24),[.012,.012,.013],x,.58,s*1.235,Math.PI/2);K.rad(-3.55,.48,.30,1.115).rad(2.75,.48,.30,1.115);return[K.fertig(),G.fertig()]}
function schlepper(){const K=sammler(),G=sammler(),R=[.42,.035,.022],D=[.028,.028,.03],Fe=[.68,.62,.50],Gr=[.14,.15,.16];
 K.rad(.85,.84,.46,.80,Fe).rad(-1.45,.54,.34,.74,Fe);K.dazu(rund(1.95,.66,.72,.10,.07),R,-1.15,1.30,0);K.box(D,-2.14,1.27,0,.03,.52,.50);K.box(Gr,-1.0,.84,0,2.3,.34,.42);K.box(Gr,.6,1.05,0,1.4,.55,.92);K.box(Gr,-2.25,.72,0,.35,.42,.62);
 for(const s of[1,-1]){K.dazu(new T.TorusGeometry(.93,.05,5,12,Math.PI*.80),R,.85,.86,s*.80,0,0,.35);K.box(R,.85,1.74,s*.80,1.05,.06,.50);K.box([.90,.90,.86],-2.155,1.42,s*.23,.03,.12,.17);K.box([.36,.012,.012],1.36,1.62,s*.82,.04,.12,.20);for(const x of[-.12,1.12])K.box(D,x,2.12,s*.60,.07,1.05,.07);K.box(D,-.30,1.95,s*.98,.05,.30,.17);K.box(D,-.26,1.90,s*.82,.04,.04,.34)}
 K.dazu(rund(1.55,.16,1.42,.06,.05),R,.48,2.70,0);K.box([.95,.45,.03],1.0,2.86,-.45,.13,.16,.13);K.dazu(new T.CylinderGeometry(.045,.05,1.15,10),D,-.55,2.15,.30);
 for(const s of[1,-1])G.box([.03,.04,.045],.5,2.12,s*.61,1.16,.95,.015);G.box([.03,.04,.045],-.14,2.10,0,.015,1.0,1.1);G.box([.03,.04,.045],1.14,2.12,0,.015,.95,1.1);
 // Fahrer, nur als Umriss hinter Glas
 K.box([.10,.16,.30],.62,1.78,0,.26,.55,.42);K.dazu(new T.SphereGeometry(.13,10,8),[.55,.34,.24],.58,2.20,0);K.dazu(new T.CylinderGeometry(.14,.14,.09,10),[.06,.20,.10],.57,2.29,0);return[K.fertig(),G.fertig()]}
function haenger(){const K=sammler(),Gr=[.13,.14,.15],H=[.20,.115,.05],St=[.50,.37,.13],Fe=[.45,.10,.05];K.rad(-1.2,.46,.30,.86,Fe).rad(1.2,.46,.30,.86,Fe);K.box(Gr,0,.96,0,4.4,.17,2.0);K.box(Gr,-2.75,.62,0,1.3,.09,.10);
 for(const s of[1,-1]){K.box(H,0,1.36,s*1.0,4.4,.62,.05);for(const x of[-2.15,-.72,.72,2.15])K.box(Gr,x,1.36,s*1.035,.07,.66,.03);K.box([.36,.012,.012],2.24,.98,s*.80,.03,.12,.22)}for(const x of[-2.2,2.2])K.box(H,x,1.36,0,.05,.62,2.0);
 for(const[x,y]of[[-1.42,1.70],[0,1.70],[1.42,1.70],[-.71,2.72],[.71,2.72]]){K.dazu(new T.CylinderGeometry(.66,.66,1.35,18),St,x,y,0,Math.PI/2);for(const s of[1,-1])K.dazu(new T.CylinderGeometry(.40,.40,.02,14),St.map(v=>v*.72),x,y,s*.68,Math.PI/2)}return[K.fertig()]}
// Länge, Breite, Reisetempo in m/s, Scheinwerfer [x, Höhe, halber Abstand]
const SORTE={auto:{L:4.5,B:1.82,v:21,li:null},van:{L:4.85,B:1.92,v:19.5,li:null},bus:{L:11.6,B:2.5,v:16.5,li:[-5.85,.84,.88]},trecker:{L:9.4,B:2.2,v:9.2,li:[-4.75,1.42,.23]}};
export function verkehr({W,PB,modern}){
 const st={lack:PB({vertexColors:true,roughness:.42,metalness:.08,envMapIntensity:1},true),glas:PB({vertexColors:true,roughness:.08,metalness:.1,envMapIntensity:1.25},true)};st.lack.name='Verkehr';st.glas.name='VerkehrGlas';
 const form={bus:linienbus(),trecker:schlepper(),haenger:haenger()},FA=[[.55,.56,.58],[.045,.046,.05],[.045,.085,.20],[.33,.022,.02],[.16,.17,.185],[.78,.78,.76],[.05,.17,.30],[.30,.33,.30]],pkw=[[0,3],[1,0],[2,2],[3,4],[5,1],[1,6],[2,7]].map(([a,f])=>parker([[0,0,0,0,a,FA[f]]],PB,modern)),bulli=parker([[0,0,0,0,4,FA[5]]],PB,modern);
 for(const q of[...pkw,bulli])for(const o of q)o.material.userData.auto=1;st.lack.userData.auto=st.glas.userData.auto=1;
 // Lichter: Punkt mit Schein, am Tag klein, nachts groß
 const c=document.createElement('canvas');c.width=c.height=64;{const x=c.getContext('2d'),v=x.createRadialGradient(32,32,0,32,32,32);v.addColorStop(0,'#fff');v.addColorStop(.16,'rgba(255,250,236,.85)');v.addColorStop(.45,'rgba(255,240,210,.18)');v.addColorStop(1,'rgba(255,240,210,0)');x.fillStyle=v;x.fillRect(0,0,64,64)}const lt=new T.CanvasTexture(c);lt.colorSpace=T.SRGBColorSpace;
 const lm=new T.SpriteMaterial({map:lt,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:true}),wm=new T.SpriteMaterial({map:lt,color:0xff8a1c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),
  // Fahrtziel in Leuchtschrift vorn am Bus
  sc=document.createElement('canvas');sc.width=256;sc.height=48;const schT=new T.CanvasTexture(sc);schT.colorSpace=T.SRGBColorSpace;const schM=new T.MeshBasicMaterial({map:schT}),schild=t=>{const x=sc.getContext('2d');x.fillStyle='#0a0a0b';x.fillRect(0,0,256,48);x.fillStyle='#ffa31a';x.font='700 34px Barlow, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,128,26,244);schT.needsUpdate=true};
 const teil=l=>{const g=new T.Group();for(const o of l){const m=o.isMesh?o.clone():null;if(m){m.frustumCulled=true;m.castShadow=!/glas/.test(m.name);m.receiveShadow=true;m.geometry.computeBoundingSphere();g.add(m)}}return g},netz=f=>f.map((g,k)=>{const m=new T.Mesh(g,k?st.glas:st.lack);m.name=k?'Verkehr_glas':'Verkehr_lack';m.castShadow=!k;m.receiveShadow=true;return m});
 // Wagen auf Vorrat: von jeder Bauart so viele, wie gleichzeitig zu sehen sein können
 const vorrat=[];const bau=(art,nr,teile,li)=>{const k={art,nr,teile,frei:true,licht:[],warn:[]};for(const t of teile){t.visible=false;W.add(t);t.traverse(o=>{o.userData.beweglich=1})}for(const s of[1,-1]){const a=new T.Sprite(lm),b=new T.Sprite(wm);a.position.set(li[0],li[1],s*li[2]);b.position.set(li[0]-.02,li[1]-.05,s*(li[2]+.12));a.renderOrder=b.renderOrder=6;b.visible=false;teile[0].add(a,b);k.licht.push(a);k.warn.push(b)}vorrat.push(k)};
 pkw.forEach((q,i)=>bau('auto',i,[teil(q)],[-2.24,.62,.62]));for(const i of[0,1])bau('van',i,[teil(bulli)],[-2.44,.72,.66]);
 for(const i of[0,1]){const g=teil(netz(form.bus)),s=new T.Mesh(new T.PlaneGeometry(1.70,.29),schM);s.position.set(-5.818,2.80,0);s.rotation.y=-Math.PI/2;g.add(s);bau('bus',i,[g],SORTE.bus.li)}
 for(const i of[0,1])bau('trecker',i,[teil(netz(form.trecker)),teil(netz(form.haenger))],[-2.18,1.42,.23]);
 // ---- Ablauf
 let S=null,F=[],an=false,nr=0,zeit=0,ev=[];const spur=(i,B)=>{const j=Math.floor(i),w=S.at(S.wl,j,i-j);return Math.min(w*.62,w-B/2-.12)},ort=i=>S.namen.some(q=>i>=q[0]&&i<q[1]);
 const plan=()=>{let z=(nr*7919+977)>>>0;const zu=()=>{z=(z+0x6D2B79F5)|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};F=[];const eng=S.zonen.filter(q=>q.schmal);let k=0;
  for(let i=S.start+(S.namen[0][2]=='Ranstadt'?182:125)+zu()*40;i<S.zielI+1500;i+=150+zu()*125,k++){const w=zu(),art=k==1?'trecker':k==3?'bus':w<.60?'auto':w<.72?'van':w<.87?'bus':'trecker';let j=i;for(const q of eng)if(j>q.a-24&&j<q.b+16){j=q.b+16;i=j}F.push({nr:k,art,...SORTE[art],i:j,f:0,u:0,e:0,tempo:SORTE[art].v*(.92+zu()*.16),steht:0,hup:0,ruf:0,modell:zu(),k:null})}
  for(const q of F){q.u=soll(q);q.e=spur(q.i,q.B)}};
 const soll=q=>{const i=Math.round(q.i),k=Math.max(...[-4,-8,-1,0].map(d=>Math.abs(S.at(S.k,Math.min(S.n-1,Math.max(0,i+d)),0))));return Math.min(q.tempo,ort(i)||ort(i-12)?13.4:99,Math.sqrt(4.2/Math.max(k,1e-4)))};
 const X={get an(){return an},get liste(){return F},models:vorrat,
  start(S_,a,n,ziel='Ranstadt',ab=0){S=S_;an=!!a;nr=n|0;ev=[];zeit=0;schild(ziel);for(const k of vorrat){k.frei=true;for(const t of k.teile)t.visible=false}F=[];if(an){plan();F=F.filter(q=>q.i>ab)}},
  aus(){an=false;F=[];for(const k of vorrat){k.frei=true;for(const t of k.teile)t.visible=false}},
  // Ein Rechenschritt. feld: Rennautos, eigen: die davon, die dieses Gerät rechnet
  takt(dt,feld,eigen){if(!an)return;zeit+=dt;const ds=S.ds,n=S.n;for(const q of F){q.i0=q.i;q.e0=q.e}
   for(let m=0;m<F.length;m++){const q=F[m];if(q.weg)continue;let v=soll(q);
    // wer noch hinter dem Streckenende wartet, fährt erst los, wenn dort niemand ist
    if(q.i>n-9){if(q.i<n-7+q.u*dt/ds&&feld.some(P=>P.c.i>n-150))v=0;else if(q.i>n-6){q.i-=q.u*dt/ds;continue}}
    // Vordermann
    for(let k=m-1;k>=0;k--){const o=F[k];if(o.weg)continue;const l=(q.i-o.i)*ds-(q.L+o.L)/2;v=Math.min(v,Math.max(0,o.u+(l-6)*.55));break}
    // vor der Engstelle warten, bis alle durch sind
    for(const z of S.zonen)if(z.schmal&&q.i>z.b+7&&q.i<z.b+110&&feld.some(P=>!P.ziel&&P.c.i>z.a-700&&P.c.i<z.b+16))v=Math.min(v,Math.sqrt(2*2.2*Math.max(0,(q.i-z.b-9.5)*ds)));
    let not=false;for(const P of feld){const a=P.c,d=(q.i-a.i-a.f)*ds-(q.L+P.D.laenge)/2;if(d<-q.L||d>90)continue;const eng=Math.abs(q.e-a.e)<(q.B+P.D.breite)/2+.1,t=d/Math.max(4,q.u+a.v);if(eng&&(t<1.5||a.v<6&&d<8+q.u*q.u/7)){not=true;v=Math.min(v,Math.max(0,a.v<6?(d-3)*.6:0));if(q.hup<=0&&d>1){q.hup=a.v<3?5:3;q.blink=.7;ev.push({x:a.x,y:a.y,q})}}}
    q.hup-=dt;if(q.blink>0)q.blink-=dt;if(q.steht>0){q.steht-=dt;v=0}
    q.u+=kl(v-q.u,-(not||q.steht>0?7.5:3)*dt,1.3*dt);if(q.u<.02&&v<.05)q.u=0;q.i-=q.u*dt/ds;q.e+=kl(spur(q.i,q.B)-q.e,-1.2*dt,1.2*dt);if(q.i<9)q.weg=true}
   // Zusammenstoß: Streifen kostet etwas Tempo, frontal bremst stark und drückt das Rennauto in seine Spur zurück
   for(const P of eigen){const a=P.c;let hit=false;for(const q of F){if(q.weg||q.i>n-8)continue;const d=(q.i-a.i-a.f)*ds,l=(q.L+P.D.laenge)/2-Math.abs(d),b=(q.B+P.D.breite)/2-Math.abs(q.e-a.e);if(l<=0||b<=0)continue;hit=true;
     const s=a.e>q.e+.9?1:-1,frei=s<0||S.at(S.rl,a.i,a.f)-1.25>q.e+(q.B+P.D.breite)/2,zug=(frei?s:-1)*Math.min(b+.02,(b<.55?9:5.5)*dt);
     if(P.crash!==q){P.crash=q;const wucht=Math.abs(a.v)+q.u;if(b<.55){a.stoss=Math.max(a.stoss,2+wucht*.08);a.v*=.90}else{a.stoss=Math.max(a.stoss,5+wucht*.22);a.v*=.22;q.steht=2.4}q.hup=0;q.blink=1.2;ev.push({x:a.x,y:a.y,q})}
     if(b>=.55&&d>0)a.v=Math.min(a.v,7);a.x-=Math.sin(a.tp)*zug;a.y+=Math.cos(a.tp)*zug;a.e+=zug}
    if(!hit&&P.crash&&Math.abs((P.crash.i-a.i-a.f)*ds)>P.crash.L+4)P.crash=null}},
  // Ausweichen für Autopilot, Computerautos und Fahrlehrer: wie weit nach rechts (negativ), wie schnell höchstens. nah: es wird eng
  meide(P,quer,andere,dt){const a=P.c;let ziel=0,vmax=99,nah=false;/* auf glatter Straße früher anfangen */const w=S?.mu<.65?1.75:S?.mu<1?1.4:1;if(an){const v=Math.max(0,a.v),ds=S.ds;for(const q of F){if(q.weg||q.i>S.n-8)continue;const d=(q.i-a.i-a.f)*ds;if(d<-(q.L+P.D.laenge)/2-1.5||d>45+(v+q.u)*3.3*w)continue;
      const wo=a.i+a.f+Math.max(0,d)*(v+1)/(v+q.u+2)/ds,ei=Math.min(q.e,spur(Math.min(S.n-2,wo),q.B)),grenz=ei-(q.B+P.D.breite)/2-(w>1?.62:.45),vor=S.at(S.e,Math.min(S.n-2,Math.floor(a.i+a.f+Math.min(d>0?d:0,5+v*.45)/ds)),0),m=Math.min(0,grenz-vor-quer);ziel=Math.min(ziel,m);
      const t=d/Math.max(5,v+q.u);if(a.e>grenz-.1&&t<2.6*w)nah=true;
      // neben einem anderen Rennauto ist kein Platz: zurückstecken und dahinter einreihen
      if(t<3*w)for(const g of andere){const r=(g.i-a.i+g.f-a.f)*ds;if(r>-6.5&&r<11&&g.e<a.e&&grenz-g.e<2.35&&(r>-1.5||t>1.2*w)){vmax=Math.min(vmax,Math.max(4,g.v-5));nah=true}}
      // kommt es nicht mehr rechtzeitig vorbei, wird gebremst
      if(d>0&&a.e>grenz+.2&&t<1.7*w)vmax=Math.min(vmax,Math.max(5,v-(a.e-grenz)*5))}}
   P.vq=(P.vq||0)+kl(ziel-(P.vq||0),-5.5*dt,2.4*dt);if(Math.abs(P.vq)<1e-3&&!ziel)P.vq=0;a.aus=P.vq;return P.m=an||P.vq?{q:P.vq,vmax,nah}:null},
  // Stellt die Wagen ins Bild. augen: Kamerapositionen
  bild(dt,augen,nacht,a=1){const weit=modern?430:270;if(!an)return;const p=[];for(const q of F){q.nahe=1e9;if(q.weg||q.i>S.n-8)continue;/* zwischen zwei Rechenschritten angleichen */const w=q.i0===undefined||Math.abs(q.i-q.i0)>1?1:a;q.ib=q.i0===undefined?q.i:q.i-(q.i-q.i0)*(1-w);q.eb=q.e0===undefined?q.e:q.e-(q.e-q.e0)*(1-w);const c=S.punkt(Math.floor(q.ib),q.ib%1,q.eb);q.x=c[0];q.y=c[1];for(const a of augen)q.nahe=Math.min(q.nahe,Math.hypot(a.x-c[0],a.z+c[1]));if(q.nahe<weit)p.push(q)}
   for(const q of F)if(q.k&&(q.weg||q.nahe>=weit+15)){q.k.frei=true;for(const t of q.k.teile)t.visible=false;q.k=null}
   p.sort((a,b)=>a.nahe-b.nahe);for(const q of p){if(!q.k){const l=vorrat.filter(k=>k.frei&&k.art==q.art);if(!l.length)continue;q.k=l[Math.floor(q.modell*l.length)];q.k.frei=false}
    const T_=q.k.teile,ab=T_.length>1?[-2.55,2.55]:[0];T_.forEach((t,k)=>{const j=q.ib+ab[k]/S.ds,i=Math.floor(j),f=j-i,c=S.punkt(i,f,q.eb),h=S.at(S.h,i,f),l=(q.L/2-(T_.length>1?2.4:.6))/S.ds,a=Math.floor(j-l),b=Math.floor(j+l),st=(S.at(S.h,b,j+l-b)-S.at(S.h,a,j-l-a))/(2*l*S.ds),pa=S.punkt(a,j-l-a,q.eb),pb=S.punkt(b,j+l-b,q.eb);
     t.visible=true;t.position.set((pa[0]+pb[0])/2*.5+c[0]*.5,h+.045,-((pa[1]+pb[1])/2*.5+c[1]*.5));t.rotation.set(0,Math.atan2(pb[1]-pa[1],pb[0]-pa[0]),Math.atan(st))});
    const hell=(nacht?1.9:.62)*(q.blink>0&&Math.sin(q.blink*26)>-.2?1.9:1);for(const s of q.k.licht)s.scale.setScalar(hell);const w=q.steht>0&&(zeit*2.4)%1<.5;for(const s of q.k.warn){s.visible=w;s.scale.setScalar(.8)}}},
  // Hupen seit dem letzten Bild
  rufe(){const e=ev;ev=[];return e},
  punkte:()=>F.filter(q=>!q.weg&&q.i<S.n-8).map(q=>S.punkt(Math.floor(q.i),q.i%1,0))};
 W.userData.frei.push(()=>{for(const m of[lm,wm,schM,st.lack,st.glas])m.dispose();lt.dispose();schT.dispose()});
 return W.userData.verkehr=X}
