// Escenas de "Un día más": túnel abandonado, un fósforo como única luz y la salida al campo.
const PW=112,BAY=760,DIA0=214;            // zancada, ancho de cada tramo, número del primer día pintado
const CANS={suit:'#2f3a44',suit2:'#222b33',skin:'#b9c3c9',tie:'#5f8296',rim:.35,label:'#a5d0e6'};
const AYUDA={suit:'#3a3128',suit2:'#2a231c',skin:'#f3e6d2',tie:'#e8a93a',rim:.6,label:'#ffd58a'};
/* ---- avance del héroe, en pasos ---- */
const kp=[[0,30]];{const a=(t,d)=>kp.push([t,kp[kp.length-1][1]+d]);
 a(C.mundo-.2,(C.mundo-.2)*.95);kp[1][1]=Math.round(kp[1][1]);a(C.paso+.95,0);a(C.paso+1.75,1);a(C.paso+2.15,0);a(C.paso+2.95,1);a(C.tunel-.2,0);
 a(C.mira+.1,Math.round((C.mira-C.tunel)*1.5));a(C.llegar-.1,0);a(C.pasomas,Math.round((C.pasomas-C.llegar)*1.6));a(C.pasomas+.85,1);a(C.diamas+.1,0);a(C.diamas+.95,1);a(FIN+1,(FIN-C.diamas)*2)}
function phase(t){for(let i=1;i<kp.length;i++)if(t<=kp[i][0]){const[a,b]=[kp[i-1],kp[i]],d=b[1]-a[1];let k=clamp((t-a[0])/(b[0]-a[0]));if(d<=1)k=io(k);return a[1]+d*k}return kp[kp.length-1][1]}
const HX=t=>phase(t)*PW,win=(a,b,t,f=.2)=>ss(a,a+f,t)*(1-ss(b-f,b,t));
const SALIDA=C.ver+.35;                    // momento en que sale del túnel
/* ---- ladrillo ---- */
const brick=(()=>{const c=new OffscreenCanvas(760,640),x=c.getContext('2d');x.fillStyle='#161d20';x.fillRect(0,0,760,640);for(let r=0;r<16;r++)for(let i=-1;i<10;i++){const s=rnd(((i+10)%10)*3.1+r*17.7),w=76,h=40;x.fillStyle=`rgb(${66+34*s},${78+34*s},${80+32*s})`;x.beginPath();x.roundRect(i*w+(r%2)*38+2,r*h+2,w-4,h-4,3);x.fill();if(s>.8){x.fillStyle='rgba(20,34,30,.35)';x.fillRect(i*w+(r%2)*38+2,r*h+2,w-4,h-4)}}return c})();
const dark=new OffscreenCanvas(W/2,H/2),dx=dark.getContext('2d');
/* oscuridad con huecos de luz: L=[x,y,radio,fuerza] en el mundo */
function shade(cam,amb,L,col='3,8,13'){dx.setTransform(1,0,0,1,0,0);dx.globalCompositeOperation='source-over';dx.clearRect(0,0,W/2,H/2);dx.fillStyle=`rgba(${col},${amb})`;dx.fillRect(0,0,W/2,H/2);dx.globalCompositeOperation='destination-out';
  for(const[x,y,r,s]of L){const p=toScreen({x,y},cam),R=r*cam.z/2;const q=dx.createRadialGradient(p.x/2,p.y/2,0,p.x/2,p.y/2,R);q.addColorStop(0,`rgba(0,0,0,${s})`);q.addColorStop(.35,`rgba(0,0,0,${s*.72})`);q.addColorStop(1,'rgba(0,0,0,0)');dx.fillStyle=q;dx.fillRect(p.x/2-R,p.y/2-R,2*R,2*R)}
  screen();g.drawImage(dark,0,0,W,H)}
function flame(p,t,k){if(k<=0)return;const f=1+.16*noise(t*13)+.08*noise(t*31);g.save();g.translate(p.x,p.y);g.strokeStyle='#b08a5a';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(12,-46);g.stroke();g.translate(12,-48);
  glow(0,-14,150*k*f,'255,150,60',.55*k);glow(0,-14,46*k,'255,225,160',.9*k);const sw=5*noise(t*5);
  for(const[c,s]of[['#ff8b2e',1],['#ffd066',.68],['#fff6dc',.36]]){const h=44*k*f*s,w=12*k*s;g.fillStyle=c;g.beginPath();g.moveTo(0,4);g.bezierCurveTo(w*1.5,-2,w,-h*.5,sw*s,-h);g.bezierCurveTo(-w,-h*.5,-w*1.5,-2,0,4);g.fill()}g.restore()}
/* ---- poses del héroe ---- */
function tiredWalk(p,ti){const P=walkPose(p,PW),c=Math.cos(p*Math.PI);P.hy=-284-6*(1-ti)+6*Math.cos((p%1)*TAU)-ti*2;P.lean=.05+.2*ti;P.tilt=.34*ti;P.hB={x:-8+c*(56-26*ti),y:194};P.hF={x:12-c*(56-26*ti),y:194};return P}
function hero(t){
  const p=phase(t),sinPeso=ss(C.respira+.35,C.respira+1.2,t),ti=1-sinPeso;
  const P=tiredWalk(p,ti*(1-.25*ss(C.caminaste,C.mira,t)));P.x=p*PW;P.y=0;P.breath=.25*Math.sin(t*2.2);
  const mano=win(-1,C.sonreir-.05,t)+win(C.mundo-.2,C.descansar-.15,t)+win(C.tunel-.15,FIN,t);
  if(mano>0){P.hF={x:lerp(P.hF.x,142,mano),y:lerp(P.hF.y,38+10*Math.sin(p*TAU),mano)}}
  const stand=k=>{P.fF={x:lerp(P.fF.x,26,k),y:lerp(P.fF.y,0,k),r:0};P.fB={x:lerp(P.fB.x,-30,k),y:lerp(P.fB.y,0,k),r:0}};
  // máscara: la sostiene frente a la cara
  const mk=win(C.sonreir-.1,C.bien+1.75,t,.3);if(t>C.sonreir-.3&&t<C.mundo-.15){P.hF={x:lerp(60,96,mk),y:lerp(180,-72,mk)};P.tilt*=1-.6*mk}
  // sentado / ayuda
  if(t>C.descansar-.13&&t<C.tunel-.13){const up=io(clamp((t-C.ayuda-.85)/.75)),b=Math.sin(t*2.4);P.hx=lerp(-60,0,up);P.hy=lerp(-168,-290,up);P.lean=lerp(.24+.03*b,.02,up);P.tilt=lerp(.34-.24*ss(C.ayuda,C.ayuda+.4,t),.02,up);P.fF={x:lerp(118,30,up),y:0};P.fB={x:lerp(70,-26,up),y:0};
    const re=ss(C.ayuda+.3,C.ayuda+.75,t);P.hF={x:lerp(118,205,re),y:lerp(116,-6,re)+up*50};P.hB={x:lerp(96,-14,up),y:lerp(128,196,up)};P.oF=re;P.breath=.35*b}
  // mirar atrás
  const tn=win(C.mira+.25,C.respira-.2,t,.35);P.look=lerp(1,-1,tn);if(t>C.mira&&t<C.llegar){stand(ss(C.mira+.1,C.mira+.5,t)*(1-ss(C.llegar-.3,C.llegar,t)));P.lean-=.1*tn;P.tilt-=.2*tn}
  const br=win(C.respira+.1,C.llegar,t,.5);P.breath+=br*1.5;P.tilt-=.22*br;P.lean-=.06*br;P.mk=mk;
  return P}
/* máscara sonriente */
function mask(j,t,mk){const fall=t-(C.bien+1.35);let x=j.head.x+12,y=j.head.y+2,r=0,a=1;if(fall<0){const k=ss(.0,1,mk);x=lerp(j.hF.x+10,x,k);y=lerp(j.hF.y,y,k);r=.12+(1-k)*.8}else{x+=60*fall;y+=1100*fall*fall-60*fall;r=.12+3.2*fall;a=1-ss(.5,.62,fall)}
  if(a<=0||mk<=0&&fall<0)return;g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(r);const cr=clamp((t-C.bien-.55)/.5);
  g.fillStyle='#fffaf0';g.beginPath();g.arc(0,0,63,0,TAU);g.fill();g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=3;g.stroke();g.strokeStyle='#17181b';g.lineCap='round';g.lineWidth=7;g.beginPath();g.arc(8,2,34,.25,Math.PI-.25);g.stroke();for(const e of[-12,28]){g.beginPath();g.arc(e,-14,9,Math.PI*1.1,Math.PI*1.9);g.stroke()}
  if(cr>0){g.strokeStyle='#2a2c30';g.lineWidth=3.5;const Z=[[-8,-62],[6,-38],[-10,-18],[8,4],[-4,26],[10,60]];for(const s of[1,-1]){g.beginPath();const n=cr*(Z.length-1);g.moveTo(...Z[0]);for(let i=1;i<=n;i++)g.lineTo(Z[i][0]*s+(s<0?8:0),Z[i][1]);g.stroke()}}g.restore()}
/* ---- túnel ---- */
function lampOn(i,t){ // lámparas de los tramos ya cruzados: se encienden en cadena al mirar atrás
  const hb=Math.floor((HX(C.mira+.3))/BAY),d=hb-i;const k=t-(C.cruzaste-.1+.2*(d+.2));if(d<0||k<0){const f=(i%5==2)?clamp(noise(t*9+i)*1.6-.5):0;return .28*f}return k<.25?(.4+.6*rnd(Math.floor(k*30)+i)):1}
function tunnel(t,cam){
  screen();g.fillStyle='#05090b';g.fillRect(0,0,W,H);useCam(cam);
  const vis=1150/cam.z,i0=Math.floor((cam.x-vis)/BAY)-1,i1=Math.ceil((cam.x+vis)/BAY)+1;const h=hero(t);
  const drawWorld=()=>{
    for(let i=i0;i<=i1;i++){const x=i*BAY;g.drawImage(brick,x,-1280,BAY+1,640);g.drawImage(brick,x,-640,BAY+1,640);
      // nicho en arco
      g.fillStyle='#0a1013';g.beginPath();g.moveTo(x+190,-60);g.lineTo(x+190,-560);g.arc(x+BAY/2+45,-560,235,Math.PI,0);g.lineTo(x+660,-60);g.fill();g.strokeStyle='#5c6b6e';g.lineWidth=22;g.beginPath();g.moveTo(x+190,-60);g.lineTo(x+190,-560);g.arc(x+BAY/2+45,-560,235,Math.PI,0);g.lineTo(x+660,-60);g.stroke();
      const q=g.createLinearGradient(0,-1300,0,-60);q.addColorStop(0,'rgba(2,5,7,.95)');q.addColorStop(.35,'rgba(2,5,7,.15)');q.addColorStop(1,'rgba(2,5,7,.3)');g.fillStyle=q;g.fillRect(x,-1300,BAY+1,1240);
      // pilar con el número de día
      const pg=g.createLinearGradient(x-55,0,x+75,0);pg.addColorStop(0,'#4d5c60');pg.addColorStop(.3,'#75868a');pg.addColorStop(1,'#26312f');g.fillStyle=pg;g.fillRect(x-55,-1300,130,1300);g.fillStyle='rgba(235,240,230,.85)';g.font='800 30px "JetBrains Mono"';g.textAlign='center';g.fillText('DÍA',x+10,-395);g.font='800 50px "JetBrains Mono"';g.fillText(DIA0+i,x+10,-345)}
    g.fillStyle='#2b3638';g.fillRect(cam.x-vis,-905,vis*2,22);g.fillStyle='#4a585b';g.fillRect(cam.x-vis,-860,vis*2,13);
    let f=g.createLinearGradient(0,-60,0,96);f.addColorStop(0,'#1c2426');f.addColorStop(1,'#434c4b');g.fillStyle=f;g.fillRect(cam.x-vis,-60,vis*2,156);
    for(let i=Math.floor((cam.x-vis)/92);i<(cam.x+vis)/92;i++){g.fillStyle='#2c2a26';g.fillRect(i*92,20,46,62)}
    for(const[y,w]of[[-26,7],[50,12]]){g.fillStyle='#879296';g.fillRect(cam.x-vis,y,vis*2,w);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(cam.x-vis,y,vis*2,2)}
  };
  drawWorld();
  const L=[],lamps=[];for(let i=i0;i<=i1;i++){const x=i*BAY+BAY/2+45,o=lampOn(i,t);g.strokeStyle='#11181a';g.lineWidth=5;g.beginPath();g.moveTo(x,-1300);g.lineTo(x,-800);g.stroke();g.fillStyle='#20292b';g.beginPath();g.moveTo(x-58,-760);g.lineTo(x-20,-806);g.lineTo(x+20,-806);g.lineTo(x+58,-760);g.fill();if(o>.02){lamps.push([x,o]);L.push([x,-560,760,.86*o]);L.push([x,-40,560,.7*o])}}
  const jj=[];
  // banco
  const bx=HX(C.descansar);if(t>C.descansar-.3&&t<C.tunel+.3){g.fillStyle='#3b2d21';g.fillRect(bx-190,-142,240,22);g.fillStyle='#241b14';g.fillRect(bx-172,-120,18,120);g.fillRect(bx+14,-120,18,120);g.fillStyle='rgba(255,220,170,.25)';g.fillRect(bx-190,-142,240,3)}
  // el mundo que no tiene que conquistar
  const gx=HX(C.mundo)+640,gk=win(C.mundo-.4,C.paso+.75,t,.02)*lerp(1,.1,io(clamp((t-C.paso+.1)/.7)));if(gk>0){const R=520*gk,y=-R+40;g.save();g.translate(gx,y);const q=g.createRadialGradient(-R*.4,-R*.4,R*.1,0,0,R);q.addColorStop(0,'#6fa7b5');q.addColorStop(.6,'#2d5563');q.addColorStop(1,'#0f2028');g.fillStyle=q;g.beginPath();g.arc(0,0,R,0,TAU);g.fill();g.clip();g.rotate(-t*.25);g.strokeStyle='rgba(225,240,240,.28)';g.lineWidth=3;for(let i=0;i<6;i++){g.beginPath();g.ellipse(0,0,R*Math.abs(Math.cos(i*Math.PI/6)),R,0,0,TAU);g.stroke();g.beginPath();g.moveTo(-R,(i-2.5)*R*.36);g.lineTo(R,(i-2.5)*R*.36);g.stroke()}
    g.fillStyle='rgba(150,178,120,.75)';for(let i=0;i<9;i++){g.beginPath();const a=rnd(i)*TAU,d=rnd(i+20)*R*.8;for(let k=0;k<9;k++){const b=k/9*TAU,r=R*(.13+.15*rnd(i*9+k));g.lineTo(Math.cos(a)*d+Math.cos(b)*r,Math.sin(a)*d+Math.sin(b)*r)}g.fill()}g.restore();L.push([gx-R*.4,y-R*.3,R*1.7,.6])}
  // los que quedaron atrás
  const mx=HX(C.mira+.3)-BAY*3+90,sitting=(x,S,f,o)=>figure({x,y:-4,flip:f,hx:-40,hy:-78,lean:.16+.03*Math.sin(t*2+o),tilt:.55,hF:{x:128,y:84},hB:{x:112,y:98},fF:{x:128,y:0},fB:{x:86,y:0}},S);
  if(t>C.mira){jj.push(['MIEDO',sitting(mx,MIEDO,false,0),C.miedo-.05,C.dudas-.05,MIEDO.label]);jj.push(['DUDA',sitting(mx+BAY,DUDA,true,1),C.dudas-.05,C.corazon-.1,DUDA.label])}
  // cansancio: va colgado de su espalda y al respirar se deshace
  const gone=ss(C.respira+.3,C.respira+1.3,t),vis2=1-gone,sit=t>C.descansar-.13&&t<C.tunel-.13;let jc=null;
  if(vis2>0&&!(sit)){const p=phase(t)-.5,W2=walkPose(p,PW),P={x:h.x-128-gone*150,y:0,hx:-26,hy:-262,lean:.46+.03*Math.sin(t*1.6),tilt:.42,fF:{x:W2.fF.x-40,y:W2.fF.y*.35,r:.1},fB:{x:W2.fB.x-60,y:W2.fB.y*.35,r:.15},hF:{x:120,y:18},hB:{x:128,y:40},tie:14+6*Math.sin(t*2),alpha:vis2};g.save();if(gone>0)g.globalAlpha=vis2;jc=figure(P,CANS);g.restore()}
  if(sit&&t<C.ayuda+.2){jc=figure({x:h.x-300,y:0,hx:0,hy:-262,lean:.5,tilt:.5,hF:{x:46,y:190},hB:{x:20,y:196},fF:{x:30,y:0},fB:{x:-26,y:0}},CANS)}
  if(gone>0&&gone<1)for(let i=0;i<46;i++){const k=clamp((t-C.respira-.3-rnd(i)*.35)/1.1);if(k<=0||k>=1)continue;g.fillStyle=`rgba(150,185,200,${.4*(1-k)})`;g.beginPath();g.arc(h.x-190+rnd(i+9)*190-150*k,-90-rnd(i+4)*430-190*k+20*noise(t*3+i),8+26*k*rnd(i+2),0,TAU);g.fill()}
  let ja=null;if(t>C.ayuda-.3&&t<C.tunel-.1){const k=out((t-C.ayuda+.15)/.5),up=io(clamp((t-C.ayuda-.85)/.75));ja=figure({x:h.x+lerp(620,372,k),y:0,flip:true,hx:0,hy:-286,lean:.16-.14*up,tilt:.1,hF:{x:lerp(120,168,k),y:lerp(120,20,k)-up*10},hB:{x:-14,y:198},oF:1,fF:{x:44,y:0},fB:{x:-40,y:0}},AYUDA);L.push([ja.head.x,-420,640,.8])}
  const J=figure(h,TU);if(t>C.sonreir-.1&&t<C.mundo)mask(J,t,h.mk);
  // corazón
  const hk=win(C.corazon-.05,C.pero+1.2,t,.25);if(hk>0){const b=Math.pow(Math.max(0,Math.sin(t*5.2)),6),x=J.sh.x+14,y=J.sh.y+62,s=(1+.22*b)*.95;glow(x,y,170*(1+.4*b),'255,60,50',.75*hk);g.save();g.globalAlpha*=hk;g.translate(x,y);g.scale(s,s);g.fillStyle='#ff5a4a';g.beginPath();g.moveTo(0,24);g.bezierCurveTo(-46,-8,-24,-38,0,-14);g.bezierCurveTo(24,-38,46,-8,0,24);g.fill();g.restore();L.push([x,y,520,.7*hk])}
  // fósforo
  let fk=(t<C.sonreir-.05?ss(.35,.8,t):t>C.mundo-.2&&t<C.descansar-.13?.75+.5*ss(C.paso,C.paso+.6,t):t>C.tunel-.15?1:0)*(.94+.06*noise(t*8));const fp={x:J.hF.x+16,y:J.hF.y-6};
  if(fk>0)L.push([fp.x,fp.y-60,(640+34*noise(t*7))*fk,.97],[h.x-40,-260,520*fk,.55]);else L.push([h.x+20,-360,sit?760:640,.88]);
  // resplandor de la salida
  const ex=ss(C.llegar,SALIDA,t),X=HX(SALIDA)+260;if(ex>0){L.push([X,-420,2300*ex+300,.98])}
  // charco con reflejo
  g.save();g.beginPath();g.rect(cam.x-vis,96,vis*2,2200);g.clip();g.fillStyle='#0b1417';g.fillRect(cam.x-vis,96,vis*2,2200);g.save();g.translate(0,192);g.scale(1,-1);g.globalAlpha=.34;
  for(let i=i0;i<=i1;i++){const pg=i*BAY;g.fillStyle='#5d6d70';g.fillRect(pg-55,-1300,130,1300)}g.fillStyle='#1b2426';g.fillRect(cam.x-vis,-1,vis*2,98);if(vis2>0&&jc&&!sit){g.fillStyle='#2f3a44'}figure({...h,alpha:1},TU);g.restore();
  const streak=(x,n,w,col,a)=>{for(let i=0;i<n;i++){const y=106+i*19+3*Math.sin(t*2+i),k=1-i/n,ww=w*(.35+.65*rnd(i*3+x*.01))*(.8+.4*i/n);g.fillStyle=`rgba(${col},${a*k*(.55+.45*noise(t*2.2+i*1.7))})`;g.beginPath();g.ellipse(x+9*noise(t*1.3+i*.6),y,ww,5.5,0,0,TAU);g.fill()}};
  for(const[x,o]of lamps){streak(x,34,74,'255,205,130',.6*o);L.push([x,330,420,.6*o])}
  if(fk>0){streak(fp.x,24,44,'255,165,80',.75*fk);L.push([fp.x,330,560*fk,.62])}
  for(let i=0;i<46;i++){const y=112+Math.pow(rnd(i),1.6)*900,x=cam.x+((rnd(i+60)*2*vis+t*18*(i%2?1:-1)-cam.x*.25)%(2*vis)+2*vis)%(2*vis)-vis;g.fillStyle=`rgba(190,225,230,${.05+.09*rnd(i+3)})`;g.fillRect(x,y,60+190*rnd(i+8),2.5+3*rnd(i+5))}
  for(let i=0;i<5;i++){const T=1.7+rnd(i)*1.4,k=((t+rnd(i+7)*3)%T)/T,x=cam.x+(rnd(i+Math.floor((t+rnd(i+7)*3)/T)*3)-.5)*vis*1.4;g.strokeStyle=`rgba(205,235,240,${.4*(1-k)})`;g.lineWidth=3;g.beginPath();g.ellipse(x,210+i*70,130*k,20*k,0,0,TAU);g.stroke()}g.restore();
  g.fillStyle='#69767a';g.fillRect(cam.x-vis,92,vis*2,7);
  shade(cam,.85-.1*ss(C.cruzaste,C.pero,t)-.25*ex,L);useCam(cam);
  for(const[x,o]of lamps){glow(x,-750,300,'255,190,110',.6*o);g.save();g.globalCompositeOperation='screen';const q=g.createLinearGradient(0,-760,0,60);q.addColorStop(0,`rgba(255,196,120,${.36*o})`);q.addColorStop(1,'rgba(255,196,120,0)');g.fillStyle=q;g.beginPath();g.moveTo(x-52,-760);g.lineTo(x+52,-760);g.lineTo(x+330,60);g.lineTo(x-330,60);g.fill();g.restore();g.fillStyle=`rgba(255,240,205,${o})`;g.beginPath();g.ellipse(x,-758,44,12,0,0,TAU);g.fill()}
  if(fk>0)flame(fp,t,fk);
  if(ex>0){glow(X,-420,1900*ex+200,'255,226,170',.95*ex);glow(X,-420,760*ex,'255,250,232',.95*ex)}
  if(ja)glow(ja.head.x,-380,520,'255,190,100',.28);
  // polvo a la luz
  for(let i=0;i<34;i++){const x=cam.x+((rnd(i)*2*vis+t*14-cam.x*.2)%(2*vis)+2*vis)%(2*vis)-vis,y=-90-rnd(i+30)*900+14*noise(t*.5+i);const d=Math.hypot(x-fp.x,y-fp.y),a=Math.max(fk*clamp(1-d/520),ex*.5);if(a>.02){g.fillStyle=`rgba(255,215,160,${.55*a})`;g.beginPath();g.arc(x,y,2.4+2*rnd(i+2),0,TAU);g.fill()}}
  label('TÚ',J.head,t,1.0,C.intentar-.15,'#ffb0a4');if(jc){label('CANSANCIO',{x:jc.head.x-30,y:jc.head.y},t,C.intentar-.05,C.sonreir-.1,CANS.label);label('CANSANCIO',{x:jc.head.x-30,y:jc.head.y},t,C.respira+.05,C.respira+.75,CANS.label)}
  label('ESTOY BIEN',J.head,t,C.bien+.35,C.bien+1.4,'#fff3d8');if(ja)label('AYUDA',ja.head,t,C.ayuda+.15,C.tunel-.2,AYUDA.label);for(const[n,j,a,b,c]of jj)label(n,j.head,t,a,b,c);
  label('TÚ',J.head,t,C.seguir,C.pasomas-.15,'#ffd9a0');glint(J.glint,(t-C.respira-.75)/.6,1.2);glint(J.glint,(t-C.seguir-.8)/.6,1);
}
/* ---- túnel visto de frente: arcos que no terminan ---- */
function depth(t,cam){
  screen();g.fillStyle='#020507';g.fillRect(0,0,W,H);g.save();g.translate(W/2,H/2);g.rotate(cam.r);g.scale(cam.z,cam.z);
  const v=(t-C.tunel)*1.25,fr=v%1,n0=Math.floor(v);glow(0,-10,70,'255,240,205',.9);
  for(let i=15;i>=0;i--){const z=i+1-fr,s=1.9/z,R=430*s,y=-10,near=clamp(1-z/15),id=i+n0;const c=18+62*Math.pow(near,1.5),li=.55+.45*Math.pow(near,3);
    g.fillStyle=`rgb(${c*.72*li},${c*.95*li},${c*1.02*li})`;const hh=520*s,ro=R*2.6;
    const arch=(r,h)=>{g.moveTo(-r,h);g.lineTo(-r,y-60*s);g.arc(0,y-60*s,r,Math.PI,0);g.lineTo(r,h);g.closePath()};
    g.beginPath();arch(ro,hh*3);arch(R,hh);g.fill('evenodd');g.strokeStyle=`rgba(170,205,210,${.05+.4*near})`;g.lineWidth=Math.max(1,9*s);g.beginPath();arch(R,hh);g.stroke();
    if(id%2==0){g.fillStyle=`rgba(230,240,235,${.75*near})`;g.font=`800 ${46*s}px "JetBrains Mono"`;g.textAlign='center';g.fillText('DÍA '+(DIA0+6+id),0,y-R-92*s)}}
  g.strokeStyle='rgba(150,180,185,.5)';for(const x of[-1,1]){const q=g.createLinearGradient(0,40,0,1100);q.addColorStop(0,'rgba(150,180,185,0)');q.addColorStop(.4,'rgba(170,200,205,.55)');q.addColorStop(1,'rgba(200,225,228,.8)');g.fillStyle=q;g.beginPath();g.moveTo(x*3,40);g.lineTo(x*4,40);g.lineTo(x*330,1300);g.lineTo(x*290,1300);g.fill()}
  const p=phase(t),P=tiredWalk(p,1);P.x=0;P.y=0;P.hF={x:142,y:40};g.translate(-10,560);g.scale(.62,.62);g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.ellipse(0,6,190,22,0,0,TAU);g.fill();glow(150,-430,760,'255,150,70',.42);
  const Q={...walkPose(p-.5,PW),x:-128,hx:-26,hy:-262,lean:.48,tilt:.42,hF:{x:120,y:18},hB:{x:128,y:40}};figure(Q,CANS);const J=figure(P,TU);flame({x:J.hF.x+16,y:J.hF.y-6},t,1);g.restore()}
/* ---- salida: campo al amanecer ---- */
const cW=tint('#ffffff'),cO=tint('#ffd9a8');
function field(t,cam){
  screen();const k=t-SALIDA;const q=g.createLinearGradient(0,0,0,H*.75);q.addColorStop(0,'#3f86ad');q.addColorStop(.42,'#8fc0c9');q.addColorStop(.72,'#f6cf98');q.addColorStop(1,'#ffc983');g.fillStyle=q;g.fillRect(0,0,W,H);
  const hz=toScreen({x:cam.x,y:-150},cam).y,sx=760-(cam.x-400)*.04,sy=hz-250;glow(sx,sy,900,'255,205,120',.5);glow(sx,sy,260,'255,240,190',.8);g.fillStyle='#fffbe9';g.beginPath();g.arc(sx,sy,84,0,TAU);g.fill();
  tile(cW,cam.x*.08+t*16+200,-hz*.3,1.7,.75,.36);tile(cO,cam.x*.12+t*24+700,-hz*.2+140,1.3,.5,.26);
  g.save();g.globalCompositeOperation='screen';g.translate(sx,sy);for(let i=0;i<12;i++){g.rotate(TAU/12);g.fillStyle=`rgba(255,235,180,${.07+.03*noise(t*.6+i*3)})`;g.beginPath();g.moveTo(0,0);g.lineTo(1700,-110);g.lineTo(1700,110);g.fill()}g.restore();
  for(const[a,c,p,o]of[[120,'#7fa9a6',.15,0],[80,'#6d9476',.3,9],[52,'#8b9a58',.5,21]]){g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=30){const u=(x+cam.x*p*cam.z)/300+o;g.lineTo(x,hz+30-a*cam.z*(1.2+.8*Math.sin(u)+.35*Math.sin(u*2.3)))}g.lineTo(W,H);g.fill()}
  useCam(cam);const vis=1200/cam.z;let f=g.createLinearGradient(0,-170,0,900);f.addColorStop(0,'#e9b455');f.addColorStop(.25,'#c98f38');f.addColorStop(1,'#5a3a17');g.fillStyle=f;g.fillRect(cam.x-vis,-170,vis*2,3000);
  const row=(y,h,c,n,s)=>{g.strokeStyle=c;g.lineCap='round';const st=vis*2/n,a=Math.floor((cam.x-vis)/st);for(let i=a;i<a+n+1;i++){const x=(i+rnd(i+y)*.8)*st,w=26*Math.sin(t*2+x*.004+y)+10*noise(t*1.5+i);g.lineWidth=s;const H1=h*(.75+.5*rnd(i*3+y));g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w*.3,y-H1*.6,x+w,y-H1);g.stroke();g.lineWidth=s*2.3;g.beginPath();g.moveTo(x+w*.82,y-H1*.86);g.lineTo(x+w,y-H1);g.stroke()}};
  row(-120,90,'#f3c871',150,3);row(-60,110,'#e6b153',130,3.5);
  g.fillStyle='#d8bd8d';g.fillRect(cam.x-vis,-34,vis*2,74);
  // boca del túnel, a la izquierda
  g.fillStyle='#6f7d52';g.beginPath();g.moveTo(-1900,40);g.lineTo(-1900,-900);g.quadraticCurveTo(-900,-1150,-330,-620);g.quadraticCurveTo(-190,-420,-120,40);g.fill();g.fillStyle='#8a8f86';g.beginPath();g.moveTo(-760,40);g.lineTo(-760,-420);g.arc(-520,-420,240,Math.PI,0);g.lineTo(-280,40);g.fill();g.fillStyle='#0b1113';g.beginPath();g.moveTo(-715,40);g.lineTo(-715,-420);g.arc(-520,-420,195,Math.PI,0);g.lineTo(-325,40);g.fill();
  const p=phase(t),P=walkPose(p,PW),st=ss(2.6,3.2,k);P.x=fieldX(t);P.lean=.0;P.tilt=-.1;P.breath=.5+.5*Math.sin(t*1.8);const J=figure(P,TU);
  g.save();g.globalCompositeOperation='screen';g.restore();
  row(70,120,'#d59a3d',90,5);row(150,170,'#b97f2e',70,7);row(270,230,'#9a6524',60,10);row(430,280,'#84531c',52,13);row(640,330,'#6d4216',44,16);row(900,380,'#53300f',36,20);
  for(let i=0;i<7;i++){const x=cam.x-500+i*70+k*120+40*rnd(i),y=-1050-90*rnd(i+4)-k*30,w=16*Math.sin(t*9+i*2);g.strokeStyle='rgba(40,50,60,.75)';g.lineWidth=5;g.beginPath();g.moveTo(x-28,y-w);g.quadraticCurveTo(x-10,y-6,x,y);g.quadraticCurveTo(x+10,y-6,x+28,y-w);g.stroke()}
  for(let i=0;i<40;i++){const x=cam.x+((rnd(i)*2*vis+t*60)%(2*vis))-vis,y=-40-rnd(i+8)*900+30*noise(t*.7+i);g.fillStyle=`rgba(255,244,205,${.4+.4*Math.sin(t*3+i)})`;g.beginPath();g.arc(x,y,3+3*rnd(i+3),0,TAU);g.fill()}
  label('TÚ',J.head,t,SALIDA+.9,FIN-1,'#fffdf2');glint(J.glint,(k-1.5)/.8,1.5);
  screen();const w=1-ss(0,.75,k);if(w>0){g.fillStyle=`rgba(255,250,232,${w})`;g.fillRect(0,0,W,H)}}
const fieldX=t=>-420+(phase(t)-phase(SALIDA))*PW;
/* ---- cámara: H relativo al héroe, P frontal, E campo ---- */
const S=[
 [0,'H',[60,-250,.62,.0],[120,-330,.95,.0]],
 [C.cansado+1.45,'H',[40,-420,1.75,.02],[20,-440,2.0,.0]],
 [C.intentar-.1,'H',[-110,-330,1.2,-.05],[-90,-360,1.35,-.02]],
 [C.sonreir-.1,'H',[50,-520,2.2,.03],[40,-520,2.45,.0]],
 [C.bien+1.3,'H',[40,-420,1.6,-.03],[60,-300,1.45,.01]],
 [C.mundo-.12,'H',[330,-330,.62,.0],[380,-420,.7,.02]],
 [C.paso-.1,'H',[180,-330,1.15,.03],[150,-330,1.3,.0]],
 [C.paso+.85,'H',[60,-60,2.2,.0],[70,-80,2.45,-.02]],
 [C.descansar-.12,'H',[-20,-250,1.45,-.03],[0,-270,1.6,.0]],
 [C.ayuda-.05,'H',[150,-320,1.3,.02],[170,-330,1.45,.0]],
 [C.tunel-.12,'P',[0,0,1.0,-.05],[0,0,1.18,.05]],
 [C.caminaste-.1,'H',[200,-260,.72,.0],[-60,-300,.82,.02]],
 [C.mira-.08,'H',[20,-480,1.9,-.02],[0,-500,2.2,.0]],
 [C.cruzaste-.12,'H',[-150,-420,.95,.0],[-BAY*2.6,-430,.6,.02]],
 [C.miedo-.1,'H',[-BAY*3+130,-230,1.45,-.04],[-BAY*3+120,-240,1.55,-.02]],
 [C.dudas-.08,'H',[-BAY*2+60,-230,1.45,.04],[-BAY*2+70,-240,1.55,.02]],
 [C.corazon-.08,'H',[30,-440,1.9,.0],[24,-420,2.5,.0]],
 [C.pero-.1,'H',[-330,-330,.68,.0],[-240,-350,.62,-.02]],
 [C.respira-.1,'H',[-40,-430,1.6,.03],[-10,-470,1.95,.0]],
 [C.llegar-.1,'H',[160,-300,1.05,-.03],[200,-300,.9,.0]],
 [C.seguir-.1,'H',[60,-430,1.7,.04],[60,-440,1.9,.0]],
 [C.pasomas-.1,'H',[60,-40,2.2,.0],[70,-50,2.35,.0]],
 [C.diamas-.08,'H',[90,-250,1.35,-.03],[90,-260,1.45,.0]],
 [C.menos-.1,'H',[260,-330,.8,.0],[330,-360,1.0,.0]],
 [SALIDA,'E',[-330,-420,1.35,.0],[460,-500,.62,.0]],
];
function shotCam(i,t){const s=S[i],t1=i+1<S.length?S[i+1][0]:FIN,k=clamp((t-s[0])/(t1-s[0])),e=i==S.length-1?ss(0,1,Math.pow(k,.8)):s[0]==C.cruzaste-.12?io(k):1-Math.pow(1-k,1.8);const v=s[2].map((a,j)=>lerp(a,s[3][j],e));let c={x:v[0],y:v[1],z:v[2],r:v[3],sc:s[1]};
  if(s[1]=='H')c.x+=HX(t);c.x+=5*noise(t*.7)/c.z;c.y+=5*noise(t*.6+40)/c.z;c.r+=.003*noise(t*.5+9);return c}
const WH=.17;
function camera(t){let i=0;while(i+1<S.length&&t>=S[i+1][0])i++;let c=shotCam(i,t);
  const near=j=>j>0&&j<S.length-1&&Math.abs(t-S[j][0])<WH,j=near(i)?i:near(i+1)?i+1:-1;
  if(j>0){const a=shotCam(j-1,t),b=shotCam(j,t),k=(t-S[j][0]+WH)/(2*WH);
    if(a.sc==b.sc){const e=io(k);c={x:lerp(a.x,b.x,e),y:lerp(a.y,b.y,e),z:Math.exp(lerp(Math.log(a.z),Math.log(b.z),e)),r:lerp(a.r,b.r,e),sc:a.sc}}
    else{const o=k<.5?Math.pow(k*2,3):Math.pow((1-k)*2,3);c=k<.5?a:b;c.z*=1+o*1.6}}
  return c}
function draw(t){
  const a=camera(t),b=camera(t+1/60),v=a.sc!=b.sc?0:Math.hypot(b.x-a.x,b.y-a.y)*a.z+Math.abs(Math.log(b.z/a.z))*700,hs=a.sc=='H'?(HX(t+1/60)-HX(t))*a.z:0;
  const n=Math.max(1,Math.min(10,Math.round((v-hs)/10)));
  for(let i=0;i<n;i++){const tt=t+(n>1?i/n/60*1.25:0),c=camera(tt);g=layer.getContext('2d');(c.sc=='H'?tunnel:c.sc=='P'?depth:field)(tt,c);screen();drawLabels(c);main.globalAlpha=1/(i+1);main.drawImage(layer,0,0)}
  main.globalAlpha=1;main.globalAlpha=t>SALIDA?.45:1;main.drawImage(vig,0,0);main.globalAlpha=1;main.save();const f=Math.floor(t*30);main.imageSmoothingEnabled=false;main.translate(-Math.floor(rnd(f)*200),-Math.floor(rnd(f+5)*200));main.drawImage(grain,0,0,1350,2400);main.restore();
  const wh=ss(SALIDA-.45,SALIDA,t)*(t<SALIDA?1:0);if(wh>0){main.fillStyle=`rgba(255,250,232,${wh})`;main.fillRect(0,0,W,H)}
  const k=Math.max(1-ss(0,.35,t),ss(FIN-.9,FIN-.05,t));if(k>0){main.fillStyle=`rgba(0,0,0,${k})`;main.fillRect(0,0,W,H)}
}
window.shoot=(f,q=.94)=>{draw(f/30);return cv.toDataURL('image/jpeg',q).slice(23)};
