# Reparte las palabras del guion entre las pausas medidas en el audio -> tiempos1.js
import json,re
src=open('guion1.js').read(); ph=json.loads(src[src.index('['):src.rindex(']')+1])
W=[w for p in ph for w in re.sub(r'[*!]','',p).replace('/',' ').split()]
off=31.948+.22
A=[(0,1.608,6),(2.177,2.88,2),(3.03,5.148,8),(5.747,7.29,3),(7.773,9.52,4),(9.66,11.17,3),(11.293,13.309,6),(13.893,15.145,4),(15.461,16.687,4),(17.377,19.341,7),(19.462,20.768,4),(21.29,21.87,2),(22.259,23.25,2),(23.795,25.277,4),(25.633,27.06,4),(27.678,28.284,3),(28.621,29.541,3),(29.937,31.662,4)]
B=[(0.03,1.611,3),(2.003,3.98,3),(4.216,5.423,3),(5.744,7.241,5),(7.633,8.849,4),(9.666,10.922,6),(11.402,13.739,8),(14.246,15.879,7),(16.417,17.336,3),(17.798,18.725,3),(19.272,19.765,1),(20.16,21.308,5)]
segs=A+[(a+off,b+off,n) for a,b,n in B]
assert len(W)==sum(s[2] for s in segs),(len(W),sum(s[2] for s in segs))
out=[];i=0
for a,b,n in segs:
    ws=W[i:i+n];i+=n
    wt=[len(re.findall('[aeiouáéíóú]+',w.lower()))*1.5+len(re.sub(r'\W','',w))*.5 for w in ws]; wt[-1]*=1.15
    t=a
    for w,x in zip(ws,wt): e=t+(b-a)*x/sum(wt); out.append([round(t,3),round(e,3)]); t=e
    print(f"{a:.2f}",' '.join(ws))
open('tiempos1.js','w').write('window.TIEMPOS='+json.dumps(out)+';\n')
