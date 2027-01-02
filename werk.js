// Münzen und Werkstatt. Jedes Auto hat auf diesem Gerät sein eigenes Konto: Wer selbst fährt, verdient Münzen und kann damit
// sein Auto ausbauen (Motor, Reifen, Bremsen, Boost oder Getriebe) oder verschönern. Wie viel der Ausbau bringt, steht in physik.js.
import * as T from 'three';
const ganz=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,ORT='robin-werkstatt';
export const NAMEN=['Felix','Robin','Claus','Yvi','O.C.','Anna','Tina','Pati'],PREIS=[60,120,200],LOHN={ziel:5,blitzer:3,bestzeit:5};
const BOOST=[2,3,6,7];
// Die vier Teile, die sich ausbauen lassen
export const teile=id=>[['Motor','Mehr Kraft beim Beschleunigen'],['Reifen','Mehr Halt in den Kurven'],['Bremsen','Du kannst später bremsen'],BOOST.includes(id)?['Boost','Hält länger und lädt schneller']:['Getriebe','Schneller aus engen Kurven heraus']];
// Aussehen: [Name, Farbe, Preis, Metallanteil]. Der erste Eintrag ist immer das Original
export const WAHL={
 lack:['Lack',[['Original'],['Feuerrot',0xc20f18,40],['Orange',0xe85a0c,40],['Gelb',0xf0b400,40],['Hellblau',0x2b8be0,40],['Nachtblau',0x10286e,40],['Türkis',0x069a92,40],['Lila',0x6426c8,40],['Pink',0xe0348c,40],['Weiß',0xeceff2,40,.1],['Schwarz',0x0c0d0f,40],['Gold',0xc08a24,120,.7]]],
 felge:['Felgen',[['Original'],['Gold',0xd2a03a,40,.75],['Weiß',0xeceff2,40,.2],['Rot',0xc9141d,40,.3],['Blau',0x1f6fd8,40,.4],['Grün',0x3fbf2e,40,.3],['Schwarz',0x101113,40,.3]]],
 licht:['Licht unter dem Auto',[['Ohne'],['Blau',0x2f7dff,60],['Grün',0x35ff5a,60],['Pink',0xff3fb0,60],['Orange',0xff8a1f,60]]],
 rauch:['Reifenrauch',[['Weiß'],['Blau',0x5aa6ff,40],['Grün',0x74e060,40],['Pink',0xff7cc4,40],['Gold',0xf3c04a,40]]],
 hupe:['Hupe',[['Ohne'],['Zweiklang',0,30],['Dreiklang',0,40],['Fanfare',0,50],['Schiffshorn',0,50]]],
 schild:['Kennzeichen',[['Original'],['Gold',0xf2c04c,100]]]};
export const ARTEN=Object.keys(WAHL),farbe=(a,i)=>WAHL[a][1][i]?.[1];
// ---- Konto: m Münzen, g insgesamt verdient, k angefangener Kilometer, r Rennen, s Ausbaustufen, h Gekauftes, w was gerade dran ist, z eigene Bestzeiten
const leer=()=>({m:0,g:0,k:0,r:0,s:[0,0,0,0],h:[],w:ARTEN.map(()=>0),z:{}});
function pruefe(q){if(!q||typeof q!='object'||!ganz(q.g,0,1e6)||!ganz(q.m,0,q.g)||!Array.isArray(q.s)||q.s.length!=4||!q.s.every(x=>ganz(x,0,3)))return null;const o=leer();Object.assign(o,{m:q.m,g:q.g,k:q.k>=0&&q.k<1?+q.k:0,r:ganz(q.r,0,1e6)?q.r:0,s:q.s.slice()});
 if(Array.isArray(q.h))for(const x of q.h.slice(0,80)){const[a,i]=String(x).split('-');if(WAHL[a]?.[1][i]&&+i>0&&!o.h.includes(a+'-'+i))o.h.push(a+'-'+i)}
 if(Array.isArray(q.w))ARTEN.forEach((a,k)=>{if(o.h.includes(a+'-'+q.w[k]))o.w[k]=+q.w[k]});
 if(q.z&&typeof q.z=='object')for(const k of Object.keys(q.z).slice(0,60))if(/^[a-z0-9-]{1,40}$/.test(k)&&q.z[k]>20&&q.z[k]<3600)o.z[k]=+q.z[k];return o}
const K=NAMEN.map(leer),horcher=new Set();try{const q=JSON.parse(localStorage.getItem(ORT)||'null');if(Array.isArray(q))q.slice(0,8).forEach((x,i)=>{const o=pruefe(x);if(o)K[i]=o})}catch(e){}
const sichere=()=>{try{localStorage.setItem(ORT,JSON.stringify(K))}catch(e){}horcher.forEach(h=>h())};
export const horche=h=>horcher.add(h),konto=id=>K[id],stufen=id=>K[id].s.slice(),aussehen=id=>K[id].w.slice(),hat=(id,a,i)=>!i||K[id].h.includes(a+'-'+i);
// Aussehen, das ein anderes Gerät meldet
export const pruefeW=w=>Array.isArray(w)&&w.length==ARTEN.length&&w.every((x,k)=>ganz(x,0,WAHL[ARTEN[k]][1].length-1))?w:null;
export function stufeKaufen(id,t){const k=K[id],p=PREIS[k.s[t]];if(!p||k.m<p)return false;k.m-=p;k.s[t]++;sichere();return true}
export function kaufen(id,a,i){const k=K[id],p=WAHL[a][1][i]?.[2];if(!p||hat(id,a,i)||k.m<p)return false;k.m-=p;k.h.push(a+'-'+i);k.w[ARTEN.indexOf(a)]=i;sichere();return true}
export function waehle(id,a,i){if(!hat(id,a,i))return false;K[id].w[ARTEN.indexOf(a)]=i;sichere();return true}
// ---- Lohn nach dem Rennen. teil: gefahrene Meter je Stufe des Fahrlehrers (selbst, Fahrschüler, begleitet, Bremshilfe), weg: ganze Renndistanz, ziel: Rennzeit oder 0,
// blitzer: true, wenn es Blitzer gab und keiner ausgelöst hat, art: Kennung für die eigene Bestzeit
// Mit Hilfe gibt es weniger: selbst, Fahrschüler, begleitet, Bremshilfe
export const ANTEIL=[1,.5,.7,.9];
export function lohn(id,{teil,weg,ziel,blitzer,art}){const k=K[id],st=teil.indexOf(Math.max(...teil)),alle=teil.reduce((a,b)=>a+b,0),L={km:0,ziel:0,blitzer:0,bestzeit:0,summe:0};
 const n=k.k+teil.reduce((a,m,i)=>a+m*ANTEIL[i],0)/1000;L.km=Math.floor(n+1e-6);k.k=Math.max(0,n-L.km);
 if(ziel&&alle>weg*.8){const h=x=>Math.round(x*ANTEIL[st]);L.ziel=h(LOHN.ziel);if(blitzer)L.blitzer=h(LOHN.blitzer);const s=art+['','-s','-b','-h'][st],v=k.z[s];if(v&&ziel<v-.05)L.bestzeit=h(LOHN.bestzeit);if(!v||ziel<v)k.z[s]=Math.round(ziel*100)/100;k.r++}
 L.summe=L.km+L.ziel+L.blitzer+L.bestzeit;k.m+=L.summe;k.g+=L.summe;if(alle>0)sichere();return L}
// Was das Konto als Nächstes hergibt: die günstigste offene Ausbaustufe
export const reicht=id=>K[id].s.some(s=>s<3&&PREIS[s]<=K[id].m);
// ---- Stand mitnehmen: als Link auf ein anderes Gerät. Je Auto gilt das Konto, auf dem insgesamt mehr verdient wurde, so wird nichts doppelt gezählt
export const link=()=>'#stand='+btoa(unescape(encodeURIComponent(JSON.stringify(K)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export function ausLink(h){const m=/^#stand=([A-Za-z0-9_-]{4,40000})$/.exec(h);if(!m)return-1;try{const q=JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')))));if(!Array.isArray(q))return-1;let n=0;q.slice(0,8).forEach((x,i)=>{const o=pruefe(x);if(o&&(o.g>K[i].g||o.g==K[i].g&&o.m<K[i].m)){for(const k in K[i].z)o.z[k]=Math.min(o.z[k]||1e9,K[i].z[k]);K[i]=o;n++}});if(n)sichere();return n}catch(e){return-1}}
// ---- Aussehen aufs Auto bringen. Garage und Rennen teilen sich die Materialien, deshalb genügt ein Aufruf
const FELGE=[/^Felge$/,/^Felge9$/,/^Schwarz3$/,/^Anthrazit$/,/^Chrom$/,/^Bronze$/,/^(Schwarz7|Lack7)$/,/^Weiss8$/],LACK=['Lack','Lack9','Lack3','Lack4','Lack5','Lack6','Lack7','Lack8'];
// Beim Laden: Die Felgen bekommen ein eigenes Material, sonst würde sich mit ihnen auch der Chrom am Rest des Autos ändern
export function felgen(id,scene){const neu=new Map();scene.traverse(o=>{if(!o.isMesh||!FELGE[id].test(o.material.name))return;for(let p=o;p;p=p.parent)if(/^Rad_/.test(p.name)){const m=o.material;if(!neu.has(m)){const k=m.clone();k.name='Felgenfarbe';neu.set(m,k)}o.material=neu.get(m);return}});return scene}
const bunt=new Map();
// Patis Lack ist ein Bild mit Farbverlauf und Muster: Nur das Grün wird umgefärbt, das Muster bleibt
function umfaerben(map,f){if(bunt.has(f))return bunt.get(f);const i=map.image,c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=g.getImageData(0,0,c.width,c.height),p=d.data,z=[f>>16&255,f>>8&255,f&255];
 for(let k=0;k<p.length;k+=4){const r=p[k],gr=p[k+1],b=p[k+2];if(gr-r<22||gr-b<12||r>140&&b>150)continue;const h=.34+.70*Math.min(1,gr/205);p[k]=z[0]*h;p[k+1]=z[1]*h;p[k+2]=z[2]*h}
 g.putImageData(d,0,0);const t=new T.CanvasTexture(c);for(const q of['flipY','colorSpace','wrapS','wrapT','anisotropy','channel','minFilter','magFilter'])t[q]=map[q];t.repeat.copy(map.repeat);t.offset.copy(map.offset);bunt.set(f,t);return t}
export function gestalte(id,scene,w){w=pruefeW(w)||ARTEN.map(()=>0);const u=scene.userData;u.werk??=(()=>{const L={lack:new Set(),felge:new Set(),schild:new Set()};scene.traverse(o=>{if(!o.isMesh)return;const n=o.material.name;if(n==LACK[id])L.lack.add(o.material);else if(n=='Felgenfarbe')L.felge.add(o.material);else if(/^Kennzeichen/.test(n))L.schild.add(o.material)});
  const alt=new Map();for(const a in L)for(const m of L[a])alt.set(m,{c:m.color.clone(),me:m.metalness,r:m.roughness,map:m.map});return{L,alt}})();
 for(const a in u.werk.L){const e=WAHL[a][1][w[ARTEN.indexOf(a)]];for(const m of u.werk.L[a]){const v=u.werk.alt.get(m);m.metalness=e[3]??v.me;m.roughness=v.r;if(a=='schild'){m.color.copy(v.c);if(e[1]){m.color.set(e[1]);m.metalness=.35;m.roughness=.3}}else if(a=='lack'&&v.map)m.map=e[2]?umfaerben(v.map,e[1]):v.map;else if(e[2])m.color.set(e[1]);else m.color.copy(v.c)}}}
// Lichtschein unter dem Auto
let schein=null;export function glimmer(sx,sz){if(!schein){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),v=g.createRadialGradient(64,64,10,64,64,64);v.addColorStop(0,'rgba(255,255,255,1)');v.addColorStop(.55,'rgba(255,255,255,.62)');v.addColorStop(.8,'rgba(255,255,255,.17)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,128,128);schein=new T.CanvasTexture(c);schein.colorSpace=T.SRGBColorSpace}
 const o=new T.Mesh(new T.PlaneGeometry(sx,sz),new T.MeshBasicMaterial({name:'Unterlicht',map:schein,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.85,polygonOffset:true,polygonOffsetFactor:-10,polygonOffsetUnits:-20,fog:false}));o.rotation.x=-Math.PI/2;o.renderOrder=3;o.visible=false;o.userData.stelle=w=>{const f=farbe('licht',w?.[ARTEN.indexOf('licht')]||0);o.visible=!!f;if(f)o.material.color.set(f)};return o}
// ---- Hupen, alle selbst berechnet. v Lautstärke, seite -1..1
export function hupton(A,ziel,art,v=1,seite=0){if(!A||!ziel||!art||A.state!='running')return;const t=A.currentTime+.01,l=A.createBiquadFilter(),g=A.createGain(),p=A.createStereoPanner?.();l.type='lowpass';l.frequency.value=art==4?620:1700;l.Q.value=.5;g.gain.value=.17*v;l.connect(g);if(p){p.pan.value=seite;g.connect(p);p.connect(ziel)}else g.connect(ziel);
 let ende=0;const ton=(f,ab,d,s=1,form='sawtooth')=>{const o=A.createOscillator(),e=A.createGain();o.type=form;o.frequency.value=f;e.gain.setValueAtTime(0,t+ab);e.gain.linearRampToValueAtTime(s,t+ab+.025);e.gain.setValueAtTime(s,t+ab+d-.05);e.gain.linearRampToValueAtTime(0,t+ab+d);o.connect(e);e.connect(l);o.start(t+ab);o.stop(t+ab+d+.02);ende=Math.max(ende,ab+d)};
 if(art==1){ton(392,0,.42);ton(494,0,.42)}else if(art==2){ton(349,0,.6,.8);ton(440,0,.6,.8);ton(523,0,.6,.8)}else if(art==3)[[440,0,.12],[554,.14,.12],[659,.28,.12],[880,.42,.16],[659,.60,.12],[880,.74,.42]].forEach(([f,a,d])=>{ton(f,a,d,.9);ton(f*1.005,a,d,.5)});else{ton(98,0,1.15,1.2);ton(123.5,0,1.15,.9);ton(98.7,0,1.15,.8)}
 setTimeout(()=>{(p||g).disconnect()},(ende+.3)*1000)}
