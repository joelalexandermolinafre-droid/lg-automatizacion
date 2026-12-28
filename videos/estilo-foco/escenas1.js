const c1=cue('noticia'),s2=cue('llevas'),s2b=cue('mientras')-.25,s3=cue('hay'),s4=cue('no',2),s5=cue('hoy',2),s6=cue('pero',2),s7=cue('sigueme');
window.ESCENAS=t=>{
 scene(t,-.3,s2-.1,t=>{const k=E((t-c1)/.5);floor(1);beam(W/2,k);man(W/2,FLOOR,lerp(.8,1,E(t/.4)),k);
  if(k<1)grp(1-k,()=>{txt('AYUDA EN CAMINO',W/2,650,34,{ls:6,c:'#aaa',a:cl((t-.4)/.3)});txt('0',W/2,760,150,{glow:26,a:cl((t-.55)/.3)})});
  pill('LA MEJOR NOTICIA',720,t,c1+.1);sparks(W/2,1290,t,c1)});
 scene(t,s2,s2b,t=>card('ESTÁS ESPERANDO',[['EL MOMENTO PERFECTO',cue('perfecto')],['TENER DINERO',cue('dinero')],['QUE CREAN EN TI',cue('ti')]],t,{strike:true}));
 scene(t,s2b+.15,s3-.1,t=>{const e=cue('espera');floor(1);beam(W/2,0,{a:lerp(1,.45,E((t-e)/.5)),top:900});man(W/2,FLOOR,1,0,{dim:lerp(1,.5,E((t-e)/.5))});icon(7,W/2,760,t,s2b+.25,'');pill('EL TIEMPO NO ESPERA',980,t,e)});
 scene(t,s3,s4-.1,t=>{const h=cue('hoy'),an=cue('igual'),ir=cue('irreconocible'),k=E((t-ir)/.5),d=E((t-an)/.5);floor(1);
  [[325,0,s3+.1],[755,k,s3+.35]].forEach(([x,kk,at],i)=>{const p=(t-at)/.4;if(p<=0)return;const dim=i?1:lerp(1,.42,d);grp(cl(p),()=>{beam(x,kk,{s:.85,a:dim,top:800});man(x,FLOOR,.9*back(p)*(i?1+.12*k:1),kk,{dim})})});
  txt('MAÑANA',325,FLOOR+50,30,{ls:6,c:'#aaa',a:cl((t-cue('dice'))/.3)});txt('HOY',755,FLOOR+50,30,{ls:6,c:k>.5?GOLD:'#aaa',a:cl((t-h)/.3)});
  if(t<an)bubble('MAÑANA EMPIEZO',300,960,t,cue('mañana'));else bubble('SIGUE IGUAL',325,960,t,an);
  if(t<ir)bubble('EMPIEZA HOY',755,960,t,h,'#fff',.03);else bubble('IRRECONOCIBLE',770,960,t,ir,GOLD,.03);
  pill('1 AÑO DESPUÉS',700,t,cue('año'),{gold:false});sparks(755,1280,t,ir)});
 scene(t,s4,s5-.1,t=>{const m=cue('motivacion'),n=cue('necesitas',2);if(t<n)grp(1,()=>card('NO NECESITAS',[['MOTIVACIÓN',m]],t,{strike:true}));else{const p=E((t-n)/.35);grp(p,()=>card('LO QUE SÍ NECESITAS',[['LEVANTARTE TEMPRANO',cue('temprano')],['APAGAR EL CELULAR',cue('celular')],['CUMPLIR LO QUE PROMETISTE',cue('prometiste')]],t,{gold:true}),{s:lerp(.94,1,p),cy:750});pill('AUNQUE NADIE APLAUDA',1060,t,cue('aplauda')-.2,{gold:false})}});
 scene(t,s5,s6-.1,t=>{const l=cue('loco'),m=cue('mañana',2),k=E((t-m)/.6);floor(1);if(k>0)beam(W/2,k,{a:k,top:850});
  for(let i=0;i<9;i++){if(i==4)continue;const x=W/2+(i-4)*108,p=(t-s5-i*.06)/.35;if(p>0)man(x,FLOOR-40+(i%2)*62,.52*back(p),0,{dim:lerp(.85,.35,k),glow:12})}
  man(W/2,FLOOR+4,.6*back((t-s5-.2)/.35||0)*(1+.4*k),k);
  if(t<m)pill('HOY: «ESTÁS LOCO»',700,t,l-.1,{gold:false});else pill('MAÑANA: «QUÉ SUERTE»',700,t,cue('suerte')-.35)});
 scene(t,s6,s7-.15,t=>{const z=cue('salvaste'),u=cue('tu',4),k=E((t-u)/.5),d=(t>z?0:.35*E((t-cue('nadie',3))/.4));floor(1);beam(W/2,k,{a:1-d});ticks(W/2,1370,t,z,k>.5?GOLD:'#fff');man(W/2,FLOOR,1+.14*E((t-z)/.4),k,{dim:1-d});txt('TÚ',W/2,1165-20*k,34,{ls:6,a:cl((t-s6-.2)/.3)});pill('TE SALVASTE TÚ',800,t,u);burst(W/2,1300,t,u);sparks(W/2,1280,t,u,40)});
 flash(t,0,.28);[c1,cue('irreconocible'),cue('tu',4)].forEach(x=>flash(t,x));flash(t,cue('espera'),.1);
 // cierre
 const e=s7+.45,p=(t-e)/.5;if(p>0){const ck=e+1.7,on=t>ck;grp(cl(p),()=>{const y=800;g.save();g.shadowColor='#fff';g.shadowBlur=70;g.fillStyle='#0a0a0a';g.beginPath();g.arc(W/2,y,176,0,7);g.fill();g.shadowBlur=20;g.strokeStyle='#fff';g.lineWidth=7;g.stroke();g.restore();
  g.save();g.beginPath();g.arc(W/2,y,172,0,7);g.clip();g.translate(W/2,y+112);g.scale(.52,.52);g.translate(-W/2,-FLOOR);beam(W/2,on?1:0,{top:1040});man(W/2,FLOOR,.95,on?E((t-ck)/.4):0);g.restore();
  [[205,3,14,.25],[226,3,30,-.18]].forEach(([r,w,d,v],i)=>{g.save();g.translate(W/2,y);g.rotate(t*v);g.strokeStyle=i?'rgba(242,184,75,.55)':'rgba(255,255,255,.5)';g.lineWidth=w;g.setLineDash(i?[26,20]:[3,13]);g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.restore()});
  txt('Nadie te salva.',W/2,1110,66,{glow:14});txt('Te salvas tú.',W/2,1182,40,{c:'#999',w:600});
  const s=1-.08*Math.max(0,1-Math.abs(t-ck)/.12);g.save();g.translate(W/2,1310);g.scale(s,s);rr(-195,-56,390,112,56);g.fillStyle=on?'#141414':'#fff';g.fill();g.strokeStyle='#fff';g.lineWidth=5;g.stroke();g.restore();txt(on?'✓ Siguiendo':'Seguir',W/2,1312,42,{c:on?'#fff':'#0b0b0b'});sparks(W/2,1300,t,ck,34);
  const q=E((t-e-.8)/.8),a=cl((t-e-.8)/.2)*(1-cl((t-ck-.7)/.3));if(a>0){g.save();g.globalAlpha*=a;g.translate(lerp(900,650,q),lerp(1640,1330,q));g.scale(3.4,3.4);g.beginPath();[[0,0],[0,22],[5.5,17],[9.5,26],[13.5,24],[9.5,15.5],[17,15.5]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=1.6;g.fill();g.stroke();g.restore()}
 },{s:lerp(.85,1,back(p)),cy:900})}
 const end=cl((t-DUR+.4)/.4);if(end>0){g.fillStyle=`rgba(5,5,5,${end})`;g.fillRect(0,0,W,H)}};
