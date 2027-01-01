// Lenken durch Drehen des Handys, Gas und Bremse als Daumenpedale.
// Liefert nur Eingabewerte. Das Fahrverhalten steckt unverändert in physik.js.
const kl=(v,a,b)=>Math.min(b,Math.max(a,v)),G=Math.PI/180;
export function lenkung(){
 const $=id=>document.getElementById(id),grob=matchMedia('(pointer:coarse)').matches,DO=window.DeviceOrientationEvent,ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const L={moeglich:grob&&!!DO,an:false,auto:false,voll:22,reakt:1,helf:2,gross:false,null:0,winkel:0,fahrt:null};
 const APP=['fullscreen','standalone'].some(m=>matchMedia(`(display-mode: ${m})`).matches)&&!document.fullscreenElement,GEHT=!APP&&!!screen.orientation?.lock&&!!document.documentElement.requestFullscreen&&document.fullscreenEnabled&&!/iP(hone|ad|od)/.test(navigator.userAgent);
 let hoert=false,daten=false,roh=0,letzte=0,frei=null,wach=null,vollbild=false,zitt=0;
 try{const o=JSON.parse(localStorage.getItem('robin-lenkung')||'{}');L.an=!!o.an&&L.moeglich;L.auto=!!o.auto;L.gross=!!o.gross;if(o.voll>=10&&o.voll<=48&&(o.v>1||o.voll!=32))L.voll=o.voll;if([0,1,2].includes(o.reakt))L.reakt=o.reakt;if([0,1,2].includes(o.helf))L.helf=o.helf;if(Math.abs(o.null)<=25)L.null=o.null}catch(e){}
 const merke=()=>{try{localStorage.setItem('robin-lenkung',JSON.stringify({v:2,an:L.an,auto:L.auto,gross:L.gross,voll:L.voll,reakt:L.reakt,helf:L.helf,null:L.null}))}catch(e){}};
 // Drehung des Bildschirms gegenüber der Senkrechten, in Grad, links positiv.
 // Gerechnet wird mit der Schwerkraft, nicht mit dem Kompass: Es gibt kein Wegdriften.
 const schirm=()=>typeof window.orientation=='number'?window.orientation:screen.orientation?.angle||0;
 // Bild festhalten: Springt das Handy beim Lenken ins Hochformat, wird die Seite um dasselbe Stück zurückgedreht.
 // Das Bild bleibt so immer quer, auch wo Vollbild und Sperre nicht erlaubt sind oder das Handy fest auf Hochformat steht.
 let faehrt=false,fest=null,dreh=0,kopf=0,css=null;const stil=$('stil'),echt=['innerWidth','innerHeight'].map(k=>{const d=Object.getOwnPropertyDescriptor(window,k);return d?.get&&d.configurable?()=>d.get.call(window):null}),kann=!!(stil&&echt[0]&&echt[1]);
 const tausche=t=>{const w={width:'height',height:'width'};return t.replace(/@media[^{]*\{/g,m=>m.replace(/(min|max)-(width|height)/g,(_,a,b)=>a+'-'+w[b]).replace(/(min|max)-aspect-ratio/g,(_,a)=>(a=='max'?'min':'max')+'-aspect-ratio')).replace(/([\d.])(vw|vh)\b/g,(_,z,e)=>z+(e=='vw'?'vh':'vw'))};
 const halte=()=>{if(!kann)return false;const W=echt[0](),H=echt[1](),a=(schirm()+360)%360;let d=0;
  if(faehrt){if(W>=H)fest=a;else{if(fest==null||(fest-a)%180==0)fest=(a+90)%360;d=(fest-a+360)%360==90?90:-90}}else fest=null;
  const b=document.body.style;if(d){b.position='fixed';b.left=b.top='0';b.width=H+'px';b.height=W+'px';b.transformOrigin='0 0';b.transform=d==90?`translate(${W}px,0) rotate(90deg)`:`translate(0,${H}px) rotate(-90deg)`}
  if(d==dreh)return false;
  if(!d)for(const k of['position','left','top','width','height','transformOrigin','transform'])b[k]='';
  if(!!d!=!!dreh){css??=stil.textContent;stil.textContent=d?tausche(css):css;
   ['innerWidth','innerHeight'].forEach((k,i)=>Object.defineProperty(window,k,{configurable:true,enumerable:true,get:d?echt[1-i]:echt[i]}))}
  dreh=d;return true};
 const neu=()=>{if(halte())dispatchEvent(new Event('resize'))};
 addEventListener('resize',halte,true);const spaeter=()=>{neu();setTimeout(neu,120);setTimeout(neu,500)};addEventListener('orientationchange',spaeter);screen.orientation?.addEventListener?.('change',spaeter);
 // Hält jemand das Handy andersherum quer, dreht sich das Bild einmal um
 const ueberkopf=u=>{const t=performance.now();if(!dreh||u>-.6){kopf=0;return}if(!kopf)kopf=t;else if(t-kopf>600){kopf=0;fest=(fest+180)%360;daten=false;neu()}};
 const lage=e=>{if(e.beta==null||e.gamma==null)return;const b=e.beta*G,g=e.gamma*G,x=-Math.cos(b)*Math.sin(g),y=Math.sin(b),z=Math.cos(b)*Math.cos(g),a=(fest??schirm())*G,c=Math.cos(a),s=Math.sin(a),
   ux=x*c-y*s,uy=x*s+y*c;ueberkopf(uy);roh=Math.atan2(ux,Math.hypot(uy,.6*z))/G;
   const t=performance.now(),k=daten?1-Math.exp(-Math.min(200,t-letzte)/[90,45,12][L.reakt]):1;letzte=t;L.winkel+=(roh-L.winkel)*k;if(!daten){daten=true;zeige()}if(!$('lenk').hidden)rad()};
 const zurueck=t=>{L.an=false;merke();hoere(false);zeige(t);L.fahrt?.()};
 const hoere=a=>{if(a==hoert)return;hoert=a;daten=false;(a?addEventListener:removeEventListener)('deviceorientation',lage)};
 // iPhones fragen einmal nach. Das geht nur direkt nach einem Fingertipp.
 let fragt=false;const starte=async()=>{if(hoert||fragt)return;fragt=true;try{await los()}finally{fragt=false}},los=async()=>{
  if(DO.requestPermission&&frei!==true){let r='denied';try{r=await DO.requestPermission()}catch(e){r='zu'}
   if(r!='granted'){zurueck(r=='zu'?'Diese Seite darf die Bewegungssensoren hier nicht benutzen. Es bleibt bei den Tasten.':'Ohne Erlaubnis für die Bewegungssensoren geht es nicht. Lade die Seite neu, wenn du es noch einmal versuchen möchtest.');return}frei=true}
  if(!L.an)return;hoere(true);zeige();setTimeout(()=>{if(L.an&&hoert&&!daten)zurueck('Von diesem Gerät kommen hier keine Bewegungsdaten an. Es bleibt bei den Tasten.')},2500)};
 // Android: Vollbild im Querformat festhalten, damit das Bild beim Lenken nicht umspringt. Wo das nicht geht, bleibt alles wie es ist.
 let versuche=0;
 // Im Browser nur auf Wunsch: Chrome blendet bei jedem Vollbild eine eigene Meldung mit der Adresse ein, die keine Seite abschalten oder ändern kann.
 // Als App gestartet ist das Bild schon randlos, dort genügt es, das Querformat festzuhalten.
 const quer=async()=>{const d=document.documentElement;if(APP){try{await screen.orientation?.lock?.('landscape');vollbild=true}catch(e){}return}if(!L.gross||!GEHT)return;try{if(!document.fullscreenElement){await d.requestFullscreen({navigationUI:'hide'});vollbild=true}await screen.orientation.lock('landscape')}catch(e){}};
 const wachbleiben=async a=>{try{if(a&&!wach&&navigator.wakeLock){wach=await navigator.wakeLock.request('screen');wach.onrelease=()=>{wach=null}}else if(!a){await wach?.release();wach=null}}catch(e){}};
 addEventListener('click',e=>{if(!L.an)return;if(e.target.closest?.('button:not(#k-tast)'))starte();if(e.target.closest?.('.probe,#w-los,#f-auto,#f-schul,[data-fahr],#f-weiter,[data-quer]'))quer()},true);
 const hoch=()=>innerHeight>innerWidth;
 const rad=()=>{$('k-rad').style.transform=`rotate(${(-(L.winkel-L.null)).toFixed(1)}deg)`;const w=L.st();$('k-balken').style.cssText=`left:${50-Math.max(0,w)*50}%;width:${Math.abs(w)*50}%`};
 const zeige=t=>{$('k-tast').setAttribute('aria-pressed',!L.an);$('k-dreh').setAttribute('aria-pressed',L.an);$('k-mehr').hidden=!L.an;$('k-daumen').setAttribute('aria-pressed',!L.auto);$('k-auto').setAttribute('aria-pressed',L.auto);$('k-emp').value=58-L.voll;$('k-grad').textContent=`Voll eingelenkt bei ${L.voll}° Neigung`;for(const[n,w]of[['reakt',L.reakt],['helf',L.helf]])document.querySelectorAll(`[data-${n}]`).forEach(b=>b.setAttribute('aria-pressed',+b.dataset[n]==w));rad();
  $('k-text').textContent=typeof t=='string'?t:!L.an?'Lenken, Gas und Bremse mit den Tasten auf dem Bildschirm.':!daten?'Warte auf die Bewegungssensoren …':hoch()?'Drehe das Handy ins Querformat und halte es wie ein Lenkrad.':'Halte das Handy quer wie ein Lenkrad. Das Rad hier dreht sich mit.'};
 addEventListener('resize',()=>{if(!$('lenk').hidden&&L.an)zeige()});
 const auf=()=>{zeige();$('lenk').hidden=false;$('k-zu').focus()};
 document.querySelectorAll('[data-lenk]').forEach(b=>{if(L.moeglich)b.style.display='';b.onclick=auf});
 $('k-tast').onclick=()=>{L.an=false;merke();hoere(false);zeige();L.fahrt?.()};
 $('k-dreh').onclick=()=>{L.an=true;merke();zeige();starte();L.fahrt?.()};
 $('k-null').onclick=()=>{if(!daten)return;if(Math.abs(L.winkel)>25){zeige('Das ist zu schräg. Halte das Handy ungefähr gerade und tippe noch einmal.');return}L.null=L.winkel;merke();zeige('Gemerkt. So herum ist jetzt geradeaus.')};
 $('k-emp').oninput=e=>{L.voll=58-e.target.value;merke();zeige()};for(const n of['reakt','helf'])document.querySelectorAll(`[data-${n}]`).forEach(b=>b.onclick=()=>{L[n]=+b.dataset[n];merke();zeige()});
 $('k-werk').onclick=()=>{Object.assign(L,{voll:22,reakt:1,helf:2,null:0});merke();zeige('Alles steht wieder auf der Grundeinstellung.')};
 if(GEHT){const w=$('k-werk'),z=document.createElement('div'),v=document.createElement('button');z.className='reihe';z.id='k-fuss';v.id='k-voll';v.textContent='Vollbild';w.before(z);z.append(v,w);const m=()=>v.setAttribute('aria-pressed',L.gross);m();
  v.onclick=()=>{L.gross=!L.gross;merke();m();if(L.gross)quer();else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});zeige(L.gross?'Vollbild ist an. Der Browser zeigt dabei jedes Mal kurz seine eigene Meldung mit der Adresse, das kann das Spiel nicht abschalten.':'Vollbild ist aus. So erscheint auch keine Meldung vom Browser.')}}
 $('k-daumen').onclick=()=>{L.auto=false;merke();zeige();L.fahrt?.()};$('k-auto').onclick=()=>{L.auto=true;merke();zeige();L.fahrt?.()};
 $('k-zu').onclick=()=>{$('lenk').hidden=true};
 // Lenkwert -1..1, links positiv, mit kleiner Ruhezone in der Mitte
 L.st=()=>{if(!daten)return 0;const d=L.winkel-L.null;const r=[2,1.5,.8][L.reakt];return Math.sign(d)*Math.pow(kl((Math.abs(d)-r)/(L.voll-r),0,1),[1.35,1.2,1][L.reakt])};
 // Wie schnell die Räder folgen und wie stark das Auto von selbst zur Ideallinie zieht
 L.art=()=>({flott:[.7,1,2][L.reakt],helf:[0,.4,1][L.helf]});
 L.quer=()=>!hoch();
 L.rennen=a=>{faehrt=a;neu();wachbleiben(a);if(!a&&vollbild){vollbild=false;try{screen.orientation.unlock()}catch(e){}if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}};
 // Kurzes Vibrieren am Fahrbahnrand (iPhones können das im Browser nicht)
 L.rand=(c,wl,wr,dt)=>{zitt-=dt;if(ruhig||!navigator.vibrate||zitt>0||Math.abs(c.v)<4)return;const u=Math.max(c.e-wl,-c.e-wr);if(c.gras){navigator.vibrate(45);zitt=.16}else if(u>-.3){navigator.vibrate(18);zitt=.11}};
 // Pedal: je höher der Daumen, desto stärker
 L.pedal=(b,setze)=>{const w=e=>{const r=b.getBoundingClientRect(),o=dreh==90?(e.clientX-r.left)/r.width:dreh==-90?(r.right-e.clientX)/r.width:(r.bottom-e.clientY)/r.height,q=kl(.25+.75*o/.8,.25,1);b.style.setProperty('--w',q);setze(q)};let an=false;
  b.onpointerdown=e=>{e.preventDefault();an=true;try{b.setPointerCapture(e.pointerId)}catch(x){}b.classList.add('an');w(e)};b.onpointermove=e=>{if(an)w(e)};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if(!an)return;an=false;b.classList.remove('an');b.style.setProperty('--w',0);setze(0);if(!document.fullscreenElement&&faehrt&&versuche++<3)quer()};b.oncontextmenu=e=>e.preventDefault()};
 // Gas und Boost mit demselben Finger: Der Boost ist die Verlängerung des Gaspedals nach oben. Hochschieben schaltet ihn zu, zurückziehen wieder ab.
 // Wer gleich oben drückt, gibt Gas und Boost zusammen. gasAn bekommt 0..1, boostAn ja oder nein. stufe: Gas je nach Höhe des Daumens
 L.schub=(gas,boost,gasAn,boostAn,stufe)=>{const Z=new Map(),sicht=b=>!!b&&b.getClientRects().length>0;let g0=0,b0=false;
  const ueber=(e,r)=>dreh==90?e.clientX-r.right:dreh==-90?r.left-e.clientX:r.top-e.clientY,hoehe=r=>dreh?r.width:r.height;
  const neu_=()=>{let g=0,b=false;for(const z of Z.values()){g=Math.max(g,z.g);b=b||z.b}if(g!==g0||stufe&&Z.size){g0=g;gas.classList.toggle('an',g>0);if(stufe)gas.style.setProperty('--w',g);gasAn(g)}if(b!==b0){b0=b;boost?.classList.toggle('an',b);if(b&&!ruhig)navigator.vibrate?.(22);boostAn(b)}};
  const lies=(e,z)=>{if(!sicht(gas)){z.g=0;z.b=sicht(boost);return}const r=gas.getBoundingClientRect(),h=ueber(e,r),H=hoehe(r);z.b=sicht(boost)&&h>(z.b?-10:3);z.g=z.b||!stufe?1:kl(.25+.75*(1+h/H)/.8,.25,1)};
  const weg=e=>{if(!Z.delete(e.pointerId))return;neu_();if(stufe&&!document.fullscreenElement&&faehrt&&versuche++<3)quer()};
  for(const b of[gas,boost])if(b){b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}const z={g:0,b:false};Z.set(e.pointerId,z);lies(e,z);neu_()};b.onpointermove=e=>{const z=Z.get(e.pointerId);if(z){lies(e,z);neu_()}};b.onpointerup=b.onpointercancel=b.onlostpointercapture=weg;b.oncontextmenu=e=>e.preventDefault()}};
 return L}
