import cv2,numpy as np,onnxruntime as ort,time,sys
o=ort.SessionOptions();o.intra_op_num_threads=2;o.enable_mem_reuse=False;S=ort.InferenceSession('rife49_ensemble_True_scale_1_sim.onnx',o,providers=['CPUExecutionProvider'])
def load(c,i): return cv2.imread(f'../a/f/{c}-{i}.png',-1).astype('float32')/255
def on(im,bg): a=im[...,3:];return im[...,:3]*a+(1-a)*np.float32(bg)
def pad(x): h,w=x.shape[:2];H=-(-h//64)*64;W=-(-w//64)*64;return cv2.copyMakeBorder(x,0,H-h,0,W-w,cv2.BORDER_REPLICATE)
def run(a,b,t):
    f=lambda x:pad(x)[...,::-1].transpose(2,0,1)[None].astype('float32').copy()
    ins=S.get_inputs();d={ins[0].name:f(a),ins[1].name:f(b),ins[2].name:np.array([t],'float32')}
    o=S.run(None,d)[0][0].transpose(1,2,0)[...,::-1];return np.clip(o[:a.shape[0],:a.shape[1]],0,1)
if __name__=='__main__':
    print([(i.name,i.shape,i.type) for i in S.get_inputs()]);T=[]
    for i,j in((1,2),(4,5),(9,10)):
        a,b=[on(load('green',k),(.88,.86,.82))[230:820] for k in(i,j)];t=time.time();m=run(a,b,.5);print(time.time()-t);T.append(np.hstack([a,m,b]))
    cv2.imwrite('mid.jpg',(np.vstack(T)*255).astype('uint8'))
