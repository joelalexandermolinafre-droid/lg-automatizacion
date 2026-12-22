# Instrumentos y efectos sintetizados que comparten todos los videos
import json,sys,os,wave,numpy as np
d=os.path.dirname(os.path.abspath(sys.argv[0]));G=json.load(open(d+'/guion.json'));C={f['id']:f['t'] for f in G['frases']};R=44100;N=int(G['fin']*R);T=np.arange(N)/R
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
