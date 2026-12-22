// Escenas de "Hilos". El personaje y los efectos están en ../comun/personaje.js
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
const cDark=tint('#0a0d15'),cLight=tint('#5b6479'),cGold=tint('#ffca8e'),cPink=tint('#c06a72');
const BOLTS=[C.llueve-.02,C.llueve+2.1,C.apenas+.1,C.disciplina+.05,C.avanzar+1.2];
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
