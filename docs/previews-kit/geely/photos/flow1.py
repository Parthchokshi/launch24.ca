import sys,os,numpy as np,rife
from PIL import Image
os.makedirs('mid',exist_ok=True)
def L(i):
    a=np.array(Image.open(f'spin/green-{i%48:02d}.webp').convert('RGBA')).astype('f4')/255
    return a[...,:3]*a[...,3:]+.6*(1-a[...,3:])
for i in range(int(sys.argv[1]),48,3):
    o=rife.run(L(i).astype('f4'),L(i+1).astype('f4'),.5)
    Image.fromarray((o*255).round().astype('u1')).save(f'mid/{i:02d}.png')
