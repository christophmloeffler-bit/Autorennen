// Ein gemeinsamer Bildschirm, gelenkt wird mit den Handys.
// schirm(): der PC sammelt die Eingaben ein und schickt Tacho und Platz zurück. handy(): Lenkrad, Pedale und Autowahl auf dem Handy.
// Beide reden über den Live-Raum (raum.js oder den von Claude). Alles Empfangene wird als Zahl geprüft und nie als Text eingesetzt.
const N=7,VOLL=4,NAMEN=['Felix','Robin','Claus','Yvi','O.C.','Anna','Tina'],FARBE=['#2a2c31','#f07a1e','#c9ccd2','#d3151b','#1c2f66','#0f5a50','#aeb4bb'],BOOST=[2,3,6];
const zahl=x=>typeof x=='number'&&isFinite(x),kl=(v,a,b)=>Math.min(b,Math.max(a,v)),jetzt=()=>performance.now(),auto=c=>Number.isInteger(c)&&c>=0&&c<N;
// ---- Bildschirm
export function schirm(dienst,{melde,start}){
 let an=false,wer=new Map(),ein=new Map(),druck=new Map(),puls=new Map();
 const pruefe=()=>{if(!an)return;const vor=[...wer.keys()].join();wer=new Map();
  // je Auto ein Handy: bei Gleichstand das mit der kleineren Kennung
  const P=dienst.peers().filter(p=>!p.sameTab&&p.kind!='agent'&&p.presence.pu===1).sort((a,b)=>a.peer<b.peer?-1:1);
  for(const p of P){const q=p.presence,m=puls.get(p.peer),nr=Array.isArray(q.i)&&zahl(q.i[6])?q.i[6]:-1;if(!m||m.nr!==nr)puls.set(p.peer,{nr,t:jetzt()});if(auto(q.pc)&&!wer.has(q.pc)&&wer.size<VOLL){wer.set(q.pc,p);const i=q.i,l=ein.get(q.pc);if(Array.isArray(i)&&i.length==7&&i.every(zahl)){if(!l||l.i!==i&&l.i[6]!==i[6])ein.set(q.pc,{i,t:jetzt()})}}
   // Startwunsch vom Handy
   const d=druck.get(p.peer);if(zahl(q.ps)){if(d!==undefined&&q.ps>d&&auto(q.pc))setTimeout(start);druck.set(p.peer,q.ps)}}
  if([...wer.keys()].join()!=vor||P.length!=zahl_){zahl_=P.length;melde()}};let zahl_=0;
 dienst.onPeers(pruefe);
 const H={an(a){if(a==an)return;an=a;wer.clear();dienst.presence(a?{pu:2,z:0,be:[],fi:null}:{pu:null,z:null,be:null,fi:null}).catch(()=>{});if(a)pruefe();melde()},get aktiv(){return an},
  handys:()=>zahl_,autos:()=>[...wer].filter(([,p])=>jetzt()-(puls.get(p.peer)?.t||0)<6000).map(q=>q[0]).sort((a,b)=>a-b),name:c=>NAMEN[c],hilfe:c=>wer.get(c)?.presence.fs===1,
  // Eingabe eines Autos: Lenkung -1..1, Gas und Bremse 0..1
  hole(c){const e=ein.get(c);if(!e||!wer.has(c))return null;const[s,g,b,x,fl,he]=e.i;return{st:kl(s,-1,1),g:kl(g,0,1),b:kl(b,0,1),x:x>.5,flott:kl(fl,.5,2.2),helf:kl(he,0,1),alter:jetzt()-e.t}},
  // z: 0 Garage, 1 Rennen läuft, 2 alle im Ziel. be: Autos im Rennen, fi: [km/h, Platz, im Ziel, Boost, Gang, Rütteln] je Auto
  lage(z,be,fi){if(an)dienst.presence({z,be,fi}).catch(()=>{})}};
 return H}
// ---- Handy
const CSS=`#pult{position:fixed;inset:0;z-index:8;display:flex;flex-direction:column;background:radial-gradient(circle at 50% 0,#2b3038,#101216 75%);color:#f3f4f6;font:600 17px "Barlow",system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}
#pult[hidden],#pult [hidden]{display:none!important}#pult .seite{flex:1;overflow:auto;touch-action:pan-y;padding:16px 18px;display:flex;flex-direction:column;gap:12px;max-width:620px;width:100%;margin:0 auto;box-sizing:border-box}
#pult h2{margin:0;font-size:25px;line-height:1.1}#pult p{margin:0;font-weight:400;font-size:16.5px;line-height:1.35}#pult .wagen{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#pult button,#pult input{font:600 17px "Barlow",system-ui,sans-serif;color:#f3f4f6;border:2px solid #4a5058;border-radius:14px;background:#24272d;min-height:52px;padding:6px;cursor:pointer;box-sizing:border-box}#pult button:disabled{opacity:.35}#pult button[aria-pressed=true]{background:#f08a24;border-color:#f08a24;color:#111}
#pult input{background:#0f1114;text-align:center;letter-spacing:.14em;font-size:22px;width:100%;text-transform:uppercase}#pult .wagen button i{display:block;width:26px;height:9px;border-radius:5px;margin:0 auto 5px;border:1px solid rgba(255,255,255,.5)}
#pult .zwei{display:grid;grid-template-columns:1fr 1fr;gap:8px}#pult .los{background:#2f9e54;border-color:#2f9e54;min-height:58px;font-size:20px}
#pu-fahrt{flex:1;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1.2fr) minmax(0,1.05fr);gap:12px;padding:12px max(12px,env(safe-area-inset-right)) 12px max(12px,env(safe-area-inset-left));box-sizing:border-box;min-height:0}
#pult .ped{--w:0;position:relative;overflow:hidden;border-radius:22px;border:2px solid rgba(255,255,255,.35);background:#1b1e23;touch-action:none;font-size:22px;height:100%;min-height:0;display:flex;align-items:flex-end;justify-content:center;padding-bottom:16px}#pult .ped::before{content:"";position:absolute;inset:0;transform-origin:50% 100%;transform:scaleY(var(--w));background:var(--f)}#pult .ped b{position:relative}
#pu-br{--f:linear-gradient(0deg,#e5282d,#8d1013)}#pu-gas{--f:linear-gradient(0deg,#38c069,#1c7a3e)}#pu-mitte{display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:6px;min-width:0;min-height:0;text-align:center}
#pu-kmh{font-size:clamp(40px,11vmin,64px);line-height:.95;font-variant-numeric:tabular-nums}#pu-kmh small{font-size:.34em;font-weight:600}#pu-platz{font-size:19px}#pu-name{font-size:19px;padding:3px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.4)}
#pu-balk{position:relative;width:100%;height:14px;border-radius:7px;background:#33383f;overflow:hidden}#pu-balk::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:#e9ebee}#pu-balk i{position:absolute;top:0;bottom:0;background:#f08a24}
#pu-tast{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;flex:1;min-height:56px;max-height:120px}#pu-tast button{font-size:30px;min-height:0;touch-action:none}#pu-tast .an{background:#f08a24;color:#111}
#pu-x{width:100%;min-height:58px;background:#e8e034!important;color:#111!important;border-color:#fff!important;font-size:21px!important;position:relative;overflow:hidden;touch-action:none}#pu-x::before{content:"";position:absolute;inset:0;background:rgba(0,0,0,.45);transform-origin:100% 0;transform:scaleX(calc(1 - var(--v,1)))}#pu-x.an{background:#6fe6ff!important}#pu-x b{position:relative}#pult .klein{min-height:40px;font-size:15px;padding:2px 14px;width:100%}#pu-dreh{font-size:15px;font-weight:400}`;
export function handy({dienst,lenk,verbinden=null,lage=null,ende=null,einstellungen}){
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st);const W=document.createElement('section');W.id='pult';W.setAttribute('aria-label','Handy als Lenkrad');
 W.innerHTML=`<div class="seite" id="pu-rein"><h2>Dein Handy ist das Lenkrad</h2><p id="pu-text" role="status"></p><div id="pu-code"><input id="pu-ein" aria-label="Renncode" placeholder="Renncode" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false"><button id="pu-bei" class="los" style="width:100%;margin-top:8px">Verbinden</button></div>
<div id="pu-wahl"><p style="margin-bottom:7px">Welches Auto fährst du?</p><div class="wagen">${NAMEN.map((n,i)=>`<button data-pu="${i}" data-quer aria-pressed="false"><i style="background:${FARBE[i]}"></i>${n}</button>`).join('')}</div><div class="zwei" style="margin-top:12px"><button id="pu-set">Lenkung einstellen</button><button id="pu-schul" aria-pressed="false">Fahrlehrer hilft</button></div><button id="pu-los" class="los" data-quer style="width:100%;margin-top:12px">Rennen starten</button></div><button id="pu-weg" class="klein" hidden>Zurück</button></div>
<div id="pu-fahrt" hidden><button id="pu-br" class="ped"><b>Bremse</b></button><div id="pu-mitte"><div id="pu-name"></div><div><div id="pu-kmh"><span>0</span> <small>km/h</small></div><div id="pu-platz"></div></div><div id="pu-dreh"></div><div id="pu-balk" aria-hidden="true"><i></i></div><div id="pu-tast"><button id="pu-l" aria-label="Links lenken">◀</button><button id="pu-r" aria-label="Rechts lenken">▶</button></div><button id="pu-x"><b>Boost</b></button><button id="pu-set2" class="klein">Einstellungen</button><button id="pu-noch" class="los" style="width:100%" hidden>Noch einmal</button></div><button id="pu-gas" class="ped"><b>Gas</b></button></div>`;
 document.body.append(W);const $=i=>document.getElementById(i),T={g:0,b:0,x:0,l:0,r:0};let car=-1,ps=0,fs=0,da=false,mein='',host=null,faehrt=false,n=0,aus=null,uhr=0,ruettel=0,nochT=0;
 try{fs=localStorage.getItem('robin-pult-hilfe')=='1'?1:0}catch(e){}
 const sende=p=>dienst.presence(p).catch?.(()=>{}),leer=()=>{for(const k in T)T[k]=0};
 const halten=(b,k)=>{const auf=()=>{T[k]=0;b.classList.remove('an')};b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}T[k]=1;b.classList.add('an')};b.onpointerup=b.onpointercancel=b.onlostpointercapture=auf;b.oncontextmenu=e=>e.preventDefault()};halten($('pu-x'),'x');halten($('pu-l'),'l');halten($('pu-r'),'r');lenk.pedal($('pu-gas'),q=>T.g=+q);lenk.pedal($('pu-br'),q=>T.b=+q);
 const fremd=()=>dienst.peers().filter(p=>!p.sameTab&&p.kind!='agent'&&p.peer!=mein);
 let tot=false;const male=()=>{if(tot)return;const h=host?.presence,z=h?h.z:-1,be=Array.isArray(h?.be)?h.be:[],l=lage?.()||{},weg=new Set(fremd().filter(p=>p.presence.pu===1&&auto(p.presence.pc)).map(p=>p.presence.pc)),mit=da&&host&&z>=1&&be.includes(car);
  $('pu-code').hidden=!verbinden||da;if(verbinden)$('pu-bei').disabled=!!l.laeuft;$('pu-wahl').hidden=!(da&&host);$('pu-weg').hidden=!ende;
  $('pu-text').textContent=!da?l.text||(verbinden?'Gib den Renncode ein, der am großen Bildschirm steht.':'Verbindung wird aufgebaut …'):!host?'Verbunden. Am großen Bildschirm fehlt noch: Gegeneinander, dann „Handys als Lenkrad“.':z>=1&&!mit?'Das Rennen läuft schon. Beim nächsten bist du dabei.':car<0?'Verbunden. Such dir ein Auto aus.':`Du fährst als ${NAMEN[car]}. Sobald alle da sind, kann jeder das Rennen starten.`;
  document.querySelectorAll('[data-pu]').forEach(b=>{const c=+b.dataset.pu;b.setAttribute('aria-pressed',c==car);b.disabled=c!=car&&(weg.has(c)||weg.size>=VOLL)});$('pu-schul').setAttribute('aria-pressed',!!fs);$('pu-los').disabled=car<0||z==1;
  if(mit!=faehrt){faehrt=mit;leer();$('pu-rein').hidden=mit;$('pu-fahrt').hidden=!mit;lenk.rennen(mit);if(mit){$('pu-name').textContent=NAMEN[car];$('pu-name').style.background=FARBE[car];$('pu-name').style.color=car==2||car==6?'#111':'#fff';$('pu-x').hidden=!BOOST.includes(car)&&car!=3}}
  if(mit){$('pu-tast').hidden=lenk.an;$('pu-balk').hidden=!lenk.an;$('pu-dreh').textContent=lenk.an?(lenk.quer()?'Handy drehen zum Lenken':'Halte das Handy quer'):'';const f=h.fi?.[car];if(Array.isArray(f)&&f.every(zahl)){$('pu-kmh').firstChild.textContent=Math.round(f[0]);$('pu-platz').textContent=f[2]?`Im Ziel, Platz ${f[1]|0}`:`Platz ${f[1]|0}`;$('pu-x').style.setProperty('--v',kl(f[3],0,1));ruettel=f[5]|0}$('pu-noch').hidden=z!=2;$('pu-set2').hidden=z==2}};
 const pruefe=()=>{if(tot)return;const P=dienst.peers(),s=P.find(p=>p.sameTab);if(s)mein=s.peer;host=fremd().find(p=>p.presence.pu===2)||null;
  // Haben zwei dasselbe Auto gewählt, behält es das Handy mit der kleineren Kennung
  if(car>=0&&!faehrt&&fremd().some(p=>p.presence.pu===1&&p.presence.pc===car&&p.peer<mein)){car=-1;sende({pc:-1})}male()};
 dienst.onPeers(pruefe);dienst.onConnection(v=>{if(tot)return;da=v;if(v)sende({pu:1,pc:car,ps,fs,i:null});male()});
 document.querySelectorAll('[data-pu]').forEach(b=>b.onclick=()=>{const c=+b.dataset.pu;car=car==c?-1:c;
  // Beim ersten Mal gleich das Drehen einschalten, der Fingertipp erlaubt es
  let neu=true;try{neu=!localStorage.getItem('robin-lenkung')}catch(e){}if(neu&&lenk.moeglich&&!lenk.an)$('k-dreh')?.click();sende({pc:car,fs});male()});
 const los=()=>{if(jetzt()-nochT<1500)return;nochT=jetzt();sende({ps:++ps})};$('pu-los').onclick=$('pu-noch').onclick=los;$('pu-schul').onclick=()=>{fs=fs?0:1;try{localStorage.setItem('robin-pult-hilfe',fs)}catch(e){}sende({fs});male()};$('pu-set').onclick=$('pu-set2').onclick=()=>einstellungen();
 if(verbinden){$('pu-bei').onclick=()=>verbinden($('pu-ein').value);$('pu-ein').onkeydown=e=>{if(e.key=='Enter')$('pu-bei').click()}}if(ende)$('pu-weg').onclick=()=>H.schluss();
 // Eingaben: bis zu 30-mal je Sekunde, bei Stillstand nur ein Lebenszeichen
 let zuletzt=0,tast=0;const takt=()=>{if(!faehrt){if(da&&jetzt()-zuletzt>1000){zuletzt=jetzt();aus=null;sende({i:[0,0,0,0,1,1,++n]})}return}let s;if(lenk.an)s=lenk.st();else{const z=T.l-T.r;tast+=kl(z-tast,-.34,.34);s=tast}
  if(lenk.an)$('pu-balk').firstChild.style.cssText=`left:${50-Math.max(0,s)*50}%;width:${Math.abs(s)*50}%`;const gas=T.x?1:T.g||(lenk.an&&lenk.auto&&!T.b?1:0),a=lenk.an?lenk.art():{flott:1,helf:1},i=[s,gas,T.b,T.x,a.flott,a.helf].map(v=>Math.round(v*500)/500),t=jetzt();
  if(aus&&t-zuletzt<240&&i.every((v,k)=>v===aus[k]))return;aus=i;zuletzt=t;sende({i:[...i,++n]});if(ruettel&&navigator.vibrate&&t-(takt.v||0)>(ruettel>1?260:150)){takt.v=t;navigator.vibrate(ruettel>1?70:22)}};uhr=setInterval(takt,33);const alt=lenk.fahrt;lenk.fahrt=()=>{leer();male()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leer()});addEventListener('blur',leer);
 const H={male,wert:v=>$('pu-ein').value=v,schluss(){tot=true;clearInterval(uhr);removeEventListener('blur',leer);lenk.fahrt=alt||null;lenk.rennen(false);car=-1;sende({pu:null,pc:null,ps:null,fs:null,i:null});W.remove();st.remove();ende?.()},pruef:{T,stand:()=>({car,faehrt,da,host:!!host}),takt}};pruefe();return H}
