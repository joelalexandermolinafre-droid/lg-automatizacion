# Música y efectos de "No olvides quién eres", sincronizados con guion.json. Uso: python3 sonido.py ambiente.wav
import os,sys;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','comun'))
from sintesis import *
FIN=G['fin'];bar=2.4;ab=lambda i:C[i]
alegre=[(48,55,64,67),(43,59,62,67),(45,60,64,69),(41,57,60,65)];triste=[(45,57,60,64),(41,57,60,65),(48,55,60,64),(43,55,59,62)]
t=0;i=0
while t<FIN-1:
    nino=C['nino']-.5<=t<C['creciste']-.5;ep=t>=C['recupera'];fin=t>=C['nunca']-.5;ch=(alegre if nino or fin or C['vive']<=t<C['complacer'] else triste)[i%4]
    if FIN-t<4:ch=(48,55,64,67)
    for m in ch:pad(m,t,bar,.024 if fin else .02 if ep else .013,1.2 if ep else 1.6)
    pad(ch[0]-12,t,bar,.034,2);n=8 if ep or nino else 4
    if C['rompiendo']<t<C['espejo']:n=2
    for j in range(n):piano(ch[1+[0,1,2,1,2,0,1,2][j]]+(24 if nino else 12),t+j*bar/n+rng.uniform(0,.012),.045 if n>4 else .06)
    if ep and t<C['transf']:
        for b in(0,bar/2,bar*.75):boom(t+b,.17 if b else .24)
        for b in range(8):
            k=np.arange(int(.06*R))/R;add(t+b*bar/8,band(noise(.06),5000,12000)*np.exp(-k*80),.035 if b%2 else .02,.3)
    t+=bar;i+=1
def capa(a,b,x,v,f=.5):o[:,0]+=x*v*ss(a-f,a+f,T)*(1-ss(b-f,b+f,T));o[:,1]+=np.roll(x,900)*v*ss(a-f,a+f,T)*(1-ss(b-f,b+f,T))
calle=lp(noise(FIN+1)[:N],300);lluvia=band(noise(FIN+1)[:N],1500,8000);viento=band(noise(FIN+1)[:N],400,1800)*(.7+.3*np.sin(T*1.6))
capa(0,C['nino'],calle,.07);capa(C['nino'],C['creciste'],viento,.014);capa(C['sonreir'],C['silencio'],lluvia,.02,.15);capa(C['batallas'],C['noches'],lluvia,.026,.15);capa(C['levantaste'],C['fuerte'],lluvia,.026,.15);capa(C['nunca'],FIN,viento,.015)
for q in('nino','conquistar','convencido','dudar','creciste','sonreir','silencio','fingir','rompiendo','dejado','suenos','complacer','noches','fuerte','version'):whoosh(C[q]-.22,.15)
def camp(t,v,ns=(72,76,79,84)):
    for j,m in enumerate(ns):piano(m,t+j*.07,v)
def golpe(t,v,fc=700):
    x=lp(noise(.25),fc);k=np.arange(len(x))/R;add(t,x/abs(x).max()*np.exp(-k*22),v)
camp(C['convencido']+.4,.05);golpe(C['creciste']+2.15,.5);boom(C['creciste']+2.15,.3)
golpe(C['silencio']+1.1,.3,1800)
for j in range(9):
    k=np.arange(int(.1*R))/R;add(C['rompiendo']+.1+j*.24+rng.uniform(0,.08),band(noise(.1),1500,8000)*np.exp(-k*70),.2,rng.uniform(-.5,.5))
for q in np.arange(C['rompiendo'],C['espejo']-.3,.7):boom(q,.3);boom(q+.18,.18)
camp(C['vive']+.1,.07);camp(C['promesas']+.6,.06,(67,72,76,79))
k=np.arange(int(1.1*R))/R;add(C['recupera']-.35,band(noise(1.1),700,6000)*(k/1.1)**3,.2);boom(C['recupera']+.75,.55);camp(C['recupera']+.75,.08)
for q,v in((C['batallas']+.9,.45),(C['levantaste']+.15,.4),(C['levantaste']+1.7,.35)):thunder(q,v)
for j in range(5):golpe(C['apague']+.2+j*.3,.22,2500)
for q in np.arange(C['apague']+1.7,C['nunca'],.6):boom(q,.3);boom(q+.17,.2)
boom(C['nunca']-.05,.45);camp(C['nunca'],.08);camp(C['sigueme'],.07,(79,84,88,91));boom(C['transf']+1.9,.35);camp(C['transf']+1.9,.09,(60,67,72,76,84))
o*=(ss(0,.4,T)*(1-ss(FIN-1.7,FIN-.05,T)))[:,None];o=np.tanh(o*1.25)*.85
w=wave.open(sys.argv[1],'wb');w.setparams((2,2,R,0,'NONE',''));w.writeframes((o*32767).astype('<i2').tobytes());print('pico',abs(o).max())
