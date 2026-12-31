// Wetter und Tageszeit: nur Bild und Ton. Das Fahrverhalten bleibt bei Regen und Nacht genau gleich.
import * as T from 'three';
import {SONNE,himmel,umgebung,RAUSCH} from './grafik.js';
let sd=7;const zu=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
// Die Autos werden auf jeder Strecke neu eingerichtet: immer vom ursprünglichen Zustand aus
const URSPRUNG=new WeakMap();
export function wetter(W,R,S,hoch,PP){
 const u=W.userData,n=S.n,Z={regen:false,nacht:false,winter:false,schnee:false},g={gT:{value:0},gN:{value:0},gK:{value:null},gB:{value:new T.Vector4()},gH:{value:new T.Vector2()},gF:{value:new T.Color(3.6,3.2,2.65)},gR:{value:RAUSCH()},gSW:{value:PP.map(()=>new T.Vector4())}};
 const tag={nebel:W.fog.color.clone(),near:W.fog.near,far:W.fog.far,s:u.sonne.intensity,sf:u.sonne.color.clone(),h:u.hemi.intensity,hf:u.hemi.color.clone(),hg:u.hemi.groundColor.clone()};
 // ---- Lichtmasten und eine Lichtkarte von oben: Rot = Helligkeit, Grün = Höhe der Fahrbahn
 let mast=null;const masten=()=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,h0=1e9,h1=-1e9;for(let i=0;i<n;i++){x0=Math.min(x0,S.x[i]);x1=Math.max(x1,S.x[i]);y0=Math.min(y0,S.y[i]);y1=Math.max(y1,S.y[i]);h0=Math.min(h0,S.h[i]);h1=Math.max(h1,S.h[i])}x0-=90;y0-=90;const q=Math.max(x1-x0,y1-y0)+90,N=hoch?(S.offen?3072:2048):S.offen?2048:1024,k=N/q,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');h1+=.01;
  x.lineCap='round';for(let i=0;i<n;i++){x.strokeStyle=`rgb(0,${(S.h[i]-h0)/(h1-h0)*255|0},0)`;x.lineWidth=95*k;x.beginPath();x.moveTo((S.x[i]-x0)*k,(S.y[i]-y0)*k);x.lineTo((S.x[(i+1)%n]-x0)*k,(S.y[(i+1)%n]-y0)*k);if(!(S.offen&&i==n-1))x.stroke()}
  x.globalCompositeOperation='lighter';const P=[],st=Math.max(4,Math.round((S.eng?30:40)/S.ds));let s=1;for(let i=st>>1;i<n-(S.offen?3:0);i+=st){if(S.tunnel&&i>S.tunnel[0]-3&&i<S.tunnel[1]+3||u.mast&&!u.mast(i))continue;s=-s;const hg=!!u.haengt?.(i),e=hg?s*2.9:s*((s>0?S.rl:S.rr)[i]+.75),p=S.punkt(i,0,e),l=S.punkt(i,0,hg?0:s*((s>0?S.wl:S.wr)[i]-1.5)),X=(l[0]-x0)*k,Y=(l[1]-y0)*k,r=30*k,v=x.createRadialGradient(X,Y,0,X,Y,r);v.addColorStop(0,'rgba(190,0,0,1)');v.addColorStop(.3,'rgba(120,0,0,1)');v.addColorStop(.65,'rgba(34,0,0,1)');v.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=v;x.fillRect(X-r,Y-r,2*r,2*r);P.push([p[0],S.h[i]-(hg?2.62:0),-p[1],p[2]+(s>0?-Math.PI/2:Math.PI/2)])}
  const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=4;g.gK.value=t;g.gB.value.set(x0,y0,1/q,1/q);g.gH.value.set(h0,h1-h0);
  const G=new T.Group(),M=new T.Matrix4(),Q=new T.Quaternion(),U=new T.Vector3(0,1,0),E=new T.Vector3(1,1,1),teil=(geo,mat)=>{const m=new T.InstancedMesh(geo,mat,P.length);P.forEach((p,i)=>m.setMatrixAt(i,M.compose(new T.Vector3(p[0],p[1],p[2]),Q.setFromAxisAngle(U,p[3]),E)));m.frustumCulled=false;G.add(m)};
  const eisen=new T.MeshStandardMaterial({color:0x5a6066,roughness:.5,metalness:.6}),a=new T.CylinderGeometry(.06,.10,9,6);a.translate(0,4.5,0);if(!u.masteDa)teil(a,eisen);const b=new T.BoxGeometry(3,.09,.09);b.translate(1.5,8.95,0);if(!u.masteDa)teil(b,eisen);const l=new T.BoxGeometry(.9,.10,.34);l.translate(2.9,8.88,0);teil(l,new T.MeshBasicMaterial({color:new T.Color(7,6.2,5),fog:false}));
  const f=new Float32Array(P.length*3);P.forEach((p,i)=>{f[i*3]=p[0]+Math.cos(p[3])*2.9;f[i*3+1]=p[1]+8.8;f[i*3+2]=p[2]-Math.sin(p[3])*2.9});const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(f,3));const pm=new T.PointsMaterial({map:punkt(),size:4.2,color:0xffe2b0,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending,fog:true}),po=new T.Points(pg,pm);po.frustumCulled=false;po.renderOrder=6;G.add(po);W.add(G);mast=G};
 let pt=null;const punkt=()=>{if(pt)return pt;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),v=x.createRadialGradient(32,32,0,32,32,32);v.addColorStop(0,'#fff');v.addColorStop(.18,'rgba(255,255,255,.5)');v.addColorStop(.5,'rgba(255,255,255,.1)');v.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=v;x.fillRect(0,0,64,64);pt=new T.CanvasTexture(c);pt.colorSpace=T.SRGBColorSpace;return pt};
 // ---- Alle beleuchteten Oberflächen lernen Laternenlicht, Nässe und helle Fenster
 const kennt=new Set(),lehre=m=>{if(kennt.has(m)||!/^Mesh(Lambert|Standard|Physical)Material$/.test(m.type))return;kennt.add(m);if(!URSPRUNG.has(m))URSPRUNG.set(m,[m.onBeforeCompile,m.customProgramCacheKey]);const[alt,k0]=URSPRUNG.get(m),key=()=>k0.call(m),d=m.userData;
  m.onBeforeCompile=(h,r)=>{alt.call(m,h,r);const E=Z.winter&&!d.auto&&!d.blatt&&!d.eis&&!/Glas/.test(m.name);if(!Z.nacht&&!(Z.regen&&d.nass)&&!E)return;Object.assign(h.uniforms,g);const N=Z.nacht,glanz=/Standard|Physical/.test(m.type),F=Z.regen&&d.nass&&glanz;let f=h.fragmentShader;if(Z.regen&&d.nass&&!glanz)f=f.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.66;');
   f=f.replace('void main() {','uniform float gT,gN;uniform sampler2D gK;uniform vec4 gB;uniform vec2 gH;uniform vec3 gF;uniform vec4 gSW[8];'+(f.includes('uniform sampler2D gR')?'':'uniform sampler2D gR;')+`
float gMulde(vec2 p){return smoothstep(.50,.70,texture2D(gR,p*.047).r*.62+texture2D(gR,p.yx*.013+.3).r*.45);}
vec2 gTropf(vec2 p,float t){vec2 c=floor(p),f=fract(p)-.5;float h=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5),q=fract(t+h);vec2 o=f-vec2(fract(h*17.)-.5,fract(h*31.)-.5)*.5;float d=length(o);return o/max(d,.02)*sin((d-q*.42)*48.)*smoothstep(.07,.0,abs(d-q*.42))*(1.-q);}
void main() {`);
   const welt='vec3 gW=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;';
   // Schnee bleibt auf allem liegen, was nach oben zeigt. Die Fahrbahn ist geräumt, dort liegen nur Reste.
   if(E)f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 gw=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition,go=normalize((vec4(normal,0.)*viewMatrix).xyz);float gr=texture2D(gR,gw.xz*.031).r*.62+texture2D(gR,gw.zx*.19).r*.38,gs=smoothstep(.34,.60,go.y+(gr-.5)*.3);${d.strasse?'gs*=smoothstep(.50,.64,gr)*.62;diffuseColor.rgb*=.82;':''}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.755,.83)*(.88+.24*gr),gs);
${/Standard|Physical/.test(m.type)?'roughnessFactor=mix(roughnessFactor,.82,gs);metalnessFactor*=1.-gs;':''}}`);
   if(F)f=f.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n${welt}float gP=gMulde(gW.xz);diffuseColor.rgb*=mix(.62,.40,gP);roughnessFactor=mix(max(.17,roughnessFactor*.34),.035,gP);`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec3 gO=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);normal=normalize(mix(normal,gO,.45+.55*gP));${hoch?'float gE=length(vViewPosition);if(gE<38.){vec2 gX=(gTropf(gW.xz*2.3,gT*1.3)+gTropf(gW.zx*3.1+7.,gT*1.7))*(.05+.17*gP)*(1.-gE/38.);normal=normalize(normal+(viewMatrix*vec4(gX.x,0.,gX.y,0.)).xyz);}':''}}`);
   if(N)f=f.replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
{${F?'':welt}vec2 gU=(vec2(gW.x,-gW.z)-gB.xy)*gB.zw;vec4 gL=texture2D(gK,gU);float gY=gW.y-(gL.g*gH.y+gH.x);vec3 gO=normalize((vec4(normal,0.)*viewMatrix).xyz);irradiance+=gF*gL.r*smoothstep(13.,4.,gY)*(.38+.62*max(gO.y,0.));
for(int i=0;i<8;i++){vec2 gd=gW.xz-gSW[i].xy;float gl=length(gd),gc=dot(gd/max(gl,.1),gSW[i].zw);irradiance+=vec3(1.,.93,.80)*4.6*smoothstep(.86,.985,gc)*smoothstep(1.,9.,gl)*exp(-gl/42.)*smoothstep(.35,.8,gO.y)*step(.5,dot(gSW[i].zw,gSW[i].zw));}
${F?`vec3 gV=normalize(gW-cameraPosition),gS=reflect(gV,gO);if(gS.y>.02){vec2 gZ=gU+vec2(gS.x,-gS.z)/gS.y*8.4*gB.zw;float gQ=texture2D(gK,gZ).r;float gA=pow(clamp((gQ-.30)*2.1,0.,1.),2.);totalEmissiveRadiance+=gF*gA*(.05+.95*pow(1.-max(dot(-gV,gO),0.),4.))*.9*(.35+.65*gP);}`:''}}`);
   if(N&&d.fenster)f=f.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec4 gG=texture2D(map,vMapUv);float gl=dot(gG.rgb,vec3(.25,.5,.25)),gm=smoothstep(.24,.12,gl)*step(gG.r*1.05,gG.b+.002)${Array.isArray(d.fenster)?`*step(${d.fenster[0].toFixed(5)},vMapUv.y)*step(vMapUv.y,${d.fenster[1].toFixed(5)})`:''};vec2 gc=floor(vMapUv*4.);
#ifdef USE_COLOR
float gh=fract(sin(dot(gc,vec2(12.98,78.23))+dot(floor(vColor.rgb*50.+.5)*.02,vec3(91.7,47.3,63.1)))*4375.85);
#else
float gh=fract(sin(dot(gc,vec2(12.98,78.23)))*4375.85);
#endif
totalEmissiveRadiance+=mix(vec3(1.,.66,.30),vec3(.85,.9,1.),step(.86,gh))*gm*smoothstep(.55,.62,gh)*(.5+gh*.8);}`);
   if(N&&d.leucht)f=f.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*${d.leucht.toFixed(2)};`);
   h.fragmentShader=f};
  const ks=k0==T.Material.prototype.customProgramCacheKey?()=>alt.toString():key;m.customProgramCacheKey=()=>ks()+(Z.nacht?'N':'')+(Z.regen&&d.nass?'R':'')+(Z.winter&&!d.auto&&!d.blatt&&!d.eis?'W'+(d.strasse||''):'')+(Z.nacht?(d.fenster?Array.isArray(d.fenster)?'g':'f':'')+(d.leucht||''):'')};
 // ---- Regen: Streifen in einem Würfel, der mit jeder Kamera mitwandert
 let regen=null;const vk=new T.Vector3();const baueRegen=()=>{const c=hoch?5200:1700,q=new T.InstancedBufferGeometry(),b=new T.PlaneGeometry(1,1);q.index=b.index;q.setAttribute('position',b.attributes.position);const o=new Float32Array(c*4);for(let i=0;i<c*4;i++)o[i]=zu();q.setAttribute('iO',new T.InstancedBufferAttribute(o,4));q.instanceCount=c;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:g.gT,v:{value:new T.Vector3()},hell:{value:1}},vertexShader:`attribute vec4 iO;uniform float t;uniform vec3 v;varying float a;varying vec2 q;
void main(){vec3 B=vec3(34.,15.,34.),w=vec3(1.6,-11.5-iO.w*3.,.9),p=iO.xyz*B+w*t;p=mod(p-cameraPosition+B*.5,B)-B*.5;vec4 c=viewMatrix*vec4(p+cameraPosition,1.);vec3 s=(viewMatrix*vec4(w-v,0.)).xyz*.030;vec3 r=normalize(cross(s,c.xyz)+1e-5);float d=-c.z;q=position.xy;c.xyz+=s*position.y+r*position.x*max(.009,d*.0013);a=smoothstep(.8,3.,d)*smoothstep(17.,8.,length(p))*(.5+.5*iO.w);gl_Position=projectionMatrix*c;}`,
  fragmentShader:'uniform float hell;varying float a;varying vec2 q;void main(){gl_FragColor=vec4(vec3(.80,.86,.92)*hell,a*.42*(1.-4.*q.x*q.x)*smoothstep(.5,.1,abs(q.y)));}'});
  regen=new T.Mesh(q,m);regen.frustumCulled=false;regen.renderOrder=9;W.add(regen)};
 // ---- Schneefall: große, langsame Flocken, die im Wind taumeln
 let flocken=null;const baueFlocken=()=>{const c=hoch?6500:2400,q=new T.InstancedBufferGeometry(),b=new T.PlaneGeometry(1,1);q.index=b.index;q.setAttribute('position',b.attributes.position);const o=new Float32Array(c*4);for(let i=0;i<c*4;i++)o[i]=zu();q.setAttribute('iO',new T.InstancedBufferAttribute(o,4));q.instanceCount=c;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:g.gT,v:{value:new T.Vector3()},hell:{value:1}},vertexShader:`attribute vec4 iO;uniform float t;uniform vec3 v;varying float a;varying vec2 q;
void main(){vec3 B=vec3(40.,17.,40.),w=vec3(1.1,-1.5-iO.w*1.1,.7),p=iO.xyz*B+w*t+vec3(sin(t*1.3+iO.w*40.),0.,cos(t*1.1+iO.x*40.))*.45;p=mod(p-cameraPosition+B*.5,B)-B*.5;vec4 c=viewMatrix*vec4(p+cameraPosition,1.);float d=-c.z,r=(.018+.026*iO.w)+d*.0012;vec3 s=(viewMatrix*vec4(w-v,0.)).xyz*.011;float l=length(s.xy);vec2 e=l>1e-4?s.xy/l:vec2(0.,1.);q=position.xy;c.xy+=e*position.y*(r*2.+l)+vec2(-e.y,e.x)*position.x*r*2.;c.z+=s.z*position.y;a=smoothstep(.7,2.2,d)*smoothstep(20.,11.,length(p))*(.55+.45*iO.w);gl_Position=projectionMatrix*c;}`,
  fragmentShader:'uniform float hell;varying float a;varying vec2 q;void main(){float d=length(q)*2.;gl_FragColor=vec4(vec3(.95,.97,1.)*hell,a*.92*smoothstep(1.,.35,d));}'});
  flocken=new T.Mesh(q,m);flocken.frustumCulled=false;flocken.renderOrder=9;W.add(flocken)};
 // ---- Scheinwerfer: ein breiter Kegel je Auto
 const lampen=PP.map(P=>{const s=new T.SpotLight(0xfff1da,0,110,.50,.8,.35),x=[-2.5,-2.1,-1.95,-1.95,-2.1,-2.4,-2.1,-2.15][P.id];s.userData.x=x;s.userData.beweglich=s.target.userData.beweglich=1;W.add(s,s.target);s.visible=false;return s});
 // Die Lampen hängen nicht am Auto: Wird eins kurz ausgeblendet, bliebe sonst ein Licht weniger, und alle Grafikprogramme müssten neu übersetzt werden
 let feldL=[];const stellen=()=>lampen.forEach((s,i)=>{if(!s.visible)return;const w=PP[i].w.wagen,x=s.userData.x;w.updateMatrix();s.position.set(x,1,0).applyMatrix4(w.matrix);s.target.position.set(x-24,-.9,0).applyMatrix4(w.matrix);s.updateMatrixWorld(true);s.target.updateMatrixWorld(true)});
 // ---- Spiegelnder Lichtschein der Autolampen auf nasser Straße
 const streif=PP.map(P=>{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d'),d=x.createImageData(64,128);for(let j=0;j<128;j++)for(let i=0;i<64;i++){const a=Math.exp(-(((i-32)/11)**2))*Math.min(1,j/10)*Math.pow(1-j/128,1.6),k=(j*64+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=a*255}x.putImageData(d,0,0);const t=new T.CanvasTexture(c),G=new T.Group(),m=[0xff2a18,0xfff0d8].map(f=>new T.MeshBasicMaterial({map:t,color:f,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16}));
  const b=[.70,.60,.52,.55,.58,.62,.60,.56][P.id],h=[2.45,2.2,1.9,1.85,2,2.38,2.08,2.16][P.id];for(const z of[-b,b])for(const e of[0,1]){const L=e?5:4,q=new T.PlaneGeometry(.9,L);q.rotateX(-Math.PI/2);q.translate(0,0,L/2);q.rotateY(e?-Math.PI/2:Math.PI/2);const o=new T.Mesh(q,m[e]);o.position.set(e?-h:h,.012,z);o.renderOrder=2;G.add(o)}P.w.wagen.add(G);G.visible=false;G.m=m;return G});
 const basic=[];W.traverse(o=>{for(const m of[o.material].flat())if(m&&m.isMeshBasicMaterial&&m.userData.dunkel)basic.push([m,m.color.clone()])});
 const strasse=u.strasse||[];for(const s of strasse)s.trocken.userData.strasse=1;for(const P of PP)P.w.wagen.traverse(q=>{for(const m of[q.material].flat())if(m)m.userData.auto=1});
 const o={Z,get helligkeit(){return Z.nacht?.20:Z.regen?.72:Z.schnee?.85:1},
  setze(ni,na,wi){ni=!!ni;na=!!na;wi=!!wi;const re=ni&&!wi,sn=ni&&wi;if(re==Z.regen&&sn==Z.schnee&&na==Z.nacht&&wi==Z.winter&&o.fertig)return;const erst=!o.fertig&&!ni&&!na&&!wi,wechsel=wi!=Z.winter;o.fertig=true;Z.regen=re;Z.nacht=na;Z.winter=wi;Z.schnee=sn;if(erst)return;if(wechsel)u.winter?.(wi);if(sn&&!flocken)baueFlocken();if(flocken){flocken.visible=sn;flocken.material.uniforms.hell.value=na?.5:1}
   if(na&&!mast)masten();if(re&&!regen)baueRegen();if(mast)mast.visible=na;if(regen){regen.visible=re;regen.material.uniforms.hell.value=na?.42:.95}
   const F=na?(ni?wi?0x1a212b:0x10151c:wi?0x121c2c:0x0c1524):sn?0xb4bdc6:re?0x98a3ab:wi?0xc3d0dd:tag.nebel.getHex();W.fog.color.set(F);W.fog.near=ni?sn?18:40:tag.near;W.fog.far=ni?(na?sn?600:900:sn?760:1150):na?tag.far*.7:tag.far;
   himmel(R,{rt:u.himmel,horizont:F,boden:na?0x05080c:wi?0xb4bdc6:u.bodenfarbe,regen:ni,nacht:na});W.environment?.dispose();W.environment=umgebung(R,W,{regen:ni,nacht:na,winter:wi});
   u.sonne.intensity=na?(ni?.10:.42):sn?.35:re?.55:wi?tag.s*.8:tag.s;u.sonne.color.copy(na?new T.Color(0x9db9ff):ni?new T.Color(0xe4ebf2):tag.sf);u.hemi.intensity=na?(ni?.22:.30):ni?tag.h*1.25:tag.h;u.hemi.color.copy(na?new T.Color(0x5f7fb8):ni?new T.Color(0xc9d2da):tag.hf);u.hemi.groundColor.copy(na?new T.Color(wi?0x2c3440:0x20252c):wi?new T.Color(0xa3adb8):tag.hg);
   for(const[m,c]of basic){m.color.copy(c).multiplyScalar(na?.05:ni?.8:1);if(!m.fog&&(ni||na||wi))m.color.lerp(W.fog.color,ni?.72:.35)}
   for(const s of strasse){if(re&&!s.nass){s.nass=s.baue();s.nass.userData.nass=1}s.mesh.material=re?s.nass:s.trocken}
   lampen.forEach((s,i)=>{s.visible=na&&feldL.includes(PP[i]);s.intensity=6.5});streif.forEach(G=>{G.visible=re});
   W.traverse(q=>{for(const m of[q.material].flat())if(m){lehre(m);m.needsUpdate=true}});for(const P of PP)P.w.licht.nacht=na?1:ni?.5:0},
  // Wessen Scheinwerfer brennen: Die Zahl bleibt das ganze Rennen über gleich
  lampen(f){feldL=[...f];lampen.forEach((s,i)=>{s.visible=Z.nacht&&feldL.includes(PP[i])});stellen()},brennen:()=>feldL.length,
  schritt(dt){g.gT.value=(g.gT.value+dt)%600},
  // je Kamera: Regen nur im Freien, Streifen passend zum Fahrtempo, Lichtschein passend zur Bremse
  sicht(c,tunnel,feld){if(Z.nacht)stellen();if(Z.nacht)PP.forEach((P,i)=>{const w=P.w.wagen,a=w.rotation.y,m=feld.includes(P);g.gSW.value[i].set(w.position.x-Math.cos(a)*2,w.position.z+Math.sin(a)*2,m?-Math.cos(a):0,m?Math.sin(a):0)});if(regen){regen.visible=Z.regen&&!tunnel;regen.material.uniforms.v.value.set(Math.cos(c.psi)*c.v,0,-Math.sin(c.psi)*c.v)}if(flocken){flocken.visible=Z.schnee&&!tunnel;flocken.material.uniforms.v.value.set(Math.cos(c.psi)*c.v,0,-Math.sin(c.psi)*c.v)}if(Z.regen)for(const P of feld){const G=streif[P.id];G.visible=!(S.tunnel&&P.c.i>=S.tunnel[0]&&P.c.i<S.tunnel[1]);G.m[0].opacity=(P.w.licht.br||0)*.75+(Z.nacht?.42:.22);G.m[1].opacity=Z.nacht?.55:.28}},
  weg(){g.gK.value?.dispose();for(const s of strasse)s.nass?.dispose()}};
 return o}
