import sys, shutil, struct, random, segno
from lib import *
OUT=os.environ.get('OUT','../Izzis-Brand-Kit'); shutil.rmtree(OUT,ignore_errors=True)
def d(*a): p=os.path.join(OUT,*a); os.makedirs(os.path.dirname(p),exist_ok=True); return p
png=[]  # [svg, out, width, density]
X0,Y0,X1,Y1=bbox(WORD); NAME='Bubble Tea + Corndogs'
def fitw(s,font,w,x,top):
    t=text(s,font,1000); b=t.bounds; t=scale(t,w/(b[2]-b[0])); b=t.bounds; return move(t,x-b[0],top-b[1])
STACK=WORD+[fitw(NAME,'famb',X1-X0,X0,520)]
SIDE=WORD+[merge(text('Bubble Tea','famb',560,4420,-489),text('+ Corndogs','famb',560,4420,60))]
def badge(bg,a,b,r=1000):
    t='syrup' if bg=='guava' else a  # small milk text on guava is too soft to read
    s=[(circle(0,0,r),bg)]
    s+=place(WORD,[a,b],0,-10,w=1350)
    s+=[(arc_text(NAME,'famb',165,765,-90,track=.045),t),(arc_text('Peterborough, Ontario','famb',165,882,90,track=.045,inside=True),t)]
    s+=[(circle(sx*823,0,34),b) for sx in(-1,1)]
    return s
WAYS={'for-light-backgrounds':('berry','syrup','syrup'),'for-dark-backgrounds':('milk','guava','milk'),'for-pink-backgrounds':('milk','syrup','milk'),'one-colour-black':('black',)*3,'one-colour-white':('white',)*3}
MARKS={'1-wordmark':(WORD,'wordmark',7000),'2-with-name-stacked':(STACK,'with-name-stacked',7000),'3-with-name-side':(SIDE,'with-name-side',8000),'4-symbol':(SYM,'symbol',3200)}
def emit(folder,base,items,pxw,pad=0,title="Izzi's logo"):
    x0,y0,x1,y1=bbox([p for p,_ in items]); s=Scene(x1-x0+2*pad,y1-y0+2*pad,[(move(p,pad-x0,pad-y0),c) for p,c in items],unit='')
    v=d('1-Logos',folder,'SVG (web and design)',base+'.svg'); open(v,'w').write(s.svg(title))
    s.pdf(d('1-Logos',folder,'PDF (print, CMYK)',base+'.pdf'),width_pt=720,title=title)
    s.eps(d('1-Logos',folder,'EPS (signs, embroidery)',base+'.eps'))
    png.append([v,d('1-Logos',folder,'PNG (transparent)',base+'.png'),pxw,300])
if 'logos' in sys.argv or len(sys.argv)<2:
    for f,(parts,nm,px) in MARKS.items():
        for w,c in WAYS.items(): emit(f,f'izzis-{nm}-{w}',list(zip(parts,c)),px)
    for nm,c in {'pink':('guava','milk','syrup'),'dark':('syrup','milk','guava'),'cream':('milk','berry','syrup'),'taro':('taro','syrup','milk'),'matcha':('matcha','syrup','milk'),'mango':('mango','syrup','milk')}.items():
        emit('5-round-badge',f'izzis-badge-{nm}',badge(*c),5000,title="Izzi's badge")
    # approved website logo vs these outlines, for the pixel check
    open('check-new.svg','w').write(Scene(4210,1920,[(move(p,90,1480),c) for p,c in zip(WORD,('milk','syrup'))],unit='').svg())
# ---- pattern
def pattern(bg,a,b,W=1200):
    random.seed(4); S0=[]; pts=[(150,170,'d',18),(520,110,'s',-24),(880,220,'d',-38),(1130,520,'s',30),(300,560,'s',52),(690,520,'d',64),(130,900,'d',-28),(500,960,'s',8),(860,860,'d',12),(1090,1010,'s',-50)]
    dogb=move(dog,-2765,560); st=move(straw,-160,465)
    for x,y,k,r in pts: S0.append((move(rot(scale(dogb if k=='d' else st,.2 if k=='d' else .21),r),x,y),a))
    for x,y in [(330,290),(700,300),(1040,60),(490,750),(930,560),(80,520),(310,1100),(690,1130),(1010,730),(300,800),(1180,250),(860,1110),(80,1130)]: S0.append((circle(x,y,38),b))
    return S0
def tiles(bg,a,b,w,h,s,ox=0,oy=0,m=0):
    t=pattern(bg,a,b); it=[(rrect(-m,-m,w+2*m,h+2*m),bg)]; T_=1200*s
    for i in range(math.floor((-m-ox)/T_)-1,math.ceil((w+m-ox)/T_)+1):
        for j in range(math.floor((-m-oy)/T_)-1,math.ceil((h+m-oy)/T_)+1):
            for p,c in t:
                q=T(p,a=s,d=s,e=ox+i*T_,f=oy+j*T_); B=q.bounds
                if B[2]>-m and B[0]<w+m and B[3]>-m and B[1]<h+m: it.append((q,c))
    return it
PAT={'pink':('guava','milk','syrup'),'dark':('syrup','guava','milk'),'cream':('milk','berry','syrup'),'taro':('taro','milk','syrup'),'mango':('mango','milk','syrup'),'matcha':('matcha','milk','syrup')}
for nm,c in PAT.items():
    s=Scene(1200,1200,tiles(*c,1200,1200,1),unit=''); v=d('4-Pattern','Repeating tile SVG',f'izzis-pattern-{nm}.svg'); open(v,'w').write(s.svg("Izzi's pattern"))
    png.append([v,d('4-Pattern','Repeating tile PNG',f'izzis-pattern-{nm}.png'),3600,300])
Scene(304.8,457.2,tiles(*PAT['pink'],304.8,457.2,.0635,m=3.175)).pdf(d('4-Pattern','Print sheets 12x18 in (CMYK)','izzis-pattern-sheet.pdf'),bleed=3.175,slug=8,title="Izzi's pattern sheets",more=[Scene(304.8,457.2,tiles(*c,304.8,457.2,.0635,m=3.175)) for k,c in PAT.items() if k!='pink'])
# ---- print-ready layouts, mm, 1/8 in bleed
B=3.175; URL='https://izzispeterborough.square.site/'
def full(w,h,c): return (rrect(-B,-B,w+2*B,h+2*B),c)
def qr(x,y,size,c):
    m=[list(r) for r in segno.make(URL,error='m').matrix]; k=size/len(m); p=pathops.Path(); pen=p.getPen()
    for j,r in enumerate(m):
        i=0
        while i<len(r):
            if r[i]:
                e=i
                while e<len(r) and r[e]: e+=1
                rrect(x+i*k,y+j*k,(e-i)*k,k).draw(pen); i=e
            else: i+=1
    return (p,c)
def lines(ls,x,y,size,lead,c,font='fam',anchor='l'): return [(text(l,font,size,x,y+i*lead,anchor),c) for i,l in enumerate(ls)]
W,H=88.9,50.8
f=Scene(W,H,[full(W,H,'guava'),*place(WORD,['milk','syrup'],W/2,H/2+.6,w=60)])
b=Scene(W,H,[full(W,H,'milk'),*place(SYM,['berry','syrup'],7,7,h=13.5,anchor='lt'),
  *lines(['1135 Lansdowne St W, Unit 21','Peterborough, ON K9J 7M2','(705) 741-2990'],7,33.6,2.95,4.2,'syrup'),(text(NAME,'famb',2.95,7,28.6),'berry'),
  qr(W-7-22,H/2-13.2,22,'syrup'),(text('Scan to order','famb',2.95,W-18,H/2+13.6,'m'),'syrup')])
f.pdf(d('5-Print-ready','izzis-business-card-3.5x2in.pdf'),bleed=B,slug=8,title="Izzi's business card",more=[b])
R=76.2; seals=[]
for c in (('guava','milk','syrup'),('taro','syrup','milk'),('matcha','syrup','milk'),('mango','syrup','milk'),('syrup','milk','guava')):
    seals.append(Scene(R,R,[full(R,R,c[0]),*[(T(p,a=R/2150,d=R/2150,e=R/2,f=R/2),k) for p,k in badge(*c)[1:]]]))
seals[0].pdf(d('5-Print-ready','izzis-round-stickers-3in.pdf'),bleed=B,slug=8,title="Izzi's round stickers",more=seals[1:])
W,H=279.4,431.8; days=[('Monday to Thursday','11 a.m. to 9 p.m.'),('Friday and Saturday','11 a.m. to 11 p.m.'),('Sunday','11 a.m. to 9 p.m.')]
o=[full(W,H,'guava'),*place(WORD,['milk','syrup'],W/2,34,w=212,anchor='mt')]
o+=[(text('Come in,','bodoni',46,W/2,205,'m'),'milk'),(text('it’s pouring','bodoni',46,W/2,250,'m'),'milk')]
for i,(a,c) in enumerate(days):
    y=313+i*19; o+=[(text(a,'famb',11.6,26,y),'syrup'),(text(c,'famb',11.6,W-26,y,'r'),'syrup')]
    if i: o.append((rrect(26,y-13.4,W-52,.5),'syrup'))
o+=[(text('Order for pickup: izzispeterborough.square.site','fam',8.4,W/2,392,'m'),'syrup')]
hours=Scene(W,H,o); hours.pdf(d('5-Print-ready','izzis-hours-poster-11x17in.pdf'),bleed=B,slug=8,title="Izzi's hours poster")
W,H=152.4,101.6
f=Scene(W,H,tiles(*PAT['pink'],W,H,.036,m=B))
b=Scene(W,H,[full(W,H,'milk'),(text('Have a','bodoni',19,W/2,33,'m'),'berry'),(text('TEAtasic day','bodoni',19,W/2,51.5,'m'),'berry'),*place(WORD,['berry','syrup'],W/2,H-10,w=34,anchor='mb')])
f.pdf(d('5-Print-ready','izzis-thank-you-card-6x4in.pdf'),bleed=B,slug=8,title="Izzi's thank you card",more=[b])
W,H=215.9,279.4
l=Scene(W,H,[*place(WORD,['berry','syrup'],20,16,w=46,anchor='lt'),*lines(['1135 Lansdowne St W, Unit 21','Peterborough, ON K9J 7M2','(705) 741-2990'],W-20,21.6,3.3,4.8,'syrup',anchor='r'),(full(W,H,'guava')[0] and rrect(-B,H-7,W+2*B,7+B),'guava')])
l.pdf(d('5-Print-ready','izzis-letterhead-8.5x11in.pdf'),bleed=B,slug=8,title="Izzi's letterhead")
# ---- social and web
def soc(name,w,h,items,scale_=1): v=f'soc-{name}.svg'; open(v,'w').write(Scene(w,h,items,unit='').svg()); png.append([v,d('6-Social-and-web',f'{name}.png'),w*scale_,72])
sq=lambda bg,a,b,k=.6:[(rrect(0,0,1080,1080),bg),*place(SYM,[a,b],540,540,h=1080*k)]
soc('profile-picture-pink',1080,1080,sq('guava','milk','syrup'),2); soc('profile-picture-dark',1080,1080,sq('syrup','milk','guava'),2)
soc('facebook-cover',1640,924,[*[i for n_,i in enumerate(tiles('guava','milk','syrup',1640,924,.5)) if not n_ or not(i[0].bounds[2]>380 and i[0].bounds[0]<1260 and i[0].bounds[3]>230 and i[0].bounds[1]<710)],*place(WORD,['milk','syrup'],820,470,w=760)],2)
for nm,c in PAT.items(): soc(f'instagram-highlight-{nm}',1080,1920,[(rrect(0,0,1080,1920),c[0]),*place(SYM,['syrup','milk'] if nm in('taro','mango','matcha') else [c[1],c[2]],540,960,h=430)])
soc('app-icon-1024',1024,1024,[(rrect(0,0,1024,1024),'guava'),*place(SYM,['milk','syrup'],512,512,h=640)])
ic=Scene(64,64,[(rrect(0,0,64,64,15),'guava'),*place(SYM,['milk','syrup'],32,32,h=47)],unit=''); v=d('6-Social-and-web','favicon.svg'); open(v,'w').write(ic.svg())
for z in (32,180,512): png.append([v,d('6-Social-and-web',f'favicon-{z}.png'),z,72])
# ---- colours
def ase(path,mode):
    bl=b''; names=[k for k in C if k not in('black','white')]
    for k in names:
        nm=("Izzi's "+k.capitalize()+'\0').encode('utf-16-be'); hx,cm=C[k]
        v=struct.pack('>4s3f',b'RGB ',*[int(hx[i:i+2],16)/255 for i in(1,3,5)]) if mode=='rgb' else struct.pack('>4s4f',b'CMYK',*[x/100 for x in cm])
        body=struct.pack('>H',len(nm)//2)+nm+v+struct.pack('>H',2 if mode=='rgb' else 2); bl+=struct.pack('>HI',1,len(body))+body
    open(path,'wb').write(b'ASEF'+struct.pack('>HHI',1,0,len(names))+bl)
ase(d('2-Colours','izzis-colours-screen-RGB.ase'),'rgb'); ase(d('2-Colours','izzis-colours-print-CMYK.ase'),'cmyk')
open(d('2-Colours','izzis-colours.css'),'w').write(':root{\n'+''.join(f'  --izzis-{k}: {C[k][0]};\n' for k in C if k not in('black','white'))+'}\n')
it=[]
for i,k in enumerate([k for k in C if k not in('black','white')]):
    y=i*39.9; ink='milk' if k in('syrup','berry') else 'syrup'; hx,cm=C[k]
    it+=[(rrect(0 if i else 0,y,215.9,40),k),(text(k.capitalize(),'bodoni',13,14,y+25),ink),*lines([hx,'RGB  '+'  '.join(str(int(hx[j:j+2],16)) for j in(1,3,5)),'CMYK  '+'  '.join(map(str,cm))],128,y+14,4.6,7.4,ink,'famb')]
Scene(215.9,279.4,it).pdf(d('2-Colours','izzis-colours-print-CMYK.pdf'),title="Izzi's colours")
# ---- fonts
f=FONTS['bodoni'][0]; nt=f['name']
for i,v in ((1,'Bodoni Moda Izzis'),(2,'Black Italic' and 'Italic'),(3,'BodoniModaIzzis-BlackItalic;1'),(4,'Bodoni Moda Izzis Black Italic'),(6,'BodoniModaIzzis-BlackItalic'),(16,'Bodoni Moda Izzis'),(17,'Black Italic')): nt.setName(v,i,3,1,0x409); 
for i in (21,22,25): nt.removeNames(nameID=i)
f.save(d('3-Fonts','Headlines - Bodoni Moda Black Italic.ttf'))
for w,s in ((400,'Regular'),(600,'SemiBold'),(700,'Bold')):
    g=instancer.instantiateVariableFont(TTFont(os.path.join(FD,'familjengrotesk_FamiljenGrotesk%5Bwght%5D.ttf')),{'wght':w},updateFontNames=False); m=g['name']
    leg='Familjen Grotesk' if w in(400,700) else 'Familjen Grotesk SemiBold'
    for i,v in ((1,leg),(2,'Bold' if w==700 else 'Regular'),(3,f'FamiljenGrotesk-{s};1'),(4,f'Familjen Grotesk {s}'),(6,f'FamiljenGrotesk-{s}'),(16,'Familjen Grotesk'),(17,s)): m.setName(v,i,3,1,0x409)
    g['OS/2'].usWeightClass=w; g['OS/2'].fsSelection=(g['OS/2'].fsSelection&~0x61)|(0x20 if w==700 else 0x40); g['head'].macStyle=1 if w==700 else 0
    g.save(d('3-Fonts',f'Text - Familjen Grotesk {s}.ttf'))
shutil.copy(FD+'/bodonimoda_OFL.txt',d('3-Fonts','Bodoni Moda licence.txt')); shutil.copy(FD+'/familjengrotesk_OFL.txt',d('3-Fonts','Familjen Grotesk licence.txt'))
json.dump(png,open('png.json','w'))
open(d('START HERE.txt'),'w').write('''IZZI'S BRAND KIT

Open Izzis-Brand-Guide.pdf first. The last page says which file to use for what.

1-Logos          Wordmark, with name (stacked and side), symbol, round badge.
                 Each comes for light, dark and pink backgrounds, plus plain black and plain white.
2-Colours        Swatch files for Adobe apps, a print sheet and a file for web developers.
3-Fonts          Install these to type in the brand fonts. Free for business use (licences inside).
4-Pattern        Repeating tiles and 12 x 18 inch print sheets.
5-Print-ready    Business card, stickers, hours poster, thank you card, letterhead.
                 Print colours, 1/8 inch bleed and trim marks included. Send the PDFs to the printer as they are.
6-Social-and-web Profile pictures, Facebook cover, Instagram highlight covers, website icon.

SVG, PDF and EPS files are vector: they stay sharp at any size, from a sticker to a storefront sign.
PNG files have a see-through background and are up to 8,000 pixels wide.

Before printing: check the address, phone and hours, and ask for a proof. Bright pink prints a little
quieter than it looks on a screen.
'''.replace('\n','\r\n'))
# pieces the guide needs
def sv(items,pad=0):
    x0,y0,x1,y1=bbox([p for p,_ in items]); return Scene(1,1,items,unit='').svg(vb=(x0-pad,y0-pad,x1-x0+2*pad,y1-y0+2*pad))
g={f'{k}:{w}':sv(list(zip(p,c))) for k,p in (('word',WORD),('stack',STACK),('side',SIDE),('sym',SYM)) for w,c in WAYS.items()}
for k,c in {'pink':('guava','milk','syrup'),'dark':('syrup','milk','guava'),'cream':('milk','berry','syrup')}.items(): g['badge:'+k]=sv(badge(*c))
g['word:bad']=sv(list(zip(WORD,('matcha','mango')))); g['word:low']=sv(list(zip(WORD,('taro','mango')))); g['colors']={k:C[k] for k in C}
json.dump(g,open('guide.json','w'))
