// Verbindet bis zu fünf Geräte direkt miteinander (WebRTC über PeerJS). Wer das Rennen eröffnet, reicht die Daten weiter.
const VOR='robins-auto-fuer-felix-',ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',MAX=4,STILL=25000,STILL_G=9000;
const neuerCode=()=>[...crypto.getRandomValues(new Uint8Array(6))].map(b=>ABC[b%ABC.length]).join('');
export const saeubere=t=>String(t).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
let ende=false,P={},alle=new Map(),H=[],V=[],B=[],peer=null,chef=null,gaeste=new Map(),ich='',offen=false,schmutzig=false,uhr=0,versuch=0,zuletzt=0;
export const renn={code:'',text:'',laeuft:false,gastgeber:false,wechsel:()=>{}};
const eintrag=(id,pr)=>({peer:id,sameTab:id==ich,isMe:id==ich,kind:'viewer',presence:Object.freeze({...pr}),updatedAt:Date.now()});
const feuer=()=>{const peers=[...alle.values()];H.forEach(h=>h({peers}))};
const lage=v=>{offen=v;V.forEach(h=>h(v));renn.wechsel()};
const sag=t=>{renn.text=t;renn.wechsel()};
const ok=x=>x&&typeof x=='object'&&!Array.isArray(x)&&JSON.stringify(x).length<4000;
// Teile der Bestenliste, geprüft werden sie in liste.js
const okL=l=>Array.isArray(l)&&l.length<=100&&JSON.stringify(l).length<4000;
const raus=(c,m)=>{if(c?.open)try{c.send(m)}catch(e){}};
const stau=c=>(c?.dataChannel?.bufferedAmount||0)>16000;
const anAlle=(m,ausser)=>gaeste.forEach((g,id)=>id!=ausser&&raus(g.c,m));
// Schneller Weg fürs Lenken und für die Autos im Rennen: eigener Kanal ohne Wiederholung. Ein verlorenes Paket hält so nie die folgenden auf.
let D=[],ZU=[];const fl=(c,t)=>{const d=c?.flott;if(d?.readyState=='open'&&d.bufferedAmount<4000)try{d.send(t)}catch(e){}},
 schnell=(c,t)=>{if(t.length>1500)return;let z;try{z=JSON.parse(t.slice(1))}catch(e){return}if(!z||typeof z!='object')return;let id;if(renn.gastgeber){const g=gaeste.get(c.peer);if(!g||g.c!=c)return;g.t=Date.now();id=c.peer;const w='S'+JSON.stringify({i:id,s:z.s,e:z.e});gaeste.forEach((q,k)=>k!=id&&fl(q.c,w))}else{if(c!=chef||typeof z.i!='string'||z.i==ich)return;zuletzt=Date.now();id=z.i}ZU.forEach(h=>h(id,z))};
const flott=c=>{try{const d=c.peerConnection.createDataChannel('flott',{negotiated:true,id:90,ordered:false,maxRetransmits:0});d.onmessage=e=>{if(typeof e.data!='string')return;if(e.data[0]=='S'){schnell(c,e.data);return}if(e.data.length>200)return;let a;try{a=JSON.parse(e.data)}catch(x){return}if(!Array.isArray(a)||a.length>12||!a.every(v=>typeof v=='number'&&isFinite(v)))return;const g=gaeste.get(c.peer);if(!g||g.c!=c)return;g.t=Date.now();D.forEach(h=>h(c.peer,a))};c.flott=d}catch(e){}};
export function trenne(text=''){versuch++;ende=false;clearInterval(uhr);const weiter=renn.gastgeber&&gaeste.size;if(weiter)anAlle({k:'aus'});const p=peer;peer=chef=null;gaeste.clear();alle.clear();ich='';renn.code='';renn.laeuft=renn.gastgeber=false;renn.text=text;const zu=()=>{try{p?.destroy()}catch(e){}};/* kurz warten, damit die Abmeldung noch ankommt */weiter?setTimeout(zu,250):zu();lage(false);feuer()}
addEventListener('pagehide',()=>{if(renn.gastgeber)anAlle({k:'aus'})});
// SID: bleibt bei einem neuen Verbindungsversuch gleich, daran erkennt der Gastgeber ein zurückgekehrtes Gerät
const SID=neuerCode()+neuerCode();
function takt(){clearInterval(uhr);let n=0,pz=0,vor=Date.now(),puls_=0;uhr=setInterval(()=>{const j=Date.now(),puls=j-puls_>=1000;++n;if(puls)puls_=j;
  // War dieses Gerät selbst eingeschlafen, dürfen die anderen nicht als verschwunden gelten
  if(j-vor>4000){gaeste.forEach(g=>{g.t=j});zuletzt=j;try{if(peer&&!peer.destroyed&&peer.disconnected)peer.reconnect()}catch(e){}}vor=j;
  if(renn.gastgeber&&puls&&++pz%5==0)try{if(peer&&!peer.destroyed&&peer.disconnected)peer.reconnect()}catch(e){}
  if(schmutzig||puls){schmutzig=false;const m={k:'p',id:ich,pr:P};
   // Staut es sich auf dem sicheren Weg, wartet der neue Stand, statt sich hinten anzustellen
   if(renn.gastgeber)gaeste.forEach(g=>{if(stau(g.c))schmutzig=true;else raus(g.c,m)});else if(stau(chef))schmutzig=true;else raus(chef,m)}
  if(!puls)return;const t=Date.now();
  if(renn.gastgeber)gaeste.forEach((g,id)=>{if(t-g.t>STILL)weg(id)});
  else if(offen&&t-zuletzt>STILL_G)wieder()},33)}
// Verbindung zum Gastgeber verloren: eine Weile selbst wieder anklopfen, mit demselben Code. Das Rennen läuft derweil weiter
function wieder(){const code=renn.code,bis=Date.now()+40000,v=++versuch;clearInterval(uhr);const alt=peer;peer=chef=null;alle.clear();ich='';lage(false);try{alt?.destroy()}catch(e){}renn.laeuft=true;sag('Verbindung unterbrochen. Ich versuche es weiter …');feuer();
 const los=async()=>{if(v!=versuch)return;if(Date.now()>bis){trenne('Die Verbindung zum Gastgeber ist abgerissen. Tritt noch einmal bei, oder lass dir einen neuen Code geben.');return}
  let p=null,fertig=false;const nochmal=()=>{if(fertig)return;fertig=true;if(v!=versuch)return;peer=null;try{p?.destroy()}catch(e){}setTimeout(los,1500)};
  try{p=await neu()}catch(e){nochmal();return}if(v!=versuch){p.destroy();return}peer=p;setTimeout(()=>{if(!offen)nochmal()},9000);p.on('error',()=>{if(!offen)nochmal()});
  p.on('open',id=>{if(v!=versuch||fertig)return;verbinde(p,id,code,v,()=>{fertig=true})})};los()}
function weg(id){const g=gaeste.get(id);if(!g)return;gaeste.delete(id);alle.delete(id);try{g.c.close()}catch(e){}anAlle({k:'w',id});feuer()}
const PEER=()=>window.Peer?Promise.resolve():new Promise((j,n)=>{const s=document.createElement('script');s.src='peerjs.js';s.onload=j;s.onerror=()=>n(Error('peerjs.js fehlt'));document.head.append(s)});
const neu=async id=>{await PEER();const o=window.RAUM_TEST||{};return id?new Peer(id,o):new Peer(o)};
const FEHLT='Der Vermittlungsdienst ist gerade nicht erreichbar. Prüft die Internetverbindung und versucht es noch einmal.';
function bereit(id,gast){ich=id;alle.set(id,eintrag(id,P));renn.gastgeber=!gast;renn.laeuft=false;renn.text='';takt();lage(true);feuer()}
export async function eroeffne(mal=0){trenne();const v=versuch,code=neuerCode();renn.laeuft=true;sag('Rennen wird eröffnet …');
 let p;try{p=await neu(VOR+code)}catch(e){if(v==versuch)trenne(FEHLT);return}
 if(v!=versuch){p.destroy();return}peer=p;
 p.on('open',id=>{if(v!=versuch||offen)return;renn.code=code;bereit(id,false)});
 p.on('disconnected',()=>setTimeout(()=>{if(v==versuch&&offen&&!p.destroyed&&p.disconnected)p.reconnect()},3000));
 p.on('error',e=>{if(v!=versuch||offen)return;if(e.type=='unavailable-id'&&mal<4)eroeffne(mal+1);else trenne(FEHLT)});
 p.on('connection',c=>{c.on('open',()=>{// Dasselbe Gerät mit neuer Verbindung: die alte sofort vergessen, sonst wäre sein Auto noch belegt
   if(v!=versuch)return;const sid=c.metadata?.sid;if(typeof sid=='string')gaeste.forEach((q,id)=>{if(id!=c.peer&&q.sid===sid)weg(id)});if(gaeste.size>=MAX){raus(c,{k:'voll'});setTimeout(()=>c.close(),500);return}
   gaeste.set(c.peer,{c,t:Date.now(),sid});flott(c);alle.set(c.peer,eintrag(c.peer,{}));alle.forEach((e,id)=>id!=c.peer&&raus(c,{k:'p',id,pr:e.presence}));feuer()});
  // Die Kennung kommt immer aus der Verbindung, nie aus der Nachricht
  c.on('data',m=>{const g=gaeste.get(c.peer);if(!g||g.c!=c||!m)return;if(m.k=='l'){if(okL(m.l)){g.t=Date.now();anAlle({k:'l',l:m.l},c.peer);B.forEach(h=>h(m.l))}return}if(m.k!='p'||!ok(m.pr))return;g.t=Date.now();alle.set(c.peer,eintrag(c.peer,m.pr));anAlle({k:'p',id:c.peer,pr:m.pr},c.peer);feuer()});
  c.on('close',()=>{if(gaeste.get(c.peer)?.c==c)weg(c.peer)})})}
export async function beitreten(roh){const code=saeubere(roh);trenne();if(code.length!=6){sag('Der Renncode hat 6 Zeichen.');return}
 const v=versuch;renn.laeuft=true;sag('Verbinde mit dem Rennen …');
 let p;try{p=await neu()}catch(e){if(v==versuch)trenne(FEHLT);return}
 if(v!=versuch){p.destroy();return}peer=p;
 setTimeout(()=>{if(v==versuch&&!offen)trenne('Die Geräte finden nicht zueinander. Nehmt am besten alle dasselbe WLAN und versucht es noch einmal.')},20000);
 p.on('error',e=>{if(v!=versuch||offen)return;trenne(e.type=='peer-unavailable'?'Zu diesem Code gibt es kein offenes Rennen. Stimmt der Code, und ist das Spiel beim Gastgeber noch offen?':FEHLT)});
 p.on('open',id=>{if(v!=versuch||chef)return;verbinde(p,id,code,v,()=>{})})}
function verbinde(p,id,code,v,da){{const c=chef=p.connect(VOR+code,{reliable:true,serialization:'json',metadata:{sid:SID}});
  c.on('open',()=>{if(v!=versuch||chef!=c)return;da();zuletzt=Date.now();flott(c);renn.code=code;schmutzig=true;bereit(id,true)});
  c.on('data',m=>{if(v!=versuch||chef!=c||!m)return;zuletzt=Date.now();if(m.k=='aus'){ende=true;return}if(m.k=='voll'){trenne('Dieses Rennen ist schon voll.');return}if(m.k=='l'){if(okL(m.l))B.forEach(h=>h(m.l));return}
   if(typeof m.id!='string'||m.id==ich)return;if(m.k=='w')alle.delete(m.id);else if(m.k=='p'&&ok(m.pr)&&(alle.has(m.id)||alle.size<=MAX))alle.set(m.id,eintrag(m.id,m.pr));else return;feuer()});
  c.on('close',()=>{if(v==versuch&&chef==c&&offen)ende?trenne('Der Gastgeber hat das Rennen verlassen.'):wieder()})}}
export const raum={peers:()=>[...alle.values()],
 presence(q){P={...P};for(const k in q)q[k]===null?delete P[k]:P[k]=q[k];if(ich){alle.set(ich,eintrag(ich,P));schmutzig=true;setTimeout(feuer)}return Promise.resolve()},
 onPeers(h){H.push(h);setTimeout(feuer)},onDirekt(h){D.push(h)},
 // Stand der Autos im Rennen: geht auch mal verloren, hält aber nichts auf
 onZustand(h){ZU.push(h)},zustand(z){if(!offen)return;const t='S'+JSON.stringify({i:ich,s:z.s,e:z.e});renn.gastgeber?gaeste.forEach(g=>fl(g.c,t)):fl(chef,t)},
 // Bestenliste: eigener Weg, nur außerhalb des Rennens benutzt
 onListe(h){B.push(h)},liste(l){const m={k:'l',l};renn.gastgeber?anAlle(m):raus(chef,m)},
 // Nur vom Gast zum Gastgeber. false: Kanal nicht da, dann geht es über den Live-Raum
 direkt(a){const d=chef?.flott;if(!offen||d?.readyState!='open')return false;if(d.bufferedAmount<600)try{d.send(JSON.stringify(a))}catch(e){return false}return true},onConnection(h){V.push(h);setTimeout(()=>h(offen))}};
