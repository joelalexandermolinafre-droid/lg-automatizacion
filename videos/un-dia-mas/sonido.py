# Música y efectos de "Un día más", sincronizados con guion.json. Uso: python3 sonido.py ambiente.wav
import os,sys;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','comun'))
from sintesis import *
FIN=G['fin'];S0=C['ver']+.35;bar=2.6
men=[(50,57,62,65),(46,53,62,65),(41,53,60,69),(48,55,64,67)];may=[(41,53,60,69),(48,55,64,67),(50,57,65,69),(46,53,62,65)]
t,i=0,0
while t<FIN-1:
    a=t>C['mira'];f=t>=S0-1;ch=(may if a else men)[i%4]
    if FIN-t<4:ch=(41,53,60,69)
    for m in ch:pad(m,t,bar,.024 if f else .018 if a else .013,1.2 if f else 1.6)
    pad(ch[0]-12,t,bar,.034,2)
    n=8 if f else 6 if a else 3
    for j in range(n):piano(ch[1+[0,1,2,1,2,0,1,2][j]]+12+(12 if f and j%3==2 else 0),t+j*bar/n+rng.uniform(0,.012),.05 if n>3 else .07)
    if C['tunel']<t<C['respira']-1 or t>C['llegar']:
        for b in(0,bar/2):boom(t+b,.11)
    t+=bar;i+=1
def drip(t,v,p):
    k=np.arange(int(.5*R))/R;x=np.sin(2*np.pi*(900+500*np.exp(-k*40))*k)*np.exp(-k*26)
    for j,e in enumerate((1,.45,.25,.12)):add(t+j*.19,x,v*e,p*(-1)**j)
for q in np.arange(1.2,S0-.5,1.9):drip(q+rng.uniform(-.5,.5),.07,.5)
air=ss(0,1,T)*(1-ss(S0-.3,S0+.2,T));campo=ss(S0,S0+.8,T)
o[:,0]+=lp(noise(FIN)[:N],260)*air*.05;o[:,1]+=lp(noise(FIN)[:N],260)*air*.05
for c in(0,1):o[:,c]+=band(noise(FIN)[:N],500,2600)*campo*(.011+.005*np.sin(T*1.7+c))
# fósforo
for q,v in((.35,.3),(C['mundo']-.15,.2)):
    k=np.arange(int(.7*R))/R;add(q,band(noise(.7),1800,9000)*np.exp(-k*6)*(1-np.exp(-k*60)),v)
for q in[C['cansado']+1.45,C['paso']+.85]+[C[x]-.1 for x in('intentar','sonreir','mundo','paso','descansar','ayuda','tunel','caminaste','miedo','dudas','corazon','pero','respira','llegar','seguir','pasomas','diamas','menos')]:whoosh(q,.2)
whoosh(C['mira']-.3,.09)
# máscara que se rompe
q=C['bien']+.6
for j in range(4):
    k=np.arange(int(.12*R))/R;add(q+j*.13,band(noise(.12),1500,8000)*np.exp(-k*60),.3)
for j in range(9):
    k=np.arange(int(.5*R))/R;add(C['bien']+1.95+rng.uniform(0,.2),np.sin(2*np.pi*rng.uniform(1700,4200)*k)*np.exp(-k*16),.045,rng.uniform(-.5,.5))
# pasos
for q in(C['paso']+1.7,C['paso']+2.9,C['pasomas']+.8,C['diamas']+.9):step(q,.45);drip(q+.03,.05,.2)
# lámparas en cadena, corazón y respiración
for j in range(5):
    k=np.arange(int(.35*R))/R;q=C['cruzaste']-.1+.2*(j+.2);add(q,np.sign(np.sin(2*np.pi*110*k))*np.exp(-k*14)*.35+band(noise(.35),2000,7000)*np.exp(-k*70),.13,-.12*j);boom(q,.13)
for q in np.arange(C['corazon'],C['pero']+1,.6):boom(q,.32);boom(q+.17,.2)
k=np.arange(int(1.4*R))/R;add(C['respira']+.15,band(noise(1.4),500,2400)*np.sin(np.pi*np.clip(k/1.4,0,1))**2,.15)
# la luz: subida y apertura
k=np.arange(int(1.8*R))/R;add(S0-1.8,band(noise(1.8),700,6000)*(k/1.8)**3,.24);boom(S0,.5)
for m in(65,72,77,81):piano(m,S0,.09)
for j in range(16):
    k=np.arange(int(.12*R))/R;add(S0+1+rng.uniform(0,3.6),np.sin(2*np.pi*(3000+900*np.sin(k*70))*k)*np.sin(np.pi*k/.12)**2,.022,rng.uniform(-.7,.7))
o*=(ss(0,.4,T)*(1-ss(FIN-1.7,FIN-.05,T)))[:,None];o=np.tanh(o*1.25)*.85
w=wave.open(sys.argv[1],'wb');w.setparams((2,2,R,0,'NONE',''));w.writeframes((o*32767).astype('<i2').tobytes());print('pico',abs(o).max())
