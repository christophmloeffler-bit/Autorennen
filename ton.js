// Motorgeräusche aus Christophs eigenen Sounds (motoren.wav): Robins Rennmotor in zwei Lagen, Claus' tiefes Grollen.
// Jede Schleife hat am Anfang und Ende 50 ms Vorlauf, damit sie ohne Knacken läuft. mitte: Drehzahl, die zur Aufnahme passt.
const HOCH={von:.05,bis:1.834156,mitte:5200},TIEF={von:1.934156,bis:3.559125,mitte:2660},GROLL={von:3.659125,bis:10.842125};
const kl=x=>Math.max(0,Math.min(1,x));
export const ladeKlang=fetch('motoren.wav').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
const lauf=(A,buf,q,ziel)=>{const s=A.createBufferSource(),v=A.createGain();s.buffer=buf;s.loop=true;s.loopStart=q.von;s.loopEnd=q.bis;v.gain.value=0;s.connect(v);v.connect(ziel);s.start(0,q.von);return{s,v}};
// art: 'robin' (Drehzahl) oder 'claus' (Tempo). ziel: Knoten, in den der Ton geht. g regelt die Gesamtlautstärke.
export function eigenerTon(art,A,buf,ziel){const g=A.createGain(),tp=A.createBiquadFilter();g.gain.value=0;tp.type='lowpass';tp.frequency.value=2500;tp.Q.value=.5;tp.connect(g);g.connect(ziel);
 if(art=='robin'){const h=lauf(A,buf,HOCH,tp),n=lauf(A,buf,TIEF,tp);let r=900;
  return{g,quellen:[h.s,n.s],setze(v,rpm,last,t){r+=(Math.max(700,Math.min(8000,rpm))-r)*.35;const m=kl((Math.log(r)-Math.log(2500))/(Math.log(4300)-Math.log(2500)));
   h.s.playbackRate.setTargetAtTime(r/HOCH.mitte,t,.03);n.s.playbackRate.setTargetAtTime(r/TIEF.mitte,t,.03);h.v.gain.setTargetAtTime(Math.sqrt(m),t,.03);n.v.gain.setTargetAtTime(Math.sqrt(1-m),t,.03);
   tp.frequency.setTargetAtTime((last?3200:1300)+r*(last?1.1:.35),t,.06);g.gain.setTargetAtTime(v*(last?1:.66)*(.5+.5*kl(r/5000)),t,.05)}}}
 const s=lauf(A,buf,GROLL,tp);s.v.gain.value=1;
 return{g,quellen:[s.s],setze(v,tempo,last,t,boost){const u=kl(tempo/56);/* nah an der Originalhöhe bleiben, sonst wird es dünn */s.s.playbackRate.setTargetAtTime((.84+u*.34)*(boost?1.12:1)*(last?1.03:1),t,.10);tp.frequency.setTargetAtTime(1500+u*2500+(boost?1500:0),t,.08);g.gain.setTargetAtTime(v*(.62+u*.38+(last?.28:0)+(boost?.25:0)),t,.07)}}}
