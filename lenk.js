// Lenken durch Drehen des Handys, Gas und Bremse als Daumenpedale.
// Liefert nur Eingabewerte. Das Fahrverhalten steckt unverändert in physik.js.
const kl=(v,a,b)=>Math.min(b,Math.max(a,v)),G=Math.PI/180;
export function lenkung(){
 const $=id=>document.getElementById(id),grob=matchMedia('(pointer:coarse)').matches,DO=window.DeviceOrientationEvent,ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const L={moeglich:grob&&!!DO,an:false,auto:false,voll:32,null:0,winkel:0,fahrt:null};
 let hoert=false,daten=false,roh=0,letzte=0,frei=null,wach=null,vollbild=false,zitt=0;
 try{const o=JSON.parse(localStorage.getItem('robin-lenkung')||'{}');L.an=!!o.an&&L.moeglich;L.auto=!!o.auto;if(o.voll>=16&&o.voll<=48)L.voll=o.voll;if(Math.abs(o.null)<=25)L.null=o.null}catch(e){}
 const merke=()=>{try{localStorage.setItem('robin-lenkung',JSON.stringify({an:L.an,auto:L.auto,voll:L.voll,null:L.null}))}catch(e){}};
 // Drehung des Bildschirms gegenüber der Senkrechten, in Grad, links positiv.
 // Gerechnet wird mit der Schwerkraft, nicht mit dem Kompass: Es gibt kein Wegdriften.
 const schirm=()=>typeof window.orientation=='number'?window.orientation:screen.orientation?.angle||0;
 const lage=e=>{if(e.beta==null||e.gamma==null)return;const b=e.beta*G,g=e.gamma*G,x=-Math.cos(b)*Math.sin(g),y=Math.sin(b),z=Math.cos(b)*Math.cos(g),a=schirm()*G,c=Math.cos(a),s=Math.sin(a),
   ux=x*c-y*s,uy=x*s+y*c;roh=Math.atan2(ux,Math.hypot(uy,.6*z))/G;
   const t=performance.now(),k=daten?1-Math.exp(-Math.min(200,t-letzte)/45):1;letzte=t;L.winkel+=(roh-L.winkel)*k;if(!daten){daten=true;zeige()}if(!$('lenk').hidden)rad()};
 const zurueck=t=>{L.an=false;merke();hoere(false);zeige(t);L.fahrt?.()};
 const hoere=a=>{if(a==hoert)return;hoert=a;daten=false;(a?addEventListener:removeEventListener)('deviceorientation',lage)};
 // iPhones fragen einmal nach. Das geht nur direkt nach einem Fingertipp.
 let fragt=false;const starte=async()=>{if(hoert||fragt)return;fragt=true;try{await los()}finally{fragt=false}},los=async()=>{
  if(DO.requestPermission&&frei!==true){let r='denied';try{r=await DO.requestPermission()}catch(e){r='zu'}
   if(r!='granted'){zurueck(r=='zu'?'Diese Seite darf die Bewegungssensoren hier nicht benutzen. Es bleibt bei den Tasten.':'Ohne Erlaubnis für die Bewegungssensoren geht es nicht. Lade die Seite neu, wenn du es noch einmal versuchen möchtest.');return}frei=true}
  if(!L.an)return;hoere(true);zeige();setTimeout(()=>{if(L.an&&hoert&&!daten)zurueck('Von diesem Gerät kommen hier keine Bewegungsdaten an. Es bleibt bei den Tasten.')},2500)};
 // Android: Vollbild im Querformat festhalten, damit das Bild beim Lenken nicht umspringt. Wo das nicht geht, bleibt alles wie es ist.
 const quer=async()=>{const d=document.documentElement;if(!screen.orientation?.lock||!d.requestFullscreen||/iP(hone|ad|od)/.test(navigator.userAgent))return;try{if(!document.fullscreenElement){await d.requestFullscreen({navigationUI:'hide'});vollbild=true}await screen.orientation.lock('landscape')}catch(e){}};
 const wachbleiben=async a=>{try{if(a&&!wach&&navigator.wakeLock){wach=await navigator.wakeLock.request('screen');wach.onrelease=()=>{wach=null}}else if(!a){await wach?.release();wach=null}}catch(e){}};
 addEventListener('click',e=>{if(!L.an)return;if(e.target.closest?.('button:not(#k-tast)'))starte();if(e.target.closest?.('.probe,#w-los,#f-auto,#f-auto2,#f-weiter'))quer()},true);
 const hoch=()=>innerHeight>innerWidth;
 const rad=()=>{$('k-rad').style.transform=`rotate(${(-(L.winkel-L.null)).toFixed(1)}deg)`};
 const zeige=t=>{$('k-tast').setAttribute('aria-pressed',!L.an);$('k-dreh').setAttribute('aria-pressed',L.an);$('k-mehr').hidden=!L.an;$('k-daumen').setAttribute('aria-pressed',!L.auto);$('k-auto').setAttribute('aria-pressed',L.auto);$('k-emp').value=64-L.voll;rad();
  $('k-text').textContent=typeof t=='string'?t:!L.an?'Lenken, Gas und Bremse mit den Tasten auf dem Bildschirm.':!daten?'Warte auf die Bewegungssensoren …':hoch()?'Drehe das Handy ins Querformat und halte es wie ein Lenkrad.':'Halte das Handy quer wie ein Lenkrad. Das Rad hier dreht sich mit.'};
 addEventListener('resize',()=>{if(!$('lenk').hidden&&L.an)zeige()});
 const auf=()=>{zeige();$('lenk').hidden=false;$('k-zu').focus()};
 document.querySelectorAll('[data-lenk]').forEach(b=>{if(L.moeglich)b.style.display='';b.onclick=auf});
 $('k-tast').onclick=()=>{L.an=false;merke();hoere(false);zeige();L.fahrt?.()};
 $('k-dreh').onclick=()=>{L.an=true;merke();zeige();starte();L.fahrt?.()};
 $('k-null').onclick=()=>{if(!daten)return;if(Math.abs(L.winkel)>25){zeige('Das ist zu schräg. Halte das Handy ungefähr gerade und tippe noch einmal.');return}L.null=L.winkel;merke();zeige('Gemerkt. So herum ist jetzt geradeaus.')};
 $('k-emp').oninput=e=>{L.voll=64-e.target.value;merke()};
 $('k-daumen').onclick=()=>{L.auto=false;merke();zeige();L.fahrt?.()};$('k-auto').onclick=()=>{L.auto=true;merke();zeige();L.fahrt?.()};
 $('k-zu').onclick=()=>{$('lenk').hidden=true};
 // Lenkwert -1..1, links positiv, mit kleiner Ruhezone in der Mitte
 L.st=()=>{if(!daten)return 0;const d=L.winkel-L.null;return Math.sign(d)*Math.pow(kl((Math.abs(d)-1.5)/(L.voll-1.5),0,1),1.2)};
 L.quer=()=>!hoch();
 L.rennen=a=>{wachbleiben(a);if(!a&&vollbild){vollbild=false;try{screen.orientation.unlock()}catch(e){}if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}};
 // Kurzes Vibrieren am Fahrbahnrand (iPhones können das im Browser nicht)
 L.rand=(c,wl,wr,dt)=>{zitt-=dt;if(ruhig||!navigator.vibrate||zitt>0||Math.abs(c.v)<4)return;const u=Math.max(c.e-wl,-c.e-wr);if(c.gras){navigator.vibrate(45);zitt=.16}else if(u>-.3){navigator.vibrate(18);zitt=.11}};
 // Pedal: je höher der Daumen, desto stärker
 L.pedal=(b,setze)=>{const w=e=>{const r=b.getBoundingClientRect(),q=kl(.25+.75*((r.bottom-e.clientY)/r.height)/.8,.25,1);b.style.setProperty('--w',q);setze(q)};let an=false;
  b.onpointerdown=e=>{e.preventDefault();an=true;try{b.setPointerCapture(e.pointerId)}catch(x){}b.classList.add('an');w(e)};b.onpointermove=e=>{if(an)w(e)};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if(!an)return;an=false;b.classList.remove('an');b.style.setProperty('--w',0);setze(0)};b.oncontextmenu=e=>e.preventDefault()};
 return L}
