// Endstufe und Motorgeräusche aus Christophs eigenen Sounds (motoren.wav): Robins Rennmotor in zwei Lagen, Claus' tiefes Grollen.
// Jede Schleife hat am Anfang und Ende 50 ms Vorlauf, damit sie ohne Knacken läuft. mitte: Drehzahl, die zur Aufnahme passt.
const HOCH={von:.05,bis:1.834156,mitte:5200},TIEF={von:1.934156,bis:3.559125,mitte:2660},GROLL={von:3.659125,bis:10.842125};
const kl=x=>Math.max(0,Math.min(1,x));
export const ladeKlang=fetch('motoren.wav').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
// Regler sanft auf einen neuen Wert ziehen. Nur wenn sich wirklich etwas ändert: Sonst kämen hunderte Befehle je Sekunde zusammen, die den Tonfaden aufhalten.
export const zu=(p,w,t,tau)=>{const a=p.zw;if(a!==undefined&&Math.abs(w-a)<=Math.max(1e-4,Math.abs(a)*.004))return;p.zw=w;p.setTargetAtTime(w,t,tau)};
// Größerer Vorrat für den Lautsprecher: Kommt das Gerät beim Zeichnen kurz außer Atem, reißt der Ton nicht ab.
export const neuerTon=()=>{const C=window.AudioContext||window.webkitAudioContext;try{return new C({latencyHint:matchMedia('(pointer:coarse)').matches?.06:.035})}catch(e){return new C()}};
// Endstufe: erst sanft verdichten, dann mit Abstand unter der Vollaussteuerung bleiben. Einzelne Spitzen werden rund statt hart abgeschnitten.
export function endstufe(A){const druck=A.createDynamicsCompressor(),g=A.createGain(),w=A.createWaveShaper(),k=new Float32Array(4097);
 druck.threshold.value=-14;druck.knee.value=12;druck.ratio.value=4;druck.attack.value=.01;druck.release.value=.25;
 for(let i=0;i<4097;i++){const x=(i-2048)/2048*2,a=Math.abs(x);k[i]=Math.sign(x)*(a<.6?a:.6+.36*Math.tanh((a-.6)/.36))}
 w.curve=k;g.gain.value=.42;/* die Kurve reicht bis zum Doppelten, deshalb hier halbiert */druck.connect(g);g.connect(w);w.connect(A.destination);return druck}
// Jubel und Applaus (jubel.mp3): einmal am Stück fürs Ziel, dazu eine nahtlose Runde für die Zuschauer am Straßenrand
export const ladeJubel=fetch('jubel.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
export function menge(A,b){const R=b.sampleRate,L=R*3.6|0,X=R*.7|0,o=R*.8|0,m=A.createBuffer(1,L,R),d=m.getChannelData(0),l=b.getChannelData(0),r=b.getChannelData(b.numberOfChannels-1);if(b.length<o+L+X)return null;
 for(let i=0;i<L;i++){d[i]=(l[o+i]+r[o+i])*.5;if(i<X){const f=i/X*Math.PI/2;d[i]=d[i]*Math.sin(f)+(l[o+L+i]+r[o+L+i])*.5*Math.cos(f)}}return m}
const lauf=(A,buf,q,ziel)=>{const s=A.createBufferSource(),v=A.createGain();s.buffer=buf;s.loop=true;s.loopStart=q.von;s.loopEnd=q.bis;v.gain.value=0;s.connect(v);v.connect(ziel);s.start(0,q.von);return{s,v}};
// art: 'robin' (Drehzahl) oder 'claus' (Tempo). ziel: Knoten, in den der Ton geht. g regelt die Gesamtlautstärke.
export function eigenerTon(art,A,buf,ziel){const g=A.createGain(),tp=A.createBiquadFilter();g.gain.value=0;tp.type='lowpass';tp.frequency.value=2500;tp.Q.value=.5;try{tp.frequency.automationRate='k-rate'}catch(e){}tp.connect(g);g.connect(ziel);
 if(art=='robin'){const h=lauf(A,buf,HOCH,tp),n=lauf(A,buf,TIEF,tp),
   // V12 mit hoher Drehzahl: Ab der Mitte kommt eine Stimme dazu, die eine Quinte höher singt, unten ein kräftiger Bauch
   hp=A.createBiquadFilter(),bauch=A.createBiquadFilter();hp.type='highpass';hp.frequency.value=700;hp.Q.value=.7;hp.connect(tp);bauch.type='lowshelf';bauch.frequency.value=190;bauch.gain.value=2;tp.disconnect();tp.connect(bauch);bauch.connect(g);
   const x=lauf(A,buf,HOCH,hp);let r=900,ta=0;
  return{g,quellen:[h.s,n.s,x.s],setze(v,rpm,last,t){r+=(Math.max(700,Math.min(8000,rpm))-r)*(1-Math.exp(-Math.min(.2,Math.max(0,t-ta))*26));ta=t;const m=kl((Math.log(r)-Math.log(2500))/(Math.log(4300)-Math.log(2500)));
   zu(h.s.playbackRate,r/HOCH.mitte,t,.05);zu(n.s.playbackRate,r/TIEF.mitte,t,.05);zu(h.v.gain,Math.sqrt(m),t,.05);zu(n.v.gain,Math.sqrt(1-m),t,.05);{const o=kl((r-3300)/3700);zu(x.s.playbackRate,r/HOCH.mitte*1.5,t,.05);zu(x.v.gain,o*(last?1.25:.5),t,.06)}
   zu(tp.frequency,(last?3600:1500)+r*(last?1.45:.45),t,.07);zu(g.gain,v*(last?.96:.62)*(.5+.5*kl(r/5000)),t,.06)}}}
 const s=lauf(A,buf,GROLL,tp);s.v.gain.value=1;
 return{g,quellen:[s.s],setze(v,tempo,last,t,boost){const u=kl(tempo/56);/* nah an der Originalhöhe bleiben, sonst wird es dünn */zu(s.s.playbackRate,(.84+u*.34)*(boost?1.12:1)*(last?1.03:1),t,.10);zu(tp.frequency,1500+u*2500+(boost?1500:0),t,.08);zu(g.gain,v*(.62+u*.38+(last?.28:0)+(boost?.25:0)),t,.07)}}}
