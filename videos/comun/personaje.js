// Motor de animación 2D estilo "títere de traje": todo es función del tiempo t.
const W=1080,H=1920,TAU=Math.PI*2;
const cv=document.getElementById('c'),main=cv.getContext('2d',{alpha:false});
const layer=new OffscreenCanvas(W,H);let g=layer.getContext('2d',{alpha:false});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const io=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2, out=k=>1-Math.pow(1-clamp(k),3);
const back=k=>{k=clamp(k);return 1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2)};
const rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const noise=x=>{const i=Math.floor(x),f=x-i;return lerp(rnd(i),rnd(i+1),f*f*(3-2*f))*2-1};
const C={};G.frases.forEach(f=>C[f.id]=f.t);const FIN=G.fin;

/* ---------- personaje ---------- */
const L={torso:195,thigh:152,shin:150,uarm:108,farm:104,head:58};
const TU={suit:'#24262b',suit2:'#191a1e',skin:'#f6f1ea',tie:'#d8392b',rim:.55,shades:1};
const MIEDO={suit:'#2b2a35',suit2:'#1d1c25',skin:'#dcd7d0',tie:'#6e45b8',rim:.4,label:'#c9b3ff'};
const DUDA={suit:'#1d2a42',suit2:'#141d30',skin:'#dcd7d0',tie:'#2f6fd0',rim:.4,label:'#a9c8ff'};
const PEREZA={suit:'#38393b',suit2:'#28292b',skin:'#dcd7d0',tie:'#2fa58c',rim:.4,label:'#9fe8d4'};
const MANI={suit:'#292324',suit2:'#211b1c',skin:'#4b4444',tie:null,rim:.13,mani:1};

function ik(a,t,l1,l2,dir){let dx=t.x-a.x,dy=t.y-a.y,d=Math.hypot(dx,dy)||1;const m=(l1+l2)*.998;
  let e=t;if(d>m){e={x:a.x+dx/d*m,y:a.y+dy/d*m};d=m}d=Math.max(d,Math.abs(l1-l2)+2);
  const A=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),b=Math.atan2(dy,dx)+dir*A;
  return{k:{x:a.x+Math.cos(b)*l1,y:a.y+Math.sin(b)*l1},e}}
function limb(a,b,c,w1,w2,w3,col,rim){
  const seg=(p,q,r1,r2)=>{const n=Math.atan2(q.y-p.y,q.x-p.x);g.beginPath();g.arc(p.x,p.y,r1,n+Math.PI/2,n-Math.PI/2);g.arc(q.x,q.y,r2,n-Math.PI/2,n+Math.PI/2);g.closePath();g.fill()};
  g.fillStyle=col;seg(a,b,w1,w2);seg(b,c,w2,w3);
  if(rim){const o=(p,q,r)=>{const n=Math.atan2(q.y-p.y,q.x-p.x)+Math.PI/2;return[Math.cos(n)*r,Math.sin(n)*r]};
    const u=o(a,b,w1-1.5),v=o(b,c,w2-1.5);g.strokeStyle=`rgba(255,250,240,${rim})`;g.lineWidth=2;g.lineCap='round';g.beginPath();
    g.moveTo(lerp(a.x,b.x,.12)+u[0],lerp(a.y,b.y,.12)+u[1]);g.quadraticCurveTo(b.x+(u[0]+v[0])/2,b.y+(u[1]+v[1])/2,c.x+v[0]*w3/w2,c.y+v[1]*w3/w2);g.stroke()}}
function hand(p,ang,S,open){g.save();g.translate(p.x,p.y);g.rotate(ang);
  g.fillStyle=S.mani?'#3a3233':'#fff';g.fillRect(-7,-14,9,28);g.fillStyle=S.skin;g.beginPath();g.ellipse(14,0,17,15.5,0,0,TAU);g.fill();
  if(open){g.lineCap='round';g.strokeStyle=S.skin;g.lineWidth=8.5;for(let i=0;i<3;i++){g.beginPath();g.moveTo(22,-8+i*8);g.lineTo(39-(i==2?5:0),-9+i*9);g.stroke()}}
  else{g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=2;g.beginPath();g.moveTo(16,-7);g.lineTo(22,5);g.stroke()}g.restore()}
function shoe(p,rot,S){g.save();g.translate(p.x,p.y);g.rotate(rot);g.fillStyle=S.mani?'#1d1f22':'#0b0b0d';g.beginPath();g.moveTo(-17,-16);g.lineTo(15,-16);g.quadraticCurveTo(24,-10,42,-5);g.quadraticCurveTo(50,-1,46,6);g.lineTo(-19,6);g.closePath();g.fill();
  g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=2;g.beginPath();g.moveTo(16,-12);g.quadraticCurveTo(26,-7,40,-3);g.stroke();g.restore()}
/* P: x,y suelo; hx,hy cadera; lean; fF,fB pies; hF,hB manos (relativas al hombro); tilt; look(-1 atrás) */
function figure(P,S){
  const f=P.flip?-1:1;g.save();g.translate(P.x,P.y);g.scale(f,1);if(P.alpha!=null)g.globalAlpha*=P.alpha;
  const hip={x:P.hx||0,y:P.hy??-292},le=P.lean||0,T=L.torso*(1+(P.breath||0)*.03);
  const fr=(u,v)=>({x:hip.x+Math.sin(le)*u+Math.cos(le)*v,y:hip.y-Math.cos(le)*u+Math.sin(le)*v});
  const sh=fr(T-22,0),tl=le*.45+(P.tilt||0),nk=fr(T,2),hd={x:nk.x+Math.sin(tl)*78,y:nk.y-Math.cos(tl)*78};
  const leg=(ft,col,o)=>{const an={x:ft.x,y:ft.y-20},r=ik({x:hip.x+o,y:hip.y},an,L.thigh,L.shin,-1);limb({x:hip.x+o,y:hip.y},r.k,r.e,33,25,19,col,S.rim);shoe({x:r.e.x,y:r.e.y+14},ft.r||0,S);if(S.mani){g.fillStyle='#4a4d52';g.beginPath();g.arc(r.k.x,r.k.y,9,0,TAU);g.fill()}return r};
  const arm=(h,col,op,o)=>{const a={x:sh.x+o,y:sh.y+6},r=ik(a,{x:sh.x+h.x,y:sh.y+h.y},L.uarm,L.farm,1);limb(a,r.k,r.e,25,21,17,col,S.rim*.9);hand(r.e,Math.atan2(r.e.y-r.k.y,r.e.x-r.k.x),S,op);return r};
  const hB=arm(P.hB||{x:-14,y:200},S.suit2,P.oB,-8);
  const kB=leg(P.fB||{x:-22,y:0},S.suit2,-6),kF=leg(P.fF||{x:18,y:0},S.suit,4);
  // cuello y cabeza
  g.strokeStyle=S.skin;g.lineWidth=27;g.lineCap='butt';g.beginPath();g.moveTo(...Object.values(fr(T-26,2)));g.lineTo(hd.x,hd.y);g.stroke();
  g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=27;g.beginPath();g.moveTo(nk.x,nk.y+2);g.lineTo(lerp(nk.x,hd.x,.33),lerp(nk.y,hd.y,.33));g.stroke();
  // saco
  const p=(u,v)=>{const q=fr(u*T/195,v);return[q.x,q.y]},br=(P.breath||0)*7;
  g.fillStyle=S.mani?'#332c2d':'#f4f1ec';g.beginPath();g.moveTo(...p(204,-6));g.lineTo(...p(200,20));g.lineTo(...p(160,43+br));g.lineTo(...p(70,30));g.closePath();g.fill();
  if(S.tie){const sw=(P.tie||0);g.fillStyle=S.tie;g.beginPath();g.moveTo(...p(194,14));g.lineTo(...p(190,28));g.bezierCurveTo(...p(160,54+br+sw*.3),...p(110,52+sw*.8),...p(62,50+sw));g.lineTo(...p(46,38+sw));g.lineTo(...p(64,20+sw*.6));g.bezierCurveTo(...p(120,30),...p(160,32),...p(194,14));g.fill();
    g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=2;g.beginPath();g.moveTo(...p(180,34+br*.6));g.quadraticCurveTo(...p(120,50+sw*.6),...p(66,46+sw));g.stroke()}
  g.fillStyle=S.suit;g.beginPath();g.moveTo(...p(206,-15));g.quadraticCurveTo(...p(196,-38),...p(158,-41));g.quadraticCurveTo(...p(80,-34),...p(-38,-38));g.lineTo(...p(-42,36));g.quadraticCurveTo(...p(40,40),...p(78,30));g.quadraticCurveTo(...p(140,28+br*.5),...p(203,2));g.closePath();g.fill();
  g.strokeStyle=`rgba(255,250,240,${S.rim})`;g.lineWidth=2.2;g.beginPath();g.moveTo(...p(200,-24));g.quadraticCurveTo(...p(190,-38),...p(156,-39.5));g.quadraticCurveTo(...p(80,-32.5),...p(-36,-36.5));g.stroke();
  g.strokeStyle='rgba(255,255,255,.13)';g.beginPath();g.moveTo(...p(203,2));g.quadraticCurveTo(...p(140,20),...p(92,12));g.lineTo(...p(78,30));g.stroke();
  // cabeza
  g.save();g.translate(hd.x,hd.y);g.rotate(tl);const lk=P.look??1;
  const hg=g.createRadialGradient(12,-16,8,0,0,L.head);hg.addColorStop(0,S.skin);hg.addColorStop(.75,S.skin);hg.addColorStop(1,S.mani?'#332d2e':'#d6cdc2');g.fillStyle=hg;g.beginPath();g.arc(0,0,L.head,0,TAU);g.fill();
  if(S.mani){g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.beginPath();g.moveTo(-58,0);g.lineTo(58,0);g.moveTo(0,-58);g.lineTo(0,58);g.stroke()}
  if(S.shades){g.beginPath();g.arc(0,0,L.head+5,0,TAU);g.clip();g.scale(Math.abs(lk)<.08?.08:lk,1);g.fillStyle='#0a0a0c';
    g.beginPath();g.moveTo(-22,-4);g.lineTo(66,-24);g.lineTo(66,-14);g.lineTo(-21,4);g.closePath();g.fill();
    g.beginPath();g.moveTo(4,-9);g.lineTo(66,-22);g.quadraticCurveTo(68,8,46,17);g.quadraticCurveTo(16,22,4,-9);g.fill();
    g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(20,0);g.lineTo(34,-7);g.stroke()}
  g.restore();
  const hF=arm(P.hF||{x:10,y:202},S.suit,P.oF,2);
  g.restore();
  const w=q=>({x:P.x+q.x*f,y:P.y+q.y});
  return{head:w(hd),sh:w(sh),hF:w(hF.e),hB:w(hB.e),kF:w(kF.k),kB:w(kB.k),hip:w(hip),glint:w({x:hd.x+46,y:hd.y-14})}}

/* ---------- utilidades visuales ---------- */
function rope(a,b,sag,al=.75,w=3){g.strokeStyle=`rgba(240,232,215,${al})`;g.lineWidth=w;g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2+sag,b.x,b.y);g.stroke()}
function glint(p,k,s=1){if(k<=0||k>=1)return;const a=Math.sin(k*Math.PI);g.save();g.translate(p.x,p.y);g.globalCompositeOperation='screen';for(const[r,w]of[[95*s,3],[60*s,3]]){g.rotate(Math.PI/2);const q=g.createLinearGradient(-r*a,0,r*a,0);q.addColorStop(0,'rgba(255,245,225,0)');q.addColorStop(.5,`rgba(255,250,240,${a})`);q.addColorStop(1,'rgba(255,245,225,0)');g.fillStyle=q;g.beginPath();g.ellipse(0,0,r*a,w,0,0,TAU);g.fill()}
  const h=g.createRadialGradient(0,0,0,0,0,46*s);h.addColorStop(0,`rgba(255,240,210,${.7*a})`);h.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=h;g.fillRect(-50*s,-50*s,100*s,100*s);g.restore()}
const labels=[];const GL='/*$#>=&%<+';
function label(txt,p,t,t0,t1,col){if(t<t0||t>t1)return;labels.push({txt,p,k:t-t0,o:Math.min(1,(t-t0)/.15)*clamp((t1-t)/.2),col,t})}
function drawLabels(cam){for(const l of labels){const q=toScreen(l.p,cam),z=cam.z,s=clamp(20+15*z,25,46);
  const n=Math.floor(l.k/.055);let s2='';for(let i=0;i<l.txt.length;i++)s2+=i<n-3||l.txt[i]==' '?l.txt[i]:i<n+4?GL[Math.floor(rnd(i*7.3+Math.floor(l.t*18))*GL.length)]:' ';
  g.save();g.globalAlpha=l.o;g.font=`800 ${s}px "JetBrains Mono"`;g.letterSpacing=s*.14+'px';g.textAlign='center';g.shadowColor=l.col;g.shadowBlur=16;g.fillStyle=l.col;g.fillText(s2,q.x,q.y-(L.head+30)*z);g.restore()}labels.length=0}
const toScreen=(p,c)=>{const x=(p.x-c.x)*c.z,y=(p.y-c.y)*c.z,s=Math.sin(c.r),k=Math.cos(c.r);return{x:W/2+x*k-y*s,y:H/2+x*s+y*k}};
function useCam(c){g.setTransform(1,0,0,1,0,0);g.translate(W/2,H/2);g.rotate(c.r);g.scale(c.z,c.z);g.translate(-c.x,-c.y)}
const screen=()=>g.setTransform(1,0,0,1,0,0);
function glow(x,y,r,col,a,op='screen'){g.save();g.globalCompositeOperation=op;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}

function walkPose(p,w){const n=Math.floor(p),f=p-n;const sw={x:lerp(-1,1,ss(0,1,f))*w*.5,y:-44*Math.sin(f*Math.PI),r:.45*(1-f)*Math.sin(f*Math.PI)-.25*ss(.6,.95,f)*(1-ss(.95,1,f))},stn={x:lerp(.5,-.5,f)*w,y:0,r:0},o=n%2,a=Math.cos((p)*Math.PI);
  return{hx:0,hy:-287+7*Math.cos(f*TAU),lean:.05,tilt:0,fF:o?sw:stn,fB:o?stn:sw,hF:{x:12-a*62,y:194},hB:{x:-8+a*62,y:194},oF:0,oB:0,tie:6*Math.sin(p*Math.PI)}}
const cloudTex=(()=>{const c=new OffscreenCanvas(1024,1024),x=c.getContext('2d'),d=x.createImageData(256,256),N=(u,v,p)=>{const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,s=k=>k*k*(3-2*k),h=(m,n)=>rnd(((m%p)+p)%p*13.7+(((n%p)+p)%p)*57.3+p);return lerp(lerp(h(i,j),h(i+1,j),s(a)),lerp(h(i,j+1),h(i+1,j+1),s(a)),s(b))};
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){let v=0,a=.55;for(const p of[4,8,16,32]){v+=a*N(i/256*p,j/256*p*1,p);a*=.5}v=clamp((v-.42)*2.7);const o=(j*256+i)*4;d.data[o]=d.data[o+1]=d.data[o+2]=255;d.data[o+3]=v*255}
  const m=new OffscreenCanvas(256,256);m.getContext('2d').putImageData(d,0,0);x.imageSmoothingQuality='high';x.drawImage(m,0,0,1024,1024);return c})();
const tint=(col)=>{const c=new OffscreenCanvas(1024,1024),x=c.getContext('2d');x.drawImage(cloudTex,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,1024,1024);return c};
function tile(tex,ox,oy,s,a,sy=.5){g.globalAlpha=a;const w=1024*s,h=1024*s*sy;ox=((ox%w)+w)%w;oy=((oy%h)+h)%h;for(let x=-ox;x<W;x+=w)for(let y=-oy;y<H;y+=h)g.drawImage(tex,x,y,w+1,h+1);g.globalAlpha=1}
const mix=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],k)))})`;
const vig=(()=>{const c=new OffscreenCanvas(W,H),x=c.getContext('2d'),q=x.createRadialGradient(W/2,H*.47,420,W/2,H*.5,1230);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.72)');x.fillStyle=q;x.fillRect(0,0,W,H);return c})();
const grain=(()=>{const c=new OffscreenCanvas(270,480),x=c.getContext('2d'),d=x.createImageData(270,480);for(let i=0;i<d.data.length;i+=4){const v=rnd(i*.37)*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=9}x.putImageData(d,0,0);return c})();
