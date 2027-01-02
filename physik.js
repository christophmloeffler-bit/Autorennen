// Fahrphysik und Autopilot. Strecke: Mittellinie alle ~5 m, Links ist positiv.
// Streckenverlauf und Breiten (strecke.json): TUMFTM racetrack-database, LGPL-3.0, github.com/TUMFTM/racetrack-database. Höhen, Ideallinie und Umgebung selbst ergänzt.
// Monaco (monaco.json): Verlauf aus bacinger/f1-circuits, MIT, github.com/bacinger/f1-circuits. Höhen, Breiten und Stadt nachempfunden.
const PI2=Math.PI*2,kl=(x,a,b)=>x<a?a:x>b?b:x,wi=a=>{a%=PI2;return a>Math.PI?a-PI2:a<-Math.PI?a+PI2:a};
// ---- Die Autos. Hier lassen sich alle Werte leicht ändern.
// kw/t: Leistung je Tonne, amax: Zugkraft in m/s², vmax in m/s, grip: Haftung (ki: wie viel davon der Autopilot nutzt), brems: Bremskraft in m/s², rad/radstand/laenge/breite in m
// Die Werte gelten für die Landstraße. renn: Rennabstimmung für Nürburgring und Monaco, mit mehr Leistung, Haftung und Bremskraft. Über alles gerechnet sind die acht Autos fast gleich schnell, nur auf unterschiedliche Art.
export const AUTOS=[
 // Felix: Pickup mit V12, zieht aus dem Stand am kräftigsten, dafür weniger Endtempo und schwächere Bremsen
 {name:'Felix',info:'schwarzer Pickup',kwt:205,amax:8.6,vmax:62.5,grip:1.03,ki:1.03,brems:10.1,rad:.5,radstand:3.25,laenge:4.9,breite:2.06,
  renn:{kwt:280,amax:9.6,vmax:71.5,grip:1.15,ki:1.15,brems:11.8}},
 // Robin: giftgrüner Supersportwagen mit V12-Saugmotor. Schlüpfrig und mit sehr langen Gängen läuft er auf den Rennstrecken bis 350 km/h.
 // Dafür kommt er schlechter aus engen Kurven, muss früher bremsen und haftet weniger. Auf der Landstraße liegt er wieder auf dem Niveau der anderen.
 // cw: Luftwiderstand (sonst 5.2e-4), stufe: km/h je Gang (sonst 28 auf der Landstraße und 32 auf der Rennstrecke)
 {name:'Robin',info:'giftgrüner Supersportwagen',kwt:200,amax:7.0,vmax:68.2,grip:1.06,ki:1.03,brems:10.9,cw:4.6e-4,stufe:31.5,rad:.35,radstand:2.74,laenge:4.6,breite:2.0,ton:'robin',
  renn:{kwt:700,amax:8.4,vmax:97.4,grip:1.12,ki:1.09,brems:11.6,cw:3e-4,stufe:45}},
 // Claus: elektrischer Fronttriebler nach Datenblatt: 170 kW, 1.730 kg, 0-100 km/h in 5,9 s, 200 km/h, ein Gang.
 // Am wenigsten Leistung, dafür die beste Haftung und der stärkste und häufigste Boost
 {name:'Claus',info:'Elektro-Flitzer mit Boost',kwt:170/1.73,amax:5.35,vmax:200/3.6,grip:1.22,ki:1.22,brems:10.8,rad:.325,radstand:2.56,laenge:3.9,breite:1.8,elektro:true,front:true,ton:'claus',
  boost:{dauer:7,laden:10,kw:1.85,extra:1.45,zug:1.35,vmax:1.12},renn:{kwt:152,amax:7,vmax:67,grip:1.30,ki:1.25,brems:12.8,boost:{dauer:6,laden:15,kw:1.3,extra:1.4,zug:1.25,vmax:1.08}}},
 // Yvi: leichtes Cabrio mit Turbomotor, sehr flink; der Boost ist zusätzlicher Ladedruck
 {name:'Yvi',info:'rotes Turbo-Cabrio',kwt:180.8,amax:7.69,vmax:62,grip:1.05,ki:1.04,brems:10.8,rad:.33,radstand:2.49,laenge:3.85,breite:1.82,klang:1.22,
  boost:{dauer:3,laden:18,kw:1.3,extra:1.35,zug:1.4},renn:{kwt:230,amax:8.73,vmax:71,grip:1.16,ki:1.145,brems:12.5}},
 // O.C.: klassischer Roadster mit großem V8, ohne Boost, dafür die meiste Leistung und das höchste Endtempo, braucht in Kurven Gefühl
 {name:'O.C.',info:'dunkelblauer Retro-Roadster',kwt:228,amax:7.8,vmax:68.5,grip:1.02,ki:1.02,brems:10.4,rad:.335,radstand:2.53,laenge:4.1,breite:1.86,klang:.9,
  renn:{kwt:325,amax:8.7,vmax:78.5,grip:1.14,ki:1.14,brems:12}},
 // Anna: großer Sportkombi mit V8-Biturbo, kann alles gut: hohes Endtempo, ruhige Straßenlage, gute Bremsen
 {name:'Anna',info:'dunkelgrüner Sportkombi',kwt:197,amax:7.5,vmax:66,grip:1.045,ki:1.04,brems:11.1,rad:.355,radstand:2.94,laenge:4.85,breite:1.87,klang:.84,
  renn:{kwt:305,amax:8.4,vmax:75.5,grip:1.17,ki:1.165,brems:12.9}},
 // Tina: elektrisches Coupé-Cabrio mit Klappdach, ein Gang, voller Zug ohne Schaltpause, kurzer Boost
 {name:'Tina',info:'silbernes Elektro-Cabrio',kwt:181.7,amax:6.82,vmax:61.5,grip:1.05,ki:1.04,brems:10.8,rad:.35,radstand:2.68,laenge:4.35,breite:1.91,elektro:true,ton:'claus',
  boost:{dauer:3,laden:18,kw:1.3,extra:1.35,zug:1.4},renn:{kwt:220,amax:8,vmax:71,grip:1.16,ki:1.145,brems:12.5}},
 // Pati: flacher Straßentuner mit Turbo, klebt gut in Kurven, kurzer Boost aus der Lachgasflasche
 {name:'Pati',info:'grüner Straßentuner',kwt:173.1,amax:7.41,vmax:63,grip:1.06,ki:1.04,brems:11,rad:.34,radstand:2.62,laenge:4.45,breite:1.93,klang:1.12,
  boost:{dauer:3,laden:18,kw:1.3,extra:1.35,zug:1.4},renn:{kwt:231.5,amax:8.54,vmax:73,grip:1.18,ki:1.15,brems:12.8}}]; // Boost: kw mal extra ist die Mehrleistung, zug die zusätzliche Zugkraft
export const GANG=[1,2,3,4,5,6,7,8].map(g=>g*28/3.6);
// Zwischen Landstraße und Rennabstimmung umschalten. Gilt für alle Autos, die Gänge werden für das höhere Endtempo länger
const STRASSE=AUTOS.map(D=>{const o={};for(const k in D.renn)o[k]=D[k];return o});
const GRUND=AUTOS.map(D=>D.boost);
export function abstimmung(renn){AUTOS.forEach((D,i)=>{Object.assign(D,renn?D.renn:STRASSE[i]);D.boost=renn&&D.renn.boost||GRUND[i];D.gaenge=D.stufe?GANG.map((_,g)=>(g+1)*D.stufe/3.6):GANG});for(let g=0;g<8;g++)GANG[g]=(g+1)*(renn?32:28)/3.6}
// ---- Ausbau aus der Werkstatt: Motor, Reifen, Bremsen und Boost (oder Getriebe), je drei Stufen.
// Die Werte sind je Auto so ausgerechnet, dass der volle Ausbau jedes Auto gleich viel schneller macht, nämlich rund drei Prozent je Runde.
// Oben Landstraße, unten Rennstrecken. Nach abstimmung() aufrufen
const ZUWACHS=[[[.077,.06,.215,.166],[.084,.045,.198,.107],[.06,.098,.34,.108],[.069,.063,.34,.296],[.09,.042,.163,.115],[.079,.048,.225,.113],[.073,.074,.335,.315],[.071,.057,.306,.285]],
 [[.113,.047,.037,.074],[.247,.043,.028,.046],[.082,.052,.053,.105],[.102,.049,.042,.163],[.137,.046,.035,.059],[.126,.045,.038,.058],[.1,.05,.043,.153],[.101,.047,.041,.161]]],STUFE=[0,.4,.7,1];
export function ausbau(id,stufen,renn){const D=AUTOS[id],[m,r,b,x]=ZUWACHS[renn?1:0][id].map((z,k)=>z*STUFE[stufen[k]||0]);D.kwt*=1+m;D.amax*=1+m*.35;D.vmax*=1+m*.2;D.grip*=1+r;D.ki*=1+r;D.brems*=1+b;if(D.boost)D.boost={...D.boost,dauer:D.boost.dauer*(1+x),laden:D.boost.laden/(1+x)};else{D.amax*=1+x;D.kwt*=1+x*.45}}
// Tempo auf der Ideallinie für die Rennabstimmung: so schnell, wie Kurven und Bremsen es zulassen. Auf den Geraden begrenzt nur das Auto selbst
export function renntempo(S,max=100){const n=S.n,ix=i=>(i%n+n)%n,kr=S.lx.map((_,i)=>{const a=ix(i-1),b=ix(i+1),x1=S.lx[i]-S.lx[a],y1=S.ly[i]-S.ly[a],x2=S.lx[b]-S.lx[i],y2=S.ly[b]-S.ly[i];return Math.abs(wi(Math.atan2(y2,x2)-Math.atan2(y1,x1)))/((Math.hypot(x1,y1)+Math.hypot(x2,y2))/2||1)}),
  g=kr.map((k,i)=>(kr[ix(i-1)]+2*k+kr[ix(i+1)])/4),v=g.map((k,i)=>Math.max(S.v[i],Math.min(max,Math.sqrt(10.6/Math.max(k,1e-5)))));for(let r=2;r--;)for(let i=n-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[ix(i+1)]**2+2*7.4*S.ds));S.v=v;S.v0=undefined;return S}
export function strecke(S){
 S.n=S.x.length;S.ds=S.L/S.n;const n=S.n;
 S.at=(a,i,f)=>{i=((i%n)+n)%n;return a[i]+(a[(i+1)%n]-a[i])*f};
 S.punkt=(i,f,e)=>{const k=((i%n)+n)%n,j=(k+1)%n,p=S.psi[k]+wi(S.psi[j]-S.psi[k])*f;return[S.at(S.x,i,f)-Math.sin(p)*e,S.at(S.y,i,f)+Math.cos(p)*e,p]};
 S.lx=[];S.ly=[];for(let i=0;i<n;i++){const p=S.punkt(i,0,S.e[i]);S.lx.push(p[0]);S.ly.push(p[1])}
 return S}
// Bei Gegenverkehr: dieselbe Strecke mit einer Linie, die ganz auf der rechten Fahrbahnseite bleibt. Nur in der Engstelle geht es durch die Mitte.
// Sie gilt für die Fahrlinie und für alle Lenkhilfen. Erst gerechnet, wenn sie gebraucht wird
export function spurlinie(S){if(S.spur_){if(S.spur_.mu!==S.mu)haftung(S.spur_,S.mu);return S.spur_}const n=S.n,ix=S.offen?i=>kl(i,0,n-1):i=>((i%n)+n)%n,U=Object.create(S),nx=S.psi.map(p=>-Math.sin(p)),ny=S.psi.map(p=>Math.cos(p));
 const eng=S.wl.map(w=>w<3.3?1:0),hi=[],lo=[];for(let i=0;i<n;i++){let d=9;for(let q=-9;q<=9;q++)if(eng[ix(i+q)])d=Math.min(d,Math.abs(q));const f=d/9;hi.push(.8-2.2*f);lo.push(Math.min(hi[i]-.05,-.8*(1-f)-(S.wr[i]-1.3)*f))}
 const e=S.e.map((v,i)=>kl(eng[i]?v:v*.3-2.3,lo[i],hi[i])),x=[],y=[],setz=i=>{x[i]=S.x[i]+nx[i]*e[i];y[i]=S.y[i]+ny[i]*e[i]};for(let i=0;i<n;i++)setz(i);
 for(let r=0;r<420;r++)for(let i=S.offen?2:0;i<(S.offen?n-2:n);i++){const a=ix(i-1),b=ix(i+1);let u;if(r<120)u=((x[a]+x[b])/2-x[i])*nx[i]+((y[a]+y[b])/2-y[i])*ny[i];else{const c=ix(i-2),d=ix(i+2);u=((4*(x[a]+x[b])-x[c]-x[d])/6-x[i])*nx[i]+((4*(y[a]+y[b])-y[c]-y[d])/6-y[i])*ny[i]}e[i]=kl(e[i]+u*1.1,lo[i],hi[i]);setz(i)}
 U.e=e;U.lx=x;U.ly=y;U.vk=U.bp=null;U.spur_=null;const vk=kurven(U),v=(S.v0||S.v).map((v,i)=>Math.min(v,vk[i]));for(let r=S.offen?1:2;r--;)for(let i=n-1;i>=0;i--)if(!S.offen||i<n-1)v[i]=Math.min(v[i],Math.sqrt(v[ix(i+1)]**2+2*7.4*S.ds));
 U.v=U.v0=v;U.mu=1;if((S.mu??1)<1)haftung(U,S.mu);else U.mu=S.mu;return S.spur_=U}
// Dieselbe Strecke andersherum: Links und rechts tauschen, die Ideallinie bleibt, das Tempo wird neu berechnet
export function gegenrichtung(S){
 const n=S.x.length,um=a=>a.slice().reverse(),q=i=>n-1-i,U={...S,spur_:null,x:um(S.x),y:um(S.y),h:um(S.h),psi:um(S.psi).map(p=>wi(p+Math.PI)),k:um(S.k).map(k=>-k),e:um(S.e).map(e=>-e),wl:um(S.wr),wr:um(S.wl),rl:um(S.rr),rr:um(S.rl),
  start:q(S.zielI+2),zielI:q(S.start+2),namen:S.namen.map(o=>[q(o[1]),q(o[0]),o[2]]).reverse(),zonen:(S.zonen||[]).map(z=>({...z,a:q(z.b),b:q(z.a),cam:q(z.cam2),cam2:q(z.cam)}))};
 strecke(U);const kl_=U.lx.map((_,i)=>{const a=Math.max(0,i-1),b=Math.min(n-1,i+1);if(b-a<2)return 0;const x1=U.lx[i]-U.lx[a],y1=U.ly[i]-U.ly[a],x2=U.lx[b]-U.lx[i],y2=U.ly[b]-U.ly[i];return Math.abs(wi(Math.atan2(y2,x2)-Math.atan2(y1,x1)))/((Math.hypot(x1,y1)+Math.hypot(x2,y2))/2)}),
  g=kl_.map((k,i)=>(kl_[Math.max(0,i-1)]+2*k+kl_[Math.min(n-1,i+1)])/4),grenze=U.wl.map(w=>62-20*kl((4.7-w)/.3,0,1)),v=g.map((k,i)=>i>n-4?0:Math.min(grenze[i],Math.sqrt(10.6/Math.max(k,1e-5))));
 for(let i=n-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*7.4*U.ds));for(let i=1;i<n;i++)if(v[i-1]>0)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*U.ds*Math.min(6.5,175/Math.max(v[i-1],8))));U.v=v;return U}
export function neuesAuto(S,i=0,e,typ=0){const p=S.punkt(i,0,e??S.e[i]);return{x:p[0],y:p[1],psi:p[2],v:0,st:0,i,f:0,e:0,gang:0,schalt:0,alat:0,along:0,schlupf:0,gras:false,stoss:0,last:0,rpm:900,typ,bo:1,boAn:false,boSperre:false}}
export function finde(S,c,weit=8){let b=1e18,bi=c.i;const n=S.n;for(let q=-weit;q<=weit;q++){const i=((c.i+q)%n+n)%n,d=(S.x[i]-c.x)**2+(S.y[i]-c.y)**2;if(d<b){b=d;bi=i}}
 for(const i of[bi,(bi-1+n)%n]){const j=(i+1)%n,ax=S.x[j]-S.x[i],ay=S.y[j]-S.y[i],f=((c.x-S.x[i])*ax+(c.y-S.y[i])*ay)/(ax*ax+ay*ay);if(f>=0||i!=bi){c.i=i;c.f=kl(f,0,1);break}}
 const p=S.punkt(c.i,c.f,0);c.e=-(c.x-p[0])*Math.sin(p[2])+(c.y-p[1])*Math.cos(p[2]);c.tp=p[2]}
const kmaxi=(v,g,q=1,mu=1)=>Math.min(.17,(g?6.2*Math.sqrt(mu):14.2*q*mu)/(v*v+1));
// Haftung der Straße: S.mu = 1 trocken, darunter rutschig (nur wenn das eingeschaltet ist). Im Tunnel bleibt es trocken.
const haft=(S,c)=>S.mu<1&&!(S.tunnel&&c.i>=S.tunnel[0]&&c.i<S.tunnel[1])?S.mu:1;
// Rechnet das Kurventempo und die Bremspunkte für Autopilot und Fahrlehrer auf die Haftung um. Bei 1 gilt wieder die Vorgabe.
export function haftung(S,mu){S.v0??=S.v;S.mu=mu;if(mu>=1){S.v=S.v0;return S}const n=S.n,o=S.offen,ix=o?i=>kl(i,0,n-1):i=>(i%n+n)%n,
  kr=S.lx.map((_,i)=>{const a=ix(i-1),b=ix(i+1);if(a==i||b==i)return 0;const x1=S.lx[i]-S.lx[a],y1=S.ly[i]-S.ly[a],x2=S.lx[b]-S.lx[i],y2=S.ly[b]-S.ly[i];return Math.abs(wi(Math.atan2(y2,x2)-Math.atan2(y1,x1)))/((Math.hypot(x1,y1)+Math.hypot(x2,y2))/2||1)}),
  g=kr.map((k,i)=>(kr[ix(i-1)]+2*k+kr[ix(i+1)])/4),v=S.v0.map((v,i)=>Math.min(v,Math.sqrt(10.6*.80*mu/Math.max(g[i],1e-5))));
 for(let r=o?1:2;r--;)for(let i=n-1;i>=0;i--)if(!o||i<n-1)v[i]=Math.min(v[i],Math.sqrt(v[ix(i+1)]**2+2*7.4*.74*mu*S.ds));
 S.v=v.map((v,i)=>Math.max(v,S.v0[i]*Math.sqrt(mu*.74)));return S}
function wunsch(S,c,quer=0){const Ld=5.5+(S.mu<1?.46:.42)*Math.abs(c.v),q=c.i+c.f+Ld/S.ds,i=Math.floor(q)%S.n,f=q-Math.floor(q),p=S.at(S.psi,i,0),x=S.at(S.lx,i,f)-Math.sin(p)*quer,y=S.at(S.ly,i,f)+Math.cos(p)*quer,a=wi(Math.atan2(y-c.y,x-c.x)-c.psi);return 2*Math.sin(kl(a,-1.5,1.5))/Math.max(4,Math.hypot(x-c.x,y-c.y))}
// Kurventempo entlang der Ideallinie, für Fahrlehrer, Bremshilfe und Fahrlinie
const kurven=S=>{if(S.vk)return S.vk;const n=S.n,ix=S.offen?i=>kl(i,0,n-1):i=>((i%n)+n)%n;return S.vk=S.lx.map((_,i)=>{const a=ix(i-2),b=ix(i+2);if(Math.abs(b-a)<2)return 100;const x1=S.lx[i]-S.lx[a],y1=S.ly[i]-S.ly[a],x2=S.lx[b]-S.lx[i],y2=S.ly[b]-S.ly[i],k=Math.abs(wi(Math.atan2(y2,x2)-Math.atan2(y1,x1)))/((Math.hypot(x1,y1)+Math.hypot(x2,y2))/2||1);return Math.min(100,Math.sqrt(10.6/Math.max(k,1e-5)))})};
// Wie schnell man an jeder Stelle sein darf, um vor allen Kurven noch rechtzeitig bremsen zu können. Je Haftung einmal gerechnet
export function bremsprofil(S){const mu=S.mu??1;if(S.bp&&S.bpMu===mu)return S.bp;const n=S.n,q=mu<1?Math.sqrt(.8*mu):1,v=kurven(S).map(x=>x*q);for(let r=S.offen?1:2;r--;)for(let i=n-1;i>=0;i--)if(!S.offen||i<n-1)v[i]=Math.min(v[i],Math.sqrt(v[(i+1)%n]**2+2*6.4*mu*S.ds));S.bp=v;S.bpMu=mu;return v}
// Wie schnell der Fahrlehrer mit Boost höchstens fahren lässt: auf geraden Stücken ein Fünftel mehr als sonst,
// aber immer so, dass das Tempo bis zur nächsten Kurve mit ruhigem Bremsen wieder passt
export function boosttempo(S,c,teil=.86,deckel=1.2,br=11){const D=AUTOS[c.typ],n=S.n,mu=haft(S,c),ix=S.offen?i=>kl(i,0,n-1):i=>((i%n)+n)%n;
const vk=kurven(S);
 const q=teil*Math.sqrt(D.ki)*(mu<1?Math.sqrt(.8*mu):1);let v=Math.min(D.vmax*(deckel>9?1.15:1.05),S.at(S.v,c.i+1,c.f)*teil*Math.sqrt(D.ki)*deckel);const N=Math.min(80,Math.ceil(v*v/(br*mu)/S.ds));for(let j=0;j<=N;j++)v=Math.min(v,Math.sqrt((q*vk[ix(c.i+j)])**2+br*mu*Math.max(0,j-1)*S.ds));return v}
export function autopilot(S,c,{tempo=1,quer=0,vmax=99,kraft=1}={}){const D=AUTOS[c.typ],km=kmaxi(c.v,c.gras,D.grip,haft(S,c)),vt=Math.min(vmax,S.at(S.v,c.i+1,c.f)*Math.sqrt(S.mu<1?1+(D.ki-1)*.35:D.ki)*tempo*(1-Math.min(.14,Math.abs(quer)*.03))),d=vt-c.v;return{st:kl(wunsch(S,c,quer)/km,-1,1),gas:Math.min(kraft,d>.15?kl(d*.9,.15,1):0),br:d<-.5?kl(-d*.45,0,1):0,boost:!!D.boost&&kraft>.95&&d>5&&c.v>9&&(c.bo>.5||c.boAn)}}
export function schritt(S,c,inp,dt){
 const D=AUTOS[c.typ];finde(S,c);const wl=S.at(S.wl,c.i,c.f),wr=S.at(S.wr,c.i,c.f);c.gras=c.e>wl+1.1||c.e<-wr-1.1;
 const lt=dt*(inp.hilfe?(D.elektro?6:4.5)*(inp.flott||1):12);c.st+=kl(inp.st-c.st,-lt,lt);
 const mu=haft(S,c),v=Math.abs(c.v);let km=kmaxi(v,c.gras,D.grip,mu)*(D.front&&inp.gas>.9&&v>4?.95:1),k=c.st*km;
 if(inp.hilfe&&v>3)k=kl(k+.45*(inp.helf??1)*(1-.6*Math.abs(c.st))*kl(wunsch(S,c,c.aus||0),-km,km),-km,km);
 // Engstelle im Ort: Kurz vor der Kante wird das Auto weich abgefangen, sonst pendelt es beim schnellen Lenken von einer Seite zur anderen
 if(inp.hilfe&&c.v>3){const L=S.at(S.rl,c.i,c.f)-1.25,R=S.at(S.rr,c.i,c.f)-1.25;if(L+R<2.6){const w=wi(c.psi-c.tp);if(Math.abs(w)<.8){const T=.42,q=c.e+v*Math.sin(w)*T,a=q>L-.12?q-L+.12:q<.12-R?q+R-.12:0,kk=S.at(S.k,c.i,c.f),z=kl(kk-2*a/Math.max(9,(v*T)**2),-km*1.5,km*1.5);if(a>0)k=Math.min(k,z);else if(a<0)k=Math.max(k,z)}}}
 // Rutschig: Wer bremst oder voll Gas gibt, hat weniger Haftung für die Kurve, und das Auto folgt dem Lenkrad mit Verzögerung.
 // rut: wie weit die Nase schon weiter gedreht ist, als das Auto fährt (nur fürs Bild, die Reifen und den Ton)
 if(mu<1){const zieh=Math.min(.86,Math.abs(c.along)/(10.5*mu)),z=km*Math.sqrt(1-zieh*zieh),ziel=kl(k,-z,z),kr=c.kr??k;c.kr=kr+(ziel-kr)*(1-Math.exp(-dt*(1.6+4/(mu<.65?1+v*.075:.55+v*.03))));const r=v>3?kl((k-c.kr)*v*v/(9*mu),-1,1):0;c.rut=(c.rut||0)+(r-(c.rut||0))*Math.min(1,dt*3.2);k=c.kr}else{c.kr=k;c.rut=0}
 c.alat=v*v*k;c.psi=wi(c.psi+c.v*k*dt);
 // Boost: Vorrat 1..0. Ganz leer gefahren muss er erst wieder voll laden.
 const Bo=D.boost;c.boAn=!!(Bo&&inp.boost&&inp.gas>.05&&c.v>=0&&!c.boSperre&&c.bo>0);if(Bo){if(c.boAn){c.bo=Math.max(0,c.bo-dt/Bo.dauer);if(!c.bo)c.boSperre=true}else{c.bo=Math.min(1,c.bo+dt/Bo.laden);if(c.bo>=1)c.boSperre=false}}
 // Antrieb: Zugkraft bei niedrigem Tempo, darüber begrenzt die Leistung
 let a=0;if(c.schalt>0)c.schalt-=dt;
 const vm=D.vmax*(c.boAn?Bo.vmax||1.05:1),gas=c.schalt>0||v>vm?0:inp.gas;a+=gas*(c.v<0?6:Math.min(D.amax*(c.boAn?Bo.zug:1),mu<1?9.4*mu:99,D.kwt*(c.boAn?Bo.kw*Bo.extra:1)/Math.max(v,1)));
 if(inp.br){if(c.v>.4)a-=inp.br*(c.gras?6*Math.sqrt(mu):D.brems*mu);else a-=inp.br*(c.v>-7?4:0)}
 const wid=(D.cw||5.2e-4)*v*v+(gas||inp.br?0:.9)+(c.gras?1.6+.10*v:0)+Math.max(0,Math.abs(c.alat)/(D.grip*mu)-10.5)*.45*mu+(mu<1?Math.abs(c.rut||0)**1.5*(3+.10*v)+(c.gras?.14*v:0):0); // quer rutschen und tiefe Wiese kosten Tempo
 a-=Math.sign(c.v)*Math.min(wid,v/dt);a-=9.81*Math.sin(Math.atan((S.at(S.h,c.i+1,0)-S.at(S.h,c.i,0))/S.ds))*Math.cos(c.psi-c.tp)*(v>.3||gas?1:0);
 c.v+=a*dt;if(!gas&&!inp.br&&Math.abs(c.v)<.12)c.v=0;c.along+=(a-c.along)*Math.min(1,dt*8);
 c.schlupf=Math.max(0,Math.abs(c.alat)/(D.grip*mu)-9.8)/3+(inp.br>.85&&v>8?.35:0)+(gas>.9&&v<(mu<1?13:7)&&v>.5?.7:0)+(mu<1?Math.abs(c.rut)*.5:0);
 c.x+=Math.cos(c.psi)*c.v*dt;c.y+=Math.sin(c.psi)*c.v*dt;
 // Leitplanke
 finde(S,c,2);const rl=S.at(S.rl,c.i,c.f)-1.25,rr=S.at(S.rr,c.i,c.f)-1.25,ue=c.e>rl?c.e-rl:c.e<-rr?c.e+rr:0;if(c.an>0)c.an-=dt;
 if(ue){c.x+=Math.sin(c.tp)*ue;c.y-=Math.cos(c.tp)*ue;const w=wi(c.psi-c.tp),rein=Math.sin(w)*Math.sign(ue)*Math.sign(c.v||1);if(rein>0){// Beim ersten Anstoßen kostet es Tempo und rumst. Danach gleitet das Auto an der Kante entlang und dreht sich weich parallel dazu, statt bei jedem Kontakt schlagartig gerade zu springen
   if(!(c.an>0)){c.stoss=Math.max(c.stoss,rein*v);c.v*=1-.75*rein-.02}const vor=Math.cos(w)>=0,ziel=c.tp+(vor?0:Math.PI)+(vor?1:-1)*-Math.sign(ue)*.03*Math.sign(c.v||1);
   c.psi=wi(c.psi+wi(ziel-c.psi)*(1-Math.exp(-dt*11)));c.v*=1-dt*(.25+2.5*rein);c.an=.3}c.e-=ue}
 // Offene Strecke: Weiter als gut fünfzig Meter hinter die Startlinie geht es nicht, dort hört die Landschaft auf
 if(S.offen){const g=(S.start-11-c.i-c.f)*S.ds;c.ende=false;if(g>0){c.x+=Math.cos(c.tp)*g;c.y+=Math.sin(c.tp)*g;if(c.v*Math.cos(c.psi-c.tp)<0){c.v=0;c.ende=true}finde(S,c,2)}}
 // Getriebe
 if(D.elektro){c.gang=0;c.rpm=v/D.vmax*9000;c.last=gas>.05?1:0;return c}
 const GA=D.gaenge||GANG,g=GA[c.gang],r=v/g*7300;if(c.schalt<=0){if(r>7050&&c.gang<GA.length-1&&gas){c.gang++;c.schalt=.08}else if(c.gang>0&&v/GA[c.gang-1]*7300<(inp.br?6300:gas>.8?5200:3600)){c.gang--;if(v>3)c.schalt=.04}}
 c.rpm=Math.max(v<5&&gas?2600+v*250:900,v/GA[c.gang]*7300);c.last=gas>.05?1:0;return c}

// Abstand von a zu b entlang der Strecke in Metern (positiv: a liegt vorn)
export function abstand(S,a,b){let d=a.i+a.f-b.i-b.f;if(d>S.n/2)d-=S.n;if(d<-S.n/2)d+=S.n;return d*S.ds}
// Zweikampf: ausweichen, überholen, notfalls dahinter bleiben
export function zweikampf(S,c,g,o){const d=abstand(S,g,c);let ziel=0,vmax=99;
 if(d>-7&&d<9+Math.max(0,c.v-g.v)*2.2+c.v*.18){const L=S.at(S.wl,c.i,c.f)-1.2,R=-S.at(S.wr,c.i,c.f)+1.2,linie=S.at(S.e,c.i,c.f),q=c.e-g.e;
  if(Math.abs(d)<7&&Math.abs(q)>1)o.seite=q>0?1:-1;if(!o.seite)o.seite=L-g.e>g.e-R?1:-1;
  const e=kl(o.seite>0?Math.max(linie,g.e+2.75):Math.min(linie,g.e-2.75),R,L);ziel=e-linie;
  if(d>1.5&&Math.abs(q)<2.2)vmax=Math.max(3,g.v+(d-6.4)*.8)}
 else if(d>25||d<-7)o.seite=0;
 o.quer+=kl(ziel-o.quer,-o.dt*5,o.dt*5);return{quer:o.quer,vmax:Math.max(2,vmax)}}
export function beruehrung(S,a,b){const Da=AUTOS[a.typ],Db=AUTOS[b.typ],d=abstand(S,a,b),q=a.e-b.e,l=(Da.laenge+Db.laenge)/2-Math.abs(d),w=(Da.breite+Db.breite)/2-Math.abs(q);if(l<=0||w<=0)return 0;const rel=a.v-b.v;
 if(w<l*.7){const s=(q>=0?1:-1)*w/2;for(const[c,z]of[[a,s],[b,-s]]){c.x-=Math.sin(c.tp)*z;c.y+=Math.cos(c.tp)*z;c.e+=z}return Math.min(2,Math.abs(rel)*.2)}
 const[v,h]=d>0?[a,b]:[b,a],r=h.v-v.v;h.x-=Math.cos(h.tp)*l;h.y-=Math.sin(h.tp)*l;if(r>0){h.v-=r*.7;v.v+=r*.45}return Math.max(0,r)}

// Spannung im Rennen: vor = Vorsprung eines Gegners in Metern, nr = 0 oder 1. Fährt der Autopilot, wechseln sich alle vorne ab.
export function regie(S,vor,t,auto,nr=0){if(S.park)return{g:{},c:{}}; // Monza: niemand wartet auf den anderen, jedes Auto fährt, was es kann
 const m=S.eng?0:.015;if(!auto){const e=vor-(nr?-9:13);return{g:{tempo:.965-kl(e*.0016,-m-.015,.16),kraft:1-kl(e*.006,0,.4)},c:{}}}
 const e=vor-24*Math.cos(t*PI2/75+nr*2.3),z=e>0?e:-e,k={tempo:1-kl(z*.005,0,.09),kraft:1-kl(z*.02,0,.4)};return e>0?{g:k,c:{}}:{g:{},c:k}}

// Unter mehreren Gegnern zählt der, der einem am nächsten ist (neben oder vor einem)
export function naechster(S,c,andere){let b=null,m=1e9;for(const g of andere){const d=abstand(S,g,c),w=d>-7?Math.abs(d):1e6-d;if(w<m){m=w;b=g}}return b}
