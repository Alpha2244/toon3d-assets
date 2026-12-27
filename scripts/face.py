# usage: python face.py portrait.png outdir   (needs mediapipe<0.10.22, python 3.12)
# Use pictures of INVENTED people (AI-generated or painted), front view, mouth closed, even light.
import sys,os,json,itertools,cv2,numpy as np,mediapipe as mp
img=cv2.imread(sys.argv[1]);os.makedirs(sys.argv[2],exist_ok=True)
fm=mp.solutions.face_mesh.FaceMesh(static_image_mode=True,max_num_faces=1,min_detection_confidence=.3)
r=fm.process(cv2.cvtColor(img,cv2.COLOR_BGR2RGB))
if not r.multi_face_landmarks: sys.exit('no face found: use a clearer front-facing picture')
H,W=img.shape[:2];P=np.array([[p.x*W,p.y*H,p.z*W] for p in r.multi_face_landmarks[0].landmark[:468]])
x0,y0=P[:,:2].min(0)-6;x1,y1=P[:,:2].max(0)+6;x0,y0=int(max(x0,0)),int(max(y0,0));x1,y1=int(min(x1,W)),int(min(y1,H))
cv2.imwrite(f'{sys.argv[2]}/tex.png',cv2.resize(img[y0:y1,x0:x1],(768,768),interpolation=cv2.INTER_LANCZOS4))
uv=[[(p[0]-x0)/(x1-x0),1-(p[1]-y0)/(y1-y0)] for p in P]
# 3D: x centred, y up, z toward camera, face height = 1
c=P.mean(0);h=P[:,1].max()-P[:,1].min();V=(P-c)/h*[1,-1,-1]
E=set();N={}
for a,b in mp.solutions.face_mesh.FACEMESH_TESSELATION:
    N.setdefault(a,set()).add(b);N.setdefault(b,set()).add(a)
T={tuple(sorted((a,b,d))) for a in N for b in N[a] for d in N[a]&N[b]}
def strip(up,low):
    out=[]
    for i in range(len(up)-1): out+=[(up[i],low[i],low[i+1]),(up[i],low[i+1],up[i+1])]
    return out
eyes=[([33,246,161,160,159,158,157,173,133],[33,7,163,144,145,153,154,155,133]),
      ([263,466,388,387,386,385,384,398,362],[263,249,390,373,374,380,381,382,362])]
for u,l in eyes: T|={t for t in strip(u,l) if len(set(t))==3}
lipU=[78,191,80,81,82,13,312,311,310,415,308];lipL=[78,95,88,178,87,14,317,402,318,324,308]
mouth={tuple(sorted(t)) for t in strip(lipU,lipL) if len(set(t))==3}
T={t for t in T if tuple(sorted(t)) not in mouth}
tris=[]
for a,b,d in T:
    n=np.cross(V[b]-V[a],V[d]-V[a]);tris.append([a,b,d] if n[2]>0 else [a,d,b])
skin=np.median(img[P[[50,280,151,4],1].astype(int),P[[50,280,151,4],0].astype(int)],axis=0)[::-1]
json.dump({'v':np.round(V,4).tolist(),'uv':np.round(uv,4).tolist(),'t':tris,
  'eyes':[[u[1:-1],l[1:-1]] for u,l in eyes],'lipL':lipL[1:-1],'skin':'#%02x%02x%02x'%tuple(int(x) for x in skin)},open(f'{sys.argv[2]}/face.json','w'))
print('ok',sys.argv[2],len(tris),'triangles')
