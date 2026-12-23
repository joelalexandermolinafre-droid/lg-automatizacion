# python3 comun/tiempos.py raices/guion.json voz.mp3 palabras.txt : pone en el guion el segundo de cada frase y de cada palabra.
# palabras.txt: "archivo palabra@segundo palabra@segundo ..." (transcripción). El texto de los subtítulos siempre es el del guion.
import json,re,sys,difflib,unicodedata,subprocess
G=json.load(open(sys.argv[1]));OFF=G['inicio_voz'];F=G['frases']
e=subprocess.run(['ffmpeg','-hide_banner','-i',sys.argv[2],'-af','silencedetect=n=-38dB:d=0.1','-f','null','-'],capture_output=True,text=True).stderr
sil=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',e)]
w=[x.rsplit('@',1) for x in open(sys.argv[3]).read().split()[1:]];n=lambda s:re.sub(r'\W','',unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower())
T=[(x,i) for i,f in enumerate(F) for x in f['texto'].split()];tm=[None]*len(T)
for a,b,k in difflib.SequenceMatcher(None,[n(x) for x,_ in T],[n(x) for x,_ in w],False).get_matching_blocks():
    for j in range(k):tm[a+j]=float(w[b+j][1])
for i,x in enumerate(tm):
    if x is None:
        q=next((k for k in range(i,len(tm)) if tm[k] is not None),None);p=tm[i-1] if i else 0;tm[i]=round(p+(tm[q]-p)/(q-i+1),2) if q else p+.3;print('sin reconocer:',T[i][0],tm[i])
for i,f in enumerate(F):
    ix=[k for k,(x,q) in enumerate(T) if q==i];t=tm[ix[0]];c=[z for z in sil if abs(z-t)<.32]
    if c and i:t=min(c,key=lambda z:abs(z-t))
    tm[ix[0]]=t;f['t']=round(t+OFF,2);f['palabras']=[round(max(tm[k],t)+OFF,2) for k in ix]
cab={k:v for k,v in G.items() if k!='frases'}
open(sys.argv[1],'w').write(json.dumps(cab,ensure_ascii=False)[:-1]+',\n"frases":[\n'+',\n'.join(json.dumps(f,ensure_ascii=False) for f in F)+'\n]}\n');print([(f['id'],f['t']) for f in F])
