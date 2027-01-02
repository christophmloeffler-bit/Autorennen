// Gemeinsame Bestenliste ohne Konto: Jedes Gerät führt seine eigene Liste. Sind Geräte für ein Rennen verbunden, gleichen sie ihre Listen ab.
// Ein Eintrag: {i Kennung, r Fassung, s Strecke, a Auto, n Name, t Zeit in ms (0: gelöscht), d Datum in Minuten seit 1970 (0: unbekannt), b Bedingungen}
// Alles Empfangene wird geprüft und nie als HTML eingesetzt.
export const STRECKEN=[['land','Nach Merkenfritz'],['landr','Nach Ranstadt'],['nuerburgring','Nürburgring'],['monaco','Monaco'],['monza','Monza']],B={regen:1,winter:2,nacht:4,glatt:8,verkehr:16,schule:32,ausbau:64,begleitet:128,bremse:256},HL=B.schule|B.begleitet|B.bremse;
const AUTO=['Felix','Robin','Claus','Yvi','O.C.','Anna','Tina','Pati'],FARBE=['#15171a','#a4f51e','#c9d0d8','#ff1f2b','#2f6bff','#17a08c','#ff7a9a','#a56bff'];
// Schneller als das kann niemand gefahren sein, langsamer lohnt sich nicht
const MIN=[2e5,2e5,6e4,45e3,6e4],MAX=36e5,ORT='robin-bestenliste',MEIN='robin-bestenliste-mein',WER='robin-bestenliste-namen',ZEHN=10;
const ganz=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,minuten=()=>Date.now()/6e4|0,hole=(k,l)=>{try{return JSON.parse(localStorage.getItem(k))??l}catch(e){return l}},setze=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
export const name=t=>String(t??'').normalize('NFC').replace(/[^\p{L}\p{N} .'’-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14).trim();
export const zeit=t=>{t=Math.round(t/100);return`${t/600|0}:${String((t%600)/10|0).padStart(2,'0')},${t%10}`};
const flach=e=>[e.i,e.r,e.s,e.a,e.n,e.t,e.d,e.b];
function pruefe(q){if(!Array.isArray(q)||q.length!=8)return null;const[i,r,s,a,n,t,d,b]=q;
 if(typeof i!='string'||!/^[a-z0-9]{8}$/.test(i)||!ganz(r,1,9999)||!ganz(s,0,4)||!ganz(a,0,7)||typeof n!='string'||n.length>40||!(t===0||ganz(t,MIN[s],MAX))||!(d===0||ganz(d,29e6,minuten()+2880))||!ganz(b,0,511))return null;
 const m=name(n);return m?{i,r,s,a,n:m,t,d,b}:null}
let L=new Map(),mein=new Set(),frisch=new Set(),namen={},soll=false;const horcher=new Set();
// Gleicher Name, gleiches Auto, gleiche Fahrhilfe: davon zählt nur die beste Zeit
const wer=e=>[e.s,e.a,e.b&HL,e.b&B.ausbau?1:0,e.n.toLowerCase()].join('|'),folge=(a,b)=>a.t-b.t||(a.i<b.i?-1:1);
const ordne=()=>{const alle=[...L.values()].sort(folge),n={},je={};let tot=0;L=new Map();
 for(const e of alle){if(!e.t){if(tot++<150)L.set(e.i,e);continue}const w=wer(e);n[w]=(n[w]||0)+1;je[e.s]=(je[e.s]||0)+1;if(frisch.has(e.i)||n[w]<=2&&je[e.s]<=60)L.set(e.i,e)}
 mein=new Set([...mein].filter(i=>L.has(i)))};
const sichere=()=>{ordne();setze(ORT,[...L.values()].map(flach));setze(MEIN,[...mein]);horcher.forEach(h=>h())};
{const l=hole(ORT,null);if(Array.isArray(l))for(const q of l.slice(0,600)){const e=pruefe(q);if(e)L.set(e.i,e)}const m=hole(MEIN,[]);if(Array.isArray(m))mein=new Set(m.filter(i=>L.has(i)));const w=hole(WER,{});if(w&&typeof w=='object')for(let a=0;a<8;a++)if(name(w[a]))namen[a]=name(w[a]);
 // Beim ersten Mal: bisherige Bestzeiten dieses Geräts übernehmen
 if(!Array.isArray(l)){try{const O=[['-land3',0],['-land3-rueck',1],['',2],['-monaco',3],['-monza',4]];for(const[o,s]of O)for(const[w,b]of[['',0],['-nass',B.regen|B.glatt],['-schnee',B.winter|B.glatt]])for(const[v,c]of[['',0],['-verkehr',B.verkehr]])for(let a=0;a<8;a++){const t=Math.round(+localStorage.getItem('robin-bestzeit'+o+w+v+(a?'-'+a:''))*1000);if(t>=MIN[s]&&t<=MAX){const e={i:kennung(),r:1,s,a,n:name(AUTO[a]),t,d:0,b:b|c};L.set(e.i,e);mein.add(e.i)}}}catch(e){}sichere()}}
function kennung(){return[...crypto.getRandomValues(new Uint8Array(8))].map(b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('')}
export const liste=s=>{const da=new Set();return[...L.values()].filter(e=>e.t&&e.s==s).sort(folge).filter(e=>{const w=wer(e);return da.has(w)?false:da.add(w)})};
export const platz=i=>{const e=L.get(i);return e?liste(e.s).findIndex(q=>q.i==i)+1:0};
export const horche=h=>horcher.add(h);
// Neues Rennen: Die Zeiten des letzten gelten nicht mehr als neu
export const neuesRennen=()=>{frisch=new Set()};
// Zeit eines Autos aus dem laufenden Rennen. id: Eintrag desselben Autos aus demselben Rennen, der bei einer besseren Zeit mitwächst
export function melde({s,a,t,b,id}){t=Math.round(t*1000);if(!ganz(t,MIN[s],MAX))return id;const vor=L.get(id);if(vor&&vor.t&&vor.t<=t)return id;
 const e=vor?{...vor,r:vor.r+1,t,b,d:minuten()}:{i:kennung(),r:1,s,a,n:namen[a]||name(AUTO[a]),t,d:minuten(),b};L.set(e.i,e);mein.add(e.i);frisch.add(e.i);soll=true;sichere();return e.i}
const aendere=(i,p)=>{const e=L.get(i);if(!e||!mein.has(i))return;L.set(i,{...e,...p,r:e.r+1});soll=true;sichere()};
export const tauf=(i,n)=>{n=name(n);const e=L.get(i);if(!n||!e)return false;namen[e.a]=n;setze(WER,namen);if(n!=e.n)aendere(i,{n});return true},loesche=i=>{frisch.delete(i);aendere(i,{t:0})};
// Fremde Einträge aufnehmen: Bei gleicher Kennung gilt die neuere Fassung. Gibt zurück, wie viele Zeiten neu sind
export function nimm(l){if(!Array.isArray(l))return 0;let n=0,neu=0;for(const q of l.slice(0,200)){const e=pruefe(q);if(!e)continue;const v=L.get(e.i);if(v&&(v.r>e.r||v.r==e.r&&JSON.stringify(flach(v))>=JSON.stringify(flach(e))))continue;const w=e.t&&liste(e.s).slice(0,60);L.set(e.i,e);n++;if(!v&&e.t&&(w.length<60||w[59].t>e.t)&&!w.some(q=>wer(q)==wer(e)&&q.t<=e.t))neu++}if(n)sichere();return neu}
// Zum Verschicken: die besten zwölf je Strecke und die letzten Löschungen
const auswahl=(n,weg)=>[...STRECKEN.flatMap((_,s)=>liste(s).slice(0,n)),...weg?[...L.values()].filter(e=>!e.t).slice(-40):[]].map(flach);
const pakete=()=>{const P=[];let p=[],n=0;for(const q of auswahl(12,true)){const m=JSON.stringify(q).length+1;if(n+m>1500){P.push(p);p=[];n=0}p.push(q);n+=m}if(p.length)P.push(p);return P};
// ---- Abgleich über die Verbindung des Rennens. Nie während der Fahrt, damit nichts stockt
const an=new WeakSet(),ruhe=()=>{const k=document.body.classList;return!k.contains('fahrt')||k.contains('ehr')};
export function abgleich(d,darf=ruhe){if(!d||an.has(d))return;an.add(d);let da='',P=[],k=0,nr=0,frei=false;const gesehen=new Map();
 d.onPeers(c=>{const F=c.peers.filter(p=>!p.sameTab&&p.kind!='agent'),j=F.map(p=>p.peer).sort().join();if(j!=da){if(j&&F.some(p=>!da.split(',').includes(p.peer)))soll=true;da=j}
  for(const p of F){const q=p.presence?.bl;if(Array.isArray(q)&&typeof q[0]=='number'&&gesehen.get(p.peer)!==q[0]){gesehen.set(p.peer,q[0]);nimm(q[1])}}},()=>{});
 d.onListe?.(nimm);
 setInterval(()=>{if(!da||!darf()){if(frei){frei=false;d.presence({bl:null}).catch?.(()=>{})}return}
  if(soll){soll=false;P=pakete();k=0;if(d.liste){P.forEach(p=>d.liste(p));P=[]}}
  // Ohne eigenen Weg für die Liste: ein Paket nach dem anderen über den Live-Raum, zweimal rundherum
  if(k<P.length*2){frei=true;d.presence({bl:[++nr+Math.random(),P[k++%P.length]]}).catch?.(()=>{})}else if(frei){frei=false;d.presence({bl:null}).catch?.(()=>{})}},900)}
// ---- Als Link verschicken
const packe=async(b,S)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
export async function link(){let b=new TextEncoder().encode(JSON.stringify(auswahl(ZEHN))),k='j';if(window.CompressionStream)try{b=await packe(b,CompressionStream);k='z'}catch(e){}return'#liste='+k+btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
export async function ausLink(h){const m=/^#liste=([jz])([A-Za-z0-9_-]{2,20000})$/.exec(h);if(!m)return-1;try{let b=Uint8Array.from(atob(m[2].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));if(m[1]=='z')b=await packe(b,DecompressionStream);if(b.length>1e5)return-1;return nimm(JSON.parse(new TextDecoder().decode(b)))}catch(e){return-1}}
// ---- Anzeige. o: {knopf Öffner, strecke Nummer, neu: nach dem Rennen, senden: Link verschicken oder nichts}
export function fenster({senden=null}={}){const $=i=>document.getElementById(i),el=(t,k,x)=>{const e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e};let s=0,von=null,offen=null,reihe=[];
 const F=$('best'),T=$('b-tab'),W=e=>[[B.winter,'Winter'],[B.regen,'Regen'],[B.nacht,'Nacht'],[B.glatt,'rutschig'],[B.verkehr,'Verkehr']].filter(q=>e.b&q[0]).map(q=>q[1]).join(', '),tag=d=>d?new Date(d*6e4).toLocaleDateString('de-DE',{day:'numeric',month:'numeric',year:'numeric'}):'';
 const K=STRECKEN.map((q,i)=>{const b=el('button','',q[1]);b.onclick=()=>{s=i;offen=null;male();$('b-text').scrollTop=0};$('b-str').append(b);return b});
 const zeile=(e,p)=>{const z=el('li',frisch.has(e.i)?'neu':''),m=el('div'),n=el('b','',e.n),u=el('span'),f=el('i');f.style.background=FARBE[e.a];u.append(f,[AUTO[e.a]=='O.C.'?'O.C.s Auto':'Auto '+AUTO[e.a],e.b&B.schule?'mit Fahrschüler':e.b&B.begleitet?'begleitet':e.b&B.bremse?'mit Bremshilfe':'',e.b&B.ausbau?'mit Ausbau':'',W(e),tag(e.d)].filter(Boolean).join(' · '));m.append(n,u);z.append(el('span','pl',p),m,el('span','ze',zeit(e.t)));
  if(mein.has(e.i)){const b=el('button','ae',offen==e.i?'Zu':'Name');b.setAttribute('aria-label',`Eintrag von ${e.n} ändern`);b.onclick=()=>{offen=offen==e.i?null:e.i;male();if(offen)T.querySelector('input')?.focus()};z.append(b)}
  if(offen==e.i){const d=el('div','ein'),i=el('input'),ok=el('button','ok','Speichern'),w=el('button','','Löschen');i.value=e.n;i.maxLength=14;i.setAttribute('aria-label','Name');i.autocomplete='off';i.spellcheck=false;i.onfocus=()=>i.select();ok.onclick=()=>{const gut=tauf(e.i,i.value);reihe=reihe.filter(q=>q!=e.i);offen=gut?reihe.find(q=>L.get(q)?.t)||null:e.i;male();const w=T.querySelector('input');if(w){w.focus();w.closest('li').scrollIntoView({block:'nearest'})}else $('b-sag').hidden=true};
   w.onclick=()=>{if(w.dataset.j){offen=null;loesche(e.i);male()}else{w.dataset.j=1;w.textContent='Wirklich?'}};d.append(i,ok,w);z.append(d)}return z};
 const male=()=>{const a=liste(s);K.forEach((b,i)=>b.setAttribute('aria-pressed',i==s));$('b-was').textContent=s<2?'Zeit für die ganze Strecke':'Schnellste Runde';
  // Eine neue Zeit steht immer da, auch wenn unter demselben Namen schon eine bessere eingetragen ist: Vielleicht saß ja jemand anders am Steuer
  T.replaceChildren(...a.map((e,k)=>k<ZEHN||frisch.has(e.i)?zeile(e,k+1):null).filter(Boolean),...[...frisch].map(i=>L.get(i)).filter(e=>e?.t&&e.s==s&&!a.includes(e)).map(e=>zeile(e,'–')));$('b-leer').hidden=!!a.length};
 const zu=()=>{F.hidden=true;offen=null;von?.focus?.({preventScroll:true})};
 $('b-zu').onclick=zu;F.onclick=e=>{if(e.target==F)zu()};
 // Solange die Liste offen ist, gehören die Tasten ihr und nicht dem Spiel
 addEventListener('keydown',e=>{if(F.hidden)return;e.stopImmediatePropagation();if(e.key=='Escape'){e.preventDefault();zu()}else if(e.key=='Enter'&&e.target.tagName=='INPUT'&&F.contains(e.target)){e.preventDefault();F.querySelector('.ok')?.click()}else if(!F.contains(e.target))e.preventDefault()},true);
 horche(()=>{if(!F.hidden&&!(offen&&F.contains(document.activeElement)&&document.activeElement.tagName=='INPUT'))male()});
 const T_=$('b-teil');T_.hidden=!senden;if(senden)T_.onclick=()=>senden(T_);
 return{auf(o={}){von=o.von||document.activeElement;if(o.strecke!=null)s=o.strecke;$('b-sag').textContent=o.text||'';$('b-sag').hidden=!o.text;offen=null;reihe=[];
   if(o.neu){const l=[...frisch].filter(i=>mein.has(i)&&L.get(i)?.t).sort((a,b)=>(platz(a)||999)-(platz(b)||999));if(l.length){reihe=l;offen=l[0];s=L.get(l[0]).s;$('b-sag').textContent=l.length>1?'Wer ist gefahren? Tippt bei jeder neuen Zeit den Namen ein.':'Wer ist gefahren? Hier kannst du den Namen eintragen.';$('b-sag').hidden=false}}
   male();F.hidden=false;const n=T.querySelector('.neu');n?n.scrollIntoView({block:'nearest'}):$('b-text').scrollTop=0;if(!matchMedia('(pointer:coarse)').matches&&offen)T.querySelector('input')?.focus();else $('b-zu').focus({preventScroll:true})},zu,male}}
