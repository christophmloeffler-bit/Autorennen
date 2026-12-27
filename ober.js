// Oberflächen für die Orte: Bruchstein, Sandstein, Pflaster, Dachpfannen, Klinker. Alles wird beim Laden einmal gerechnet, es kommen keine Dateien dazu.
// Licht und Fugenschatten sind leicht mit ins Farbbild gerechnet, so wirken sie auch auf Handys ohne Reliefbild.
import * as T from 'three';
import {flaeche,feld,RAUSCH} from './grafik.js';
// eigene Zufallsfolge, damit Bäume und Häuser beim Ändern einer Oberfläche an ihrem Platz bleiben
let sd=4711;const zu=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},kl=(v,a,b)=>Math.min(b,Math.max(a,v)),sst=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x)},hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
// Verband aus zx mal zy Steinen, nahtlos. un: Unregelmäßigkeit, fu: Fugenbreite, ru: Rundung (in Steinhöhen), farben: Töne [r,g,b], fuge: Fugenfarbe
export function steine(n,{zx,zy,un=.2,fu=.05,ru=.16,farben,fuge,versatz=.5,fleck=.3,streu=.22,relief=2.2,hoch=true}){
 const a=feld(n,8,5,.6),b=feld(n,32,3,.6),reihe=[0];for(let j=1;j<zy;j++)reihe.push((j+(zu()-.5)*un*.8)/zy);reihe.push(1);
 const sp=reihe.slice(0,-1).map((_,j)=>{const o=(j%2)*versatz/zx+zu()*un*.4/zx,l=[];for(let i=0;i<zx;i++)l.push(o+(i+(zu()-.5)*un)/zx);return l}),W=n/zx,Hh=n/zy,ton=sp.map(l=>l.map(()=>{const f=farben[zu()*farben.length|0],v=1+(zu()-.5)*2*streu;return[f[0]*v,f[1]*v,f[2]*v,zu()]}));
 let zeile=-1,J=0;return flaeche(n,(i,x,y,q)=>{if(y!=zeile){zeile=y;while(J<zy-1&&y/n>=reihe[J+1])J++;if(y/n<reihe[J])J=0}
   const l=sp[J];let u=x/n,k=0;while(k<zx&&u>=l[k])k++;const A=k?l[k-1]:l[zx-1]-1,B=k<zx?l[k]:l[0]+1,s=(k+zx-1)%zx,w=(a[i]-.5)*.10*un*3,
    dx=Math.min(u-A,B-u)*n/Hh+w,dy0=(y/n-reihe[J])*n/Hh,dy1=(reihe[J+1]-y/n)*n/Hh,dy=Math.min(dy0,dy1)+w,d=Math.min(dx,dy)-fu/2,c=ton[J][s];
   if(d<0){const v=.86+a[i]*.3;q[0]=fuge[0]*v;q[1]=fuge[1]*v;q[2]=fuge[2]*v;q[3]=b[i]*.12;q[4]=.98;return}
   const e=sst(0,ru,d),li=(1-e)*(dy0<dy1&&dy<=dx?.09:dy1<dy0&&dy<=dx?-.12:-.03),v=(1-fleck*.5+fleck*a[i])*(.9+.2*b[i])*(.80+.20*e+li);q[0]=c[0]*v;q[1]=c[1]*v;q[2]=c[2]*v;q[3]=.25+e*.75*(1-un*.3+c[3]*un*.6)+(b[i]-.5)*.22;q[4]=.80+b[i]*.18},relief,hoch)}
// Dachpfannen: gewölbt, unten überlappend, einzelne dunkler oder mit Moos
export function pfannen(n,hoch){const Z=8,a=feld(n,6,5),b=feld(n,n/8,2),P=n/Z;return flaeche(n,(i,x,y,q)=>{const J=y/P|0,I=x/P|0,u=x/P-I,v=y/P-J,h=hash(I+3,J+11),g=hash(I*7+1,J+5),wo=Math.pow(Math.sin(Math.PI*kl(u*1.18,0,1)),.8),rin=u>.85?1:0,lip=sst(.90,.985,v),mo=sst(.56,.72,a[i])*.5;
  let l=(.80+h*.30)*(g>.93?.72:1)*(.72+.34*wo)*(rin?.62:1)*(1+.10*sst(.70,.90,v))*(1-.62*lip)*(1-.30*sst(.09,0,v))*(.93+.14*b[i]);const r=176*l,gr=88*l,bl=62*l;q[0]=r*(1-mo)+86*l*mo;q[1]=gr*(1-mo)+88*l*mo;q[2]=bl*(1-mo)+58*l*mo;q[3]=wo*.62+v*.55-lip*.9;q[4]=.74+b[i]*.2},hoch?2.6:1,hoch)}
export const bruchstein=(n,hoch)=>steine(n,{zx:6,zy:9,un:.62,fu:.10,ru:.24,versatz:.5,fleck:.55,streu:.15,relief:1.7,hoch,farben:[[156,132,108],[170,140,112],[138,120,104],[148,112,88],[126,116,106],[178,152,122]],fuge:[118,106,94]});
export const sandstein=(n,hoch)=>steine(n,{zx:5,zy:8,un:.16,fu:.06,ru:.10,versatz:.5,fleck:.42,streu:.13,relief:1.6,hoch,farben:[[186,134,98],[170,116,82],[196,150,112],[160,104,74],[182,140,108]],fuge:[196,176,150]});
export const gehweg=(n,hoch)=>steine(n,{zx:8,zy:16,un:.0,fu:.07,ru:.13,versatz:.5,fleck:.42,streu:.09,relief:1.5,hoch,farben:[[156,152,145],[148,144,138],[164,158,149]],fuge:[104,99,91]});
export const kopfstein=(n,hoch)=>steine(n,{zx:20,zy:20,un:.34,fu:.13,ru:.42,versatz:.5,fleck:.4,streu:.17,relief:2.4,hoch,farben:[[112,110,108],[126,120,114],[98,98,100],[134,126,116]],fuge:[62,57,50]});
// Hof- und Nebenstraßenbelag: grobe Körnung, ausgebesserte Stellen, feine Risse
export const belag=(n,hoch)=>{const a=feld(n,4,5),b=feld(n,n/4,2,.8),r=feld(n,3,7,.62);return flaeche(n,(i,x,y,q)=>{const s=zu(),k=Math.abs(r[i]-.5)<.004&&a[i]>.48?1:0,f=sst(.60,.64,a[i]);let v=104+(a[i]-.5)*34+(b[i]-.5)*62+(s-.5)*26-f*20;if(s>.97)v+=34;if(k)v*=.6;q[0]=v+1;q[1]=v;q[2]=v-1;q[3]=(b[i]-.5)+s*.4-k*.8;q[4]=.93},1.3,hoch)};
// Hauswände: Regenspuren und Flecken nach Weltort, damit nicht jedes Haus wie frisch gestrichen aussieht
export const witter=m=>{m.onBeforeCompile=h=>{h.uniforms.gR={value:RAUSCH()};h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWt;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWt=(modelMatrix*vec4(transformed,1.)).xyz;');
  h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D gR;varying vec3 vWt;').replace('#include <map_fragment>','#include <map_fragment>\n{float s=(vWt.x+vWt.z)*.7;float a=texture2D(gR,vec2(s*.31,vWt.y*.022)).r,b=texture2D(gR,vec2(s*.043,vWt.y*.06+.3)).r;diffuseColor.rgb*=vec3(1.)-vec3(.10,.105,.12)*smoothstep(.46,.85,a)-vec3(.13,.135,.15)*smoothstep(.42,.75,b);}')};m.customProgramCacheKey=()=>'witter';return m};
// Fahrbahn: Fahrspuren glatter und dunkler, Ölspur in der Mitte, heller Staub am Rand. u läuft von 0 bis 2 über beide Fahrstreifen
export const spurig=m=>{const alt=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=h=>{alt(h);h.fragmentShader=h.fragmentShader.replace('#include <alphamap_fragment>',`{float u=vMapUv.x,l=fract(u),g=texture2D(gR,vec2(l*.6,vMapUv.y*.11)).r,a=exp(-pow((l-.25)/.085,2.))+exp(-pow((l-.75)/.085,2.)),o=exp(-pow((l-.5)/.06,2.)),r=smoothstep(.10,.0,min(u,2.-u));diffuseColor.rgb*=1.-.17*a*(.45+g)-.10*o*g+.16*r*g;}\n#include <alphamap_fragment>`)};m.customProgramCacheKey=()=>k+'spur';return m};
