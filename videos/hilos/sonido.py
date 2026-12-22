# Música y efectos sintetizados, sincronizados con guion.json -> ambiente.wav
import os,sys;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','comun'))
from sintesis import *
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
