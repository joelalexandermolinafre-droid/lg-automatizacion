# Música y efectos sintetizados, sincronizados con guion.json -> ambiente.wav
import json,sys,os,wave,numpy as np
d=os.path.dirname(os.path.abspath(__file__));G=json.load(open(d+'/guion.json'));C={f['id']:f['t'] for f in G['frases']};R=44100;N=int(G['fin']*R);T=np.arange(N)/R
rng=np.random.default_rng(4);o=np.zeros((N,2))
def add(t,x,v=1,pan=0):
    i=int(t*R)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];o[i:i+len(x),0]+=x*v*(1-max(0,pan));o[i:i+len(x),1]+=x*v*(1+min(0,pan))
def lp(x,fc):  # filtro por FFT
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(X/(1+(f/fc)**4)**.5,len(x))
def band(x,a,b):return lp(x,b)-lp(x,a)
ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1))
hz=lambda m:440*2**((m-69)/12)
def pad(m,t,l,v,br):
    n=int((l+2.5)*R);k=np.arange(n)/R;x=sum(np.sin(2*np.pi*hz(m)*q*k*(1+dt)+p)/q**br for q in(1,2,3,4) for dt,p in((-.0016,0),(.0019,1.3)))
    add(t,x*ss(0,1.6,k)*(1-ss(l-.2,l+2.4,k)),v,rng.uniform(-.35,.35))
def piano(m,t,v):
    k=np.arange(int(3.5*R))/R;x=sum(np.sin(2*np.pi*hz(m)*q*(1+.0004*q*q)*k)*np.exp(-k*(1.1+.8*q))/q**1.5 for q in range(1,7))*(1-np.exp(-k*400));add(t,x,v,rng.uniform(-.4,.4));add(t+.28,x,v*.22,.5);add(t+.56,x,v*.1,-.5)
def noise(l):return rng.standard_normal(int(l*R))
def whoosh(t,v=.3):
    x=noise(.6);k=np.arange(len(x))/R;add(t-.3,band(x,250,2200)*np.exp(-((k-.3)/.1)**2),v)
def boom(t,v):
    k=np.arange(int(1.6*R))/R;add(t,np.sin(2*np.pi*(38*k+9*(1-np.exp(-k*9))))*np.exp(-k*3.2),v)
def thunder(t,v):
    x=lp(noise(4),170);k=np.arange(len(x))/R;x/=abs(x).max();add(t+.08,x*(1-np.exp(-k*30))*np.exp(-k*.95)*(.65+.35*np.sin(k*7+np.sin(k*3))),v)
def step(t,v):
    x=lp(noise(.12),900);k=np.arange(len(x))/R;add(t,x/abs(x).max()*np.exp(-k*45),v)
dawn=C['atras']-.6;bar=3.0
dark=[(45,52,57,60),(41,48,57,60),(38,50,57,65),(40,52,56,59)];light=[(48,55,60,64),(43,55,59,62),(45,52,60,64),(41,53,57,60)]
t,i=0,0
while t<G['fin']-1:
    L=t>=dawn-1.5;ch=(light if L else dark)[i%4]
    if G['fin']-t<4.5:ch=(48,55,60,64)
    for m in ch:pad(m,t,bar,.02 if L else .015,1.3 if L else 1.7)
    pad(ch[0]-12,t,bar,.035,2)
    up=C['llueve']<t
    for j in range(4 if not up else 6):
        m=ch[1+(j*2+i)%3]+12+(12 if L and j%2 else 0);piano(m,t+j*bar/(4 if not up else 6)+rng.uniform(0,.012),.055 if j else .075)
    if up:
        for b in(0,1.5):boom(t+b,.13)
    t+=bar;i+=1
rain=ss(C['llueve']-.15,C['llueve']+.3,T)*(1-.94*ss(dawn-.5,dawn+1.6,T))+.4*ss(C['ahi']-.1,C['ahi']+.3,T)*(1-ss(C['sigues']-.3,C['sigues'],T))
for c in(0,1):o[:,c]+=band(noise(G['fin'])[:N],500,7000)*rain*.032
snap=C['cortas']+1.25
for a in['miedo','duda','pereza','mueves','debil','cansas','respiras','llueve','subes','escalon','corriendo','apenas','cuentan','disciplina','avanzar','atras','ahi','abajo','sigues']:whoosh(C[a]-.1,.34)
for q in(.5,2.1):whoosh(C['creyendo']+q,.25)
x=noise(1.1);k=np.arange(len(x))/R;add(C['respiras']+.1,band(x,600,2600)*np.sin(np.pi*np.clip(k/1.1,0,1))**2,.16)
for j in range(6):
    k=np.arange(int(.7*R))/R;f=310*1.17**j;add(snap+(.18+.08*j if j>1 else j*.03),(np.sin(2*np.pi*f*k*(1-.12*k))+.5*np.sin(2*np.pi*f*2.76*k))*np.exp(-k*11)+band(noise(.7),1500,8000)*np.exp(-k*70)*1.6,.15 if j>1 else .24)
boom(snap,.6);boom(snap+.45,.35);boom(snap+.63,.28)
for t0,v in((C['llueve']-.02,.5),(C['llueve']+2.1,.35),(C['apenas']+.1,.3),(C['disciplina']+.05,.42),(C['avanzar']+1.2,.3)):thunder(t0,v)
step(C['escalon']+.72,.4);step(C['otro']+.78,.4)
for q in np.arange(C['corriendo'],C['apenas']-.2,1/4.4):step(q,.16)
o*=(ss(0,.5,T)*(1-ss(G['fin']-1.6,G['fin']-.05,T)))[:,None];o=np.tanh(o*1.25)*.85
w=wave.open(sys.argv[1],'wb');w.setparams((2,2,R,0,'NONE',''));w.writeframes((o*32767).astype('<i2').tobytes());print('pico',abs(o).max())
