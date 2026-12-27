import numpy as np
import matplotlib;matplotlib.use("Agg");import matplotlib.pyplot as plt
S=np.load("/tmp/ch/patio_pts.npy")
f,a=plt.subplots(1,2,figsize=(27,13))
def d(b,x0,x1,z0,z1,lo,hi,col=2):
    k=(S[:,0]>x0)&(S[:,0]<x1)&(S[:,1]>z0)&(S[:,1]<z1)&(S[:,col]>lo)&(S[:,col]<hi);t=S[k];t=t[np.argsort(t[:,2])]
    q=b.scatter(t[:,0],t[:,1],s=9,c=t[:,col],cmap="nipy_spectral",vmin=lo,vmax=hi);plt.colorbar(q,ax=b);b.set_xlim(x0,x1);b.set_ylim(z1,z0);b.set_aspect("equal");b.set_xticks(np.arange(x0,x1+1,2));b.set_yticks(np.arange(z0,z1+1,2));b.grid(alpha=.3)
d(a[0],-80,-42,-86,-42,3.2,11.5)
d(a[1],-50,2,-44,8,.4,5,8)
plt.tight_layout();plt.savefig("/tmp/ch/f/fat2.jpg",dpi=72)
