# Reparte las palabras entre las pausas medidas en el audio -> tiempos2.js
import json,re
s=open('guion2.js').read(); L=json.loads(s[s.index('['):s.rindex(']')+1])
seg=[(.03,.94),(1.51,2.524),(2.643,4.754),(5.39,5.836),(6.241,7.168),(7.55,9.067),(9.357,11.327),(11.93,12.603),(13.027,14.006),(14.581,15.566),(16.135,16.962),(17.385,18.838),(19.08,20.568),(20.98,22.025),(22.51,23.567),(23.92,25.002),(25.345,27.454),(27.698,28.59),(28.888,29.778),(30.291,30.834),(31.138,32.122)]
assert len(L)==len(seg); out=[]
for l,(a,b) in zip(L,seg):
    ws=l.split(); wt=[len(re.findall('[aeiouáéíóú]+',w.lower()))*1.5+len(re.sub(r'\W','',w))*.5 for w in ws]; wt[-1]*=1.15; t=a
    for x in wt: e=t+(b-a)*x/sum(wt); out.append([round(t,3),round(e,3)]); t=e
open('tiempos2.js','w').write('window.TIEMPOS='+json.dumps(out)+';\n')
