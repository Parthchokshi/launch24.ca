import cv2,numpy as np,json
box={1:(676,590,814,634),2:(524,590,655,634),3:(318,590,426,634),4:(200,590,276,634),5:(92,590,136,634),21:(1363,590,1406,634),22:(1224,590,1299,634),23:(1074,590,1182,634),24:(845,590,976,634),
9:(1314,570,1374,612),10:(1190,570,1276,612),11:(1030,570,1146,612),12:(832,570,966,612),13:(680,574,816,622),14:(534,570,668,612),15:(354,570,470,612),16:(224,570,310,612),17:(126,570,186,612)}
Q={};T=[]
for i,(x0,y0,x1,y1) in box.items():
    im=cv2.imread(f'../a/f/white-{i}.png',-1)[...,:3].mean(2);c=im[y0:y1,x0:x1]
    n,l,s,_=cv2.connectedComponentsWithStats((c>140).astype('uint8'));k=[j for j in range(1,n) if s[j][4]>8 and s[j][3]>5 and s[j][3]<24 and s[j][0]>0 and s[j][0]+s[j][2]<x1-x0]
    m=np.isin(l,k);ys,xs=np.where(m)
    # each letter: top & bottom
    top=np.polyfit([s[j][0]+s[j][2]/2 for j in k],[s[j][1] for j in k],1);bot=np.polyfit([s[j][0]+s[j][2]/2 for j in k],[s[j][1]+s[j][3] for j in k],1)
    a,b=xs.min(),xs.max()+1
    q=[(a,np.polyval(top,a)),(b,np.polyval(top,b)),(b,np.polyval(bot,b)),(a,np.polyval(bot,a))]
    Q[i]=[[round((x+x0)*.8,1),round((y+y0-225)*.8,1)] for x,y in q];print(i,len(k),Q[i])
json.dump(Q,open('quads.json','w'))
