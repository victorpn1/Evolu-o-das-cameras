# escreve jogo/passeios/terreno-do-chureito.js (alturas, casas e árvores medidas) e a foto aérea do chão
import sys;sys.path.insert(0,"/tmp/ch/s")
from plano import *
import json,base64
from PIL import Image
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../jogo/passeios/")
def emb(a,cm):
    q=np.round(a*100/cm).astype(int);p=np.zeros_like(q);p[1:,1:]=q[1:,:-1]+q[:-1,1:]-q[:-1,:-1];p[0,1:]=q[0,:-1];p[1:,0]=q[:-1,0]
    d=(q-p).ravel();z=np.where(d>=0,2*d,-2*d-1);b=bytearray()
    for v in z:
        v=int(v)
        while v>127:b.append(v&127|128);v>>=7
        b.append(v)
    return base64.b64encode(bytes(b)).decode()
def grade(x0,x1,z0,z1,r,cm):
    X,Z=np.meshgrid(np.arange(x0,x1+.01,r),np.arange(z0,z1+.01,r));h=H(X,Z);return dict(x0=x0,z0=z0,r=r,w=X.shape[1],h=X.shape[0],cm=cm,d=emb(h,cm))
G=[grade(-80,64,-250,190,1,4),grade(-232,232,-332,212,2,6),grade(-560,700,-700,320,12,20)]
c=json.load(open("/tmp/ch/coisas.json"));casas=[k for k in c["casas"] if k[2]<60 and k[3]<60 and not(-72<k[0]<-58 and -82<k[1]<-68)]
casas.append([-35,131.5,11.5,28,3.5,17,17,"e6e7e8"])
def tipo(r,g,b):l=.3*r+.6*g+.1*b;return 0 if l<96 and b>r-22 else 1
arv=[[a[0],a[1],a[2],tipo(*a[3:])] for a in c["arv"]]
# nada no pátio do pagode, no patamar do mirante e sobre a via expressa
arv=[a for a in arv if not(-20<a[0]<-4 and -224<a[1]<-206) and a[2]>2.8]
print(len(casas),len(arv),sum(a[3] for a in arv),[len(g["d"])//1024 for g in G])
# posição em meio metro, altura em 25 cm
at=base64.b64encode(np.array([[(a[0]+232)*2,(a[1]+332)*2,a[2]*4*2+a[3]] for a in arv]).round().astype("<u2").tobytes()).decode()
open(S+"terreno-do-chureito.js","w").write("// Gerado por ferramentas/terreno/exporta.py. Alturas, casas e árvores medidas a laser: nuvem de pontos da província de Yamanashi, 2024 (geospatial.jp), CC BY 4.0.\n// x: metros à direita de quem sobe a escadaria; z: metros morro abaixo; altura 0 no pátio do santuário (785,7 m do nível do mar).\nexport const GRADES = "+json.dumps(G)+";\n// x, z, largura, fundo, giro em graus, altura da cumeeira, altura do beiral, cor do telhado\nexport const CASAS = "+json.dumps(casas).replace(" ","")+";\n// (x + 232) * 2, (z + 332) * 2, altura * 8 com a espécie no último bit (0 cedro, 1 copa larga)\nexport const ARVORES = \""+at+"\";\n")
X,Z=np.meshgrid(np.arange(-232,232,.5)+.25,np.arange(-332,212,.5)+.25);p=(F(X,Z)*1.12).clip(0,255).astype("u1");Image.fromarray(p).save(S+"chao-do-chureito.webp",quality=62,method=6)
print([os.path.getsize(S+f)//1024 for f in("terreno-do-chureito.js","chao-do-chureito.webp")])
