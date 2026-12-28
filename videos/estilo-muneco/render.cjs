// node render.cjs salida.mp4 [voz.mp3]   |   node render.cjs --foto carpeta t1 t2 ...
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
(async()=>{const [o,...r]=process.argv.slice(2),FPS=30,bs=[],url='file://'+path.join(__dirname,process.env.HTML||'index.html');
const open=async()=>{const b=await chromium.launch();bs.push(b);const p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto(url);await p.evaluate(()=>Promise.all([document.fonts.load('800 50px "Open Sans"','AÁ¡')]));return p};
const shot=async(p,t,f)=>fs.writeFileSync(f,Buffer.from((await p.evaluate(t=>{draw(t);return cv.toDataURL('image/jpeg',.95)},t)).split(',')[1],'base64'));
if(o=='--foto'){const p=await open();console.log('dur',await p.evaluate(()=>DUR));for(const t of r.slice(1))await shot(p,+t,path.join(r[0],`f${String(t).padStart(5,'0')}.jpg`))}
else{const d=fs.mkdtempSync(path.join(os.tmpdir(),'foco-')),N=4,ps=await Promise.all([...Array(N)].map(open)),n=Math.round(await ps[0].evaluate(()=>DUR)*FPS);
await Promise.all(ps.map(async(p,w)=>{for(let i=w;i<n;i+=N)await shot(p,i/FPS,path.join(d,String(i).padStart(5,'0')+'.jpg'))}));
execFileSync('ffmpeg',['-v','error','-y','-framerate',FPS,'-i',path.join(d,'%05d.jpg'),...(r[0]?['-i',r[0],'-c:a','aac','-b:a','192k','-af','apad','-shortest']:[]),'-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',o]);fs.rmSync(d,{recursive:true})}
await Promise.all(bs.map(b=>b.close()))})();
