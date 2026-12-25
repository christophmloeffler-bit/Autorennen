// Landschaft der Nürburgring-Strecke und gemeinsame Bausteine für alle Strecken. Welt: X = Ost, Y = oben, Z = Süd.
import * as T from 'three';
let sd=7;const zu=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},kl=(x,a,b)=>x<a?a:x>b?b:x,sst=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const rau=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return a+(b-a)*s+(c-a)*t+(a-b-c+d)*s*t};
const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*rau(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
function bildtex(w,h,f,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}
const korn=(g,w,h,r,gr,b,st)=>{const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const x=i%w,y=i/w|0,n=(zu()-.5)*st+(rau(x/9,y/9)-.5)*st*.5;d.data[i*4]=r+n;d.data[i*4+1]=gr+n;d.data[i*4+2]=b+n*.9;d.data[i*4+3]=255}g.putImageData(d,0,0)};
export{zu,kl,sst,hash,rau,fbm,bildtex,korn};
// Himmel, Licht, Fahrbahn, Leitplanken, Start und Ziel
export function basis(S,modern){
 const W=new T.Scene(),n=S.n,nebel=new T.Color(0xc3d3df);W.fog=new T.Fog(nebel,350,3300);
 // ---- Himmel
 const him=bildtex(1024,512,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++){const el=(.5-y/h)*Math.PI,se=Math.max(0,Math.sin(el)),t=Math.pow(1-se,3.2);
   for(let x=0;x<w;x++){const i=(y*w+x)*4,az=x/w*Math.PI*2;let r=58+(197-58)*t,q=112+(213-112)*t,b=178+(224-178)*t;
    if(se>.015){const p=1.1/(se+.13),cx=Math.cos(az)*p+9,cy=Math.sin(az)*p+9,f=sst(.47,.72,fbm(cx*1.5,cy*1.5,5))*sst(.015,.14,se)*.92,li=.80+.2*sst(.4,.8,fbm(cx*1.5+.12,cy*1.5+.1,3)+.18);r+=(252*li-r)*f;q+=(252*li-q)*f;b+=(255*li-b)*f}
    if(el<0){r=S.eng?58:70;q=S.eng?84:86;b=S.eng?98:58}
    d.data[i]=r;d.data[i+1]=q;d.data[i+2]=b;d.data[i+3]=255}}g.putImageData(d,0,0)});him.wrapT=T.ClampToEdgeWrapping;
 const kuppel=new T.Mesh(new T.SphereGeometry(3600,40,24),new T.MeshBasicMaterial({map:him,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}));kuppel.renderOrder=-10;W.add(kuppel);
 const sonne=new T.DirectionalLight(0xfff0d6,3.1);sonne.castShadow=true;sonne.shadow.mapSize.set(modern?2048:1024,modern?2048:1024);const sc=sonne.shadow.camera;sc.left=sc.bottom=-7;sc.right=sc.top=7;sc.near=1;sc.far=60;sonne.shadow.bias=-.0006;sonne.shadow.normalBias=.03;W.add(sonne,sonne.target);
 W.add(new T.HemisphereLight(0xcfe2f5,0x74775f,1.35));
 // ---- Bänder entlang der Strecke
 const pk=(i,e)=>S.punkt(i,0,e);
 function band(a,b,ha,hb,vm,mat,{maske,um=1,stufen=1,norm=true}={}){const pos=[],uv=[],ix=[],N=[];const F=x=>typeof x=='function'?x:()=>x;a=F(a);b=F(b);ha=F(ha);hb=F(hb);
  for(let i=0;i<=n;i++){const k=i%n;for(let q=0;q<=stufen;q++){const t=q/stufen,e=a(k)+(b(k)-a(k))*t,p=pk(k,e);pos.push(p[0],S.h[k]+ha(k)+(hb(k)-ha(k))*t,-p[1]);uv.push(t*um,i*S.ds/vm)}}
  const m=stufen+1;for(let i=0;i<n;i++)if(!maske||maske(i))for(let q=0;q<stufen;q++){const o=i*m+q;norm?ix.push(o,o+1,o+m,o+1,o+m+1,o+m):ix.push(o,o+m,o+1,o+1,o+m,o+m+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();if(norm){const A=g.attributes.normal;for(let i=0;i<A.count;i++)A.setXYZ(i,0,1,0)}
  const o=new T.Mesh(g,mat);o.receiveShadow=norm;o.frustumCulled=false;W.add(o);return o}
 const L=(o)=>new T.MeshLambertMaterial({side:T.DoubleSide,...o}),PO=(k)=>({polygonOffset:true,polygonOffsetFactor:-k,polygonOffsetUnits:-k*2});
 const wl=i=>S.wl[i],wr=i=>-S.wr[i],rl=i=>S.rl[i],rr=i=>-S.rr[i];
 const kurve=(i,w=5,g=.0045)=>{let m=0;for(let q=-w;q<=w;q++){const k=S.k[((i+q)%n+n)%n];if(Math.abs(k)>Math.abs(m))m=k}return Math.abs(m)>g?m:0};
 // Asphalt
 const asph=bildtex(1024,1024,(g,w,h)=>{korn(g,w,h,88,90,94,34);g.globalAlpha=.10;for(let i=0;i<70;i++){g.fillStyle=zu()>.5?'#222':'#aaa';g.fillRect(zu()*w,0,2+zu()*26,h)}g.globalAlpha=.5;g.strokeStyle='#37383b';g.lineWidth=2;for(let i=0;i<5;i++){let x=zu()*w,y=zu()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<12;k++){x+=(zu()-.5)*26;y+=16;g.lineTo(x,y)}g.stroke()}g.globalAlpha=.55;g.fillStyle='#3a3b3e';g.fillRect(w*.5-2,0,3,h)});
 band(wl,wr,.03,.03,13,L({map:asph,...PO(2)}));
 const spur=bildtex(128,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const x=(i%w)/w*2-1,a=Math.max(Math.exp(-(((Math.abs(x)-.45)/.2)**2)),.35*Math.exp(-x*x*3));d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=18;d.data[i*4+3]=255*a*.42*(.7+.3*zu())*(Math.abs(x)>.96?0:1)}g.putImageData(d,0,0)});
 band(i=>S.e[i]+1.75,i=>S.e[i]-1.75,.034,.034,9,L({map:spur,transparent:true,depthWrite:false,...PO(3)}));
 const weiss=L({color:0xf1f1ec,...PO(4)});band(i=>wl(i)-.12,i=>wl(i)-.36,.036,.036,4,weiss);band(i=>wr(i)+.36,i=>wr(i)+.12,.036,.036,4,weiss);
 // Randsteine rot-weiß
 const rw=bildtex(64,128,(g,w,h)=>{g.fillStyle='#e9e7e0';g.fillRect(0,0,w,h);g.fillStyle='#c3151b';g.fillRect(0,0,w,h/2);g.globalAlpha=.16;g.fillStyle='#000';for(let i=0;i<260;i++)g.fillRect(zu()*w,zu()*h,1+zu()*7,1)});
 const im=i=>S.tunnel&&i>=S.tunnel[0]&&i<S.tunnel[1],mk=i=>!!kurve(i)&&!im(i);band(i=>wl(i)+1.15,i=>wl(i),.10,.035,3,L({map:rw,...PO(4)}),{maske:mk});band(i=>wr(i),i=>wr(i)-1.15,.035,.10,3,L({map:rw,...PO(4)}),{maske:mk});
 // Leitplanken, Reifenstapel, Banden
 const stahl=bildtex(128,64,(g,w,h)=>{const v=g.createLinearGradient(0,0,w,0);[[0,'#7e858b'],[.12,'#dfe4e7'],[.3,'#8a9196'],[.42,'#4d5358'],[.55,'#cfd5d9'],[.75,'#8d9499'],[.9,'#4a5054'],[1,'#9aa1a6']].forEach(a=>v.addColorStop(...a));g.fillStyle=v;g.fillRect(0,0,w,h);g.fillStyle='#3c4145';g.fillRect(0,0,w,3)});
 const reif=bildtex(128,128,(g,w,h)=>{g.fillStyle='#17181a';g.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=0;c<2;c++){const v=g.createLinearGradient(0,c*64,0,c*64+64);v.addColorStop(0,'#0c0d0e');v.addColorStop(.5,'#3c3e42');v.addColorStop(1,'#0c0d0e');g.fillStyle=v;g.fillRect(r*32+2,c*64,28,64)}g.fillStyle='#d9d7d0';g.fillRect(98,0,28,64);g.fillStyle='#bb1a1f';g.fillRect(98,64,28,64)});
 const banner=bildtex(1024,640,(g,w,h)=>{const F=[['#b5141a','#fff','ROBIN RACING'],['#f2f2ee','#111','FELIX MOTORSPORT'],['#101114','#ff3b8d','V12  5,0 LITER'],['#0f4f8f','#fff',S.eng?'CÔTE D’AZUR':'GRÜNE HÖLLE'],['#f2c414','#111','TEAM TOTENKOPF']],b=h/5;F.forEach((f,i)=>{g.fillStyle=f[0];g.fillRect(0,i*b,w,b);g.fillStyle=f[1];g.font='700 92px Barlow, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(f[2],w/2,i*b+b/2+5,w-60)})});
 const st=L({map:stahl}),re=L({map:reif});
 for(const[s,r]of[[1,rl],[-1,rr]]){band(r,r,.42,.98,4,st,{norm:false});band(r,i=>r(i)+s*.02,.05,.28,4,st,{norm:false});band(i=>r(i)-s*.55,i=>r(i)-s*.5,0,1.15,1.2,re,{norm:false,maske:i=>{const k=kurve(i,7,.007);return k&&s*k<0&&!im(i)}})}
 // Banner einzeln, damit die Schrift richtig herum steht
 const bmat=new T.MeshLambertMaterial({map:banner,side:T.DoubleSide}),bg=[],kasten=new T.Object3D();
 const gerade=(i,l=7)=>{for(let q=0;q<=l;q++)if(Math.abs(S.k[(i+q)%n])>.0016)return false;return true};
 {const pos=[],uv=[],ix=[];let c=0;for(const[s,r]of[[1,rl],[-1,rr]])for(let i=0;i<n;i+=2)if(!im(i)&&gerade(i,2)&&(i<60||i>n-70||hash(i>>4,s+5)>.45)){const a=pk(i,r(i)+s*.35),b=pk((i+2)%n,r((i+2)%n)+s*.35),ha=S.h[i]+1.0,hb=S.h[(i+2)%n]+1.0,f=(i>>3)%5,o=pos.length/3;
   // von der Strecke aus gelesen: links läuft in Fahrtrichtung, rechts dagegen
   pos.push(a[0],ha,-a[1],b[0],hb,-b[1],b[0],hb+1.15,-b[1],a[0],ha+1.15,-a[1]);const q=s>0?[0,1]:[1,0],v0=1-(f+1)/5+.004,v1=1-f/5-.004;uv.push(q[0],v0,q[1],v0,q[1],v1,q[0],v1);ix.push(o,o+1,o+2,o,o+2,o+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,bmat);m.frustumCulled=false;W.add(m)}
 const frei=[],ecke=(i,e)=>{i=((i%n)+n)%n;const p=S.punkt(i,0,e);return{x:p[0],y:p[1],psi:p[2],h:S.h[i]}};
 const publ=bildtex(1024,256,(g,w,h)=>{g.fillStyle='#4b5058';g.fillRect(0,0,w,h);const F=['#c22','#eee','#246','#e8b21a','#222','#3a7','#d64a8a','#777','#fff','#a33'];for(let r=0;r<13;r++)for(let c=0;c<92;c++){if(zu()<.14)continue;const x=c*11.1+zu()*3,y=r*19.6+5;g.fillStyle=F[zu()*F.length|0];g.fillRect(x,y+6,7.5,10);g.fillStyle=['#e6b993','#c68e67','#f0cda9','#8a5c3e'][zu()*4|0];g.beginPath();g.arc(x+3.7,y+3.4,3.2,0,7);g.fill()}});
 const kg=new T.BoxGeometry(1,1,1),box=(gr,x,y,z,a,b,c,m)=>{const o=new T.Mesh(kg,m);o.position.set(x,y,z);o.scale.set(a,b,c);gr.add(o);return o};
 const grau=L({color:0x8f959b}),dun=L({color:0x2d3136}),hell=L({color:0xe4e6e6}),rot=L({color:0xb5141a});
 function setze(p,dreh=0){const g=new T.Group();g.position.set(p.x,p.h,-p.y);g.rotation.y=p.psi+dreh;W.add(g);frei.push([p.x,p.y]);return g} // lokal +X = Fahrtrichtung, -Z = links
 function tribuene(i,s,len=46){const p=ecke(i,s*((s>0?S.rl:S.rr)[((i%n)+n)%n]+5)),g=setze(p),z=-s;const rows=new T.Mesh(new T.PlaneGeometry(len,17.5),L({map:publ}));rows.rotation.order='YXZ';rows.rotation.y=s>0?0:Math.PI;rows.rotation.x=-Math.PI/2+.56;rows.position.set(0,6.3,z*7.5);g.add(rows);
  box(g,0,.7,z*.1,len,2.4,.4,hell);box(g,0,5.2,z*15.2,len,12.5,.5,grau);for(const q of[-1,1])box(g,q*len/2,3.2,z*9,.4,6.6,12,grau);const d=box(g,0,14.6,z*8.5,len+2,.35,17,hell);d.rotation.x=z*.07;for(let q=-2;q<=2;q++)box(g,q*len/4.4,10,z*15,.5,10,.5,dun)}
 // Start und Ziel
 {const p=ecke(2,0),g=setze(p),wL=S.rl[2]+1.4,wR=S.rr[2]+1.4,sch=bildtex(2048,128,(g,w,h)=>{g.fillStyle='#0d0e10';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='700 96px Barlow, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(S.titel||'NÜRBURGRING',w/2,h/2+6);for(let i=0;i<8;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#fff':'#111';g.fillRect(i*32,j*32,32,32);g.fillRect(w-256+i*32,j*32,32,32)}});
  for(const z of[-wL,wR])box(g,0,3.6,z,.8,7.6,.8,dun);const b=wL+wR,m=(wR-wL)/2;box(g,0,7.4,m,1.0,2.0,b,dun);for(const s of[-1,1]){const q=new T.Mesh(new T.PlaneGeometry(b,1.7),new T.MeshBasicMaterial({map:sch}));q.position.set(s*.52,7.4,m);q.rotation.y=s*Math.PI/2;g.add(q)}
  const zl=bildtex(256,32,(g)=>{for(let i=0;i<32;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#f4f4f0':'#141414';g.fillRect(i*8,j*8,8,8)}}),a=wl(2),c=wr(2),q=new T.Mesh(new T.PlaneGeometry(1.6,a-c),L({map:zl,...PO(6)}));zl.rotation=Math.PI/2;q.rotation.x=-Math.PI/2;q.position.set(-6,.045,-(a+c)/2);q.receiveShadow=true;g.add(q);
  const am=[];for(let i=0;i<5;i++){box(g,-.56,5.5,-3.2+i*1.6,.35,1.25,1.25,dun);const l=new T.Mesh(new T.CircleGeometry(.44,24),new T.MeshBasicMaterial({color:0x2a0505}));l.position.set(-.75,5.5,-3.2+i*1.6);l.rotation.y=-Math.PI/2;g.add(l);am.push(l.material)}
  W.userData.ampel=k=>am.forEach((m,i)=>m.color.set(i<k?0xff1a12:0x2a0505))}
 W.userData.folge=p=>{kuppel.position.set(p.x,p.y-20,p.z)};W.userData.sonne=sonne;
 return{W,n,pk,band,L,PO,wl,wr,rl,rr,kurve,gerade,ecke,setze,tribuene,box,frei,grau,dun,hell,rot,sonne,kuppel,asph,im}}
export function baueWelt(S,modern){
 const{W,n,pk,band,L,PO,wl,wr,rl,rr,kurve,gerade,ecke,setze,tribuene,box,frei,grau,dun,hell,rot}=basis(S,modern);
 // Gras
 const grast=bildtex(512,512,(g,w,h)=>{korn(g,w,h,92,118,54,50);for(let i=0;i<5200;i++){g.strokeStyle=`rgba(${60+zu()*80|0},${90+zu()*75|0},${30+zu()*35|0},.5)`;const x=zu()*w,y=zu()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(zu()-.5)*7,y-3-zu()*7);g.stroke()}});
 const gt2=grast.clone();gt2.repeat.set(1,1);
 band(i=>rl(i)+Math.min(13,rl(i)*.45),i=>rl(i)+.2,-2.6,-.05,7,L({map:gt2}),{um:2,stufen:2});band(i=>rr(i)-.2,i=>rr(i)-Math.min(13,-rr(i)*.45),-.05,-2.6,7,L({map:gt2}),{um:2,stufen:2});
 band(i=>rl(i)+.3,i=>wl(i)-.5,-.03,-.03,7,L({map:gt2}),{um:2.2});band(i=>wr(i)+.5,i=>rr(i)-.3,-.03,-.03,7,L({map:gt2}),{um:2.2});
 // Kiesbetten
 const kies=bildtex(256,256,(g,w,h)=>{korn(g,w,h,176,160,132,46);for(let i=0;i<1500;i++){const v=130+zu()*90|0;g.fillStyle=`rgb(${v},${v-10},${v-30})`;g.beginPath();g.arc(zu()*w,zu()*h,.7+zu()*1.6,0,7);g.fill()}});
 const auslauf=(s)=>i=>{const k=kurve(i,9);return k&&s*k<0&&(s>0?S.rl[i]-S.wl[i]:S.rr[i]-S.wr[i])>9};
 band(i=>Math.max(rl(i)-1.6,wl(i)+4.6),i=>wl(i)+4.5,0,0,5,L({map:kies,...PO(1)}),{maske:auslauf(1),um:3});band(i=>wr(i)-4.5,i=>Math.min(rr(i)+1.6,wr(i)-4.6),0,0,5,L({map:kies,...PO(1)}),{maske:auslauf(-1),um:3});
 // ---- Gelände
 const gx0=-2300,gx1=1850,gy0=-2500,gy1=2100,st0=18,nx=Math.ceil((gx1-gx0)/st0),ny=Math.ceil((gy1-gy0)/st0),burg=[345,1075];
 const nah=(x,y)=>{let d=1e18,b=0;for(let i=0;i<n;i+=3){const q=(S.x[i]-x)**2+(S.y[i]-y)**2;if(q<d){d=q;b=i}}return[Math.sqrt(d),b]};
 const grob=[];for(let i=0;i<n;i+=8)grob.push([S.x[i],S.y[i],S.h[i]]);
 function gel(x,y){const[d,b]=nah(x,y);let s=0,w=0;for(const g of grob){const q=1/((((x-g[0])**2+(y-g[1])**2)/400+1)**2);s+=q*g[2];w+=q}
  const f=sst(60,700,d),bd=Math.hypot(x-burg[0],y-burg[1]);return[s/w-1.25+f*((fbm(x/620+5,y/620+3,4)-.47)*150)+sst(25,130,d)*(fbm(x/90,y/90,2)-.35)*5+88*Math.exp(-((bd/250)**2))*sst(200,480,d),d,b]}
 const hh=new Float32Array((nx+1)*(ny+1)),dd=new Float32Array(hh.length);
 {const pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=gx0+i*st0,y=gy0+j*st0,[h,d]=gel(x,y);hh[j*(nx+1)+i]=h;dd[j*(nx+1)+i]=d;pos.push(x,h,-y);uv.push(x/7,y/7);const v=fbm(x/160,y/160,3),wd=sst(.42,.55,fbm(x/230+40,y/230,3))*sst(35,90,d);const a=[.78+.5*v,.86+.36*v,.72+.4*v];col.push(a[0]*(1-.42*wd),a[1]*(1-.34*wd),a[2]*(1-.35*wd));if(i<nx&&j<ny){const o=j*(nx+1)+i;ix.push(o,o+1,o+nx+2,o,o+nx+2,o+nx+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({map:gt2,vertexColors:true}));m.receiveShadow=true;W.add(m)}
 const hoehe=(x,y)=>{const a=kl((x-gx0)/st0,0,nx-.001),b=kl((y-gy0)/st0,0,ny-.001),i=a|0,j=b|0,u=a-i,v=b-j,o=j*(nx+1)+i;return(hh[o]*(1-u)+hh[o+1]*u)*(1-v)+(hh[o+nx+1]*(1-u)+hh[o+nx+2]*u)*v};
 // Ferne Eifelhügel
 for(const[r,hb,c]of[[2500,70,0x5d7a5e],[3050,125,0x7c97a0]]){const pos=[],ix=[],m=160;for(let i=0;i<=m;i++){const a=i/m*Math.PI*2,q=560+hb*(.35+1.3*fbm(Math.cos(a)*3.4+r,Math.sin(a)*3.4+7,4));pos.push(Math.cos(a)*r-200,380,Math.sin(a)*r+250,Math.cos(a)*r-200,q,Math.sin(a)*r+250);if(i<m){const o=i*2;ix.push(o,o+2,o+1,o+1,o+2,o+3)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);const x=new T.Mesh(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide,fog:false,toneMapped:false}));x.renderOrder=-9;x.material.depthWrite=false;W.add(x)}
 for(const i of[-46,-36,-26,-16,-6,4,14,24])tribuene(i,1);tribuene(74,1,38);tribuene(452,1,44);tribuene(878,1,34);tribuene(330,1,40);tribuene(560,1,40);tribuene(152,-1,40);
 // Boxengasse und Boxengebäude innen
 {const tor=bildtex(1024,128,(g,w,h)=>{g.fillStyle='#d6d9da';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle='#15171a';g.fillRect(i*128+10,34,108,94);g.fillStyle=['#b5141a','#e8b21a','#1a5c9c','#d6418c'][i%4];g.fillRect(i*128+10,16,108,14);g.fillStyle='#f4f4f0';g.font='700 13px Arial';g.fillText('BOX '+(i+1),i*128+42,28);g.fillStyle='rgba(255,240,200,.35)';g.fillRect(i*128+20,42,88,8)}},4,1),fen=bildtex(512,64,(g,w,h)=>{g.fillStyle='#cfd3d5';g.fillRect(0,0,w,h);for(let i=0;i<16;i++){const v=g.createLinearGradient(0,8,0,56);v.addColorStop(0,'#86a8c0');v.addColorStop(1,'#27323b');g.fillStyle=v;g.fillRect(i*32+2,8,28,48)}},6,1);
  const p=ecke(-10,-(S.rr[n-10]+26)),g=setze(p);frei.push([ecke(-35,-60).x,ecke(-35,-60).y],[ecke(15,-60).x,ecke(15,-60).y]);const lg=250;
  const as=box(g,0,-.35,-3,lg+40,.8,42,L({color:0x5d6063}));const f=(y,h,m,z)=>{const o=new T.Mesh(new T.PlaneGeometry(lg,h),m);o.position.set(0,y,z);o.rotation.y=Math.PI;g.add(o)};
  box(g,0,2.6,8,lg,5.2,14,hell);f(2.6,5.2,L({map:tor}),.96);box(g,0,7.4,9,lg,4.2,12,hell);f(7.4,3.6,L({map:fen}),2.96);box(g,0,9.9,7.5,lg+4,.5,17,hell);box(g,-lg/2+12,16,9,13,14,13,hell);const t=new T.Mesh(new T.PlaneGeometry(13,5),L({map:fen}));t.position.set(-lg/2+12,20,2.45);t.rotation.y=Math.PI;g.add(t)
  for(let i=0;i<7;i++){const c=box(g,-95+i*31,1.6,-4,8+zu()*5,3,2.6,[rot,hell,dun,L({color:0x1a5c9c})][i%4]);}}
 // Die Nürburg auf ihrem Berg
 {const h=hoehe(...burg),g=new T.Group();g.position.set(burg[0],h-2,-burg[1]);W.add(g);const stein=bildtex(256,256,(g,w,h)=>{korn(g,w,h,122,114,102,36);g.strokeStyle='rgba(50,45,40,.5)';for(let y=0;y<h;y+=12)for(let x=(y/12%2)*11;x<w;x+=22)g.strokeRect(x,y,22,12)},5,4),m=L({map:stein});
  const z=(x,y,r,h)=>{const o=new T.Mesh(new T.CylinderGeometry(r*.94,r,h,24),m);o.position.set(x,h/2,y);g.add(o);for(let i=0;i<10;i++){const a=i/10*6.283;box(g,x+Math.cos(a)*r*.86,h+.8,y+Math.sin(a)*r*.86,1.5,1.7,1.5,m)}};z(0,0,7.5,34);z(-26,14,4.5,17);z(24,16,4.5,14);z(20,-20,4.5,16);z(-24,-16,4,12);
  box(g,0,5,17,50,11,2,m);box(g,23,4.5,-2,2,10,36,m);box(g,-26,4.5,-2,2,10,30,m);box(g,-2,4.5,-19,44,9,2,m)}
 // ---- Wald
 const fichte=bildtex(256,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#3a2a1d';g.fillRect(w/2-5,h*.8,10,h*.2);for(let l=0;l<44;l++){const t=l/43,y=h*(.965-.95*t),br=(w*.47)*Math.pow(1-t,.82)*(.8+.3*zu())+3;for(let k=0;k<34;k++){const s=zu()*2-1,x=w/2+s*br*.25,x2=w/2+s*br,l2=.5+.5*zu(),li=20+34*t+zu()*22+(s<0?12:0);g.strokeStyle=`rgb(${li*.72|0},${li*1.25+10|0},${li*.62|0})`;g.lineWidth=2.2+zu()*3;g.beginPath();g.moveTo(x,y-6);g.quadraticCurveTo((x+x2)/2,y-3,x2,y+9*l2+Math.abs(s)*10);g.stroke()}}});
 const laub=bildtex(512,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#40332a';g.lineCap='round';for(const[a,b,c,d,l]of[[.5,1,.5,.55,16],[.5,.7,.3,.42,8],[.5,.66,.7,.4,8]]){g.lineWidth=l;g.beginPath();g.moveTo(a*w,b*h);g.lineTo(c*w,d*h);g.stroke()}const B=[];for(let i=0;i<26;i++){const a=zu()*6.283,r=Math.sqrt(zu());B.push([.5+Math.cos(a)*r*.33,.4+Math.sin(a)*r*.28,.09+zu()*.08])}for(let k=0;k<5200;k++){const b=B[k*26/5200|0],a=zu()*6.283,r=Math.sqrt(zu())*b[2],x=(b[0]+Math.cos(a)*r)*w,y=(b[1]+Math.sin(a)*r)*h,li=62-Math.sin(a)*r/b[2]*26-(b[1]-.3)*60+zu()*26;g.fillStyle=`rgb(${li*.95|0},${li*1.35+8|0},${li*.42|0})`;g.beginPath();g.ellipse(x,y,3+zu()*4.5,2+zu()*3,zu()*3,0,7);g.fill()}});
 for(const t of[fichte,laub]){t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=2}
 const kreuz=(w)=>{const p=[],u=[],N=[],ix=[];for(let k=0;k<3;k++){const a=k*Math.PI/3,c=Math.cos(a)*w/2,s=Math.sin(a)*w/2,o=k*4;p.push(-c,0,-s,c,0,s,c,1,s,-c,1,-s);u.push(0,0,1,0,1,1,0,1);for(let q=0;q<4;q++)N.push(0,1,0);ix.push(o,o+1,o+2,o,o+2,o+3,o,o+2,o+1,o,o+3,o+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(ix);return g};
 const bm=[fichte,laub].map(m=>new T.MeshLambertMaterial({map:m,alphaTest:.42})),geo=[kreuz(.46),kreuz(.95)],kach=new Map(),ziel=modern?11500:5500;let c=0;
 for(let q=0;q<90000&&c<ziel;q++){const i=zu()*n|0,far=zu(),e=(zu()<.5?-1:1)*(14+far*far*620),p=S.punkt(i,0,e);const[d,b]=nah(p[0],p[1]);if(d<Math.max(S.rl[b],S.rr[b])+11)continue;const wd=fbm(p[0]/230+40,p[1]/230,3);if(wd<.44&&zu()>.05)continue;if(d<55&&zu()>.6)continue;if(frei.some(f=>Math.hypot(f[0]-p[0],f[1]-p[1])<48))continue;
  if((i<75||i>n-85)&&Math.abs(e)<95)continue;const art=fbm(p[0]/150,p[1]/150+30,2)+zu()*.3>.5?0:1,key=art+'_'+Math.floor(p[0]/360)+'_'+Math.floor(p[1]/360);(kach.get(key)||kach.set(key,[]).get(key)).push([p[0],p[1]]);c++}
 const M=new T.Matrix4(),Q=new T.Quaternion(),U=new T.Vector3(0,1,0),V=new T.Vector3(),SK=new T.Vector3(),F=new T.Color();
 for(const[key,a]of kach){const art=+key[0],im=new T.InstancedMesh(geo[art],bm[art],a.length);a.forEach((p,i)=>{const h=art?9+zu()*7:13+zu()*12;Q.setFromAxisAngle(U,zu()*3);im.setMatrixAt(i,M.compose(V.set(p[0],hoehe(p[0],p[1])-.5,-p[1]),Q,SK.set(h,h,h)));const v=.8+zu()*.55;im.setColorAt(i,F.setRGB(v*(.95+zu()*.2),v,v*.9))});im.computeBoundingSphere();W.add(im)}
 W.userData.hoehe=hoehe;
 return W}
export function umgebung(R,W){const E=new T.Scene();const k=W.children[0];const q=new T.Mesh(new T.SphereGeometry(50,32,16),k.material);E.add(q);const s=new T.Mesh(new T.SphereGeometry(3,12,8),new T.MeshBasicMaterial({color:new T.Color(60,54,44)}));s.position.set(-22,30,18);E.add(s);const P=new T.PMREMGenerator(R),t=P.fromScene(E,0,.1,200).texture;P.dispose();return t}
