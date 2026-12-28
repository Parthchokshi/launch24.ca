import cv2,numpy as np
from PIL import Image
cv2.setNumThreads(4)
K=2.6;TW,TH=150,61
def rgba(i):return np.array(Image.open(f'spin/green-{i%48:02d}.webp').convert('RGBA')).astype('f4')/255
def on(a):return a[...,:3]*a[...,3:]+.6*(1-a[...,3:])
clahe=cv2.createCLAHE(3,(12,6))
g=lambda x:clahe.apply((cv2.cvtColor(x.astype('f4'),cv2.COLOR_RGB2GRAY)*255).astype('u1'))
D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);D.setFinestScale(1);D.setVariationalRefinementIterations(10)
yy,xx=np.mgrid[0:488,0:1200].astype('f4')
warp=lambda im,F:cv2.remap(im,xx+F[...,0],yy+F[...,1],cv2.INTER_LINEAR)
atlas=np.full((TH*12,TW*8,3),128,'u1');mx=0;err=[]
for i in range(48):
    a,b=rgba(i),rgba(i+1);m=np.array(Image.open(f'mid/{i:02d}.png')).astype('f4')/255
    al=((abs(m-.6).max(2)>.05)).astype('f4');al=cv2.morphologyEx(al,cv2.MORPH_CLOSE,np.ones((9,9)));al=cv2.erode(al,np.ones((5,5)))
    out=[]
    for s in(a,b):
        F=D.calc(g(m),g(on(s)),None);F=np.dstack([cv2.medianBlur(F[...,c].copy(),5) for c in(0,1)])
        # carry motion outward past the outline
        acc=np.zeros_like(F);w=np.zeros(F.shape[:2],'f4')
        for sg in(4,16,60):
            k=cv2.GaussianBlur(al,(0,0),sg);v=cv2.GaussianBlur(F*al[...,None],(0,0),sg);n=v/np.maximum(k,1e-4)[...,None];u=np.clip(k*30,0,1)*(1-w);acc+=n*u[...,None];w+=u
        F=F*al[...,None]+(1-al[...,None])*acc
        q=cv2.resize(cv2.GaussianBlur(F,(0,0),2.5),(TW,TH),interpolation=cv2.INTER_AREA);mx=max(mx,abs(q).max());out.append(np.clip(np.round(128+q*K),0,255).astype('u1'))
    r,c=divmod(i,8)
    for j,q in enumerate(out):atlas[(r+6*j)*TH:(r+6*j+1)*TH,c*TW:(c+1)*TW,:2]=q
    U=[cv2.resize((q.astype('f4')-128)/K,(1200,488)) for q in out]
    p=lambda s:np.dstack([s[...,:3]*s[...,3:],s[...,3:]])
    h=.5*warp(p(a),U[0])+.5*warp(p(b),U[1]);h=h[...,:3]+.6*(1-h[...,3:]);z=.5*on(a)+.5*on(b)
    err.append((abs(h-m).mean()*255,abs(z-m).mean()*255))
Image.fromarray(atlas).save('flow.png',optimize=True);Image.fromarray(atlas).save('flow.webp',lossless=True,method=6)
print('max',mx,'clip',127/K);e=np.array(err);print('warp err',e[:,0].round(1).tolist());print('fade',e[:,1].mean())
rows=[]
for i in(2,8,14,26,34,45,47):
    a,b=rgba(i),rgba(i+1);r,c=divmod(i,8);U=[cv2.resize((atlas[(r+6*j)*TH:(r+6*j+1)*TH,c*TW:(c+1)*TW,:2].astype('f4')-128)/K,(1200,488)) for j in(0,1)]
    row=[]
    for t in(.25,.5,.75):
        h=(1-t)*warp(p(a),U[0]*2*t)+t*warp(p(b),U[1]*2*(1-t));row.append(h[...,:3]+.6*(1-h[...,3:]))
    rows.append(np.hstack(row))
Image.fromarray((np.vstack(rows)*255).clip(0,255).astype('u1')).resize((1950,1850)).save('flowchk.jpg',quality=88)
