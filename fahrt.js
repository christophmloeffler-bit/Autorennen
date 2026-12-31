// Probefahrt und Rennen: bis zu drei Autos, Kameras, Anzeigen und Bedienung.
// Jeder Teilnehmer P hat ein Auto (id 0 Felix, 1 Robin, 2 Claus, 3 Yvi, 4 O.C., 5 Anna, 6 Tina, 7 Pati) und eine Art: ich, mensch, ki oder fern.
import * as T from 'three';
import {strecke,gegenrichtung,haftung,neuesAuto,autopilot,schritt,finde,zweikampf,naechster,beruehrung,regie,GANG,AUTOS,abstimmung,renntempo} from './physik.js';
import {montiere,holeAuto,verdeck,verschmelze,kopfDrehen} from './wagen.js';
import {baueWelt} from './welt.js';
import {KAMERAS} from './kameras.js';
import {wetter} from './wetter.js';
import {geist} from './geist.js';
import {ehrung} from './ehrung.js';
import {abschnitt,atem,melde as ladeStueck} from './laden.js';
import {feuerwerk,silvester} from './feuerwerk.js';
import {melde,platz as listenplatz,neuesRennen,B as LB} from './liste.js';
import {eigenerTon,zu as stell} from './ton.js';
import {umgebung,teilchen,spuren,lichter,zeit as blattzeit} from './grafik.js';
const $=i=>document.getElementById(i),zeit=t=>`${t/60|0}:${(t%60).toFixed(1).padStart(4,'0').replace('.',',')}`,NAME=AUTOS.map(a=>a.name),FARBE=['#15171a','#a4f51e','#c9d0d8','#ff1f2b','#2f6bff','#17a08c','#ff7a9a','#a56bff'];
const NAMEN=[[60,100,'Haug-Haken'],[105,212,'Mercedes-Arena'],[312,345,'Ford-Kurve'],[425,470,'Dunlop-Kehre'],[512,572,'Michael-Schumacher-S'],[675,708,'Warsteiner-Kurve'],[760,795,'Advan-Bogen'],[866,894,'NGK-Schikane'],[915,955,'Coca-Cola-Kurve']];
// Kamera je Auto: Abstand, Höhe, Cockpit und Motorhaube als [x, y, z, Blickhöhe in 13 m]
const BLICK=[{ab:7.6,h:2.75,cockpit:[-.12,1.60,.38,.75],haube:[-1.80,1.86,0,.9]},{ab:7.6,h:2.35,cockpit:[.16,.945,.32,.52],haube:[-1.02,.93,0,.48]},{ab:6.7,h:2.3,cockpit:[.14,1.14,.34,.62],haube:[-1.02,1.10,0,.6]},{ab:6.7,h:2.3,cockpit:[.06,1.17,.33,.66],haube:[-1.02,1.17,0,.62]},{ab:7.0,h:2.2,cockpit:[.34,1.13,.32,.66],haube:[-.80,1.12,0,.60]},{ab:7.5,h:2.45,cockpit:[.20,1.20,.35,.62],haube:[-1.12,1.17,0,.62]},{ab:6.9,h:2.2,cockpit:[.33,1.045,.33,.62],haube:[-.98,1.02,0,.58]},{ab:7.0,h:2.2,cockpit:[.33,1.045,.33,.62],haube:[-.98,1.06,0,.58]}];
export async function ladeFahrt({ort='nuerburgring',R,lenk=null,rauchTex,schattenTex,motor,wetter:wz}){
 abschnitt(0,14);const S0=strecke(await(await fetch({monaco:'monaco.json',land:'land.json',monza:'monza.json'}[ort]||'strecke.json',{cache:'no-cache'})).json()),grobzeiger=matchMedia('(pointer:coarse)').matches,ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // Nürburgring und Monaco: alle Autos fahren mit Rennabstimmung, auf der Landstraße mit der Straßenabstimmung
 const renn=ort!='land';abstimmung(renn);if(renn)renntempo(S0);
 let S=S0;S.titel={monaco:'MONACO',monza:'MONZA',land:'RANSTADT – MERKENFRITZ'}[ort]||'NÜRBURGRING';let I0,namen,zonen,WEG,tv;const ab=new AbortController(),sig={signal:ab.signal};
 // Erst alle Autos (meist schon in der Garage geladen), dann die Landschaft: so stimmen die Prozente
 let nMod=0;const modelle=await Promise.all([0,1,2,3,4,5,6,7].map(id=>holeAuto(id).then(m=>{ladeStueck(++nMod/8);return m})));abschnitt(14,68);await atem(0);
 const W=await(ort=='land'?import('./land.js').then(async m=>m.baueLand(S,!grobzeiger,R,await m.ladeFoto())):ort=='monaco'?import('./monaco.js').then(m=>m.baueMonaco(S,!grobzeiger,R)):ort=='monza'?import('./monza.js').then(m=>m.baueMonza(S,!grobzeiger,R)):baueWelt(S,!grobzeiger,R));abschnitt(68,80);await atem(0);W.environment=umgebung(R,W);W.environmentIntensity=.95;
 // Enge Ortsdurchfahrt: Hier reicht der Platz nur für ein Auto. Die Bordsteine wirken dort wie eine Leitplanke.
 const S1=S.offen?gegenrichtung(S0):null;for(const S of[S0,S1])for(const z of S?.zonen||[])if(z.schmal)for(let i=z.a-14;i<=z.b+4;i++){const f=Math.max(0,Math.min(1,(i-z.a+14)/12,(z.b+4-i)/4));S.rl[i]+=(2.15-S.rl[i])*f;S.rr[i]+=(2.15-S.rr[i])*f}
 // Fahrtrichtung: hin (Ranstadt – Merkenfritz) oder zurück. Die Welt bleibt stehen, nur die Streckendaten wechseln.
 const richtung=zurueck=>{S=zurueck&&S1?S1:S0;I0=S.offen?S.start:S.n;namen=S.namen||NAMEN;zonen=S.zonen||[];WEG=S.offen?S.zielI-S.start:(S.eng||S.park?3:2)*S.n;
  // Kameras der Ansicht "Strecke", auf dem Rückweg rückwärts gezählt
  tv=KAMERAS[ort in KAMERAS?ort:'nuerburgring'].map(k=>S===S1?[k[0],k[1],k[2],S.n-k[4],S.n-k[3]]:k)};richtung(false);
 // Teilt sich ein Material Einzelstücke und Reihen, stellt three es in jedem Bild zweimal um. Die Reihen bekommen deshalb ein eigenes
 {const e=new Set(),d=new Map();W.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material))e.add(o.material)});W.traverse(o=>{const m=o.material;if(o.isInstancedMesh&&e.has(m)&&!Object.hasOwn(m,'onBeforeCompile')){if(!d.has(m))d.set(m,m.clone());o.material=d.get(m)}})}
 // Alles, was fest in der Landschaft steht, braucht seine Lage nur einmal auszurechnen
 W.updateMatrixWorld(true);{const s=W.userData.sonne;for(const o of W.children)if(!o.userData.beweglich&&!o.isLight&&o!==s.target&&o.renderOrder>-10){o.traverse(q=>{q.matrixAutoUpdate=false});o.updateMatrixWorld=()=>{}}}
 const PP=[];for(const id of[0,1,2,3,4,5,6,7]){await atem(id/8);const w=montiere(modelle[id],schattenTex,...[[9,5],[8.2,4.7],[7.3,4.4],[7.2,4.4],[7.6,4.4],[8.8,4.7],[8.0,4.7],[8.2,4.8]][id]);W.add(w.wagen);w.licht=lichter(w,id,rauchTex);w.fern=verschmelze(w,...grobzeiger?[.05,.08,0]:[.03,.03,0]);PP.push({id,D:AUTOS[id],w,Q:{cam:new T.PerspectiveCamera(55,1,.25,4200),cy:0,fov:55,neu:true,ruck:0},T:{},art:'ki',c:neuesAuto(S,0,0,id),ges:0,ziel:0,z:{seite:0,quer:0},hang:0,dmsg:0,roll:0,nick:0,gier:0,emit:0,emit2:0,fest:0,weg:0})}
 // Rauch, Staub
 const GA=geist({W,ruhig}),EH=ehrung({W,ruhig,grob:grobzeiger});let mitGeist=false;try{mitGeist=localStorage.getItem('robin-geisterauto')=='1'}catch(e){}
 const wolke=teilchen(W,!grobzeiger),spur=spuren(W,!grobzeiger),puff=wolke.puff,wet=wetter(W,R,S,!grobzeiger,PP);
 const KAM=['Verfolger','Cockpit','Motorhaube','Strecke','Helikopter'];let km=0;const kbild=()=>document.querySelectorAll('[data-kam]').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.kam==km);b.hidden=F.zwei&&b.dataset.kam=='3'}),kamera=i=>{if(F.zwei&&i==3)return;km=i;PP.forEach(P=>P.Q.neu=true);kbild();sage('Kamera: '+KAM[km],1.4)};
 const schuel=new Set();try{for(const i of JSON.parse(localStorage.getItem('robin-fahrschule')||'[]'))if(PP[i])schuel.add(i)}catch(e){}
 // feld: alle Autos im Rennen, sicht: wer ein Bild bekommt, ego: das eigene Auto (geteilt: das erste)
 const F={aktiv:false};let feld=[],sicht=[],ego=PP[0],opt={},auto=true,rt=0,laeuft=false,start=0,vorher=0,weit=0,sauber=true,best=null,schluessel='',akk=0,msg=0,rz=0,platz=1;
 // Bedingungen: rutschige Straße (nur bei Regen oder im Winter) und Gegenverkehr, beides abschaltbar. nr: Nummer des Rennens für den Verkehrsplan
 const VK=W.userData.verkehr,FW=ort=='land'||ort=='monaco'?feuerwerk({W,R,modern:!grobzeiger}):null;let gruss=false,warm='';if(FW)W.userData.frei.push(()=>FW.weg());let wuW=[false,false,false],bedK='',mu=1,vkAn=false,nrR=1;const bedT=()=>(mu<.65?'-schnee':mu<1?'-nass':'')+(vkAn?'-verkehr':'');
 // Die Schattenkörper der Autos gibt es nur, während die Schatten entstehen: davor unsichtbar, beim Schattenlicht kurz da
 {const N=PP.map(P=>P.w.umriss).filter(Boolean),s=W.userData.sonne.shadow,g=s.getFrameExtents.bind(s);W.onBeforeRender=()=>{for(const o of N)o.visible=false};s.getFrameExtents=()=>{for(const o of N)o.visible=true;return g()}}
 // Durchsichtige Flächen in einem Durchgang zeichnen. Der voreingestellte doppelte Durchgang stellt das Material zweimal je Bild um
 W.traverse(o=>{for(const m of[o.material].flat())if(m?.transparent&&m.side==T.DoubleSide)m.forceSinglePass=true});
 const RUNDEN=S.offen?1:S.eng||S.park?3:2,H=1/120,andere=P=>feld.filter(q=>q!==P).map(q=>q.c),dreh=d=>d<-S.n/2?d+S.n:d>S.n/2?d-S.n:d,fort=P=>P.ges+P.c.f;
 // ---- Bedienung: eine Eingabe je Auto, egal ob Taste oder Knopf
 const leer=()=>PP.forEach(P=>{for(const q in P.T)P.T[q]=false});
 const menu=a=>{$('f-menu').hidden=!a;F.pause=a&&!F.netz;$('m-t').textContent=F.netz?'Menü':'Pause';fbild();kbild();$('f-kwahl').hidden=true;leer();if(a)$('f-weiter').focus();else document.activeElement?.blur?.()};
 const druck=(P,q,a)=>{P.T[q]=a;if(a&&!F.zwei&&auto&&laeuft)selbst(true)};
 const PFEIL={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'g',ArrowDown:'b'},WASD={KeyA:'l',KeyD:'r',KeyW:'g',KeyS:'b'},SAETZE={wasd:{...WASD,Space:'x',ShiftLeft:'x'},ijkl:{KeyJ:'l',KeyL:'r',KeyI:'g',KeyK:'b',KeyU:'x'},pfeil:{...PFEIL,ShiftRight:'x',Enter:'x'}},
  SATZTEXT={wasd:['W A S D','Leertaste'],ijkl:['I J K L','U'],pfeil:['Pfeiltasten','Enter']};
 const saetze=()=>sicht.length==3?['wasd','ijkl','pfeil']:['wasd','pfeil'];
 // Zu welchem Auto und welcher Funktion gehört eine Taste?
 const taste=e=>{if(F.pult)return null;if(!F.zwei||F.netz){const q=PFEIL[e.code]||WASD[e.code]||(/^Shift|^Space$/.test(e.code)&&ego.D.boost?'x':e.code=='Space'&&!F.zwei?'b':null);return q&&[ego,q]}
  const n=saetze();for(let i=0;i<sicht.length;i++){const q=SAETZE[n[i]][e.code];if(q)return[sicht[i],q]}return null};
 addEventListener('keydown',e=>{if(!F.aktiv||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key=='Escape'){e.preventDefault();menu($('f-menu').hidden);return}if(!$('f-menu').hidden)return;const z=taste(e),knopf=e.target.closest?.('#cockpit button');
  if(z&&!(knopf&&(e.code=='Space'||e.code=='Enter'))){e.preventDefault();if(!e.repeat)druck(z[0],z[1],true)}else if((e.code=='Space'||e.code=='Enter')&&!knopf)e.preventDefault();else if(e.code=='KeyC'&&!e.repeat){const r=F.zwei?[0,4,1,2]:[0,4,1,2,3];kamera(r[(r.indexOf(km)+1)%r.length])}else if(/^Digit[1-5]$/.test(e.code)&&!e.repeat)kamera([0,4,1,2,3][e.code[5]-1])},sig);
 addEventListener('keyup',e=>{const z=F.aktiv&&taste(e);if(z)z[0].T[z[1]]=false},sig);addEventListener('blur',leer,sig);
 const knopf=(b,wer,q)=>{b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}druck(wer(),q,true);b.classList.add('an')};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{wer().T[q]=false;b.classList.remove('an')};b.oncontextmenu=e=>e.preventDefault()};
 document.querySelectorAll('[data-t]').forEach(b=>knopf(b,()=>ego,b.dataset.t));document.querySelectorAll('[data-d]').forEach(b=>knopf(b,()=>PP[+b.dataset.p],b.dataset.d));
 // Handy als Lenkrad: nur für das eigene Auto, nicht beim geteilten Bildschirm
 const dreht=()=>!!lenk?.an&&(!F.zwei||!!F.netz),lenkbild=()=>{const k=document.body.classList,a=F.aktiv&&dreht();k.toggle('kipp',a);k.toggle('vonselbst',a&&lenk.auto);lenk?.rennen(a)};
 if(lenk){lenk.fahrt=()=>{if(F.aktiv){leer();lenkbild()}};lenk.pedal($('p-gas'),q=>druck(ego,'g',q));lenk.pedal($('p-br'),q=>druck(ego,'b',q));knopf($('p-boost'),()=>ego,'x')}
 // Fahrmodus: Autopilot, Fahrschüler oder selbst. Fahrschüler wird je Auto gemerkt.
 const fbild=()=>{const l=F.zwei?(F.netz?[ego]:sicht):[ego],z=$('f-fahr');z.replaceChildren(...l.map(P=>{const d=document.createElement('div');d.className='wahl3';if(l.length>1){const n=document.createElement('b');n.textContent=P.D.name;d.append(n)}
  for(const[m,t]of[...(F.zwei?[]:[['auto','Autopilot']]),['schule','Fahrschüler'],['selbst','Selbst']]){const b=document.createElement('button');b.textContent=t;b.dataset.fahr=m;b.setAttribute('aria-pressed',m==(!F.zwei&&auto?'auto':schuel.has(P.id)?'schule':'selbst'));b.onclick=()=>modus(P,m);d.append(b)}return d}))};
 const modus=(P,m)=>{if(m!='auto'){schuel[m=='schule'?'add':'delete'](P.id);try{localStorage.setItem('robin-fahrschule',JSON.stringify([...schuel]))}catch(e){}}
  if(F.zwei){fbild();dsage(P,P.D.name+(m=='schule'?' fährt mit Fahrlehrer':' fährt ohne Hilfe'),2.5);return}menu(false);selbst(m!='auto')};
 const selbst=a=>{auto=!a;document.body.classList.toggle('schule',a&&!F.zwei&&schuel.has(ego.id));if(!F.zwei)ego.art=a?'mensch':'ki';$('tasten').hidden=auto;document.body.classList.toggle('selbst',a);if(a&&!F.zwei&&F.aktiv&&dreht())sage(!lenk.quer()?'Halte das Handy quer':'Drehe das Handy zum Lenken',3);else if(a&&F.aktiv&&!F.zwei&&schuel.has(ego.id))sage('Fahrschüler: Ich bremse und lenke mit',3);else if(a&&!grobzeiger&&!F.zwei)sage('Pfeiltasten: lenken, Gas, Bremse'+(ego.D.boost?'. Leertaste: Boost':''),3)};
 $('f-auto').onclick=e=>{e.currentTarget.blur();modus(ego,'selbst')};$('f-schul').onclick=e=>{e.currentTarget.blur();modus(ego,'schule')};document.querySelectorAll('[data-kam]').forEach(b=>b.onclick=()=>{const w=!$('f-menu').hidden;if(w)menu(false);$('f-kwahl').hidden=true;b.blur();kamera(+b.dataset.kam)});$('f-kknopf').onclick=e=>{e.currentTarget.blur();kbild();$('f-kwahl').hidden=!$('f-kwahl').hidden};$('f-menue').onclick=()=>menu(true);$('f-weiter').onclick=()=>menu(false);
 $('f-neu').onclick=$('f-rev').onclick=e=>{menu(false);if(F.netz){const w=F.netz.wartet();F.netz.revanche(naechste());{const t=w.length?`Warte auf ${w.map(i=>NAME[i]).join(' und ')} …`:'Es ist niemand mehr da';dsage(ego,t,4);$('e-zeile').textContent=t}return}const o={...opt,manuell:F.zwei||!auto};if(e.currentTarget.id=='f-rev'&&S.offen)o.zurueck=!F.zurueck;F.start(o)};
  // Sind alle im Ziel, geht die Revanche auf der Landstraße in die andere Richtung
 const naechste=()=>S.offen&&fertig()?!F.zurueck:!!F.zurueck;
 $('f-ja').onclick=()=>F.netz?.revanche(naechste());$('f-nein').onclick=()=>F.netz?.ablehnen();$('f-ende').onclick=()=>{menu(false);F.ende()};
 // Meldungen: beim Start, im Ziel und beim Verfahren groß in der Mitte. Während der Fahrt klein und durchscheinend am Rand, unter der Anzeige
 // desselben Autos, damit Straße und Gegenverkehr frei bleiben. Wie hoch die Anzeigen sind, hängt vom Gerät ab, deshalb wird nachgemessen
 const rand=(e,P,t)=>{const n=laeuft&&!P.ziel&&!/^(Andersrum|Los!)/.test(t),k=e.classList;k.toggle('neben',n);k.remove('re');e.style.top='';if(!n)return;
   const solo=e.id=='f-msg',w=solo?{left:0,top:0,width:innerWidth}:e.parentElement.getBoundingClientRect(),L=(solo?['#f-oben>.feld','#tacho']:[`#d-${P.id} .feld`]).map(q=>document.querySelector(q).getBoundingClientRect()).filter(r=>r.height&&r.top-w.top<innerHeight*.45);if(!L.length)return;
   if(!solo&&L[0].left+L[0].width/2-w.left>w.width*.6)k.add('re');e.style.top=Math.max(...L.map(r=>r.bottom))-w.top+8+'px'};
 const sage=(t,d=2)=>{const e=$('f-msg');e.textContent=t;rand(e,ego,t);e.classList.add('da');msg=d},dsage=(P,t,d=2)=>{const e=$('d-msg'+P.id);e.textContent=t;rand(e,P,t);e.classList.add('da');P.dmsg=d},alleSagen=(t,d)=>F.zwei?sicht.forEach(P=>dsage(P,t,d)):sage(t,d);
 // ---- Karte
 const ka=$('karte'),kx=ka.getContext('2d'),kb=document.createElement('canvas');ka.width=ka.height=kb.width=kb.height=300;const x0=Math.min(...S.x),x1=Math.max(...S.x),y0=Math.min(...S.y),y1=Math.max(...S.y),sk=264/Math.max(x1-x0,y1-y0),X=q=>150+(q-(x0+x1)/2)*sk,Y=q=>150-(q-(y0+y1)/2)*sk;
 const karteMalen=()=>{const g=kb.getContext('2d');g.clearRect(0,0,300,300);g.lineJoin='round';for(const[w,f]of[[11,'rgba(10,12,14,.75)'],[5,'#fff']]){g.lineWidth=w;g.strokeStyle=f;g.beginPath();for(let i=0;i<S.n;i++)g.lineTo(X(S.x[i]),Y(S.y[i]));S.offen||g.closePath();g.stroke()}g.fillStyle='#d8161b';const m0=S.start||0;g.fillRect(X(S.x[m0])-3,Y(S.y[m0])-8,6,16);if(S.offen){const x=X(S.x[S.zielI])-9,y=Y(S.y[S.zielI])-9;for(let a=0;a<3;a++)for(let b=0;b<3;b++){g.fillStyle=(a+b)%2?'#fff':'#111';g.fillRect(x+a*6,y+b*6,6,6)}}};karteMalen();
 // ---- Klang: Reifen, Wind, Tunnelhall und eine Stimme je Auto
 let K=null,hall=null;const quellen=[];const klang=()=>{const{A,V}=motor.ton();if(!A||!V||K)return;const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const mk=(...f)=>{const s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.loop=true;g.gain.value=0;for(const[t,q,Q,a]of f){const x=A.createBiquadFilter(),y=A.createGain();x.type=t;x.frequency.value=q;x.Q.value=Q;y.gain.value=a;s.connect(x);x.connect(y);y.connect(g)}g.ziel=V.druck;s.start();quellen.push(s);return g};
  // Reifenquietschen: zwei Töne, die leicht zittern. Gefiltertes Rauschen klang hier rau und kratzig.
  const reifen=()=>{const R=A.sampleRate,N=R*2.5|0,q=A.createBuffer(1,N,R),o=q.getChannelData(0),z=[3,7,13,22].map(k=>[k,Math.random()*6.28]);for(const[f,a]of[[Math.round(790*2.5),1],[Math.round(1180*2.5),.42]]){let p=0;const w=6.283185307/N;for(let i=0;i<N;i++){let m=0;for(const[k,h]of z)m+=Math.sin(w*k*i+h*(a+1));p+=w*f*(1+.006*m);o[i]+=a*(1+.10*m)*(Math.sin(p)+.42*Math.sin(2*p)+.16*Math.sin(3*p))}}let e=0;for(let i=0;i<N;i++)e+=o[i]*o[i];e=.085/Math.sqrt(e/N);for(let i=0;i<N;i++)o[i]=o[i]*e+d[i%d.length]*.006;
   const s=A.createBufferSource(),g=A.createGain();s.buffer=q;s.loop=true;g.gain.value=0;s.connect(g);g.ziel=V.druck;s.start();quellen.push(s);g.hoehe=s.playbackRate;return g};
  if(S.tunnel){const len=A.sampleRate*1.1|0,ir=A.createBuffer(2,len,A.sampleRate);for(let h=0;h<2;h++){const o=ir.getChannelData(h);let t=0;for(let i=0;i<len;i++){t+=(Math.random()*2-1-t)*.45;o[i]=t*Math.exp(-i/A.sampleRate*3.9)}}const c=A.createConvolver();c.buffer=ir;hall=A.createGain();hall.gain.value=0;hall.ziel=V.druck;c.connect(hall);V.laut.connect(c)}
  K={b,n:mk(['highpass',2600,.3,.55],['bandpass',900,.4,.5]),q:reifen(),w:mk(['lowpass',620,.5,1]),r:mk(['lowpass',170,.8,2.2])};
  K.st=PP.map(P=>{const p=A.createStereoPanner?.(),g=A.createGain();g.gain.value=0;if(p)g.connect(p);const raus=p||g;let da=false,ab=0;const pan=(x,t)=>p&&stell(p.pan,x,t,.06),
   // Stimmen, die gerade niemand hört, werden abgehängt und kosten dann keine Rechenzeit
   hoer=(v,t)=>{if(v>0){ab=t+1;if(!da){da=true;raus.connect(V.laut)}}else if(da&&t>ab){da=false;raus.disconnect()}stell(g.gain,v,t,.05)};
   // Robin und Claus fahren mit eigenen Aufnahmen
   if(P.D.ton&&V.eigen){const e=eigenerTon(P.D.ton,A,V.eigen,g);quellen.push(...e.quellen);return{g,hoer,setze(v,x,t){hoer(v,t);const c=P.c,vor=F.t0>-2.4;if(P.D.elektro)e.setze(1,Math.abs(c.v),c.last,t,c.boAn);else e.setze(1,laeuft?c.rpm:vor?2600+Math.sin(F.t0*9)*500:900,laeuft?c.last:vor,t);pan(x,t)}}}
   const s=A.createBufferSource();s.buffer=V.buf;s.loop=true;s.loopStart=8.9;s.loopEnd=10.9;s.connect(g);s.start(0,8.9);quellen.push(s);const f=P.D.klang||(P.id?1.12:1),dz=()=>P.D.elektro?900+Math.abs(P.c.v)*45:P.c.rpm*f;return{g,hoer,setze(v,x,t){hoer(v*.75,t);stell(s.playbackRate,Math.max(.1,Math.min(8000,dz())/3900),t,.05);pan(x,t)}}})};
 const setz=(g,v)=>{if(!K||!g)return;const t=motor.ton().A.currentTime;if(v<3e-4)v=0;if(v){g.ab=t+4;if(!g.da){g.da=true;g.connect(g.ziel)}}else if(g.da&&t>g.ab){g.da=false;g.disconnect()}stell(g.gain,v,t,.06)},still=()=>{if(K){const t=motor.ton().A.currentTime;for(const g of[K.q,K.w,K.r,K.n])setz(g,0);K.st.forEach(s=>s.hoer(0,t))}W.userData.leben?.still?.()};
 // ---- Start und Ende. opt: {modus:'solo'|'duell'|'netz', ego, ids, manuell, netz}
 // Geisterauto: Kennung aus Strecke, Richtung, Auto und Fahrmodus. selbstG: diese Fahrt ist bisher ganz selbst gefahren
 // Seit die Blitzerstrafe vom Tempo abhängt, zählen Bestzeit und Geisterauto auf der Landstraße neu
 const ortK=ort=='land'?'land3':ort;let selbstG=false,gart='',gtext='',gtakt=0;const geistAn=neu=>{const k=ortK+(F.zurueck?'-rueck':'')+bedT()+'-'+ego.id+(schuel.has(ego.id)?'-schule':'');if(neu||k!=gart){gart=k;GA.start(S,ego,k,mitGeist)}},
  runde=()=>{const c=ego.c;return S.offen?fort(ego):c.i+c.f-(c.i>S.n/2&&weit<S.n/2?S.n:0)};
 F.geist=a=>{mitGeist=a;try{localStorage.setItem('robin-geisterauto',a?1:0)}catch(e){}if(!F.aktiv||F.zwei)return;GA.schalte(ego,a);gtext='';if(laeuft)sage(!a?'Ohne Geisterauto':GA.da?'Das Geisterauto fährt mit':'Noch kein Geisterauto. Fahr einmal selbst ins Ziel.',2.6)};
 let BW=innerWidth,BH=innerHeight,ptakt=0,ktakt=0;
 F.start=o=>{ehrAus();neuesRennen();geistNeu=ehrNeu=false;rSchnell=0;abstimmung(renn);BW=innerWidth;BH=innerHeight;for(const P of PP)P.w.farben();opt=o;F.netz=o.netz||null;F.pult=o.pult||null;{const z=!!(S1&&(o.netz?o.netz.zurueck:o.zurueck));if(z!=!!F.zurueck){F.zurueck=z;richtung(z);karteMalen()}}$('f-rev').textContent=S.offen?'Revanche nach '+(F.zurueck?'Merkenfritz':'Ranstadt'):'Revanche';F.zwei=o.modus!='solo';ego=PP[o.ego??o.ids[0]];const ids=F.zwei?[...o.ids,...(F.pult&&o.ids.length<2?o.gegner??=PP.map(P=>P.id).filter(i=>!o.ids.includes(i)).sort(()=>Math.random()-.5).slice(0,3):[])].sort():[ego.id,...(o.gegner??=PP.map(P=>P.id).filter(i=>i!=ego.id).sort(()=>Math.random()-.5).slice(0,3))];feld=ids.map(i=>PP[i]);sicht=o.modus=='duell'?feld.filter(P=>o.ids.includes(P.id)):[ego];if(o.modus=='duell')ego=sicht[0];if(sicht.length>2)F.sparsam();if(F.zwei&&km==3)km=0;kbild();$('f-kwahl').hidden=true;$('f-lim').hidden=true;
  PP.forEach(P=>{P.w.wagen.visible=feld.includes(P);P.art=F.netz?(P===ego?'mensch':'fern'):F.zwei&&sicht.includes(P)?'mensch':'ki';P.rad=null;P.rg2={tempo:.93,kraft:.9};P.pm=0;if(F.pult&&sicht.includes(P)){P.pm=F.pult.modus(P.id);schuel[P.pm==1?'add':'delete'](P.id)}});
  feld.forEach((P,k)=>{const i=I0-(F.zwei?(k<3?5:7):[7,5,3,1][k]),e=F.zwei?(feld.length>2?[3.7,0,-3.7,1.85,-1.85]:[2.6,-2.6])[k]:[2.6,-2.6,2.6,-2.6][k];P.c=neuesAuto(S,i,e,P.id);P.c.psi=S.psi[i];P.zahl={v:0,b:0,k:0};P.jub=false;P.endT=0;P.bl={n:0,von:0,ok:true,schule:false,id:null,zu:false};Object.assign(P,{ges:i-I0,ziel:0,z:{seite:0,quer:e-S.e[i]},hang:0,fest:0,weg:0,emit:0,emit2:0,blitz:null,zwarn:-1});P.Q.neu=true;$('d-msg'+P.id).classList.remove('da')});
  const k=document.body.classList;k.toggle('duell',F.zwei);k.toggle('netz',!!F.netz||F.zwei&&sicht.length==1);k.toggle('drei',sicht.length==3);k.toggle('vier',sicht.length==4);k.toggle('pultspiel',!!F.pult);k.toggle('hatboost',!!ego.D.boost);[0,1,2,3,4,5,6,7].forEach(i=>{$('d-'+i).hidden=!sicht.includes(PP[i]);$('d-'+i).dataset.feld=sicht.indexOf(PP[i])});PP.forEach(P=>P.still=0);
  nrR=F.netz?F.netz.nr:1+Math.random()*1e6|0;bedK='';lage_();FW?.setze(wet.Z.nacht&&silvester());gruss=!!FW?.an;wet.lampen(feld);waermen();if(VK){VK.start(S,vkAn,nrR,F.zurueck?'Merkenfritz':'Ranstadt');R.initTexture(VK.tafel)}feld.forEach(P=>{P.vq=0;P.m=null;P.crash=null});
  menu(false);$('f-rev').hidden=$('f-frage').hidden=true;R.setScissorTest(false);R.setViewport(0,0,innerWidth,innerHeight);
  schluessel=(ort=='nuerburgring'?'robin-bestzeit':'robin-bestzeit-'+ortK+(F.zurueck?'-rueck':''))+bedT()+(ego.id?'-'+ego.id:'');best=null;try{best=+localStorage.getItem(schluessel)||null}catch(e){}
  W.userData.umwurf?.zurueck();W.userData.leben?.zurueck();rz=0;rt=0;laeuft=false;start=0;vorher=ego.c.i;weit=0;sauber=!!o.manuell;akk=0;platz=feld.length;F.aktiv=true;wolke.leer();spur.leer();selbst(F.zwei||!!o.manuell);k.add('fahrt');lenkbild();
  $('f-zeit').textContent='0:00,0';$('f-best').textContent=best?'Bestzeit '+zeit(best):'';if(F.zwei){GA.aus();gart=''}else geistAn(true);gtext='';F.t0=-4.2;uhr=schuld=0;finDa=false;feld.forEach(P=>P.uhr=null);motor.an(!hauptauto());W.userData.ampel(0);$('f-name').textContent='';
  if(!F.zwei)sage((F.zurueck?'Von Merkenfritz nach Ranstadt! ':'')+(o.manuell?(renn?'Rennabstimmung: mehr Leistung und Haftung. ':'')+'Mach dich bereit'+(mu<1?'. Rutschige Straße!':'')+(!mitGeist?'':GA.da?'. Das Geisterauto fährt mit':'. Diese Fahrt wird dein Geisterauto'):'Der Autopilot fährt'),2.8);else{const n=saetze();sicht.forEach((P,i)=>{const t=SATZTEXT[F.netz||F.pult?'pfeil':n[i]],b=F.netz?'Leertaste':t[1];dsage(P,F.pult?P.D.name+': Handy quer halten und drehen':grobzeiger?P.D.name+', mach dich bereit':`${P.D.name}: ${t[0]}${P.D.boost?', Boost: '+b:''}`,4)})}};
 // Vor einem Rennen an mehreren Geräten: Wetter, Lampen und Grafikprogramme schon einrichten, bevor sich dieses Gerät startklar meldet
 F.vorbereiten=(ids,be)=>{if(F.aktiv)return;F.netz={bed:()=>be};try{bedK='';lage_()}finally{F.netz=null}wet.lampen(ids.map(i=>PP[i]));waermen()};
 F.ende=()=>{ehrAus();GA.aus();VK?.aus();F.aktiv=false;lenkbild();setz(hall,0);still();R.setScissorTest(false);R.setViewport(0,0,innerWidth,innerHeight);document.body.classList.remove('fahrt','selbst','duell','netz','drei','vier','pultspiel','hatboost','schub');const nz=F.netz;F.netz=null;F.pult=null;nz?.ende();motor.aus()};
 // Der große V12-Klang gehört dem ersten Auto mit Verbrenner im Bild, das keine eigene Aufnahme hat
 const hauptauto=()=>sicht.find(P=>!P.D.elektro&&!(P.D.ton&&motor.ton().V?.eigen))||null;
 const A=new T.Vector3(),B=new T.Vector3(),Z=new T.Vector3();
 // Kamera eines Autos, cw = Seitenverhältnis
 const blickt=(P,cw,dt)=>{const c=P.c,Q=P.Q,{wagen,bau}=P.w,B_=BLICK[P.id],cam=Q.cam,hv=S.at(S.h,c.i,c.f),st=(S.at(S.h,c.i+1,0)-S.at(S.h,c.i,0))/S.ds;cam.aspect=cw;
  const vv=Math.abs(c.v);let zf=55;
  // Bildwinkel in der Breite begrenzen: zu weit aufgerissen zieht es Häuser und Autos am Bildrand in die Länge
  const eng_=(z,b)=>Math.min(z,2*Math.atan(Math.tan((b+Math.max(0,cw-1.78)*14)*Math.PI/360)/cw)*57.2958);
  const sch=ruhig?0:Q.ruck*.35,wehen=ruhig?0:(vv/70)**2*.006;
  if(km==0){if(Q.neu)Q.cy=c.psi;let d=c.psi-Q.cy;d=Math.atan2(Math.sin(d),Math.cos(d));Q.cy+=d*(1-Math.exp(-dt*4.6));const zr=52+vv*.26+(cw<.8?12:0);zf=eng_(zr,73+vv*.12);const ab=(B_.ab+vv*.022+(cw<.8?2.4:0))*Math.min(1.3,Math.tan(zr*Math.PI/360)/Math.tan(zf*Math.PI/360));A.set(c.x-Math.cos(Q.cy)*ab,hv+B_.h-st*ab*.8,-(c.y-Math.sin(Q.cy)*ab));if(S.eng){const q={x:A.x,y:-A.z,i:c.i,f:0,e:0};finde(S,q,6);const L=S.at(S.rl,q.i,q.f)-.55,Rr=S.at(S.rr,q.i,q.f)-.55,u=q.e>L?q.e-L:q.e<-Rr?q.e+Rr:0;A.x+=Math.sin(q.tp)*u;A.z+=Math.cos(q.tp)*u;A.y=Math.max(A.y,S.at(S.h,q.i,q.f)+1.5)}cam.position.copy(A);B.set(c.x+Math.cos(Q.cy)*7,hv+1.0+st*7,-(c.y+Math.sin(Q.cy)*7));cam.up.set(0,1,0);cam.lookAt(B)}
  // Helikopter: hoch hinter dem Auto, zieht weich nach und schwebt leicht
  else if(km==4){if(Q.neu)Q.cy=c.psi;Q.cy+=Math.atan2(Math.sin(c.psi-Q.cy),Math.cos(c.psi-Q.cy))*(1-Math.exp(-dt*1.5));const tu=imTunnel(c),H_=tu?3.4:(S.eng?40:30)+vv*.10,ab=tu?8:S.eng?13:21,u=ruhig?0:F.t0;Q.hz=Q.neu?H_:Q.hz+(H_-Q.hz)*Math.min(1,dt*(tu?9:1.2));Q.ha=Q.neu?ab:Q.ha+(ab-Q.ha)*Math.min(1,dt*(tu?9:1.2));cam.position.set(c.x-Math.cos(Q.cy)*Q.ha+Math.sin(u*.5)*.7,hv+Q.hz+Math.sin(u*.8)*.4,-(c.y-Math.sin(Q.cy)*Q.ha)+Math.cos(u*.43)*.7);const vo=vv*.10-1;B.set(c.x+Math.cos(Q.cy)*vo,hv+st*vo,-(c.y+Math.sin(Q.cy)*vo));cam.up.set(0,1,0);cam.lookAt(B);zf=46+vv*.10+(cw<.8?12:0)}
  else if(km<3){bau.updateMatrixWorld(true);const o=bau.matrixWorld;const k_=km==1?B_.cockpit:B_.haube;A.set(k_[0],k_[1],k_[2]).applyMatrix4(o);B.set(-13,k_[3],k_[2]).applyMatrix4(o);cam.position.copy(A);cam.up.set(0,1,0).applyQuaternion(wagen.quaternion);cam.lookAt(B);zf=eng_((km==1?66:62)+vv*.16+(cw<.8?16:0),(km==1?80:76)+vv*.1)}
  else{let b=Q.tv;const ab=t=>Math.max(t[3]-c.i,c.i-t[4]+1,0);if(!b||!tv.includes(b)||ab(b)>1)b=Q.tv=tv.reduce((a,t)=>ab(t)<ab(a)?t:a);cam.position.set(b[0],b[1],b[2]);cam.up.set(0,1,0);B.set(c.x,hv+.9,-c.y);cam.lookAt(B);zf=Math.max(7,Math.min(56,2*Math.atan((cw<.8?9.5:6)/cam.position.distanceTo(B))*57.3))}
  // Stoß: kurzes Rütteln. Fahrtwind: weiches Schwanken statt Zufall in jedem Bild, das sah wie Ruckeln aus
  if(km!=4){if(sch>.004){cam.position.x+=(Math.random()-.5)*sch;cam.position.y+=(Math.random()-.5)*sch}if(wehen){const u=F.t0+P.id;cam.position.x+=(Math.sin(u*31)+Math.sin(u*19.3+1))*wehen*.5;cam.position.y+=(Math.sin(u*27.1+2)+Math.sin(u*17.7))*wehen*.5}}
  Q.fov=Q.neu||km==3?zf:Q.fov+(zf-Q.fov)*Math.min(1,dt*4);cam.fov=Q.fov+(Q.schub=(Q.schub||0)+((c.boAn&&!ruhig?7:0)-(Q.schub||0))*Math.min(1,dt*5));cam.updateProjectionMatrix();Q.neu=false;};
 // Fährt ein anderer genau in die Verfolgerkamera, wird er in dieser Sicht ausgeblendet
 const verdeckt=(P,an)=>{for(const q of feld)q.w.wagen.visible=an||q===P||!(km==0&&Math.hypot(q.w.wagen.position.x-P.Q.cam.position.x,q.w.wagen.position.z-P.Q.cam.position.z)<4.7)};
 const licht=P=>{W.userData.schatten(P.w.wagen.position,P.Q.cam.getWorldDirection(Z));W.userData.folge(P.Q.cam.position);for(const q of feld){q.w.licht.blick(P.Q.cam);q.w.fern?.(q!==P&&q.w.wagen.position.distanceTo(P.Q.cam.position)>(grobzeiger?15:28))}wet.sicht(P.c,imTunnel(P.c),feld)},imTunnel=c=>S.tunnel&&c.i>=S.tunnel[0]&&c.i<S.tunnel[1];
 // ---- Wer lenkt?
 const mm=(P,o)=>P.m?{...o,quer:(o.quer||0)+P.m.q,vmax:Math.min(o.vmax??99,P.m.vmax)}:o;
 const mensch=P=>{const o=P.T,C=P.c,dr=P===ego&&dreht(),ra=P.rad,br=+o.b||0,gas=o.x?1:+o.g||(dr&&lenk.auto&&!br?1:0);if(P.ziel){P.z.dt=H;return autopilot(S,C,mm(P,ausrollen(P,{tempo:.75,kraft:.6,...zweikampfOder(P)})))}
  if(F.zwei){P.hang=(gas||br)&&Math.abs(C.v)<1?P.hang+H:0;if(Math.cos(C.psi-C.tp)<-.3&&C.v>4&&P.dmsg<=0)dsage(P,'Andersrum!',1);if(P.hang>2.5){const bo=C.bo;Object.assign(C,neuesAuto(S,C.i,undefined,P.id),{bo});P.hang=0;dsage(P,'Weiter geht’s',1.2)}}
  // Handy eine Weile stumm: der Autopilot hält das Auto auf der Straße
  const von=F.pult&&P.pm==2;if(F.pult&&(!ra||P.still>1.2||von)){P.z.dt=H;return autopilot(S,C,mm(P,mitV(P,{tempo:von?.9:.7,kraft:.6,...zweikampfOder(P)})))}
  const inp=ra?{st:ra.st,gas:ra.x?1:ra.g,br:ra.b,boost:ra.x,hilfe:true,flott:ra.flott,helf:ra.helf}:{st:(o.l?1:0)-(o.r?1:0)||(dr?lenk.st():0),gas,br,boost:!!o.x,hilfe:true,...(dr?lenk.art():{})};return schuel.has(P.id)?lehrer(P,inp):inp};
 const zweikampfOder=P=>{const g=naechster(S,P.c,andere(P));return g?zweikampf(S,P.c,g,P.z):{}};
 // Fahrlehrer: bremst vor Kurven auf ein sicheres Tempo und lenkt mit, je näher am Rand, desto kräftiger
 const lehrer=(P,inp)=>{const c=P.c;if(c.v<-.2)return inp;const L=S.at(S.wl,c.i,c.f)-P.D.breite/2,Rr=S.at(S.wr,c.i,c.f)-P.D.breite/2,w=w360(c.psi-c.tp),v=Math.abs(c.v),g=naechster(S,c,andere(P)),ap=autopilot(S,c,mm(P,{tempo:.86})),
   q=c.e+v*Math.sin(w)*.55,u=Math.max(q/Math.max(.4,L),-q/Math.max(.4,Rr)),t=Math.max(0,Math.min(1,(u-.35)/.5)),hart=Math.max(t*t*(3-2*t),Math.min(1,Math.abs(w)/.5),P.m?.nah?.92:0,inp.st?.25:.45);
  // zur Straßenmitte zurück statt nur auf die Ideallinie, wenn es knapp wird
  const mitte=Math.max(-1,Math.min(1,ap.st-(u>.8?Math.sign(q)*Math.min(.5,(u-.8)*1.5):0))),f={...inp,st:inp.st*(1-hart)+mitte*hart};
  if(ap.br>0){f.br=Math.max(f.br,Math.min(1,ap.br*1.5));f.gas=0;f.boost=false}else{f.gas=Math.min(f.gas,ap.gas<1?ap.gas:1);if(ap.gas<1)f.boost=false}
  if(u>1&&v>12){f.gas=0;f.br=Math.max(f.br,.5)}return f};
 // Blitzer: Computerautos bremsen rechtzeitig, wer geblitzt wurde, darf eine Strecke lang nur noch das Erlaubte fahren
 const zone=c=>zonen.find(z=>c.i>=z.a-50&&c.i<z.b),vorsicht=c=>{const z=zone(c);if(!z||c.i>=z.cam+1)return 99;return Math.sqrt((z.lim/3.6-.4)**2+2*(mu<1?6*mu:5)*Math.max(0,(z.cam-c.i-c.f-1)*S.ds))};
 const strafe=(P,inp)=>{if(!P.blitz)return inp;const d=P.blitz.lim/3.6-.1-P.c.v;return{...inp,boost:false,gas:Math.min(inp.gas,Math.max(0,Math.min(1,d*1.5+.12))),br:d<-.25?Math.max(inp.br,Math.min(.75,-d*.5)):inp.br}};
 // Zweiklanghupe des Gegenverkehrs, Bus und Traktor tiefer
 const hupe=q=>{const{A,V}=motor.ton();if(!A||!V||still_||A.state!='running')return;const t=A.currentTime,f=q.art=='bus'?[262,330]:q.art=='trecker'?[294]:q.art=='van'?[349,440]:[392,494],l=A.createBiquadFilter(),g=A.createGain(),p=A.createStereoPanner?.(),c=ego.c,dx=(q.x??c.x)-c.x,dy=(q.y??c.y)-c.y,d=Math.hypot(dx,dy)||1,v=.17/(1+(d/40)**1.6),e=q.art=='bus'?.55:.36;l.type='lowpass';l.frequency.value=1500;l.Q.value=.4;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.setValueAtTime(v,t+e);g.gain.linearRampToValueAtTime(0,t+e+.07);for(const h of f){const o=A.createOscillator();o.type='sawtooth';o.frequency.value=h;o.connect(l);o.start(t);o.stop(t+e+.1)}l.connect(g);if(p){p.pan.value=Math.max(-.8,Math.min(.8,(dx*Math.sin(c.psi)-dy*Math.cos(c.psi))/d));g.connect(p);p.connect(V.druck)}else g.connect(V.druck)};
 // Jubel vom Publikum. v Lautstärke, ab Stelle in der Aufnahme, d Dauer
 const jubeln=(v=1.3,ab=0,d=8.4)=>{const{A,V}=motor.ton();if(!A||!V?.jubel||A.state!='running')return;const t=A.currentTime+.02,s=A.createBufferSource(),g=A.createGain(),e=Math.min(d,V.jubel.duration-ab);s.buffer=V.jubel;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.2);g.gain.setValueAtTime(v,t+e-Math.min(1.4,e*.3));g.gain.linearRampToValueAtTime(0,t+e);s.connect(g);g.connect(V.druck);s.start(t,ab,e);s.onended=()=>g.disconnect()};
 // hohler Schlag, wenn ein Leitkegel wegfliegt
 const klack=g=>{const{A,V}=motor.ton();if(!A||!V)return;const t=A.currentTime,o=A.createOscillator(),e=A.createGain(),f=175+Math.random()*70;o.type='triangle';o.frequency.setValueAtTime(f*1.7,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+.10);e.gain.setValueAtTime(.55*g,t);e.gain.exponentialRampToValueAtTime(.001,t+.17);o.connect(e);e.connect(V.druck);o.start(t);o.stop(t+.18);if(K){const s=A.createBufferSource(),q=A.createBiquadFilter(),h=A.createGain();s.buffer=K.b;q.type='bandpass';q.frequency.value=950+Math.random()*500;q.Q.value=1.4;h.gain.setValueAtTime(.5*g,t);h.gain.exponentialRampToValueAtTime(.001,t+.09);s.connect(q);q.connect(h);h.connect(V.druck);s.start(t,Math.random());s.stop(t+.1)}};
 const rot=$('f-blitz');let blitzaus=0;
 const blitzen=(P,z,v)=>{if(P.zahl){P.zahl.b++;P.zahl.bm=Math.max(P.zahl.bm||0,Math.round(v*3.6))}if(still_)return;const k=zonen.indexOf(z),l=W.userData.blitzer?.[k+(F.zurueck?zonen.length:0)];l?.(true);blitzaus=.22;if(sicht.includes(P)){const el=F.zwei?$('d-'+P.id):rot;el.classList.remove('blitz');void el.offsetWidth;el.classList.add('blitz');const n=motor.ton().A;if(n&&K){const o=n.createOscillator(),g=n.createGain();o.type='triangle';o.frequency.setValueAtTime(1900,n.currentTime);o.frequency.exponentialRampToValueAtTime(320,n.currentTime+.09);g.gain.setValueAtTime(0,n.currentTime);g.gain.linearRampToValueAtTime(.26,n.currentTime+.004);g.gain.exponentialRampToValueAtTime(.001,n.currentTime+.12);o.connect(g);g.connect(motor.ton().V.druck);o.start();o.stop(n.currentTime+.14)}
   const t=`Mit ${Math.round(v*3.6)} geblitzt! ${P.blitz?uebrig(P):0} m Tempo ${z.lim}`;F.zwei?dsage(P,t,4):sage(t,4)}else if(!sicht.some(q=>q.blitz))alleSagen(P.D.name+' wurde geblitzt',2)};
 // vi: Streckenpunkt vor dem Rechenschritt
 // Die Strafe richtet sich nach dem Tempo: je km/h zu viel 3 Meter mit Tempolimit, in der 30er-Zone 2, weil man dort länger braucht. Gezählt wird erst, wenn das Auto wirklich so langsam ist.
 // So kostet Durchfahren immer mehr Zeit als Bremsen, und wer nur knapp zu schnell war, kommt glimpflich davon.
 const uebrig=P=>Math.max(10,Math.ceil(P.blitz.rest/10)*10);
 const kontrolle=(P,vi,fern)=>{if(!zonen.length)return;const c=P.c;if(P.blitz){if(c.v*3.6<P.blitz.lim+6)P.blitz.rest-=Math.max(0,c.v)*H;if(P.ziel||P.blitz.rest<=0){P.blitz=null;if(!P.ziel&&sicht.includes(P)&&P.art=='mensch'){const t='Strafe vorbei, freie Fahrt!';F.zwei?dsage(P,t,2):sage(t,2)}}}
  if(c.i<=vi||c.i-vi>12)return;for(const z of zonen)if(vi<z.cam&&c.i>=z.cam&&c.v*3.6>z.lim+3&&!P.blitz&&!P.ziel){const u=c.v*3.6-z.lim;if(!fern)P.blitz={lim:z.lim,rest:Math.max(20,u*(z.lim==30?2:3))};blitzen(P,z,c.v)}};
 // In der Engstelle passt nur ein Auto durch: Wer hinten liegt, reiht sich ein
 const reissverschluss=()=>{for(const z of zonen)if(z.schmal)for(const P of feld)if(P.art!='fern'&&P.c.i>=z.a-16&&P.c.i<z.b)for(const q of feld)if(q!==P){const d=(fort(q)-fort(P))*S.ds;if((d>0||d==0&&q.id<P.id)&&d<(P.D.laenge+q.D.laenge)/2+.4&&P.c.v>2)P.c.v=Math.min(P.c.v,Math.max(2,P.c.v-14*H,Math.min(P.c.v,q.c.v-1.5)))}};
 // Von Ort zu Ort rollt nach dem Ziel jeder aus und hält, bevor die Strecke zu Ende ist
 const ausrollen=(P,o)=>{if(!S.offen)return o;const m=(Math.min(S.zielI+26,S.n-9)-(P.ges>=0?P.c.i+P.c.f:0))*S.ds;return{...o,vmax:Math.min(o.vmax??99,Math.sqrt(2*3.4*Math.max(0,m)))}};
 const lenke=P=>P.art=='mensch'?mensch(P):lenkeKI(P);
 const mitV=(P,o)=>zonen.length?{...o,vmax:Math.min(o.vmax??99,vorsicht(P.c))}:o;
 const lenkeKI=P=>{P.z.dt=H;const g=naechster(S,P.c,andere(P));if(P.ziel)return autopilot(S,P.c,mm(P,ausrollen(P,{tempo:.75,kraft:.6,...(g?zweikampf(S,P.c,g,P.z):{})})));return autopilot(S,P.c,mm(P,mitV(P,{...(P===ego?P.rg:P.rg2),...(g?zweikampf(S,P.c,g,P.z):{})})))};
 const rest=P=>P.ziel?'im Ziel':`noch ${(Math.max(0,WEG-fort(P))*S.ds/1000).toFixed(1).replace('.',',')} km`;
 const fertig=()=>(F.pult?sicht:feld).every(P=>P.ziel);
 const zielmeldung=()=>{const f=feld.filter(P=>P.ziel).sort((a,b)=>a.ziel-b.ziel);f.forEach((P,k)=>{if(!sicht.includes(P))return;if(!P.jub){P.jub=true;jubeln(k?.8:1.3)}dsage(P,k?`Platz ${k+1}, ${(P.ziel-f[0].ziel).toFixed(1).replace('.',',')} s zurück`:P.D.name+' gewinnt! '+zeit(P.ziel),9)});if(F.netz&&!ego.ziel&&f.length)dsage(ego,f[f.length-1].D.name+' ist im Ziel',3);if(fertig()){const x=opt;setTimeout(()=>{if(F.aktiv&&opt===x&&fertig())ehrStart()},nachlauf())}};
 // ---- Mehrere Geräte: eigenes Auto rechnen, die anderen aus dem Netz vorausberechnen
 const w360=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const fern=(P,dt)=>{const er=P.c,n=F.netz.hole(P.id),q=n?Math.min(.7,n.alter/1000+Math.min(.4,n.rtt/2000)):0;
  if(!n||n.alter>1600){if(laeuft){P.weg+=dt;if(P.weg>1.5&&P.weg-dt<=1.5)dsage(ego,`Verbindung zu ${P.D.name} weg, der Autopilot übernimmt`,4);const vi=er.i;for(let t=dt;t>0;t-=1/60)schritt(S,er,autopilot(S,er,{tempo:.8,kraft:.9}),Math.min(t,1/60));er.stoss=0;P.ges+=dreh(er.i-vi);if(!P.ziel&&P.weg>12&&P.ges>=WEG){P.ziel=rt;zielmeldung()}}return}
  if(P.weg>1.5)dsage(ego,P.D.name+' ist wieder da',2.5);P.weg=0;const[,t0,x,y,psi,v,alat,along,g,schl,gras,last,rpm,zl,gang,bo,boAn]=n.s;
  uhrAngleich(P,t0+n.alter/1000+Math.min(.4,n.rtt/2000),n.alter,dt);if(!laeuft)return;
  if(t0<0)return;const om=Math.abs(v)>3?alat/v:0,mi=psi+om*q/2,X_=x+Math.cos(mi)*v*q,Y_=y+Math.sin(mi)*v*q;
  er.x+=Math.cos(er.psi)*er.v*dt;er.y+=Math.sin(er.psi)*er.v*dt;const fehl=Math.hypot(X_-er.x,Y_-er.y),k=fehl>14?1:1-Math.exp(-dt*9);er.x+=(X_-er.x)*k;er.y+=(Y_-er.y)*k;er.psi=w360(er.psi+om*dt);er.psi=w360(er.psi+w360(psi+om*q-er.psi)*k);
  Object.assign(er,{v,alat,along,schlupf:schl,gras:!!gras,last,rpm,gang:Math.max(0,Math.min(7,gang|0)),bo,boAn:!!boAn});const vi=er.i;finde(S,er,fehl>14?S.n>>1:8);kontrolle(P,vi,true);P.ges=g+v*q/S.ds;if(zl>0&&!P.ziel){P.ziel=zl;zielmeldung()}};
 // Gemeinsame Rennuhr: Sie läuft auf jedem Gerät mit der echten Zeit. Hängt eins kurz oder ist der Bildschirm aus, holt es die Uhr nach,
 // sein Auto steht so lange. Früher blieb die Uhr stehen, und dieses Gerät fuhr den Rest des Rennens zeitversetzt.
 let uhr=0,schuld=0;const nachstellen=t=>{F.t0+=t;if(!laeuft)return;const u=Math.max(-rt,t);rt+=u;rz=Math.max(0,rz+u);if(VK?.an&&t>0)for(let k=Math.min(t,20);k>0;k-=1/30)VK.takt(Math.min(k,1/30),feld,[])},
  uhrHalten=dt=>{const j=Date.now(),d=uhr?Math.max(0,Math.min(600,(j-uhr)/1000)):dt;uhr=j;schuld=Math.max(-.1,schuld+d-dt);if(schuld>.12){const s=schuld;schuld=0;nachstellen(s)}},
  // Alle richten sich nach dem Auto mit der kleinsten Nummer
  uhrAngleich=(P,t,alter,dt)=>{if(P!==feld[0]||ego===P||alter>300)return;const d=t-F.t0;if(!laeuft){if(Math.abs(d)>.5)F.t0+=d;else F.t0+=d*Math.min(1,dt*4);if(t<0)F.t0=Math.min(-.001,F.t0);return}
   const u=P.uhr??=[0,0];u[0]+=(d-u[0])*Math.min(1,dt*1.5);u[1]+=dt;if(u[1]>2.5&&Math.abs(u[0])>.15){const s=u[0];u[0]=u[1]=0;if(!ego.ziel&&s>-3)nachstellen(s)}};
 // Zeit zum Ausrollen und Durchatmen, bis die Siegerehrung kommt. An Silvester gibt es nachts im Ziel von Merkenfritz noch ein Abschlussfeuerwerk
 const finale=()=>ort=='land'&&!F.zurueck&&!!FW?.an,nachlauf=()=>finale()?10500:5000;let finDa=false;
 const netzsenden=()=>{const C=ego.c;F.netz.sende([F.t0,C.x,C.y,C.psi,C.v,C.alat,C.along,ego.ges,C.schlupf,C.gras?1:0,C.last,C.rpm,ego.ziel,C.gang,C.bo,C.boAn?1:0])};
 // ---- Bestenliste: Was ein Mensch ganz selbst fährt, wird gemeldet. Auf der Landstraße die ganze Fahrt, sonst jede Runde.
 // Die ersten drei Sekunden darf noch der Autopilot am Steuer sein, denn mit ihm beginnt jede Probefahrt.
 const LS=()=>({land:F.zurueck?1:0,nuerburgring:2,monaco:3,monza:4})[ort],bestenliste=P=>{const q=P.bl;if(!q||q.zu)return;if((P.art!='mensch'||F.pult&&(P.pm==2||P.still>1.2))&&(q.n||rz>3))q.ok=false;if(schuel.has(P.id)&&rz>.5)q.schule=true;
  const k=S.offen?+(P.ges>=WEG):Math.floor(P.ges/S.n);if(k<=q.n)return;q.zu=S.offen||P.ges>=WEG;if(q.ok&&k==q.n+1){const Z=wet.Z;q.id=melde({s:LS(),a:P.id,t:rz-q.von,id:q.id,b:(Z.regen?LB.regen:0)|(Z.winter?LB.winter:0)|(Z.nacht?LB.nacht:0)|(mu<1?LB.glatt:0)|(vkAn?LB.verkehr:0)|(q.schule?LB.schule:0)})}
  q.n=k;q.von=rz;q.ok=true;q.schule=false};
 // ---- Ein fester Rechenschritt für alle Autos
 const takt=()=>{const eigen=feld.filter(P=>P.art!='fern');
  if(!laeuft){for(const P of feld){if(P.art!='fern')schritt(S,P.c,{st:0,gas:0,br:1},H);P.c.v=0}return}
  rt+=H;rz+=H;if(!F.zwei){const g=feld.slice(1);let mit={};g.forEach((P,k)=>{const r=regie(S,(P.ges-ego.ges)*S.ds,rz,auto,k);P.rg2=r.g;if(r.c.tempo&&r.c.tempo<(mit.tempo??2))mit=r.c});ego.rg=mit}
  if(VK)for(const P of eigen)VK.meide(P,P.art!='mensch'||P.ziel||F.pult&&P.pm==2?P.z.quer:0,andere(P),H);
  for(const P of eigen){const vi=P.c.i,inp=lenke(P);schritt(S,P.c,P.blitz?strafe(P,inp):inp,H);P.ges+=dreh(P.c.i-vi);if(P.c.ende&&P.art=='mensch'&&!(P.endT>rz)&&sicht.includes(P)){P.endT=rz+4;const t='Hier geht es nicht weiter zurück';F.zwei?dsage(P,t,2.5):sage(t,2.5)}kontrolle(P,vi);bestenliste(P)}
  if(zonen.length)reissverschluss();VK?.takt(H,feld,eigen);
  if(F.netz){for(const q of feld)if(q!==ego){const s=beruehrung(S,ego.c,{...q.c});if(s>.8)ego.c.stoss=Math.max(ego.c.stoss,s*1.2)}}
  else for(let i=0;i<feld.length;i++)for(let j=i+1;j<feld.length;j++){const a=feld[i].c,b=feld[j].c,s=beruehrung(S,a,b);if(s>.8){a.stoss=Math.max(a.stoss,s*1.2);b.stoss=Math.max(b.stoss,s*1.2)}}
  // Hängt ein Computerauto fest, kommt es zurück auf die Ideallinie
  for(const P of eigen)if(P.art=='ki'&&!P.ziel){P.fest=Math.abs(P.c.v)<1?P.fest+H:0;if(P.fest>4&&andere(P).every(o=>Math.hypot(o.x-P.c.x,o.y-P.c.y)>12)){Object.assign(P.c,neuesAuto(S,P.c.i,undefined,P.id));P.z.quer=0;P.fest=0}}
  if(!F.zwei&&!ego.ziel){if(auto)selbstG=false;GA.takt(rt,ego.c)}
  if(F.zwei){for(const P of eigen)if(!P.ziel&&P.ges>=WEG){P.ziel=rt;zielmeldung()}return}
  // Von Ort zu Ort: Zeit bis zum Ziel statt Runden
  if(S.offen){if(auto||schuel.has(ego.id)||ego.pm==2||ego.still>1.2)sauber=false;for(const P of eigen)if(!P.ziel&&P.ges>=WEG){P.ziel=rt;if(P===ego){const p=feld.filter(q=>q.ziel).length,neuB=sauber&&(!best||rt<best);geistNeu=GA.fertig(rt,selbstG&&(gart.endsWith('-schule')||!schuel.has(ego.id)));ehrNeu=neuB;jubeln();if(neuB){best=rt;try{localStorage.setItem(schluessel,best)}catch(e){}}sage(`Ziel erreicht: ${zeit(rt)}`+(feld.length<2?'':`, Platz ${p}`)+(neuB?'. Neue Bestzeit!':p==1?'!':''),12);$('f-best').textContent=best?'Bestzeit '+zeit(best):'';const x=opt;setTimeout(()=>{if(F.aktiv&&opt===x&&ego.ziel)ehrStart()},nachlauf())}}return}
  // Allein auf der Rennstrecke: Rundenzeiten (rt), dazu die Gesamtzeit (rz) bis ins Ziel nach der letzten Runde
 for(const P of eigen)if(P!==ego&&!P.ziel&&P.ges>=WEG)P.ziel=rz;if(ego.ziel)return;
  const c=ego.c;weit+=dreh(c.i-vorher);const ueber=vorher>S.n-60&&c.i<60;if(auto||schuel.has(ego.id)||ego.pm==2||ego.still>1.2)sauber=false;
  if(ueber&&weit>S.n*.9){const neuB=sauber&&(!best||rt<best),gn=GA.fertig(rt,selbstG&&(gart.endsWith('-schule')||!schuel.has(ego.id)));rSchnell=Math.min(rSchnell||1e9,rt);ehrNeu||=neuB;geistNeu||=gn;GA.neu();if(gn)GA.frisch(ego);selbstG=!auto;const ziel=ego.ges>=WEG;if(neuB){best=rt;try{localStorage.setItem(schluessel,best)}catch(e){}}if(ziel){ego.ziel=rz;const p=feld.filter(q=>q.ziel).length;jubeln();sage(`Ziel erreicht: ${zeit(rz)}`+(feld.length<2?'':`, Platz ${p}`)+(p==1?'!':''),12);const x=opt;setTimeout(()=>{if(F.aktiv&&opt===x&&ego.ziel)ehrStart()},nachlauf())}else{if(neuB)jubeln(.8,.3,5);sage((neuB?'Neue Bestzeit: ':'Runde geschafft: ')+zeit(rt)+(feld.length<2?'':`, Platz ${platz}`)+(ego.ges>=WEG-S.n?'. Letzte Runde!':''),6)}$('f-best').textContent=(best?'Bestzeit '+zeit(best):'Vorige Runde '+zeit(rt));rt=0;weit=0;sauber=!auto}else if(ueber&&weit<20){rt=start==1?rt:0;start=2}vorher=c.i};
 // ---- Autos hinstellen
 const stelle=(P,dt)=>{const c=P.c,{wagen,bau,raeder}=P.w,D=P.D,h=S.at(S.h,c.i,c.f),st=(S.at(S.h,c.i+1,0)-S.at(S.h,c.i,0))/S.ds,un=c.gras?Math.min(1,Math.abs(c.v)/12):0,wk=P.id?.62:1;
  wagen.position.set(c.x,h+.03,-c.y);const quer=Math.sign(c.alat)*Math.max(0,Math.abs(c.alat)/D.grip-7)*.012+(c.rut||0)*.26;P.gier+=(quer-P.gier)*Math.min(1,dt*5);wagen.rotation.set(0,c.psi+Math.PI+P.gier,-Math.atan(st)*Math.cos(c.psi-c.tp));
  P.roll+=(c.alat*.0042*wk-P.roll)*Math.min(1,dt*7);P.nick+=(c.along*.0036*wk-P.nick)*Math.min(1,dt*7);const u=F.t0+P.id;bau.rotation.set(-P.roll+un*Math.sin(u*37)*.012,0,-P.nick+un*Math.sin(u*29)*.008);bau.position.y=un*(Math.sin(u*41)*.03+Math.sin(u*67)*.02)*wk+(D.elektro?0:Math.sin(u*53)*.0025);
  const kr=Math.max(-.5,Math.min(.5,Math.atan(D.radstand*c.alat/Math.max(9,c.v*c.v))*1.25+(Math.abs(c.v)<3?c.st*.4:0)));if(P.w.leute?.length){P.kopf=(P.kopf||0)+(kr*1.3-(P.kopf||0))*Math.min(1,dt*6);kopfDrehen(bau,P.kopf,-P.nick*1.5)}for(const r of raeder){r.d.rotation.z+=c.v*dt/D.rad;if(r.vorn)r.p.rotation.y+=(kr-r.p.rotation.y)*Math.min(1,dt*10)}
  wagen.updateMatrixWorld(true);const lok=(x,y,z)=>A.set(x,y,z).applyMatrix4(wagen.matrixWorld),vor=Z.set(Math.cos(c.psi),0,-Math.sin(c.psi)).multiplyScalar(c.v),zu=()=>Math.random()-.5;
  if(!P.id){P.emit+=dt*(c.last?34:15);while(P.emit>1){P.emit--;puff(lok(-1.43,1.99,0),B.copy(vor).multiplyScalar(.55).add({x:zu()*.8,y:1.2+Math.random(),z:zu()*.8}),.8+Math.random()*.5,1.3,c.last?.34:.18,c.last?0x9a9ca0:0xc4c6ca)}}
  else if(c.boAn){P.emit+=dt*70;while(P.emit>1){P.emit--;const s=Math.random()<.5?-1:1;if(Math.random()<.7)puff(lok(2.0,.36+zu()*.08,s*.40+zu()*.08),B.copy(vor).multiplyScalar(.30).add({x:zu()*2.2,y:zu()*1.2+.4,z:zu()*2.2}),.26+Math.random()*.2,.075,1,Math.random()<.65?0x6fd8ff:0xff5a78,2,{bremse:.6,fall:3});else puff(lok(2.25,.36,s*.40),B.copy(vor).multiplyScalar(.55).add({x:zu(),y:.4+Math.random()*.4,z:zu()}),.5,1.3,.22,0xa8dcff)}}
  // Bremslichter, Funken nach einem Anstoß, Reifenspuren: nur abgelesen, nichts davon wirkt aufs Fahren
  const v=Math.abs(c.v),rutscht=c.schlupf>.3&&!c.gras;P.w.licht.setze(!laeuft||(c.along<-3&&v>2),c.boAn,dt);
  if(c.stoss>2.5)for(let k=Math.min(16,4+c.stoss*1.5|0);k--;)puff(lok(zu()*3,.35+Math.random()*.5,(c.e>0?-1:1)*D.breite*.5),B.copy(vor).multiplyScalar(.6).add({x:zu()*7,y:1+Math.random()*4,z:zu()*7}),.25+Math.random()*.4,.03,1,0xffb050,2,{bremse:.8,fall:9.8});
  const nassS=wet.Z.regen;const vorn=D.front&&c.last&&v<9,hx=(vorn?-1:1)*D.radstand/2;for(const q of[1,-1]){const r=lok(hx+(P.id?0:.03),0,q*D.breite*.43);spur.zieh(P.id*2+(q>0?1:0),r.x,r.y+.012,r.z,P.id?.24:.28,rutscht&&!nassS&&v>1.5?Math.min(.62,c.schlupf*.55)*(wet.Z.winter&&mu<1?.5:1):0)}
  const nass=wet.Z.regen&&!imTunnel(c);if(nass&&v>9&&!c.gras){P.emit3=(P.emit3||0)+dt*(grobzeiger?16:46)*Math.min(1,v/40);while(P.emit3>1){P.emit3--;const s=Math.random()<.5?.85:-.85;puff(lok(D.radstand/2+.45,.22,s+zu()*.2),B.copy(vor).multiplyScalar(.62).add({x:zu()*1.6,y:.9+Math.random()*1.3,z:zu()*1.6}),.55+Math.random()*.5,1.7+v*.022,.20,0xc9d2da,0,{s:.3})}}
  if(wet.Z.winter&&v>7&&!imTunnel(c)){P.emit3=(P.emit3||0)+dt*(grobzeiger?11:32)*Math.min(1,v/40);while(P.emit3>1){P.emit3--;const s=Math.random()<.5?.85:-.85;puff(lok(D.radstand/2+.45,.15,s+zu()*.3),B.copy(vor).multiplyScalar(.5).add({x:zu()*1.8,y:.6+Math.random()*1.2,z:zu()*1.8}),.6+Math.random()*.6,1.5+v*.022,.30,0xeff4fa,0,{s:.3})}}
  if((rutscht&&!nass&&!(mu<1&&wet.Z.winter))||(c.gras&&v>3)){P.emit2+=dt*(P===ego?70:38);while(P.emit2>1){P.emit2--;const s=Math.random()<.5?.88:-.88;if(c.gras){puff(lok(vorn?-1.27:1.6,.30,s),B.copy(vor).multiplyScalar(.52).add({x:zu()*1.6,y:.7+Math.random(),z:zu()*1.6}),1.2+Math.random()*.9,nass?2.2:4.2,nass?.4:.72,wet.Z.winter?0xeef3f9:nass?0x7a6c52:Math.random()<.6?0xc2ad86:0x98855f,0,{s:.6});if(Math.random()<.5)puff(lok(1.5,.12,s),B.copy(vor).multiplyScalar(.55).add({x:zu()*3,y:2+Math.random()*2.5,z:zu()*3}),.6,.02,.95,wet.Z.winter?0xdfe6ee:0x4a3d26,0,{s:.07,fall:9.8,bremse:.4})}
   else puff(lok(vorn?-1.27:1.5,.16,s),B.copy(vor).multiplyScalar(.36).add({x:zu()*1.2,y:.55+Math.random()*.6,z:zu()*1.2}),1.2+Math.random()*.7,2.9,.52*Math.min(1.4,c.schlupf),0xe9ebee,0,{s:.45})}}};
 // ---- Siegerehrung
 let still_=false,geistNeu=false,ehrNeu=false,rSchnell=0;const rangliste=()=>feld.slice().sort((a,b)=>a.ziel&&b.ziel?a.ziel-b.ziel:a.ziel?-1:b.ziel?1:fort(b)-fort(a));
 function ehrAus(){if(!EH.an&&!document.body.classList.contains('ehr'))return;EH.aus();document.body.classList.remove('ehr');$('f-ehr').hidden=true;W.environmentIntensity=.95;for(const P of feld)P.Q.neu=true}
 function ehrStart(){if(EH.an||!F.aktiv)return;if(!$('f-menu').hidden)menu(false);
  // Wer allein fährt, wartet nicht auf die Computerautos: Den Rest ihrer Fahrt rechnet das Spiel im Hintergrund zu Ende
  if(!F.zwei){still_=true;const e=performance.now()+350;for(let n=0;n<7200&&!feld.every(P=>P.ziel)&&(n%120||performance.now()<e);n++)takt();still_=false}
  VK?.aus();const r=rangliste(),land=!!zonen.length,t=$('e-tab'),erst=r[0].ziel;const zeile=(l,k,P)=>{const e=document.createElement('tr');if(P&&sicht.includes(P)&&sicht.length<feld.length)e.className='ich';l.forEach((x,i)=>{const c=document.createElement(k);c.textContent=x;if(i==1&&P){const p=document.createElement('i');p.style.background=FARBE[P.id];c.prepend(p)}e.append(c)});return e};
  t.replaceChildren(zeile(['','Auto','Zeit','Spitze',...(land?['Blitzer','Kegel']:[])],'th'),...r.map((P,k)=>zeile([k+1,P.D.name,!P.ziel?'unterwegs':k&&erst?'+'+(P.ziel-erst).toFixed(1).replace('.',',')+' s':zeit(P.ziel),Math.round(P.zahl.v*3.6)+' km/h',...(land?[P.zahl.b?`${P.zahl.b}× (${P.zahl.bm})`:'–',P.zahl.k||'–']:[])],'td',P)));
  $('e-t').textContent=feld.length<2?'Geschafft!':r[0].D.name.replace(/\.$/,'')+' gewinnt!';const LP=feld.map(P=>[P,P.bl?.id&&listenplatz(P.bl.id)]).filter(q=>q[1]&&q[1]<=10);$('e-best').classList.toggle('neu',!!LP.length);$('e-zeile').textContent=[LP.length&&(LP.length<2?`${sicht.length>1?LP[0][0].D.name.replace(/\.$/,'')+' auf ':''}Platz ${LP[0][1]}`:LP.map(([P,p])=>`${P.D.name} Platz ${p}`).join(', '))+' der Bestenliste!',...F.zwei?[]:[rSchnell&&`Deine schnellste Runde: ${zeit(rSchnell)}.`,ehrNeu&&'Neue Bestzeit!',geistNeu&&(S.offen?'Diese Fahrt':'Diese Runde')+' ist jetzt dein Geisterauto.']].filter(Boolean).join(' ');$('e-rev').textContent=S.offen?'Revanche nach '+(F.zurueck?'Merkenfritz':'Ranstadt'):'Revanche';
  EH.zeige(S,S.offen?S.zielI+4:5,r,feld);document.body.classList.add('ehr');$('f-ehr').hidden=false;$('f-rev').hidden=true;$('f-kwahl').hidden=true;leer();GA.bild(0,ego.c,false);R.setScissorTest(false);R.setViewport(0,0,innerWidth,innerHeight);const m=motor.ton();if(m.V)EH.fanfare(m.A,m.V.druck);jubeln(1.05,1.1,7.4);$('e-rev').focus({preventScroll:true})}
 const ehrBild=(dt,render)=>{if(F.netz)netzsenden();W.userData.leben?.schritt(dt,[{x:EH.G.position.x,y:-EH.G.position.z}],ego.c,motor.ton());EH.schritt(dt,innerWidth,innerHeight);if(FW?.an){EH.cam.getWorldDirection(Z);FW.schritt(dt,S,{x:EH.cam.position.x,y:-EH.cam.position.z,psi:Math.atan2(-Z.z,Z.x),i:S.offen?S.zielI:Math.max(0,Math.min(ego.c.i,S.n-1))},motor.ton(),innerHeight)}wet.schritt(dt);wolke.schritt(dt);blattzeit(F.t0);motor.setze(900,0,true);still();if(!render)return;W.userData.schatten(EH.G.position,EH.cam.getWorldDirection(Z));W.userData.folge(EH.cam.position);for(const q of feld)q.w.licht.blick(EH.cam);wet.sicht({...ego.c,v:0},false,feld);W.environmentIntensity=wet.Z.nacht?3.2:1.05;R.render(W,EH.cam)};
 $('e-rev').onclick=()=>$('f-rev').click();$('e-weg').onclick=()=>$('f-ende').click();F.listenstrecke=LS;
 // Gerechnet wird in festen Schritten, gezeichnet dazwischen: Jedes Auto steht im Bild genau dort, wo es zur Bildzeit ist.
 // Sonst macht die Straße je Bild mal einen und mal drei Schritte, und das ruckelt auch auf schnellen Geräten.
 const merkeStand=()=>{for(const P of feld)if(P.art!='fern'){const c=P.c,v=P.vor||={};v.x=c.x;v.y=c.y;v.psi=c.psi;v.i=c.i;v.f=c.f;v.da=true}},zwischen=a=>{for(const P of feld){const v=P.vor,c=P.c;if(!v?.da||P.art=='fern'||Math.hypot(c.x-v.x,c.y-v.y)>4)continue;const e=P.echt||={};e.an=true;e.x=c.x;e.y=c.y;e.psi=c.psi;e.i=c.i;e.f=c.f;e.ges=P.ges;
   const b=1-a,d=dreh(c.i-v.i)+c.f-v.f,g=c.i+c.f-d*b,i=Math.floor(g);c.x-=(c.x-v.x)*b;c.y-=(c.y-v.y)*b;c.psi-=w360(c.psi-v.psi)*b;if(S.offen&&i<0)continue;c.f=g-i;P.ges+=i-c.i;c.i=(i%S.n+S.n)%S.n}},
  zurueck=()=>{for(const P of feld){const e=P.echt;if(!e?.an)continue;e.an=false;const c=P.c;c.x=e.x;c.y=e.y;c.psi=e.psi;c.i=e.i;c.f=e.f;P.ges=e.ges}};
 addEventListener('resize',()=>{BW=innerWidth;BH=innerHeight},{signal:ab.signal});
 F.bild=(dt,render=true)=>{try{bild_(dt,render)}finally{zurueck()}};
 const bild_=(dt,render)=>{
  const cw=BW/BH;if(F.pause)dt=0;F.t0+=dt;if(F.netz)uhrHalten(dt);if(F.pult)for(const P of sicht){const r=F.pult.hole(P.id),vor=P.still||0;P.still=!r||r.alter>1200?vor+dt:0;if(P.still>1.2&&vor<=1.2&&laeuft&&!P.ziel&&P.pm!=2)dsage(P,`Handy von ${P.D.name} ist weg, der Autopilot übernimmt`,4);P.rad=r}
  if(F.netz){lage_();for(const P of feld)if(P.art=='fern')fern(P,dt);const w=F.netz.wunsch();$('f-frage').hidden=w<0;if(w>=0)$('f-fragetext').textContent=NAME[w]+(naechste()!=!!F.zurueck?' möchte Revanche nach '+(F.zurueck?'Merkenfritz':'Ranstadt'):' möchte neu starten');const n=F.netz.abgelehnt();if(n>=0)dsage(ego,NAME[n]+' fährt lieber weiter',3)}
  if(EH.an){ehrBild(dt,render);return}
  if(!laeuft){const q=F.t0+3;W.userData.ampel(q<0?0:q>=3?0:Math.min(5,1+(q/.55|0)));if(F.t0>=0){laeuft=true;start=1;if(F.netz)rt=rz=F.t0;sauber=!auto&&!schuel.has(ego.id);selbstG=!auto;if(!F.zwei)geistAn();alleSagen('Los!',1.2);jubeln(.42,.5,5)}}
  akk=Math.min(akk+dt,F.netz?.3:.1);while(akk>=H){akk-=H;if(akk<H)merkeStand();takt()}const anteil=akk/H;zwischen(anteil);
  if(F.netz)netzsenden();for(const P of feld){stelle(P,dt);if(laeuft&&P.zahl&&!P.ziel)P.zahl.v=Math.max(P.zahl.v,Math.abs(P.c.v))}
  if(!F.zwei){GA.bild(ego.ziel||(laeuft?Math.max(0,rt-H+akk):rt),ego.c,laeuft,ego.Q.cam.position);if((gtakt-=dt)<=0){gtakt=.25;const d=laeuft&&!ego.ziel?GA.abstand(rt,runde()):null,t=(best?'Bestzeit '+zeit(best):'')+(d==null?'':(best?', ':'')+(Math.abs(d)<.05?'gleichauf mit dem Geist':`${Math.abs(d).toFixed(1).replace('.',',')} s ${d<0?'vor':'hinter'} dem Geist`));if(d!=null||gtext){gtext=d==null?'':t;$('f-best').textContent=t}}}
  {const u=W.userData.umwurf?.schritt(dt,feld);if(u&&sicht.includes(u[0])){klack(Math.min(1,.25+u[1]/30));if(sicht.length==1)u[0].Q.ruck=Math.max(u[0].Q.ruck,Math.min(.16,u[1]/160))}}
  W.userData.leben?.schritt(dt,feld.map(P=>P.c),ego.c,motor.ton());
  if(!finDa&&ego.ziel&&finale()){finDa=true;FW.finale(9.5)}
  if(FW?.an){FW.schritt(dt,S,ego.c,motor.ton(),BH);if(gruss&&laeuft&&rz>3){gruss=false;alleSagen(new Date().getMonth()?'Guten Rutsch ins neue Jahr!':'Frohes neues Jahr!',4)}}
  if(VK?.an){VK.bild(dt,sicht.map(P=>P.Q.cam.position),wet.Z.nacht,anteil);for(const e of VK.rufe())if(Math.hypot(e.x-ego.c.x,e.y-ego.c.y)<90)hupe(e.q)}
  if(dt&&laeuft&&ego.art=='mensch'&&!ego.ziel&&dreht())lenk.rand(ego.c,S.at(S.wl,ego.c.i,ego.c.f),S.at(S.wr,ego.c.i,ego.c.f),dt);
  if(blitzaus>0&&(blitzaus-=dt||1/60)<=0)W.userData.blitzer?.forEach(f=>f(false));
  // Tempolimit anzeigen und rechtzeitig warnen
  for(const P of sicht){const z=zone(P.c),k=z?zonen.indexOf(z):-1,nah_=z&&P.c.i<z.cam;if(!F.zwei){const e=$('f-lim');const s=P.blitz,r=$('f-rest');e.hidden=!s&&(!z||P.c.i<z.a-(z.lim==30?40:20));r.hidden=!s;if(s){const t=`noch ${uebrig(P)} m`;if(r.textContent!=t)r.textContent=t}if(z||s){e.textContent=s?s.lim:z.lim;e.classList.toggle('zu',!P.blitz&&!!nah_&&P.c.v*3.6>z.lim+3);e.classList.toggle('strafe',!!P.blitz)}}
   if(k!=P.zwarn){P.zwarn=k;if(z&&nah_&&P.art=='mensch'&&laeuft&&!P.ziel){const t=z.lim==30?'Gleich 30er-Zone, enge Durchfahrt, Blitzer!':`Achtung, Blitzer in ${z.nm}: ${z.lim}`;F.zwei?dsage(P,t,4):sage(t,4)}}}
  wet.schritt(dt);wolke.schritt(dt);blattzeit(F.t0);
  for(const P of feld){if(sicht.includes(P)&&P.c.stoss>1.5){P.Q.ruck=Math.min(1,P.c.stoss/14);motor.rums(Math.min(1.2,.3+P.c.stoss/18))}P.c.stoss=0;P.Q.ruck*=Math.exp(-dt*6)}
  // Klang
  const c=ego.c,vv=Math.abs(c.v),V8=hauptauto(),vor=F.t0>-2.4;if(V8)motor.setze(laeuft?Math.min(7450*(V8.D.klang||1),V8.c.rpm*(V8.D.klang||1)):vor?2600+Math.sin(F.t0*9)*500:900,laeuft?V8.c.last:vor?1:0,false);else motor.setze(900,0,true);klang();
  if(K){const t=motor.ton().A.currentTime,tu=imTunnel(c);setz(K.q,Math.min(.5,Math.max(...sicht.map(P=>P.c.gras?0:P.c.schlupf))*.42)*(mu<.65?.10:mu<1?.4:1));stell(K.q.hoehe,.90+.2*Math.min(1,vv/40),t,.12);setz(K.w,.22*(vv/65)**2);W.environmentIntensity+=((tu?.28:.95)-W.environmentIntensity)*Math.min(1,dt*5);setz(hall,tu?1.1:.1);setz(K.n,wet.Z.regen?(tu?.015:.10):0);setz(K.r,.25*Math.min(1,vv/40)+(c.gras?.8*Math.min(1,vv/15):0));
   PP.forEach(P=>{const s=K.st[P.id];if(!feld.includes(P)||P===V8){s.hoer(0,t);return}const k=sicht.indexOf(P);if(k>=0){s.setze(sicht.length>1?.62:1,sicht.length>1?(k/(sicht.length-1)*2-1)*.6:0,t);return}
    const ab=ego.Q.cam.position.distanceTo(P.w.wagen.position);A.copy(P.w.wagen.position).applyMatrix4(ego.Q.cam.matrixWorldInverse);s.setze(laeuft?1/(1+(ab/11)**1.7):.06,Math.max(-.8,Math.min(.8,A.x/9)),t)})}
  if(F.pause){motor.setze(900,0,!V8);still()}
  // Anzeigen: nur ändern, was sich geändert hat, sonst rechnet der Browser die ganze Seite in jedem Bild neu durch
  const schreib=(e,t)=>{e=$(e);t=String(t);if(e.textContent!==t)e.textContent=t},rang=feld.slice().sort((a,b)=>a.ziel&&b.ziel?a.ziel-b.ziel:a.ziel?-1:b.ziel?1:fort(b)-fort(a)),gang=P=>P.c.v<-.3?'R':!laeuft?'N':P.D.elektro?'D':P.c.gang+1,boost=(e,P)=>{e.style.transform=`scaleX(${P.c.bo})`;e.classList.toggle('sperre',P.c.boSperre);e.classList.toggle('an',P.c.boAn)};
  if(!F.zwei){const p=rang.indexOf(ego),q=rang[p?p-1:1]||ego,d=Math.abs(fort(ego)-fort(q))*S.ds;if(d>1.5||platz>feld.length)platz=p+1;schreib('f-kmh',Math.round(vv*3.6));schreib('f-gang',gang(ego));$('f-bal').style.transform=`scaleX(${Math.min(1,ego.D.elektro?vv/ego.D.vmax:(ego===V8?motor.rpm():laeuft?c.rpm:900)/7500)})`;schreib('f-zeit',zeit(ego.ziel||rt));if((ptakt-=dt)<=0||!dt){ptakt=.2;schreib('f-platz',(feld.length<2?'Allein unterwegs':`Platz ${platz} von ${feld.length}`)+(d>8?`, ${Math.round(d)} m ${p?'hinter':'vor'} ${q.D.name}`:'')+(S.offen?', '+rest(ego):ego.ziel?', im Ziel':`, Runde ${Math.max(1,Math.min(RUNDEN,1+Math.floor(ego.ges/S.n)))}/${RUNDEN}`))}if(ego.D.boost)boost($('f-bo'),ego);
   const nm=namen.find(q=>c.i>=q[0]&&c.i<=q[1]);schreib('f-name',nm?nm[2]:!S.offen&&(c.i>S.n-60||c.i<50)?'Start und Ziel':'')}
  else for(const P of sicht){if((P.dmsg-=dt)<=0)$('d-msg'+P.id).classList.remove('da');schreib('d-kmh'+P.id,Math.round(Math.abs(P.c.v)*3.6));schreib('d-gang'+P.id,gang(P));schreib('d-info'+P.id,P.blitz?`Strafe: Tempo ${P.blitz.lim}, noch ${uebrig(P)} m`:`Platz ${rang.indexOf(P)+1}, `+(S.offen?rest(P):`Runde ${Math.max(1,Math.min(RUNDEN,1+Math.floor(P.ges/S.n)))} von ${RUNDEN}`)+(P.pm==2&&!P.ziel?', Autopilot':P.pm==1?', Fahrschüler':''));if(P.D.boost){boost($('d-bo'+P.id),P);$('d-'+P.id).classList.toggle('schub',P.c.boAn)}}
  document.body.classList.toggle('schub',!F.zwei&&c.boAn);if(msg>0&&(msg-=dt)<=0)$('f-msg').classList.remove('da');
  // Die kleine Karte genügt 20-mal je Sekunde
  if((ktakt-=dt)<=0||!dt){ktakt=.05;kx.clearRect(0,0,300,300);kx.drawImage(kb,0,0);if(VK?.an){kx.fillStyle='#ffcf6b';for(const p of VK.punkte())kx.fillRect(X(p[0])-3,Y(p[1])-3,6,6)}kx.lineWidth=3;for(const P of[...feld].reverse()){kx.fillStyle=FARBE[P.id];kx.strokeStyle=P.id?'#111':'#fff';kx.beginPath();kx.arc(X(P.c.x),Y(P.c.y),P===ego?10:8,0,7);kx.fill();kx.stroke()}
  {const g=!F.zwei&&GA.ort();if(g){kx.fillStyle='rgba(160,215,255,.85)';kx.strokeStyle='#fff';kx.beginPath();kx.arc(X(g[0]),Y(g[1]),7,0,7);kx.fill();kx.stroke()}}}
  // Bilder: allein oder am eigenen Gerät ganzer Schirm, sonst geteilt
  const n=sicht.length,w=BW,h=BH,hoch=cw<1,vier=n==4,b=vier?w/2:n>1&&!hoch?w/n:w,k=vier?h/2:n>1&&hoch?h/n:h,en=W.environmentIntensity;
  sicht.forEach((P,i)=>{blickt(P,b/k,dt);if(!render)return;licht(P);verdeckt(P);const sl=P.w.sl??=P.w.wagen.getObjectByName('Band_laengs')||0;if(sl)sl.visible=km!=1&&km!=2;for(const q of feld)for(const o of q.w.leute??=['Fahrer_','Kopf_'].map(n=>q.w.wagen.getObjectByName(n+q.id)).filter(Boolean))o.visible=!(q===P&&km==1);if(n>1){const x=vier?i%2*b:hoch?0:i*b,y=vier?(i<2?k:0):hoch?h-(i+1)*k:0;W.environmentIntensity=imTunnel(P.c)?.28:.95;R.setScissorTest(true);R.setViewport(x,y,b,k);R.setScissor(x,y,b,k)}R.render(W,P.Q.cam)});W.environmentIntensity=en;verdeckt(ego,true)};
 // Wetter und Straße einstellen. An mehreren Geräten gilt für Glätte und Verkehr, was beim Auto mit der kleinsten Nummer eingestellt ist (1 glatt, 2 Regen, 4 Winter, 8 Verkehr)
 let vorG=null;function lage_(){let[r,n,w]=wuW,gl=!!wz?.glatt,ve=!!wz?.verkehr;const b=F.netz?F.netz.bed():-1;if(b>=0){gl=!!(b&1);ve=!!(b&8);if(gl&&b&6){r=!!(b&2);w=!!(b&4)}else gl=false}
  const m=gl?w?.5:r?.74:1:1,v=!!VK&&ve,k=[r,n,w,!!wz?.dachZu,m,v].join();if(k==bedK)return;const alt=bedK;bedK=k;wet.setze(r,n,w);PP.forEach(P=>verdeck(P.w.wagen,r||!!wz?.dachZu));wolke.hell(wet.helligkeit);{const vor=FW?.an;FW?.setze(wet.Z.nacht&&silvester());if(!vor&&FW?.an)gruss=true}if(F.aktiv&&alt){wet.lampen(feld);waermen()}
  const mW=m!=mu,vW=v!=vkAn;mu=m;vkAn=v;for(const s of[S0,S1])if(s&&(mW||s.mu===undefined))haftung(s,m);
  if(F.aktiv&&alt&&(mW||vW)){sauber=selbstG=false;if(vW)VK.start(S,v,nrR,F.zurueck?'Merkenfritz':'Ranstadt',Math.max(...feld.map(P=>P.c.i))+95);alleSagen(vW?v?'Gegenverkehr! Bleib auf deiner Seite':'Kein Gegenverkehr mehr':m<1?'Vorsicht, die Straße ist rutschig':'Die Straße ist wieder griffig',3)}}
 F.wetter=(r,n,w)=>{wuW=[!!r,!!n,!!w];lage_();if(F.aktiv&&!F.netz&&vorG){if(wz?.glatt&&!vorG[0]&&mu==1)alleSagen('Rutschig wird es bei Regen oder im Winter',3);if(wz?.verkehr&&!vorG[1]&&!VK)alleSagen('Gegenverkehr gibt es nur auf Ranstadt–Merkenfritz',3)}vorG=[!!wz?.glatt,!!wz?.verkehr]};F.wetter(wz?.regen,wz?.nacht,wz?.winter);
 let gespart=false;F.sparsam=()=>{if(!gespart){gespart=true;W.userData.sparsam?.()}};
 // Tacho für die Handys: [km/h, Platz, im Ziel, Boost, Gang, Rütteln (1 Wiese, 2 Stoß)]
 F.fertig=()=>fertig();F.lage=()=>{const rang=feld.slice().sort((a,b)=>a.ziel&&b.ziel?a.ziel-b.ziel:a.ziel?-1:b.ziel?1:fort(b)-fort(a)),o={};for(const P of sicht)o[P.id]=[Math.round(Math.abs(P.c.v)*3.6),rang.indexOf(P)+1,P.ziel?1:0,Math.round(P.c.bo*50)/50,P.c.gang+1,P.Q.ruck>.25?2:P.c.gras&&Math.abs(P.c.v)>4?1:0];return o};// Fahrmodus vom Handy: 0 selbst, 1 Fahrschüler, 2 Autopilot
 F.modus=(id,m)=>{const P=PP[id];if(!F.aktiv||P.pm===m)return;P.pm=m;schuel[m==1?'add':'delete'](id);if(laeuft&&!P.ziel)dsage(P,P.D.name+[' lenkt selbst',' fährt mit Fahrlehrer',': Der Autopilot fährt'][m],2.5)};
 F.pruef={sage,dsage,GA,EH,VK,get mu(){return mu},bedT,ehrStart,get S(){return S},richtung,W,PP,cam:PP[0].Q.cam,ich:()=>ego,feld:()=>feld,ges:o=>feld.forEach(P=>P.ges=o(P)),stand:()=>({rt,t0:F.t0,laeuft,auto,ges:feld.map(P=>[P.D.name,+P.ges.toFixed(1),+P.ziel.toFixed(2),+P.c.bo.toFixed(2)])}),kamera:i=>{km=i;PP.forEach(P=>P.Q.neu=true)},modus:(id,m)=>modus(PP[id],m),
  setz:i=>{feld.forEach((P,k)=>{const j=(i+[0,4,-3,-7][k]+S.n)%S.n;P.c=neuesAuto(S,j,undefined,P.id);P.c.v=Math.min(P.D.vmax,S.v[j]);P.ges=j;P.z.quer=0;P.blitz=null;P.Q.neu=true;if(!P.D.elektro)while(P.c.gang<7&&P.c.v>(P.D.gaenge||GANG)[P.c.gang])P.c.gang++});laeuft=true;start=2;F.t0=1;vorher=i;weit=100}};
 // Beim Streckenwechsel Speicher freigeben (die Autos selbst bleiben)
 F.weg=()=>{if(F.aktiv)F.ende();GA.weg();if(lenk)lenk.fahrt=null;ab.abort();wet.weg();quellen.forEach(q=>q.stop());hall?.disconnect();PP.forEach(P=>{W.remove(P.w.wagen);P.w.weg()});W.environment?.dispose();W.userData.frei.forEach(f=>f());W.traverse(o=>{o.geometry?.dispose();for(const m of[o.material].flat())if(m&&m.map!=rauchTex){m.map?.dispose();m.normalMap?.dispose();m.roughnessMap?.dispose();m.dispose()}o.isInstancedMesh&&o.dispose()})};
 // Alles einmal winzig zeichnen: So landen Bilder, Netze und Grafikprogramme jetzt im Grafikspeicher und nicht erst, wenn das Ortsschild,
 // die Kirche oder der Bus zum ersten Mal auftaucht. Nach jedem Wechsel von Wetter, Tageszeit oder Zahl der Scheinwerfer wieder nötig.
 function waermen(){const w=[wet.Z.regen,wet.Z.nacht,wet.Z.winter,wet.Z.schnee,wet.Z.nacht?wet.brennen():0].join();if(w==warm)return;warm=w;
  try{const z=[],v=R.getViewport(new T.Vector4()),s=R.getScissor(new T.Vector4()),st=R.getScissorTest(),autos=new Set(PP.map(P=>P.w.wagen));R.compile(W,PP[0].Q.cam);W.traverse(o=>{if(o===W||o.isLight)return;z.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});R.setScissorTest(true);R.setViewport(0,0,2,2);R.setScissor(0,0,2,2);
   for(const P of PP)P.w.fern(true);R.render(W,PP[0].Q.cam);for(const P of PP)P.w.fern(false);for(const o of W.children)if(!autos.has(o)&&!o.isLight)o.visible=false;R.render(W,PP[0].Q.cam);
   for(const[o,a,b]of z){o.visible=a;o.frustumCulled=b}R.setScissorTest(st);R.setViewport(v);R.setScissor(s)}catch(e){console.warn(e)}}
 // Grafikprogramme vorab übersetzen, damit das Rennen ohne Ruckeln beginnt
 abschnitt(80,92);await atem(.3);wet.lampen(PP.slice(0,4));try{await Promise.race([R.compileAsync(W,PP[0].Q.cam),new Promise(r=>setTimeout(r,8000))])}catch(e){}
 abschnitt(92,100);await atem(0);waermen();await atem(1);
 return F}
