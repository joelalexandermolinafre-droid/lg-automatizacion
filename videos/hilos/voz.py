# Narración con Kokoro (voz em_alex), frase por frase. Crea voz.wav y reescribe los tiempos de guion.json.
# Requiere: pip install kokoro-onnx soundfile; y en modelos/: model.onnx y em_alex.bin
# (huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX)
import json,sys,os,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
d=os.path.dirname(os.path.abspath(__file__));V='em_alex';GRAVE=.93
np.savez(d+'/modelos/v.npz',**{V:np.fromfile(f'{d}/modelos/{V}.bin',np.float32).reshape(-1,1,256)})
k=Kokoro(d+'/modelos/model.onnx',d+'/modelos/v.npz');G=json.load(open(d+'/guion.json'))
PAUSA={'hilos':.6,'pereza':.75,'debil':.25,'creyendo':.7,'respiras':.7,'cortas':.95,'aplaude':.5,'subes':.45,'escalon':.65,'otro':.75,'corriendo':.3,'cuentan':.75,'avanzar':.8,'atras':.35,'abajo':.65}
t=.6;P=[]
for f in G['frases']:
    a,sr=k.create(f['texto'].replace('...',',' if f['id']=='sigues' else '.'),voice=V,speed=.98,lang='es-419');a=np.asarray(a).ravel()
    i=np.where(abs(a)>.012)[0];a=a[max(0,i[0]-400):i[-1]+1500]
    a=np.interp(np.arange(0,len(a)-1,GRAVE),np.arange(len(a)),a);n=300;a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n)
    f['t']=round(t,2);P.append((t,a));t+=len(a)/sr+PAUSA.get(f['id'],.45)
G['fin']=round(t-.45+2.6,1);G['voz']='Kokoro em_alex'
x=np.zeros(int(G['fin']*sr))
for t0,a in P:i=int(t0*sr);x[i:i+len(a)]+=a
sf.write(sys.argv[1],x,sr)
s=json.dumps({k_:v for k_,v in G.items() if k_!='frases'},ensure_ascii=False)[1:-1]
open(d+'/guion.json','w').write('{'+s+',\n"frases":[\n'+',\n'.join(json.dumps(f,ensure_ascii=False) for f in G['frases'])+'\n]}\n');print('fin',G['fin'])
