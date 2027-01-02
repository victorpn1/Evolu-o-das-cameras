import rasterio,glob,numpy as np
from rasterio.merge import merge
from rasterio.enums import Resampling
from PIL import Image
for d in("grid","ortho"):
    fs=[rasterio.open(f) for f in sorted(glob.glob(f"/tmp/ch/{d}/x/*.tif"))]
    print(fs[0].profile,[f.bounds for f in fs])
    a,t=merge(fs,nodata=(-9999 if d=="grid" else None)); print(d,a.shape,t,a.min(),a.max())
    np.save(f"/tmp/ch/{d}.npy",a if d=="ortho" else a[0]); np.save(f"/tmp/ch/{d}_t.npy",np.array([t.c,t.f,t.a]))
raise SystemExit
import laspy
for f in sorted(glob.glob("/tmp/ch/las/x/*.las")+glob.glob("/tmp/ch/las/x/*.laz")):
    l=laspy.read(f);print(f,len(l),l.header.mins,l.header.maxs,list(l.point_format.dimension_names),np.unique(np.asarray(l.classification),return_counts=True))
# recorte em volta do pagode
o=np.load("/tmp/ch/ortho.npy");e0,n0,r=np.load("/tmp/ch/ortho_t.npy")
E,N=27342.7,-55296.7;R=220
i=int((n0-N)/r);j=int((E-e0)/r);k=int(R/r)
print(i,j,o.shape)
Image.fromarray(np.moveaxis(o[:3,max(0,i-k):i+k,max(0,j-k):j+k],0,-1)).save("/tmp/ch/orto.jpg")
