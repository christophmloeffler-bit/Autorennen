// Zwischen den Häusern: Garagen, Schuppen, Einfahrten, Hecken, Mauern, Zäune, Beete und Autos im Hof.
// Jedes Haus bekommt sein Grundstück; belegte Flächen (Häuser, Straßen, Bach, Bahn) werden vorher in ein feines Raster eingetragen.
import * as T from 'three';
import {hash} from './welt.js';
export function gaerten({S,W,n,modern,hoehe,hs,nah,FA,haeuser,sperr,frei,eck,G,fein,haus,L,PB,PO,makro,asph,kopf,fe,laub,dorf,stufe,steil}){
 const Z=1.25,x0=Math.min(...S.x)-400,y0=Math.min(...S.y)-400,NX=Math.ceil((Math.max(...S.x)+400-x0)/Z),NY=Math.ceil((Math.max(...S.y)+400-y0)/Z),R=new Uint8Array(NX*NY),ix=(x,y)=>Math.floor((x-x0)/Z)+NX*Math.floor((y-y0)/Z),mal=(x,y,v)=>{const k=ix(x,y);if(k>=0&&k<R.length&&R[k]<v)R[k]=v},les=(x,y)=>R[ix(x,y)]??9;
 // 1 Garten vergeben, 2 Einfahrt, 3 Hecke, 5 Haus und Sonstiges, 7 Straße
 const recht=(x,y,w,d,a,v)=>{const c=Math.cos(a),s=Math.sin(a),p=Math.max(1,Math.ceil(w/.9)),q=Math.max(1,Math.ceil(d/.9));for(let i=0;i<=p;i++)for(let j=0;j<=q;j++){const u=(i/p-.5)*w,t=(j/q-.5)*d;mal(x+c*u-s*t,y+s*u+c*t,v)}},platz=(x,y,w,d,a,lim=1)=>{const c=Math.cos(a),s=Math.sin(a),p=Math.max(1,Math.ceil(w/.9)),q=Math.max(1,Math.ceil(d/.9));for(let i=0;i<=p;i++)for(let j=0;j<=q;j++){const u=(i/p-.5)*w,t=(j/q-.5)*d;if(les(x+c*u-s*t,y+s*u+c*t)>=lim)return false}return true};
 const flaeche=(l,v,m=1)=>{for(const a of l){const P=[];for(let i=0;i<a.length;i+=2)P.push([a[i]/2,a[i+1]/2]);const ys=P.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys);if(P.length>2)for(let y=lo;y<=hi;y+=.9){const X=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];if((p[1]>y)!=(q[1]>y))X.push(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]))}X.sort((a,b)=>a-b);for(let k=0;k+1<X.length;k+=2)for(let x=X[k];x<=X[k+1];x+=.9)mal(x,y,v)}for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],m=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.9)||1;for(let k=0;k<m;k++)mal(p[0]+(q[0]-p[0])*k/m,p[1]+(q[1]-p[1])*k/m,v)}}};
 for(const l of sperr.strassen)flaeche(l.slice(0,1),7);for(const l of sperr.wasser)flaeche(l.slice(0,1),6);
 {const B=S.bahn;for(let i=0;i<B.length-3;i+=2){const l=Math.hypot(B[i+2]-B[i],B[i+3]-B[i+1])/2,a=Math.atan2(B[i+3]-B[i+1],B[i+2]-B[i]);recht((B[i]+B[i+2])/4,(B[i+1]+B[i+3])/4,l,9,a,6)}}
 // die Rennstrecke samt Rand, Vorhöfen und Hängen
 for(let i=0;i<n-1;i++)for(const f of[0,.25,.5,.75])for(const s of[1,-1]){const r=(s>0?S.rl:S.rr)[i],e1=FA[s][i]<40?Math.max(r+1.6,FA[s][i]+.2):steil(i,s)||r+2.4;for(let e=0;e<=e1;e+=1){const p=S.punkt(i,f,s*e);mal(p[0],p[1],e<r?7:6)}}
 for(const[x,y,r]of frei)for(let a=-r;a<=r;a+=1)for(let b=-r;b<=r;b+=1)if(a*a+b*b<r*r)mal(x+a,y+b,5);
 for(const k of sperr.zellen){const[a,b]=k.split('_');for(let i=0;i<6;i+=1)for(let j=0;j<6;j+=1)mal(a*6+i+.5,b*6+j+.5,5)}
 for(const q of haeuser)recht(q[0],q[1],q[2]+.7,q[3]+.7,q[4],5);
 const H={p:[],u:[],c:[],i:[]},A={p:[],u:[],c:[],i:[]},K={p:[],u:[],c:[],i:[]},Q=[0,1,2,0,2,3],U=[[.1,.1],[.4,.1],[.4,.4],[.1,.4]],autos=[],baeume=[],gl=G[8],F=[[.55,.56,.58],[.045,.046,.05],[.78,.78,.76],[.045,.085,.20],[.33,.022,.02],[.16,.17,.185],[.05,.17,.30],[.60,.58,.52]];
 const hh=(x,y)=>hs(x,y);
 // ein Zug aus Hecke, Mauer oder Zaun entlang der Punkte
 const zug=(P,art,h,q)=>{const b=art==0?.34:art==1?.11:.03,col=art==0?[[1,1,1],[1.25,1.2,.8],[.75,.9,.72],[1.1,.85,.7]][q*4|0]:art==1?[[.86,.84,.78],[.72,.70,.66],[.66,.48,.38],[.90,.86,.74]][q*4|0]:[[.34,.22,.13],[.62,.60,.56],[.20,.24,.21]][q*3|0],o=art==0?H:fein,dk=col.map(c=>c*.8);
  for(let k=0;k+1<P.length;k++){const[a,c]=[P[k],P[k+1]],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=-(c[1]-a[1])/l*b,ny=(c[0]-a[0])/l*b,z=a[2],y=c[2],V=(p,s,t)=>[p[0]+nx*s,t,-(p[1]+ny*s)],u=l/1.6,v=h/1.6;
   if(art==2){for(const[t0,t1]of modern?[[.12,.26],[.40,.54],[.68,.82],[.92,1.02]]:[[.15,1]])eck(o,[V(a,0,z+t0*h),V(c,0,y+t0*h),V(c,0,y+t1*h),V(a,0,z+t1*h)],U,col,Q);eck(o,[V(a,-2,z-.3),V(a,2,z-.3),V(a,2,z+h*1.05),V(a,-2,z+h*1.05)],U,dk,Q);continue}
   for(const s of[1,-1])eck(o,[V(a,s,z-.5),V(c,s,y-.5),V(c,s*.9,y+h),V(a,s*.9,z+h)],[[0,0],[u,0],[u,v],[0,v]],s>0?col:dk,s>0?[0,2,1,0,3,2]:Q);eck(o,[V(a,-.9,z+h),V(c,-.9,y+h),V(c,.9,y+h),V(a,.9,z+h)],[[0,0],[u,0],[u,.4],[0,.4]],col.map(x=>x*1.12),Q);
   if(!k)eck(o,[V(a,-1,z-.5),V(a,1,z-.5),V(a,.9,z+h),V(a,-.9,z+h)],[[0,0],[.4,0],[.4,v],[0,v]],dk,Q);if(k==P.length-2)eck(o,[V(c,-1,y-.5),V(c,1,y-.5),V(c,.9,y+h),V(c,-.9,y+h)],[[0,0],[.4,0],[.4,v],[0,v]],dk,Q)}};
 // gepflasterter Streifen: Mitte a nach b, Breite w
 const weg=(ax,ay,bx,by,w,o,c)=>{const l=Math.hypot(bx-ax,by-ay);if(l<.6)return;const m=Math.ceil(l/3.2),nx=-(by-ay)/l*w/2,ny=(bx-ax)/l*w/2;let v=null;for(let k=0;k<=m;k++){const x=ax+(bx-ax)*k/m,y=ay+(by-ay)*k/m,p=[x+nx,y+ny],q=[x-nx,y-ny],r=[[p[0],hh(...p)+.015,-p[1]],[q[0],hh(...q)+.015,-q[1]]],f=k/m*l;if(v)eck(o,[v[0],v[1],r[1],r[0]],[[w/2.5,v[2]/2.5],[0,v[2]/2.5],[0,f/2.5],[w/2.5,f/2.5]],c,Q);v=[...r,f]}};
 let zg=0,zh=0,za=0;
 for(const q of haeuser){let[x,y,w,d,a,ab,j,fest]=q;if(ab>(modern?125:44)&&!(modern&&x<-5800&&ab<200)||w*d<52||d>19||w>26||!dorf(Math.max(0,j)))continue;const h0=hash(x*1.3,y*1.7),h1=hash(y*1.1,x),h2=hash(x+3,y*2),h3=hash(x*2,y+9),C=Math.cos(a),N=Math.sin(a);
  // vorne ist, wo die nächste Straße liegt
  let best=null;for(const[u,v,l,b]of[[0,-1,d,w],[0,1,d,w],[-1,0,w,d],[1,0,w,d]])for(let e=l/2+.5;e<l/2+24;e+=1){const X=x+C*u*e-N*v*e,Y=y+N*u*e+C*v*e,r=les(X,Y);if(r==7||r==6){if(!best||e-l/2<best.e)best={u,v,e:e-l/2,l,b,str:r==7};break}if(r==5&&e>l/2+1.2)break}
  if(!best){const s=h0<.5?1:-1;best={u:0,v:s,e:7,l:d,b:w,str:false}}
  const fx=C*best.u-N*best.v,fy=N*best.u+C*best.v,rx=-fy,ry=fx,T_=(s,t)=>[x+rx*s+fx*t,y+ry*s+fy*t],w2=best.b/2,t2=best.l/2,fa=Math.atan2(ry,rx),vor=Math.min(best.e,14);let seite=h1<.5?1:-1,L1=2.2+h2*2.2,R1=2.2+h3*2.2;
  // Garage neben dem Haus, davor die Einfahrt bis zur Straße
  if(!fest&&h0<.74)for(const s of[seite,-seite]){const gw=h2>.72&&best.b>9?5.7:3.3,gd=6.1,zur=h3<.6?t2-gd/2-.3-h3*2:-t2+gd/2+1.5,[X,Y]=T_(s*(w2+.35+gw/2),zur);if(!platz(X,Y,gw-.5,gd-.3,fa))continue;const g0=Math.max(hh(X,Y),hh(...T_(s*(w2+.35+gw/2),zur+gd/2)))+.12,flach=h1<.62,wa=[[.93,.91,.86],[.86,.84,.80],[.95,.89,.74],[.80,.80,.79]][h3*4|0];zg++;
    recht(X,Y,gw,gd,fa,5);const P=(u,v,z)=>[X+rx*u+fx*v,g0+z,-(Y+ry*u+fy*v)],b=gw/2,t=gd/2,O=2.45,E=[[-b,-t],[b,-t],[b,t],[-b,t]];for(let k=0;k<4;k++){const p=E[k],r=E[(k+1)%4];eck(gl,[P(...p,-1.6),P(...r,-1.6),P(...r,O),P(...p,O)],U,k%2?wa.map(c=>c*.95):wa,Q)}
    const tc=[[.62,.62,.60],[.82,.82,.79],[.30,.17,.09],[.36,.38,.39]][h1*17%4|0];for(let k=0;k<(gw>5?2:1);k++){const m=gw>5?(k-.5)*2.7:0;eck(gl,[P(m-1.22,t+.02,.02),P(m+1.22,t+.02,.02),P(m+1.22,t+.02,2.12),P(m-1.22,t+.02,2.12)],U,tc,Q);if(modern&&ab<70)for(let i=1;i<4;i++)eck(fein,[P(m-1.22,t+.03,i*.53-.02),P(m+1.22,t+.03,i*.53-.02),P(m+1.22,t+.03,i*.53+.02),P(m-1.22,t+.03,i*.53+.02)],U,tc.map(c=>c*.55),Q)}
    if(flach){const r=.22,M=[[-b-r,-t-r],[b+r,-t-r],[b+r,t+r+.25],[-b-r,t+r+.25]],kc=h2<.5?[.26,.27,.28]:[.70,.69,.66];for(let k=0;k<4;k++){const p=M[k],q=M[(k+1)%4];eck(gl,[P(...p,O-.04),P(...q,O-.04),P(...q,O+.24),P(...p,O+.24)],U,kc,Q)}eck(gl,M.map(p=>P(...p,O+.24)),U,[.40,.40,.39],Q);eck(gl,M.map(p=>P(...p,O-.04)),U,kc.map(c=>c*.6),Q)}
    else haus(X,Y,fa+Math.PI/2,gd,gw,g0+O-.3,.3,8,wa,{...stufe(X,Y,ab,j),stufe:Math.min(1,stufe(X,Y,ab,j).stufe),ohneTuer:1,ohneGaube:1,ohneSchlot:1,ue:.3,ug:.3,g:gw*.24});
    if(s>0)R1=Math.max(R1,gw+1);else L1=Math.max(L1,gw+1);
    // Einfahrt
    const p0=T_(s*(w2+.35+gw/2),zur+t),l=Math.max(0,t2+vor-(zur+t)),m=T_(s*(w2+.35+gw/2),zur+t+l/2);if(l>1.2&&platz(...m,gw-.6,Math.max(.5,l-1.6),fa,5)){const e=T_(s*(w2+.35+gw/2),zur+t+l+.3),o=h3<.55?K:A,v=.82+h0*.3;weg(...p0,...e,gw-.2,o,[v,v*.98,v*.94]);recht(...m,gw,l,fa,2);if(l>5.4&&h2*7%1<(modern?.5:.25)){const c=T_(s*(w2+.35+gw/2)+(gw>5?(h1<.5?-1.35:1.35):0),zur+t+Math.min(l-2.5,3.2));autos.push([c[0],c[1],hh(...c)+.03,Math.atan2(fy,fx)+(h3<.5?Math.PI:0),[0,1,2,3,1,5][h1*37%6|0],F[h0*53%F.length|0]]);za++}}
    seite=s;break}
  // Weg zur Haustür
  if(best.str&&vor>1.6){const s=-seite*best.b*.12,p=T_(s,t2),e=T_(s,t2+vor+.2);if(platz(...T_(s,t2+vor/2),1,Math.max(.4,vor-1.4),fa,5)){const breit=h1>.62?best.b*.7:1.5,o=h2<.6?K:A,v=.86+h3*.28;weg(...p,...e,breit,o,[v,v*.98,v*.95]);recht(...T_(s,t2+vor/2),breit,vor,fa,2)}}
  // Schuppen hinten im Garten
  if(h3<(modern?.62:.35)){const sw=2.6+h1*2.4,sd=2.3+h2*.9,s=(h2-.5)*best.b*1.1,t=-(t2+4.2+h0*5),[X,Y]=T_(s,t);if(platz(X,Y,sw+.6,sd+.6,fa)){recht(X,Y,sw+.5,sd+.5,fa,5);const c=[[.34,.20,.11],[.46,.30,.18],[.26,.30,.24],[.55,.50,.44]][h1*4|0];haus(X,Y,fa,sw,sd,hh(X,Y)+.15,2.0,3,c.map(v=>v*1.35),{stufe:0,ohneTuer:1,ohneSchlot:1,g:.8,ue:.25,ug:.25,r:h0<.5?[.30,.56,.80]:[.8,.72,.68]})}}
  // Beet und Terrasse
  if(modern&&h2<.5){const s=(h0-.5)*best.b,t=-(t2+2+h1*1.5),e=T_(s,t);if(platz(...e,3.4,2,fa)){weg(...T_(s-1.8,t),...T_(s+1.8,t),2.4,K,[.95,.90,.82]);recht(...e,3.6,2.4,fa,2)}}
  // Einfriedung: vorne Mauer oder Zaun, an den Seiten und hinten Hecke
  const vs=best.str?Math.max(.8,vor-1.0):4,hi=6.5+h1*6,E=[[-(w2+L1),t2+vs],[w2+R1,t2+vs],[w2+R1,-t2-hi],[-(w2+L1),-t2-hi]],av=h2<.34?1:h2<.62?2:h2<.88?0:3,an=h3<.70?0:2;
  for(let k=0;k<4;k++){const p=E[k],r=E[(k+1)%4],l=Math.hypot(r[0]-p[0],r[1]-p[1]),m=Math.max(1,Math.round(l/1.5)),art=k==0?av:k==2&&h1>.7?2:an;if(art==3)continue;let P=[];const fl=()=>{if(P.length>2){const g=art==0?(k==0?.95:1.35+h0*.5):art==1?.75+h1*.35:1.0,V=modern?P.filter((_,i)=>i%2==0||i==P.length-1):P.filter((_,i)=>i%3==0||i==P.length-1);zug(V,art,g,k==0?h1:h0);zh++;for(const v of P)mal(v[0],v[1],3)}P=[]};
   for(let i=0;i<=m;i++){const e=T_(p[0]+(r[0]-p[0])*i/m,p[1]+(r[1]-p[1])*i/m);if(les(...e)>1){fl();continue}P.push([...e,hh(...e)])}fl()}
  // Obstbaum und Büsche im Garten
  for(let k=0;k<(modern?3:1);k++){const u=hash(x+k*3,y+k),v=hash(y+k*5,x-k),e=T_((u-.5)*(best.b+L1+R1-2),k==2?t2+vs*.55:-t2-1.5-v*(hi-3));if(les(...e)>1||!platz(...e,1.6,1.6,fa))continue;const bu=k==2||u<.5,g=.72+v*.4,z=hh(...e);mal(...e,3);baeume.push(bu?{x:e[0],y:z-.4,z:-e[1],h:1.1+v*1.3,b:1.2+u*.4,art:1,f:[g*1.05,g,g*.78]}:{x:e[0],y:z-.2,z:-e[1],h:3.6+v*3.4,art:v>.88?0:1,f:[g*(.95+u*.3),g,g*.84]})}}
 const netz=(q,m,sch)=>{if(!q.i.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(q.u,2));g.setAttribute('color',new T.Float32BufferAttribute(q.c,3));g.setIndex(q.i);g.computeVertexNormals();const o=new T.Mesh(g,m);o.userData.sicht=modern?620:300;o.castShadow=sch;o.receiveShadow=true;o.frustumCulled=false;W.add(o)};
 netz(H,makro(L({map:laub,vertexColors:true,color:new T.Color(1.15,1.3,.85),side:T.DoubleSide}),{s:1/6,st:.9}),modern);
 netz(A,makro(PB({map:asph,vertexColors:true,color:modern?0xa7a19a:0xd8d3cb,roughness:.95,...PO(-1)}),{s:1/14,st:.5}));netz(K,makro(PB({...kopf,vertexColors:true,color:0xd2c8ba,roughness:1,...PO(-1)}),{s:1/14,st:.5}));
 W.userData.garten=[zg,zh,za,baeume.length,H.i.length/3,A.i.length/3+K.i.length/3];return{autos,baeume}}
