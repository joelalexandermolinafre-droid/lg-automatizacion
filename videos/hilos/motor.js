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

/* ---------- escena 1: teatro ---------- */
const SX=2100,TOP=-2500;
const curtain=(()=>{const c=new OffscreenCanvas(SX*2/2,1200),x=c.getContext('2d');for(let i=0;i<c.width;i++){const u=i/c.width*SX*2;const v=.5+.5*Math.sin(u/19+1.6*Math.sin(u/190)),w=.5+.5*Math.sin(u/61+2);const b=.16+.62*Math.pow(v,1.6)*(.55+.45*w);x.fillStyle=`rgb(${168*b+8},${22*b+3},${32*b+5})`;x.fillRect(i,0,1,1200)}
  const q=x.createLinearGradient(0,0,0,1200);q.addColorStop(0,'rgba(0,0,0,.96)');q.addColorStop(.35,'rgba(0,0,0,.6)');q.addColorStop(.75,'rgba(0,0,0,.12)');q.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=q;x.fillRect(0,0,c.width,1200);return c})();
const SNAP=C.cortas+1.25;
function theatre(t,cam){
  screen();g.fillStyle='#050304';g.fillRect(0,0,W,H);useCam(cam);
  g.drawImage(curtain,-SX,TOP,SX*2,-TOP-95);
  let q=g.createLinearGradient(0,-95,0,62);q.addColorStop(0,'#0a0605');q.addColorStop(1,'#2a1a10');g.fillStyle=q;g.fillRect(-SX,-95,SX*2,157);
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;for(let i=-24;i<=24;i++){g.beginPath();g.moveTo(i*80,-95);g.lineTo(i*96,62);g.stroke()}
  const free=ss(SNAP,SNAP+.8,t),walk=Math.max(0,t-(C.aplaude-.35));
  const hx=walk*150;
  // focos
  const beam=(x,x2,col,a)=>{g.save();g.globalCompositeOperation='screen';const b=g.createLinearGradient(0,-2300,0,20);b.addColorStop(0,`rgba(${col},${a})`);b.addColorStop(1,`rgba(${col},${a*.35})`);g.fillStyle=b;for(const e of[1,.86,.7]){g.globalAlpha=.4;g.beginPath();g.moveTo(x-50*e,-2300);g.lineTo(x+50*e,-2300);g.lineTo(x2+300*e,0);g.lineTo(x2-300*e,0);g.fill()}g.restore();g.save();g.translate(x2,-18);g.scale(1,.16);glow(0,0,380,col,a*1.7);g.restore()};
  beam(-900,-560,'105,85,190',.3*(1-free*.7));beam(900,600,'75,110,200',.26*(1-free*.7));beam(160,hx,'255,205,140',.36+.12*free);
  // maniquíes
  [-1250,-960,-300,330,960,1260].forEach((x,i)=>{const s=noise(t*.35+i*9),hy=-292,P={x:x+s*16,y:-58,hy,lean:.05+s*.05,tilt:.25+s*.1,hF:{x:120+s*30,y:90+40*noise(t*.4+i*3)},hB:{x:70-s*30,y:150},fF:{x:18+s*8,y:0},fB:{x:-24,y:-4},flip:i%2};
    const J=figure(P,MANI),by=-1130-120*rnd(i),bx=x+s*36;for(const[j,o]of[['head',0],['hF',55],['hB',-55],['kF',25]])rope(J[j],{x:bx+o,y:by},0,.28,2);g.fillStyle='#5a3c22';g.fillRect(bx-75,by-6,150,11);rope({x:bx,y:by},{x:bx,y:-2500},0,.2,2)});
  // héroe y los tres que tiran
  const act=t<SNAP;const big=ss(C.mueves,C.mueves+.4,t)*(1-ss(C.debil+.2,C.debil+.9,t));
  const pull=Math.sin(t*2.5)+.35*noise(t*3),jerk=Math.sign(Math.sin((t-C.mueves)*3.6))*Math.pow(Math.abs(Math.sin((t-C.mueves)*3.6)),.45);
  const amp=lerp(pull*.35,jerk,big);
  const breath=ss(C.respiras-.1,C.respiras+1.1,t)*(1-ss(SNAP-.2,SNAP+.1,t))+.12*Math.sin(t*2);
  const down=ss(C.debil,C.debil+1,t)*(1-ss(C.cansas+.2,C.respiras+.5,t));
  const wind=ss(SNAP-.55,SNAP-.12,t),hit=out((t-SNAP+.12)/.22);
  let H0={x:hx,y:0,lean:amp*.13*(1-wind)+down*.12-.08*wind+.1*hit*(1-ss(SNAP+.5,SNAP+1.2,t)),tilt:down*.38-breath*.1+amp*.08*(1-wind),breath,hx:amp*22*(1-wind),tie:amp*14+4*noise(t*2)};
  H0.hF={x:lerp(170+amp*28,190,wind),y:lerp(-8+down*40+amp*20,-95,wind)};H0.hB={x:lerp(-165+amp*28,-150,wind),y:lerp(10+down*40-amp*22,-60,wind)};
  H0.oF=H0.oB=act&&!wind;
  if(hit>0){const r=ss(SNAP+.55,SNAP+1.2,t);H0.hF={x:lerp(lerp(190,95,hit),12,r),y:lerp(lerp(-95,95,hit),202,r)};H0.hB={x:lerp(lerp(-150,-95,hit),-14,r),y:lerp(lerp(-60,105,hit),200,r)}}
  H0.fF={x:42-amp*4,y:big*Math.max(0,-amp)*-46};H0.fB={x:-48-amp*4,y:big*Math.max(0,amp)*-46};H0.hy=-284+big*12*Math.abs(amp);
  if(walk>0){Object.assign(H0,walkPose(walk*150/125,125));H0.x=hx;H0.breath=0}
  // miedo / duda / pereza
  const fall=t-SNAP,fk=back(fall/.55),st=x=>.5+.5*Math.sin(t*2.5+x);
  const puller=(x,flip,ph,fk)=>{const s=st(ph)+big*(flip?Math.max(0,jerk):Math.max(0,-jerk));const P={x,y:0,flip,hx:-46-s*20,hy:-238,lean:-.34-s*.12,tilt:.16,hF:{x:182,y:18+s*8},hB:{x:150-s*14,y:34},fF:{x:78,y:0},fB:{x:-105,y:0,r:.1},tie:-s*8};
    if(fk>0){P.hx=lerp(P.hx,-150,fk);P.hy=lerp(P.hy,-52,fk);P.lean=lerp(P.lean,-1.0,fk);P.tilt=lerp(.16,.6,fk);P.hF={x:lerp(182,-40,fk),y:lerp(18,150,fk)};P.hB={x:lerp(150,-90,fk),y:lerp(34,140,fk)};P.fF={x:lerp(78,120,fk),y:-Math.sin(Math.PI*clamp(fk))*110,r:-.5*fk};P.fB={x:lerp(-105,60,fk),y:-Math.sin(Math.PI*clamp(fk))*60,r:-.3*fk}}return P};
  const pz=ss(C.pereza-.7,C.pereza+.2,t);
  const PZ={x:lerp(-330,-152,pz)-ss(SNAP,SNAP+.5,t)*190,y:-6,lean:.2+.06*Math.sin(t*1.7)-.3*free,tilt:.06*Math.sin(t*5)*pz,hF:{x:lerp(60,118,pz)*(1-free*.8),y:lerp(150,-62,pz)+free*230},hB:{x:-10,y:196},oF:1,fF:{x:46,y:0},fB:{x:-34,y:0},hx:4};
  const jm=figure(puller(-640,false,0,fall>0?fk:0),MIEDO),jd=figure(puller(640,true,2,fall>.18?back((fall-.18)/.55):0),DUDA);
  const jp=t<C.duda-.2?null:figure(PZ,PEREZA),J=figure(H0,TU);
  // hilos
  const by=-1240+26*Math.sin(t*1.4),bx=amp*60;
  if(fall<0){const tw=5*Math.sin(t*38)*big;rope(jm.hF,J.hB,26+tw-20*wind,.9,3.4);rope(jd.hF,J.hF,26-tw-20*wind,.9,3.4)}
  else for(const[a,s]of[[jm.hF,1],[jd.hF,-1]]){const k=clamp(fall/1.1);if(k<1){g.globalAlpha=1-k;rope(a,{x:a.x+s*lerp(330,60,k),y:lerp(-480,10,k*k)},120*Math.sin(k*7),.8,3.2);g.globalAlpha=1}}
  [['head',0],['sh',-24],['kF',52],['kB',-52]].forEach(([j,o],i)=>{const f2=fall-.08*i-.1,b={x:bx+o*1.8,y:by};if(f2<0)rope(J[j],b,wind*-8,.62,2.6);else{const k=clamp(f2/.9);rope(b,{x:b.x+80*Math.sin(f2*5+i)*Math.exp(-f2),y:lerp(-420,by+430+i*50,out(k))},30*Math.sin(f2*6),.5*(1-ss(1.6,2.6,f2)),2.4)}});
  g.fillStyle='#6b4727';g.save();g.translate(bx,by);g.rotate(amp*.09);g.fillRect(-115,-9,230,16);g.fillRect(-9,-34,18,62);g.restore();rope({x:bx,y:by},{x:0,y:-2500},0,.35,3);
  // brillo que recorre los hilos al inicio
  if(t<C.miedo){const k=(t*.55)%1;glint({x:lerp(J.head.x,bx,k),y:lerp(J.head.y,by,k)},clamp(k*1.1),.7)}
  if(fall>-.02&&fall<1){for(let i=0;i<34;i++){const a=rnd(i)*TAU,v=260+520*rnd(i+50),s=i%2?J.hF:J.hB,k=fall;if(k>.75)continue;g.fillStyle=`rgba(255,225,170,${1-k/.75})`;const x=s.x+Math.cos(a)*v*k,y=s.y+Math.sin(a)*v*k+500*k*k;g.beginPath();g.arc(x,y,4.5*(1-k),0,TAU);g.fill()}}
  glint(J.glint,(t-C.respiras-.7)/.55,1.1);glint(J.glint,(t-C.aplaude-.5)/.5,.8);
  // proscenio
  g.fillStyle='#0a0504';g.fillRect(-SX,62,SX*2,900);g.fillStyle='#8a6424';g.fillRect(-SX,58,SX*2,9);
  for(let i=-17;i<=17;i++){const x=i*118;g.fillStyle='#fff0cf';g.beginPath();g.ellipse(x,63,12,9,0,0,TAU);g.fill();glow(x,60,62,'255,190,100',.55)}
  for(let r=0;r<5;r++){const y=300+r*170,w=205+r*22;for(let i=-9;i<=9;i++){const x=(i+(r%2)*.5)*w+cam.x*-.12*(r+1);g.fillStyle=`rgb(${62-r*9},${9-r},${15-r*2})`;g.beginPath();g.roundRect(x-w*.44,y,w*.88,240,20);g.fill();g.fillStyle=`rgba(190,50,60,${.38-r*.06})`;g.fillRect(x-w*.38,y+3,w*.76,7)}}
  const dim=1;label('TÚ',J.head,t,.35,C.miedo-.15,'#ffb0a4');label('MIEDO',jm.head,t,C.miedo-.05,C.duda-.2,MIEDO.label);label('DUDA',jd.head,t,C.duda-.05,C.pereza-.2,DUDA.label);if(jp)label('PEREZA',{x:jp.head.x-40,y:jp.head.y},t,C.pereza-.05,C.mueves-.2,PEREZA.label);
  label('MIEDO',jm.head,t,C.mueves,C.debil-.1,MIEDO.label);label('DUDA',jd.head,t,C.mueves+.1,C.debil-.1,DUDA.label);label('TÚ',J.head,t,C.cansas,C.cortas+.4,'#ffb0a4');label('TÚ',J.head,t,C.aplaude,C.llueve,'#ffb0a4');
}
function walkPose(p,w){const n=Math.floor(p),f=p-n;const sw={x:lerp(-1,1,ss(0,1,f))*w*.5,y:-44*Math.sin(f*Math.PI),r:.45*(1-f)*Math.sin(f*Math.PI)-.25*ss(.6,.95,f)*(1-ss(.95,1,f))},stn={x:lerp(.5,-.5,f)*w,y:0,r:0},o=n%2,a=Math.cos((p)*Math.PI);
  return{hx:0,hy:-287+7*Math.cos(f*TAU),lean:.05,tilt:0,fF:o?sw:stn,fB:o?stn:sw,hF:{x:12-a*62,y:194},hB:{x:-8+a*62,y:194},oF:0,oB:0,tie:6*Math.sin(p*Math.PI)}}

/* ---------- escena 2: escalera ---------- */
const SW=150,SH=96;
const kp=[[C.aplaude,0],[C.subes,(C.subes-C.aplaude)*1.35]];
{const add=(t,d)=>kp.push([t,kp[kp.length-1][1]+d]);const r=()=>{const l=kp[kp.length-1];l[1]=Math.round(l[1])};r();
 add(C.escalon+.05,Math.max(2,Math.round((C.escalon-C.subes)*1.5)));add(C.escalon+.75,1);add(C.otro+.1,0);add(C.otro+.8,1);add(C.corriendo-.25,0);
 add(C.apenas-.1,(C.apenas-C.corriendo)*4.4);r();add(C.cuentan-.1,(C.cuentan-C.apenas)*.8);r();add(C.disciplina,Math.round((C.disciplina-C.cuentan)*1.3));add(C.atras+.3,Math.round((C.atras-C.disciplina)*1.5));add(C.sigues-.1,0);add(FIN+1,(FIN-C.sigues)*1.45)}
function phase(t){for(let i=1;i<kp.length;i++)if(t<=kp[i][0]){const[a,b]=[kp[i-1],kp[i]],d=b[1]-a[1];let k=clamp((t-a[0])/(b[0]-a[0]));if(d<=1)k=io(k);return a[1]+d*k}return kp[kp.length-1][1]}
const at=p=>({x:(p-.5)*SW,y:-(p-.5)*SH});
function climb(p,o={}){const run=o.run||0,tired=o.tired||0;const n=Math.floor(p+1e-6),f=clamp(p-n),B=at(p),hh=247-tired*14-run*8;
  const foot=(i,r=0)=>({x:i*SW-B.x,y:-i*SH-B.y,r});const e=ss(.02,.98,f),a=foot(n-1),b=foot(n+1),sw={x:lerp(a.x,b.x,ss(.12,1,f)),y:lerp(a.y,b.y,ss(0,.72,f))-(46-tired*28+run*30)*Math.sin(f*Math.PI),r:.55*Math.sin(f*Math.PI)*(1-f)*1.6},stn=foot(n);
  const odd=((n%2)+2)%2,c=Math.cos(p*Math.PI),s=70+run*50-tired*45;
  return{x:B.x,y:B.y,hx:0,hy:-hh+6*Math.cos(f*TAU),lean:.11+run*.22+tired*.3,tilt:.0+tired*.32-run*.1,fF:odd?sw:stn,fB:odd?stn:sw,hF:{x:22+run*60+c*-s,y:lerp(188,95,run)-Math.abs(c)*12},hB:{x:6+run*40+c*s,y:lerp(188,95,run)-Math.abs(c)*12},tie:8*Math.sin(p*Math.PI)-run*30}}
const cloudTex=(()=>{const c=new OffscreenCanvas(1024,1024),x=c.getContext('2d'),d=x.createImageData(256,256),N=(u,v,p)=>{const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,s=k=>k*k*(3-2*k),h=(m,n)=>rnd(((m%p)+p)%p*13.7+(((n%p)+p)%p)*57.3+p);return lerp(lerp(h(i,j),h(i+1,j),s(a)),lerp(h(i,j+1),h(i+1,j+1),s(a)),s(b))};
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){let v=0,a=.55;for(const p of[4,8,16,32]){v+=a*N(i/256*p,j/256*p*1,p);a*=.5}v=clamp((v-.42)*2.7);const o=(j*256+i)*4;d.data[o]=d.data[o+1]=d.data[o+2]=255;d.data[o+3]=v*255}
  const m=new OffscreenCanvas(256,256);m.getContext('2d').putImageData(d,0,0);x.imageSmoothingQuality='high';x.drawImage(m,0,0,1024,1024);return c})();
const tint=(col)=>{const c=new OffscreenCanvas(1024,1024),x=c.getContext('2d');x.drawImage(cloudTex,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,1024,1024);return c};
const cDark=tint('#0a0d15'),cLight=tint('#5b6479'),cGold=tint('#ffca8e'),cPink=tint('#c06a72');
const BOLTS=[C.llueve-.02,C.llueve+2.1,C.apenas+.1,C.disciplina+.05,C.avanzar+1.2];
function tile(tex,ox,oy,s,a,sy=.5){g.globalAlpha=a;const w=1024*s,h=1024*s*sy;ox=((ox%w)+w)%w;oy=((oy%h)+h)%h;for(let x=-ox;x<W;x+=w)for(let y=-oy;y<H;y+=h)g.drawImage(tex,x,y,w+1,h+1);g.globalAlpha=1}
const mix=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],k)))})`;
function stairs(t,cam){
  screen();const d=ss(C.atras-1.2,C.atras+1.6,t),fin=ss(C.sigues-.5,FIN,t);
  const low=ss(C.ahi-.1,C.ahi+.35,t)*(1-ss(C.sigues-.35,C.sigues+.1,t)),dd=d*(1-.96*low);
  const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,mix([17,21,32],[44,52,92],dd));q.addColorStop(.45,mix([58,65,82],[190,112,104],dd));q.addColorStop(.72,mix([46,52,68],[255,186,112],dd));q.addColorStop(1,mix([12,14,22],[96,58,72],dd));g.fillStyle=q;g.fillRect(0,0,W,H);
  const ox=cam.x*.12+t*22,oy=cam.y*.07;
  tile(cLight,ox*.8,oy+200,1.9,.5*(1-dd*.8));tile(cDark,ox*1.2+300,oy*1.3,1.5,.75*(1-dd*.75));
  if(dd>0){const sx=760,sy=640-fin*60;glow(sx,sy,1250,'255,170,90',.75*dd);glow(sx,sy,420,'255,235,190',.95*dd);g.fillStyle=`rgba(255,246,222,${dd*(1-low)})`;g.beginPath();g.arc(sx,sy,92,0,TAU);g.fill();
    g.save();g.globalCompositeOperation='screen';g.translate(sx,sy);for(let i=0;i<14;i++){g.rotate(TAU/14);const a=.09*dd*(.6+.4*noise(t*.5+i*4));g.fillStyle=`rgba(255,215,150,${a})`;g.beginPath();g.moveTo(0,0);g.lineTo(1800,-95);g.lineTo(1800,95);g.fill()}g.restore();
    tile(cPink,ox*1.1+500,oy+90,1.6,.55*dd,.32);tile(cGold,ox*1.5,oy*1.2+400,1.25,.42*dd,.28)}
  // relámpagos
  let fl=0;BOLTS.forEach((b,i)=>{const k=t-b;if(k<0||k>.55)return;const I=k<.07?1:k<.13?.3:k<.2?.9:Math.pow(1-(k-.2)/.35,2);fl=Math.max(fl,I);
    const bolt=(x,y,a,n,w,s)=>{g.beginPath();g.moveTo(x,y);const br=[];for(let j=0;j<n;j++){a+=(rnd(s+j*3.1)-.5)*1.1;a=lerp(a,Math.PI/2,.35);const l=34+46*rnd(s+j);x+=Math.cos(a)*l;y+=Math.sin(a)*l;g.lineTo(x,y);if(w>2&&rnd(s+j*9.7)>.72)br.push([x,y,a+(rnd(s+j)>.5?.8:-.8),s+j*31])}
      g.strokeStyle=`rgba(200,212,255,${I})`;g.lineWidth=w;g.shadowColor='#9fb4ff';g.shadowBlur=30;g.stroke();for(const r of br)bolt(r[0],r[1],r[2],8,w*.42,r[3])};
    g.save();g.lineJoin='round';bolt([250,820,300,860,540][i],-20,1.5,19,6.5,i*100+5);g.restore();glow(W/2,300,1200,'150,165,220',.45*I)});
  useCam(cam);
  const vis=1300/cam.z,i0=Math.floor((cam.x-vis)/SW)-1,i1=Math.ceil((cam.x+vis)/SW)+1;
  // baranda
  g.strokeStyle=mix([92,100,118],[90,56,58],dd);g.lineWidth=5;g.globalAlpha=.65;g.beginPath();g.moveTo(i0*SW,-i0*SH-330);g.lineTo(i1*SW,-i1*SH-330);g.stroke();g.lineWidth=4;for(let i=i0;i<=i1;i++)if(i%3==0){g.beginPath();g.moveTo(i*SW,-i*SH-330);g.lineTo(i*SW,-i*SH);g.stroke()}g.globalAlpha=1;
  // personajes
  const p=phase(t),run=ss(C.corriendo-.3,C.corriendo+.1,t)*(1-ss(C.apenas-.35,C.apenas+.15,t)),tired=ss(C.apenas-.3,C.apenas+.35,t)*(1-ss(C.cuentan-.1,C.disciplina-.2,t));
  const HP=climb(p,{run,tired}),turn=ss(C.atras+.5,C.atras+.85,t)*(1-ss(C.sigues-.35,C.sigues-.05,t));HP.look=lerp(1,-1,turn);HP.lean-=.12*turn;HP.breath=.2*Math.sin(t*2.4)+.5*tired*Math.sin(t*5);
  // escalones
  const steps=()=>{for(let i=i0;i<=i1;i++){const x=i*SW-SW/2,y=-i*SH;const face=g.createLinearGradient(0,y,0,y+SH*2.4);face.addColorStop(0,mix([40,44,54],[74,44,50],dd));face.addColorStop(1,mix([13,14,19],[26,17,27],dd));g.fillStyle=face;g.fillRect(x-10,y,SW+12,SH*2.4);g.fillStyle=mix([13,14,19],[26,17,27],dd);g.fillRect(x-10,y+SH*2.4-1,SW+12,3200);
    g.fillStyle=mix([112,120,138],[255,196,140],dd);g.beginPath();g.moveTo(x-18,y+4);g.lineTo(x+4,y-15);g.lineTo(x+SW+4,y-15);g.lineTo(x+SW-14,y+4);g.fill();g.fillStyle=mix([168,178,200],[255,232,196],dd);g.fillRect(x-18,y+2,SW+4,4)}};
  steps();
  const J=figure(HP,TU);
  const gap=2.3+ss(C.disciplina,C.avanzar,t)*.0;
  if(t>C.avanzar-.7&&t<C.atras){[[PEREZA,2],[DUDA,1],[MIEDO,0]].forEach(([S,i])=>{const lag=2.4+i*2.1+(t-C.avanzar)*.55*(1+i*.25),P=climb(p-lag,{tired:.25+i*.2});P.alpha=.92;if(i==0){P.hF={x:185,y:-20+14*Math.sin(t*4)};P.oF=1}const j=figure(P,S);label(['MIEDO','DUDA','PEREZA'][i],j.head,t,C.avanzar-.05+i*.12,C.atras-.3,S.label)})}
  if(t>C.atras){const P=climb(p-15,{tired:.4});P.tilt=-.5;P.lean=-.05;P.hF={x:120,y:-130+10*Math.sin(t*3)};P.oF=1;const j=figure(P,MIEDO);label('MIEDO',j.head,t,C.ahi,C.sigues-.3,MIEDO.label)}
  label('TÚ',J.head,t,C.llueve+.3,C.corriendo-.4,'#ffb0a4');label('DISCIPLINA',J.head,t,C.disciplina+.25,C.avanzar-.15,'#ffd9a0');label('TÚ',J.head,t,C.sigues-.05,FIN-.5,'#fff0d6');
  glint(J.glint,(t-C.disciplina-1.1)/.6,1.2);glint(J.glint,(t-C.sigues-.7)/.7,1.4);
  screen();
  // nubes bajas, lluvia, líneas de velocidad
  if(low>0){tile(cDark,ox*2,oy*2+100,1.6,.5*low,.5)}
  const rain=(1-d)+.35*low;if(rain>0.02){g.lineCap='round';for(let i=0;i<150;i++){const z=.5+rnd(i)*1.2,sp=1900*z,x=((rnd(i+300)*1500-cam.x*.35*z-t*260*z)%1400+1400)%1400-160,y=((rnd(i+700)*2300+t*sp-cam.y*.35*z)%2300+2300)%2300-190;g.strokeStyle=`rgba(195,208,235,${.26*z*Math.min(1,rain)})`;g.lineWidth=1.7*z;g.beginPath();g.moveTo(x,y);g.lineTo(x-9*z,y+62*z);g.stroke()}}
  if(run>0){g.strokeStyle='#fff';for(let i=0;i<26;i++){const k=(rnd(i)+t*(2.2+rnd(i+9)))%1,x=lerp(1500,-700,k),y=rnd(i+40)*2300-200+k*600;g.globalAlpha=.16*run;g.lineWidth=2+3*rnd(i+3);g.beginPath();g.moveTo(x,y);g.lineTo(x+330,y-211);g.stroke()}g.globalAlpha=1}
  if(d>0&&low<1)for(let i=0;i<40;i++){const x=(rnd(i)*1300+t*30*(1+rnd(i+5)))%1200-60,y=((rnd(i+80)*2000-t*45*(1+rnd(i+2)))%2000+2000)%2000;g.fillStyle=`rgba(255,226,170,${.55*d*(1-low)*(.5+.5*Math.sin(t*2+i))})`;g.beginPath();g.arc(x,y,2+3*rnd(i+11),0,TAU);g.fill()}
  if(fl>0){g.fillStyle=`rgba(190,205,255,${.2*fl})`;g.fillRect(0,0,W,H)}
}

/* ---------- cámara: [x,y,zoom,rot]; en escalera, relativa al héroe ---------- */
const S=[
 [0,'T',[30,-640,2.1,.0],[0,-760,1.45,.0]],
 [C.miedo-.12,'T',[-590,-420,1.5,-.05],[-585,-430,1.65,-.025]],
 [C.duda-.12,'T',[590,-420,1.5,.05],[585,-430,1.65,.025]],
 [C.pereza-.12,'T',[-30,-500,2.0,-.02],[-20,-540,2.5,.0]],
 [C.mueves-.12,'T',[0,-470,.72,.0],[0,-430,.8,.02]],
 [C.debil-.1,'T',[20,-470,1.75,.03],[20,-490,1.95,.01]],
 [C.creyendo+.5,'T',[0,-1120,1.15,-.05],[0,-960,1.05,.02]],
 [C.creyendo+2.1,'T',[-20,-470,1.7,.02],[-20,-500,1.95,.0]],
 [C.cansas-.1,'T',[60,-330,1.2,-.03],[30,-400,1.45,-.01]],
 [C.respiras-.1,'T',[20,-520,2.1,.02],[20,-530,2.55,.0]],
 [C.cortas+.1,'T',[0,-430,1.35,.0],[0,-430,1.2,.0]],
 [SNAP-.1,'T',[0,-430,.74,-.04],[0,-420,.68,.01]],
 [C.aplaude-.12,'T',[190,-60,.8,.0],[260,-120,.66,.0]],
 [C.llueve-.1,'S',[330,-190,.52,.0],[520,-560,.42,-.02]],
 [C.subes-.1,'S',[40,-300,1.25,-.05],[60,-320,1.4,-.02]],
 [C.escalon-.1,'S',[55,-45,2.5,.0],[60,-50,2.7,.0]],
 [C.corriendo-.15,'S',[130,-300,1.0,.08],[90,-300,1.12,.04]],
 [C.apenas-.1,'S',[30,-280,1.5,-.03],[40,-290,1.75,.0]],
 [C.cuentan-.1,'S',[120,-240,.85,.03],[140,-260,.78,.0]],
 [C.disciplina-.1,'S',[30,-440,2.0,-.06],[30,-460,2.35,-.02]],
 [C.avanzar-.15,'S',[-430,-20,.7,.03],[-520,40,.62,.0]],
 [C.atras-.12,'S',[60,-420,1.15,.0],[20,-470,1.75,-.02]],
 [C.ahi-.1,'S',[-15*SW+120,15*SH-330,1.45,.05],[-15*SW+130,15*SH-340,1.2,.03]],
 [C.abajo+.1,'S',[-6*SW,6*SH-200,.62,.03],[-5.3*SW,5.3*SH-260,.5,.0]],
 [C.sigues-.15,'S',[60,-330,1.35,-.03],[230,-420,.58,.0]],
];
function shotCam(i,t){const s=S[i],t1=i+1<S.length?S[i+1][0]:FIN,k=clamp((t-s[0])/(t1-s[0])),e=i==S.length-1?io(k):1-Math.pow(1-k,1.8);const v=s[2].map((a,j)=>lerp(a,s[3][j],e));let c={x:v[0],y:v[1],z:v[2],r:v[3],sc:s[1]};
  if(s[1]=='S'){const p=phase(t),h=at(p);c.x+=h.x;c.y+=h.y}
  c.x+=5*noise(t*.7)/c.z;c.y+=5*noise(t*.6+40)/c.z;c.r+=.003*noise(t*.5+9);return c}
const WH=.19;
function camera(t){let i=0;while(i+1<S.length&&t>=S[i+1][0])i++;let c=shotCam(i,t);
  const near=j=>j>0&&Math.abs(t-S[j][0])<WH,j=near(i)?i:near(i+1<S.length?i+1:-1)?i+1:-1;
  if(j>0){const a=shotCam(j-1,t),b=shotCam(j,t),k=(t-S[j][0]+WH)/(2*WH);
    if(a.sc==b.sc){const e=io(k);c={x:lerp(a.x,b.x,e),y:lerp(a.y,b.y,e),z:Math.exp(lerp(Math.log(a.z),Math.log(b.z),e)),r:lerp(a.r,b.r,e),sc:a.sc}}
    else{const o=k<.5?Math.pow(k*2,3):-Math.pow((1-k)*2,3);c=k<.5?a:b;c.x+=o*1500/c.z}}
  const sh=t-SNAP;if(sh>0&&sh<.6){const a=(1-sh/.6)*20;c.x+=a*noise(t*30);c.y+=a*noise(t*30+7)}
  for(const b of BOLTS){const k=t-b;if(k>0&&k<.4){c.y+=(1-k/.4)*9*noise(t*28)/c.z}}
  return c}
const vig=(()=>{const c=new OffscreenCanvas(W,H),x=c.getContext('2d'),q=x.createRadialGradient(W/2,H*.47,420,W/2,H*.5,1230);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.72)');x.fillStyle=q;x.fillRect(0,0,W,H);return c})();
const grain=(()=>{const c=new OffscreenCanvas(270,480),x=c.getContext('2d'),d=x.createImageData(270,480);for(let i=0;i<d.data.length;i+=4){const v=rnd(i*.37)*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=9}x.putImageData(d,0,0);return c})();
function draw(t){
  const a=camera(t),b=camera(t+1/60),v=a.sc!=b.sc?999:Math.hypot(b.x-a.x,b.y-a.y)*a.z+Math.abs(Math.log(b.z/a.z))*700;
  const hs=(a.sc=='S'?(()=>{const h1=at(phase(t)),h2=at(phase(t+1/60));return Math.hypot(h2.x-h1.x,h2.y-h1.y)*a.z})():0);
  const n=Math.max(1,Math.min(12,Math.round((v-hs)/9)));
  for(let i=0;i<n;i++){const tt=t+(n>1?i/n/60*1.25:0),c=camera(tt);g=layer.getContext('2d');(c.sc=='T'?theatre:stairs)(tt,c);screen();drawLabels(c);main.globalAlpha=1/(i+1);main.drawImage(layer,0,0)}
  main.globalAlpha=1;main.drawImage(vig,0,0);main.save();const f=Math.floor(t*30);main.imageSmoothingEnabled=false;main.translate(-Math.floor(rnd(f)*200),-Math.floor(rnd(f+5)*200));main.drawImage(grain,0,0,1350,2400);main.restore();
  const fl=t-SNAP;if(fl>=0&&fl<.22){main.fillStyle=`rgba(255,240,215,${.6*(1-fl/.22)})`;main.fillRect(0,0,W,H)}
  const k=Math.max(1-ss(0,.4,t),ss(FIN-.9,FIN-.05,t));if(k>0){main.fillStyle=`rgba(0,0,0,${k})`;main.fillRect(0,0,W,H)}
}
window.shoot=(f,q=.94)=>{draw(f/30);return cv.toDataURL('image/jpeg',q).slice(23)};
