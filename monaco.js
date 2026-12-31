// Monaco: Stadtkurs mit Hafen, Tunnel, Casino und Fürstenfelsen. Streckenindex alle ~4 m, links ist die Hafenseite nach dem Tunnel.
import * as T from 'three';
import {dunkel,basis,zu,kl,sst,hash,fbm,bildtex,scharf,korn} from './welt.js';
import {makro,fassade,palmen,buendel} from './grafik.js';
import {atem} from './laden.js';
// Küstenlinie (x Ost, y Nord) von Larvotto bis hinter den Felsen
const KUESTE=[[1300,1300],[900,900],[620,690],[480,540],[434,452],[432,380],[422,290],[392,212],[345,130],[268,68],[190,32],[125,10],[70,-10],[36,-40],[-20,-64],[-100,-68],[-192,-80],[-224,-98],[-236,-122],[-234,-178],[-166,-186],[-164,-352],[-196,-368],[-196,-398],[-172,-432],[-116,-470],[-84,-500],[-76,-545],[-20,-566],[120,-566],[330,-590],[520,-655],[620,-755],[560,-865],[300,-935],[0,-965],[-200,-1010],[-500,-1150],[-900,-1500]];
export async function baueMonaco(S,modern,R){
 const fe=m=>{m.userData.fenster=1;return m},{leu,PB,W,n,band,L,PO,wl,wr,rl,rr,kurve,ecke,setze,tribuene,box,dun,hell,rot,kuppel,asph,im}=basis(S,modern,R),[t0,t1]=S.tunnel;
 W.userData.spiegelboden=0x5a5750;
 const geo=(pos,uv,ix,col)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();return g};
 const nah=(x,y,st=1)=>{let d=1e18,b=0;for(let i=0;i<n;i+=st){const q=(S.x[i]-x)**2+(S.y[i]-y)**2;if(q<d){d=q;b=i}}return[Math.sqrt(d),b]};
 const POLY=[...KUESTE,[-1900,-1500],[-1900,1900],[1300,1900]],innen=(x,y)=>{let c=false;for(let i=0,j=POLY.length-1;i<POLY.length;j=i++){const a=POLY[i],b=POLY[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 const kd=(x,y)=>{let m=1e18;for(let i=0;i+1<KUESTE.length;i++){const a=KUESTE[i],b=KUESTE[i+1],u=b[0]-a[0],v=b[1]-a[1],t=kl(((x-a[0])*u+(y-a[1])*v)/(u*u+v*v),0,1),q=(a[0]+u*t-x)**2+(a[1]+v*t-y)**2;if(q<m)m=q}return Math.sqrt(m)*(innen(x,y)?1:-1)};
 await atem(0.083);
 // ---- Meer
 const well=bildtex(256,256,(g,w,h)=>{const d=g.createImageData(w,h),H=(x,y)=>{let s=0;for(const[a,b,p,k]of[[3,1,0,1],[-2,3,1,.9],[5,2,2,.5],[-4,6,4,.45],[8,-3,5,.3],[7,9,1,.24],[-11,5,3,.2],[13,12,2,.14]])s+=k*Math.sin((a*x+b*y)/w*6.2832+p);return s};for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,k=H(x,y);d.data[i]=128-(H(x+1,y)-k)*210;d.data[i+1]=128-(H(x,y+1)-k)*210;d.data[i+2]=235;d.data[i+3]=255}g.putImageData(d,0,0)},420,420);well.colorSpace=T.NoColorSpace;
 const meer=new T.Mesh(new T.PlaneGeometry(7000,7000),new T.MeshStandardMaterial({color:0x0b4258,roughness:.10,metalness:.0,normalMap:well,normalScale:new T.Vector2(.34,.34),envMapIntensity:1.15}));meer.material.userData.eis=1;meer.rotation.x=-Math.PI/2;meer.position.set(300,0,300);W.add(meer);
 await atem(0.167);
 // ---- Boden, Kaimauer
 const pfl=scharf(256,256,(g,w,h)=>{korn(g,w,h,176,168,154,22);g.strokeStyle='rgba(90,82,72,.45)';g.lineWidth=1.5;for(let y=0;y<8;y++){g.beginPath();g.moveTo(0,y*32);g.lineTo(w,y*32);g.stroke();for(let x=0;x<4;x++){g.beginPath();g.moveTo(x*64+(y%2)*32,y*32);g.lineTo(x*64+(y%2)*32,y*32+32);g.stroke()}}}),mauer=scharf(256,256,(g,w,h)=>{korn(g,w,h,186,172,146,30);g.strokeStyle='rgba(95,82,62,.5)';g.lineWidth=2;for(let y=0;y<10;y++)for(let x=0;x<6;x++)g.strokeRect(x*46+(y%2)*23+zu()*3,y*25.6,46,25.6)});
 const EB=3.18;{const V=POLY.map(p=>new T.Vector2(...p)),f=T.ShapeUtils.triangulateShape(V,[]),pos=[],uv=[];POLY.forEach(p=>{pos.push(p[0],EB,-p[1]);uv.push(p[0]/5,p[1]/5)});const g=geo(pos,uv,f.flat()),N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,0);const mt=makro(L({map:pfl}),{s:1/40,st:.35});mt.side=T.DoubleSide;const m=new T.Mesh(g,mt);g.index.array.length;m.receiveShadow=true;W.add(m);
  // richtig herum: Dreiecke nach oben
  const I=g.index.array,P=g.attributes.position;for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2],cr=(P.getZ(b)-P.getZ(a))*(P.getX(c)-P.getX(a))-(P.getX(b)-P.getX(a))*(P.getZ(c)-P.getZ(a));if(cr<0){I[i+1]=c;I[i+2]=b}}
  const q=[],u=[],ix=[];let s=0;KUESTE.forEach((p,i)=>{if(i)s+=Math.hypot(p[0]-KUESTE[i-1][0],p[1]-KUESTE[i-1][1]);q.push(p[0],EB+.35,-p[1],p[0],-5,-p[1]);u.push(s/5,1.6,s/5,0);if(i){const o=i*2;ix.push(o-2,o-1,o,o-1,o+1,o)}});W.add(new T.Mesh(geo(q,u,ix),L({map:mauer})))}
 await atem(0.250);
 // ---- Gelände: steigt vom Hafen steil zum Berg an
 const gx=-1150,gy=-1060,st=9.5,nx=206,ny=224,hh=new Float32Array((nx+1)*(ny+1)),grob=[];for(let i=0;i<n;i+=6)grob.push([S.x[i],S.y[i],S.h[i]]);
 const fels=(x,y)=>y<-560+Math.max(0,-x-60)*-.9;
 {const pos=[],uv=[],col=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=gx+i*st,y=gy+j*st,dc=kd(x,y),[d]=nah(x,y,2);let h;
   if(dc<0)h=-7;else{let s=0,w=0,mi=1e9;for(const g of grob){const r=(x-g[0])**2+(y-g[1])**2,q=1/((r/260+1)**2);s+=q*g[2];w+=q;}if(d<26)for(let k=0;k<n;k+=2)if((S.x[k]-x)**2+(S.y[k]-y)**2<600)mi=Math.min(mi,S.h[k]);
    const p=(x+330)*-.75+(y+20)*.66;h=s/w-1.5+sst(12,60,d)*(.27*Math.max(0,p+112)+.00022*Math.max(0,p+112)**2);h=Math.min(h,340+fbm(x/200,y/200)*60);
    if(y<-545&&x>-330)h=Math.max(EB-1,sst(8,46,dc)*(50+fbm(x/60,y/60,3)*14)*sst(-330,-190,x)*sst(14,60,d));
    if(d<26)h=Math.min(h,mi-1.1);h=Math.min(h,2.2+Math.max(0,dc-9)*1.6)}
   hh[j*(nx+1)+i]=h;pos.push(x,h,-y);uv.push(x/9,y/9);const v=fbm(x/40,y/40,3),gr=sst(.40,.55,fbm(x/70+9,y/70,3)),k=.82+.4*v;col.push(k*(1-.38*gr),k*(1-.16*gr),k*(1-.46*gr));if(i<nx&&j<ny){const o=j*(nx+1)+i;ix.push(o,o+1,o+nx+2,o,o+nx+2,o+nx+1)}}
  const bo=bildtex(256,256,(g,w,h)=>{korn(g,w,h,182,178,150,54);for(let i=0;i<900;i++){g.fillStyle=`rgba(${70+zu()*60|0},${90+zu()*50|0},50,.4)`;g.beginPath();g.arc(zu()*w,zu()*h,1+zu()*4,0,7);g.fill()}});const m=new T.Mesh(geo(pos,uv,ix,col),makro(new T.MeshLambertMaterial({map:bo,vertexColors:true}),{s:1/60,st:.5,bruch:.37}));m.receiveShadow=true;W.add(m)}
 const hoehe=(x,y)=>{const a=kl((x-gx)/st,0,nx-.001),b=kl((y-gy)/st,0,ny-.001),i=a|0,j=b|0,u=a-i,v=b-j,o=j*(nx+1)+i;return(hh[o]*(1-u)+hh[o+1]*u)*(1-v)+(hh[o+nx+1]*(1-u)+hh[o+nx+2]*u)*v};
 // Seealpen im Hintergrund, nur landseitig
 for(const[r,hb,c]of[[1560,470,0x8d9a83],[2350,760,0x9db0ba]]){const pos=[],ix=[],m=170;for(let i=0;i<=m;i++){const a=i/m*Math.PI*2,q=sst(-.35,.45,Math.cos(a-2.35)),h=q*hb*(.55+.9*fbm(Math.cos(a)*4+r,Math.sin(a)*4+3,5))-30*(1-q);pos.push(Math.cos(a)*r,-30,-Math.sin(a)*r,Math.cos(a)*r,h,-Math.sin(a)*r);if(i<m){const o=i*2;ix.push(o,o+2,o+1,o+1,o+2,o+3)}}const x=new T.Mesh(geo(pos,null,ix),dunkel(new T.MeshBasicMaterial({color:c,side:T.DoubleSide,fog:false,toneMapped:false,depthWrite:false})));x.renderOrder=r>2000?-9:-8;W.add(x)}
 await atem(0.333);
 // ---- Straßenrand
 const al=i=>im(i)?rl(i)+.7:Math.min(S.rl[i]+5.2,Math.max(S.rl[i]+.15,S.fl[i])),ar=i=>im(i)?rr(i)-.7:-Math.min(S.rr[i]+5.2,Math.max(S.rr[i]+.15,S.fr[i])),frei=i=>!im(i),PF=makro(L({map:pfl}),{s:1/22,st:.35}),MA=makro(L({map:mauer}),{s:1/18,st:.45});
 const as2=makro(L({map:asph,color:0xd8d4cc,...PO(1)}),{s:1/30,st:.4});band(i=>rl(i)+.2,i=>wl(i)-.3,.02,.02,13,as2);band(i=>wr(i)+.3,i=>rr(i)-.2,.02,.02,13,as2);
 band(al,i=>rl(i)+.1,.14,.14,5,PF,{maske:frei});band(i=>rr(i)-.1,ar,.14,.14,5,PF,{maske:frei});
 band(al,al,.14,-15,5,MA,{maske:frei,um:3,norm:false});band(ar,ar,.14,-15,5,MA,{maske:frei,um:3,norm:false});
 // Fangzaun
 const zaun=bildtex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(70,76,82,.75)';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16,h);g.moveTo(0,i*16);g.lineTo(w,i*16);g.stroke()}g.fillStyle='#4a5055';g.fillRect(0,0,w,7)}),ZM=dunkel(new T.MeshBasicMaterial({map:zaun,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.6}));
 for(const r of[i=>rl(i)+.14,i=>rr(i)-.14]){const z=band(r,r,.98,3.2,2.6,ZM,{maske:frei,norm:false});z.renderOrder=3}
 await atem(0.417);
 // ---- Tunnel
 {const im2=im,offen=i=>im(i)&&i>=t1-34,zu_=i=>im(i)&&i<t1-34;
  const kach=bildtex(256,256,(g,w,h)=>{const v=g.createLinearGradient(0,0,w,0);[[0,'#4b4338'],[.16,'#8a7a62'],[.17,'#c8b48f'],[.45,'#cdb68c'],[.75,'#b99a68'],[1,'#7c6240']].forEach(a=>v.addColorStop(...a));g.fillStyle=v;g.fillRect(0,0,w,h);g.fillStyle='#b5141a';g.fillRect(w*.17,0,9,h);g.strokeStyle='rgba(60,45,25,.35)';for(let i=0;i<8;i++){g.beginPath();g.moveTo(0,i*32);g.lineTo(w,i*32);g.stroke()}g.fillStyle='#5b4c38';g.fillRect(0,0,w,5)}),
   saul=bildtex(256,256,(g,w,h)=>{g.fillStyle='#a8946f';g.fillRect(0,0,w,h);g.fillStyle='#b5141a';g.fillRect(w*.13,0,8,h);g.clearRect(w*.2,40,w*.6,h-40)}),B=o=>new T.MeshBasicMaterial({side:T.DoubleSide,...o});
  const wa=(r,m,q)=>band(r,r,-.1,6.2,q||4,m,{norm:false,maske:m.maske});
  band(i=>rl(i)-.06,i=>rl(i)-.06,-.1,6.2,4,B({map:kach}),{norm:false,maske:zu_});band(i=>rl(i)-.06,i=>rl(i)-.06,-.1,6.2,5,B({map:saul,alphaTest:.5}),{norm:false,maske:offen});band(i=>rr(i)+.06,i=>rr(i)+.06,-.1,6.2,4,B({map:kach}),{norm:false,maske:im});
  const de=band(i=>rl(i)+.8,i=>rr(i)-.8,6.2,6.2,6,B({color:0x4d4336}),{maske:im});de.castShadow=true;de.material.shadowSide=T.DoubleSide;
  band(wl,wr,.045,.045,6.5,B({map:asph,color:0xf0d6ac,...PO(5)}),{maske:im,um:2});band(i=>rl(i)-.1,i=>wl(i),.046,.046,5,B({color:0x54483a,...PO(5)}),{maske:im});band(i=>wr(i),i=>rr(i)+.1,.046,.046,5,B({color:0x54483a,...PO(5)}),{maske:im});
  const lam=bildtex(16,64,(g)=>{g.clearRect(0,0,16,64);g.fillStyle='#fff3cf';g.fillRect(0,0,16,42)});for(const e of[2.6,-2.6])band(e+.28,e-.28,6.1,6.1,3.4,B({map:lam,alphaTest:.5,toneMapped:false}),{maske:im});
  // Außenhaut zum Meer und Dach
  band(i=>rl(i)+.8,i=>rl(i)+.8,8,-6,5,MA,{norm:false,um:3,maske:zu_});band(i=>rl(i)+.8,i=>rl(i)+.8,8,6,5,MA,{norm:false,maske:offen});band(i=>rl(i)+.8,i=>rl(i)+.8,0,-6,5,MA,{norm:false,maske:offen});band(i=>rl(i)+.8,i=>rr(i)-16,8,8,5,PF,{maske:im});
  for(const i of[t0,t1]){const p=ecke(i,0),g=setze(p),a=S.rl[i]+.9,b=S.rr[i]+16,o=box(g,0,7.7,(b-a)/2,.9,3.2,a+b,hell);box(g,0,2.5,S.rr[i]+8.6,.9,9,16,MA);const t=new T.Mesh(new T.PlaneGeometry(9,1.3),B({map:bildtex(512,74,(g,w,h)=>{g.fillStyle='#b5141a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='700 54px Barlow, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('TUNNEL',w/2,h/2+3)})}));t.position.set(-.5,7.7,0);t.rotation.y=-Math.PI/2;if(i==t0)g.add(t)}}
 await atem(0.500);
 // ---- Häuser
 const FAS=[
  // Belle Époque mit Fensterläden
  scharf(512,512,(g,w,h)=>{korn(g,w,h,238,232,220,10);for(let y=0;y<4;y++){const Y=y*128;g.fillStyle='rgba(255,255,255,.75)';g.fillRect(0,Y+116,w,8);g.fillStyle='rgba(80,60,40,.25)';g.fillRect(0,Y+124,w,3);for(let x=0;x<4;x++){const X=x*128+36;g.fillStyle='#fff';g.fillRect(X-6,Y+16,68,92);const v=g.createLinearGradient(0,Y+20,0,Y+104);v.addColorStop(0,'#5d7b8f');v.addColorStop(1,'#1f2c35');g.fillStyle=v;g.fillRect(X,Y+22,56,84);g.fillStyle='#fff';g.fillRect(X+26,Y+22,4,84);g.fillRect(X,Y+52,56,3);g.fillStyle=(x+y)%3?'#6d8a86':'#7f9994';g.fillRect(X-27,Y+22,20,84);g.fillRect(X+63,Y+22,20,84);g.fillStyle='rgba(0,0,0,.18)';for(let k=0;k<12;k++){g.fillRect(X-26,Y+26+k*7,18,2);g.fillRect(X+64,Y+26+k*7,18,2)}g.fillStyle='rgba(35,38,42,.85)';g.fillRect(X-14,Y+78,84,2.5);for(let k=0;k<11;k++)g.fillRect(X-14+k*8.1,Y+78,2,32)}}}),
  // Moderne Apartments mit Balkonbändern
  scharf(512,512,(g,w,h)=>{g.fillStyle='#e9e7e2';g.fillRect(0,0,w,h);for(let y=0;y<4;y++){const Y=y*128;for(let x=0;x<4;x++){const v=g.createLinearGradient(0,Y+14,0,Y+92);v.addColorStop(0,'#26343e');v.addColorStop(1,'#55707f');g.fillStyle=v;g.fillRect(x*128+8,Y+14,112,80);g.fillStyle='#d9d6cf';g.fillRect(x*128+60,Y+14,5,80);if(hash(x,y)>.6){g.fillStyle=hash(y,x)>.5?'#d8c9a8':'#c9d6d9';g.fillRect(x*128+66,Y+14,54,44)}}g.fillStyle='rgba(20,28,34,.5)';g.fillRect(0,Y,w,14);g.fillStyle='#f7f6f2';g.fillRect(0,Y+88,w,34);g.fillStyle='rgba(120,160,175,.55)';g.fillRect(0,Y+90,w,20)}}),
  // Pastell mit Bögen
  scharf(512,512,(g,w,h)=>{korn(g,w,h,240,226,206,12);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const X=x*128+64,Y=y*128;g.fillStyle='#fbf7ee';g.beginPath();g.arc(X,Y+46,31,Math.PI,0);g.lineTo(X+31,Y+112);g.lineTo(X-31,Y+112);g.fill();g.fillStyle='#33444f';g.beginPath();g.arc(X,Y+48,23,Math.PI,0);g.lineTo(X+23,Y+108);g.lineTo(X-23,Y+108);g.fill();g.fillStyle='#e8e0cf';g.fillRect(X-2,Y+26,4,82);g.fillStyle='rgba(255,255,255,.8)';g.fillRect(x*128,Y+116,128,7)}})];
 const laden=scharf(1024,128,(g,w,h)=>{g.fillStyle='#d9d0bf';g.fillRect(0,0,w,h);const F=['#8e1b22','#1d4d3c','#1d3557','#b98a2f','#6b2d5c','#2b2b2b'];for(let i=0;i<8;i++){const X=i*128;g.fillStyle='#1b242b';g.fillRect(X+10,40,108,82);g.fillStyle='rgba(255,226,170,.5)';g.fillRect(X+16,48,96,60);g.fillStyle='#1b242b';g.fillRect(X+62,40,4,82);const c=F[i%6];for(let k=0;k<9;k++){g.fillStyle=k%2?'#f6f1e6':c;g.fillRect(X+6+k*13,18,13,26)}}});
 const bau=FAS.map(()=>({p:[],u:[],c:[],i:[]})),sch={p:[],u:[],i:[]},dach={p:[],c:[],i:[]},BK=[],GS=[],FA=[[1,.95,.84],[.98,.86,.70],[.97,.78,.66],[1,.91,.72],[.93,.93,.92],[.98,.84,.78],[1,.98,.93]],stehen=[];
 const eck=(h,a,b)=>{const c=Math.cos(h.psi),s=Math.sin(h.psi);return[h.x+c*a-s*b,h.y+s*a+c*b]};
 function haus(h){const B=bau[h.typ],f=h.farbe||FA[zu()*FA.length|0],w=h.w/2,d=h.d/2,E=[[-w,-d],[w,-d],[w,d],[-w,d]].map(q=>eck(h,...q)),fl=Math.max(1,Math.round((h.y1-h.g)/3.3))/4,ul=(h.y0-h.g)/13.2;
  for(let k=0;k<4;k++){const a=E[k],b=E[(k+1)%4],bl=Math.max(1,Math.round((k%2?h.d:h.w)/3.6))/4,o=B.p.length/3;B.p.push(a[0],h.y0,-a[1],b[0],h.y0,-b[1],b[0],h.y1,-b[1],a[0],h.y1,-a[1]);B.u.push(0,ul,bl,ul,bl,fl,0,fl);for(let q=0;q<4;q++)B.c.push(...f);B.i.push(o,o+1,o+2,o,o+2,o+3);
   if(h.laden){const m=.07,l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l*m,ny=-(b[0]-a[0])/l*m,z=sch.p.length/3;sch.p.push(a[0]+nx,h.g,-a[1]-ny,b[0]+nx,h.g,-b[1]-ny,b[0]+nx,h.g+3.9,-b[1]-ny,a[0]+nx,h.g+3.9,-a[1]-ny);const v=zu()*8|0;sch.u.push(v/8,0,(v+bl*4*.8)/8,0,(v+bl*4*.8)/8,1,v/8,1);sch.i.push(z,z+1,z+2,z,z+2,z+3)}}
  // Gesims, und an den Häusern der Strecke Balkone mit Geländer
  const hc=Math.cos(h.psi),hs=Math.sin(h.psi);if(h.w>9&&h.y1-h.g>6)GS.push([h.x,h.y1-.22,-h.y,h.psi,h.w+.7,.44,h.d+.7]);
  if(h.laden)for(let k=1;k<Math.round((h.y1-h.g)/3.3)-(h.ziegel?0:0);k++){const b=h.typ==1?h.w*.94:0,y=h.g+k*(h.y1-h.g)/Math.round((h.y1-h.g)/3.3)+.02,nb=Math.max(1,Math.round(h.w/3.6)),L_=h.typ==1?[[0,b]]:[...Array(nb).keys()].filter(q=>(q+k)%2==0).map(q=>[(q+.5)/nb*h.w-h.w/2,2.5]);for(const[x,w]of L_){const q=-h.d/2-.55;BK.push([h.x+hc*x-hs*q,y,-(h.y+hs*x+hc*q),h.psi,w])}}
  const o=dach.p.length/3;if(h.ziegel){const t=[.72,.36,.24],R=E.map((q,k)=>[q[0]+(q[0]-h.x)*.05,q[1]+(q[1]-h.y)*.05]);const r=Math.max(0,w-d);const f1=eck(h,-r,0),f2=eck(h,r,0),hg=Math.min(w,d)*.55;for(const q of R)dach.p.push(q[0],h.y1,-q[1]);dach.p.push(f1[0],h.y1+hg,-f1[1],f2[0],h.y1+hg,-f2[1]);for(let q=0;q<6;q++){const v=.9+zu()*.2;dach.c.push(t[0]*v,t[1]*v,t[2]*v)}dach.i.push(o,o+1,o+5,o,o+5,o+4,o+1,o+2,o+5,o+2,o+3,o+4,o+2,o+4,o+5,o+3,o,o+4)}
  else{for(const q of E)dach.p.push(q[0],h.y1,-q[1]);for(let q=0;q<4;q++)dach.c.push(.72,.70,.66);dach.i.push(o,o+1,o+2,o,o+2,o+3);if(h.y1-h.g>16&&h.w<40)haus2(h)}}
 function haus2(h){const q={...h,w:h.w*.45,d:h.d*.45,y0:h.y1,g:h.y1,y1:h.y1+3.2,laden:false,ziegel:true};haus(q)}
 const casino=[243,212],pool=[-190,-270],plaetze=[[...casino,56],[...pool,46],[172,232,26]];
 const passt=(h,rand)=>{const R=Math.hypot(h.w,h.d)/2;if(plaetze.some(p=>Math.hypot(p[0]-h.x,p[1]-h.y)<p[2]+R*.7))return false;for(const q of[[0,0],[-1,-1],[1,-1],[1,1],[-1,1],[0,1],[0,-1],[1,0],[-1,0]]){const[x,y]=eck(h,q[0]*h.w/2,q[1]*h.d/2),[d,b]=nah(x,y);if(d<Math.max(S.rl[b],S.rr[b])+rand||kd(x,y)<4)return false}
  for(const s of stehen)if(Math.hypot(s.x-h.x,s.y-h.y)<(Math.min(s.w,s.d)+Math.min(h.w,h.d))/2+Math.abs(Math.sin(s.psi-h.psi))*3-1.2)return false;return true};
 // Fairmont-Hotel über dem Tunnel
 for(let i=t0+7;i<t1-8;i+=9){const p=ecke(i,-5.5),v=ecke(i+9,-5.5),H=S.h[i]+8;haus({x:p.x,y:p.y,psi:p.psi,w:Math.hypot(v.x-p.x,v.y-p.y)+4,d:22,y0:H-.1,g:H,y1:H+13+(i%2)*3.3+6*Math.sin((i-t0)/(t1-t0)*3.1),typ:1,farbe:[.99,.97,.93]});stehen.push({x:p.x,y:p.y,psi:p.psi,w:26,d:30})}
 // Häuserzeilen direkt an der Strecke
 for(const s of[1,-1]){let i=0;while(i<n){const w=13+zu()*13,d=12+zu()*4,m=Math.min(n-1,i+(w/2/S.ds|0)),a=(s>0?al(m):-ar(m))+.6+d/2,p=ecke(m,s*a),schritt=Math.max(2,Math.ceil((w+.6)/S.ds));
   if(im(m)||(s>0&&m>t1&&m<752)||(s<0&&m>590&&m<750)||(s>0&&(m>n-52||m<12))){i+=3;continue}
   const hafen=s<0&&m>66&&m<186,box_=s<0&&(m>768||m<44);let h={x:p.x,y:p.y,psi:p.psi+(s>0?Math.PI:0),w,d,g:S.h[m]+.1,typ:zu()<.55?0:zu()<.6?2:1,laden:true};h.y0=Math.min(h.g,hoehe(p.x,p.y))-9;h.y1=h.g+(hafen?0:box_?7:13.2+Math.floor(zu()*5)*3.3);h.ziegel=h.typ!=1&&zu()<.75;
   if(hafen){h.y1=h.g-.4-zu()*2;h.g=h.y1-Math.ceil((h.y1-EB)/3.3)*3.3;h.ziegel=false;h.laden=false;if(h.y1-h.g<4){i+=3;continue}}
   if(passt(h,1.0)){haus(h);stehen.push(h);i+=schritt}else i+=2}}
 // Der Rest der Stadt am Hang
 for(let y=-1000;y<980;y+=25)for(let x=-1100;x<760;x+=25){const X=x+(zu()-.5)*9,Y=y+(zu()-.5)*9,dc=kd(X,Y);if(dc<14)continue;const fe=Y<-545&&X>-330;if(fe&&(dc<44||zu()>.72))continue;const[d,b]=nah(X,Y,3);if(d<17)continue;if(!fe&&d>330&&zu()>1.15-d/1500)continue;
  const w=14+zu()*9,h={x:X,y:Y,psi:S.psi[b]+(d>150?(zu()-.5)*.5:0),w,d:13+zu()*6,typ:0};const e=hoehe(X,Y),turm=!fe&&zu()<.13;h.typ=turm?1:zu()<.45?1:zu()<.6?0:2;h.g=e;h.y0=e-9;h.y1=e+(fe?7+zu()*5:turm?46+zu()*50:13+zu()*22);
  // Blick auf den Hafen frei halten
  if(!fe&&X>-300&&Y<60&&Y>-545&&X<130)h.y1=Math.min(h.y1,S.h[b]+9);if(h.y1-e<5)continue;h.ziegel=h.typ!=1&&zu()<.8;if(passt(h,2.5)){haus(h);stehen.push(h)}}
 const wirft=o=>{o.castShadow=o.receiveShadow=true;W.add(o);return o};
 bau.forEach((b,i)=>wirft(new T.Mesh(geo(b.p,b.u,b.i,b.c),fe(PB({...(modern?fassade(FAS[i],2.2):{map:FAS[i]}),vertexColors:true})))));wirft(new T.Mesh(geo(sch.p,sch.u,sch.i),leu(PB({...(modern?fassade(laden,1.4):{map:laden})}),.7)));
 {const M=new T.Matrix4(),Q=new T.Quaternion(),U=new T.Vector3(0,1,0),kg=new T.BoxGeometry(1,1,1),reihe=(l,m,g=kg)=>{const o=new T.InstancedMesh(g,m,l.length);l.forEach((q,i)=>o.setMatrixAt(i,M.compose(new T.Vector3(q[0],q[1],q[2]),Q.setFromAxisAngle(U,q[3]),new T.Vector3(q[4],q[5],q[6]))));o.frustumCulled=false;return wirft(o)};
  const putz=L({color:0xe9e2d3});reihe(GS,putz);reihe(BK.map(b=>[b[0],b[1],b[2],b[3],b[4],.16,1.1]),putz);
  // Geländer: vorn und an den Seiten, Stäbe als Bild
  const gt=bildtex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#24282c';g.fillRect(0,0,w,6);g.fillRect(0,h-5,w,4);for(let i=0;i<16;i++){g.fillRect(i*16+6,0,3.4,h)}}),gg=new T.PlaneGeometry(1,1);gg.translate(0,.5,0);const p=[];for(const b of BK){const c=Math.cos(b[3]),n=Math.sin(b[3]);p.push([b[0]+n*-.52*-1*-1,b[1]+.08,b[2]+c*.52,b[3],b[4],.95,1])}reihe(p,new T.MeshLambertMaterial({map:gt,alphaTest:.4,side:T.DoubleSide}),gg)}
 {const g=geo(dach.p,null,dach.i,dach.c).toNonIndexed();g.computeVertexNormals();wirft(new T.Mesh(g,makro(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),{s:1/14,st:.5})))}
 await atem(0.583);
 // ---- Casino
 const kup=L({color:0x6fa596}),creme=L({color:0xf1e4c6}),gold=L({color:0xd2a63a});
 {const v=ecke(222,0),g=new T.Group(),psi=Math.atan2(v.y-casino[1],v.x-casino[0]);g.position.set(casino[0],44.6,-casino[1]);g.rotation.y=psi-Math.PI/2+Math.PI;W.add(g); // Vorderseite zeigt nach lokal +Z
  const FM=(a,b)=>{const t=FAS[2].clone();t.repeat.set(a,b);return L({map:t,color:0xfbeccb})};box(g,0,-14,0,58,28,40,MA);
  const fr=(x,y,z,a,b,c,u,vv)=>{const o=new T.Mesh(new T.BoxGeometry(a,b,c),FM(u,vv));o.position.set(x,y,z);g.add(o)};fr(0,6,0,50,12,30,3,.75);box(g,0,12.3,0,51.5,.8,31.5,creme);fr(0,8.5,9,20,17,14,1.25,1);
  const wal=(x,z,a,b,y,h)=>{const o=new T.Mesh(new T.CylinderGeometry(.72,1,1,4,1),kup);o.rotation.y=Math.PI/4;const q=new T.Group();q.add(o);q.position.set(x,y+h/2,z);q.scale.set(a/1.414,h,b/1.414);g.add(q)};wal(-16.5,0,17,29,12.7,5);wal(16.5,0,17,29,12.7,5);wal(0,7,20,17,17,6);
  for(const x of[-10.5,10.5]){fr(x,12,17,6,24,6,.5,1.75);box(g,x,24.3,17,7,.7,7,creme);const o=new T.Mesh(new T.SphereGeometry(3.2,20,12,0,6.3,0,1.6),kup);o.scale.y=1.35;o.position.set(x,24.6,17);g.add(o);const p=new T.Mesh(new T.ConeGeometry(.5,3.6,8),gold);p.position.set(x,30,17);g.add(p)}
  box(g,0,15,16.6,9,3.4,.8,creme);const u=new T.Mesh(new T.CircleGeometry(1.25,28),L({color:0xffffff}));u.position.set(0,15.1,17.05);g.add(u);box(g,.0,15.5,17.1,.13,.9,.05,dun);box(g,.3,15.1,17.1,.7,.13,.05,dun);
  const s=new T.Mesh(new T.PlaneGeometry(13,1.7),new T.MeshLambertMaterial({map:bildtex(768,100,(g,w,h)=>{g.fillStyle='#7c1a20';g.fillRect(0,0,w,h);g.fillStyle='#f4d27a';g.font='700 66px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText('CASINO',w/2,h/2+4)})}));s.position.set(0,6.4,16.25);g.add(s);box(g,0,5.1,18,14,.35,4,rot)}
 await atem(0.667);
 // ---- Fürstenpalast auf dem Felsen
 {const x=30,y=-690,g=new T.Group();g.position.set(x,hoehe(x,y)-1,-y);W.add(g);const t=FAS[2].clone();t.repeat.set(7,1);const o=new T.Mesh(new T.BoxGeometry(100,14,16),L({map:t,color:0xf6dcb4}));o.position.set(0,6,0);g.add(o);const st=L({map:mauer,color:0xf0dcc0});for(const[a,h]of[[-50,22],[-20,19],[24,19],[50,24]]){box(g,a,h/2-1,-3,11,h,13,st);for(let i=0;i<5;i++)box(g,a-4.4+i*2.2,h-.3,-9.2,1.2,1.5,1,st)}box(g,50,30,-3,.25,13,.25,dun);const f=box(g,53,35,-3,6,1.9,.06,rot);box(g,53,33.1,-3,6,1.9,.06,hell);f.castShadow=false}
 await atem(0.750);
 // ---- Schwimmbad, Tribünen
 {const g=new T.Group();g.position.set(pool[0],EB,-pool[1]);W.add(g);box(g,0,.25,0,30,.5,66,hell);const w=new T.Mesh(new T.PlaneGeometry(21,50),new T.MeshStandardMaterial({color:0x1fa9c9,roughness:.06,normalMap:well,normalScale:new T.Vector2(.02,.02)}));w.rotation.x=-Math.PI/2;w.position.set(0,.53,0);g.add(w);for(let i=1;i<8;i++)box(g,-10.5+i*2.6,.54,0,.22,.02,48,hell);box(g,0,3.4,29,7,.3,5,hell);box(g,0,1.8,31,1,3.4,1,hell);
  for(let i=0;i<22;i++)box(g,(i%2?13:-13),.8,-28+i*2.6,1.6,.35,.8,[hell,rot,L({color:0x2f86b5})][i%3])}
 for(const i of[572,584,596])tribuene(i,1,44);tribuene(622,1,40);tribuene(712,1,40);for(const i of[-40,-28,-16,-4,8])tribuene(i,1,44);
 await atem(0.833);
 // ---- Palmen
 {const O=[];const dazu=(i,s,z=3)=>{const r=s>0?S.rl[i]:S.rr[i],a=s>0?al(i):-ar(i);if(a-r>3)O.push([...(({x,y})=>[x,y])(ecke(i,s*(r+z))),S.h[i]])};for(let i=500;i<742;i+=5)dazu(i,1);for(let i=12;i<60;i+=5)dazu(i,1);for(let i=196;i<240;i+=5){dazu(i,-1);dazu(i,1)}for(let i=600;i<740;i+=6)dazu(i,-1);for(let a=0;a<14;a++)O.push([172+Math.cos(a*.45)*15+4,228+Math.sin(a*.45)*13,44.7]);for(let a=0;a<12;a++)O.push([pool[0]+(a%2?17:-17),pool[1]-30+a*5.4,EB]);
  const f=O.filter(q=>{const[d,b]=nah(q[0],q[1]);return d>Math.max(S.rl[b],S.rr[b])+1.2}),nix=0;palmen(W,f.map(q=>({x:q[0],y:q[2]-.1,z:-q[1],h:8.5+zu()*4.5})))}
 await atem(0.917);
 // ---- Yachten
 {const P={p:[],c:[],i:[]},quad=(a,b,c,d,f)=>{const o=P.p.length/3;P.p.push(...a,...b,...c,...d);for(let q=0;q<4;q++)P.c.push(...f);P.i.push(o,o+1,o+2,o,o+2,o+3)};const ws=[.96,.97,.98],gl=[.05,.09,.13],bl=[.06,.10,.20],hz=[.60,.42,.25];
  const deck=(U,y0,y1,f,e=.0)=>{for(let i=0;i<U.length;i++){const a=U[i],b=U[(i+1)%U.length];quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0]-e*Math.sign(b[0]),y1,b[1]*(1-e*.3)],[a[0]-e*Math.sign(a[0]),y1,a[1]*(1-e*.3)],f)}},deckel=(U,y,f)=>{for(let i=1;i+1<U.length;i++)quad([U[0][0],y,U[0][1]],[U[i][0],y,U[i][1]],[U[i+1][0],y,U[i+1][1]],[U[i+1][0],y,U[i+1][1]],f)};
  const R=(l,w,s=.35,v=0)=>[[-l+v,-w],[l*s+v,-w],[l*.75+v,-w*.6],[l+v,0],[l*.75+v,w*.6],[l*s+v,w],[-l+v,w]];// Einheit: halbe Länge 1
  const r1=R(1,.2),r0=r1.map(q=>[q[0]*.93,q[1]*.8]);for(let i=0;i<7;i++){const a=r0[i],b=r0[(i+1)%7],c=r1[(i+1)%7],d=r1[i];quad([a[0],-.05,a[1]],[b[0],-.05,b[1]],[c[0],.05,c[1]],[d[0],.05,d[1]],bl);quad([d[0],.05,d[1]],[c[0],.05,c[1]],[c[0],.15,c[1]],[d[0],.15,d[1]],ws)}deckel(r1,.15,hz);
  const a1=R(.62,.165,.4,-.12),a2=R(.44,.14,.4,-.17),a3=R(.26,.11,.4,-.2);deck(a1,.15,.18,ws);deck(a1,.18,.235,gl);deck(a1,.235,.255,ws);deckel(a1,.255,ws);deck(a2,.255,.275,ws);deck(a2,.275,.32,gl);deck(a2,.32,.335,ws);deckel(a2,.335,ws);deck(a3,.335,.40,ws);deckel(a3,.40,ws);quad([-.22,.40,0],[-.2,.40,0],[-.24,.56,0],[-.25,.56,0],ws);
  const O=[],an=(x,y,psi,l)=>O.push([x,y,psi,l]);// l = halbe Länge
  for(let x=-184;x<-26;x+=7.4+zu()*2.5){const l=8+zu()*7;an(x,-72-l,-Math.PI/2,l)}for(let y=-196;y>-346;y-=8.4+zu()*3){const l=9+zu()*8;an(-160+l,y,0,l)}for(let x=-140;x<120;x+=8.2){for(const s of[1,-1]){const l=7+zu()*4;if(zu()<.88)an(x,-(200)+s*(l+2.6),s*Math.PI/2,l)}}for(let x=-120;x<60;x+=8.8)for(const s of[1,-1]){const l=8+zu()*5;if(zu()<.88)an(x,-300+s*(l+2.6),s*Math.PI/2,l)}for(let x=-90;x<40;x+=9)for(const s of[1,-1]){const l=8+zu()*5;if(zu()<.85)an(x,-395+s*(l+2.6),s*Math.PI/2,l)}
  an(110,-66,.35,31);an(205,-28,.42,36);an(160,-150,.1,27);an(330,-140,.7,42);an(560,40,1.1,48);an(700,260,1.9,40);an(480,-330,2.6,30);an(820,-120,.2,55);
  const h0=box(W,-10,.55,200,280,.5,3.2,L({map:pfl}));box(W,-30,.55,300,200,.5,3.2,L({map:pfl}));box(W,-25,.55,395,150,.5,3.2,L({map:pfl}));
  const m=new T.InstancedMesh(geo(P.p,null,P.i,P.c),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),O.length),M=new T.Matrix4(),Q=new T.Quaternion(),U=new T.Vector3(0,1,0),F=new T.Color();O.forEach((q,i)=>{const k=.92+zu()*.1;m.setMatrixAt(i,M.compose(new T.Vector3(q[0],.1,-q[1]),Q.setFromAxisAngle(U,q[2]),new T.Vector3(q[3],q[3]*(q[3]>20?.8:1),q[3]*(q[3]>20?.8:1.1))));m.setColorAt(i,F.setRGB(k,k,k))});m.frustumCulled=false;W.add(m)}
 // Mole mit Leuchtturm
 box(W,330,1.4,420,16,5,190,MA);{const o=new T.Mesh(new T.CylinderGeometry(2,2.7,15,20),hell);o.position.set(330,11,330);W.add(o);const q=new T.Mesh(new T.CylinderGeometry(1.7,1.7,2.6,16),rot);q.position.set(330,19.6,330);W.add(q)}
 buendel(W);const alt=W.userData.folge;W.userData.folge=p=>{alt(p);const t=performance.now()/1000;well.offset.set(t*.012%1,t*.019%1)};W.userData.hoehe=hoehe;
 return W}
