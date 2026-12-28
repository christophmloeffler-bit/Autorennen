// Fahrphysik und Autopilot. Strecke: Mittellinie alle ~5 m, Links ist positiv.
// Streckenverlauf und Breiten (strecke.json): TUMFTM racetrack-database, LGPL-3.0, github.com/TUMFTM/racetrack-database. Höhen, Ideallinie und Umgebung selbst ergänzt.
// Monaco (monaco.json): Verlauf aus bacinger/f1-circuits, MIT, github.com/bacinger/f1-circuits. Höhen, Breiten und Stadt nachempfunden.
const PI2=Math.PI*2,kl=(x,a,b)=>x<a?a:x>b?b:x,wi=a=>{a%=PI2;return a>Math.PI?a-PI2:a<-Math.PI?a+PI2:a};
// ---- Die Autos. Hier lassen sich alle Werte leicht ändern.
// kw/t: Leistung je Tonne, amax: Zugkraft in m/s², vmax in m/s, grip: Haftung, rad/radstand/laenge/breite in m
export const AUTOS=[
 {name:'Felix',info:'schwarzer Pickup',kwt:197,amax:7.4,vmax:63.5,grip:1,ki:1,rad:.5,radstand:3.25,laenge:4.9,breite:2.06},
 {name:'Robin',info:'oranger Rennwagen',kwt:197,amax:7.4,vmax:63.5,grip:1,ki:1,rad:.355,radstand:2.72,laenge:4.6,breite:1.98,ton:'robin'},
 // Claus: elektrischer Fronttriebler nach Datenblatt: 170 kW, 1.730 kg, 0-100 km/h in 5,9 s, 200 km/h, ein Gang.
 // Weniger Leistung als die V12-Autos, dafür mehr Haftung in Kurven (Spielbalance).
 {name:'Claus',info:'Elektro-Flitzer mit Boost',kwt:170/1.73,amax:5.35,vmax:200/3.6,grip:1.22,ki:1.22,rad:.325,radstand:2.56,laenge:3.9,breite:1.8,elektro:true,front:true,ton:'claus',
  boost:{dauer:6,laden:18,kw:190/170,extra:1.45,zug:1.3}},
 // Yvi: leichtes Cabrio mit Turbomotor, zieht aus dem Stand am kräftigsten; der Boost ist hier zusätzlicher Ladedruck
 {name:'Yvi',info:'rotes Turbo-Cabrio',kwt:190,amax:7.9,vmax:62,grip:1.05,ki:1.04,rad:.33,radstand:2.49,laenge:3.85,breite:1.82,klang:1.22,
  boost:{dauer:4,laden:18,kw:1.15,extra:1.25,zug:1.12}},
 // O.C.: klassischer Roadster mit großem V8, ohne Boost, dafür mehr Leistung und das höchste Endtempo
 {name:'O.C.',info:'dunkelblauer Retro-Roadster',kwt:212,amax:7.7,vmax:67,grip:1.02,ki:1.01,rad:.335,radstand:2.53,laenge:4.1,breite:1.86,klang:.9},
 // Anna: großer Sportkombi mit V8-Biturbo, schwerer im Antritt, dafür hohes Endtempo und ruhige Straßenlage
 {name:'Anna',info:'dunkelgrüner Sportkombi',kwt:197,amax:7.4,vmax:65,grip:1.03,ki:1.02,rad:.355,radstand:2.94,laenge:4.85,breite:1.87,klang:.84},
 // Tina: elektrisches Coupé-Cabrio mit Klappdach, ein Gang, voller Zug aus dem Stand, kurzer Boost
 {name:'Tina',info:'silbernes Elektro-Cabrio',kwt:178,amax:6.9,vmax:61.5,grip:1.05,ki:1.04,rad:.35,radstand:2.68,laenge:4.35,breite:1.91,elektro:true,ton:'claus',
  boost:{dauer:4,laden:18,kw:1.12,extra:1.25,zug:1.12}},
 // Pati: flacher Straßentuner mit Turbo, klebt gut in Kurven, kurzer Boost aus der Lachgasflasche
 {name:'Pati',info:'violett-türkiser Straßentuner',kwt:189,amax:7.6,vmax:63,grip:1.06,ki:1.04,rad:.34,radstand:2.62,laenge:4.45,breite:1.93,klang:1.12,
  boost:{dauer:4,laden:18,kw:1.15,extra:1.25,zug:1.12}}]; // kw: 190 statt 170 kW, extra/zug: Spielzuschlag, damit man ihn deutlich spürt
export const GANG=[1,2,3,4,5,6,7,8].map(g=>g*28/3.6);
export function strecke(S){
 S.n=S.x.length;S.ds=S.L/S.n;const n=S.n;
 S.at=(a,i,f)=>{i=((i%n)+n)%n;return a[i]+(a[(i+1)%n]-a[i])*f};
 S.punkt=(i,f,e)=>{const k=((i%n)+n)%n,j=(k+1)%n,p=S.psi[k]+wi(S.psi[j]-S.psi[k])*f;return[S.at(S.x,i,f)-Math.sin(p)*e,S.at(S.y,i,f)+Math.cos(p)*e,p]};
 S.lx=[];S.ly=[];for(let i=0;i<n;i++){const p=S.punkt(i,0,S.e[i]);S.lx.push(p[0]);S.ly.push(p[1])}
 return S}
// Dieselbe Strecke andersherum: Links und rechts tauschen, die Ideallinie bleibt, das Tempo wird neu berechnet
export function gegenrichtung(S){
 const n=S.x.length,um=a=>a.slice().reverse(),q=i=>n-1-i,U={...S,x:um(S.x),y:um(S.y),h:um(S.h),psi:um(S.psi).map(p=>wi(p+Math.PI)),k:um(S.k).map(k=>-k),e:um(S.e).map(e=>-e),wl:um(S.wr),wr:um(S.wl),rl:um(S.rr),rr:um(S.rl),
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
export function autopilot(S,c,{tempo=1,quer=0,vmax=99,kraft=1}={}){const D=AUTOS[c.typ],km=kmaxi(c.v,c.gras,D.grip,haft(S,c)),vt=Math.min(vmax,S.at(S.v,c.i+1,c.f)*Math.sqrt(S.mu<1?1+(D.ki-1)*.35:D.ki)*tempo*(1-Math.min(.14,Math.abs(quer)*.03))),d=vt-c.v;return{st:kl(wunsch(S,c,quer)/km,-1,1),gas:Math.min(kraft,d>.15?kl(d*.9,.15,1):0),br:d<-.5?kl(-d*.45,0,1):0,boost:!!D.boost&&kraft>.95&&d>5&&c.v>9&&(c.bo>.5||c.boAn)}}
export function schritt(S,c,inp,dt){
 const D=AUTOS[c.typ];finde(S,c);const wl=S.at(S.wl,c.i,c.f),wr=S.at(S.wr,c.i,c.f);c.gras=c.e>wl+1.1||c.e<-wr-1.1;
 const lt=dt*(inp.hilfe?(D.elektro?6:4.5)*(inp.flott||1):12);c.st+=kl(inp.st-c.st,-lt,lt);
 const mu=haft(S,c),v=Math.abs(c.v);let km=kmaxi(v,c.gras,D.grip,mu)*(D.front&&inp.gas>.9&&v>4?.95:1),k=c.st*km;
 if(inp.hilfe&&v>3)k=kl(k+.45*(inp.helf??1)*(1-.6*Math.abs(c.st))*kl(wunsch(S,c,c.aus||0),-km,km),-km,km);
 // Rutschig: Wer bremst oder voll Gas gibt, hat weniger Haftung für die Kurve, und das Auto folgt dem Lenkrad mit Verzögerung.
 // rut: wie weit die Nase schon weiter gedreht ist, als das Auto fährt (nur fürs Bild, die Reifen und den Ton)
 if(mu<1){const zieh=Math.min(.86,Math.abs(c.along)/(10.5*mu)),z=km*Math.sqrt(1-zieh*zieh),ziel=kl(k,-z,z),kr=c.kr??k;c.kr=kr+(ziel-kr)*(1-Math.exp(-dt*(1.6+4/(mu<.65?1+v*.075:.55+v*.03))));const r=v>3?kl((k-c.kr)*v*v/(9*mu),-1,1):0;c.rut=(c.rut||0)+(r-(c.rut||0))*Math.min(1,dt*3.2);k=c.kr}else{c.kr=k;c.rut=0}
 c.alat=v*v*k;c.psi=wi(c.psi+c.v*k*dt);
 // Boost: Vorrat 1..0. Ganz leer gefahren muss er erst wieder voll laden.
 const Bo=D.boost;c.boAn=!!(Bo&&inp.boost&&inp.gas>.05&&c.v>=0&&!c.boSperre&&c.bo>0);if(Bo){if(c.boAn){c.bo=Math.max(0,c.bo-dt/Bo.dauer);if(!c.bo)c.boSperre=true}else{c.bo=Math.min(1,c.bo+dt/Bo.laden);if(c.bo>=1)c.boSperre=false}}
 // Antrieb: Zugkraft bei niedrigem Tempo, darüber begrenzt die Leistung
 let a=0;if(c.schalt>0)c.schalt-=dt;
 const vm=D.vmax*(c.boAn?1.05:1),gas=c.schalt>0||v>vm?0:inp.gas;a+=gas*(c.v<0?6:Math.min(D.amax*(c.boAn?Bo.zug:1),mu<1?9.4*mu:99,D.kwt*(c.boAn?Bo.kw*Bo.extra:1)/Math.max(v,1)));
 if(inp.br){if(c.v>.4)a-=inp.br*(c.gras?6*Math.sqrt(mu):10.5*mu);else a-=inp.br*(c.v>-7?4:0)}
 const wid=5.2e-4*v*v+(gas||inp.br?0:.9)+(c.gras?1.6+.10*v:0)+Math.max(0,Math.abs(c.alat)/(D.grip*mu)-10.5)*.45*mu+(mu<1?Math.abs(c.rut||0)**1.5*(3+.10*v)+(c.gras?.14*v:0):0); // quer rutschen und tiefe Wiese kosten Tempo
 a-=Math.sign(c.v)*Math.min(wid,v/dt);a-=9.81*Math.sin(Math.atan((S.at(S.h,c.i+1,0)-S.at(S.h,c.i,0))/S.ds))*Math.cos(c.psi-c.tp)*(v>.3||gas?1:0);
 c.v+=a*dt;if(!gas&&!inp.br&&Math.abs(c.v)<.12)c.v=0;c.along+=(a-c.along)*Math.min(1,dt*8);
 c.schlupf=Math.max(0,Math.abs(c.alat)/(D.grip*mu)-9.8)/3+(inp.br>.85&&v>8?.35:0)+(gas>.9&&v<(mu<1?13:7)&&v>.5?.7:0)+(mu<1?Math.abs(c.rut)*.5:0);
 c.x+=Math.cos(c.psi)*c.v*dt;c.y+=Math.sin(c.psi)*c.v*dt;
 // Leitplanke
 finde(S,c,2);const rl=S.at(S.rl,c.i,c.f)-1.25,rr=S.at(S.rr,c.i,c.f)-1.25,ue=c.e>rl?c.e-rl:c.e<-rr?c.e+rr:0;
 if(ue){c.x+=Math.sin(c.tp)*ue;c.y-=Math.cos(c.tp)*ue;const w=wi(c.psi-c.tp),rein=Math.sin(w)*Math.sign(ue)*Math.sign(c.v||1);if(rein>0){c.stoss=Math.max(c.stoss,rein*v);const vor=Math.cos(w)>=0;c.psi=wi(c.tp+(vor?0:Math.PI)+(vor?1:-1)*-Math.sign(ue)*.05*Math.sign(c.v||1));c.v*=1-.75*rein-.02}c.e-=ue}
 // Getriebe
 if(D.elektro){c.gang=0;c.rpm=v/D.vmax*9000;c.last=gas>.05?1:0;return c}
 const g=GANG[c.gang],r=v/g*7300;if(c.schalt<=0){if(r>7050&&c.gang<GANG.length-1&&gas){c.gang++;c.schalt=.08}else if(c.gang>0&&v/GANG[c.gang-1]*7300<(inp.br?6300:gas>.8?5200:3600)){c.gang--;if(v>3)c.schalt=.04}}
 c.rpm=Math.max(v<5&&gas?2600+v*250:900,v/GANG[c.gang]*7300);c.last=gas>.05?1:0;return c}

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
export function regie(S,vor,t,auto,nr=0){const m=S.eng?0:.015;if(!auto){const e=vor-(nr?-9:13);return{g:{tempo:.965-kl(e*.0016,-m-.015,.16),kraft:1-kl(e*.006,0,.4)},c:{}}}
 const e=vor-24*Math.cos(t*PI2/75+nr*2.3),z=e>0?e:-e,k={tempo:1-kl(z*.005,0,.09),kraft:1-kl(z*.02,0,.4)};return e>0?{g:k,c:{}}:{g:{},c:k}}

// Unter mehreren Gegnern zählt der, der einem am nächsten ist (neben oder vor einem)
export function naechster(S,c,andere){let b=null,m=1e9;for(const g of andere){const d=abstand(S,g,c),w=d>-7?Math.abs(d):1e6-d;if(w<m){m=w;b=g}}return b}
