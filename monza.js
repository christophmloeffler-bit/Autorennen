// Monza: Hochgeschwindigkeitskurs im Königlichen Park mit dem alten Steilkurven-Oval. Welt: X = Ost, Y = oben, Z = Süd.
// Streckenverlauf und Breiten: TUMFTM racetrack-database, LGPL-3.0. Wald, Wiesen, Tribünen und Häuser: Kartendaten © OpenStreetMap-Mitwirkende. Höhen nachempfunden.
import * as T from 'three';
import {dunkel,basis,zu,kl,sst,fbm,bildtex,scharf,korn} from './welt.js';
import {makro,gras,kiesbild,fassade,wald,bueschel,buendel} from './grafik.js';
import {atem} from './laden.js';
export async function baueMonza(S,modern,R){
 const{leu,PB,beton,W,n,band,L,PO,wl,wr,rl,rr,kurve,ecke,setze,tribuene,box,frei,dun,hell,rot,asph,stahl}=basis(S,modern,R),br=S.bruecke,ix=i=>((i%n)+n)%n,von=(i,a)=>{let d=ix(i-a);return d>n/2?d-n:d},zw=(i,a,b)=>von(i,a)>=0&&von(i,b)<=0;
 const geo=(pos,uv,ind,col)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ind);g.computeVertexNormals();return g};
 await atem(0.091);
 // ---- Karte: 0 unbekannt, 1 Wald, 2 Wiese, 3 Heide und Feld, 4 Golf, 5 Ort, 6 Parkplatz, 7 Wasser, 8 Kies
 const K=S.raster,feld=new Uint8Array(K.nx*K.ny);{let o=0;for(const m of K.d.matchAll(/([a-i])(\d+)/g)){const c=m[1].charCodeAt(0)-97;for(let q=+m[2];q--;)feld[o++]=c}}
 const art=(x,y)=>{const i=Math.floor((x-K.x0)/K.st),j=Math.floor((y-K.y0)/K.st);return i<0||j<0||i>=K.nx||j>=K.ny?0:feld[j*K.nx+i]};
 await atem(0.182);
 // ---- Gras und Auslauf
 const gt=gras(modern),GM=makro(L({map:gt}),{s:1/38,st:.5,bruch:.37}),box_=i=>zw(i,n-92,48);
 band(i=>rl(i)+Math.min(11,rl(i)*.45),i=>rl(i)+.2,-1.9,-.05,7,GM,{um:2,stufen:2});band(i=>rr(i)-.2,i=>rr(i)-Math.min(11,-rr(i)*.45),-.05,-1.9,7,GM,{um:2,stufen:2,maske:i=>!box_(i)});
 band(i=>rl(i)+.3,i=>wl(i)-.5,-.03,-.03,7,GM,{um:2.2});band(i=>wr(i)+.5,i=>rr(i)-.3,-.03,-.03,7,GM,{um:2.2});
 const KI=kiesbild(modern),kma=makro(PB({...KI,normalScale:1,color:0xfff1da,...PO(1)}),{s:1/30,st:.3}),TE=makro(L({map:asph,color:new T.Color(1.7,1.66,1.6),...PO(1.5)}),{s:1/30,st:.4});
 // An der ersten Schikane ist der Auslauf asphaltiert, sonst liegt Kies
 const auslauf=(s,teer)=>i=>{const k=kurve(i,9);return k&&s*k<0&&(s>0?S.rl[i]-S.wl[i]:S.rr[i]-S.wr[i])>9.4&&teer==zw(i,100,150)};
 for(const[s,r,w]of[[1,rl,wl],[-1,rr,wr]])for(const t of[false,true]){const a=t?1.2:4.5;s>0?band(i=>Math.max(r(i)-1.4,w(i)+a+.1),i=>w(i)+a,0,0,3.2,t?TE:kma,{maske:auslauf(s,t),um:4}):band(i=>w(i)-a,i=>Math.min(r(i)+1.4,w(i)-a-.1),0,0,3.2,t?TE:kma,{maske:auslauf(s,t),um:4})}
 await atem(0.273);
 // ---- Gelände
 const st=15,gx=K.x0,gy=K.y0,nx=Math.round(K.nx*K.st/st),ny=Math.round(K.ny*K.st/st),grob=[];for(let i=0;i<n;i+=9)grob.push([S.x[i],S.y[i],S.h[i]]);
 const nah=(x,y,s=2)=>{let d=1e18,b=0;for(let i=0;i<n;i+=s){const q=(S.x[i]-x)**2+(S.y[i]-y)**2;if(q<d){d=q;b=i}}return[Math.sqrt(d),b]};
 const gel=(x,y)=>{const[d,b]=nah(x,y,3);let s=0,w=0;for(const g of grob){const q=1/((((x-g[0])**2+(y-g[1])**2)/900+1)**2);s+=q*g[2];w+=q}const h=s/w;return[Math.min(h,d<60?S.h[b]+(d-20)*.05:1e9)-1.0+sst(60,320,d)*(fbm(x/420+5,y/420+3,3)-.47)*16+sst(30,100,d)*(fbm(x/70,y/70,2)-.4)*1.6,d]};
 const F=[[.92,.98,.82],[.50,.58,.44],[.98,1.10,.84],[1.22,1.08,.80],[1.06,1.30,.80],[1.05,1.04,.96],[1.55,1.38,1.75],[.35,.62,1.15],[1.75,1.45,1.35]],hh=new Float32Array((nx+1)*(ny+1));
 {const pos=[],col=[],uv=[],ind=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){let x=gx+i*st,y=gy+j*st;const[h]=gel(x,y);hh[j*(nx+1)+i]=h;const X=x,Y=y;if(!i)x-=2600;if(i==nx)x+=2600;if(!j)y-=2600;if(j==ny)y+=2600;pos.push(x,h,-y);uv.push(x/7,y/7);
   let r=0,g=0,b=0;for(const[a,c]of[[0,0],[-6,-6],[6,-6],[6,6],[-6,6]]){const f=F[art(X+a,Y+c)];r+=f[0]/5;g+=f[1]/5;b+=f[2]/5}const v=.82+.36*fbm(X/90,Y/90,3);col.push(r*v,g*v,b*v);if(i<nx&&j<ny){const o=j*(nx+1)+i;ind.push(o,o+1,o+nx+2,o,o+nx+2,o+nx+1)}}
  const m=new T.Mesh(geo(pos,uv,ind,col),makro(new T.MeshLambertMaterial({map:gt,vertexColors:true}),{s:1/110,st:.5,bruch:.37}));m.receiveShadow=true;W.add(m)}
 const hoehe=(x,y)=>{const a=kl((x-gx)/st,0,nx-.001),b=kl((y-gy)/st,0,ny-.001),i=a|0,j=b|0,u=a-i,v=b-j,o=j*(nx+1)+i;return(hh[o]*(1-u)+hh[o+1]*u)*(1-v)+(hh[o+nx+1]*(1-u)+hh[o+nx+2]*u)*v};
 // Alpen im Norden: Grigna und Resegone, die Spitzen weiß
 for(const[r,hb,c,schnee]of[[2850,70,[.17,.26,.25],0],[3250,250,[.23,.33,.47],1]]){const pos=[],co=[],ind=[],m=220,H=5;for(let i=0;i<=m;i++){const a=i/m*Math.PI*2,no=sst(-.15,.75,-Math.sin(a)),z=.45*fbm(Math.cos(a)*5+r,Math.sin(a)*5+4,5)+.62*(1-Math.abs(2*fbm(Math.cos(a)*9+3,Math.sin(a)*9+r,4)-.95))**2,h=no*hb*(.25+1.35*z)+8;for(let q=0;q<H;q++){const t=q/(H-1),w=schnee*sst(.74,.96,t*(.34+z))*sst(.3,.9,no)*.72;pos.push(600+Math.cos(a)*r,120+(68+h)*t,-600+Math.sin(a)*r);co.push(c[0]+(.93-c[0])*w,c[1]+(.95-c[1])*w,c[2]+(.99-c[2])*w)}if(i<m)for(let q=0;q<H-1;q++){const o=i*H+q;ind.push(o,o+H,o+1,o+1,o+H,o+H+1)}}
  const x=new T.Mesh(geo(pos,null,ind,co),dunkel(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,toneMapped:false,depthWrite:false})));x.renderOrder=schnee?-9:-8;W.add(x)}
 await atem(0.364);
 // ---- Das alte Oval mit den Steilkurven
 const platz=[];{const O=S.oval,m=O[0].length,P=[],bl=[],k0=S.kreuz*2;for(let i=0;i<(m-1)*2;i++){const a=i>>1,f=i%2/2,q=k=>O[k][a]*(1-f)+O[k][a+1]*f;P.push([q(0),q(1),q(2)])}const N=P.length;
  const bt=bildtex(512,512,(g,w,h)=>{korn(g,w,h,150,146,136,34);for(let y=0;y<4;y++){g.fillStyle='rgba(38,36,32,.75)';g.fillRect(0,y*128,w,3)}for(let x=1;x<4;x++){g.fillStyle='rgba(45,42,36,.55)';g.fillRect(x*128,0,2.5,h)}for(let i=0;i<70;i++){g.fillStyle=`rgba(${50+zu()*40|0},${60+zu()*40|0},36,${.10+zu()*.25})`;g.beginPath();g.ellipse(zu()*w,zu()*h,3+zu()*20,2+zu()*7,zu()*3,0,7);g.fill()}for(let i=0;i<26;i++){g.fillStyle='rgba(30,29,27,.22)';g.fillRect(zu()*w,0,2+zu()*10,h)}});
  const OM=makro(L({map:bt}),{s:1/24,st:.45}),wm=makro(L({map:bildtex(256,256,(g,w,h)=>{korn(g,w,h,138,133,122,30);for(let x=0;x<2;x++){const v=g.createLinearGradient(x*128,0,x*128+30,0);v.addColorStop(0,'rgba(20,18,16,.75)');v.addColorStop(.35,'rgba(215,208,192,.55)');v.addColorStop(1,'rgba(30,28,24,.45)');g.fillStyle=v;g.fillRect(x*128,0,30,h)}const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(28,34,18,.55)');g.fillStyle=v;g.fillRect(0,0,w,h)})}),{s:1/20,st:.4});wm.color.setRGB(1.55,1.5,1.4);
  const Q=8,pos=[],uv=[],ind=[],wa=[],wu=[],wi=[],un=[],uu=[],ui=[],re=[],ru=[],ri=[],B=10.5,seit=(i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l]};let vor=false;
  for(let i=0;i<N;i++){const p=P[i],[ax,ay]=seit(i),d=Math.abs(i-k0)*4,[ds,b]=nah(p[0],p[1],1),e=(p[0]-S.x[b])*-Math.sin(S.psi[b])+(p[1]-S.y[b])*Math.cos(S.psi[b]),da=d<60||ds>(e>0?S.rl[b]:S.rr[b])+5.6;
   const st_=sst(.0009,.0028,Math.abs(p[2])),br_=1-sst(16,135,d),h0=Math.max(hoehe(p[0],p[1])+.35,0)*(1-br_)+(S.h[br]+5.7)*br_,U=o=>[p[0]+ax*o,p[1]+ay*o];
   // t = 0 innen (rechts), 1 außen (links); die Steilwand wird nach oben immer steiler
   const o=pos.length/3,hq=t=>h0+st_*(5.4*t**2.3+.4*t);for(let q=0;q<=Q;q++){const t=q/Q,[x,y]=U((t-.5)*B);pos.push(x,hq(t),-y);uv.push(t*1.5,i*.33)}
   const span=d<9,[xa,ya]=U(B/2+.05),[xi,yi]=U(-B/2-.05),oa=wa.length/3,ha=hq(1),bo=(x,y)=>span?h0-.85:Math.min(hoehe(x,y)-.6,h0-.3);
   wa.push(xa,ha,-ya,xa,bo(xa,ya),-ya,xi,h0+.01,-yi,xi,bo(xi,yi),-yi);wu.push(i*.5,1,i*.5,0,i*.5,1,i*.5,.6);
   const ou=un.length/3;un.push(xa,h0-.85,-ya,xi,h0-.85,-yi);uu.push(0,i*.33,1.5,i*.33);
   const or=re.length/3;for(const[x,y,h]of[[xa,ya,ha],[xi,yi,h0]])re.push(x,h+.45,-y,x,h+1.0,-y);for(let q=0;q<2;q++)ru.push(0,i,1,i);
   if(da&&vor){const s=Q+1;for(let q=0;q<Q;q++){const c=o-s+q;ind.push(c,c+s,c+1,c+1,c+s,c+s+1)}for(const c of[oa-4,oa-2])wi.push(c,c+1,c+4,c+4,c+1,c+5);if(d<13)ui.push(ou-2,ou-1,ou,ou,ou-1,ou+1);for(const c of st_>.25||d<130?[or-4,or-2]:[])ri.push(c,c+1,c+4,c+4,c+1,c+5)}vor=da;if(da)platz.push([p[0],p[1],d])}
  const da=(g,m,w=true)=>{const o=new T.Mesh(g,m);o.receiveShadow=true;o.castShadow=w;o.frustumCulled=false;W.add(o);return o};da(geo(pos,uv,ind),OM);da(geo(wa,wu,wi),wm);da(geo(un,uu,ui),wm);da(geo(re,ru,ri),stahl);
  // Widerlager und Schriftzug an der Brücke
  {const p=P[k0],[ax,ay]=seit(k0),psi=S.psi[br],q=S.punkt(br,0,0),h=S.h[br]+4.85;for(const s of[1,-1]){const e=s>0?S.rl[br]+1.6:-S.rr[br]-1.6,g=setze({...ecke(br,e),h:S.h[br]});box(g,0,2.1,0,13.5,5.6,2,wm)}
   const tx=bildtex(1024,96,(g,w,h)=>{g.fillStyle='#e9e4d6';g.fillRect(0,0,w,h);const F=['#1f7a3d','#f4f2ea','#c3202a'];F.forEach((f,i)=>{g.fillStyle=f;g.fillRect(i*30,0,30,h);g.fillRect(w-90+i*30,0,30,h)});g.fillStyle='#1b1d20';g.font='700 74px Barlow, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('MONZA',w/2,h/2+6)}),tm=new T.MeshLambertMaterial({map:tx});
   for(const s of[1,-1]){const aussen=s=>s*(ax*Math.cos(psi)+ay*Math.sin(psi))>0,o=new T.Mesh(new T.PlaneGeometry(13,1.2),tm),vx=S.punkt(br,0,0),c=Math.cos(psi),z=Math.sin(psi),dir=(p[0]-vx[0])*c+(p[1]-vx[1])*z+s*(B/2+.5)/Math.abs(ax*c+ay*z);o.position.set(vx[0]+c*dir,h+(aussen(s)?2.1:.35),-(vx[1]+z*dir));o.rotation.y=psi+(s>0?Math.PI/2:-Math.PI/2);W.add(o)}}}
 await atem(0.455);
 // ---- Tribünen nach der Karte: [Index, Seite, Länge]
 const TR=[[-56,1,42],[-47,1,42],[-38,1,42],[-29,1,42],[-20,1,42],[-6,1,46],[6,1,46],[17,1,46],[34,1,38],[46,1,38],[79,1,42],[79,-1,44],[88,-1,40],[98,-1,44],[768,-1,46],[799,-1,40],[916,1,46],[932,1,42],[944,1,34],[-n+1092,1,44],[-n+1082,1,44]];for(const q of TR)tribuene(q[0],q[1],q[2]);
 // Fahnen auf den Tribünen an der Zielgeraden
 {const gr=L({color:0x1f7a3d}),ws=L({color:0xf4f2ea}),ro=L({color:0xc3202a});for(const q of TR)if(Math.abs(q[0])<60)for(const x of[-1,1]){const i=ix(q[0]),g=setze(ecke(i,S.rl[i]+5)),X=x*q[2]*.36;box(g,X,17,-6,.09,4.6,.09,hell);[gr,ws,ro].forEach((m,k)=>{const f=box(g,X+.42+k*.72,18.5,-6,.72,1.5,.04,m);f.castShadow=false})}}
 await atem(0.545);
 // ---- Boxengasse und Boxengebäude rechts
 {const PZ=L({map:asph,color:0xdad7d1,...PO(1)}),e0=i=>rr(i)-.35,breit=i=>17*sst(-92,-74,von(i,0))*(1-sst(28,48,von(i,0)));band(e0,i=>e0(i)-breit(i)-.1,.02,.02,9,PZ,{maske:box_,um:2});band(i=>e0(i)-breit(i),i=>e0(i)-breit(i)-9,.0,-1.6,7,GM,{maske:i=>box_(i)&&(von(i,0)<-62||von(i,0)>14)});
  band(i=>e0(i)-5.4,i=>e0(i)-5.55,.035,.035,2,L({color:0xf4f3ee,...PO(3)}),{maske:i=>zw(i,n-72,26)});
  const tor=scharf(1024,128,(g,w,h)=>{g.fillStyle='#e3e2dc';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle='#15171a';g.fillRect(i*128+10,34,108,94);g.fillStyle=['#1f7a3d','#f4f2ea','#c3202a','#22262b'][i%4];g.fillRect(i*128+10,16,108,14);g.fillStyle=i%4==1?'#22262b':'#f4f4f0';g.font='700 13px Arial';g.fillText('BOX '+(i+1),i*128+42,28);g.fillStyle='rgba(255,240,200,.35)';g.fillRect(i*128+20,42,88,8)}},4,1),fen=scharf(512,64,(g,w,h)=>{g.fillStyle='#d9d8d2';g.fillRect(0,0,w,h);for(let i=0;i<16;i++){const v=g.createLinearGradient(0,8,0,56);v.addColorStop(0,'#86a8c0');v.addColorStop(1,'#27323b');g.fillStyle=v;g.fillRect(i*32+2,8,28,48)}},6,1);
  const tm=leu(PB({...fassade(tor,1.2)}),.35),fm=leu(PB({...fassade(fen,1.2)}),.8),lg=216,i0=n-36,g=setze(ecke(i0,-(S.rr[i0]+17.4)));box(g,0,-.3,16,lg+60,.6,48,L({color:0x66686a}));const f=(y,h,m,z,x=0,l=lg)=>{const o=new T.Mesh(new T.PlaneGeometry(l,h),m);o.position.set(x,y,z);o.rotation.y=Math.PI;g.add(o)};
  box(g,0,2.7,9,lg,5.4,16,hell);f(2.7,5.2,tm,.95);box(g,0,7.6,10,lg,4.4,14,hell);f(7.6,3.6,fm,2.95);box(g,0,10.1,8,lg+4,.45,19,hell);for(let i=-9;i<=9;i++)box(g,i*11.8,11.4,3,.12,2.4,.12,dun);box(g,0,12.6,7,lg,.12,9,L({color:0xc3202a}));
  // Rennleitung und Podium
  box(g,lg/2+22,8,12,30,16,18,hell);f(9.5,4,fm,2.94,lg/2+22,29);f(13.6,3.2,fm,2.94,lg/2+22,29);f(2.9,4.6,tm,2.94,lg/2+22,27);box(g,lg/2+22,16.2,11,33,.5,21,dun);box(g,lg/2+22,7,-1,15,.45,8,dun);box(g,lg/2+22,8,-4.8,15,1.1,.12,L({color:0xc3202a}));
  for(const[x,h]of[[0,1.3],[-3,.95],[3,.7]])box(g,lg/2+22+x,7.2+h/2,-.5,2.6,h,2.2,hell);
  const pm=L({color:0x1a5c9c}),F2=[rot,hell,dun,pm,L({color:0xe0a21c})];for(let i=0;i<11;i++){box(g,-98+i*20,1.9,31+zu()*6,14,3.4,2.6,F2[i%5]);if(i%2)box(g,-94+i*20,1.6,40,7,3,2.5,F2[(i+2)%5])}for(let i=-66;i<14;i+=8)for(const e of[-30,-54])frei.push([ecke(i,e).x,ecke(i,e).y])}
 await atem(0.636);
 // ---- Parkplätze und Fahrerlager mit abgestellten Autos
 {const pos=[],uv=[],ind=[],A=[],D=[];for(let j=0;j<K.ny;j++)for(let i=0;i<K.nx;i++)if(feld[j*K.nx+i]==6){const x=K.x0+i*K.st,y=K.y0+j*K.st,[d,b]=nah(x+5,y+5,3);if(d<S.rr[b]+22||d>420)continue;const o=pos.length/3;for(const[a,c]of[[0,0],[10,0],[10,10],[0,10]]){pos.push(x+a,hoehe(x+a,y+c)+.12,-(y+c));uv.push((x+a)/9,(y+c)/9)}ind.push(o,o+1,o+2,o,o+2,o+3);const r=1.49;if(j%2)for(let k=0;k<3;k++)if(zu()<.62&&A.length<(modern?900:420)){const X=x+1.7+k*3.2,Y=y+5;A.push([X,hoehe(X,Y)+.12,-Y,r])}}
  if(ind.length){const m=new T.Mesh(geo(pos,uv,ind),makro(L({map:asph,color:new T.Color(1.5,1.47,1.42),...PO(2)}),{s:1/40,st:.4}));m.receiveShadow=true;W.add(m);
   const kf=new T.BoxGeometry(1,1,1),M=new T.Matrix4(),Q=new T.Quaternion(),U=new T.Vector3(0,1,0),F=new T.Color(),f=[0xd9dcde,0x23262a,0x8f979e,0xa3161b,0x1f4f8a,0xf2f2ee,0x59636b];for(const[h,l,b,y,mat]of[[.72,4.3,1.78,.58,L({color:0xffffff})],[.52,2.4,1.55,1.18,L({color:0x1d242b})]]){const o=new T.InstancedMesh(kf,mat,A.length);A.forEach((a,i)=>{o.setMatrixAt(i,M.compose(new T.Vector3(a[0],a[1]+y,a[2]),Q.setFromAxisAngle(U,a[3]),new T.Vector3(l,h,b)));if(b>1.7)o.setColorAt(i,F.set(f[i*7%11%7]))});o.computeBoundingSphere();o.receiveShadow=true;W.add(o)}}}
 await atem(0.727);
 // ---- Bremstafeln vor den Schikanen und Kurven
 {const tf={};for(const t of[50,100,150])tf[t]=new T.MeshLambertMaterial({map:bildtex(128,96,(g,w,h)=>{g.fillStyle='#f4f3ee';g.fillRect(0,0,w,h);g.fillStyle='#16181b';g.font='700 66px Barlow, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+5)})});for(const[z,s]of[[117,1],[366,1],[426,1],[494,1],[723,-1],[948,1]])for(const t of[50,100,150]){const i=z-Math.round(t/S.ds),r=(s>0?S.rl:S.rr)[i]+.8,g=setze(ecke(i,s*r));frei.pop();box(g,0,1.4,0,.09,2.8,.09,dun);const o=new T.Mesh(new T.PlaneGeometry(1.5,1.12),tf[t]);o.position.set(-.07,2.45,0);o.rotation.y=-Math.PI/2;g.add(o)}}
 await atem(0.818);
 // ---- Häuser von Biassono, Vedano und Villasanta
 {const pt=scharf(256,256,(g,w,h)=>{korn(g,w,h,236,228,212,12);for(let y=0;y<2;y++)for(let x=0;x<2;x++){const X=x*128+40,Y=y*128+30;g.fillStyle='#f5f1e6';g.fillRect(X-5,Y-5,58,82);const v=g.createLinearGradient(0,Y,0,Y+72);v.addColorStop(0,'#5d7b8f');v.addColorStop(1,'#1f2c35');g.fillStyle=v;g.fillRect(X,Y,48,72);g.fillStyle='#5c7a5e';g.fillRect(X-24,Y,18,72);g.fillRect(X+54,Y,18,72);g.fillStyle='#f5f1e6';g.fillRect(X+22,Y,4,72)}}),FA=[[1,.95,.84],[1,.84,.62],[.98,.76,.62],[1,.90,.70],[.95,.95,.94],[.92,.62,.48]],w={p:[],u:[],c:[],i:[]},d={p:[],c:[],i:[]};
  for(const[x,y,a,b,r]of S.haus){const gross=a*b>300,h=gross?7+zu()*4:6.4+Math.floor(zu()*3)*3,g=hoehe(x,y)-.4,c=Math.cos(r),s=Math.sin(r),E=(u,v)=>[x+c*u-s*v,g,-(y+s*u+c*v)],f=gross?[.9,.9,.9]:FA[zu()*6|0],e=[[-a/2,-b/2],[a/2,-b/2],[a/2,b/2],[-a/2,b/2]];
   for(let k=0;k<4;k++){const A=E(...e[k]),B=E(...e[(k+1)%4]),o=w.p.length/3,l=Math.max(1,Math.round((k%2?b:a)/3.6))/2,t=Math.round(h/3)/2;w.p.push(...A,...B,B[0],g+h,B[2],A[0],g+h,A[2]);w.u.push(0,0,l,0,l,t,0,t);for(let q=0;q<4;q++)w.c.push(...f);w.i.push(o,o+1,o+2,o,o+2,o+3)}
   const o=d.p.length/3,v=.85+zu()*.25,F1=gross?[.62*v,.62*v,.61*v]:[.70*v,.36*v,.24*v],up=q=>[q[0],g+h,q[2]];if(gross){for(const q of e)d.p.push(...up(E(...q)));for(let q=0;q<4;q++)d.c.push(...F1);d.i.push(o,o+1,o+2,o,o+2,o+3)}
   else{const z=a/2-b/2*.7,R1=E(-Math.max(0,z),0),R2=E(Math.max(0,z),0),hf=b*.24;for(const q of e)d.p.push(...up(E(q[0]*1.06,q[1]*1.08)));d.p.push(R1[0],g+h+hf,R1[2],R2[0],g+h+hf,R2[2]);for(let q=0;q<6;q++)d.c.push(...F1);d.i.push(o,o+1,o+5,o,o+5,o+4,o+1,o+2,o+5,o+2,o+3,o+4,o+2,o+4,o+5,o+3,o,o+4)}}
  const wt=L({map:pt,vertexColors:true});wt.userData.fenster=1;const h1=new T.Mesh(geo(w.p,w.u,w.i,w.c),wt),dg=geo(d.p,null,d.i,d.c).toNonIndexed();dg.computeVertexNormals();const h2=new T.Mesh(dg,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));for(const o of[h1,h2]){o.castShadow=o.receiveShadow=true;W.add(o)}}
 await atem(0.909);
 // ---- Wald im Königlichen Park, dicht an der Strecke
 const baeume=[],ziel=modern?12500:5600,ov=new Set();for(const[x,y]of platz)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)ov.add(`${Math.round(x/9)+a},${Math.round(y/9)+b}`);let c=0;
 for(let q=0;q<160000&&c<ziel;q++){const i=zu()*n|0,fern=zu(),e=(zu()<.5?-1:1)*(13+fern**2.2*640),p=S.punkt(i,0,e),a=art(p[0],p[1]);if(a!=1&&!(zu()<(a==2||a==4?.05:a==5||!a?.10:0)))continue;const[d,b]=nah(p[0],p[1],3);if(d<Math.max(S.rl[b],S.rr[b])+5+(a==1?0:9))continue;if(ov.has(`${Math.round(p[0]/9)},${Math.round(p[1]/9)}`))continue;if(frei.some(f=>Math.hypot(f[0]-p[0],f[1]-p[1])<(d<34?30:38)))continue;
  const na=zu()<.06,h=na?17+zu()*9:12+zu()*12*(a==1?1:.6),v=.74+zu()*.42;baeume.push({x:p[0],y:hoehe(p[0],p[1])-.35,z:-p[1],h,art:na?0:1,f:[v*(.92+zu()*.24),v,v*.86]});c++}
 const wf=wald(W,R,baeume,modern);let gf=null;
 if(modern){const A=[];for(let i=0;i<n;i+=8){const l=[];for(const s of[1,-1]){const k1=auslauf(s,false),k2=auslauf(s,true);for(let k=0;k<420;k++){const j=(i+zu()*8)|0,f=zu(),q=j%n,a=(s>0?S.wl:S.wr)[q]+(kurve(q)?1.35:.45),b=(s>0?S.rl:S.rr)[q]-.35,e=a+Math.pow(zu(),.8)*(b-a);if(b-a<.8||k2(q)||(k1(q)&&e>a+2.9&&e<b-1))continue;const p=S.punkt(q,f,s*e);l.push([p[0],S.at(S.h,q,f)-.05,-p[1]])}}A.push(l)}gf=bueschel(W,A)}
 W.userData.winter=a=>{wf.winter(a);gf?.winter(a)};buendel(W);const alt=W.userData.folge;W.userData.folge=p=>{alt(p);wf(p);gf?.(p)};const sp=W.userData.sparsam;W.userData.sparsam=()=>{sp();gf?.aus();gf=null};
 W.userData.hoehe=hoehe;
 return W}
