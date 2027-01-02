# do laser: casas (retângulo, altura, cor do telhado) e árvores (posição, altura, raio, cor), no eixo do jogo
import sys;sys.path.insert(0,"/tmp/ch/s")
from plano import *
import json,cv2
from scipy.ndimage import gaussian_filter,maximum_filter,label,uniform_filter
X0,X1,Z0,Z1=-230,230,-330,210;R=.5;W=int((X1-X0)/R);HH=int((Z1-Z0)/R)
top=np.full(W*HH,-1e9);bai=np.full(W*HH,1e9)
for f in glob.glob("/tmp/ch/las/x/*.las")+glob.glob("/tmp/ch/las/o/*.las"):
    l=laspy.read(f);dx=np.asarray(l.x)-A[0];dy=np.asarray(l.y)-A[1];s=dx*u[0]+dy*u[1];x=dx*v[0]+dy*v[1];z=-s;y=np.asarray(l.z)-785.7
    k=(x>X0)&(x<X1)&(z>Z0)&(z<Z1);i=((z[k]-Z0)/R).astype(int)*W+((x[k]-X0)/R).astype(int);np.maximum.at(top,i,y[k]);np.minimum.at(bai,i,y[k])
top=top.reshape(HH,W);bai=bai.reshape(HH,W);vz=top<-1e8;i=distance_transform_edt(vz,return_distances=False,return_indices=True);top=top[tuple(i)];bai=bai[tuple(i)]
X,Z=np.meshgrid(X0+(np.arange(W)+.5)*R,Z0+(np.arange(HH)+.5)*R);gr=H(X,Z);n=top-gr;cor=F(X,Z)
np.savez_compressed("/tmp/ch/dsm.npz",n=n.astype("f4"),gr=gr.astype("f4"),cor=cor.astype("u1"),vz=vz)
# telhado: alto e liso (a segunda diferença é quase zero)
t=cv2.medianBlur(top.astype("f4"),3);rug=np.minimum(abs(np.roll(t,1,0)+np.roll(t,-1,0)-2*t),abs(np.roll(t,1,1)+np.roll(t,-1,1)-2*t));verde=cor[...,1].astype(int)-cor[...,0]>14;liso=uniform_filter(((top-bai<.9)&(rug<.35)).astype(float),3)
a=((n>2.1)&(n<16)&(liso>.62)&~((verde)&(uniform_filter(verde.astype(float),7)>.7)&(rug>.12))).astype("u1");viad=abs((Z-150)*np.cos(.72)+(X-26)*np.sin(.72))<17;a[viad&(X>-60)]=0
a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((5,5),"u1"));lb,q=label(a);casas=[]
for i in range(1,q+1):
    m1=lb==i;ar=m1.sum()*R*R
    if ar<16:continue
    ys,xs=np.nonzero(m1);(cx,cz),(w,d),g=cv2.minAreaRect(np.c_[xs,ys].astype("f4"));w=(w+1)*R+.6;d=(d+1)*R+.6
    if ar/(w*d)<.5 or min(w,d)<3:continue
    h=float(np.percentile(n[m1],85));lo=float(np.percentile(n[m1],15));c=np.median(cor[m1],0).astype(int)
    casas.append([round(X0+(cx+.5)*R,1),round(Z0+(cz+.5)*R,1),round(w,1),round(d,1),round(g,1),round(h,1),round(lo,1),"%02x%02x%02x"%tuple(c)])
# árvores: picos da copa fora das casas
cas=cv2.dilate((np.isin(lb,[i for i in range(1,q+1) if (lb==i).sum()*R*R>=14])).astype("u1"),np.ones((3,3),"u1"))
c=np.where((cas>0)|(viad&(X>-60))|(n<2.5),0,n).clip(0,38);cs=gaussian_filter(c,1.1);p=(cs==maximum_filter(cs,7))&(cs>2.8);arv=[]
g8=cor.astype(float)
for j,i in zip(*np.nonzero(p)):
    h=float(c[max(0,j-2):j+3,max(0,i-2):i+3].max());k=g8[max(0,j-2):j+3,max(0,i-2):i+3].mean((0,1));arv.append([round(X0+(i+.5)*R,1),round(Z0+(j+.5)*R,1),round(h,1),*map(int,k)])
json.dump(dict(casas=casas,arv=arv),open("/tmp/ch/coisas.json","w"));print(len(casas),len(arv),np.percentile([a[2] for a in arv],[10,50,90,99]))
f,a=plt.subplots(figsize=(17,20));a.imshow((cor*1.3).clip(0,255).astype("u1"),extent=[X0,X1,Z1,Z0])
for x,z,w,d,g,h,lo,c in casas:
    b=cv2.boxPoints(((x,z),(w,d),g));a.plot(*np.r_[b,b[:1]].T,"r-",lw=1.4);a.text(x,z,f"{h:.0f}",color="yellow",fontsize=7)
a.scatter([t[0] for t in arv],[t[1] for t in arv],s=2,c="cyan");a.set_xticks(range(X0,X1+1,20));a.set_yticks(range(Z0,Z1+1,20));a.grid(alpha=.25);plt.tight_layout();plt.savefig("/tmp/ch/pl_coisas.jpg",dpi=75)
