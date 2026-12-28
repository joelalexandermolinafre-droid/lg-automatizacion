const W=1080,H=1920,FY=1560,cv=document.getElementById('c'),g=cv.getContext('2d'),FONT='"Open Sans","Noto Sans",Inter';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),E=x=>1-Math.pow(1-cl(x),3),S=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k,back=x=>{x=cl(x);return 1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2)},rnd=(i,k=1)=>{const v=Math.sin(i*127.1*k+k*311.7)*43758.5453;return v-Math.floor(v)};
const mc=(a,b,k)=>a.map((v,i)=>Math.round(lerp(v,b[i],cl(k)))),rgb=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`,norm=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const YE='#FFD93B',COL={r:'#FF3B30',o:'#FFC93C',a:'#8FA8FF',b:'#FFFFFF',g:'#A9AFC0'};
// ----- tiempos (TIEMPOS=[[inicio,fin],...] por palabra si hay voz) -----
const words=[];let T0=.15;const L=GUION.map(s=>{const ws=s.split(' ').map(r=>{const w={r},i=words.length,R=window.TIEMPOS;if(R)[w.t,w.e]=R[i];else{w.t=T0;w.e=T0+.13+.052*r.length;T0=w.e+(/[.]$/.test(r)?.46:/[,:]$/.test(r)?.26:.02)}words.push(w);return w});return{ws,a:ws[0].t}});
L.forEach((l,i)=>l.b=i<L.length-1?L[i+1].a:l.ws.at(-1).e+2.2);window.DUR=L.at(-1).b;
const C=(i,q)=>L[i].ws.find(w=>norm(w.r)==norm(q)).t;
const groups=[];L.forEach(l=>{let c=[];l.ws.forEach((w,i)=>{c.push(w);if(c.length==3||/[.,:]$/.test(w.r)||i==l.ws.length-1){groups.push(c);c=[]}})});
groups.forEach((c,i)=>{c.a=c[0].t;c.b=i<groups.length-1?Math.min(groups[i+1][0].t,c.at(-1).e+.8):c.at(-1).e+1.6});
// ----- base -----
const F=(s,w=800)=>g.font=`${w} ${s}px ${FONT}`;
function T(s,x,y,size,{c='#fff',st=0,al='center',a=1,w=800,glow=0}={}){g.save();g.globalAlpha*=a;F(size,w);g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';if(glow){g.shadowColor=c;g.shadowBlur=glow}if(st){g.strokeStyle='#000';g.lineWidth=st;g.strokeText(s,x,y);g.shadowBlur=0}g.fillStyle=c;g.fillText(s,x,y);g.restore()}
const box=(x,y,w,h,r,c)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}};
function glow(x,y,r,c,a){const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,rgb(c,a));d.addColorStop(.5,rgb(c,a*.35));d.addColorStop(1,rgb(c,0));g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r)}
function vg(a,b,c){const d=g.createLinearGradient(0,0,0,H);d.addColorStop(0,a);d.addColorStop(.6,b);d.addColorStop(1,c||a);g.fillStyle=d;g.fillRect(-300,-300,W+600,H+600)}
function cam(s,cx,cy,f,dx=0,dy=0){g.save();g.translate(cx+dx,cy+dy);g.scale(s,s);g.translate(-cx,-cy);f();g.restore()}
function beam(x,c,a,top=200,w=300){const d=g.createLinearGradient(0,top,0,FY);d.addColorStop(0,rgb(c,0));d.addColorStop(.15,rgb(c,a));d.addColorStop(1,rgb(c,a*.25));g.fillStyle=d;[1,.88,.76].forEach(k=>{g.save();g.globalAlpha*=.42;g.beginPath();g.moveTo(x-70*k,top);g.lineTo(x+70*k,top);g.lineTo(x+w*k*1.2,FY+10);g.lineTo(x-w*k*1.2,FY+10);g.fill();g.restore()})}
function spot(x,c,a,rx=360){g.fillStyle=rgb(c,a);g.beginPath();g.ellipse(x,FY+12,rx,46,0,0,7);g.fill();g.strokeStyle=rgb(c,a*1.3);g.lineWidth=3;g.stroke()}
function rain(t,a=.35){g.lineWidth=2.5;for(let i=0;i<70;i++){const y=(rnd(i)*2300+t*(1300+500*rnd(i,2)))%2300-200,x=rnd(i,3)*1200-40;g.strokeStyle=`rgba(170,190,255,${a*rnd(i,4)})`;g.beginPath();g.moveTo(x,y);g.lineTo(x+7,y+75);g.stroke()}}
function embers(t,n=40,c=[255,190,60]){for(let i=0;i<n;i++){const p=(rnd(i)+t*(.12+.14*rnd(i,2)))%1,x=rnd(i,3)*W+30*Math.sin(t*2+i);glow(x,1750-p*1500,9+14*rnd(i,4),c,.7*Math.sin(p*3.14))}}
function burst(x,y,t,at,{c=[255,255,255],n=22,R=330,d=.45}={}){const p=(t-at)/d;if(p<=0||p>=1)return;glow(x,y,240*(1-p)+60,c,.8*(1-p));g.lineCap='round';for(let i=0;i<n;i++){const a=i/n*6.283+rnd(i),r=60+E(p)*R*(.5+.5*rnd(i,2)),l=110*(1-p);g.strokeStyle=rgb(c,1-p);g.lineWidth=9*(1-p)+1;g.beginPath();g.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.lineTo(x+Math.cos(a)*(r+l),y+Math.sin(a)*(r+l));g.stroke()}g.strokeStyle=rgb(c,.8*(1-p));g.lineWidth=8*(1-p);g.beginPath();g.arc(x,y,40+E(p)*R,0,7);g.stroke()}
function flash(t,at,a=.8,d=.3){const p=(t-at)/d;if(p>=0&&p<1){g.fillStyle=`rgba(255,250,235,${a*(1-p)*(1-p)})`;g.fillRect(0,0,W,H)}}
const shake=(t,at,A=24,d=.45)=>{const p=(t-at)/d;return p>0&&p<1?[Math.sin(t*90)*A*(1-p),Math.cos(t*77)*A*(1-p)]:[0,0]};
function bubble(s,x,y,t,at,{tail=1,size=52}={}){const p=(t-at)/.28;if(p<=0)return;g.save();g.translate(x,y);g.scale(back(p),back(p));F(size);const w=g.measureText(s).width+70,h=size*2;box(-w/2,-h/2,w,h,28,'#fff');g.beginPath();g.moveTo(tail*w*.25-22,h/2-4);g.lineTo(tail*w*.25+26,h/2-4);g.lineTo(tail*w*.25+tail*20,h/2+44);g.fill();T(s,0,3,size,{c:'#101010'});g.restore()}
// ----- muñeco: ángulos absolutos, 0=abajo, +=hacia delante; torso/cabeza 0=arriba -----
const P={
 parado:{t:0,h:0,af:[10,20],ab:[-10,4],lf:[7,3],lb:[-7,-11]},triste:{t:13,h:30,af:[12,18],ab:[2,10],lf:[6,0],lb:[-5,-10]},
 rodilla:{t:24,h:42,af:[30,14],ab:[14,38],lf:[86,2],lb:[4,-82]},espalda:{t:-86,h:-84,af:[-60,-80],ab:[-110,-96],lf:[72,96],lb:[88,90]},
 cae:{t:-48,h:-60,af:[60,95],ab:[-20,40],lf:[50,20],lb:[18,-4]},boca:{t:88,h:96,af:[100,78],ab:[70,90],lf:[-86,-90],lb:[-90,-88]},
 empuja:{t:62,h:44,af:[8,2],ab:[-6,6],lf:[14,-84],lb:[-2,-86]},sentado:{t:20,h:38,af:[36,66],ab:[28,58],lf:[84,4],lb:[80,-6]},
 guardia:{t:9,h:6,af:[42,152],ab:[24,140],lf:[24,4],lb:[-20,-34]},jab:{t:17,h:8,af:[86,90],ab:[20,146],lf:[32,2],lb:[-28,-44]},cruz:{t:24,h:10,af:[22,146],ab:[84,92],lf:[34,0],lb:[-32,-50]},
 golpeado:{t:-22,h:-38,af:[34,60],ab:[-20,24],lf:[26,-2],lb:[-8,-22]},victoria:{t:-4,h:-10,af:[160,176],ab:[-158,-174],lf:[14,6],lb:[-14,-10]},puno:{t:-3,h:-8,af:[168,178],ab:[-14,30],lf:[15,5],lb:[-15,-12]},
 aplaude:{t:4,h:-6,af:[70,112],ab:[58,100],lf:[7,3],lb:[-7,-9]},senala:{t:4,h:0,af:[82,86],ab:[-8,8],lf:[8,3],lb:[-8,-10]},cuenta:{t:22,h:26,af:[128,150],ab:[-20,10],lf:[20,0],lb:[-14,-28]}};
const mixP=(a,b,k)=>({t:lerp(a.t,b.t,k),h:lerp(a.h,b.h,k),...Object.fromEntries(['af','ab','lf','lb'].map(q=>[q,a[q].map((v,i)=>lerp(v,b[q][i],k))]))});
const seq=(t,list,d=.3)=>{let p=list[0][1];for(let i=1;i<list.length;i++){const k=(t-list[i][0])/(list[i][2]||d);if(k>0)p=mixP(p,list[i][1],k<1?S(k):1)}return p};
const walk=(t,s=6)=>{const a=Math.sin(t*s),b=Math.cos(t*s);return{t:6,h:4,af:[-28*a,-28*a+18],ab:[28*a,28*a+18],lf:[27*a,27*a-22*Math.max(0,b)],lb:[-27*a,-27*a-22*Math.max(0,-b)]}};
const D=Math.PI/180;
function cap(a,b,w,pal,li){let dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,nx=-dy/n,ny=dx/n;if(nx*li[0]+ny*li[1]<0){nx=-nx;ny=-ny}const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,h=w/2;g.lineCap='round';g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=w+7;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();const d=g.createLinearGradient(mx+nx*h,my+ny*h,mx-nx*h,my-ny*h);d.addColorStop(0,rgb(pal.rim));d.addColorStop(.1,rgb(pal.rim));d.addColorStop(.24,rgb(pal.mid));d.addColorStop(.6,rgb(pal.dk));d.addColorStop(.94,rgb(pal.dk));d.addColorStop(1,rgb(pal.mid));g.strokeStyle=d;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
function ball(x,y,r,pal,li){g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.arc(x,y,r+4,0,7);g.fill();g.fillStyle=rgb(pal.rim);g.beginPath();g.arc(x,y,r,0,7);g.fill();const d=g.createRadialGradient(x+li[0]*r*.5,y+li[1]*r*.5,r*.1,x,y,r);d.addColorStop(0,rgb(mc(pal.mid,pal.rim,.22)));d.addColorStop(.55,rgb(pal.mid));d.addColorStop(1,rgb(pal.dk));g.fillStyle=d;g.beginPath();g.arc(x-li[0]*r*.07,y-li[1]*r*.07,r*.94,0,7);g.fill()}
const PAL=(k,gr)=>gr?{rim:mc([176,184,208],[255,214,130],k*.8),mid:mc([98,103,122],[130,104,72],k*.7),dk:mc([54,57,72],[66,50,36],k*.7)}:{rim:mc([128,152,235],[255,205,75],k),mid:mc([34,40,68],[56,44,24],k),dk:[9,10,17]};
function man(x,y,s,p,{f=1,k=0,gray=0,glove=0,mood=-1,talk=0,li,a=1,t=0,lift=0,dust=0}={}){
 const pal=PAL(k,gray),dir=(o,q,l)=>[o[0]+f*Math.sin(q*D)*l,o[1]+Math.cos(q*D)*l],up=(o,q,l)=>[o[0]+f*Math.sin(q*D)*l,o[1]-Math.cos(q*D)*l];li=li||[-.6,-.8];const br=Math.sin(t*2.6+x)*1.2;
 const hip=[0,0],sh=up(hip,p.t+br,212),hd=up(sh,(p.t+p.h)/2,96),leg=q=>{const kn=dir(hip,q[0],158);return[kn,dir(kn,q[1],166)]},arm=q=>{const e=dir(up(sh,p.t,-14),q[0]+br,120);return[e,dir(e,q[1]+br*2,116)]};
 const lf=leg(p.lf),lb=leg(p.lb),af=arm(p.af),ab=arm(p.ab),low=Math.max(...lf.concat(lb).map(q=>q[1]+31),29,sh[1]+52,hd[1]+72,50);
 g.save();g.globalAlpha*=a;g.translate(x,y-lift);g.scale(s,s);g.translate(0,-low);const so=up(sh,p.t,-14);
 const hand=q=>{if(!glove)return;const c=glove==2?{rim:[150,190,255],mid:[42,74,170],dk:[16,28,84]}:{rim:[255,150,120],mid:[214,38,34],dk:[104,10,16]};const e=q[0],h=q[1],n=Math.hypot(h[0]-e[0],h[1]-e[1]);cap([h[0]-(h[0]-e[0])/n*34,h[1]-(h[1]-e[1])/n*34],[h[0]-(h[0]-e[0])/n*22,h[1]-(h[1]-e[1])/n*22],50,{rim:[255,255,255],mid:[215,215,215],dk:[130,130,130]},li);ball(h[0]+(h[0]-e[0])/n*14,h[1]+(h[1]-e[1])/n*14,44,c,li)};
 cap(so,ab[0],42,pal,li);cap(ab[0],ab[1],40,pal,li);hand(ab);cap(hip,lb[0],58,pal,li);cap(lb[0],lb[1],54,pal,li);
 cap(hip,lf[0],58,pal,li);cap(lf[0],lf[1],54,pal,li);cap(up(hip,p.t+br,8),up(sh,p.t,-34),98,pal,li);
 ball(...hd,72,pal,li);g.save();g.translate(...hd);g.rotate(f*p.h*D);g.scale(f,1);const bl=(t*.7+x*.013)%3.1<.1?.12:1;[[8,1],[46,.86]].forEach(([ex,w],i)=>{g.fillStyle='#fff';g.shadowColor=k>.5?'#FFE9A8':'#cfdcff';g.shadowBlur=gray?0:16;g.beginPath();g.ellipse(ex,-2,10*w,14*bl,0,0,7);g.fill();g.shadowBlur=0;g.strokeStyle=gray?'#e8eaf2':'#fff';g.lineWidth=5;g.lineCap='round';g.beginPath();const m=mood*(i?-1:1)*7;g.moveTo(ex-13*w,-28-m);g.lineTo(ex+13*w,-28+m);g.stroke()});
 if(talk){g.fillStyle='#d42a2a';g.beginPath();g.ellipse(34,32,13,4+9*Math.abs(Math.sin(t*13)),0,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}g.restore();
 cap(so,af[0],42,pal,li);cap(af[0],af[1],40,pal,li);hand(af);
 if(dust>0){for(let i=0;i<90;i++){const q=cl(dust*1.6-rnd(i)*.6);if(q<=0||q>=1)continue;g.fillStyle=rgb(pal.rim,1-q);const r=4+9*rnd(i,5);g.fillRect((rnd(i,2)-.5)*150+q*(120+260*rnd(i,3)),-320+rnd(i,4)*600-q*180,r,r)}}g.restore()}
// ----- escenarios -----
function crowd(y,k,t,{full=1,rows=3,jump=0}={}){for(let r=0;r<rows;r++)for(let i=0;i<11;i++){const id=r*20+i;if(rnd(id,7)>full)continue;const x=i*108+(r%2)*54-10,yy=y+r*74-(jump?Math.abs(Math.sin(t*7+id))*22*jump:0),pal=PAL(k,0);g.save();g.globalAlpha*=.55+.2*r;if(jump&&rnd(id,8)>.45){cap([x-34,yy+40],[x-46,yy-50],18,pal,[0,-1]);cap([x+34,yy+40],[x+46,yy-50],18,pal,[0,-1])}cap([x-20,yy+72],[x+20,yy+72],62,pal,[0,-1]);ball(x,yy,32,pal,[0,-1]);g.restore()}}
function ring(k,t,{full=1,jump=0,x=540,b=1}={}){vg(rgb(mc([3,4,12],[44,20,4],k)),rgb(mc([14,18,48],[196,104,22],k)),rgb(mc([5,6,16],[40,18,6],k)));glow(540,1080,760,mc([70,90,200],[255,190,60],k),.34+.3*k);crowd(1010,k,t,{full,jump});
 let d=g.createLinearGradient(0,1235,0,1330);d.addColorStop(0,'rgba(0,0,0,0)');d.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=d;g.fillRect(-300,1235,W+600,300);
 [[-10],[1090]].forEach(([px])=>cap([px,1180],[px,FY+20],46,{rim:mc([150,170,240],[255,220,120],k),mid:[120,24,30],dk:[50,8,14]},[0,-1]));
 [[1215,'#C7262B'],[1315,'#D9DCE8'],[1415,'#C7262B']].forEach(([y,c],i)=>{g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=19;const q=4*Math.sin(t*2+i);[0,1].forEach(z=>{g.beginPath();g.moveTo(-300,y);g.quadraticCurveTo(540,y+18+q,1380,y);g.stroke();g.strokeStyle=c;g.lineWidth=12})});
 d=g.createLinearGradient(0,FY-40,0,H);d.addColorStop(0,rgb(mc([32,40,82],[168,98,36],k)));d.addColorStop(.35,rgb(mc([14,17,40],[84,42,14],k)));d.addColorStop(1,'#030308');g.fillStyle=d;g.fillRect(-300,FY-40,W+600,700);
 beam(x,mc([120,150,255],[255,215,110],k),.42*b);spot(x,mc([90,115,220],[255,205,90],k),.3*b)}
function marcador(a,b,y,t,k=0){box(150,y,780,250,26,'#0b0c14');g.strokeStyle=k>.5?'#FFC93C':'#7f93d8';g.lineWidth=6;g.stroke();T('TÚ',330,y+58,46,{c:'#fff'});T('LA VIDA',750,y+58,46,{c:'#fff'});T(a,330,y+160,130,{c:k>.5?'#FFC93C':'#8FA8FF',glow:24});T(b,750,y+160,130,{c:'#FF3B30',glow:24});T('–',540,y+155,90,{c:'#666'})}
function cartel(s,t,at,y=1080){const p=(t-at)/.35,o=cl((t-C(2,'una'))/.3);if(p<=0||o>=1)return;const r=.25*Math.exp(-p*1.1)*Math.sin(p*7);g.save();g.translate(540,y-420);g.rotate(r);g.translate(0,lerp(-900,0,E(p))-1500*o*o);g.strokeStyle='#889';g.lineWidth=7;g.beginPath();g.moveTo(-250,-900);g.lineTo(-250,230);g.moveTo(250,-900);g.lineTo(250,230);g.stroke();box(-370,225,740,390,30,'#0d0e15');g.strokeStyle='#dfe4f5';g.lineWidth=8;g.stroke();for(let i=0;i<9;i++)box(-350+i*79,245,58,34,8,i%2?'#C7262B':'#fff');T(s,0,435,118,{st:0});box(-160,540,320,14,7,'#555b70');g.restore()}
// ----- textos -----
function subs(t){const c=groups.find(c=>t>=c.a-.03&&t<c.b);if(!c)return;const sz=52,sp=20,y=735;F(sz);const ws=c.map(w=>g.measureText(w.r.toUpperCase()).width);let x=540-(ws.reduce((a,b)=>a+b,0)+sp*(c.length-1))/2;const cur=c.reduce((q,w,i)=>t>=w.t-.03?i:q,0);
 c.forEach((w,i)=>{const s=w.r.toUpperCase(),cx=x+ws[i]/2;if(i==cur){const p=(t-w.t+.03)/.16,z=lerp(.8,1,back(p));g.save();g.translate(cx,y);g.rotate(-.025);g.scale(z,z);g.shadowColor=YE;g.shadowBlur=26;box(-ws[i]/2-17,-38,ws[i]+34,76,18,YE);g.shadowBlur=0;T(s,0,3,sz,{c:'#111'});g.restore()}else T(s,cx,y+3,sz,{c:i<cur?'#fff':'#a4a7b3',st:12});x+=ws[i]+sp})}
function titulo(t){const q=TITULOS.findLast(q=>t>=q[0]);if(!q||!q[1])return;const[at,s,c]=q;F(118);const m=g.measureText(s).width,z=Math.min(118,118*950/m),p=(t-at)/.25;g.save();g.translate(540,448);const k=lerp(1.15,1,E(p))*(1+.012*Math.sin(t*3));g.scale(k,k);T(s,0,0,z,{c:COL[c],st:26,glow:30,a:cl(p*2)});g.restore()}
const ESC=[];const esc=(i,j,f)=>ESC.push([L[i].a,L[j].b,f]);
window.draw=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.shadowBlur=0;g.fillStyle='#000';g.fillRect(0,0,W,H);
 const n=ESC.findIndex(e=>t<e[1]),e=ESC[n<0?ESC.length-1:n],u=t-e[0];g.save();const [dx,dy]=SHAKES.reduce((a,s)=>{const v=shake(t,s);return[a[0]+v[0],a[1]+v[1]]},[0,0]);cam(1.02+.012*Math.max(0,u),540,1150,()=>e[2](t,u),dx,dy);g.restore();
 const v=g.createRadialGradient(540,1060,560,540,1000,1250);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.82)');g.fillStyle=v;g.fillRect(0,0,W,H);const d=g.createLinearGradient(0,250,0,880);d.addColorStop(0,'rgba(0,0,0,.0)');d.addColorStop(.4,'rgba(0,0,0,.28)');d.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=d;g.fillRect(0,250,W,630);
 if(n>0&&u<.16){g.fillStyle=`rgba(0,0,0,${1-u/.16})`;g.fillRect(0,0,W,H)}FLASH.forEach(f=>flash(t,f));titulo(t);subs(t);const o=cl((t-DUR+.5)/.5);if(o>0){g.fillStyle=`rgba(0,0,0,${o})`;g.fillRect(0,0,W,H)}};
