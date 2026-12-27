"""acha a câmera de cada foto a partir de pontos conhecidos e devolve raios; dimensões duvidosas entram como incógnitas"""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as R
W=62.  # x da aresta entre a frente e a ponta
# incógnitas de forma: H (altura da tampa), F (face da frente do corpo), P (altura do prisma), A (eixo da lente), Zc (frente da tampa da lente)
D0=dict(H=64.3,F=27.5,P=82.,A=32.6,Zc=56.,B1=52.2,X=4.2,Xt=4.2)
nomes=list(D0)
def pts(d):
    H,F,P,A,Zc,B1,X,Xt=[d[n] for n in nomes]
    return {
    "1":[((62,0,F),(1385,1050)),((62,B1,F),(1385,468)),((-62,0,F),(82,935)),((-62,B1,F),(52,403)),((X,A,Zc),(637,728)),((62,H,F),(1392,312)),((-62,H,F),(58,262)),((X,P,20),(742,82))],
    "2":[((-62,0,0),(1290,1030)),((62,0,0),(62,908)),((-62,B1,0),(1300,445)),((62,B1,0),(32,348)),((-62,H,0),(1300,318)),((62,H,0),(38,262))],
    "3":[((62,H,F),(97,440)),((-62,H,F),(1375,575)),((-59,H,1),(1335,825)),((59,H,1),(125,712)),((X,A,Zc),(750,118)),((-60,3,F),(1530,350)),((62,B1,F),(140,392)),((50.6,H+7.8,13.9),(172,605)),((-51.6,H+6.7,14.3),(1222,715)),((50.6,H,24.9),(200,467))],
    "4":[((59,0,0),(75,207)),((-59,0,0),(1290,270)),((-62,0,F),(1290,560)),((62,0,F),(110,480)),((Xt,0,20),(600,447))]}
C={"1":(-230*1.6,-110*1.6),"2":(-260*1.6,-130*1.6),"3":(-180*1.6,-130*1.6),"4":(-200*1.5,-210*1.5)}
esc={"1":1.6,"2":1.6,"3":1.6,"4":1.5}
pp={k:(700*esc[k]+C[k][0],466*esc[k]+C[k][1]) for k in C}
ini={"1":([0,0.35,0],[0,0,600]),"2":([0,np.pi+.3,0],[0,0,600]),"3":([-1.0,np.pi,0],[0,0,600]),"4":([1.2,np.pi,0],[0,0,600])}
def proj(q,X,k):
    X=np.atleast_2d(np.asarray(X,float))-[0,35,20]; c=R.from_rotvec(q[:3]).apply(X)+[q[3],q[4],-q[5]]
    f=q[6]*esc[k]*1000; return np.c_[pp[k][0]+f*c[:,0]/-c[:,2],pp[k][1]-f*c[:,1]/-c[:,2]]
def raio(q,k,uv):
    f=q[6]*esc[k]*1000; d=np.array([(uv[0]-pp[k][0])/f,-(uv[1]-pp[k][1])/f,-1.]); r=R.from_rotvec(q[:3]).inv(); return r.apply(-np.array([q[3],q[4],-q[5]]))+[0,35,20], r.apply(d)
def plano(q,k,uv,eixo,val): o,d=raio(q,k,uv); t=(val-o[eixo])/d[eixo]; return (o+t*d).round(1)
def ajustar():
    F0=3.0; melhor={}
    def res(v,k): P=pts(D0)[k]; return (proj(np.r_[v,F0],[p[0] for p in P],k)-[p[1] for p in P]).ravel()
    for k in "1234":
        m=None
        for rx in np.arange(-1.5,1.6,.5):
            for ry in np.arange(0,6.28,.7):
              for rz in (0,3.14):
                rv=(R.from_euler("z",rz)*R.from_euler("x",rx)*R.from_euler("y",ry)).as_rotvec()
                s=least_squares(res,[*rv,0,0,450],args=(k,),x_scale=[.1,.1,.1,10,10,100],max_nfev=60)
                if s.x[5]>100 and (m is None or s.cost<m.cost): m=s
        melhor[k]=m.x; print(k,np.sqrt(2*m.cost/len(m.fun)).round(1),m.x.round(2))
    def tudo(v):
        d=dict(zip(nomes,v[:8])); P=pts(d); r=[(v[:8]-list(D0.values()))*2]
        for i,k in enumerate("1234"): q=np.r_[v[9+6*i:15+6*i],v[8]]; r.append((proj(q,[p[0] for p in P[k]],k)-[p[1] for p in P[k]]).ravel())
        return np.concatenate(r)
    v0=np.r_[list(D0.values()),F0,*[melhor[k] for k in "1234"]]; s=least_squares(tudo,v0,x_scale=np.r_[np.ones(8),.3,np.tile([.1,.1,.1,10,10,100],4)],loss="soft_l1",f_scale=8)
    d=dict(zip(nomes,s.x[:8].round(1))); print(d,"f",s.x[8],"custo",s.cost); Q={k:np.r_[s.x[9+6*i:15+6*i],s.x[8]] for i,k in enumerate("1234")}
    for k in "1234": P=pts(d)[k]; print(k,(proj(Q[k],[p[0] for p in P],k)-[p[1] for p in P]).round(0).astype(int).tolist())
    np.savez("/tmp/om2/poses.npz",**Q); return d,Q
if __name__=="__main__": ajustar()

