// Rennen an mehreren Geräten: jedes Gerät rechnet sein eigenes Auto und schickt dessen Zustand über den Live-Raum der Seite.
// Alles Empfangene wird als Zahl geprüft und nie als Text eingesetzt.
// N Autos zur Auswahl, höchstens VOLL davon fahren gleichzeitig
import {abgleich} from './liste.js';
const N=8,VOLL=4,LAENGE=19,zahl=x=>typeof x=='number'&&isFinite(x),jetzt=()=>performance.now(),alleCars=[...Array(N).keys()];
import {raum as dienst} from './raum.js';
export function netzwerk({status,starte,imRennen,aussehen=()=>null}){
 const ich={car:-1,ort:'',w:0,bereit:0,da:0,alt:0,nein:0,ri:0,be:0,sr:0,au:null,v:new URL(import.meta.url).searchParams.get('v')||''},part=alleCars.map(()=>null),letzt=alleCars.map(()=>null),rtt=alleCars.map(()=>120),neinG=alleCars.map(()=>null);
 let abk=0,abg=-1,abed=0,gesendet=0,takte=0,raum=null,zustand='aus',laden=false,mein='',mit=[];
 const melde=()=>status(bild()),senden=p=>{Object.assign(ich,p);raum?.presence(p).catch(()=>{});melde()};
 const da=()=>part.filter(Boolean),pr=c=>part[c]?.presence;
 const ort=()=>{let o=ich.ort,w=ich.w;for(const p of da()){const q=p.presence;if(zahl(q.w)&&q.w>w&&(q.ort=='monaco'||q.ort=='monza'||q.ort=='nuerburgring'||q.ort=='land')){w=q.w;o=q.ort}}return o},
  // Startort der Landstraße: gehört zur zuletzt gewählten Strecke
  richt=()=>{let r=ich.sr,w=ich.w;for(const p of da()){const q=p.presence;if(zahl(q.w)&&q.w>w&&(q.ort=='monaco'||q.ort=='monza'||q.ort=='nuerburgring'||q.ort=='land')){w=q.w;r=q.sr}}return r==1?1:0};
 const fremde=()=>raum?raum.peers().filter(p=>!p.sameTab&&p.kind!='agent'&&p.peer!=mein):[],belegt=()=>alleCars.map(c=>fremde().some(p=>p.presence.car===c));
 const bild=()=>({zustand,car:ich.car,ort:ort(),ri:richt(),bereit:!!ich.bereit,laden,belegt:belegt(),voll:belegt().filter(Boolean).length>=VOLL,alt:da().some(p=>(p.presence.v??'')!==ich.v),da:part.map(Boolean),bereitA:part.map(p=>!!p?.presence.bereit)});
 // Zustand eines fremden Autos übernehmen, nur wenn er neuer ist als der letzte
 const nimm=(c,p)=>{const s=p.s,l=letzt[c];if(Array.isArray(s)&&s.length==LAENGE&&s.every(zahl)&&(!l||s[LAENGE-1]>l.s[LAENGE-1]))letzt[c]={s,rx:jetzt()};
  const e=Array.isArray(p.e)&&p.e[ich.car];if(Array.isArray(e)&&zahl(e[0])&&zahl(e[1])){const r=jetzt()-e[0]-e[1];if(r>=0&&r<3000)rtt[c]+=(r-rtt[c])*.12}};
 function pruefe(){const P=fremde();
  // Haben zwei Geräte dasselbe Auto gewählt, behält es das mit der kleineren Kennung
  if(ich.car>=0&&P.some(p=>p.presence.car===ich.car&&p.peer<mein)){senden({car:-1,bereit:0});return}
  // Gleichzeitig zu viele Autos gewählt: das Gerät mit der größten Kennung gibt seines zurück
  if(ich.car>=0&&!imRennen()&&belegt().filter(Boolean).length>=VOLL&&P.every(p=>!(p.presence.car>=0)||p.peer<mein)){senden({car:-1,bereit:0});return}
  for(const c of alleCars){if(ich.car<0||c==ich.car){part[c]=letzt[c]=neinG[c]=null;continue}
   const k=P.filter(p=>p.presence.car===c).sort((a,b)=>b.updatedAt-a.updatedAt),vor=part[c],neu=k.find(p=>p.peer==vor?.peer)||k[0]||null;if(neu?.peer!=vor?.peer){letzt[c]=neinG[c]=null}
   if(neu&&neu.presence!==vor?.presence){const p=neu.presence;nimm(c,p);
    // Ein Neustart im Rennen braucht die Zustimmung aller. Ein Nein beendet die Anfrage.
    if(neinG[c]!==null&&zahl(p.nein)&&p.nein!==neinG[c]&&imRennen()&&ich.bereit&&ich.da<=ich.alt){abg=c;clearTimeout(abk);part[c]=neu;senden({bereit:0})}neinG[c]=zahl(p.nein)?p.nein:0}
   part[c]=neu}
  if(ich.bereit&&!imRennen()&&ich.ri!=richt())senden({ri:richt()});melde();ablauf()}
 async function ablauf(){if(laden||ich.car<0)return;const P=da();
  if(ich.bereit&&P.length&&P.every(p=>p.presence.bereit||p.presence.da>ich.alt&&p.presence.da>(p.presence.alt||0))&&ich.da<=ich.alt&&ort()){
   const n=Math.max(ich.alt,...P.map(p=>zahl(p.presence.alt)?p.presence.alt:0),...P.map(p=>zahl(p.presence.da)?p.presence.da-1:0))+1;mit=alleCars.filter(c=>c==ich.car||part[c]);laden=true;melde();
   try{{const b=mit[0]==ich.car?ich:pr(mit[0]);await starte(ort(),null,{ids:mit.slice(),be:b&&zahl(b.be)?b.be&31:0})}laden=false;if(ich.bereit)senden({da:n})}catch(e){console.error(e);laden=false;senden({bereit:0})}ablauf();return}
  if(ich.da>ich.alt&&mit.every(c=>c==ich.car||!part[c]||zahl(pr(c).da)&&pr(c).da>=ich.da)){mit=mit.filter(c=>c==ich.car||part[c]);if(mit.length<2){senden({da:ich.alt,bereit:0});return}const n=ich.da;clearTimeout(abk);letzt.fill(null);senden({alt:n,bereit:0});starte(ort(),verbindung(n,mit.slice()))}}
  // Fahrtrichtung: Es gilt der Wunsch des Autos mit der kleinsten Nummer, damit alle Geräte gleich entscheiden
 const verbindung=(n,ids)=>({ids,ego:ich.car,nr:n,
  // Glätte, Verkehr und ob der Ausbau zählt (16: nein) nach dem Auto mit der kleinsten Nummer. Ist es weg, bleibt es beim letzten Stand
  bed(){const p=ids[0]==ich.car?ich:pr(ids[0]);if(p)abed=zahl(p.be)?p.be&31:0;return abed},zurueck:!!(ids[0]==ich.car?ich.ri:pr(ids[0])?.ri),
  // Lack, Felgen und so weiter des Autos, wie sein Gerät sie meldet
  aussehen:c=>c==ich.car?ich.au:pr(c)?.au,
  sende(a){const s=[n,...a.map(q=>Math.round(q*1000)/1000),Math.round(jetzt())];const z={s,e:letzt.map(l=>l&&[l.s[LAENGE-1],Math.round(jetzt()-l.rx)])};
   // Der schnelle Weg darf Pakete verlieren, der sichere trägt nur jedes vierte: So hält ein schlechtes Netz nie alles auf
   if(raum?.zustand){if(jetzt()-gesendet<28)return;gesendet=jetzt();raum.zustand(z);if(++takte%4)return}raum?.presence(z).catch(()=>{})},
  hole:c=>letzt[c]&&letzt[c].s[0]===n?{s:letzt[c].s,alter:jetzt()-letzt[c].rx,rtt:rtt[c]}:null,
  // Wer fehlt noch für einen Neustart? Wer hat einen gewünscht (-1: niemand)?
  wartet:()=>alleCars.filter(c=>part[c]&&!pr(c).bereit),wunsch:()=>ich.bereit||ich.da>ich.alt?-1:alleCars.findIndex(c=>part[c]&&pr(c).bereit&&(pr(c).alt||0)>=0),
  revanche(zurueck){if(!da().length)return;senden({bereit:1,ri:zurueck?1:0});clearTimeout(abk);abk=setTimeout(()=>{if(ich.bereit&&ich.da<=ich.alt&&imRennen())senden({bereit:0})},20000);ablauf()},
  ablehnen(){senden({nein:ich.nein+1})},abgelehnt(){const a=abg;abg=-1;return a},ende(){raum?.presence({s:null,e:null}).catch(()=>{});senden({car:-1,bereit:0,da:ich.alt})}});
 async function verbinde(){if(raum||zustand=='sucht')return;zustand='sucht';melde();let r=null;r=dienst;
  if(!r){zustand='fehlt';melde();return}raum=r;abgleich(r);const kaputt=()=>{zustand='fehlt';part.fill(null);melde()};
  r.onPeers(c=>{const s=c.peers.find(p=>p.sameTab);if(s)mein=s.peer;pruefe()},kaputt);r.onZustand?.((peer,z)=>{const c=part.findIndex(p=>p?.peer===peer);if(c>=0&&z&&typeof z=='object')nimm(c,z)});r.onConnection(v=>{zustand=v?'da':'sucht';melde()},kaputt);r.presence(ich).catch(()=>{})}
 return{verbinde,bild,bedingung:b=>{if(b!==ich.be)senden({be:b})},auto:c=>{const b=belegt();if(!b[c]&&(ich.car==c||b.filter(Boolean).length<VOLL)){{const w=ich.car==c?-1:c;senden({car:w,bereit:0,au:w<0?null:aussehen(w)})}pruefe()}},strecke:(o,r)=>{senden({ort:o,sr:r?1:0,w:Math.max(ich.w,...da().map(p=>zahl(p.presence.w)?p.presence.w:0))+1});if(ich.bereit&&ich.ri!=richt())senden({ri:richt()})},bereit:()=>{senden({bereit:ich.bereit?0:1,ri:richt(),au:ich.car<0?null:aussehen(ich.car)});ablauf()},verlasse:()=>senden({car:-1,bereit:0})}}
