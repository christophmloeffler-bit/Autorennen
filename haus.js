// Häuser an der Landstraße: Wände mit eingelassenen Fenstern, Dächer mit echtem Überstand, Traufkasten, Ortgang, Rinne und Fallrohr.
// Alles landet in den gemeinsamen Netzen G (Fassaden) und D (Dach), es kommen also keine Zeichenaufrufe dazu.
// Stufe 0: weit weg, 1: Dach plastisch und Gauben, 2: dazu Fensternischen, Türen, Rinnen, Balkone.
import {hash} from './welt.js';
const kl=(v,a,b)=>v<a?a:v>b?b:v;
// Fenster je Fassade in Bildpunkten einer Zelle von 128: links, rechts, oben, unten; dahinter die Läden
const FE={0:[37,91,31,95],1:[37,91,29,99,1],2:[35,93,31,97],4:[37,91,29,97],5:[37,91,31,99],6:[37,91,31,95],7:[37,91,29,97,2],10:[37,93,29,97]};
// Putzton neben der Tür, wo die Fassade ein Muster hat
const PUTZ={0:[1,.99,.95],2:[.62,.40,.32],4:[.30,.33,.36],5:[.86,.68,.56],6:[1,.98,.93],7:[.36,.46,.30]};
export function hausbau({G,D,fein,eck,schlote,modern}){
 return(x,y,psi,w,d,g0,h,typ,f,opt={})=>{
  const st=opt.stufe??0,C=Math.cos(psi),N=Math.sin(psi),P=(a,b,z)=>[x+C*a-N*b,z,-(y+N*a+C*b)],R=(a,b,c)=>[C*a-N*b,c,-(N*a+C*b)],o=G[typ],gl=G[8],ge=Math.max(1,Math.round(h/2.8)),halle=typ==3,q0=hash(x,y),q1=hash(y+3,x),q2=hash(x+7,y+1);
  const gh=opt.g??Math.min(halle?1.6:5.2,d*.5*(.85+q0*.25)),g1=g0+h,mal=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
  // Viereck, dessen Vorderseite nach n (Hausrichtung) zeigt
  const V4=(z,p,uv,c,n)=>{const m=R(...n),a=p[0],b=p[1],e=p[2],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=e[0]-a[0],vy=e[1]-a[1],vz=e[2]-a[2],s=(uy*vz-uz*vy)*m[0]+(uz*vx-ux*vz)*m[1]+(ux*vy-uy*vx)*m[2];eck(z,p,uv,c,p.length<4?(s>0?[0,1,2]:[0,2,1]):p.length>4?(s>0?[0,1,2,0,2,3,0,3,4]:[0,2,1,0,3,2,0,4,3]):s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])},U1=[[.1,.1],[.4,.1],[.4,.4],[.1,.4]],gla=(p,c,n)=>V4(gl,p,U1,c,n),gd=(p,c,n)=>V4(fein,p,U1,c,n);
  const e=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]],NO=[[0,-1],[1,0],[0,1],[-1,0]],zs=opt.zur;
  // Kasten vor einer Wand: von s0 bis s1, z0 bis z1, Tiefe o0 bis o1
  const FR=k=>{const a=e[k],b=e[(k+1)%4],l=Math.hypot(a[0]-b[0],a[1]-b[1]),tx=(b[0]-a[0])/l,ty=(b[1]-a[1])/l,[nx,ny]=NO[k],F=(s,z,q)=>P(a[0]+tx*s+nx*q,a[1]+ty*s+ny*q,g0+z);return{F,l,n:[nx,ny,0],t:[tx,ty,0],
    kasten(s0,z0,o0,s1,z1,o1,c,unten){gd([F(s0,z0,o1),F(s1,z0,o1),F(s1,z1,o1),F(s0,z1,o1)],c,[nx,ny,0]);gd([F(s0,z0,o0),F(s0,z0,o1),F(s0,z1,o1),F(s0,z1,o0)],mal(c,.86),[-tx,-ty,0]);gd([F(s1,z0,o0),F(s1,z0,o1),F(s1,z1,o1),F(s1,z1,o0)],mal(c,.86),[tx,ty,0]);gd([F(s0,z1,o0),F(s1,z1,o0),F(s1,z1,o1),F(s0,z1,o1)],c,[0,0,1]);if(unten)gd([F(s0,z0,o0),F(s1,z0,o0),F(s1,z0,o1),F(s0,z0,o1)],mal(c,.7),[0,0,-1])}}};
  // Wandabschnitte übereinander: [Fassade, Farbe, von, bis, Geschosse]
  const so=opt.s,gm=so?Math.min(so[2],h*.6):0,TEILE=[];if(so){const bl=so[0]==8||so[0]==9;TEILE.push([so[0],so[1],0,gm,bl?0:Math.max(1,Math.round(gm/2.8))]);TEILE.push([typ,f,gm,h,Math.max(1,Math.round((h-gm)/2.8))])}else TEILE.push([typ,f,0,h,typ==8||typ==9?0:ge]);
  const zurStr=k=>zs?NO[k][0]*(zs[0]*C+zs[1]*N)+NO[k][1]*(-zs[0]*N+zs[1]*C):-1;let vorne=0;for(let k=1;k<4;k++)if(zurStr(k)>zurStr(vorne))vorne=k;
  const rahm=[.93,.92,.89],HF=[[.20,.10,.055],[.26,.29,.30],[.10,.18,.13],[.34,.10,.07],[.60,.60,.58]][q2*5|0];
  for(let k=0;k<4;k++){const W=FR(k),{F,l,n,t}=W,m=Math.max(1,Math.round(l/3)),q=m/4,tief=st>1&&!halle&&zurStr(k)>(modern?-.35:.2),tuer=tief&&k==vorne&&!opt.ohneTuer?(m>2?1+(q1*(m-2)|0):q1*m|0):-1,gar=tuer>=0&&opt.garage&&m>2?(tuer==0||tuer<m/2?m-1:0):-1;
   {const T0=TEILE[0],v=[[0,.985],[q,.985],[q,.999],[0,.999]];V4(G[T0[0]],[F(0,-6,0),F(l,-6,0),F(l,0,0),F(0,0,0)],T0[4]?v:[[0,0],[l/3.2,0],[l/3.2,1.9],[0,1.9]],T0[1],n)}
   for(const[ty,c,z0,z1,g]of TEILE){const O=G[ty],fe=FE[ty];if(!g){V4(O,[F(0,z0,0),F(l,z0,0),F(l,z1,0),F(0,z1,0)],[[0,0],[l/3.2,0],[l/3.2,(z1-z0)/3.2],[0,(z1-z0)/3.2]],c,n);if(tuer>=0&&z0==0)tor(tuer);continue}
    if(!tief||!fe){V4(O,[F(0,z0,0),F(l,z0,0),F(l,z1,0),F(0,z1,0)],[[0,0],[q,0],[q,g/4],[0,g/4]],c,n);continue}
    const zb=l/m,zh=(z1-z0)/g;for(let r=0;r<g;r++)for(let i=0;i<m;i++){const S=X=>i*zb+zb*X/128,Z=Y=>z0+(r+1)*zh-zh*Y/128,uv=(X,Y)=>[((i%4)*128+X)/512,1-((3-r%4)*128+Y)/512],fl=(a,b,c0,d0,tf=0)=>V4(O,[F(S(a),Z(d0),tf),F(S(b),Z(d0),tf),F(S(b),Z(c0),tf),F(S(a),Z(c0),tf)],[uv(a,d0),uv(b,d0),uv(b,c0),uv(a,c0)],c,n);
      if(z0==0&&r==0&&(i==tuer||i==gar)){const pc=PUTZ[ty]||mal(c,.97);gla([F(S(0),Z(128),0),F(S(128),Z(128),0),F(S(128),Z(0),0),F(S(0),Z(0),0)],pc,n);tor(i,i==gar);continue}
      const[a,b,c0,d0,lad]=fe;fl(0,a,0,128);fl(b,128,0,128);fl(a,b,0,c0);fl(a,b,d0,128);const ti=modern?-.16:-.13;fl(a,b,c0,d0,ti);
      const rl=mal(PUTZ[ty]||c,.92),A=S(a),B=S(b),H0=Z(d0),H1=Z(c0);gd([F(A,H0,0),F(A,H0,ti),F(A,H1,ti),F(A,H1,0)],rl,t);gd([F(B,H0,0),F(B,H0,ti),F(B,H1,ti),F(B,H1,0)],rl,mal(t,-1));gd([F(A,H1,0),F(B,H1,0),F(B,H1,ti),F(A,H1,ti)],mal(rl,.8),[0,0,-1]);
      if(modern||k==vorne){gd([F(A-.06,H0,ti),F(B+.06,H0,ti),F(B+.06,H0-.03,.13),F(A-.06,H0-.03,.13)],[.66,.65,.62],[0,0,1]);gd([F(A-.06,H0-.10,.13),F(B+.06,H0-.10,.13),F(B+.06,H0-.03,.13),F(A-.06,H0-.03,.13)],[.60,.59,.56],n)}
      if(lad&&modern&&(lad==2||(3-r%4+i%4)%5!=4))for(const[p,q]of[[11.8,34.7],[92,115]]){const s0=S(p),s1=S(q),y0=Z(98),y1=Z(30);fl(p,q,30,98,.06);for(const[s,g]of[[s0,-1],[s1,1]])gd([F(s,y0,0),F(s,y0,.06),F(s,y1,.06),F(s,y1,0)],[.20,.32,.25],mal(t,g));gd([F(s0,y1,0),F(s1,y1,0),F(s1,y1,.06),F(s0,y1,.06)],[.22,.36,.28],[0,0,1])}}}
   function tor(i,gross){const s=(i+.5)*l/m;if(gross){const b=Math.min(1.25,l/m*.44),c=[[.62,.62,.60],[.80,.80,.77],[.28,.16,.09],[.34,.36,.37]][q0*4|0];gd([F(s-b,0,.02),F(s+b,0,.02),F(s+b,2.15,.02),F(s-b,2.15,.02)],mal(c,.9),n);for(let j=0;j<4;j++)gd([F(s-b,j*.53+.03,.05),F(s+b,j*.53+.03,.05),F(s+b,j*.53+.50,.035),F(s-b,j*.53+.50,.035)],c,n);W.kasten(s-b-.12,0,0,s-b,2.27,.07,rahm);W.kasten(s+b,0,0,s+b+.12,2.27,.07,rahm);W.kasten(s-b,2.15,0,s+b,2.27,.07,rahm,true);return}
    const z=modern?.17:.02;W.kasten(s-.62,0,0,s-.52,2.32,.06,rahm);W.kasten(s+.52,0,0,s+.62,2.32,.06,rahm);W.kasten(s-.52,2.22,0,s+.52,2.32,.06,rahm,true);gd([F(s-.52,z,.015),F(s+.52,z,.015),F(s+.52,2.22,.015),F(s-.52,2.22,.015)],HF,n);gd([F(s-.24,1.15,.03),F(s+.24,1.15,.03),F(s+.24,2.0,.03),F(s-.24,2.0,.03)],[.14,.19,.22],n);if(modern){W.kasten(s-.85,-.5,0,s+.85,.17,.62,[.55,.54,.51]);const v=q2<.6?1.05:.7;W.kasten(s-.95,2.46,0,s+.95,2.56,v,q2<.6?HF:[.72,.71,.68],true);for(const u of q2<.4?[-.85,.85]:[])W.kasten(s+u-.04,.17,v-.14,s+u+.04,2.46,v-.06,HF)}}
   if(tief){// Sockel
    const c=q1<.4?[.42,.40,.38]:q1<.7?[.50,.36,.30]:[.56,.54,.50],z=.42;for(const[a,b]of tuer>=0?[[0,(tuer+.5)*l/m-.62],[(tuer+.5)*l/m+.62,l]]:[[0,l]]){if(b-a<.1||(gar>=0&&tuer>=0&&a<(gar+.5)*l/m&&b>(gar+.5)*l/m))continue;gd([F(a,-.6,.045),F(b,-.6,.045),F(b,z,.045),F(a,z,.045)],c,n);gd([F(a,z,0),F(b,z,0),F(b,z,.045),F(a,z,.045)],c,[0,0,1])}}
   // Balkon auf der Straßenseite oder am Giebel
   if(tief&&opt.balkon&&k==vorne&&h>4.5&&l>6){const s0=l*(q0<.5?.08:.45),s1=s0+l*.46,z=2.72,v=1.25,c=q1<.5?[.86,.85,.82]:[.30,.17,.10];W.kasten(s0,z-.16,0,s1,z,v,[.78,.77,.74],true);const a=[F(s0,z+.12,v),F(s1,z+.12,v),F(s1,z+.98,v),F(s0,z+.98,v)];W.kasten(s0,z+.10,v-.05,s1,z+.95,v,c,true);for(const s of[s0,s1])W.kasten(s-.03,z+.10,0,s+.03,z+.95,v,c,true);W.kasten(s0,z+.95,v-.09,s1,z+1.0,v+.04,mal(c,.8))}}
  // ---- Dach. Die Traufe liegt höchstens 45 cm unter der Wandkrone, sonst verdeckt sie die Fenster
  const t0=gh/(d/2),ut=opt.ue??(halle?.35:st?.72+q1*.34:.7),ug=opt.ug??(halle?.28:st?.52+q2*.34:.55),ab=Math.min(ut*t0,halle?.2:.42),fi=g1+gh+.05,t=(gh+ab)/(d/2+ut),wz=Math.max(0,g1-ab+ut*t-g1)-.03,di=halle?.14:.19;
  const dq=hash(x,y+3),dc=opt.r?opt.r:halle?[.42,.86,1.2]:dq>.82?[.36,.72,1.0]:[.8+dq*.4,.8+dq*.35,.8+dq*.35],lw=(w+2*ug)/2.6,lm=Math.hypot(d/2+ut,gh+ab)/2.6;
  // Giebeldreiecke bis unter das Dach
  for(const s of[-1,1]){const c=opt.gi,p=[P(s*w/2,-d/2*s,g1),P(s*w/2,d/2*s,g1),P(s*w/2,d/2*s,g1+wz),P(s*w/2,0,g1+gh),P(s*w/2,-d/2*s,g1+wz)],m=Math.round(d/3)/4,hz=gh/2.8/4,dz=wz/gh*hz;
   if(c)V4(G[3],p,[[0,.52],[d/3.4,.52],[d/3.4,.55],[d/6.8,.75],[0,.55]],c,[s,0,0]);else if(st&&FE[typ]&&typ!=0&&typ!=6){const pc=typ==2||typ==4||typ==7||typ==5?null:mal(f,.985);if(pc)V4(gl,p,[[0,0],[d/3.2,0],[d/3.2,wz/3.2],[d/6.4,gh/3.2],[0,wz/3.2]],pc,[s,0,0]);else V4(o,p,[[0,.985],[m,.985],[m,.988],[m/2,.999],[0,.988]],f,[s,0,0])}else V4(o,p,[[0,0],[m,0],[m,dz],[m/2,hz],[0,dz]],f,[s,0,0]);
   // Giebelfenster
   if(st&&!halle&&gh>2.2&&typ!=0&&typ!=6&&typ!=8&&typ!=9){const F=(a,z,q)=>P(s*(w/2+q),a*s,g1+z),fe=FE[typ==8?10:typ],z0=Math.max(.35,wz*.6),b=.52,hh=Math.min(1.25,gh*.42),u=d>8&&gh>3.2?[-.95,.95]:[0];for(const a of u){const uv=(X,Y)=>[X/512,1-Y/512];V4(o,[F(a-b,z0,.02),F(a+b,z0,.02),F(a+b,z0+hh,.02),F(a-b,z0+hh,.02)],[uv(fe[0],fe[3]),uv(fe[1],fe[3]),uv(fe[1],fe[2]),uv(fe[0],fe[2])],[1,1,1],[s,0,0]);if(st>1&&modern){gd([F(a-b-.06,z0,.02),F(a+b+.06,z0,.02),F(a+b+.06,z0-.03,.13),F(a-b-.06,z0-.03,.13)],[.66,.65,.62],[0,0,1]);gd([F(a-b-.06,z0-.1,.13),F(a+b+.06,z0-.1,.13),F(a+b+.06,z0-.03,.13),F(a-b-.06,z0-.03,.13)],[.6,.59,.56],[s,0,0])}}}}
  const kante=opt.kante??(q0<.5?[.78,.77,.73]:q0<.8?[.24,.13,.075]:[.42,.43,.44]),unt=q0<.5?[.80,.78,.73]:[.40,.26,.16];
  for(const s of[-1,1]){const y0=g1-ab,b=s*(d/2+ut),W1=w/2+ug,A=P(-W1,b,y0),B=P(W1,b,y0),E=P(W1,0,fi),F=P(-W1,0,fi),un=p=>[p[0],p[1]-di,p[2]];V4(D,[A,B,E,F],[[0,0],[lw,0],[lw,lm],[0,lm]],dc,[0,s*.3,1]);
   gla([un(A),un(B),B,A],kante,[0,s,0]);
   if(!st){continue}
   // Ortgang an den Giebeln, Traufkasten und Dachunterseite
   for(const r of[-1,1]){const T_=P(r*W1,b,y0),F1=P(r*W1,0,fi);gla([un(T_),un(F1),F1,T_],kante,[r,0,0]);const i0=P(r*w/2,b,y0-di),i1=P(r*w/2,0,fi-di);gla([un(T_),un(F1),i1,i0],unt,[0,0,-1])}
   gla([P(-w/2,b,y0-di),P(w/2,b,y0-di),P(w/2,s*d/2,y0-di),P(-w/2,s*d/2,y0-di)],unt,[0,0,-1]);
   if(st>1&&!halle){const z=y0-.02,r=.075,gr=q1<.3?[.36,.17,.10]:[.50,.52,.53],b2=b+s*2*r;gd([P(-W1,b2,z-.02),P(W1,b2,z-.02),P(W1,b+s*r,z-.13),P(-W1,b+s*r,z-.13)],gr,[0,s,-.6]);gd([P(-W1,b,z-.1),P(W1,b,z-.1),P(W1,b+s*r,z-.13),P(-W1,b+s*r,z-.13)],mal(gr,.7),[0,0,-1]);gd([P(-W1,b,z-.05),P(W1,b,z-.05),P(W1,b2,z-.03),P(-W1,b2,z-.03)],mal(gr,.45),[0,0,1]);
    if(modern||zurStr(s>0?2:0)>0){const a=(q2<.5?-1:1)*(w/2-.14),v=s*(d/2+.10),k=.045;for(const[p,q,n]of[[[a-k,v+s*k],[a+k,v+s*k],[0,s,0]],[[a-k,v-s*k],[a-k,v+s*k],[-1,0,0]],[[a+k,v-s*k],[a+k,v+s*k],[1,0,0]]])gd([P(p[0],p[1],g0-.3),P(q[0],q[1],g0-.3),P(q[0],q[1],y0-.42),P(p[0],p[1],y0-.42)],gr,n);gd([P(a-k,v+s*k,y0-.42),P(a+k,v+s*k,y0-.42),P(a+k,b,y0-.12),P(a-k,b,y0-.12)],gr,[0,s,-.3])}}}
  if(halle&&st>1){const W=FR(vorne),n=Math.max(1,Math.min(3,W.l/9|0));for(let i=0;i<n;i++){const s=W.l*(i+.5)/n,c=[[.30,.36,.40],[.70,.71,.70],[.14,.24,.34]][q1*3|0];W.kasten(s-1.9,0,0,s-1.7,3.5,.1,[.30,.32,.34]);W.kasten(s+1.7,0,0,s+1.9,3.5,.1,[.30,.32,.34]);W.kasten(s-1.9,3.3,0,s+1.9,3.5,.1,[.30,.32,.34],true);for(let j=0;j<6;j++)gd([W.F(s-1.7,j*.55,.03),W.F(s+1.7,j*.55,.03),W.F(s+1.7,j*.55+.53,.05),W.F(s-1.7,j*.55+.53,.05)],mal(c,j%2?1:.94),W.n)}}
  if(halle)return;
  // Gauben
  if(st&&!opt.ohneGaube&&gh>2.9&&w>8&&q2<(opt.gaube??.36)){const s=zs?(zurStr(2)>zurStr(0)?1:-1):(q1<.5?-1:1),n=w>12?2:1,v0=d*.36,z0=g1-ab+(d/2+ut-v0)*t+.02,b=n>1?1.0:w>10?1.6:1.15,hh=1.35,vh=v0-hh/(t*.75),zh=z0+(v0-vh)*t,fe=FE[10],uv=(X,Y)=>[X/512,1-Y/512];if(vh>.2)for(let i=0;i<n;i++){const u=n>1?(i-.5)*w*.44:-w*.05,F=(a,b2,z)=>P(u+a,s*b2,z),fc=q0<.4?[.30,.33,.36]:mal(typ==1||typ==10?f:[.93,.92,.88],.96);gla([F(-b,v0,z0-.2),F(b,v0,z0-.2),F(b,v0,z0+hh),F(-b,v0,z0+hh)],fc,[0,s,0]);for(const a of b>1.5?[-.72,.72]:[0])V4(G[10],[F(a-.5,v0+.03,z0+.16),F(a+.5,v0+.03,z0+.16),F(a+.5,v0+.03,z0+hh-.16),F(a-.5,v0+.03,z0+hh-.16)],[uv(fe[0],fe[3]),uv(fe[1],fe[3]),uv(fe[1],fe[2]),uv(fe[0],fe[2])],[1,1,1],[0,s,0]);
    for(const r of[-1,1])V4(gl,[F(r*b,v0,z0-.2),F(r*b,vh,zh),F(r*b,v0,z0+hh)],[[0,0],[.5,0],[0,.4]],mal(fc,.9),[r,0,0]);const e0=v0+.32,ez=z0+hh+.08,k=.28,z2=zh+.14,v2=vh-.1,Q=[F(-b-k,e0,ez),F(b+k,e0,ez),F(b+k,v2,z2),F(-b-k,v2,z2)];V4(D,Q,[[0,0],[1,0],[1,.8],[0,.8]],dc,[0,0,1]);const un=p=>[p[0],p[1]-.16,p[2]];gla([un(Q[0]),un(Q[1]),Q[1],Q[0]],kante,[0,s,0]);gla([un(Q[1]),un(Q[2]),Q[2],Q[1]],kante,[1,0,0]);gla([un(Q[3]),un(Q[0]),Q[0],Q[3]],kante,[-1,0,0]);gla([un(Q[0]),un(Q[1]),un(Q[2]),un(Q[3])],unt,[0,0,-1])}}
  if(w*d<60||opt.ohneSchlot)return;
  const sx=w*.22,KA=(a,b,z)=>P(sx+a,b,z),zt=g1+gh+.9,zb=g1+gh*.4,KC=[.62,.7,.75];schlote.push(KA(0,0,zt));const kst=(a,b,z0,z1,c)=>{for(const[p,q,n]of[[[-a,-b],[a,-b],[0,-1,0]],[[a,-b],[a,b],[1,0,0]],[[a,b],[-a,b],[0,1,0]],[[-a,b],[-a,-b],[-1,0,0]]])V4(D,[KA(...p,z0),KA(...q,z0),KA(...q,z1),KA(...p,z1)],[[0,0],[.2,0],[.2,.4],[0,.4]],c,n);V4(D,[KA(-a,-b,z1),KA(a,-b,z1),KA(a,b,z1),KA(-a,b,z1)],[[0,0],[.1,0],[.1,.1],[0,.1]],c,[0,0,1])};
  kst(.35,.3,zb,zt,KC);if(st)kst(.43,.38,zt,zt+.1,[.5,.62,.7])}}
