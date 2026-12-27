# foto e curvas no eixo do jogo (x para a direita de quem sobe, z=-s), com o DSM (copa/telhado) ao lado
import numpy as np,laspy,glob,os
from scipy.ndimage import map_coordinates,distance_transform_edt
import matplotlib;matplotlib.use("Agg");import matplotlib.pyplot as plt
g=np.load("/tmp/ch/grid.npy");m=(g<0)|(g>5000);i=distance_transform_edt(m,return_distances=False,return_indices=True);g=g[tuple(i)]
o=np.load("/tmp/ch/ortho.npy",mmap_mode="r")
A=np.array([27250.,-55485.]);u=np.array([90,170.]);u/=np.linalg.norm(u);v=np.array([u[1],-u[0]])
def EN(x,z):s=-z;return A[0]+u[0]*s+v[0]*x,A[1]+u[1]*s+v[1]*x
def H(x,z):E,N=EN(x,z);return map_coordinates(g,[(-54600-N)*2-.5,(E-26800)*2-.5],order=1,mode="nearest")-785.7
def F(x,z):E,N=EN(x,z);return np.stack([map_coordinates(np.asarray(o[k]),[(-54600-N)*4-.5,(E-26800)*4-.5],order=1) for k in range(3)],-1)
if __name__=="__main__":
    for nome,x0,x1,z0,z1 in(("rua",-110,60,20,190),("patio",-110,40,-110,60),("alto",-70,70,-260,-110)):
        X,Z=np.meshgrid(np.arange(x0,x1,.25),np.arange(z0,z1,.25));p=F(X,Z);h=H(X,Z)
        f,a=plt.subplots(figsize=(15,15*(z1-z0)/(x1-x0)));a.imshow((p*1.3).clip(0,255).astype("u1"),extent=[x0,x1,z1,z0]);q=a.contour(X,Z,h,levels=np.arange(-40,90,1),colors="yellow",linewidths=.5);a.clabel(q,q.levels[::2],fontsize=8)
        a.set_xticks(range(x0,x1+1,10));a.set_yticks(range(z0,z1+1,10));a.grid(alpha=.35);plt.tight_layout();plt.savefig(f"/tmp/ch/pl_{nome}.jpg",dpi=80);plt.close()
    R=[(27212,-55662),(27203,-55626),(27195,-55590),(27190.6,-55571.3),(27187.4,-55552.8),(27187.2,-55540),(27189.2,-55534.7),(27208.3,-55521.5),(27212.7,-55523.5),(27226.6,-55475.2),(27238.7,-55467.7),(27250,-55474)]
    for e,n in R:
        d=np.array([e,n])-A;print("rota",round(d@v,1),round(-d@u,1),"y",round(float(H(np.array([d@v]),np.array([-d@u]))[0]),2))
