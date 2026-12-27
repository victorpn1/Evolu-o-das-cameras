import sys;sys.path.insert(0,"/tmp/ch/s")
from plano import *
x0,x1,z0,z1=-90,10,-100,10;S=[]
for f in glob.glob("/tmp/ch/las/x/*.las")+glob.glob("/tmp/ch/las/o/*.las"):
    l=laspy.read(f);dx=np.asarray(l.x)-A[0];dy=np.asarray(l.y)-A[1];s=dx*u[0]+dy*u[1];x=dx*v[0]+dy*v[1];z=-s;k=(x>x0)&(x<x1)&(z>z0)&(z<z1)
    if k.any():
        c=np.stack([np.asarray(l[q])[k]/256 for q in("red","green","blue")],1);S.append(np.c_[x[k],z[k],np.asarray(l.z)[k]-785.7,c,np.asarray(l.classification)[k],np.asarray(l.return_number)[k]])
S=np.concatenate(S).astype("f4");n=S[:,2]-H(S[:,0],S[:,1]);S=np.c_[S,n].astype("f4");np.save("/tmp/ch/patio_pts.npy",S);print(len(S),S.max(0))
