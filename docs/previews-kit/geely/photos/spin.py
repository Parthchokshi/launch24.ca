import sys,os,cv2,numpy as np
os.environ['OMP_NUM_THREADS']='2'
import rife,onnxruntime as ort
from PIL import Image
c=sys.argv[1];os.makedirs('spin',exist_ok=True)
def save(rgb,a,k):
    im=np.dstack([np.clip(rgb,0,1)[...,::-1],np.clip(a,0,1)]);im=Image.fromarray((im*255+.5).astype('uint8'),'RGBA').crop((0,225,1500,835)).resize((1200,488),Image.LANCZOS)
    im.save(f'spin/{c}-{k:02d}.webp',quality=80,alpha_quality=80,method=5)
L={i:rife.load(c,i) for i in range(1,25)}
for i in range(1,25):
    a=L[i];b=L[i%24+1];save(a[...,:3],a[...,3],2*(i-1))
    # colour from mid-grey plate, alpha from the same model on white minus black
    W=rife.run(rife.on(a,(1,1,1)),rife.on(b,(1,1,1)),.5);B=rife.run(rife.on(a,(0,0,0)),rife.on(b,(0,0,0)),.5)
    al=1-(W-B).mean(2);al=np.clip(al,0,1);al[al<.02]=0;al=np.where(al>.93,1,al)
    m=(al>.93).astype('uint8');m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15)));al=np.where(m>0,1,al)
    rgb=np.where(al[...,None]>.05,B/np.maximum(al[...,None],.05),0)
    if i in (1,2,11,12,13,14,23,24):
        G=rife.run(rife.on(a,(.4,.4,.4)),rife.on(b,(.4,.4,.4)),.5)
        m=(al>.6).astype('uint8');p=cv2.copyMakeBorder(m,60,60,60,60,cv2.BORDER_CONSTANT)
        m2=cv2.morphologyEx(p,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(71,71)))[60:-60,60:-60]
        u=((a[...,3]>.9)|(b[...,3]>.9))
        m2[690:]=m[690:];m2[:405]=m[:405];m2=(m2>0)&u;m2=cv2.erode(m2.astype('uint8'),np.ones((3,3)))
        al=np.maximum(al,cv2.GaussianBlur(m2.astype('float32'),(3,3),0))
        rgb=np.where(al[...,None]>.05,np.clip((G-(1-al[...,None])*.4)/np.maximum(al[...,None],.05),0,1),0)
    save(rgb,al,2*i-1)
