import cv2,numpy as np,onnxruntime as ort
from PIL import Image
o=ort.SessionOptions();o.intra_op_num_threads=2
S=ort.InferenceSession('esr.onnx',o,providers=['CPUExecutionProvider']);i=S.get_inputs()[0];print(i.name,i.shape,i.type)
def up(x):
    x=x[...,::-1].transpose(2,0,1)[None].astype('float32').copy();return np.clip(S.run(None,{i.name:x})[0][0].transpose(1,2,0)[...,::-1],0,1)
for c in ('green','white','black','grey','silver'):
    im=cv2.imread(f'../a/f/{c}-1.png',-1)[225:835,340:1160].astype('float32')/255;a=im[...,3:]
    r=im[...,:3]*a+(1-a)*.6
    u=np.zeros((2440,3280,3),'float32')
    for y in range(0,610,104):
        for x in range(0,820,104):
            y0,x0=max(0,y-12),max(0,x-12);t=r[y0:min(610,y+116),x0:min(820,x+116)]
            H,W=t.shape[:2];t=cv2.copyMakeBorder(t,0,128-H,0,128-W,cv2.BORDER_REPLICATE)
            v=up(t)[(y-y0)*4:,(x-x0)*4:];h=min(416,2440-y*4);w=min(416,3280-x*4)
            if h>0 and w>0:u[y*4:y*4+h,x*4:x*4+w]=v[:h,:w]
    A=cv2.resize(a,(3280,2440),interpolation=cv2.INTER_CUBIC)[...,None].clip(0,1)
    rgb=np.where(A>.05,np.clip((u-(1-A)*.6)/np.maximum(A,.05),0,1),0)
    Image.fromarray((np.dstack([rgb[...,::-1],A])*255+.5).astype('uint8'),'RGBA').resize((1640,1220),Image.LANCZOS).save(f'front-{c}.webp',quality=84,method=5)
