// Probefahrt und Rennen: bis zu drei Autos, Kameras, Anzeigen und Bedienung.
// Jeder Teilnehmer P hat ein Auto (id 0 Felix, 1 Robin, 2 Claus, 3 Yvi, 4 O.C., 5 Anna, 6 Tina) und eine Art: ich, mensch, ki oder fern.
import * as T from 'three';
import {strecke,gegenrichtung,neuesAuto,autopilot,schritt,finde,zweikampf,naechster,beruehrung,regie,GANG,AUTOS} from './physik.js';
import {montiere,holeAuto,verdeck,fernstufe,kopfDrehen} from './wagen.js';
import {baueWelt} from './welt.js';
import {wetter} from './wetter.js';
import {geist} from './geist.js';
import {ehrung} from './ehrung.js';
import {eigenerTon} from './ton.js';
import {umgebung,teilchen,spuren,lichter,zeit as blattzeit} from './grafik.js';
const $=i=>document.getElementById(i),zeit=t=>`${t/60|0}:${(t%60).toFixed(1).padStart(4,'0').replace('.',',')}`,NAME=AUTOS.map(a=>a.name),FARBE=['#15171a','#ff8a1c','#c9d0d8','#ff1f2b','#2f6bff','#17a08c','#ff7a9a'];
const NAMEN=[[60,100,'Haug-Haken'],[105,212,'Mercedes-Arena'],[312,345,'Ford-Kurve'],[425,470,'Dunlop-Kehre'],[512,572,'Michael-Schumacher-S'],[675,708,'Warsteiner-Kurve'],[760,795,'Advan-Bogen'],[866,894,'NGK-Schikane'],[915,955,'Coca-Cola-Kurve']];
// Kamera je Auto: Abstand, Höhe, Cockpit und Motorhaube als [x, y, z, Blickhöhe in 13 m]
const BLICK=[{ab:7.6,h:2.75,cockpit:[-.12,1.60,.38,.75],haube:[-1.80,1.86,0,.9]},{ab:7.6,h:2.35,cockpit:[.12,.98,.24,.55],haube:[-.95,1.02,0,.55]},{ab:6.7,h:2.3,cockpit:[.14,1.14,.34,.62],haube:[-1.02,1.10,0,.6]},{ab:6.7,h:2.3,cockpit:[.06,1.17,.33,.66],haube:[-1.02,1.17,0,.62]},{ab:7.0,h:2.2,cockpit:[.34,1.13,.32,.66],haube:[-.80,1.12,0,.60]},{ab:7.5,h:2.45,cockpit:[.20,1.20,.35,.62],haube:[-1.12,1.17,0,.62]},{ab:6.9,h:2.2,cockpit:[.33,1.045,.33,.62],haube:[-.98,1.02,0,.58]}];
export async function ladeFahrt({ort='nuerburgring',R,lenk=null,rauchTex,schattenTex,motor,wetter:wz}){
 const S0=strecke(await(await fetch({monaco:'monaco.json',land:'land.json'}[ort]||'strecke.json')).json()),grobzeiger=matchMedia('(pointer:coarse)').matches,ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let S=S0;S.titel={monaco:'MONACO',land:'RANSTADT – MERKENFRITZ'}[ort]||'NÜRBURGRING';let I0,namen,zonen,WEG,tv;const ab=new AbortController(),sig={signal:ab.signal};
 const [W,...modelle]=await Promise.all([ort=='land'?import('./land.js').then(m=>m.baueLand(S,!grobzeiger,R)):ort=='monaco'?import('./monaco.js').then(m=>m.baueMonaco(S,!grobzeiger,R)):baueWelt(S,!grobzeiger,R),holeAuto(0),holeAuto(1),holeAuto(2),holeAuto(3),holeAuto(4),holeAuto(5),holeAuto(6)]);W.environment=umgebung(R,W);W.environmentIntensity=.95;
 // Enge Ortsdurchfahrt: Hier reicht der Platz nur für ein Auto. Die Bordsteine wirken dort wie eine Leitplanke.
 const S1=S.offen?gegenrichtung(S0):null;for(const S of[S0,S1])for(const z of S?.zonen||[])if(z.schmal)for(let i=z.a-14;i<=z.b+4;i++){const f=Math.max(0,Math.min(1,(i-z.a+14)/12,(z.b+4-i)/4));S.rl[i]+=(2.15-S.rl[i])*f;S.rr[i]+=(2.15-S.rr[i])*f}
 // Fahrtrichtung: hin (Ranstadt – Merkenfritz) oder zurück. Die Welt bleibt stehen, nur die Streckendaten wechseln.
 const richtung=zurueck=>{S=zurueck&&S1?S1:S0;I0=S.offen?S.start:S.n;namen=S.namen||NAMEN;zonen=S.zonen||[];WEG=S.offen?S.zielI-S.start:(S.eng?3:2)*S.n;
  tv=[];for(let i=S.eng?6:20;i<S.n;i+=S.eng?21:58){const drin=S.tunnel&&i>=S.tunnel[0]-1&&i<=S.tunnel[1];let m=0;for(let q=-8;q<30;q++){const k=S.k[(i+q+S.n)%S.n];m+=k}const s=m>0?-1:1,e=s*((s>0?S.rl:S.rr)[i]+(drin?-1:S.eng?.7:3.2)),p=S.punkt(i,0,e);tv.push([p[0],S.h[i]+(S.eng&&!drin?5.4:4.6),-p[1],i])}};richtung(false);
 const PP=[0,1,2,3,4,5,6].map(id=>{const w=montiere(modelle[id],schattenTex,...[[9,5],[8.2,4.7],[7.3,4.4],[7.2,4.4],[7.6,4.4],[8.8,4.7],[8.0,4.7]][id]);W.add(w.wagen);w.licht=lichter(w,id,rauchTex);w.fern=fernstufe(w,grobzeiger?.05:.03);return{id,D:AUTOS[id],w,Q:{cam:new T.PerspectiveCamera(55,1,.25,4200),cy:0,fov:55,neu:true,ruck:0},T:{},art:'ki',c:neuesAuto(S,0,0,id),ges:0,ziel:0,z:{seite:0,quer:0},hang:0,dmsg:0,roll:0,nick:0,gier:0,emit:0,emit2:0,fest:0,weg:0}});
 // Rauch, Staub
 const GA=geist({W,ruhig}),EH=ehrung({W,ruhig,grob:grobzeiger});let mitGeist=false;try{mitGeist=localStorage.getItem('robin-geisterauto')=='1'}catch(e){}
 const wolke=teilchen(W,!grobzeiger),spur=spuren(W,!grobzeiger),puff=wolke.puff,wet=wetter(W,R,S,!grobzeiger,PP);
 const KAM=['Verfolger','Cockpit','Motorhaube','Strecke','Helikopter'];let km=0;const kbild=()=>document.querySelectorAll('[data-kam]').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.kam==km);b.hidden=F.zwei&&b.dataset.kam=='3'}),kamera=i=>{if(F.zwei&&i==3)return;km=i;PP.forEach(P=>P.Q.neu=true);kbild();sage('Kamera: '+KAM[km],1.4)};
 const schuel=new Set();try{for(const i of JSON.parse(localStorage.getItem('robin-fahrschule')||'[]'))if(PP[i])schuel.add(i)}catch(e){}
 // feld: alle Autos im Rennen, sicht: wer ein Bild bekommt, ego: das eigene Auto (geteilt: das erste)
 const F={aktiv:false};let feld=[],sicht=[],ego=PP[0],opt={},auto=true,rt=0,laeuft=false,start=0,vorher=0,weit=0,sauber=true,best=null,schluessel='',akk=0,msg=0,rz=0,platz=1;
 const RUNDEN=S.offen?1:S.eng?3:2,H=1/120,andere=P=>feld.filter(q=>q!==P).map(q=>q.c),dreh=d=>d<-S.n/2?d+S.n:d>S.n/2?d-S.n:d,fort=P=>P.ges+P.c.f;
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
 const sage=(t,d=2)=>{$('f-msg').textContent=t;$('f-msg').classList.add('da');msg=d},dsage=(P,t,d=2)=>{const e=$('d-msg'+P.id);e.textContent=t;e.classList.add('da');P.dmsg=d},alleSagen=(t,d)=>F.zwei?sicht.forEach(P=>dsage(P,t,d)):sage(t,d);
 // ---- Karte
 const ka=$('karte'),kx=ka.getContext('2d'),kb=document.createElement('canvas');ka.width=ka.height=kb.width=kb.height=300;const x0=Math.min(...S.x),x1=Math.max(...S.x),y0=Math.min(...S.y),y1=Math.max(...S.y),sk=264/Math.max(x1-x0,y1-y0),X=q=>150+(q-(x0+x1)/2)*sk,Y=q=>150-(q-(y0+y1)/2)*sk;
 const karteMalen=()=>{const g=kb.getContext('2d');g.clearRect(0,0,300,300);g.lineJoin='round';for(const[w,f]of[[11,'rgba(10,12,14,.75)'],[5,'#fff']]){g.lineWidth=w;g.strokeStyle=f;g.beginPath();for(let i=0;i<S.n;i++)g.lineTo(X(S.x[i]),Y(S.y[i]));S.offen||g.closePath();g.stroke()}g.fillStyle='#d8161b';const m0=S.start||0;g.fillRect(X(S.x[m0])-3,Y(S.y[m0])-8,6,16);if(S.offen){const x=X(S.x[S.zielI])-9,y=Y(S.y[S.zielI])-9;for(let a=0;a<3;a++)for(let b=0;b<3;b++){g.fillStyle=(a+b)%2?'#fff':'#111';g.fillRect(x+a*6,y+b*6,6,6)}}};karteMalen();
 // ---- Klang: Reifen, Wind, Tunnelhall und eine Stimme je Auto
 let K=null,hall=null;const quellen=[];const klang=()=>{const{A,V}=motor.ton();if(!A||!V||K)return;const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const mk=(...f)=>{const s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.loop=true;g.gain.value=0;for(const[t,q,Q,a]of f){const x=A.createBiquadFilter(),y=A.createGain();x.type=t;x.frequency.value=q;x.Q.value=Q;y.gain.value=a;s.connect(x);x.connect(y);y.connect(g)}g.connect(V.druck);s.start();quellen.push(s);return g};
  if(S.tunnel){const len=A.sampleRate*1.5|0,ir=A.createBuffer(2,len,A.sampleRate);for(let h=0;h<2;h++){const o=ir.getChannelData(h);let t=0;for(let i=0;i<len;i++){t+=(Math.random()*2-1-t)*.45;o[i]=t*Math.exp(-i/A.sampleRate*3.6)}}const c=A.createConvolver();c.buffer=ir;hall=A.createGain();hall.gain.value=0;V.laut.connect(c);c.connect(hall);hall.connect(V.druck)}
  K={b,n:mk(['highpass',2600,.3,.55],['bandpass',900,.4,.5]),q:mk(['bandpass',870,14,2.4],['bandpass',1310,18,1.6],['bandpass',1840,12,.6]),w:mk(['lowpass',620,.5,1]),r:mk(['lowpass',170,.8,2.2])};
  K.st=PP.map(P=>{const p=A.createStereoPanner?.(),g=A.createGain();g.gain.value=0;if(p){g.connect(p);p.connect(V.laut)}else g.connect(V.laut);const pan=(x,t)=>p?.pan.setTargetAtTime(x,t,.05);
   // Robin und Claus fahren mit eigenen Aufnahmen
   if(P.D.ton&&V.eigen){const e=eigenerTon(P.D.ton,A,V.eigen,g);quellen.push(...e.quellen);return{g,setze(v,x,t){g.gain.setTargetAtTime(v,t,.05);const c=P.c,vor=F.t0>-2.4;if(P.D.elektro)e.setze(1,Math.abs(c.v),c.last,t,c.boAn);else e.setze(1,laeuft?c.rpm:vor?2600+Math.sin(F.t0*9)*500:900,laeuft?c.last:vor,t);pan(x,t)}}}
   const s=A.createBufferSource();s.buffer=V.buf;s.loop=true;s.loopStart=8.9;s.loopEnd=10.9;s.connect(g);s.start(0,8.9);quellen.push(s);const f=P.D.klang||(P.id?1.12:1),dz=()=>P.D.elektro?900+Math.abs(P.c.v)*45:P.c.rpm*f;return{g,setze(v,x,t){g.gain.setTargetAtTime(v*.75,t,.05);s.playbackRate.setTargetAtTime(Math.max(.1,Math.min(8000,dz())/3900),t,.03);pan(x,t)}}})};
 const setz=(g,v)=>K&&g&&g.gain.setTargetAtTime(v,motor.ton().A.currentTime,.05),still=()=>{if(K){for(const g of[K.q,K.w,K.r,K.n])setz(g,0);K.st.forEach(s=>setz(s.g,0))}};
 // ---- Start und Ende. opt: {modus:'solo'|'duell'|'netz', ego, ids, manuell, netz}
 // Geisterauto: Kennung aus Strecke, Richtung, Auto und Fahrmodus. selbstG: diese Fahrt ist bisher ganz selbst gefahren
 let selbstG=false,gart='',gtext='',gtakt=0;const geistAn=neu=>{const k=ort+(F.zurueck?'-rueck':'')+'-'+ego.id+(schuel.has(ego.id)?'-schule':'');if(neu||k!=gart){gart=k;GA.start(S,ego,k,mitGeist)}},
  runde=()=>{const c=ego.c;return S.offen?fort(ego):c.i+c.f-(c.i>S.n/2&&weit<S.n/2?S.n:0)};
 F.geist=a=>{mitGeist=a;try{localStorage.setItem('robin-geisterauto',a?1:0)}catch(e){}if(!F.aktiv||F.zwei)return;GA.schalte(ego,a);gtext='';if(laeuft)sage(!a?'Ohne Geisterauto':GA.da?'Das Geisterauto fährt mit':'Noch kein Geisterauto. Fahr einmal selbst ins Ziel.',2.6)};
 F.start=o=>{ehrAus();opt=o;F.netz=o.netz||null;F.pult=o.pult||null;{const z=!!(S1&&(o.netz?o.netz.zurueck:o.zurueck));if(z!=!!F.zurueck){F.zurueck=z;richtung(z);karteMalen()}}$('f-rev').textContent=S.offen?'Revanche nach '+(F.zurueck?'Merkenfritz':'Ranstadt'):'Revanche';F.zwei=o.modus!='solo';ego=PP[o.ego??o.ids[0]];const ids=F.zwei?[...o.ids,...(F.pult&&o.ids.length<2?o.gegner??=PP.map(P=>P.id).filter(i=>!o.ids.includes(i)).sort(()=>Math.random()-.5).slice(0,3):[])].sort():[ego.id,...(o.gegner??=PP.map(P=>P.id).filter(i=>i!=ego.id).sort(()=>Math.random()-.5).slice(0,3))];feld=ids.map(i=>PP[i]);sicht=o.modus=='duell'?feld.filter(P=>o.ids.includes(P.id)):[ego];if(o.modus=='duell')ego=sicht[0];if(sicht.length>2)F.sparsam();if(F.zwei&&km==3)km=0;kbild();$('f-kwahl').hidden=true;$('f-lim').hidden=true;
  PP.forEach(P=>{P.w.wagen.visible=feld.includes(P);P.art=F.netz?(P===ego?'mensch':'fern'):F.zwei&&sicht.includes(P)?'mensch':'ki';P.rad=null;P.rg2={tempo:.93,kraft:.9};P.pm=0;if(F.pult&&sicht.includes(P)){P.pm=F.pult.modus(P.id);schuel[P.pm==1?'add':'delete'](P.id)}});
  feld.forEach((P,k)=>{const i=I0-(F.zwei?(k<3?5:7):[7,5,3,1][k]),e=F.zwei?(feld.length>2?[3.7,0,-3.7,1.85,-1.85]:[2.6,-2.6])[k]:[2.6,-2.6,2.6,-2.6][k];P.c=neuesAuto(S,i,e,P.id);P.c.psi=S.psi[i];P.zahl={v:0,b:0,k:0};Object.assign(P,{ges:i-I0,ziel:0,z:{seite:0,quer:e-S.e[i]},hang:0,fest:0,weg:0,emit:0,emit2:0,blitz:null,zwarn:-1});P.Q.neu=true;$('d-msg'+P.id).classList.remove('da')});
  const k=document.body.classList;k.toggle('duell',F.zwei);k.toggle('netz',!!F.netz||F.zwei&&sicht.length==1);k.toggle('drei',sicht.length==3);k.toggle('vier',sicht.length==4);k.toggle('pultspiel',!!F.pult);k.toggle('hatboost',!!ego.D.boost);[0,1,2,3,4,5,6].forEach(i=>{$('d-'+i).hidden=!sicht.includes(PP[i]);$('d-'+i).dataset.feld=sicht.indexOf(PP[i])});PP.forEach(P=>P.still=0);
  menu(false);$('f-rev').hidden=$('f-frage').hidden=true;R.setScissorTest(false);R.setViewport(0,0,innerWidth,innerHeight);
  schluessel=(ort=='nuerburgring'?'robin-bestzeit':'robin-bestzeit-'+ort+(F.zurueck?'-rueck':''))+(ego.id?'-'+ego.id:'');best=null;try{best=+localStorage.getItem(schluessel)||null}catch(e){}
  W.userData.umwurf?.zurueck();W.userData.leben?.zurueck();rz=0;rt=0;laeuft=false;start=0;vorher=ego.c.i;weit=0;sauber=!!o.manuell;akk=0;platz=feld.length;F.aktiv=true;wolke.leer();spur.leer();selbst(F.zwei||!!o.manuell);k.add('fahrt');lenkbild();
  $('f-zeit').textContent='0:00,0';$('f-best').textContent=best?'Bestzeit '+zeit(best):'';if(F.zwei){GA.aus();gart=''}else geistAn(true);gtext='';F.t0=-4.2;motor.an(!hauptauto());W.userData.ampel(0);$('f-name').textContent='';
  if(!F.zwei)sage((F.zurueck?'Zurück nach Ranstadt! ':'')+(o.manuell?'Mach dich bereit'+(!mitGeist?'':GA.da?'. Das Geisterauto fährt mit':'. Diese Fahrt wird dein Geisterauto'):'Der Autopilot fährt'),2.8);else{const n=saetze();sicht.forEach((P,i)=>{const t=SATZTEXT[F.netz||F.pult?'pfeil':n[i]],b=F.netz?'Leertaste':t[1];dsage(P,F.pult?P.D.name+': Handy quer halten und drehen':grobzeiger?P.D.name+', mach dich bereit':`${P.D.name}: ${t[0]}${P.D.boost?', Boost: '+b:''}`,4)})}};
 F.ende=()=>{ehrAus();GA.aus();W.userData.leben?.still();F.aktiv=false;lenkbild();setz(hall,0);still();R.setScissorTest(false);R.setViewport(0,0,innerWidth,innerHeight);document.body.classList.remove('fahrt','selbst','duell','netz','drei','vier','pultspiel','hatboost','schub');const nz=F.netz;F.netz=null;F.pult=null;nz?.ende();motor.aus()};
 // Der große V12-Klang gehört dem ersten Auto mit Verbrenner im Bild, das keine eigene Aufnahme hat
 const hauptauto=()=>sicht.find(P=>!P.D.elektro&&!(P.D.ton&&motor.ton().V?.eigen))||null;
 const A=new T.Vector3(),B=new T.Vector3(),Z=new T.Vector3();
 // Kamera eines Autos, cw = Seitenverhältnis
 const blickt=(P,cw,dt)=>{const c=P.c,Q=P.Q,{wagen,bau}=P.w,B_=BLICK[P.id],cam=Q.cam,hv=S.at(S.h,c.i,c.f),st=(S.at(S.h,c.i+1,0)-S.at(S.h,c.i,0))/S.ds;cam.aspect=cw;
  const vv=Math.abs(c.v);let zf=55;const sch=ruhig?0:Q.ruck*.35+(vv/70)**2*.018;
  if(km==0){if(Q.neu)Q.cy=c.psi;let d=c.psi-Q.cy;d=Math.atan2(Math.sin(d),Math.cos(d));Q.cy+=d*(1-Math.exp(-dt*4.6));const ab=B_.ab+vv*.022+(cw<.8?2.4:0);A.set(c.x-Math.cos(Q.cy)*ab,hv+B_.h-st*ab*.8,-(c.y-Math.sin(Q.cy)*ab));if(S.eng){const q={x:A.x,y:-A.z,i:c.i,f:0,e:0};finde(S,q,6);const L=S.at(S.rl,q.i,q.f)-.55,Rr=S.at(S.rr,q.i,q.f)-.55,u=q.e>L?q.e-L:q.e<-Rr?q.e+Rr:0;A.x+=Math.sin(q.tp)*u;A.z+=Math.cos(q.tp)*u;A.y=Math.max(A.y,S.at(S.h,q.i,q.f)+1.5)}cam.position.copy(A);B.set(c.x+Math.cos(Q.cy)*7,hv+1.0+st*7,-(c.y+Math.sin(Q.cy)*7));cam.up.set(0,1,0);cam.lookAt(B);zf=52+vv*.26+(cw<.8?12:0)}
  // Helikopter: hoch hinter dem Auto, zieht weich nach und schwebt leicht
  else if(km==4){if(Q.neu)Q.cy=c.psi;Q.cy+=Math.atan2(Math.sin(c.psi-Q.cy),Math.cos(c.psi-Q.cy))*(1-Math.exp(-dt*1.5));const tu=imTunnel(c),H_=tu?3.4:(S.eng?40:30)+vv*.10,ab=tu?8:S.eng?13:21,u=ruhig?0:F.t0;Q.hz=Q.neu?H_:Q.hz+(H_-Q.hz)*Math.min(1,dt*(tu?9:1.2));Q.ha=Q.neu?ab:Q.ha+(ab-Q.ha)*Math.min(1,dt*(tu?9:1.2));cam.position.set(c.x-Math.cos(Q.cy)*Q.ha+Math.sin(u*.5)*.7,hv+Q.hz+Math.sin(u*.8)*.4,-(c.y-Math.sin(Q.cy)*Q.ha)+Math.cos(u*.43)*.7);const vo=vv*.10-1;B.set(c.x+Math.cos(Q.cy)*vo,hv+st*vo,-(c.y+Math.sin(Q.cy)*vo));cam.up.set(0,1,0);cam.lookAt(B);zf=46+vv*.10+(cw<.8?12:0)}
  else if(km<3){bau.updateMatrixWorld(true);const o=bau.matrixWorld;const k_=km==1?B_.cockpit:B_.haube;A.set(k_[0],k_[1],k_[2]).applyMatrix4(o);B.set(-13,k_[3],k_[2]).applyMatrix4(o);cam.position.copy(A);cam.up.set(0,1,0).applyQuaternion(wagen.quaternion);cam.lookAt(B);zf=(km==1?66:62)+vv*.16+(cw<.8?16:0)}
  else{let b=tv[0],bd=1e9;const q=c.i+12;for(const t of tv){let d=Math.abs(t[3]-q);d=Math.min(d,S.n-d);if(d<bd){bd=d;b=t}}cam.position.set(b[0],b[1],b[2]);cam.up.set(0,1,0);B.set(c.x,hv+.9,-c.y);cam.lookAt(B);zf=Math.max(7,Math.min(56,2*Math.atan((cw<.8?9.5:6)/cam.position.distanceTo(B))*57.3))}
  if(sch&&km!=4){cam.position.x+=(Math.random()-.5)*sch;cam.position.y+=(Math.random()-.5)*sch}
  Q.fov=Q.neu||km==3?zf:Q.fov+(zf-Q.fov)*Math.min(1,dt*4);cam.fov=Q.fov+(Q.schub=(Q.schub||0)+((c.boAn&&!ruhig?7:0)-(Q.schub||0))*Math.min(1,dt*5));cam.updateProjectionMatrix();Q.neu=false;};
 // Fährt ein anderer genau in die Verfolgerkamera, wird er in dieser Sicht ausgeblendet
 const verdeckt=(P,an)=>{for(const q of feld)q.w.wagen.visible=an||q===P||!(km==0&&Math.hypot(q.w.wagen.position.x-P.Q.cam.position.x,q.w.wagen.position.z-P.Q.cam.position.z)<4.7)};
 const licht=P=>{W.userData.schatten(P.w.wagen.position,P.Q.cam.getWorldDirection(Z));W.userData.folge(P.Q.cam.position);for(const q of feld){q.w.licht.blick(P.Q.cam);q.w.fern?.(q!==P&&q.w.wagen.position.distanceTo(P.Q.cam.position)>(grobzeiger?15:28))}wet.sicht(P.c,imTunnel(P.c),feld)},imTunnel=c=>S.tunnel&&c.i>=S.tunnel[0]&&c.i<S.tunnel[1];
 // ---- Wer lenkt?
 const mensch=P=>{const o=P.T,C=P.c,dr=P===ego&&dreht(),ra=P.rad,br=+o.b||0,gas=o.x?1:+o.g||(dr&&lenk.auto&&!br?1:0);if(P.ziel){P.z.dt=H;return autopilot(S,C,{tempo:.75,kraft:.6,...zweikampf(S,C,naechster(S,C,andere(P)),P.z)})}
  if(F.zwei){P.hang=(gas||br)&&Math.abs(C.v)<1?P.hang+H:0;if(Math.cos(C.psi-C.tp)<-.3&&C.v>4&&P.dmsg<=0)dsage(P,'Andersrum!',1);if(P.hang>2.5){const bo=C.bo;Object.assign(C,neuesAuto(S,C.i,undefined,P.id),{bo});P.hang=0;dsage(P,'Weiter geht’s',1.2)}}
  // Handy eine Weile stumm: der Autopilot hält das Auto auf der Straße
  const von=F.pult&&P.pm==2;if(F.pult&&(!ra||P.still>1.2||von)){P.z.dt=H;return autopilot(S,C,mitV(P,{tempo:von?.9:.7,kraft:.6,...zweikampfOder(P)}))}
  const inp=ra?{st:ra.st,gas:ra.x?1:ra.g,br:ra.b,boost:ra.x,hilfe:true,flott:ra.flott,helf:ra.helf}:{st:(o.l?1:0)-(o.r?1:0)||(dr?lenk.st():0),gas,br,boost:!!o.x,hilfe:true,...(dr?lenk.art():{})};return schuel.has(P.id)?lehrer(P,inp):inp};
 const zweikampfOder=P=>{const g=naechster(S,P.c,andere(P));return g?zweikampf(S,P.c,g,P.z):{}};
 // Fahrlehrer: bremst vor Kurven auf ein sicheres Tempo und lenkt mit, je näher am Rand, desto kräftiger
 const lehrer=(P,inp)=>{const c=P.c;if(c.v<-.2)return inp;const L=S.at(S.wl,c.i,c.f)-P.D.breite/2,Rr=S.at(S.wr,c.i,c.f)-P.D.breite/2,w=w360(c.psi-c.tp),v=Math.abs(c.v),g=naechster(S,c,andere(P)),ap=autopilot(S,c,{tempo:.86}),
   q=c.e+v*Math.sin(w)*.55,u=Math.max(q/Math.max(.4,L),-q/Math.max(.4,Rr)),t=Math.max(0,Math.min(1,(u-.35)/.5)),hart=Math.max(t*t*(3-2*t),Math.min(1,Math.abs(w)/.5),inp.st?.25:.45);
  // zur Straßenmitte zurück statt nur auf die Ideallinie, wenn es knapp wird
  const mitte=Math.max(-1,Math.min(1,ap.st-(u>.8?Math.sign(q)*Math.min(.5,(u-.8)*1.5):0))),f={...inp,st:inp.st*(1-hart)+mitte*hart};
  if(ap.br>0){f.br=Math.max(f.br,Math.min(1,ap.br*1.5));f.gas=0;f.boost=false}else{f.gas=Math.min(f.gas,ap.gas<1?ap.gas:1);if(ap.gas<1)f.boost=false}
  if(u>1&&v>12){f.gas=0;f.br=Math.max(f.br,.5)}return f};
 // Blitzer: Computerautos bremsen rechtzeitig, wer geblitzt wurde, darf bis zum Ortsende nur noch das Erlaubte fahren
 const zone=c=>zonen.find(z=>c.i>=z.a-50&&c.i<z.b),vorsicht=c=>{const z=zone(c);if(!z||c.i>=z.cam+1)return 99;return Math.sqrt((z.lim/3.6-.4)**2+2*5*Math.max(0,(z.cam-c.i-c.f-1)*S.ds))};
 const strafe=(P,inp)=>{if(!P.blitz)return inp;const d=P.blitz.lim/3.6-.1-P.c.v;return{...inp,boost:false,gas:Math.min(inp.gas,Math.max(0,Math.min(1,d*1.5+.12))),br:d<-.25?Math.max(inp.br,Math.min(.75,-d*.5)):inp.br}};
 // hohler Schlag, wenn ein Leitkegel wegfliegt
 const klack=g=>{const{A,V}=motor.ton();if(!A||!V)return;const t=A.currentTime,o=A.createOscillator(),e=A.createGain(),f=175+Math.random()*70;o.type='triangle';o.frequency.setValueAtTime(f*1.7,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+.10);e.gain.setValueAtTime(.55*g,t);e.gain.exponentialRampToValueAtTime(.001,t+.17);o.connect(e);e.connect(V.druck);o.start(t);o.stop(t+.18);if(K){const s=A.createBufferSource(),q=A.createBiquadFilter(),h=A.createGain();s.buffer=K.b;q.type='bandpass';q.frequency.value=950+Math.random()*500;q.Q.value=1.4;h.gain.setValueAtTime(.5*g,t);h.gain.exponentialRampToValueAtTime(.001,t+.09);s.connect(q);q.connect(h);h.connect(V.druck);s.start(t,Math.random());s.stop(t+.1)}};
 const rot=$('f-blitz');let blitzaus=0;
 const blitzen=(P,z,v)=>{if(P.zahl)P.zahl.b++;if(still_)return;const k=zonen.indexOf(z),l=W.userData.blitzer?.[k+(F.zurueck?zonen.length:0)];l?.(true);blitzaus=.22;if(sicht.includes(P)){const el=F.zwei?$('d-'+P.id):rot;el.classList.remove('blitz');void el.offsetWidth;el.classList.add('blitz');const n=motor.ton().A;if(n&&K){const o=n.createOscillator(),g=n.createGain();o.type='square';o.frequency.setValueAtTime(2400,n.currentTime);o.frequency.exponentialRampToValueAtTime(300,n.currentTime+.09);g.gain.setValueAtTime(.16,n.currentTime);g.gain.exponentialRampToValueAtTime(.001,n.currentTime+.12);o.connect(g);g.connect(motor.ton().V.druck);o.start();o.stop(n.currentTime+.14)}
   const t=`Geblitzt! ${Math.round(v*3.6)} statt ${z.lim}. Bis ${z.lim==30?'zum Ende der 30er-Zone':'zum Ortsende'} nur noch ${z.lim} km/h`;F.zwei?dsage(P,t,4):sage(t,4)}else alleSagen(P.D.name+' wurde geblitzt',2)};
 // vi: Streckenpunkt vor dem Rechenschritt
 const kontrolle=(P,vi,fern)=>{if(!zonen.length)return;const c=P.c;if(P.blitz&&(c.i>=P.blitz.b||c.i<P.blitz.a))P.blitz=null;if(c.i<=vi||c.i-vi>12)return;for(const z of zonen)if(vi<z.cam&&c.i>=z.cam&&c.v*3.6>z.lim+3&&!P.blitz&&!P.ziel){if(!fern)P.blitz=z;blitzen(P,z,c.v)}};
 // In der Engstelle passt nur ein Auto durch: Wer hinten liegt, reiht sich ein
 const reissverschluss=()=>{for(const z of zonen)if(z.schmal)for(const P of feld)if(P.art!='fern'&&P.c.i>=z.a-16&&P.c.i<z.b)for(const q of feld)if(q!==P){const d=(fort(q)-fort(P))*S.ds;if((d>0||d==0&&q.id<P.id)&&d<(P.D.laenge+q.D.laenge)/2+.4&&P.c.v>2)P.c.v=Math.min(P.c.v,Math.max(2,P.c.v-14*H,Math.min(P.c.v,q.c.v-1.5)))}};
 const lenke=P=>P.art=='mensch'?mensch(P):lenkeKI(P);
 const mitV=(P,o)=>zonen.length?{...o,vmax:Math.min(o.vmax??99,vorsicht(P.c))}:o;
 const lenkeKI=P=>{P.z.dt=H;const g=naechster(S,P.c,andere(P));if(P.ziel)return autopilot(S,P.c,{tempo:.75,kraft:.6,...zweikampf(S,P.c,g,P.z)});return autopilot(S,P.c,mitV(P,{...(P===ego?P.rg:P.rg2),...(g?zweikampf(S,P.c,g,P.z):{})}))};
 const rest=P=>P.ziel?'im Ziel':`noch ${(Math.max(0,WEG-fort(P))*S.ds/1000).toFixed(1).replace('.',',')} km`;
 const fertig=()=>(F.pult?sicht:feld).every(P=>P.ziel);
 const zielmeldung=()=>{const f=feld.filter(P=>P.ziel).sort((a,b)=>a.ziel-b.ziel);f.forEach((P,k)=>{if(!sicht.includes(P))return;dsage(P,k?`Platz ${k+1}, ${(P.ziel-f[0].ziel).toFixed(1).replace('.',',')} s zurück`:P.D.name+' gewinnt! '+zeit(P.ziel),9)});if(F.netz&&!ego.ziel&&f.length)dsage(ego,f[f.length-1].D.name+' ist im Ziel',3);if(fertig()){const x=opt;setTimeout(()=>{if(F.aktiv&&opt===x&&fertig())ehrStart()},2600)}};
 // ---- Mehrere Geräte: eigenes Auto rechnen, die anderen aus dem Netz vorausberechnen
 const w360=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const fern=(P,dt)=>{const er=P.c,n=F.netz.hole(P.id),q=n?Math.min(.7,n.alter/1000+Math.min(.4,n.rtt/2000)):0;
  if(!n||n.alter>1600){if(laeuft){P.weg+=dt;if(P.weg>1.5&&P.weg-dt<=1.5)dsage(ego,`Verbindung zu ${P.D.name} weg, der Autopilot übernimmt`,4);const vi=er.i;for(let t=dt;t>0;t-=1/60)schritt(S,er,autopilot(S,er,{tempo:.8,kraft:.9}),Math.min(t,1/60));er.stoss=0;P.ges+=dreh(er.i-vi)}return}
  P.weg=0;const[,t0,x,y,psi,v,alat,along,g,schl,gras,last,rpm,zl,gang,bo,boAn]=n.s;
  if(!laeuft){if(P.id==feld[0].id&&t0<0){const d=t0+q-F.t0;if(Math.abs(d)<3)F.t0=Math.min(-.001,F.t0+d*Math.min(1,dt*4))}return}
  if(t0<0)return;const om=Math.abs(v)>3?alat/v:0,mi=psi+om*q/2,X_=x+Math.cos(mi)*v*q,Y_=y+Math.sin(mi)*v*q;
  er.x+=Math.cos(er.psi)*er.v*dt;er.y+=Math.sin(er.psi)*er.v*dt;const fehl=Math.hypot(X_-er.x,Y_-er.y),k=fehl>14?1:1-Math.exp(-dt*9);er.x+=(X_-er.x)*k;er.y+=(Y_-er.y)*k;er.psi=w360(er.psi+om*dt);er.psi=w360(er.psi+w360(psi+om*q-er.psi)*k);
  Object.assign(er,{v,alat,along,schlupf:schl,gras:!!gras,last,rpm,gang:Math.max(0,Math.min(7,gang|0)),bo,boAn:!!boAn});const vi=er.i;finde(S,er,fehl>14?S.n>>1:8);kontrolle(P,vi,true);P.ges=g+v*q/S.ds;if(zl>0&&!P.ziel){P.ziel=zl;zielmeldung()}};
 const netzsenden=()=>{const C=ego.c;F.netz.sende([F.t0,C.x,C.y,C.psi,C.v,C.alat,C.along,ego.ges,C.schlupf,C.gras?1:0,C.last,C.rpm,ego.ziel,C.gang,C.bo,C.boAn?1:0])};
 // ---- Ein fester Rechenschritt für alle Autos
 const takt=()=>{const eigen=feld.filter(P=>P.art!='fern');
  if(!laeuft){for(const P of feld){if(P.art!='fern')schritt(S,P.c,{st:0,gas:0,br:1},H);P.c.v=0}return}
  rt+=H;rz+=H;if(!F.zwei){const g=feld.slice(1);let mit={};g.forEach((P,k)=>{const r=regie(S,(P.ges-ego.ges)*S.ds,rz,auto,k);P.rg2=r.g;if(r.c.tempo&&r.c.tempo<(mit.tempo??2))mit=r.c});ego.rg=mit}
  for(const P of eigen){const vi=P.c.i,inp=lenke(P);schritt(S,P.c,P.blitz?strafe(P,inp):inp,H);P.ges+=dreh(P.c.i-vi);kontrolle(P,vi)}
  if(zonen.length)reissverschluss();
  if(F.netz){for(const q of feld)if(q!==ego){const s=beruehrung(S,ego.c,{...q.c});if(s>.8)ego.c.stoss=Math.max(ego.c.stoss,s*1.2)}}
  else for(let i=0;i<feld.length;i++)for(let j=i+1;j<feld.length;j++){const a=feld[i].c,b=feld[j].c,s=beruehrung(S,a,b);if(s>.8){a.stoss=Math.max(a.stoss,s*1.2);b.stoss=Math.max(b.stoss,s*1.2)}}
  // Hängt ein Computerauto fest, kommt es zurück auf die Ideallinie
  for(const P of eigen)if(P.art=='ki'&&!P.ziel){P.fest=Math.abs(P.c.v)<1?P.fest+H:0;if(P.fest>4&&andere(P).every(o=>Math.hypot(o.x-P.c.x,o.y-P.c.y)>12)){Object.assign(P.c,neuesAuto(S,P.c.i,undefined,P.id));P.z.quer=0;P.fest=0}}
  if(!F.zwei&&!ego.ziel){if(auto)selbstG=false;GA.takt(rt,ego.c)}
  if(F.zwei){for(const P of eigen)if(!P.ziel&&P.ges>=WEG){P.ziel=rt;zielmeldung()}return}
  // Von Ort zu Ort: Zeit bis zum Ziel statt Runden
  if(S.offen){if(auto||schuel.has(ego.id)||ego.pm==2||ego.still>1.2)sauber=false;for(const P of eigen)if(!P.ziel&&P.ges>=WEG){P.ziel=rt;if(P===ego){const p=feld.filter(q=>q.ziel).length,neuB=sauber&&(!best||rt<best);geistNeu=GA.fertig(rt,selbstG&&(gart.endsWith('-schule')||!schuel.has(ego.id)));ehrNeu=neuB;if(neuB){best=rt;try{localStorage.setItem(schluessel,best)}catch(e){}}sage(`Ziel erreicht: ${zeit(rt)}, Platz ${p}`+(neuB?'. Neue Bestzeit!':p==1?'!':''),12);$('f-best').textContent=best?'Bestzeit '+zeit(best):'';const x=opt;setTimeout(()=>{if(F.aktiv&&opt===x&&ego.ziel)ehrStart()},2600)}}return}
  // Rundenzeit allein
  const c=ego.c;weit+=dreh(c.i-vorher);const ueber=vorher>S.n-60&&c.i<60;if(auto||schuel.has(ego.id)||ego.pm==2||ego.still>1.2)sauber=false;
  if(ueber&&weit>S.n*.9){const neuB=sauber&&(!best||rt<best),gn=GA.fertig(rt,selbstG&&(gart.endsWith('-schule')||!schuel.has(ego.id)));GA.neu();if(gn)GA.frisch(ego);selbstG=!auto;if(neuB){best=rt;try{localStorage.setItem(schluessel,best)}catch(e){}}sage((neuB?'Neue Bestzeit: ':'Runde geschafft: ')+zeit(rt)+`, Platz ${platz}`+(platz==1?'!':''),6);$('f-best').textContent=(best?'Bestzeit '+zeit(best):'Letzte Runde '+zeit(rt));rt=0;weit=0;sauber=!auto}else if(ueber&&weit<20){rt=start==1?rt:0;start=2}vorher=c.i};
 // ---- Autos hinstellen
 const stelle=(P,dt)=>{const c=P.c,{wagen,bau,raeder}=P.w,D=P.D,h=S.at(S.h,c.i,c.f),st=(S.at(S.h,c.i+1,0)-S.at(S.h,c.i,0))/S.ds,un=c.gras?Math.min(1,Math.abs(c.v)/12):0,wk=P.id?.62:1;
  wagen.position.set(c.x,h+.03,-c.y);const quer=Math.sign(c.alat)*Math.max(0,Math.abs(c.alat)/D.grip-7)*.012;P.gier+=(quer-P.gier)*Math.min(1,dt*5);wagen.rotation.set(0,c.psi+Math.PI+P.gier,-Math.atan(st)*Math.cos(c.psi-c.tp));
  P.roll+=(c.alat*.0042*wk-P.roll)*Math.min(1,dt*7);P.nick+=(c.along*.0036*wk-P.nick)*Math.min(1,dt*7);const u=F.t0+P.id;bau.rotation.set(-P.roll+un*Math.sin(u*37)*.012,0,-P.nick+un*Math.sin(u*29)*.008);bau.position.y=un*(Math.sin(u*41)*.03+Math.sin(u*67)*.02)*wk+(D.elektro?0:Math.sin(u*53)*.0025);
  const kr=Math.max(-.5,Math.min(.5,Math.atan(D.radstand*c.alat/Math.max(9,c.v*c.v))*1.25+(Math.abs(c.v)<3?c.st*.4:0)));if(P.w.leute?.length){P.kopf=(P.kopf||0)+(kr*1.3-(P.kopf||0))*Math.min(1,dt*6);kopfDrehen(bau,P.kopf,-P.nick*1.5)}for(const r of raeder){r.d.rotation.z+=c.v*dt/D.rad;if(r.vorn)r.p.rotation.y+=(kr-r.p.rotation.y)*Math.min(1,dt*10)}
  wagen.updateMatrixWorld(true);const lok=(x,y,z)=>A.set(x,y,z).applyMatrix4(wagen.matrixWorld),vor=Z.set(Math.cos(c.psi),0,-Math.sin(c.psi)).multiplyScalar(c.v),zu=()=>Math.random()-.5;
  if(!P.id){P.emit+=dt*(c.last?34:15);while(P.emit>1){P.emit--;puff(lok(-1.43,1.99,0),B.copy(vor).multiplyScalar(.55).add({x:zu()*.8,y:1.2+Math.random(),z:zu()*.8}),.8+Math.random()*.5,1.3,c.last?.34:.18,c.last?0x9a9ca0:0xc4c6ca)}}
  else if(c.boAn){P.emit+=dt*70;while(P.emit>1){P.emit--;const s=Math.random()<.5?-1:1;if(Math.random()<.7)puff(lok(2.0,.36+zu()*.08,s*.40+zu()*.08),B.copy(vor).multiplyScalar(.30).add({x:zu()*2.2,y:zu()*1.2+.4,z:zu()*2.2}),.26+Math.random()*.2,.075,1,Math.random()<.65?0x6fd8ff:0xff5a78,2,{bremse:.6,fall:3});else puff(lok(2.25,.36,s*.40),B.copy(vor).multiplyScalar(.55).add({x:zu(),y:.4+Math.random()*.4,z:zu()}),.5,1.3,.22,0xa8dcff)}}
  // Bremslichter, Funken nach einem Anstoß, Reifenspuren: nur abgelesen, nichts davon wirkt aufs Fahren
  const v=Math.abs(c.v),rutscht=c.schlupf>.3&&!c.gras;P.w.licht.setze(!laeuft||(c.along<-3&&v>2),c.boAn,dt);
  if(c.stoss>2.5)for(let k=Math.min(16,4+c.stoss*1.5|0);k--;)puff(lok(zu()*3,.35+Math.random()*.5,(c.e>0?-1:1)*D.breite*.5),B.copy(vor).multiplyScalar(.6).add({x:zu()*7,y:1+Math.random()*4,z:zu()*7}),.25+Math.random()*.4,.03,1,0xffb050,2,{bremse:.8,fall:9.8});
  const nassS=wet.Z.regen;const vorn=D.front&&c.last&&v<9,hx=(vorn?-1:1)*D.radstand/2;for(const q of[1,-1]){const r=lok(hx+(P.id?0:.03),0,q*D.breite*.43);spur.zieh(P.id*2+(q>0?1:0),r.x,r.y+.012,r.z,P.id?.24:.28,rutscht&&!nassS&&v>1.5?Math.min(.62,c.schlupf*.55):0)}
  const nass=wet.Z.regen&&!imTunnel(c);if(nass&&v>9&&!c.gras){P.emit3=(P.emit3||0)+dt*(grobzeiger?16:46)*Math.min(1,v/40);while(P.emit3>1){P.emit3--;const s=Math.random()<.5?.85:-.85;puff(lok(D.radstand/2+.45,.22,s+zu()*.2),B.copy(vor).multiplyScalar(.62).add({x:zu()*1.6,y:.9+Math.random()*1.3,z:zu()*1.6}),.55+Math.random()*.5,1.7+v*.022,.20,0xc9d2da,0,{s:.3})}}
  if(wet.Z.winter&&v>7&&!imTunnel(c)){P.emit3=(P.emit3||0)+dt*(grobzeiger?11:32)*Math.min(1,v/40);while(P.emit3>1){P.emit3--;const s=Math.random()<.5?.85:-.85;puff(lok(D.radstand/2+.45,.15,s+zu()*.3),B.copy(vor).multiplyScalar(.5).add({x:zu()*1.8,y:.6+Math.random()*1.2,z:zu()*1.8}),.6+Math.random()*.6,1.5+v*.022,.30,0xeff4fa,0,{s:.3})}}
  if((rutscht&&!nass)||(c.gras&&v>3)){P.emit2+=dt*(P===ego?70:38);while(P.emit2>1){P.emit2--;const s=Math.random()<.5?.88:-.88;if(c.gras){puff(lok(vorn?-1.27:1.6,.30,s),B.copy(vor).multiplyScalar(.52).add({x:zu()*1.6,y:.7+Math.random(),z:zu()*1.6}),1.2+Math.random()*.9,nass?2.2:4.2,nass?.4:.72,wet.Z.winter?0xeef3f9:nass?0x7a6c52:Math.random()<.6?0xc2ad86:0x98855f,0,{s:.6});if(Math.random()<.5)puff(lok(1.5,.12,s),B.copy(vor).multiplyScalar(.55).add({x:zu()*3,y:2+Math.random()*2.5,z:zu()*3}),.6,.02,.95,wet.Z.winter?0xdfe6ee:0x4a3d26,0,{s:.07,fall:9.8,bremse:.4})}
   else puff(lok(vorn?-1.27:1.5,.16,s),B.copy(vor).multiplyScalar(.36).add({x:zu()*1.2,y:.55+Math.random()*.6,z:zu()*1.2}),1.2+Math.random()*.7,2.9,.52*Math.min(1.4,c.schlupf),0xe9ebee,0,{s:.45})}}};
 // ---- Siegerehrung
 let still_=false,geistNeu=false,ehrNeu=false;const rangliste=()=>feld.slice().sort((a,b)=>a.ziel&&b.ziel?a.ziel-b.ziel:a.ziel?-1:b.ziel?1:fort(b)-fort(a));
 function ehrAus(){if(!EH.an&&!document.body.classList.contains('ehr'))return;EH.aus();document.body.classList.remove('ehr');$('f-ehr').hidden=true;W.environmentIntensity=.95;for(const P of feld)P.Q.neu=true}
 function ehrStart(){if(EH.an||!F.aktiv)return;if(!$('f-menu').hidden)menu(false);
  // Wer allein fährt, wartet nicht auf die Computerautos: Den Rest ihrer Fahrt rechnet das Spiel im Hintergrund zu Ende
  if(!F.zwei){still_=true;const e=performance.now()+350;for(let n=0;n<7200&&!feld.every(P=>P.ziel)&&(n%120||performance.now()<e);n++)takt();still_=false}
  const r=rangliste(),land=!!zonen.length,t=$('e-tab'),erst=r[0].ziel;const zeile=(l,k,P)=>{const e=document.createElement('tr');if(P&&sicht.includes(P)&&sicht.length<feld.length)e.className='ich';l.forEach((x,i)=>{const c=document.createElement(k);c.textContent=x;if(i==1&&P){const p=document.createElement('i');p.style.background=FARBE[P.id];c.prepend(p)}e.append(c)});return e};
  t.replaceChildren(zeile(['','Auto','Zeit','Spitze',...(land?['Blitzer','Kegel']:[])],'th'),...r.map((P,k)=>zeile([k+1,P.D.name,!P.ziel?'unterwegs':k&&erst?'+'+(P.ziel-erst).toFixed(1).replace('.',',')+' s':zeit(P.ziel),Math.round(P.zahl.v*3.6)+' km/h',...(land?[P.zahl.b||'–',P.zahl.k||'–']:[])],'td',P)));
  $('e-t').textContent=r[0].D.name.replace(/\.$/,'')+' gewinnt!';$('e-zeile').textContent=F.zwei?'':[ehrNeu&&'Neue Bestzeit!',geistNeu&&'Diese Fahrt ist jetzt dein Geisterauto.'].filter(Boolean).join(' ');$('e-rev').textContent=S.offen?'Revanche nach '+(F.zurueck?'Merkenfritz':'Ranstadt'):'Revanche';
  EH.zeige(S,S.offen?S.zielI+4:5,r,feld);document.body.classList.add('ehr');$('f-ehr').hidden=false;$('f-rev').hidden=true;$('f-kwahl').hidden=true;leer();GA.bild(0,ego.c,false);R.setScissorTest(false);R.setViewport(0,0,innerWidth,innerHeight);const m=motor.ton();if(m.V)EH.fanfare(m.A,m.V.druck);$('e-rev').focus({preventScroll:true})}
 const ehrBild=(dt,render)=>{if(F.netz)netzsenden();W.userData.leben?.schritt(dt,[{x:EH.G.position.x,y:-EH.G.position.z}],ego.c,motor.ton());EH.schritt(dt,innerWidth,innerHeight);wet.schritt(dt);wolke.schritt(dt);blattzeit(F.t0);motor.setze(900,0,true);still();if(!render)return;W.userData.schatten(EH.G.position,EH.cam.getWorldDirection(Z));W.userData.folge(EH.cam.position);for(const q of feld)q.w.licht.blick(EH.cam);wet.sicht({...ego.c,v:0},false,feld);W.environmentIntensity=wet.Z.nacht?3.2:1.05;R.render(W,EH.cam)};
 $('e-rev').onclick=()=>$('f-rev').click();$('e-weg').onclick=()=>$('f-ende').click();
 F.bild=(dt,render=true)=>{
  const cw=innerWidth/innerHeight;if(F.pause)dt=0;F.t0+=dt;if(F.pult)for(const P of sicht){const r=F.pult.hole(P.id),vor=P.still||0;P.still=!r||r.alter>1200?vor+dt:0;if(P.still>1.2&&vor<=1.2&&laeuft&&!P.ziel&&P.pm!=2)dsage(P,`Handy von ${P.D.name} ist weg, der Autopilot übernimmt`,4);P.rad=r}
  if(F.netz){for(const P of feld)if(P.art=='fern')fern(P,dt);const w=F.netz.wunsch();$('f-frage').hidden=w<0;if(w>=0)$('f-fragetext').textContent=NAME[w]+(naechste()!=!!F.zurueck?' möchte Revanche nach '+(F.zurueck?'Merkenfritz':'Ranstadt'):' möchte neu starten');const n=F.netz.abgelehnt();if(n>=0)dsage(ego,NAME[n]+' fährt lieber weiter',3)}
  if(EH.an){ehrBild(dt,render);return}
  if(!laeuft){const q=F.t0+3;W.userData.ampel(q<0?0:q>=3?0:Math.min(5,1+(q/.55|0)));if(F.t0>=0){laeuft=true;start=1;sauber=!auto&&!schuel.has(ego.id);selbstG=!auto;if(!F.zwei)geistAn();alleSagen('Los!',1.2)}}
  akk=Math.min(akk+dt,F.netz?.3:.1);while(akk>=H){akk-=H;takt()}
  if(F.netz)netzsenden();for(const P of feld){stelle(P,dt);if(laeuft&&P.zahl&&!P.ziel)P.zahl.v=Math.max(P.zahl.v,Math.abs(P.c.v))}
  if(!F.zwei){GA.bild(ego.ziel||rt,ego.c,laeuft,ego.Q.cam.position);if((gtakt-=dt)<=0){gtakt=.25;const d=laeuft&&!ego.ziel?GA.abstand(rt,runde()):null,t=(best?'Bestzeit '+zeit(best):'')+(d==null?'':(best?', ':'')+(Math.abs(d)<.05?'gleichauf mit dem Geist':`${Math.abs(d).toFixed(1).replace('.',',')} s ${d<0?'vor':'hinter'} dem Geist`));if(d!=null||gtext){gtext=d==null?'':t;$('f-best').textContent=t}}}
  {const u=W.userData.umwurf?.schritt(dt,feld);if(u&&sicht.includes(u[0])){klack(Math.min(1,.25+u[1]/30));if(sicht.length==1)u[0].Q.ruck=Math.max(u[0].Q.ruck,Math.min(.16,u[1]/160))}}
  W.userData.leben?.schritt(dt,feld.map(P=>P.c),ego.c,motor.ton());
  if(dt&&laeuft&&ego.art=='mensch'&&!ego.ziel&&dreht())lenk.rand(ego.c,S.at(S.wl,ego.c.i,ego.c.f),S.at(S.wr,ego.c.i,ego.c.f),dt);
  if(blitzaus>0&&(blitzaus-=dt||1/60)<=0)W.userData.blitzer?.forEach(f=>f(false));
  // Tempolimit anzeigen und rechtzeitig warnen
  for(const P of sicht){const z=zone(P.c),k=z?zonen.indexOf(z):-1,nah_=z&&P.c.i<z.cam;if(!F.zwei){const e=$('f-lim');e.hidden=!z||P.c.i<z.a-(z.lim==30?40:20);if(z){e.textContent=z.lim;e.classList.toggle('zu',!P.blitz&&nah_&&P.c.v*3.6>z.lim+3);e.classList.toggle('strafe',!!P.blitz)}}
   if(k!=P.zwarn){P.zwarn=k;if(z&&nah_&&P.art=='mensch'&&laeuft&&!P.ziel){const t=z.lim==30?'Gleich 30er-Zone, enge Durchfahrt, Blitzer!':`Achtung, Blitzer in ${z.nm}: ${z.lim}`;F.zwei?dsage(P,t,4):sage(t,4)}}}
  wet.schritt(dt);wolke.schritt(dt);blattzeit(F.t0);
  for(const P of feld){if(sicht.includes(P)&&P.c.stoss>1.5){P.Q.ruck=Math.min(1,P.c.stoss/14);motor.rums(Math.min(1.2,.3+P.c.stoss/18))}P.c.stoss=0;P.Q.ruck*=Math.exp(-dt*6)}
  // Klang
  const c=ego.c,vv=Math.abs(c.v),V8=hauptauto(),vor=F.t0>-2.4;if(V8)motor.setze(laeuft?Math.min(7450*(V8.D.klang||1),V8.c.rpm*(V8.D.klang||1)):vor?2600+Math.sin(F.t0*9)*500:900,laeuft?V8.c.last:vor?1:0,false);else motor.setze(900,0,true);klang();
  if(K){const t=motor.ton().A.currentTime,tu=imTunnel(c);setz(K.q,Math.min(.5,Math.max(...sicht.map(P=>P.c.gras?0:P.c.schlupf))*.42));setz(K.w,.22*(vv/65)**2);W.environmentIntensity+=((tu?.28:.95)-W.environmentIntensity)*Math.min(1,dt*5);setz(hall,tu?1.1:.1);setz(K.n,wet.Z.regen?(tu?.015:.10):0);setz(K.r,.25*Math.min(1,vv/40)+(c.gras?.8*Math.min(1,vv/15):0));
   PP.forEach(P=>{const s=K.st[P.id];if(!feld.includes(P)||P===V8){s.g.gain.setTargetAtTime(0,t,.05);return}const k=sicht.indexOf(P);if(k>=0){s.setze(sicht.length>1?.62:1,sicht.length>1?(k/(sicht.length-1)*2-1)*.6:0,t);return}
    const ab=ego.Q.cam.position.distanceTo(P.w.wagen.position);A.copy(P.w.wagen.position).applyMatrix4(ego.Q.cam.matrixWorldInverse);s.setze(laeuft?1/(1+(ab/11)**1.7):.06,Math.max(-.8,Math.min(.8,A.x/9)),t)})}
  if(F.pause){motor.setze(900,0,!V8);still()}
  // Anzeigen
  const rang=feld.slice().sort((a,b)=>a.ziel&&b.ziel?a.ziel-b.ziel:a.ziel?-1:b.ziel?1:fort(b)-fort(a)),gang=P=>P.c.v<-.3?'R':!laeuft?'N':P.D.elektro?'D':P.c.gang+1,boost=(e,P)=>{e.style.transform=`scaleX(${P.c.bo})`;e.classList.toggle('sperre',P.c.boSperre);e.classList.toggle('an',P.c.boAn)};
  if(!F.zwei){const p=rang.indexOf(ego),q=rang[p?p-1:1],d=Math.abs(fort(ego)-fort(q))*S.ds;if(d>1.5||platz>feld.length)platz=p+1;$('f-kmh').textContent=Math.round(vv*3.6);$('f-gang').textContent=gang(ego);$('f-bal').style.transform=`scaleX(${Math.min(1,ego.D.elektro?vv/ego.D.vmax:(ego===V8?motor.rpm():laeuft?c.rpm:900)/7500)})`;$('f-zeit').textContent=zeit(S.offen&&ego.ziel||rt);$('f-platz').textContent=`Platz ${platz} von ${feld.length}`+(d>8?`, ${Math.round(d)} m ${p?'hinter':'vor'} ${q.D.name}`:'')+(S.offen?', '+rest(ego):'');if(ego.D.boost)boost($('f-bo'),ego);
   const nm=namen.find(q=>c.i>=q[0]&&c.i<=q[1]);$('f-name').textContent=nm?nm[2]:!S.offen&&(c.i>S.n-60||c.i<50)?'Start und Ziel':''}
  else for(const P of sicht){if((P.dmsg-=dt)<=0)$('d-msg'+P.id).classList.remove('da');$('d-kmh'+P.id).textContent=Math.round(Math.abs(P.c.v)*3.6);$('d-gang'+P.id).textContent=gang(P);$('d-info'+P.id).textContent=`Platz ${rang.indexOf(P)+1}, `+(S.offen?rest(P):`Runde ${Math.max(1,Math.min(RUNDEN,1+Math.floor(P.ges/S.n)))} von ${RUNDEN}`)+(P.pm==2&&!P.ziel?', Autopilot':P.pm==1?', Fahrschüler':'');if(P.D.boost){boost($('d-bo'+P.id),P);$('d-'+P.id).classList.toggle('schub',P.c.boAn)}}
  document.body.classList.toggle('schub',!F.zwei&&c.boAn);if(msg>0&&(msg-=dt)<=0)$('f-msg').classList.remove('da');
  kx.clearRect(0,0,300,300);kx.drawImage(kb,0,0);kx.lineWidth=3;for(const P of[...feld].reverse()){kx.fillStyle=FARBE[P.id];kx.strokeStyle=P.id?'#111':'#fff';kx.beginPath();kx.arc(X(P.c.x),Y(P.c.y),P===ego?10:8,0,7);kx.fill();kx.stroke()}
  {const g=!F.zwei&&GA.ort();if(g){kx.fillStyle='rgba(160,215,255,.85)';kx.strokeStyle='#fff';kx.beginPath();kx.arc(X(g[0]),Y(g[1]),7,0,7);kx.fill();kx.stroke()}}
  // Bilder: allein oder am eigenen Gerät ganzer Schirm, sonst geteilt
  const n=sicht.length,w=innerWidth,h=innerHeight,hoch=cw<1,vier=n==4,b=vier?w/2:n>1&&!hoch?w/n:w,k=vier?h/2:n>1&&hoch?h/n:h,en=W.environmentIntensity;
  sicht.forEach((P,i)=>{blickt(P,b/k,dt);if(!render)return;licht(P);verdeckt(P);const sl=P.w.sl??=P.w.wagen.getObjectByName('Band_laengs')||0;if(sl)sl.visible=km!=1&&km!=2;for(const q of feld)for(const o of q.w.leute??=['Fahrer_','Kopf_'].map(n=>q.w.wagen.getObjectByName(n+q.id)).filter(Boolean))o.visible=!(q===P&&km==1);if(n>1){const x=vier?i%2*b:hoch?0:i*b,y=vier?(i<2?k:0):hoch?h-(i+1)*k:0;W.environmentIntensity=imTunnel(P.c)?.28:.95;R.setScissorTest(true);R.setViewport(x,y,b,k);R.setScissor(x,y,b,k)}R.render(W,P.Q.cam)});W.environmentIntensity=en;verdeckt(ego,true)};
 F.wetter=(r,n,w)=>{wet.setze(r,n,w);PP.forEach(P=>verdeck(P.w.wagen,r||!!wz?.dachZu));wolke.hell(wet.helligkeit)};F.wetter(wz?.regen,wz?.nacht,wz?.winter);
 let gespart=false;F.sparsam=()=>{if(!gespart){gespart=true;W.userData.sparsam?.()}};
 // Tacho für die Handys: [km/h, Platz, im Ziel, Boost, Gang, Rütteln (1 Wiese, 2 Stoß)]
 F.fertig=()=>fertig();F.lage=()=>{const rang=feld.slice().sort((a,b)=>a.ziel&&b.ziel?a.ziel-b.ziel:a.ziel?-1:b.ziel?1:fort(b)-fort(a)),o={};for(const P of sicht)o[P.id]=[Math.round(Math.abs(P.c.v)*3.6),rang.indexOf(P)+1,P.ziel?1:0,Math.round(P.c.bo*50)/50,P.c.gang+1,P.Q.ruck>.25?2:P.c.gras&&Math.abs(P.c.v)>4?1:0];return o};// Fahrmodus vom Handy: 0 selbst, 1 Fahrschüler, 2 Autopilot
 F.modus=(id,m)=>{const P=PP[id];if(!F.aktiv||P.pm===m)return;P.pm=m;schuel[m==1?'add':'delete'](id);if(laeuft&&!P.ziel)dsage(P,P.D.name+[' lenkt selbst',' fährt mit Fahrlehrer',': Der Autopilot fährt'][m],2.5)};
 F.pruef={GA,EH,ehrStart,get S(){return S},richtung,W,PP,cam:PP[0].Q.cam,ich:()=>ego,feld:()=>feld,ges:o=>feld.forEach(P=>P.ges=o(P)),stand:()=>({rt,t0:F.t0,laeuft,auto,ges:feld.map(P=>[P.D.name,+P.ges.toFixed(1),+P.ziel.toFixed(2),+P.c.bo.toFixed(2)])}),kamera:i=>{km=i;PP.forEach(P=>P.Q.neu=true)},modus:(id,m)=>modus(PP[id],m),
  setz:i=>{feld.forEach((P,k)=>{const j=(i+[0,4,-3,-7][k]+S.n)%S.n;P.c=neuesAuto(S,j,undefined,P.id);P.c.v=Math.min(P.D.vmax,S.v[j]);P.ges=j;P.z.quer=0;P.blitz=null;P.Q.neu=true;if(!P.D.elektro)while(P.c.gang<7&&P.c.v>GANG[P.c.gang])P.c.gang++});laeuft=true;start=2;F.t0=1;vorher=i;weit=100}};
 // Beim Streckenwechsel Speicher freigeben (die Autos selbst bleiben)
 F.weg=()=>{if(F.aktiv)F.ende();GA.weg();if(lenk)lenk.fahrt=null;ab.abort();wet.weg();quellen.forEach(q=>q.stop());hall?.disconnect();PP.forEach(P=>W.remove(P.w.wagen));W.environment?.dispose();W.userData.frei.forEach(f=>f());W.traverse(o=>{o.geometry?.dispose();for(const m of[o.material].flat())if(m&&m.map!=rauchTex){m.map?.dispose();m.normalMap?.dispose();m.roughnessMap?.dispose();m.dispose()}o.isInstancedMesh&&o.dispose()})};
 // Grafikprogramme vorab übersetzen, damit das Rennen ohne Ruckeln beginnt
 try{await Promise.race([R.compileAsync(W,PP[0].Q.cam),new Promise(r=>setTimeout(r,8000))])}catch(e){}
 return F}
