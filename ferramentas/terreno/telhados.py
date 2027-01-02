import numpy as np
S=np.load("/tmp/ch/patio_pts.npy")
def fit(n,x0,x1,z0,z1,lo,hi,f=lambda x,z:True):
    k=(S[:,0]>x0)&(S[:,0]<x1)&(S[:,1]>z0)&(S[:,1]<z1)&(S[:,2]>lo)&(S[:,2]<hi);t=S[k,:3].astype(float);best=None;r=np.random.default_rng(1)
    for _ in range(600):
        p=t[r.choice(len(t),3,replace=False)]
        try:c=np.linalg.solve(np.c_[p[:,:2],np.ones(3)],p[:,2])
        except:continue
        d=abs(t[:,2]-t[:,:2]@c[:2]-c[2])<.12
        if np.hypot(*c[:2])<2 and (best is None or d.sum()>best.sum()):best=d
    c=np.linalg.lstsq(np.c_[t[best,:2],np.ones(best.sum())],t[best,2],rcond=None)[0];q=t[best]
    print(n,len(t),best.sum(),"desce p/",np.round(-c[:2]/np.hypot(*c[:2]),2),"incl",round(np.hypot(*c[:2]),2),"y",q[:,2].min().round(1),q[:,2].max().round(1),"cx",q[:,0].min().round(1),q[:,0].max().round(1),q[:,1].min().round(1),q[:,1].max().round(1))
fit("esq",-74,-63,-81,-68,8.5,13);fit("dir",-68,-58,-84,-73,8.5,13);fit("frente",-62,-56,-70,-65,5.8,9);fit("frD",-58,-52,-76,-68,5.8,9);fit("palco",-54,-46,-70,-60,5.8,9);fit("fonte",-53,-47,-52,-44,4,8);fit("escr",-65,-58,-65,-56,3.8,6.2)
k=(S[:,0]>-74)&(S[:,0]<-58)&(S[:,1]>-84)&(S[:,1]<-68)&(S[:,2]>10.8)&(S[:,2]<14.5);t=S[k]
import matplotlib;matplotlib.use("Agg");import matplotlib.pyplot as plt
f,a=plt.subplots(figsize=(13,11));k=(S[:,0]>-78)&(S[:,0]<-46)&(S[:,1]>-86)&(S[:,1]<-58)&(S[:,2]>5.5)&(S[:,2]<14.5);t=S[k];q=a.scatter(t[:,0],t[:,1],c=t[:,2],cmap="prism",s=14);plt.colorbar(q);a.set_ylim(-58,-86);a.set_aspect("equal");a.grid();a.set_xticks(range(-78,-45,2));a.set_yticks(range(-86,-57,2));plt.savefig("/tmp/ch/f/pl.jpg",dpi=70)
