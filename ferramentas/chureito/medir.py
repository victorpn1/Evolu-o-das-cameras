"""Acha a posição da câmera numa foto do pagode e, com ela, as medidas do corpo e do mastro que o laser não separa.
Uso: python3 medir.py saida.npy   (os pontos abaixo foram marcados à mão na foto de referência; a foto não fica no repositório)
Alturas e larguras dos beirais (Hy, W) vêm dos pontos a laser; o resto é ajustado por mínimos quadrados."""
import sys
import numpy as np
from scipy.optimize import least_squares
cx,cy=-226.,750.
Hy={5:78.75,4:76.65,3:74.5}; W={5:6.65,4:7.15,3:7.7}
# incógnitas: cam x,y,z,yaw,pitch,roll,f ; lift ; b5,b4,b3 ; base meia, base y ; mastro: anel1,anel9,tip cage top
def R(yaw,p,r):
    c,s=np.cos,np.sin
    Ry=np.array([[c(yaw),0,s(yaw)],[0,1,0],[-s(yaw),0,c(yaw)]]);Rx=np.array([[1,0,0],[0,c(p),-s(p)],[0,s(p),c(p)]]);Rz=np.array([[c(r),-s(r),0],[s(r),c(r),0],[0,0,1]])
    return Rz@Rx@Ry
def proj(q,P):
    d=(np.array(P)-q[:3])@R(q[3],q[4],q[5]).T
    return np.array([cx+q[6]*d[0]/d[2],cy-q[6]*d[1]/d[2]])
# eixos do pagode: u direita, v para a câmera (mirante atrás). canto perto N, esquerda L, direita Rr
def canto(h,k): return {'N':(-h,h),'L':(-h,-h),'R':(h,h)}[k]
obs=[(5,'N',352,685),(5,'L',112,750),(4,'N',333,988),(4,'L',84,975),(3,'N',305,1325),(3,'L',40,1207)]
body=[(5,'N',499),(5,'L',383),(5,'R',820),(4,'N',490),(4,'L',365),(4,'R',833),(3,'N',473),(3,'R',873)]
def res(q,full=False):
    r=[]
    for k,c,x,y in obs:
        u,v=canto(W[k]/2,c);p=proj(q,(u,Hy[k]+q[7],v));r+=[(p[0]-x),(p[1]-y)]
    for k,c,x in body:
        u,v=canto(q[8+5-k],c);p=proj(q,(u,Hy[k]-.6,v));r+=[p[0]-x]
    for c,x,y in [('N',560,593),('L',512,607),('R',662,597)]:
        u,v=canto(q[11],c);p=proj(q,(u,q[12],v));r+=[p[0]-x,p[1]-y]
    for i,(x,y) in enumerate([(587,488),(586,193),(587,157),(587,67)]):
        p=proj(q,(0,q[13+i],0));r+=[p[0]-x,p[1]-y]
    r+=[(q[7]-.35)*20,q[5]*100]
    return np.array(r)
best=None
for d in (10,16,22):
  for yaw0 in (.3,.6,.9):
    x0=[-d*np.sin(yaw0),78.5,d*np.cos(yaw0),0,0,0,2400,.35,1.7,1.8,1.9,.55,80.3,81.3,83.7,84,84.8]
    # olhar para -z: usar eixos com d[2]>0 => yaw pi
    x0[3]=np.pi-yaw0+.35*0
    s=least_squares(res,x0,x_scale=[1,1,1,.1,.1,.1,300]+[.3]*10,max_nfev=3000)
    if best is None or s.cost<best.cost:best=s
q=best.x;print(best.cost);print(np.round(q,3));print(np.round(res(q),1))
np.save(sys.argv[1],q)
