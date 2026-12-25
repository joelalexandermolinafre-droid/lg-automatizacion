# une partes: empareja volumen, recorta solo el centro de los silencios largos y deja una pausa natural en la unión
import subprocess,re,sys
import numpy as np
SR=44100;MAX=.40;JUNTA=.38
def lee(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).copy()
def lufs(f):return float(re.findall(r'I:\s+(-[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
fs=sys.argv[2:];ref=lufs(fs[0]);out=[]
def pega(a,b,n=int(.012*SR)):
    k=np.linspace(0,1,n,dtype=np.float32);return np.concatenate([a[:-n],a[-n:]*(1-k)+b[:n]*k,b[n:]])
for f in fs:
    x=lee(f)*10**((ref-lufs(f))/20)
    s=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','silencedetect=n=-38dB:d=0.1','-f','null','-'],capture_output=True,text=True).stderr
    S=list(zip([float(v) for v in re.findall(r'silence_start: ([\d.-]+)',s)],[float(v) for v in re.findall(r'silence_end: ([\d.]+)',s)]))
    y=None;p=0;fin=len(x)/SR
    if S and S[0][0]<.05:p=max(0,S[0][1]-.03)
    if len(S) and S[-1][1]>fin-.06:x=x[:int((S[-1][0]+.06)*SR)];S=S[:-1]
    for a,b in S:
        if b-a>MAX and a>.05 and b<len(x)/SR-.05:
            m=(b-a-MAX)/2;c=(a+b)/2;q=x[int(p*SR):int((c-m)*SR)];y=q if y is None else pega(y,q);p=c+m;print(f,'pausa',round(b-a,2),'->',MAX)
    q=x[int(p*SR):];y=q if y is None else pega(y,q);n=int(.01*SR);y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n);out.append(y)
z=np.concatenate(sum([[y,np.zeros(int(JUNTA*SR),np.float32)] for y in out],[])[:-1]);print('duración',round(len(z)/SR,2),'pico',abs(z).max())
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',sys.argv[1]],input=z.astype(np.float32).tobytes())
