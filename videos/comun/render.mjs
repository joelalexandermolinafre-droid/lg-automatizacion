// node comun/render.mjs hilos foto 1.2 5 ...   -> fotogramas de prueba
// node comun/render.mjs hilos video            -> video.mp4 (sin audio)
import {createRequire} from 'module';import {spawn,execFileSync} from 'child_process';import fs from 'fs';import path from 'path';
const {chromium}=createRequire(import.meta.url)('playwright');
const comun=import.meta.dirname,dir=path.join(comun,'..',process.argv[2]),out=process.env.SALIDA||path.join(dir,'salida');fs.mkdirSync(out,{recursive:true});
const G=JSON.parse(fs.readFileSync(path.join(dir,'guion.json')));
const motor=path.join(dir,'motor.js'),guiones=[path.join(comun,'personaje.js'),...(fs.readFileSync(motor,'utf8').includes('function camera(')?[]:[path.join(comun,'escena.js')]),motor];
const b=await chromium.launch();
async function page(){const p=await b.newPage();p.on('pageerror',e=>{console.error(e.message);process.exit(1)});
  await p.setContent(`<canvas id=c width=1080 height=1920></canvas><script>const G=${JSON.stringify(G)}</script>`);for(const f of guiones)await p.addScriptTag({path:f});await p.evaluate(()=>shoot(0));return p}
const [modo,...a]=process.argv.slice(3);
if(modo==='foto'){const N=4,fs_=a.map(Number);await Promise.all([...Array(N)].map(async(_,w)=>{const p=await page();for(let i=w;i<fs_.length;i+=N)fs.writeFileSync(`${out}/f${String(i).padStart(3,'0')}.jpg`,Buffer.from(await p.evaluate(f=>shoot(f),Math.round(fs_[i]*30)),'base64'))}))}
else{const n=Math.round(G.fin*30),N=4,t0=Date.now();
  await Promise.all([...Array(N)].map(async(_,w)=>{const p=await page(),s=Math.floor(n*w/N),e=Math.floor(n*(w+1)/N);
    const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-threads','1','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',`${out}/p${w}.mp4`],{stdio:['pipe','inherit','inherit']});
    for(let f=s;f<e;f++){if(!ff.stdin.write(Buffer.from(await p.evaluate(f=>shoot(f),f),'base64')))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}));
  fs.writeFileSync(`${out}/l.txt`,[...Array(N)].map((_,i)=>`file 'p${i}.mp4'`).join('\n'));execFileSync('ffmpeg',['-v','error','-y','-f','concat','-i',`${out}/l.txt`,'-c','copy',`${out}/video.mp4`]);console.log('ok',n,'fotogramas',((Date.now()-t0)/1000).toFixed(0)+'s')}
await b.close();
