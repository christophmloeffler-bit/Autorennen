// Leben am Streckenrand von Ranstadt nach Merkenfritz: Zuschauer, die sich nach den Autos umdrehen und winken, Kühe auf den Weiden,
// Vogelschwärme, Störche, Rauch aus den Schornsteinen, Kirchenglocken. Nur Bild und Ton: Alles steht außerhalb der Fahrbahnbegrenzung,
// nichts davon wirkt auf das Fahren, und jedes Gerät rechnet für sich. Bewegt wird fast alles im Grafikprogramm.
import * as T from 'three';
import {zu as zu_} from './ton.js';
import {hash} from './welt.js';
import {STREIFEN,WEIDEN,KINDER,V as VO} from './orte.js';
const G2=6.28318,WEISS=new T.Color(1,1,1);
// ---- Körper aus Ringen: jeder Ring [Lage, Mitte a, Mitte b, Radius a, Radius b], Achse 'y' (stehend) oder 'x' (liegend)
function koerper(){const p=[],ix=[],t=[],g=[];const X={p,ix,t,g,
 rohr(r,m,teil,glied=0,achse='y',zu=3,eck=1){const o=p.length/3,e=x=>Math.sign(x)*Math.abs(x)**eck;for(const[l,a,b,ra,rb]of r)for(let k=0;k<m;k++){const w=(k+(eck<1?.5:0))/m*G2,u=a+e(Math.cos(w))*ra,v=b+e(Math.sin(w))*rb;achse=='y'?p.push(u,l,v):p.push(l,u,v);t.push(teil);g.push(glied)}
  const dreh=(r[r.length-1][0]>r[0][0])==(achse=='y');for(let q=0;q<r.length-1;q++)for(let k=0;k<m;k++){const A=o+q*m+k,B=o+q*m+(k+1)%m,C=A+m,D=B+m;dreh?ix.push(A,C,B,B,C,D):ix.push(A,B,C,B,D,C)}
  const kappe=(q,um)=>{const s=o+q*m;for(let k=1;k<m-1;k++)um?ix.push(s,s+k,s+k+1):ix.push(s,s+k+1,s+k)};if(zu&1)kappe(0,dreh);if(zu&2)kappe(r.length-1,!dreh);return X},
 kugel(x,y,z,a,b,c,m,teil,glied=0,h=4){const r=[];for(let i=0;i<=h;i++){const w=-Math.PI/2+i/h*Math.PI,q=Math.max(.04,Math.cos(w));r.push([y+Math.sin(w)*b,x,z,a*q,c*q])}return X.rohr(r,m,teil,glied)},
 platte(e,teil,glied=0){const o=p.length/3;for(const q of e){p.push(...q);t.push(teil);g.push(glied)}ix.push(o,o+1,o+2,o,o+2,o+3);return X},
 fertig(){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('aT',new T.Float32BufferAttribute(t,1));q.setAttribute('aG',new T.Float32BufferAttribute(g,1));q.setIndex(ix);q.computeVertexNormals();return q}};return X}
// Mensch, 1,75 m, blickt nach +x, Arme hängen. Teile: 0 Oberteil, 1 Hose, 2 Haut, 3 Haar, 4 Schuhe, 5 langes Haar, 6/7 Fahne weiß/schwarz, 8 Unterarm. Glieder: 1/2 rechter Ober-/Unterarm, 3/4 linker
function mensch(fein){const m=fein?8:5,K=koerper();
 for(const s of[1,-1]){K.rohr([[.07,-.005,s*.095,.042,.040],[.30,-.012,s*.095,.056,.054],[.48,.004,s*.092,.056,.056],[.70,.004,s*.088,.074,.074],[.90,0,s*.080,.092,.082]],m,1,0,'y',0);K.rohr([[0,.040,s*.100,.125,.048],[.045,.036,s*.100,.120,.047],[.10,-.004,s*.097,.060,.044]],m,4)}
 K.rohr([[.80,0,0,.108,.158],[.94,.004,0,.108,.152],[1.06,.006,0,.104,.146],[1.22,.010,0,.116,.168],[1.35,.002,0,.108,.186],[1.43,-.008,0,.078,.140],[1.48,-.010,0,.052,.066]],fein?10:6,0,0,'y',1);
 K.rohr([[1.45,-.008,0,.048,.050],[1.56,.004,0,.046,.048]],m,2,0,'y',0);K.kugel(.014,1.638,0,.092,.120,.076,fein?10:6,2,0,fein?6:4);K.kugel(-.020,1.682,0,.103,.102,.092,fein?10:6,3,0,fein?6:4);K.kugel(-.056,1.555,0,.056,.150,.094,m,5);
 if(fein){K.kugel(.106,1.622,0,.018,.024,.014,4,2,0,2);for(const s of[1,-1]){K.kugel(.0835,1.652,s*.032,.010,.0085,.013,5,4,0,2);K.kugel(.004,1.634,s*.078,.020,.030,.012,5,2,0,2)}K.kugel(.0855,1.582,0,.010,.006,.022,5,9,0,2)}
 for(const s of[1,-1]){const a=s>0?1:3,z=s*.205;K.rohr([[1.415,0,z-s*.02,.050,.040],[1.36,0,z,.054,.050],[1.12,0,z+s*.006,.041,.040]],m,0,a);K.rohr([[1.13,0,z+s*.006,.040,.039],[.90,0,z+s*.006,.029,.028]],m,8,a+1);K.kugel(0,.845,z+s*.006,.036,.062,.022,m,2,a+1,3)}
 // Fahne in der rechten Hand, zeigt bei erhobenem Arm nach oben
 K.rohr([[.86,0,.211,.008,.008],[.22,0,.211,.008,.008]],3,4,2,'y',0);const o=.60;for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x0=-.008-i*.13,x1=x0-.13,y0=o-j*.125,y1=y0-.125;K.platte([[x0,y0,.211],[x1,y0,.211],[x1,y1,.211],[x0,y1,.211]],(i+j)%2?7:6,2)}
 return K.fertig()}
// Kuh, blickt nach +x. Teile: 0 Fell, 1 Maul/Euter, 2 Hufe, 3 Horn. Glieder: 1 Hals und Kopf, 2 Beine, 3 Schwanz
function kuh(fein){const m=fein?10:6,K=koerper();
 K.rohr([[-1.06,1.14,0,.17,.13],[-1.00,1.10,0,.27,.25],[-.74,1.04,0,.34,.32],[-.30,.97,0,.41,.37],[.15,.96,0,.42,.37],[.52,.97,0,.41,.31],[.76,1.00,0,.36,.24],[.92,1.06,0,.26,.17]],m,0,0,'x',3,.72);
 for(const x of[-.76,.58])for(const s of[1,-1])K.rohr([[0,x+.02,s*.17,.055,.050],[.09,x+.01,s*.17,.050,.045]],5,2,2).rohr([[.09,x+.01,s*.17,.044,.042],[.36,x-(x<0?.06:0),s*.17,.058,.052],[.60,x+(x<0?.03:0),s*.175,.120,.080],[.86,x+(x<0?.08:.02),s*.17,.19,.12]],5,0,2,'y',0);
 K.rohr([[.66,1.06,0,.31,.19],[.94,1.17,0,.24,.135],[1.16,1.30,0,.16,.11]],m,0,1,'x',0).rohr([[1.05,1.36,0,.10,.10],[1.12,1.35,0,.155,.125],[1.28,1.29,0,.150,.115],[1.44,1.20,0,.110,.088],[1.55,1.14,0,.095,.088]],m,0,1,'x',1,.8).rohr([[1.545,1.14,0,.098,.092],[1.63,1.11,0,.080,.078],[1.655,1.11,0,.05,.05]],m,1,1,'x',2,.8);if(fein)for(const s of[1,-1])K.kugel(1.265,1.345,s*.112,.024,.020,.014,5,2,1,2);
 for(const s of[1,-1])K.kugel(1.10,1.40,s*.20,.032,.045,.105,5,0,1,3).rohr([[1.46,1.10,s*.075,.022,.022],[1.54,1.12,s*.13,.015,.015],[1.60,1.14,s*.14,.005,.005]],4,3,1);
 K.kugel(-.48,.58,0,.19,.13,.14,6,1,0,3);K.rohr([[1.22,-1.04,0,.024,.024],[.62,-1.09,0,.016,.016],[.60,-1.09,0,.040,.034],[.40,-1.09,0,.012,.012]],4,0,3);return K.fertig()}
// Storch: 0 weiß, 1 schwarz, 2 rot. Glied 1: Kopf und Hals
function storch(){const K=koerper();for(const s of[1,-1])K.rohr([[0,.02,s*.05,.018,.012],[.42,0,s*.05,.012,.012]],4,2);K.rohr([[-.34,.52,0,.02,.03],[-.20,.55,0,.07,.075],[.02,.58,0,.115,.10],[.18,.66,0,.075,.065],[.24,.72,0,.045,.04]],7,0,0,'x');K.rohr([[-.42,.49,0,.02,.04],[-.18,.565,0,.075,.088],[-.02,.60,0,.04,.09]],7,1,0,'x');
 K.rohr([[.68,.20,0,.045,.04],[.86,.245,0,.028,.028],[1.0,.23,0,.03,.028]],6,0,1);K.kugel(.25,1.02,0,.055,.045,.04,6,0,1,3).rohr([[.29,1.02,0,.016,.014],[.50,.985,0,.004,.004]],4,2,1,'x');return K.fertig()}
// Vogel, fliegt nach +x. Teil 0 Rumpf, 1/2 Flügel innen, außen
function vogel(){const g=new T.BufferGeometry(),p=[.20,0,0,.02,.045,0,.02,-.035,.05,.02,-.035,-.05,-.26,.01,.05,-.26,.01,-.05],t=[0,0,0,0,0,0],ix=[0,1,2,0,3,1,0,2,3,1,4,2,1,3,5,1,5,4,2,4,3,3,4,5];
 for(const s of[1,-1]){const o=p.length/3;p.push(.09,.02,s*.03,-.10,.02,s*.03,.10,.02,s*.27,-.08,.02,s*.27,.00,.02,s*.56,-.10,.02,s*.50);t.push(0,0,1,1,2,2);s>0?ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4,o+3,o+5,o+4):ix.push(o,o+2,o+1,o+1,o+2,o+3,o+2,o+4,o+3,o+3,o+4,o+5)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('aT',new T.Float32BufferAttribute(t,1));g.setIndex(ix);g.computeVertexNormals();return g}

export function leben({S,W,n,modern,hoehe,nah,seite,FA,offen,steg,dorf,dicht,DW,karte,belegt,frei,RA,hang,B,schlote,wiese,setze,box,L}){
 const uT={value:0},uW={value:0},uA={value:[0,1,2,3].map(()=>new T.Vector4(1e6,0,1e6,0))},R={1:S.rl,'-1':S.rr},gruppen=[],U=new T.Vector3(0,1,0),M=new T.Matrix4(),Q=new T.Quaternion(),Q2=new T.Quaternion(),V=new T.Vector3(),E=new T.Vector3(),N=new T.Vector3();
 let sd=4711;const zu=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},zelle=(x,y)=>Math.floor(x/6)+'_'+Math.floor(y/6);
 // Bäume im Suchgitter, damit niemand im Stamm steht und die Weiden frei zu sehen sind
 const baum=new Map();for(const b of B){const k=zelle(b.x,-b.z);baum.set(k,(baum.get(k)||0)+1)}
 // Boden neben der Straße: Hof im Ort, sonst Böschung oder Gelände, je nachdem was höher liegt
 const boden=(j,f,s,ab,hof)=>{const p=S.punkt(j,f,s*(S.at(R[s],j,f)+ab)),h=S.at(S.h,j,f);if(hof==2)return[p,h-.02-ab*.013];if(STREIFEN.some(q=>q[2]==s&&j>=q[0]&&j<q[1]&&ab<q[3]))return[p,h+.115];const E=W.userData.hof,q=S.at(R[s],j,f)+ab,e=E?(E(j,s)>q)+(E(j+1,s)>q):hof?2:0;if(e==1)return null;if(e)return[p,h+.088-.05*Math.min(1,ab/3)];const g=hoehe(p[0],p[1])??-1e3;return[p,Math.max(g,h-.05-ab/Math.min(14,R[s][j]*.9)*(2.85-1.9*DW[j]),RA[s].H[j]>.4?h-.1+hang(j,s,ab):-1e3)]};
 // ---- Grafikprogramm: Teile einfärben und bewegen
 const tiefen=new Map();
 const NAHE=`uniform float uT,uW;uniform vec4 uA[4];
// Wie nah das nächste Auto ist (0 bis 1) und wo es, vom Lebewesen aus gesehen, steht
vec3 gAuto(vec3 o,float weit,float nah){float e=0.;vec2 r=vec2(0.);for(int i=0;i<4;i++){vec2 d=uA[i].xy-o.xz;float l=length(d);e=max(e,smoothstep(weit,nah,l));r+=d/max(l,.5)*exp(-l*.11);}return vec3(e,r);}
vec2 gDreh(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}`;
 const stoff=(name,attr,farbe,lage,ff='',o={})=>{const m=new T.MeshLambertMaterial(o);m.name=name;m.userData.eis=1;m.onBeforeCompile=h=>{Object.assign(h.uniforms,{uT,uW,uA});
   h.vertexShader=h.vertexShader.replace('#include <common>',`#include <common>\n${NAHE}\n${attr}\nvarying vec3 vK;varying vec3 vO;`).replace('#include <beginnormal_vertex>',`vec3 objectNormal=normal;vec3 gp=position;vK=vec3(1.);vO=position;\n${farbe}\n${lage}`).replace('#include <begin_vertex>','vec3 transformed=gp;');
   h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vK;varying vec3 vO;').replace('#include <color_fragment>',`#include <color_fragment>\ndiffuseColor.rgb*=vK;${ff}`)};m.customProgramCacheKey=()=>'leben'+name;
   // Der Schatten bewegt sich mit
   const tief=()=>{const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:o.side??T.FrontSide});d.onBeforeCompile=h=>{Object.assign(h.uniforms,{uT,uW,uA});h.vertexShader=h.vertexShader.replace('#include <common>',`#include <common>\n${NAHE}\n${attr}`).replace('#include <begin_vertex>',`vec3 objectNormal=vec3(0.,1.,0.),gp=position;\n${lage}\nvec3 transformed=gp;`)};d.customProgramCacheKey=()=>'lebentiefe'+name;return d};tiefen.set(m,tief());return m};
 const menschM=stoff('Mensch','attribute float aT,aG;attribute vec3 iO,iH;attribute vec4 iW;',
  `{vec3 haut=mix(vec3(.72,.44,.30),vec3(.30,.16,.09),iW.z);float hi=mod(iW.w,10.);vec3 haar=hi<1.?vec3(.045,.028,.018):hi<2.?vec3(.13,.065,.03):hi<3.?vec3(.40,.25,.10):hi<4.?vec3(.42,.42,.42):vec3(.22,.07,.025);
 vK=aT<.5?iO:aT<1.5?iH:aT<2.5?haut:aT<3.5?mix(haar,iH*1.6+.05,uW):aT<4.5?vec3(.035):aT<5.5?haar:aT>8.5?vec3(.22,.05,.04):aT<6.5?vec3(.85):aT<7.5?vec3(.02):mix(iO,haut,step(.45,fract(iW.x*7.3))*(1.-uW));vO=vec3(position.y,aT<.5?fract(iW.x*13.7):-1.,aT);}`,
  `{vec3 o=instanceMatrix[3].xyz;vec3 A=gAuto(o,95.,34.);float e=A.x,t=uT*(1.+.25*fract(iW.x*3.1))+iW.x*9.,p=iW.y;
 if(aT>4.5&&aT<5.5&&iW.w<9.5)gp=vec3(-.02,1.6,0.);
 if(aG>.5){float s=aG<2.5?1.:-1.,seit=.10+.05*sin(t*.7),vorn=.05*sin(t*.9+s),knick=.12,kreuz=0.;
  // 0 winken, 1 beide Arme hoch, 2 klatschen, 3 Fahne schwenken, 4 mit dem Handy filmen
  if(p<.5){if(s>0.){seit=mix(seit,2.30+.10*sin(t*3.),e);kreuz=e*(.35+.55*sin(t*8.));}}
  else if(p<1.5){seit=mix(seit,2.55+.22*sin(t*7.+s),e);kreuz=e*.25*sin(t*7.);}
  else if(p<2.5){vorn=mix(vorn,.75,e);knick=mix(knick,1.15,e);seit=mix(seit,-.16+.20*abs(sin(t*9.)),e);}
  else if(p<3.5){if(s>0.){seit=mix(.35,2.35+.55*sin(t*4.2),max(.25,e));}}
  else{vorn=mix(vorn,1.05,.3+.7*e);knick=mix(knick,1.0,.3+.7*e);seit=mix(seit,-.18,e);}
  vec3 g=vec3(0.,1.39,s*.205),el=vec3(0.,-.27,s*.006);gp-=g;
  if(aT>5.5&&aT<7.5||aT>3.5&&aT<4.5){if(p<2.5||p>3.5)gp=el;else if(aT>5.)gp.z+=.05*sin(uT*9.+gp.x*9.+iW.x*5.)*smoothstep(0.,-.3,gp.x);}
  if(aG>1.5&&aG<2.5||aG>3.5){gp-=el;gp.xy=gDreh(gp.xy,knick);objectNormal.xy=gDreh(objectNormal.xy,knick);gp.yz=gDreh(gp.yz,-s*kreuz);objectNormal.yz=gDreh(objectNormal.yz,-s*kreuz);gp+=el;}
  gp.xy=gDreh(gp.xy,vorn);objectNormal.xy=gDreh(objectNormal.xy,vorn);gp.yz=gDreh(gp.yz,-s*seit);objectNormal.yz=gDreh(objectNormal.yz,-s*seit);gp+=g;}
 // Gewicht verlagern, hüpfen, sich nach den Autos umdrehen; der Kopf dreht weiter als der Körper
 float w=.018*sin(t*.8);gp.z+=w*gp.y;if(p>.5&&p<1.5)gp.y+=e*.13*abs(sin(t*6.));
 vec2 v=vec2(dot(A.yz,normalize(instanceMatrix[0].xz)),dot(A.yz,normalize(instanceMatrix[2].xz)));float a=length(A.yz)>1e-4?clamp(atan(v.y,v.x),-1.5,1.5)*smoothstep(.0,.25,e):0.;a*=aG<.5&&position.y>1.5?.95:aG<.5?mix(.35,.7,smoothstep(.62,1.05,position.y)):.7;
 a+=.12*sin(t*.5)*(1.-e);gp.xz=gDreh(gp.xz,a);objectNormal.xz=gDreh(objectNormal.xz,a);}`,
  // Ringelpullover, Brustband oder einfarbig, dunkler Saum, Jeans mit hellerem Knie
  `if(vO.y>=0.){float q=vO.x;if(vO.y<.20)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.60,.56),step(.5,fract(q*11.)));else if(vO.y<.36)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.63,.58),smoothstep(.01,.0,abs(q-1.24)-.055));diffuseColor.rgb*=.80+.20*smoothstep(.80,.86,q);diffuseColor.rgb*=1.-.35*smoothstep(1.425,1.45,q);}else if(vO.z>.5&&vO.z<1.5)diffuseColor.rgb*=1.+.35*smoothstep(.16,.0,abs(vO.x-.52));`,{side:T.DoubleSide});
 const kuhM=stoff('Kuh','attribute float aT,aG;attribute vec4 iW;',`vK=aT<.5?(iW.z>.5?vec3(.030,.026,.024):vec3(.175,.052,.020)):aT<1.5?vec3(.52,.27,.22):aT<2.5?vec3(.05,.04,.035):vec3(.55,.48,.36);if(aT<.5)vO=position+vec3(iW.x*37.,iW.x*11.,iW.x*23.);else vO=vec3(-999.);`,
  `{vec3 A=gAuto(instanceMatrix[3].xyz,120.,55.);float t=uT+iW.x*50.,liegt=step(1.5,iW.y);
 // grasen, wenn nichts los ist; kommt ein Auto, schauen die meisten auf
 float gr=iW.y<.5?1.:0.;gr*=1.-A.x*step(.35,fract(iW.x*5.7));gr*=smoothstep(-.9,-.6,sin(t*.21));
 if(aG>.5&&aG<1.5){vec3 g=vec3(.72,1.14,0.);gp-=g;float a=-1.02*gr-.06*sin(t*2.2)*gr+.03*sin(t*.9),b=.22*sin(t*.33)*(1.-gr*.6);gp.xy=gDreh(gp.xy,a);objectNormal.xy=gDreh(objectNormal.xy,a);gp.x*=1.+.12*gr;gp.y*=1.+.18*gr;gp.xz=gDreh(gp.xz,b);objectNormal.xz=gDreh(objectNormal.xz,b);gp+=g;}
 if(aG>2.5){float u=(1.22-gp.y);gp.z+=u*u*.8*sin(t*2.6)*(.4+.6*sin(t*.37));}
 if(liegt>.5){if(aG>1.5&&aG<2.5)gp.y=gp.y*.10+.62;gp.y-=.60;}}`,
  `{if(vO.x>-900.){vec3 q=vO*vec3(1.9,2.3,2.1);float f=sin(q.x+1.3*sin(q.y*1.1))+sin(q.y*1.2+1.7*sin(q.z*.9))+sin(q.z*1.3+1.1*sin(q.x*.8));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.64,.58),smoothstep(.55,.72,f));}}`);
 const storchM=stoff('Storch','attribute float aT,aG;attribute vec4 iW;','vK=aT<.5?vec3(.80):aT<1.5?vec3(.02):vec3(.62,.07,.02);',`if(aG>.5){float t=uT*.6+iW.x*20.,a=-1.5*iW.y*smoothstep(.2,.6,sin(t));vec3 g=vec3(.2,.68,0.);gp-=g;gp.xy=gDreh(gp.xy,a);objectNormal.xy=gDreh(objectNormal.xy,a);gp+=g;}`);
 // Vögel: iW Phase, Bahnradius, Tempo, Höhe. iS: Zeitpunkt des Auffliegens (-1: kreist immer, 1e6: sitzt noch)
 const vogelM=stoff('Vogel','attribute float aT;attribute vec4 iW;attribute float iS;','vK=vec3(.022,.024,.030);',`{float t=uT,f=1.;vec3 c;vec2 d;
 if(iS<0.){float a=t*iW.z/iW.y+iW.x*6.283;c=vec3(cos(a)*iW.y+sin(t*.13+iW.x*9.)*6.,iW.w+2.2*sin(t*.4+iW.x*17.),sin(a)*iW.y+cos(t*.11+iW.x*5.)*6.);d=vec2(-sin(a),cos(a));f=.35+.65*smoothstep(-.2,.5,sin(t*.9+iW.x*30.));}
 else{float q=max(0.,t-iS-iW.x*.7);d=vec2(1.,(iW.x-.5)*.5);float l=q*q/(q+1.1)*11.;c=vec3(l+(iW.x*13.-6.5),min(24.,l*.42)*smoothstep(0.,1.6,q)+.14,l*(iW.x-.5)*.5+iW.y*.35-2.);f=step(.001,q);if(q>9.)gp*=0.;}
 float fl=sin(t*(11.+3.*iW.x)+iW.x*40.)*f;if(aT>.5)gp.y+=(aT<1.5?.10:.30)*fl;else gp.y-=.03*fl;if(f<.001&&aT>.5)gp.z*=.35;
 float g=atan(d.y,d.x);gp.xz=gDreh(gp.xz,g);objectNormal.xz=gDreh(objectNormal.xz,g);gp=gp*1.45+c;}`,'',{side:T.DoubleSide});
 // Eine Gruppe wird ein Netz: liste [x,y,z,drehung,größe,...werte je Merkmal]
 const netz=(geo,mat,liste,merk,{weit,sch=false,rad=0,neigen=null}={})=>{if(!liste.length)return null;const g=new T.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(geo.index);
  for(const[k,z]of Object.entries(merk)){const l=liste[0].m[k].length,a=new Float32Array(liste.length*l);liste.forEach((q,i)=>a.set(q.m[k],i*l));g.setAttribute(k,new T.InstancedBufferAttribute(a,l))}
  const o=new T.InstancedMesh(g,mat,liste.length);let cx=0,cy=0,cz=0;liste.forEach((q,i)=>{Q.setFromAxisAngle(U,q.d);if(q.n)Q.premultiply(Q2.setFromUnitVectors(U,N.set(...q.n)));o.setMatrixAt(i,M.compose(V.set(q.x,q.y,q.z),Q,E.setScalar(q.g||1)));cx+=q.x;cy+=q.y;cz+=q.z});const m=liste.length;cx/=m;cy/=m;cz/=m;
  o.boundingSphere=new T.Sphere(new T.Vector3(cx,cy+1,cz),Math.max(...liste.map(q=>Math.hypot(q.x-cx,q.z-cz)))+3+rad);o.castShadow=sch;o.receiveShadow=sch;if(sch&&tiefen.has(mat))o.customDepthMaterial=tiefen.get(mat);o.userData.beweglich=1;W.add(o);const r={o,weit,x:cx,z:cz,r:o.boundingSphere.radius,liste};gruppen.push(r);return r};
 // ---- Zuschauer
 const leute=[],KL=[[.42,.03,.03],[.03,.07,.24],[.05,.17,.10],[.62,.58,.50],[.05,.05,.06],[.60,.36,.03],[.20,.22,.25],[.14,.30,.46],[.36,.10,.22],[.70,.70,.70],[.24,.13,.06],[.46,.14,.03]],HO=[[.025,.040,.095],[.03,.03,.035],[.13,.11,.08],[.05,.07,.13],[.09,.09,.10]],pf=W.userData.parkplatz||[];
 const fb=W.userData.freiblick,person=(j,f,s,ab,hof,schule)=>{if(j<1||j>n-3||fb&&s==fb[2]&&j+f>fb[0]&&j+f<fb[1])return false;const bo=boden(j,f,s,ab,hof);if(!bo||hof==2&&!(offen.has(j+'_'+s)&&offen.has((j+1)+'_'+s)&&offen.has((j-1)+'_'+s)))return false;const[p,y]=bo;if(baum.has(zelle(p[0],p[1]))&&!hof)return false;if(pf.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<2.9)||leute.some(q=>Math.hypot(q.x-p[0],q.z+p[1])<.52))return false;if(S.tanken.some(q=>q[1]*s>0&&Math.abs(q[0]-j)<6))return false;const[d,k]=nah(p[0],p[1],60);if(k<0||d<R[seite(p[0],p[1],k)][k]+.35)return false;
  const kind=schule||zu()<.24,g=kind?.60+zu()*.18:.93+zu()*.13,a=zu(),po=(kind?(zu()<.45?1:zu()<.5?3:0):a<.40?0:a<.56?1:a<.78?2:a<.86?3:4),frau=zu()<.5;
  // blickt zur Straße, etwas den Autos entgegen
  leute.push({x:p[0],y:y-.01,z:-p[1],d:p[2]+(s>0?-Math.PI/2:Math.PI/2)+(zu()-.5)*.7,g,i:j,m:{iO:KL[zu()*KL.length|0].map(c=>c*(.8+zu()*.4)),iH:HO[zu()*HO.length|0],iW:[zu(),po,zu()<.82?zu()*.18:.45+zu()*.5,(zu()*(kind?3:5)|0)+(frau&&zu()<.75?10:0)+.1]}});return true};
 const frei_=(i,s)=>{for(let q=-1;q<3;q++)if(offen.has((i+q)+'_'+s)||steg.has((i+q)+'_'+s))return false;return true},hofda=(i,s)=>dicht(i,s)&&dicht(i+1,s)&&dicht(i-1,s)&&Math.min(FA[s][i-1],FA[s][i],FA[s][i+1])>R[s][i]+1.25;
 const trupp=(i,s,m,hof,tief=1.5)=>{for(let k=0,v=0;k<m&&v<m*4;v++){const f=zu()*1.6-.3,j=i+Math.floor(f),e=hof?Math.min(tief,Math.min(FA[s][i],FA[s][i+1],FA[s][i-1])-R[s][i]-.55):tief;if(person(j,f-Math.floor(f),s,(hof==2?1.5:hof||!dorf(i)?.42:1.0)+zu()*Math.max(.05,e-.42),hof))k++}};
 for(const[i,s,m]of KINDER)for(let k=0,v=0;k<m&&v<60;v++){const f=zu()*2.4,j=i+(f|0);if(person(j,f%1,s,.6+zu()*2.2,false,true))k++}
 const start=S.start,ziel=S.zielI,dichte=modern?1:.62;
 for(let i=3;i<n-4;i++)for(const s of[1,-1]){const am=Math.min(Math.abs(i-start-3),Math.abs(i-ziel-1),Math.abs(i-(n-1-start)));
  // Start und Ziel: dicht an dicht hinter den Banden, auf der Einmündung hinter den Leitkegeln
  if(am<11&&dorf(i)&&offen.has(i+'_'+s)&&!steg.has(i+'_'+s)&&FA[s][i]>R[s][i]+6){trupp(i,s,Math.round(3.2*dichte),2,3.5);continue}
  if(!frei_(i,s))continue;
  if(am<12&&(hofda(i,s)||dorf(i)&&!dicht(i,s)&&FA[s][i]>R[s][i]+3)){trupp(i,s,Math.round((modern?4.2:2.4)*(1-am/20)),hofda(i,s),2.1);continue}
  if(dorf(i)&&hofda(i,s)&&hash(i,s+91)<.30*dichte)trupp(i,s,1+zu()*4.4|0,true);
  // im Garten hinter Mauer oder Hecke
  else if(dorf(i)&&dorf(i+2)&&!dicht(i,s)&&!dicht(i+1,s)&&FA[s][i]>R[s][i]+3&&hash(i,s+91)<.085*dichte)trupp(i,s,1+zu()*3.4|0,false,1.8)}
 // An der freien Strecke hier und da ein paar Leute auf der Wiese
 for(let i=130+VO,z=0;i<n-90;i+=11){if(i<z||dorf(i))continue;const s=hash(i,5)<.5?1:-1;for(const t of[s,-s]){const g=RA[t];if(!frei_(i,t)||g.pl[i]||g.H[i]>3||g.H[i]<-3.2)continue;const p=S.punkt(i,0,t*(R[t][i]+2));if([0,1,-1].some(a=>[0,1,-1].some(b=>baum.has(Math.floor(p[0]/6)+a+'_'+(Math.floor(p[1]/6)+b)))))continue;trupp(i,t,2+zu()*4|0,false,2.6);z=i+46;break}}
 {const g=mensch(modern),K=new Map();for(const p of leute){const k=p.i/36|0;(K.get(k)||K.set(k,[]).get(k)).push(p)}for(const l of K.values())netz(g,menschM,l,{iO:1,iH:1,iW:1},{weit:modern?230:150,sch:modern})}
 // ---- Kühe: Herden auf Wiesen, die man von der Straße aus sieht
 const kuehe=[],herden=[],weide=i=>WEIDEN.some(q=>i>=q[0]&&i<q[1]);{const kand=[];for(let i=130+VO;i<n-60;i+=5){if(dorf(i))continue;for(const s of[1,-1])for(const ab of weide(i)?[15,21]:[19,28,40]){const p=S.punkt(i,0,s*(R[s][i]+ab)),h=hoehe(p[0],p[1]);if(h===null||h-S.h[i]<-5.5||h-S.h[i]>14||nah(p[0],p[1])[0]<R[s][i]+ab-3)continue;const gr=weide(i)?8:12;let ok=true,hi=0,la=1e9;for(let a=-gr;a<=gr&&ok;a+=gr/2)for(let b=-gr;b<=gr;b+=gr/2){const x=p[0]+a,y=p[1]+b,q=hoehe(x,y),kz=karte(x,y);if(q===null||kz!=2&&kz!=3||belegt.has(zelle(x,y))||nah(x,y)[0]<R[s][i]+4){ok=false;break}hi=Math.max(hi,q-h);la=Math.min(la,q-h)}if(!ok||hi-la>7)continue;
    // Bäume zwischen Straße und Weide, von schräg vorn gesehen
    let im=0;for(const v of[-12,-6,0,6,12]){const o=S.punkt(Math.max(0,Math.min(n-2,i+v)),0,s*S.wr[i]);for(let t=.12;t<1;t+=.08)im+=baum.get(zelle(o[0]+(p[0]-o[0])*t,o[1]+(p[1]-o[1])*t))?1:0}kand.push([im+ab*.04+hash(i,ab)*2-(weide(i)?30:0),i,s,p])}}
  kand.sort((a,b)=>a[0]-b[0]);for(const[w,i,s,p]of kand){if(herden.length>=(modern?18:13)||w>13)break;if(herden.some(q=>weide(i)&&weide(q.i)?q.s==s&&Math.abs(q.i-i)<31:Math.abs(q.i-i)<85))continue;const m=(weide(i)?7:5)+zu()*6|0,sw=zu()<.4;herden.push({i,s,w:+w.toFixed(1)});wiese(p[0],p[1],62);const wo=zu()*G2;for(let k=0,v=0;k<m&&v<60;v++){const x=p[0]+(zu()-.5)*27,y=p[1]+(zu()-.5)*27,h=hoehe(x,y);if(h===null||nah(x,y)[0]<R[s][i]+4.5||belegt.has(zelle(x,y))||baum.has(zelle(x,y))||kuehe.some(q=>Math.hypot(q.x-x,q.z+y)<3.4))continue;const hx=(hoehe(x+2,y)??h)-(hoehe(x-2,y)??h),hy=(hoehe(x,y+2)??h)-(hoehe(x,y-2)??h),l=Math.hypot(hx,hy,4),kalb=zu()<.16;kuehe.push({h:herden.length-1,x,y:h-.02,z:-y,n:[-hx/l,4/l,hy/l],d:wo+(zu()-.5)*2.4,g:kalb?.62:.95+zu()*.12,m:{iW:[zu(),zu()<.62?0:zu()<.55?1:2,(sw?zu()<.75:zu()<.12)?1:0,0]}});k++}}
  const g=kuh(modern);herden.forEach((_,k)=>{const r=netz(g,kuhM,kuehe.filter(q=>q.h==k),{iW:1},{weit:modern?320:220,sch:modern});if(r)r.sommer=1})}
 // ---- Landwirtschaft bei Konradsdorf: Rundballen und ein Schlepper mit Anhänger auf der Wiese, frei gestaltet
 {const wo=(i,s,ab)=>{const p=S.punkt(i,0,s*(R[s][i]+ab)),h=hoehe(p[0],p[1]);return h===null||belegt.has(zelle(p[0],p[1]))||baum.has(zelle(p[0],p[1]))||kuehe.some(q=>Math.hypot(q.x-p[0],q.z+p[1])<4)?null:[p[0],h,-p[1],p[2]]},stroh=L({color:0xb59a55}),ballen=[];
  for(let k=0;k<16;k++){const i=VO+798+zu()*30|0,q=wo(i,1,14+zu()*34);if(!q)continue;ballen.push({x:q[0],y:q[1]+.70,z:q[2],d:zu()*3,m:{}})}
  {const g=new T.CylinderGeometry(.78,.78,1.25,16),c=[];g.clearGroups();for(let i=0;i<g.attributes.position.count;i++){const a=Math.abs(g.attributes.normal.getY(i))>.5?1.15:.72;c.push(a,a,a)}g.rotateX(Math.PI/2);g.setAttribute('color',new T.Float32BufferAttribute(c,3));netz(g,L({color:0xb59a55,vertexColors:true}),ballen,{},{weit:modern?420:260,sch:modern})}
  let q=null;for(const ab of[9,12,16,20])for(const i of[812,806,818,801])q??=wo(i+VO,1,ab);
  if(q){const g=new T.Group();g.position.set(q[0],q[1]-.02,q[2]);g.rotation.y=q[3]+.35;W.add(g);const rot=L({color:0x9c2318}),du=L({color:0x1d1f21}),fe=L({color:0xd9cdb0}),gl=L({color:0x5d7684}),gr=L({color:0x55606a}),ho=L({color:0x7a5b38}),rad=(x,z,r,b)=>{for(const s of[1,-1]){const o=new T.Mesh(new T.CylinderGeometry(r,r,b,20),du);o.rotation.x=Math.PI/2;o.position.set(x,r,s*z);o.castShadow=true;g.add(o);const f=new T.Mesh(new T.CylinderGeometry(r*.55,r*.55,b+.03,16),fe);f.rotation.x=Math.PI/2;f.position.copy(o.position);g.add(f)}};
   rad(-.75,.82,.82,.42);rad(1.45,.72,.50,.30);box(g,1.15,1.22,0,1.75,.72,.66,rot);box(g,1.15,.80,0,1.7,.34,.42,gr);box(g,2.04,1.20,0,.05,.62,.54,du);box(g,-.45,1.15,0,1.5,.55,.95,gr);for(const x of[-1.12,.22])for(const z of[-.58,.58])box(g,x,2.02,z,.07,1.25,.07,du);box(g,-.45,2.66,0,1.6,.10,1.36,rot);box(g,-.45,2.05,.58,1.2,1.0,.02,gl);box(g,-.45,2.05,-.58,1.2,1.0,.02,gl);box(g,.24,2.05,0,.02,1.0,1.05,gl);for(const s of[1,-1])box(g,-.75,1.70,s*.84,1.35,.07,.46,rot);box(g,.95,2.05,.26,.07,1.05,.07,du);
   box(g,-2.2,.62,0,1.3,.10,.12,gr);rad(-4.6,.85,.46,.28);rad(-3.2,.85,.46,.28);box(g,-3.9,1.02,0,3.9,.16,1.9,gr);for(const s of[1,-1])box(g,-3.9,1.36,s*.94,3.9,.55,.05,ho);for(const x of[-5.83,-1.97])box(g,x,1.36,0,.05,.55,1.9,ho);for(const x of[-4.9,-3.55,-2.6]){const o=new T.Mesh(new T.CylinderGeometry(.62,.62,1.25,14),stroh);o.rotation.x=Math.PI/2;o.position.set(x,1.70,0);o.castShadow=true;g.add(o)}}}
 // ---- Störche: ein Nest auf einem Mast am Ortsrand und zwei auf der Wiese am Fluss
 {const l=[],g=storch(),auen=(i0,i1)=>{for(let i=i0;i<i1;i+=2)for(const s of[-1,1])for(const ab of[9,14,20]){const p=S.punkt(i,0,s*(R[s][i]+ab)),h=hoehe(p[0],p[1]);if(h===null||dorf(i)||karte(p[0],p[1])==1||karte(p[0],p[1])==5||belegt.has(zelle(p[0],p[1]))||baum.has(zelle(p[0],p[1]))||h-S.h[i]<-4||h-S.h[i]>3||RA[s].pl[i]&&h<S.h[i]-2)continue;return[p,h,i]}return null};
  const a=auen(858+VO,960+VO);if(a){for(let k=0;k<(modern?3:2);k++){const x=a[0][0]+k*3.1-2,y=a[0][1]+(k%2)*4.3,h=hoehe(x,y);if(h!==null)l.push({x,y:h-.02,z:-y,d:k*2.1,g:1.05,m:{iW:[zu(),1,0,0]}})}}
  const b=auen(948+VO,985+VO)||auen(700+VO,780+VO);if(b){const w=new T.Group();w.position.set(b[0][0],b[1],-b[0][1]);const holz=L({color:0x6d5a45}),reis=L({color:0x5a4632});box(w,0,4.4,0,.22,9.2,.22,holz).castShadow=true;box(w,0,9.02,0,1.5,.08,.12,holz);box(w,0,9.02,0,.12,.08,1.5,holz);const o=new T.Mesh(new T.CylinderGeometry(.78,.55,.5,11),reis);o.position.y=9.3;o.castShadow=true;w.add(o);W.add(w);for(const k of[0,1])l.push({x:b[0][0]+(k-.5)*.6,y:b[1]+9.5,z:-b[0][1]+(k-.5)*.3,d:1+k*2.4,g:1.05,m:{iW:[zu(),k*.35,0,0]}})}
  const nest=l.filter(q=>q.m.iW[1]<1),wi=l.filter(q=>q.m.iW[1]==1);for(const q of[nest,wi]){const r=netz(g,storchM,q,{iW:1},{weit:modern?260:150,sch:modern});if(r)r.sommer=1}}
 // ---- Vögel: Dohlen um Burg und Kirchtürme, Krähen am Feldrand, die auffliegen, wenn ein Auto kommt
 const schwarm=[];{const g=vogel(),kreis=(x,y,z,m,r,h)=>netz(g,vogelM,Array.from({length:m},(_,k)=>({x,y,z,d:0,m:{iW:[zu(),r*(.6+zu()*.7),7+zu()*4,h*(.75+zu()*.5)],iS:[-1]}})),{iW:1,iS:1},{weit:modern?300:220,rad:r*1.6+h});
  for(const[nm,x,y,H]of S.burgen){const h=hoehe(x,y);if(h!==null)kreis(x,h,-y,modern?13:8,24,nm=='Lißberg'?40:26)}for(const[,x,y]of S.kirchen){const h=hoehe(x,y);if(h!==null)kreis(x,h,-y,modern?7:4,16,27)}
  for(const i of[330,640,1230,1700,2320,2620,3130].map(i=>i+VO)){const p=S.punkt(i,0,(hash(i,2)-.5)*50);kreis(p[0],S.h[i],-p[1],modern?9:6,30,32)}
  for(let i=200+VO,z=0;i<n-100;i+=7){if(i<z||dorf(i))continue;for(const s of hash(i,8)<.5?[1,-1]:[-1,1]){const p=S.punkt(i,0,s*(R[s][i]+9)),h=hoehe(p[0],p[1]);if(h===null||h-S.h[i]<-3||h-S.h[i]>3||RA[s].H[i]>2||belegt.has(zelle(p[0],p[1]))||S.see.some(l=>l[0].some((x,k)=>k%2==0&&Math.hypot(x/2-p[0],l[0][k+1]/2-p[1])<45))||[0,1,-1].some(a=>[0,1,-1].some(b=>baum.has((Math.floor(p[0]/6)+a)+'_'+(Math.floor(p[1]/6)+b)))))continue;
    // Flugrichtung: von der Straße weg und mit der Fahrtrichtung
    const m=modern?9:6,r=netz(g,vogelM,Array.from({length:m},()=>{const a=zu(),b=zu()*12,d=p[2]+s*.75,u=a*13-6.5,v=b*.35-2,C=Math.cos(d),N=Math.sin(d);/* jede Krähe sitzt auf ihrem eigenen Stück Wiese */return{x:p[0],y:Math.max(-99,hoehe(p[0]+C*u+N*v,p[1]+N*u-C*v)??h),z:-p[1],d,m:{iW:[a,b,0,0],iS:[1e6]}}}),{iW:1,iS:1},{weit:modern?260:150,rad:110});r.sitzt=true;schwarm.push(r);z=i+260;break}}}
 // ---- Rauch: jede Wolke lebt nur im Grafikprogramm
 const uR={value:new T.Color()},rauch=[];{const m=new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false});m.name='Kaminrauch';m.onBeforeCompile=h=>{Object.assign(h.uniforms,{uT,uW,uR});
   h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uW;attribute vec4 iP;attribute vec2 iZ;varying vec2 vQ;varying float vA;').replace('#include <project_vertex>',`float gt=fract(uT/(5.5+iZ.y*2.)+iP.w),ga=step(iZ.x,mix(.34,1.,uW));vec3 gc=iP.xyz+vec3(gt*gt*4.6+sin(gt*7.+iP.w*20.+uT*.3)*.25*gt,gt*5.6-gt*gt*1.4,gt*gt*2.4+cos(gt*6.+iP.w*31.)*.25*gt);vec4 mvPosition=viewMatrix*vec4(gc,1.);float gr=(.38+gt*2.7)*ga;mvPosition.xy+=position.xy*gr*2.;gl_Position=projectionMatrix*mvPosition;vQ=position.xy*2.;vA=smoothstep(0.,.10,gt)*pow(1.-gt,1.35)*.82;`);
   h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uR;varying vec2 vQ;varying float vA;').replace('#include <color_fragment>','float gd=dot(vQ,vQ);if(gd>1.)discard;diffuseColor=vec4(uR,vA*(1.-gd)*(1.-gd*.5));')};m.customProgramCacheKey=()=>'kaminrauch';
  const q=new T.PlaneGeometry(1,1),K=new Map(),je=modern?9:5;for(const[x,y,z]of schlote){const[d,j]=nah(x,-z,130);if(j<0||d>(modern?85:55))continue;const u=hash(x,z);if(u>.75)continue;const k=(j/30|0);(K.get(k)||K.set(k,[]).get(k)).push([x,y,z,u/.75])}
  for(const l of K.values()){const g=new T.InstancedBufferGeometry();g.setIndex(q.index);for(const k of['position','normal','uv'])g.setAttribute(k,q.attributes[k]);const P=[],Z=[];let cx=0,cy=0,cz=0;for(const[x,y,z,u]of l){cx+=x/l.length;cy+=y/l.length;cz+=z/l.length;for(let k=0;k<je;k++){P.push(x,y,z,(k+hash(x,k)*.5)/je);Z.push(u,hash(z,3))}}g.setAttribute('iP',new T.InstancedBufferAttribute(new Float32Array(P),4));g.setAttribute('iZ',new T.InstancedBufferAttribute(new Float32Array(Z),2));g.instanceCount=P.length/4;g.boundingSphere=new T.Sphere(new T.Vector3(cx,cy+3,cz),Math.max(...l.map(q=>Math.hypot(q[0]-cx,q[2]-cz)))+9);
   const o=new T.Mesh(g,m);o.renderOrder=3;o.userData.beweglich=1;W.add(o);const r={o,weit:modern?250:170,x:cx,z:cz,r:g.boundingSphere.radius,rauch:1};rauch.push(r);gruppen.push(r)}}
 // ---- Ton: Glocken an den Kirchen
 let kl=null;const glocke=A=>{const R=24000,l=R*4.6|0,b=A.createBuffer(1,l,R),d=b.getChannelData(0),f=440,P=[[.5,.50,3.4],[1,.62,2.3],[1.189,.55,1.9],[1.5,.24,1.2],[2,1,1.5],[2.52,.34,.8],[3.01,.42,.7],[4.17,.26,.42],[5.43,.15,.26],[6.8,.08,.16]];
   // Jeder Teilton als gedämpfter Zeiger, der sich weiterdreht: kein Sinus je Messwert, deshalb kein Hänger beim ersten Läuten
   for(const[r,v,t]of P)for(const e of[-.0011,.0013]){const w=G2*f*r*(1+e)/R,k=Math.exp(-2.2/t/R),c=Math.cos(w)*k,s=Math.sin(w)*k,n=Math.min(l,R*t*3.4|0);let x=0,y=v*.5;for(let i=0;i<n;i++){d[i]+=x;const u=x*c+y*s;y=y*c-x*s;x=u}}
   let m=0;for(let i=0;i<l;i++){d[i]*=Math.min(1,i/60)*Math.min(1,(l-i)/2000);m=Math.max(m,Math.abs(d[i]))}for(let i=0;i<l;i++)d[i]*=.9/m;return b};
 const turm=S.kirchen.map(([nm,x,y],k)=>({x,y,f:[.80,.94,.71,.89,.75][k%5],n:[0,0]}));
 const ton=(dt,A,V,ich)=>{if(!A||!V||A.state!='running')return;if(!kl)kl={b:glocke(A)};
   const t=A.currentTime,C=Math.cos(ich.psi),N=Math.sin(ich.psi),seit=(x,y)=>{const dx=x-ich.x,dy=y-ich.y,l=Math.hypot(dx,dy)||1;return Math.max(-.8,Math.min(.8,(dx*N-dy*C)/l*Math.min(1,l/12)))};
   for(const u of turm){const l=Math.hypot(u.x-ich.x,u.y-ich.y);if(l>430){u.n=[0,0];continue}const v=.50/(1+(l/150)**1.8)*Math.min(1,(430-l)/90);[[1,1.32],[.749,1.67]].forEach(([f,te],k)=>{if(!u.n[k]||u.n[k]<t-.3)u.n[k]=t+.05+k*.45;while(u.n[k]<t+.10){const s=A.createBufferSource(),g=A.createGain(),p=A.createStereoPanner?.();s.buffer=kl.b;s.playbackRate.value=u.f*f;g.gain.value=v*(k?1:.8);s.connect(g);if(p){p.pan.value=seit(u.x,u.y)*.8;g.connect(p);p.connect(V.druck)}else g.connect(V.druck);s.start(u.n[k]);s.onended=()=>{g.disconnect();p?.disconnect()};u.n[k]+=te*(.985+Math.random()*.03)}})}};
 // Jubel vom Straßenrand: Je näher eine Zuschauergruppe und je größer sie ist, desto lauter
 const reihen=[...leute.reduce((K,p)=>{const k=p.i/12|0,q=K.get(k)||K.set(k,{x:0,y:0,n:0}).get(k);q.x+=p.x;q.y-=p.z;q.n++;return K},new Map()).values()].map(q=>({x:q.x/q.n,y:q.y/q.n,n:q.n}));let mg=null,mt=0;
 const mengeStill=()=>{if(!mg)return;zu_(mg.g.gain,0,mg.A.currentTime,.12);if(mg.da&&mg.A.currentTime>mg.ab){mg.da=false;mg.p.disconnect()}};
 const rufen=(dt,A,V,ich)=>{if(!V?.menge||A.state!='running'||(mt-=dt)>0)return;mt=.08;const t=A.currentTime,C=Math.cos(ich.psi),N=Math.sin(ich.psi);let v=0,w=0;for(const q of reihen){const dx=q.x-ich.x,dy=q.y-ich.y,l=dx*dx+dy*dy;if(l>8100)continue;const k=Math.min(1.6,q.n/4)*.17/(1+l/260);v+=k;w+=k*(dx*N-dy*C)/(Math.sqrt(l)+4)}
   if(v<.012){mengeStill();return}if(!mg){const s=A.createBufferSource(),g=A.createGain(),p=A.createStereoPanner?.()||A.createGain();s.buffer=V.menge;s.loop=true;g.gain.value=0;s.connect(g);g.connect(p);s.start();mg={A,s,g,p,da:false,ab:0}}
   if(!mg.da){mg.da=true;mg.p.connect(V.druck)}mg.ab=t+1;zu_(mg.g.gain,Math.min(.34,v),t,.18);if(mg.p.pan)zu_(mg.p.pan,Math.max(-.7,Math.min(.7,w/v)),t,.15)};
 W.userData.frei.push(()=>{for(const d of tiefen.values())d.dispose();try{mg?.s.stop();mg?.p.disconnect()}catch(e){}});
 // ---- Windpark Ortenberg: drei Anlagen an ihren echten Plätzen laut Lageplan, 162 m Nabenhöhe, 175 m Rotor. Sie drehen sich langsam, nachts blinken sie rot
 const wind=(()=>{const weiss=new T.MeshLambertMaterial({vertexColors:true}),orte=[[2726,-308,.4],[2273,-375,1.3],[2695,140,2.1]],NH=162,K=new T.Color(0xe9ebec),RT=new T.Color(0xb5281e),farb=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)f(p.getX(i),p.getY(i),p.getZ(i)).toArray(c,i*3);g.setAttribute('color',new T.BufferAttribute(c,3));g.deleteAttribute('uv');return g.index?g.toNonIndexed():g},
   eins=l=>{const g=new T.BufferGeometry();for(const[k,z]of[['position',3],['normal',3],['color',3]]){let n=0;for(const q of l)n+=q.attributes[k].array.length;const a=new Float32Array(n);let o=0;for(const q of l){a.set(q.attributes[k].array,o);o+=q.attributes[k].array.length}g.setAttribute(k,new T.BufferAttribute(a,z))}return g},
   stueck=(r0,r1,y0,y1,f)=>{const g=new T.CylinderGeometry(r1,r0,y1-y0,modern?16:10,1,true);g.translate(0,(y0+y1)/2,0);return farb(g,()=>f)},
   turm=eins([stueck(5.2,4.1,-12,38,K),stueck(4.1,4.0,38,42,RT),stueck(4.0,2.3,42,NH-2,K),farb(new T.BoxGeometry(14,5.6,5.4).translate(1.5,NH,0),()=>K)]),
   // Ein Flügel: breit an der Wurzel, schmal an der Spitze, zwei rote Streifen außen
   blatt=()=>{const g=new T.CylinderGeometry(.32,1.55,85,6,14);g.translate(0,43.5,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/86,b=y<.05?1:1+1.35*Math.max(0,1-Math.abs(y-.2)/.22);p.setX(i,p.getX(i)*.34);p.setZ(i,p.getZ(i)*b*1.25)}g.computeVertexNormals();return g},
   rotor=eins([0,1,2].flatMap(k=>[farb(blatt(),(x,y)=>y>80||y>66&&y<73?RT:K).applyMatrix4(new T.Matrix4().makeRotationX(k*2.0944))]).concat(farb(new T.SphereGeometry(2.6,10,8),()=>K)));
  const T_=new T.InstancedMesh(turm,weiss,3),R_=new T.InstancedMesh(rotor,weiss,3),dreh=S.psi[Math.min(n-1,S.start+2260)]??0,lage=[],q=new T.Quaternion(),q2=new T.Quaternion(),X1=new T.Vector3(1,0,0),eins_=new T.Vector3(1,1,1);
  orte.forEach(([x,y,w],k)=>{const h=(hoehe(x,y)??(S.h[2300]||0)+95)-1,a=2.5+k*.06;q.setFromAxisAngle(U,a);T_.setMatrixAt(k,M.compose(new T.Vector3(x,h,-y),q,eins_));const v=new T.Vector3(-7.4,NH,0).applyQuaternion(q);lage.push({p:new T.Vector3(x+v.x,h+NH,-y+v.z),q:q.clone(),w,x,h,z:-y})});
  for(const o of[T_,R_]){o.frustumCulled=false;o.userData.beweglich=1;o.name='Windrad';W.add(o)}R_.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // Gefahrenfeuer: oben auf der Gondel zwei, auf halber Höhe am Turm schwächere. Alle drei Anlagen blinken im gleichen Takt: 1 s an, 0,5 s aus, 1 s an, 1,5 s aus
  const f=[];for(const l of lage){f.push(l.p.x,l.p.y+5,l.p.z,l.x,l.h+NH*.52,l.z)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(f,3));const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),v=x.createRadialGradient(32,32,0,32,32,32);v.addColorStop(0,'rgba(255,235,225,1)');v.addColorStop(.10,'rgba(255,90,60,1)');v.addColorStop(.28,'rgba(255,30,12,.42)');v.addColorStop(1,'rgba(255,0,0,0)');x.fillStyle=v;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const pm=new T.PointsMaterial({map:t,size:66,toneMapped:false,color:new T.Color(1.3,.30,.22),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}),po=new T.Points(g,pm);po.frustumCulled=false;po.renderOrder=6;po.visible=false;po.userData.beweglich=1;po.name='Windrad_Licht';W.add(po);W.userData.frei.push(()=>t.dispose());
  let zeit=0,an=false,hell=0;const stell=()=>{lage.forEach((l,k)=>R_.setMatrixAt(k,M.compose(l.p,q.copy(l.q).multiply(q2.setFromAxisAngle(X1,l.w+zeit*(.62+k*.03))),eins_)));R_.instanceMatrix.needsUpdate=true};stell();
  return{lage,nacht(a){an=a;po.visible=a},schritt(dt){zeit+=dt;if(dt)stell();if(an){const z=zeit%4,ziel=z<1||z>1.5&&z<2.5?1:0;hell+=(ziel-hell)*Math.min(1,dt*14);pm.opacity=hell;po.visible=hell>.02}}}})();
 // ---- Anstrahlung: warmer Schein um Burg, Schloss und Kirchtürme, dazu Licht auf den Wänden von Klosterkirche und katholischer Kirche. Nur nachts
 const schein=(()=>{const G=new T.Group();G.visible=false;G.name='Anstrahlung';const ST=W.userData.strahler||[],c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),v=x.createRadialGradient(32,32,0,32,32,32);v.addColorStop(0,'rgba(255,190,110,.60)');v.addColorStop(.35,'rgba(255,170,90,.22)');v.addColorStop(1,'rgba(255,150,70,0)');x.fillStyle=v;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  for(const gross of[1,0]){const l=ST.filter(q=>(q[4]>2)==!!gross);if(!l.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l.flatMap(q=>[q[0],q[2]+q[3]*.55,q[1]]),3));const o=new T.Points(g,new T.PointsMaterial({map:t,size:gross?95:46,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:gross?.42:.26}));o.frustumCulled=false;o.renderOrder=5;G.add(o)}
  const w=document.createElement('canvas');w.width=128;w.height=64;const y=w.getContext('2d'),d=y.createImageData(128,64);for(let j=0;j<64;j++)for(let i=0;i<128;i++){const h=1-j/63,a=(.5+.5*Math.cos(i/128*6.2832*2)),k=(j*128+i)*4,z=Math.exp(-h*1.5)*(a+(1-a)*Math.min(1,h*2.2+.25));d.data[k]=255*z;d.data[k+1]=178*z;d.data[k+2]=92*z;d.data[k+3]=255}y.putImageData(d,0,0);const wt=new T.CanvasTexture(w);wt.colorSpace=T.SRGBColorSpace;wt.wrapS=T.RepeatWrapping;
  const P=[],uv=[];for(const[X,Y,a,b,t_,h]of[[-3284,-3418.5,165*Math.PI/180,31,12,8.4],[-3298,-3443.5,Math.PI/4,15,15,9.6],[-6212,-2043,.4,6,6,20]]){const z=hoehe(X,Y);if(z===null)continue;const C=Math.cos(a),s=Math.sin(a),E=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([m,n_])=>[m*(b/2+.14),n_*(t_/2+.14)]).map(([m,n_])=>[X+C*m-s*n_,Y+s*m+C*n_]);for(let k=0;k<4;k++){const[A,B_]=[E[k],E[(k+1)%4]],l=Math.hypot(A[0]-B_[0],A[1]-B_[1])/6;P.push(A[0],z,-A[1],B_[0],z,-B_[1],B_[0],z+h,-B_[1],A[0],z,-A[1],B_[0],z+h,-B_[1],A[0],z+h,-A[1]);uv.push(0,0,l,0,l,1,0,0,l,1,0,1)}}
  if(P.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const o=new T.Mesh(g,new T.MeshBasicMaterial({map:wt,side:T.DoubleSide,transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending}));o.frustumCulled=false;o.renderOrder=3;G.add(o)}
  G.userData.beweglich=1;G.traverse(o=>{o.userData.beweglich=1});W.add(G);W.userData.frei.push(()=>{t.dispose();wt.dispose()});return G})();
 let winter=false,spar=false;const X={wind,nacht(a){wind.nacht(a);schein.visible=a},leute,kuehe,herden,schwarm,gruppen,rauch,uT,
  winter(a){winter=a;uW.value=a?1:0},sparsam(){spar=true},
  // Neues Rennen: Die Krähen sitzen wieder
  zurueck(){for(const r of schwarm){r.sitzt=true;const a=r.o.geometry.attributes.iS;a.array.fill(1e6);a.needsUpdate=true}},
  // orte: bis zu vier Stellen, nach denen sich alle umdrehen [x,y]. ich: Ohr des Spielers
  schritt(dt,orte,ich,t){uT.value+=dt;wind.schritt(dt);orte.forEach((o,i)=>{if(i<4)uA.value[i].set(o.x,-o.y,0,0)});for(let i=orte.length;i<4;i++)uA.value[i].set(1e6,1e6,0,0);uR.value.copy(W.fog.color).lerp(WEISS,.45);
   if(dt)for(const r of schwarm)if(r.sitzt&&orte.some(o=>Math.hypot(o.x-r.x,o.y+r.z)<48)){r.sitzt=false;const a=r.o.geometry.attributes.iS;a.array.fill(uT.value);a.needsUpdate=true}
   if(dt&&ich&&t){ton(dt,t.A,t.V,ich);rufen(dt,t.A,t.V,ich)}},still:mengeStill,
  folge(p){for(const r of gruppen){const w=(spar?.6:1)*r.weit+r.r;r.o.visible=!(r.sommer&&winter)&&!(spar&&r.rauch)&&(r.x-p.x)**2+(r.z-p.z)**2<w*w}}};
 return W.userData.leben=X}
