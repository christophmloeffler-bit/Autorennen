// Endstufe und Motorgeräusche (motoren2.wav): Robins V12 in vier berechneten Drehzahlschleifen (v12robin.py), Claus' tiefes Grollen aus Christophs eigenem Sound.
// Jede Schleife hat am Anfang und Ende 50 ms Vorlauf, damit sie ohne Knacken läuft. mitte: Drehzahl, die zur Aufnahme passt.
const V12=[[1320,.05],[2640,2.15],[4680,4.25],[7320,6.35]].map(([mitte,von])=>({mitte,von,bis:von+2})),GROLL={von:8.45,bis:15.633};
const kl=x=>Math.max(0,Math.min(1,x));
export const ladeKlang=fetch('motoren2.wav').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
// Regler sanft auf einen neuen Wert ziehen. Nur wenn sich wirklich etwas ändert: Sonst kämen hunderte Befehle je Sekunde zusammen, die den Tonfaden aufhalten.
export const zu=(p,w,t,tau)=>{const a=p.zw;if(a!==undefined&&Math.abs(w-a)<=Math.max(1e-4,Math.abs(a)*.004))return;p.zw=w;p.setTargetAtTime(w,t,tau)};
// Größerer Vorrat für den Lautsprecher: Kommt das Gerät beim Zeichnen kurz außer Atem, reißt der Ton nicht ab.
export const neuerTon=()=>{const C=window.AudioContext||window.webkitAudioContext;try{return new C({latencyHint:matchMedia('(pointer:coarse)').matches?.06:.035})}catch(e){return new C()}};
// Endstufe: erst sanft verdichten, dann mit Abstand unter der Vollaussteuerung bleiben. Einzelne Spitzen werden rund statt hart abgeschnitten.
export function endstufe(A){const druck=A.createDynamicsCompressor(),g=A.createGain(),w=A.createWaveShaper(),k=new Float32Array(4097);
 druck.threshold.value=-14;druck.knee.value=12;druck.ratio.value=4;druck.attack.value=.01;druck.release.value=.25;
 for(let i=0;i<4097;i++){const x=(i-2048)/2048*2,a=Math.abs(x);k[i]=Math.sign(x)*(a<.6?a:.6+.36*Math.tanh((a-.6)/.36))}
 w.curve=k;g.gain.value=.42;/* die Kurve reicht bis zum Doppelten, deshalb hier halbiert */druck.connect(g);g.connect(w);w.connect(A.destination);
 /* zweiter Eingang hinter dem Verdichter: Was hier ankommt, wird vom Motor nicht leiser gedrückt */druck.spaet=w;return druck}
// Jubel und Applaus (jubel.mp3): einmal am Stück fürs Ziel, dazu eine nahtlose Runde für die Zuschauer am Straßenrand
export const ladeJubel=fetch('jubel.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
export function menge(A,b){const R=b.sampleRate,L=R*3.6|0,X=R*.7|0,o=R*.8|0,m=A.createBuffer(1,L,R),d=m.getChannelData(0),l=b.getChannelData(0),r=b.getChannelData(b.numberOfChannels-1);if(b.length<o+L+X)return null;
 for(let i=0;i<L;i++){d[i]=(l[o+i]+r[o+i])*.5;if(i<X){const f=i/X*Math.PI/2;d[i]=d[i]*Math.sin(f)+(l[o+L+i]+r[o+L+i])*.5*Math.cos(f)}}return m}
const lauf=(A,buf,q,ziel)=>{const s=A.createBufferSource(),v=A.createGain();s.buffer=buf;s.loop=true;s.loopStart=q.von;s.loopEnd=q.bis;v.gain.value=0;s.connect(v);v.connect(ziel);s.start(0,q.von);return{s,v}};
// art: 'robin' (Drehzahl) oder 'claus' (Tempo). ziel: Knoten, in den der Ton geht. g regelt die Gesamtlautstärke.
export function eigenerTon(art,A,buf,ziel){const g=A.createGain(),tp=A.createBiquadFilter();g.gain.value=0;tp.type='lowpass';tp.frequency.value=2500;tp.Q.value=.5;try{tp.frequency.automationRate='k-rate'}catch(e){}tp.connect(g);g.connect(ziel);
 if(art=='robin'){
  // Vier Schleifen laufen im gleichen Takt und werden nach Drehzahl überblendet, dahinter ein fester Klangkörper für den vollen Ton
  const Q=V12.map(q=>lauf(A,buf,q,tp)),bauch=A.createBiquadFilter(),brust=A.createBiquadFilter();bauch.type='lowshelf';bauch.frequency.value=210;bauch.gain.value=3;brust.type='peaking';brust.frequency.value=340;brust.Q.value=.8;brust.gain.value=2.5;tp.disconnect();tp.connect(bauch);bauch.connect(brust);brust.connect(g);let r=900,ta=0;
  return{g,quellen:Q.map(q=>q.s),setze(v,rpm,last,t){r+=(Math.max(700,Math.min(8000,rpm))-r)*(1-Math.exp(-Math.min(.2,Math.max(0,t-ta))*26));ta=t;let i=0;while(i<2&&r>V12[i+1].mitte)i++;const m=kl(Math.log(r/V12[i].mitte)/Math.log(V12[i+1].mitte/V12[i].mitte));
   Q.forEach((q,k)=>{zu(q.s.playbackRate,r/V12[k].mitte,t,.05);zu(q.v.gain,k==i?Math.cos(m*Math.PI/2):k==i+1?Math.sin(m*Math.PI/2):0,t,.05)});
   zu(tp.frequency,last?2400+r*.62:1000+r*.24,t,.08);zu(g.gain,v*(last?1:.62)*(.55+.45*kl(r/5500)),t,.06)}}}
 const s=lauf(A,buf,GROLL,tp);s.v.gain.value=1;
 return{g,quellen:[s.s],setze(v,tempo,last,t,boost){const u=kl(tempo/56);/* nah an der Originalhöhe bleiben, sonst wird es dünn */zu(s.s.playbackRate,(.84+u*.34)*(boost?1.12:1)*(last?1.03:1),t,.10);zu(tp.frequency,1500+u*2500+(boost?1500:0),t,.08);zu(g.gain,v*(.62+u*.38+(last?.28:0)+(boost?.25:0)),t,.07)}}}
