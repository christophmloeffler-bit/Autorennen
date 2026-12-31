// Linienbus und Bürgerbus, in Form und Farben nach den Fotos aus Ranstadt: cremeweiß, dunkelrote Schürze, die am Heck hochzieht,
// durchgehendes dunkles Fensterband, grüner Streifen unter dem Dach. Frei gestaltet, ohne Marken und Kennzeichen.
import * as T from 'three';
const mix=(a,b,t)=>a+(b-a)*t,CR='#eee4d0',RO='#9c1f2c',SW='#111418';
// Abwicklung in Metern: Reihe A = Front, dann linke Seite; Reihe B = Heck, dann rechte Seite. Hinten ist +x, links +z
const RW=14.3,RH=3.2,FA=2.37,RE=2.43,sA=x=>x+8.28,sB=x=>8.37-x,RV=.42,RR=.28,HL=6,HB=1.275;
function maler(m){const w=m?3072:1536,h=m?768:384,tafel=(w,h,grund)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=grund;g.fillRect(0,0,w,h);return[c,g]};
 const[fc,F]=tafel(w,h,CR),[rc,R]=tafel(w>>1,h>>1,'rgb(0,96,0)'),[ec,E]=tafel(w>>1,h>>1,'#000');
 const inM=(g,k,r)=>{const W=w*k,H=h*k/2;g.setTransform(W/RW,0,0,-H/RH,0,H*(r+1))},poly=(g,P)=>{g.beginPath();P.forEach((p,i)=>p.length>2?g.quadraticCurveTo(p[2],p[3],p[0],p[1]):i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};
 let r=0;const alle=f=>{for(const[g,k]of[[F,1],[R,.5],[E,.5]]){g.save();inM(g,k,r);f(g);g.restore()}};
 // farbe, Glätte (Grün 0–255, klein = glänzend), Leuchten
 const fl=(P,c,ro=96,em='#000')=>{const fs=[c,`rgb(0,${ro},0)`,em];let i=0;alle(g=>{g.fillStyle=typeof fs[i]=='function'?fs[i](g):fs[i];i++;poly(g,P)})},re=(x0,y0,x1,y1,c,ro,em)=>fl([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],c,ro,em);
 const glas=(P,y0,y1,em='#1a140a')=>fl(P,g=>{const v=g.createLinearGradient(0,y0,0,y1);v.addColorStop(0,'#12171b');v.addColorStop(.55,'#222b31');v.addColorStop(1,'#39464d');return v},26,em);
 const schrift=(t,x,y,hh,c,em,br)=>{for(const[g,k,f]of[[F,1,c],[E,.5,em]]){if(!f)continue;const sx=w*k/RW,sy=h*k/2/RH;g.save();g.setTransform(sx,0,0,sy,x*sx,h*k/2*(r+1)-y*sy);g.scale(hh/100,hh/100);g.font='700 100px Barlow, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=f;g.fillText(t,0,6,br?br/hh*100:undefined);g.restore()}};
 const streifen=(a,b,y=2.775)=>{re(a,y,b,y+.135,'#0c4a47',70);re(a,y+.035,b,y+.065,'#e9ece6',80);re(a,y+.065,b,y+.135,'#4fb394',80)};
 // ---- Seiten; X wandelt x (−6 vorn … 6 hinten) in die Abwicklung um
 const seite=(X,rechts)=>{const q=(a,b,c,d,...z)=>re(Math.min(X(a),X(c)),b,Math.max(X(a),X(c)),d,...z),p=(P,...z)=>fl(P.map(o=>o.length>2?[X(o[0]),o[1],X(o[2]),o[3]]:[X(o[0]),o[1]]),...z);
  q(-6.2,.2,6.2,.33,'#1b1c1e',150);p([[-5.62,.33],[4.6,.33],[6.2,.33],[6.2,1.42],[5.86,1.10],[5.05,.60,5.55,.68],[-5.62,.60]],RO);
  // Klappen und Fugen
  for(const x of[-4.3,-2.15,-.75,.85,1.9,4.05,5.0])q(x-.012,.36,x+.012,1.26,'#b9b2a4');q(1.9,1.02,4.05,1.04,'#b9b2a4');for(let k=0;k<6;k++)q(5.15,.98+k*.045,5.6,1.0+k*.045,'#5a5750',150);
  // Fensterband
  p([[-6.3,2.775],[5.78,2.775],[5.78,1.50],[1.75,1.50],[1.25,1.42,1.5,1.50],[.75,1.24],[.35,1.18,.6,1.18],[-3.75,1.18],[-4.55,.78],[-4.75,.76,-4.66,.74],[-5.45,1.10],[-6.3,1.12]],SW,34);
  const tuer=rechts?[[-5.32,-4.08],[-.72,.62]]:[],S=[-3.98,-2.62,-1.26,.10,1.62,3.02,4.42,5.68];
  if(!rechts){glas([[-5.38,1.32],[-4.12,1.24],[-4.12,2.70],[-5.38,2.70]].map(o=>[X(o[0]),o[1]]),1.2,2.7);q(-5.02,1.62,-4.34,1.66,'#8f979b',60);q(-5.02,2.30,-4.34,2.34,'#8f979b',60);q(-5.02,1.62,-4.98,2.34,'#8f979b',60);q(-4.38,1.62,-4.34,2.34,'#8f979b',60)}
  for(let k=0;k<S.length-1;k++){const a=S[k]+.035,b=S[k+1]-.035;if(tuer.some(t=>a<t[1]-.1&&b>t[0]+.1&&k!=1&&k!=3))continue;const y=a>1.2?1.58:1.26;glas([[a,y],[b,y],[b,2.70],[a,2.70]].map(o=>[X(o[0]),o[1]]),y,2.7);if(k!=5){q(a+.02,2.26,b-.02,2.285,'#0a0c0e',60)}}
  for(const[a,b]of tuer){q(a-.07,.36,b+.07,2.775,SW,40);const m=(a+b)/2;for(const[c,d]of[[a+.03,m-.03],[m+.03,b-.03]]){glas([[c,.46],[d,.46],[d,2.62],[c,2.62]].map(o=>[X(o[0]),o[1]]),.46,2.62,'#241b0d');q(c+.05,1.05,c+.08,1.75,'#c9a53a',60)}}
  // Radläufe
  for(const x of[-3.25,2.85]){const P=[];for(let k=0;k<=20;k++){const a=Math.PI*k/20;P.push([X(x+Math.cos(a)*.63),.46+Math.sin(a)*.64])}fl([[X(x+.63),.2],...P,[X(x-.63),.2]],'#0b0b0c',200)}
  for(const x of[-4.9,-2.0,-.3,1.4,4.4,5.5])if(!tuer.some(t=>x>t[0]-.1&&x<t[1]+.1))q(x-.05,.66,x+.05,.71,'#ff9a2a',60,'#5a2c06');if(!rechts)q(-4.62,.94,-4.5,1.02,'#e07a16',60,'#2c1503');
  streifen(Math.min(X(-5.42),X(5.86)),Math.max(X(-5.42),X(5.86)))};
 r=0;seite(sA,false);r=1;seite(sB,true);
 // ---- Front
 r=0;{const c=FA/2,q=(a,b,x,d,...z)=>re(c+a,b,c+x,d,...z),p=(P,...z)=>{for(const s of[1,-1])fl(P.map(o=>o.length>2?[c+s*o[0],o[1],c+s*o[2],o[3]]:[c+s*o[0],o[1]]),...z)};
  p([[0,1.02],[.9,1.05],[1.7,1.12,1.3,1.10],[1.7,2.985],[0,2.985]],SW,30);glas([[c-1.08,1.32],[c,1.24],[c+1.08,1.32],[c+1.10,2.40],[c-1.10,2.40]],1.24,2.4,'#191309');
  // Fahrerplatz und Spiegelungen nur angedeutet
  fl([[c+.30,1.26],[c+.86,1.28],[c+.82,1.62],[c+.36,1.60]],'#0d1013',60);fl([[c-.95,1.5],[c-.35,1.5],[c-.62,2.36],[c-1.05,2.36]],'rgba(150,172,182,.16)',22);fl([[c+.05,1.6],[c+.22,1.6],[c+.02,2.36],[c-.15,2.36]],'rgba(150,172,182,.12)',22);
  for(const s of[1,-1]){fl([[c+s*.10,1.20],[c+s*.95,1.36],[c+s*.95,1.385],[c+s*.10,1.235]],'#050607',120)}q(-.95,2.46,.95,2.88,'#050607',40);
  // Bug: dunkle Spange, Scheinwerfer, Stoßfänger
  q(-.80,.60,.80,.70,'#17191c',80);q(-.80,.695,.80,.715,'#c9ccce',40);p([[.66,.56],[1.24,.70],[1.30,.96],[1.10,.92],[.74,.74]],'#1a1c1f',50);p([[.76,.62],[1.16,.72],[1.22,.88],[1.06,.85],[.80,.72]],'#eef3f6',30,'#c9d2da');q(-1.3,.2,1.3,.36,'#1b1c1e',150);q(-1.15,.44,-.95,.50,'#d9d6cc',60);q(.95,.44,1.15,.50,'#d9d6cc',60);
  q(-1.19,1.0,1.19,1.012,'#b9b2a4')}
 // ---- Heck
 r=1;{const c=RE/2,q=(a,b,x,d,...z)=>re(c+a,b,c+x,d,...z),p=(P,...z)=>{for(const s of[1,-1])fl(P.map(o=>o.length>2?[c+s*o[0],o[1],c+s*o[2],o[3]]:[c+s*o[0],o[1]]),...z)};
  q(-RE/2,.33,RE/2,1.42,RO);q(-RE/2,.2,RE/2,.33,'#1b1c1e',150);p([[0,1.86],[.62,1.88],[.90,1.98,.82,1.90],[1.06,2.60],[1.06,2.80],[0,2.80]],SW,30);p([[0,1.93],[.60,1.95],[.84,2.04,.78,1.97],[.98,2.70],[0,2.70]],'#20282d',26,'#1a140a');
  streifen(c-1.06,c+1.06,2.72);q(-.05,2.20,.62,2.62,'#07080a',40);schrift('3',c+.28,2.41,.40,'#f3f6f8','#e8eef2');
  // hohe, geschwungene Rückleuchten
  p([[1.10,1.52],[1.20,1.30,1.17,1.42],[1.13,.86,1.20,1.05],[.86,.58,1.02,.70],[.98,.92,.94,.74],[1.02,1.40,1.04,1.18]],'#3a0b10',30,'#2a0205');p([[1.115,1.45],[1.14,1.28,1.14,1.36],[1.11,1.12],[1.045,1.16],[1.06,1.36]],'#d3202a',30,'#a30d12');p([[1.05,.80],[.93,.66,1.0,.71],[.96,.80,.95,.72]],'#d3202a',30,'#a30d12');
  p([[.70,2.96],[1.02,2.93],[.98,2.99,1.02,2.98],[.74,3.02]],'#8c1a20',40,'#560a0d');q(-1.02,1.835,1.02,1.85,'#b9b2a4');q(-1.02,1.40,1.02,1.415,'#c9c2b4');q(-1.0,.56,1.0,.575,'#5d1019');p([[0,.80],[.52,.80],[.64,.62],[0,.62]],'#821823')}
 const tex=(c,s)=>{const t=new T.CanvasTexture(c);t.anisotropy=m?8:4;if(s)t.colorSpace=T.SRGBColorSpace;return t};return[tex(fc,1),tex(rc),tex(ec,1)]}
// Außenhaut: Grundriss mit runden Ecken, nach oben eingezogen, Bug leicht gewölbt
function haut(m){const E=m?6:3,LV=[[.30,.035,.07,.06],[.40,0,0,0],[1.0,0,0,0],[1.9,.012,.05,.02],[2.45,.04,.13,.05],[2.80,.075,.20,.09],[2.92,.11,.27,.13],[2.995,.19,.40,.22],[3.035,.40,.70,.48]],G=[],bog=(cx,cz,r,a0,s0,ds)=>{for(let k=0;k<=E;k++){const a=a0+k/E*Math.PI/2;G.push([cx,cz,r*Math.cos(a),r*Math.sin(a),s0+ds*k/E])}};
 // Umlauf von außen gesehen nach rechts: Front (−z → +z), links (vorn → hinten), Heck, rechts
 const q1=Math.PI/4*RV,q2=Math.PI/4*RR,P=[],reihe=[];const pk=(x,z,s,r)=>{P.push([x,z]);reihe.push([s,r])};
 const ecke=(cx,cz,r,a0,a1,s0,r_,n)=>{for(let k=0;k<=n;k++){const a=mix(a0,a1,k/n);pk(cx+r*Math.cos(a),cz+r*Math.sin(a),s0+r*Math.abs(a-a0),r_)}},h=Math.PI/2,v=Math.PI/4;
 // x vorn = −HL; Winkel in der xz-Ebene
 ecke(-HL+RV,-HB+RV,RV,-h-v,-h-h,0,0,E);for(const t of m?[.2,.4,.6,.8]:[.33,.67])pk(-HL,mix(-HB+RV,HB-RV,t),q1+t*(2*HB-2*RV),0);ecke(-HL+RV,HB-RV,RV,2*h,h+v,FA-q1,0,E);
 ecke(-HL+RV,HB-RV,RV,h+v,h,FA,0,E);for(const t of m?[.2,.4,.6,.8]:[.5])pk(mix(-HL+RV,HL-RR,t),HB,FA+q1+t*(2*HL-RV-RR),0);ecke(HL-RR,HB-RR,RR,h,v,FA+q1+2*HL-RV-RR,0,E);
 ecke(HL-RR,HB-RR,RR,v,0,0,1,E);for(const t of m?[.25,.5,.75]:[.5])pk(HL,mix(HB-RR,-HB+RR,t),q2+t*(2*HB-2*RR),1);ecke(HL-RR,-HB+RR,RR,0,-v,RE-q2,1,E);
 ecke(HL-RR,-HB+RR,RR,-v,-h,RE,1,E);for(const t of m?[.2,.4,.6,.8]:[.5])pk(mix(HL-RR,-HL+RV,t),-HB,RE+q2+t*(2*HL-RV-RR),1);ecke(-HL+RV,-HB+RV,RV,-h,-h-v,RE+q2+2*HL-RV-RR,1,E);
 const N=P.length,pos=[],uv=[],ix=[],pt=(i,l)=>{let[x,z]=P[i];const[y,s,f,r]=LV[l],t=(x+HL)/(2*HL),fz=(HB-s)/HB;if(x<-HL+RV+.01)x-=.13*(1-(z/HB)**2);return[x+mix(f,-r,Math.min(1,Math.max(0,t))),y,z*fz]};
 LV.forEach((L,l)=>{for(let i=0;i<N;i++){pos.push(...pt(i,l));const[s,r]=reihe[i];uv.push(s/RW,(1-r+L[0]/RH)/2)}});for(let l=0;l<LV.length-1;l++)for(let i=0;i<N-1;i++){if(reihe[i][1]==reihe[i+1][1]&&reihe[i+1][0]-reihe[i][0]<1e-6)continue;const a=l*N+i;ix.push(a,a+1,a+N,a+1,a+N+1,a+N)}
 // Dach
 const d=pos.length/3,o=(LV.length-1)*N;pos.push(0,3.06,0);uv.push(7/RW,(1+3.1/RH)/2);const rand=d+1;for(let i=0;i<N;i++){pos.push(pos[(o+i)*3],pos[(o+i)*3+1],pos[(o+i)*3+2]);uv.push(7/RW,(1+3.1/RH)/2)}for(let i=0;i<N-1;i++)ix.push(d,rand+i,rand+i+1);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 // Normalen an den Nähten angleichen
 {const n=g.attributes.normal,K=new Map();for(let i=0;i<d;i++){const k=[0,1,2].map(j=>Math.round(pos[i*3+j]*500)).join();(K.get(k)||K.set(k,[]).get(k)).push(i)}for(const l of K.values())if(l.length>1){const a=[0,0,0];for(const i of l){a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i)}const w=Math.hypot(...a)||1;for(const i of l)n.setXYZ(i,a[0]/w,a[1]/w,a[2]/w)}}return g}
let lager=null;
// Liefert [Außenhaut, Anbauteile] als Netze; stehen nach −x
export function linienbus(PB,modern,{sammler,rund},lack){if(!lager||lager.m!==modern)lager={m:modern,t:maler(modern),h:haut(modern)};const[map,ro,em]=lager.t;
 const mat=new T.MeshStandardMaterial({map,roughnessMap:ro,roughness:1,metalness:.03,emissiveMap:em,emissive:0xffffff,emissiveIntensity:.75,envMapIntensity:1.1,side:T.DoubleSide});mat.name='BusHaut';mat.userData.auto=1;
 const K=sammler(),D=[.018,.018,.020],C=[.80,.765,.66];K.box(D,.1,.34,0,11.2,.22,2.2);
 // Klimagerät auf dem Dach, Dachluke
 K.dazu(rund(3.3,.26,1.75,.10,.08),C,-.7,3.14,0);K.dazu(rund(1.5,.16,1.5,.06,.05),C,3.1,3.09,0);
 // Spiegel hängen an langen Armen vor der Front
 for(const s of[1,-1]){K.box(D,-6.02,2.70,s*1.22,.34,.06,.07,.18,s*.5);K.box(D,-6.16,2.56,s*1.36,.06,.30,.06);K.box(D,-6.15,2.24,s*1.40,.13,.46,.24)}
 for(const x of[-3.25,2.85]){K.rad(x,.48,.30,1.12,[.42,.43,.44]);for(const s of[1,-1]){K.dazu(new T.CylinderGeometry(.215,.215,.012,20),[.10,.10,.11],x,.48,s*1.287,Math.PI/2);for(let k=0;k<10;k++){const a=k*.6283;K.dazu(new T.CylinderGeometry(.018,.018,.05,6),[.62,.63,.64],x+Math.cos(a)*.165,.48+Math.sin(a)*.165,s*1.29,Math.PI/2)}K.dazu(new T.CylinderGeometry(.085,.10,.07,14),[.30,.31,.32],x,.48,s*1.31,Math.PI/2*s)}}
 const a=new T.Mesh(lager.h,mat),b=new T.Mesh(K.fertig(),lack);a.name='Bus_haut';b.name='Bus_teile';for(const o of[a,b]){o.castShadow=o.receiveShadow=true}return[a,b]}
// Beklebung für den weißen Kleinbus: Schriftzug, rote Streifen am Kotflügel, blasse Landkarte
export function buergerbus(PB){const c=document.createElement('canvas');c.width=1024;c.height=180;const g=c.getContext('2d');
 g.fillStyle='rgba(160,160,205,.85)';g.save();g.translate(-40,0);g.scale(1,.72);g.beginPath();[[815,8],[850,20],[872,6],[900,30],[890,62],[918,88],[896,120],[902,160],[872,176],[850,150],[820,158],[812,118],[786,98],[800,62],[790,34]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();g.restore();
 g.fillStyle='#c5232b';g.textAlign='center';g.font='700 72px Barlow, Arial, sans-serif';g.fillText('BürgerBus',560,82);g.font='600 38px Barlow, Arial, sans-serif';g.fillText('Ranstadt & Glauburg',560,130);
 for(let k=0;k<3;k++){g.beginPath();g.moveTo(8,16+k*36);g.lineTo(150,6+k*36);g.lineTo(150,26+k*36);g.lineTo(8,36+k*36);g.fill()}
 const links=new T.CanvasTexture(c),d=document.createElement('canvas');d.width=1024;d.height=180;{const x=d.getContext('2d');x.save();x.translate(1024,0);x.scale(-1,1);x.drawImage(c,0,0);x.restore();x.clearRect(1024-790,0,460,180);x.fillStyle='#c5232b';x.textAlign='center';x.font='700 72px Barlow, Arial, sans-serif';x.fillText('BürgerBus',464,82);x.font='600 38px Barlow, Arial, sans-serif';x.fillText('Ranstadt & Glauburg',464,130)}const rechts=new T.CanvasTexture(d);
 return[links,rechts].map((t,k)=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.Mesh(new T.PlaneGeometry(3.45,.606),PB({map:t,transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4},true));m.material.userData.auto=1;m.name='Buergerbus';const s=k?-1:1;m.position.set(-.13,.80,s*.962);m.rotation.y=k?Math.PI:0;return m})}
// Fahrtziel in weißer Leuchtschrift vorn; setze(text) ändert es
export function anzeige(text){let alt='';const c=document.createElement('canvas');c.width=384;c.height=64;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const mat=new T.MeshBasicMaterial({map:t}),setze=s=>{if(s==alt)return;alt=s;const x=c.getContext('2d');x.fillStyle='#050607';x.fillRect(0,0,384,64);x.fillStyle='#f4f8f2';x.textBaseline='middle';x.textAlign='left';x.font='700 54px Barlow, Arial, sans-serif';x.fillText('3',18,35);x.textAlign='center';x.font='700 44px Barlow, Arial, sans-serif';x.fillText(s.toUpperCase(),222,36,300);t.needsUpdate=true};setze(text);
 return{t,mat,setze,netz(){const m=new T.Mesh(new T.PlaneGeometry(1.8,.30),mat);m.position.set(-5.985,2.655,0);m.rotation.set(-.19,-Math.PI/2,0,'YXZ');m.name='Bus_anzeige';return m},weg(){t.dispose();mat.dispose()}}}
