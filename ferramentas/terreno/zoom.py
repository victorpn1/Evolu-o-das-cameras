import sys;sys.path.insert(0,"/tmp/ch/s")
from plano import *
x0,x1,z0,z1,nome=*map(float,sys.argv[1:5]),sys.argv[5]
r=.1;X,Z=np.meshgrid(np.arange(x0,x1,r),np.arange(z0,z1,r));p=F(X,Z);h=H(X,Z)
from matplotlib.colors import LightSource
d=np.load("/tmp/ch/dsm.npz");print({k:d[k].shape for k in d})
f,a=plt.subplots(1,2,figsize=(26,13*(z1-z0)/(x1-x0)))
a[0].imshow((p.astype(float)*1.7).clip(0,255).astype("u1"),extent=[x0,x1,z1,z0])
a[1].imshow(LightSource(300,40).hillshade(h[::-1],dx=r,dy=r,vert_exag=1.5)[::-1],cmap="gray",extent=[x0,x1,z1,z0]);q=a[1].contour(X,Z,h,levels=np.arange(-20,90,.5),colors="orange",linewidths=.6);a[1].clabel(q,q.levels[::2],fontsize=8)
for b in a:
    b.set_xticks(np.arange(x0,x1+1,5));b.set_yticks(np.arange(z0,z1+1,5));b.grid(alpha=.3)
plt.tight_layout();plt.savefig(f"/tmp/ch/f/{nome}.jpg",dpi=75)
