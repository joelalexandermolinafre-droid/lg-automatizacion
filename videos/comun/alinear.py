# PROYECTO=videos/hilos python3 comun/alinear.py voz.mp3 voz.wav [--probar]: detecta cuándo empieza cada frase en una narración ya grabada
# y actualiza guion.json. Requiere: pip install faster-whisper
import json,sys,os,re,subprocess,unicodedata,wave,difflib,numpy as np
d=os.environ.get('PROYECTO') or sys.exit('Indica la carpeta: PROYECTO=videos/hilos');SR=44100;INI=.5
# segundos de aire que se añaden antes de cada frase (solo si ahí hay un silencio real)
AIRE={'mueves':.55,'cansas':.55,'cortas':.3,'aplaude':.7,'subes':.2,'escalon':.3,'otro':.4,'corriendo':.6,'cuentan':.2,'disciplina':.55,'atras':.6,'abajo':.2,'sigues':.45}
def leer(r):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(r),'-f','f32le','-']),'<f4').copy()
def norm(s):return re.findall(r'[a-z0-9]+',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
a=leer(16000);G=json.load(open(d+'/guion.json'))
if '--tiempos' in sys.argv:INI_F=json.load(open(sys.argv[sys.argv.index('--tiempos')+1]))  # inicio de cada frase, si ya se conoce
else:
    from faster_whisper import WhisperModel
    seg,_=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4).transcribe(a,language='es',word_timestamps=True,condition_on_previous_text=False,vad_filter=True)
    W=[(n,w.start,w.end) for s in seg for w in s.words for n in norm(w.word)]
    print(' '.join(w[0] for w in W))
    P=[(n,i) for i,f in enumerate(G['frases']) for n in norm(f['texto'])];T=[None]*len(P)
    for b in difflib.SequenceMatcher(None,[p[0] for p in P],[w[0] for w in W],autojunk=False).get_matching_blocks():
        for j in range(b.size):T[b.a+j]=W[b.b+j][1]
    ok=[j for j,t in enumerate(T) if t is not None];T=np.interp(range(len(P)),ok,[T[j] for j in ok])
    print(f'palabras reconocidas {len(ok)}/{len(P)}')
    INI_F=[T[[p[1] for p in P].index(i)] for i in range(len(G['frases']))]
# ajuste fino: el inicio real es el final del silencio más cercano
h=160;e=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a)-h,h)]);e=np.convolve(e,np.ones(3)/3,'same');mudo=e<max(.004,np.percentile(e,95)*.05)
fin=[i*h/16000 for i in range(5,len(e)) if not mudo[i] and mudo[i-5:i].all()]
t=[];cl=[]
for i,f in enumerate(G['frases']):
    x=INI_F[i];c=[q for q in fin if abs(q-x)<.3];t.append(min(c,key=lambda q:abs(q-x)) if c else x);cl.append(bool(c))
des=INI-t[0];voz=np.where(~mudo)[0]
if '--probar' in sys.argv:
    print('error por frase',[round(x-f['t'],2) for x,f in zip(t,G['frases'])]);sys.exit()
b=leer(SR);tr=[];ant=0;ac=0;nt=[]
for x,f,c in zip(t,G['frases'],cl):
    q=AIRE.get(f['id'],0) if c and '--sin-aire' not in sys.argv else 0
    if q:
        k=int((x-.05)*SR);tr+=[b[ant:k],np.zeros(int(q*SR))];ant=k;ac+=q
    elif f['id'] in AIRE and '--sin-aire' not in sys.argv:print('sin silencio antes de',f['id'])
    nt.append(x+ac)
b=np.concatenate(tr+[b[ant:]])
for x,f in zip(nt,G['frases']):f['t']=round(float(x+des),2)
G['fin']=round(float(voz[-1]*h/16000+ac+des+2.6),1);G['voz']=os.path.basename(sys.argv[1])
k=int(des*SR);b=np.r_[np.zeros(k),b] if k>0 else b[-k:];b=np.r_[b,np.zeros(int(G['fin']*SR))][:int(G['fin']*SR)]
w=wave.open(sys.argv[2],'wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes((np.clip(b,-1,1)*32767).astype('<i2').tobytes())
s=json.dumps({k_:v for k_,v in G.items() if k_!='frases'},ensure_ascii=False)[1:-1]
open(d+'/guion.json','w').write('{'+s+',\n"frases":[\n'+',\n'.join(json.dumps(f,ensure_ascii=False) for f in G['frases'])+'\n]}\n')
print('fin',G['fin'],[(f['id'],f['t']) for f in G['frases']])
