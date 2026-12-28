(function(){
'use strict';
var BASE='/p/@@SLUG/',$=function(i){return document.getElementById(i)},root=document.documentElement;
var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
var COL=[['green','Teal','#4f8a8c'],['white','White','#eef0f3'],['silver','Silver','#a9bccb'],['grey','Grey','#77797c'],['black','Black','#2c2d30']];
var color='green',plate='GEELY E5',named=false;
function clamp(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,t){return a+(b-a)*t}
function ss(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}

/* ---------- pictures: 24 photos plus the half steps between them, blended by a motion map ---------- */
var N=48,sets={},car=$('car'),cg=null,cx=null,queue=[],small=innerWidth<700;
function mod(f){return((f%N)+N)%N}
function set(c){return sets[c]||(sets[c]={blob:[],tex:[],run:0,on:false})}
function pic(blob){ /* decode away from the main thread when the browser can */
  if(window.createImageBitmap&&cg){var o={premultiplyAlpha:'premultiply'};if(small){o.resizeWidth=960;o.resizeHeight=390;o.resizeQuality='high'}
    return createImageBitmap(blob,o).catch(function(){return createImageBitmap(blob)}).catch(function(){return img(blob)})}
  return img(blob)}
function img(blob){return new Promise(function(ok,no){var i=new Image(),u=URL.createObjectURL(blob);i.onload=function(){URL.revokeObjectURL(u);ok(i)};i.onerror=no;i.src=u})}
/* nearest pictures first, reaching further ahead than behind */
function load(c,at){
  var s=set(c);if(s.on)return s;s.on=true;var run=++s.run,o=[],seen={},k;
  function add(f){f=mod(f);if(!seen[f]){seen[f]=1;o.push(f)}}
  for(k=0;k<=5;k++)add(at-k);add(at+1);for(k=1;k<N;k++){add(at+k*2);add(at+k*2+1);add(at-5-k)}for(k=0;k<N;k++)add(k);
  var i=0;function next(){if(i>=o.length||s.run!==run)return;var f=o[i++];
    (s.blob[f]?Promise.resolve(s.blob[f]):fetch(BASE+'spin/'+c+'-'+(f<10?'0':'')+f+'.webp').then(function(q){if(!q.ok)throw 0;return q.blob()}))
    .then(function(b){s.blob[f]=b;return pic(b)}).then(function(m){if(s.run===run)queue.push([s,run,f,m]);else if(m.close)m.close()}).catch(function(){}).then(next)}
  for(k=0;k<6;k++)next();return s}
function drop(c){var s=sets[c];if(!s)return;s.run++;s.on=false;if(cg)s.tex.forEach(function(t){if(t)cg.deleteTexture(t)});s.tex=[]}
/* hand the graphics chip one picture per frame, so loading never causes a hitch */
function feed(){var q=queue.shift();if(!q)return;if(q[0].run!==q[1]){if(q[3].close)q[3].close();return feed()}
  if(!cg)q[0].tex[q[2]]=q[3];else{q[0].tex[q[2]]=texture(q[3],0);if(q[3].close)q[3].close()}dirty=true}
function texture(im,mip){var g=cg,t=g.createTexture(),bmp=window.ImageBitmap&&im instanceof ImageBitmap;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!bmp);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);if(mip)g.generateMipmap(g.TEXTURE_2D);return t}

/* where the plate text sits in each photo: top-left, top-right, bottom-left (frame is 1200 x 488) */
var Q=@@QUADS;
function quad(f){if(f%2===0)return Q[f/2+1];var a=Q[(f-1)/2+1],b=Q[((f+1)/2)%24+1];if(!a||!b)return a||b?null:null;return a.map(function(p,i){return[(p[0]+b[i][0])/2,(p[1]+b[i][1])/2]})}
function text(c,q,t,bare){ /* plate space: text is 94 wide and 10.4 tall */
  c.save();c.transform((q[1][0]-q[0][0])/94,(q[1][1]-q[0][1])/94,(q[2][0]-q[0][0])/10.4,(q[2][1]-q[0][1])/10.4,q[0][0],q[0][1]);
  if(!bare){c.fillStyle='#20252b';c.fillRect(-7,-5,108,21)}
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='alphabetic';c.font='14.2px Michroma, sans-serif';
  var z=t==='GEELY E5'?1:1.42,w=c.measureText(t).width*z,k=Math.min(1,112/w),v=Math.max(k,.72)*z;c.translate(47,5.2+5.2*v);c.scale(k*z,v);c.lineWidth=.42;c.strokeStyle='#fff';c.lineJoin='round';c.strokeText(t,0,0);c.fillText(t,0,0);c.restore()}

/* headlight centres in each photo (0-based half steps, 1200 x 488) */
var HL={0:[[388,208],[804,208]],2:[[316,206],[696,204]],4:[[204,204],[524,206]],6:[[152,206],[404,208]],8:[[256,212]],10:[[160,218]],38:[[1040,220]],40:[[952,214]],42:[[800,206],[1052,206]],44:[[668,204],[1000,204]],46:[[500,204],[880,204]]};
function lamps(f){var a=HL[f];if(a)return a;if(f%2){var p=HL[f-1],q=HL[(f+1)%N];if(p&&q&&p.length===q.length)return p.map(function(v,i){return[(v[0]+q[i][0])/2,(v[1]+q[i][1])/2]});return p||q||[]}return[]}

/* ---------- sky ---------- */
var VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
var NZ='precision highp float;uniform vec2 r;uniform float p,t,hz,gy;'+
'float h(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}'+
'float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
'float fb(vec2 v){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(v);v=v*2.03+17.1;a*=.5;}return s;}';
/* baked once: A = clouds above the horizon, pavement grain below, pavement edge in green. B = the Bluffs. */
var FB=NZ+'uniform float m;void main(){vec2 u=gl_FragCoord.xy/r;float as=r.x/r.y;vec2 q=vec2((u.x-.5)*as,(u.y-hz)/(1.-hz)*.9);'+
' if(m<.5){float a,e=.35*n(vec2((q.x+as*.5)*90.,1.))+.2*n(vec2((q.x+as*.5)*300.,4.));if(u.y>=hz)a=fb(vec2(q.x/.9*1.5+3.,q.y*7.5+1.));else{float d=(gy-u.y)/gy,pz=1./(max(d,0.)+.09);vec2 g=vec2(q.x*pz*1.4,pz*3.);a=fb(g*9.)*.5+n(g*60.)*.5*smoothstep(0.,.5,d);}gl_FragColor=vec4(a,e,0.,1.);return;}'+
' vec4 c=vec4(0.);float x=q.x+as*.5;for(int i=0;i<2;i++){float fi=float(i);float len=mix(.95,.40,fi)*min(as,1.45);float e=1.-x/len;float top=mix(.060,.135,fi)*pow(clamp(e,0.,1.),mix(.55,.42,fi));'+
'  float rd=abs(n(vec2(x*mix(19.,11.,fi)+fi*9.,2.))-.5)*2.;top*=.74+.34*rd+.10*n(vec2(x*60.,fi));float y=u.y-hz+fi*.012;float base=-fi*.03*clamp(e*3.,0.,1.);'+
'  float tr=.0075*(1.+fi*.7)*(.55+.6*n(vec2(x*mix(210.,120.,fi),fi))+.35*n(vec2(x*mix(420.,300.,fi),fi)))*step(.02,e);'+
'  if(e>0.&&y<top+tr&&y>base){float g=abs(fb(vec2(x*mix(90.,58.,fi)+y*9.,y*13.))-.47)*3.4;float str=n(vec2(x*3.,y*130.));'+
'   float tree=smoothstep(-.004,.004,y-top);float sc=smoothstep(.45,.75,fb(vec2(x*34.,y*46.+4.)))*smoothstep(.42,.0,y/max(top,.001));'+
'   c=vec4((g*.72+.28*str)*.5,(.80+.32*smoothstep(0.,top,y))*.8,max(tree,sc*.75),fi>.5?1.:.5);}}gl_FragColor=c;}';
var FS=NZ+'uniform sampler2D A,B;'+
'vec3 k3(vec3 a,vec3 b,vec3 c){return p<.34?mix(a,b,smoothstep(0.,.34,p)):mix(b,c,smoothstep(.34,.8,p));}'+
'vec2 sun(){float as=r.x/r.y;return vec2(as*.5-mix(.095,.20,smoothstep(.5,1.6,as)),mix(-.035,mix(.27,.60,smoothstep(.6,1.2,as)),pow(p,1.15)));}'+
'vec3 sky(vec2 q){float y=max(q.y,0.);'+
' vec3 T=k3(vec3(.075,.10,.29),vec3(.27,.38,.67),vec3(.47,.72,.93)),M=k3(vec3(.35,.29,.53),vec3(.80,.60,.70),vec3(.67,.83,.94)),H=k3(vec3(1.,.55,.36),vec3(1.,.80,.56),vec3(.94,.97,.97));'+
' vec3 c=mix(H,M,smoothstep(0.,.24,y));c=mix(c,T,smoothstep(.12,.74,y));'+
' vec2 s=sun();float d=length((q-s)*vec2(1.,(1.-hz)/.9));vec3 W=k3(vec3(1.,.50,.26),vec3(1.,.74,.42),vec3(1.,.97,.88));'+
' c+=W*(exp(-d*3.4)*.42+exp(-d*13.)*.36)*mix(1.,.45,p);'+
' float cl=smoothstep(.47,.82,texture2D(A,vec2(q.x/(r.x/r.y)*.9+.5+.03*sin(t*.05),hz+.004+min(y/.9,1.)*(1.-hz))).r)*smoothstep(.03,.2,y)*smoothstep(1.1,.4,y);'+
' c=mix(c,k3(vec3(.93,.50,.48),vec3(1.,.80,.70),vec3(1.)),cl*mix(.42,.6,p));'+
' if(p<.16&&y>.22){vec2 g=floor(q*150.);float st=step(.9965,h(g))*smoothstep(.22,.75,y)*(1.-smoothstep(0.,.16,p));c+=st*(.5+.5*sin(t*1.6+h(g+3.)*40.))*.8*smoothstep(.55,.05,length(fract(q*150.)-.5));}return c;}'+
'void main(){vec2 u=gl_FragCoord.xy/r;float as=r.x/r.y;vec2 q=vec2((u.x-.5)*as,(u.y-hz)/(1.-hz)*.9);vec3 amb=k3(vec3(.34,.36,.60),vec3(1.,.82,.76),vec3(1.));vec3 c;'+
' if(u.y>=hz){c=sky(q);float sd=length((q-sun())*vec2(1.,(1.-hz)/.9));c=mix(c,k3(vec3(1.,.62,.36),vec3(1.,.90,.66),vec3(1.,1.,.96)),smoothstep(.034,.031,sd));}else{float dp=(hz-u.y);float w=(n(vec2(q.x*26./(1.+dp*14.),dp*210.-t*.35))-.5);'+
'  c=sky(vec2(q.x+w*.05,dp*2.3+abs(w)*.10))*vec3(.80,.86,.92);c=mix(c,vec3(.12,.25,.36)*amb,.18+.25*smoothstep(0.,.12,dp));'+
'  vec2 s=sun();float gl=smoothstep(.62,.9,n(vec2(q.x*46.,dp*340.-t*.8)))*exp(-abs(q.x-s.x)*(9.-dp*24.));c+=k3(vec3(1.,.5,.28),vec3(1.,.78,.5),vec3(1.))*gl*1.1;}'+
/* the Bluffs: far wall, then near wall */
' vec4 k=texture2D(B,u);if(k.a>.25){vec3 cl=mix(vec3(.55,.47,.40),vec3(.97,.90,.78),k.r*2.);cl*=k3(vec3(.50,.36,.52),vec3(1.12,.82,.66),vec3(1.02,1.,.97))*(k.g*1.25);cl=mix(cl,vec3(.17,.23,.21)*amb*1.05,k.b);c=mix(cl,sky(vec2(q.x,.03)),k.a>.75?.10:.40);}'+
/* lookout pavement */
' vec2 v=texture2D(A,u).rg;float ed=gy+.01*v.y;if(u.y<ed){float d=(gy-u.y)/gy;vec3 gr=vec3(.60,.62,.66)*(.80+.30*v.x);gr*=amb;vec3 rf=sky(vec2(q.x,.02+d*.5));c=mix(gr,rf,mix(.30,.14,smoothstep(0.,.7,d)));'+
'  c*=mix(.74,1.,smoothstep(0.,.05,d));c*=1.-.20*smoothstep(.5,1.,d);}'+
' c+=(h(gl_FragCoord.xy)-.5)/140.;gl_FragColor=vec4(c,1.);}';
function program(g,vs,fs,un){function mk(k,s){var o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)&&!g.isContextLost())console.warn(g.getShaderInfoLog(o));return o}
  var P=g.createProgram(),U={P:P};g.attachShader(P,mk(g.VERTEX_SHADER,vs));g.attachShader(P,mk(g.FRAGMENT_SHADER,fs));g.bindAttribLocation(P,0,'a');g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return null;un.split(' ').forEach(function(k){U[k]=g.getUniformLocation(P,k)});return U}
function tri(g,v){g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0)}
var pin=$('pin'),sky=$('sky'),gl=null,U=null,UB=null,BT=null;
function skyOn(){try{gl=sky.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'})}catch(_){gl=null}
  if(gl){U=program(gl,VS,FS,'r p t hz gy A B');UB=program(gl,VS,FB,'r p t hz gy m');if(U&&UB){tri(gl,[-1,-1,3,-1,-1,3]);BT=null}else gl=null}sky.style.display=gl?'':'none';pin.classList.toggle('nosky',!gl)}
skyOn();
sky.addEventListener('webglcontextlost',function(e){e.preventDefault();gl=null;sky.style.display='none';pin.classList.add('nosky')});
sky.addEventListener('webglcontextrestored',function(){skyOn();bake();dirty=true});
function bake(){if(!gl)return;var w=sky.width,h=sky.height,f=gl.createFramebuffer();if(BT)BT.forEach(function(t){gl.deleteTexture(t)});gl.useProgram(UB.P);gl.viewport(0,0,w,h);gl.uniform2f(UB.r,w,h);gl.uniform1f(UB.hz,HZ);gl.uniform1f(UB.gy,GY);gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  BT=[0,1].map(function(i){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(function(v){gl.texParameteri(gl.TEXTURE_2D,v[0],v[1])});
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.uniform1f(UB.m,i);gl.drawArrays(gl.TRIANGLES,0,3);return t});
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.useProgram(U.P);gl.uniform2f(U.r,w,h);gl.uniform1f(U.hz,HZ);gl.uniform1f(U.gy,GY);gl.uniform1i(U.A,0);gl.uniform1i(U.B,1)}
function paintSky(now){gl.uniform1f(U.p,light(cur));gl.uniform1f(U.t,(now-t0)/1000);gl.drawArrays(gl.TRIANGLES,0,3)}

/* ---------- the car ---------- */
var CV='attribute vec2 a;uniform vec4 R;uniform vec2 S,V;varying vec2 v;void main(){v=vec2(a.x,mix(V.x,V.y,a.y));vec2 q=(R.xy+v*R.zw)/S*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}';
/* two neighbouring pictures, each slid along the motion map to the exact angle, then plate, light and shade */
var CF='precision highp float;varying vec2 v;uniform sampler2D A,B,F,T;uniform float t,n,w,al,pa,dp;uniform vec2 o,sz,S;uniform vec3 px,py,cl;'+
'vec2 fl(float k){vec2 g=vec2(150.,61.);return(texture2D(F,(o*g+clamp(v*g,vec2(.5),g-.5)+vec2(0.,k*366.))/vec2(1200.,732.)).rg*255.-128.)/2.6/vec2(1200.,488.);}'+
'void main(){vec4 c;if(t<.001)c=texture2D(A,v);else c=mix(texture2D(A,v+fl(0.)*2.*t),texture2D(B,v+fl(1.)*2.*(1.-t)),t);'+
' vec3 f=vec3(v*vec2(1200.,488.),1.);if(pa>0.){vec2 g=vec2((dot(px,f)+7.)/108.,(dot(py,f)+5.)/21.);vec2 e=smoothstep(0.,.03,g)*smoothstep(0.,.03,1.-g);c.rgb=mix(c.rgb,texture2D(T,g).rgb*c.a,e.x*e.y*pa);}'+
' c.rgb*=1.-(1.-vec3(.478,.502,.682))*n;c.rgb=mix(c.rgb,vec3(1.,.588,.431)*c.a,.20*n*(1.-clamp((f.y-40.)/290.,0.,1.)));'+
' float k=clamp(dot(f.xy-vec2(1200.,0.),vec2(-1200.,300.))/1530000.,0.,1.);c.rgb=mix(c.rgb,mix(vec3(1.,.667,.431),vec3(.353,.275,.549),k)*c.a,mix(.26,.07,k)*w);'+
' float m=al;if(al<1.)m*=smoothstep(.405,.72,v.y);if(cl.x!=0.){vec2 q=vec2(gl_FragCoord.x/dp,S.y-gl_FragCoord.y/dp);float d=cl.y-q.x-(q.y+10.)/(S.y+20.)*120.;m*=clamp(.5+cl.x*d/1.5,0.,1.);}gl_FragColor=c*m;}';
var LV='attribute vec2 a;uniform vec4 R;uniform vec2 S;varying vec2 v;void main(){v=a*2.-1.;vec2 q=(R.xy+v*R.zw)/S*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}';
var LF='precision highp float;varying vec2 v;uniform float k,L;void main(){float d=length(v);if(d>1.)discard;vec4 c;'+
' if(k<.5){c=d<.07?mix(vec4(1.),vec4(.92,.95,1.,.85),d/.07):d<.22?mix(vec4(.92,.95,1.,.85),vec4(.745,.83,1.,.28),(d-.07)/.15):mix(vec4(.745,.83,1.,.28),vec4(.59,.70,1.,0.),(d-.22)/.78);}'+
' else c=mix(vec4(.87,.91,1.,k<1.5?.5:.4),vec4(.63,.745,1.,0.),d);c.a*=L;gl_FragColor=vec4(c.rgb*c.a,c.a);}';
var UC=null,UL=null,FT=null,PT=null,plateNow='',FI2=null;
function carOnGL(){try{cg=car.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'})}catch(_){cg=null}
  if(cg){UC=program(cg,CV,CF,'R S V A B F T t n w al pa dp o sz px py cl');UL=program(cg,LV,LF,'R S k L');if(!UC||!UL){cg=null;return}
    tri(cg,[0,0,1,0,0,1,1,1]);cg.enable(cg.BLEND);cg.useProgram(UC.P);['A','B','F','T'].forEach(function(k,i){cg.uniform1i(UC[k],i)});FT=PT=null;plateNow='';
    if(FI2)FT=texture(FI2,0);else{var i=new Image();i.onload=function(){FI2=i;if(cg)FT=texture(i,0);dirty=true};i.src=BASE+'spin/motion.webp'}}
  else cx=car.getContext('2d')}
carOnGL();
car.addEventListener('webglcontextlost',function(e){e.preventDefault();queue=[]});
car.addEventListener('webglcontextrestored',function(){Object.keys(sets).forEach(function(c){sets[c].tex=[];sets[c].run++;sets[c].on=false});carOnGL();old=null;wipe=1;load(color,Math.floor(shown||4))});
function plateTex(){var key=plate+fontsIn;if(key===plateNow)return;plateNow=key;var c=document.createElement('canvas');c.width=1024;c.height=256;var x=c.getContext('2d');x.scale(1024/108,256/21);x.translate(7,5);text(x,[[0,0],[94,0],[0,10.4]],plate);if(PT)cg.deleteTexture(PT);PT=texture(c,1)}
var fontsIn=0;
var W=0,H=0,D=1,Q1=1,HZ=.45,GY=.33,dirty=true,bar=44;
function size(){var b=pin.getBoundingClientRect();if(b.width===W&&b.height===H&&!size.again)return;size.again=false;W=b.width;H=b.height;D=Math.min(devicePixelRatio||1,W<700?2:1.6)*Q1;car.width=Math.round(W*D);car.height=Math.round(H*D);var s=(W<700?Math.min(devicePixelRatio||1,1.5)*.8:Math.min(1,1500/W))*Q1;sky.width=Math.round(W*s);sky.height=Math.round(H*s);
  var wide=W>=900;HZ=wide?.43:.41;GY=wide?.32:.335;bar=parseFloat(getComputedStyle(pin).top)||44;bake();dirty=true}
var FR=[.44,.56,.71,.81,.89,.93,.95,.93,.88,.81,.69,.54,.44];
function frac(f){var h=f/2,k=h>12?24-h:h,i=Math.floor(k),a=FR[Math.max(0,i-1)],b=FR[i],c=FR[Math.min(12,i+1)],d=FR[Math.min(12,i+2)],u=k-i;return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))}
/* scroll position -> turn of the car (half steps), with a rest at every caption */
var KEY=[[0,4],[.13,4],[.235,12],[.33,12],[.43,20],[.52,20],[.62,36],[.72,36],[.80,44],[.90,44],[1,48]];
function turn(p){for(var i=1;i<KEY.length;i++)if(p<=KEY[i][0]){var a=KEY[i-1],b=KEY[i];return lerp(a[1],b[1],ss(a[0],b[0],p))}return 48}
var SK=[[0,0],[.13,.03],[.25,.17],[.35,.27],[.44,.62],[.7,.85],[1,1]];function light(p){for(var i=1;i<SK.length;i++)if(p<=SK[i][0])return lerp(SK[i-1][1],SK[i][1],(p-SK[i-1][0])/(SK[i][0]-SK[i-1][0]));return 1}
var target=0,cur=-1,drag=0,vel=0,beats=[].slice.call(document.querySelectorAll('[data-beat]')),CUT=[0,.165,.375,.565,.765,1.01];
var lampOn=RM?1:0,intro=RM?0:-5,wipe=1,old=null;
function box(f){var wide=W>=900,land=H<480&&W>=600,low=!wide&&H<660;if(land){var lw=Math.min(W*.56/frac(f),H*.6/.275);return{w:lw,h:lw*488/1200,x:W*.70-lw/2,y:H-40-lw*.9*488/1200}}var fw=Math.min(W*(wide?.9:low?.86:.95)/frac(f),(wide?.405:.37)*H/.275,1700);return{w:fw,h:fw*488/1200,x:W*.5+(wide?W*.105:0)-fw/2,y:H-(wide?64:low?122:148)-fw*.9*488/1200}}
/* the car only turns through pictures that have arrived, and eases to catch up */
var shown=null,late=false;
function has(j){j=mod(j);return !!set(wipe<=0&&old?old:color).tex[j]&&(wipe<=0||wipe>=1||!old||!!sets[old].tex[j])}
function follow(want,dt){if(shown===null||!has(Math.floor(shown))){var k,f=Math.round(want);for(k=0;k<24;k++){if(has(f+k)){shown=k?f+k:has(Math.ceil(want))&&has(Math.floor(want))?want:f;break}if(has(f-k)){shown=f-k;break}}if(shown===null||k>23)return false}
  var i=Math.floor(shown),lim=want;if(want>shown){while(i<want&&has(i+1))i++;lim=Math.min(want,i)}else if(want<shown){while(i>want&&has(i-1))i--;lim=Math.max(want,i)}
  if(Math.abs(lim-want)>.001||Math.abs(lim-shown)>3)late=true;if(late){var st=(lim-shown)*(1-Math.pow(.86,dt));shown+=clamp(st,-.8*dt,.8*dt);if(Math.abs(want-shown)<.04)late=false;dirty=true}else shown=lim;return true}
function plateAt(i,t){var a=quad(mod(i)),b=quad(mod(i+1)),k=1;if(!a&&!b)return null;if(!a){a=b;k=t}else if(!b||t<.001){b=a;k=1-t}
  var q=a.map(function(p,j){return[lerp(p[0],b[j][0],t),lerp(p[1],b[j][1],t)]}),A=(q[1][0]-q[0][0])/94,B=(q[1][1]-q[0][1])/94,C=(q[2][0]-q[0][0])/10.4,E=(q[2][1]-q[0][1])/10.4,d=A*E-B*C;
  return{a:k,x:[E/d,-C/d,(C*q[0][1]-E*q[0][0])/d],y:[-B/d,A/d,(B*q[0][0]-A*q[0][1])/d]}}
function bind(u,t){cg.activeTexture(cg.TEXTURE0+u);cg.bindTexture(cg.TEXTURE_2D,t)}
function draw(sp){var p=light(sp),fx=shown,i=Math.floor(fx+1e-4),t=clamp(fx-i,0,1),k=mod(i);if(t<.002)t=0;var b=box(mod(fx));
  if(!cg){cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,W,H);var z=mod(Math.round(fx)),m=set(color).tex[z]||(old&&sets[old].tex[z]);if(m){cx.imageSmoothingQuality='high';cx.save();cx.drawImage(m,b.x,b.y,b.w,b.h);cx.translate(b.x,b.y);cx.scale(b.w/1200,b.w/1200);var q=quad(z);if(q)text(cx,q,plate);cx.restore()}port(sp,fx,b);return}
  if(cg.isContextLost())return;cg.viewport(0,0,car.width,car.height);cg.clearColor(0,0,0,0);cg.clear(cg.COLOR_BUFFER_BIT);if(!FT)t=0;plateTex();
  cg.useProgram(UC.P);cg.blendFunc(cg.ONE,cg.ONE_MINUS_SRC_ALPHA);cg.uniform2f(UC.S,W,H);cg.uniform1f(UC.dp,D);cg.uniform1f(UC.t,t);cg.uniform2f(UC.o,k%8,Math.floor(k/8));cg.uniform1f(UC.n,1-ss(0,.36,p));cg.uniform1f(UC.w,ss(0,.2,p)*(1-ss(.36,.72,p)));
  var pl=plateAt(i,t);cg.uniform1f(UC.pa,pl?pl.a:0);if(pl){cg.uniform3fv(UC.px,pl.x);cg.uniform3fv(UC.py,pl.y)}bind(2,FT);bind(3,PT);
  function put(s,side){var a=s.tex[k],c=s.tex[mod(i+1)]||a;if(!a)return;bind(0,a);bind(1,c);cg.uniform3f(UC.cl,side,side?b.x+b.w*wipe+60:0,0);
    /* soft reflection on the pavement, then the car */
    cg.uniform1f(UC.al,.10);cg.uniform2f(UC.V,.405,.895);cg.uniform4f(UC.R,b.x,b.y+b.h*1.81,b.w,-b.h);cg.drawArrays(cg.TRIANGLE_STRIP,0,4);
    cg.uniform1f(UC.al,1);cg.uniform2f(UC.V,0,1);cg.uniform4f(UC.R,b.x,b.y,b.w,b.h);cg.drawArrays(cg.TRIANGLE_STRIP,0,4)}
  if(old&&wipe<1){put(sets[old],wipe>0?-1:0);if(wipe>0)put(set(color),1)}else put(set(color),0);
  var L=lampOn*(1-ss(.16,.40,p));if(L>.01){cg.useProgram(UL.P);cg.blendFunc(cg.ONE,cg.ONE);cg.uniform2f(UL.S,W,H);var A=lamps(k),B=lamps(mod(i+1)),S=b.w/1200;
    var glow=function(v,l){if(l<.01)return;var x=b.x+v[0]*S,y=b.y+v[1]*S,r=150*S*(.8+.2*L);cg.uniform1f(UL.L,l);[[x,y,r,r],[x,y,r*1.2,r*1.2*.014],[x+(v[0]-600)*S*.16,b.y+b.h,r*2.2,r*2.2*.17]].forEach(function(g,j){cg.uniform1f(UL.k,j);cg.uniform4f(UL.R,g[0],g[1],g[2],g[3]);cg.drawArrays(cg.TRIANGLE_STRIP,0,4)})};
    if(A.length===B.length)A.forEach(function(v,j){glow([lerp(v[0],B[j][0],t),lerp(v[1],B[j][1],t)],L)});else{A.forEach(function(v){glow(v,L*(1-t))});B.forEach(function(v){glow(v,L*t)})}}
  port(sp,fx,b)}
/* charge port marker rides on the front fender in photos 19 and 20 */
var pt=$('port'),ptOn=false;
function port(sp,fx,b){var show=sp>.585&&sp<.755&&Math.abs(fx-37)<3.4;if(show!==ptOn){ptOn=show;pt.classList.toggle('on',show)}if(show)pt.style.transform='translate3d('+(b.x+lerp(990,768,(fx-34)/8)*b.w/1200)+'px,'+(b.y+212*b.w/1200)+'px,0)'}
var beatNow=-1;function beat(p){var i=0;while(p>=CUT[i+1])i++;var z=i+(p>.4?10:0);if(z===beatNow)return;beatNow=z;beats.forEach(function(b,k){b.classList.toggle('on',k===i)});pin.classList.toggle('day',p>.4)}
var stage=$('stage'),top_=$('top'),last=0,tl=0;
function read(){var r=stage.getBoundingClientRect();target=clamp((bar-r.top)/(r.height-H),0,1);var past=r.bottom<bar+70;top_.classList.toggle('solid',past);top_.classList.toggle('day',!past&&target>.4);document.body.classList.toggle('past',past);return r.bottom>0}
var t0=performance.now(),ti=0,slow=0,seenF=0;
function tick(now){requestAnimationFrame(tick);if(document.hidden)return;var vis=read(),raw=now-last,dt=Math.min(50,raw)/16.7;last=now;feed();if(!vis&&cur>=0)return;
  if(cur<0||RM)cur=target;
  var d=target-cur;if(Math.abs(d)>.00005){cur+=d*(1-Math.pow(.88,dt));dirty=true}else cur=target;
  if(!ti){var a0=Math.floor(turn(cur)),go=true;if(RM||cur>.05){intro=0;lampOn=1;go=has(a0)}else for(var k=-5;k<=0;k++)go=go&&has(a0+k);if(go||now-t0>9000)ti=now;else intro=intro&&-5}
  var e=now-ti;if(ti&&intro){lampOn=e<200?0:e<280?.9:e<400?.15:clamp((e-400)/500,0,1);intro=-5*(1-ss(150,2400,e));if(e>2400){intro=0;lampOn=1}dirty=true}
  if(!grab&&(Math.abs(vel)>.01||drag)){drag+=vel*dt;vel*=Math.pow(.93,dt);if(Math.abs(d)>.002)drag*=Math.pow(.9,dt);if(Math.abs(drag)<.002&&Math.abs(vel)<.01)drag=vel=0;dirty=true}
  if(!grab&&drag&&Math.abs(vel)<.02&&Math.abs(d)<.0002){var full=turn(cur)+drag,ev=Math.round(full/2)*2;if(Math.abs(ev-full)>.002){drag+=(ev-full)*(1-Math.pow(.9,dt));dirty=true}}
  if(wipe<1){if(wipe>0||!old||(shown!==null&&set(color).tex[mod(Math.floor(shown))]&&set(color).tex[mod(Math.floor(shown)+1)]))wipe=Math.min(1,wipe+.026*dt);if(wipe>=1&&old){drop(old);old=null}dirty=true}
  /* a slower phone or laptop gets fewer pixels instead of fewer frames */
  if(dirty&&ti&&e>400&&raw<120){seenF++;slow+=raw>21?1:0;if(seenF>=50){if(slow>22&&Q1>.5){Q1*=.78;size.again=true;size()}seenF=slow=0}}
  if(gl&&(dirty||(!RM&&now-tl>30))){tl=now;paintSky(now)}
  if(dirty){dirty=false;beat(cur);if(ti&&follow(turn(cur)+intro+drag,dt))draw(cur)}}
var grab=null;
car.addEventListener('pointerdown',function(e){grab={x:e.clientX,d:drag};vel=0;car.setPointerCapture(e.pointerId)});
car.addEventListener('pointermove',function(e){if(!grab)return;var n=grab.d-(e.clientX-grab.x)/(W<700?11:22);vel=(n-drag)*.6;drag=n;dirty=true});
['pointerup','pointercancel'].forEach(function(k){car.addEventListener(k,function(){grab=null})});
addEventListener('resize',size);if(window.ResizeObserver)new ResizeObserver(size).observe(pin);

/* ---------- colour ---------- */
document.querySelectorAll('.cols').forEach(function(g){g.innerHTML=COL.map(function(c){return '<button type="button" class="dot" aria-label="'+c[1]+'" aria-pressed="'+(c[0]===color)+'" data-c="'+c[0]+'"><i style="--c:'+c[2]+'"></i></button>'}).join('')+'<span>'+COL[0][1]+'</span>'});
function setColor(c){if(c===color||!COL.some(function(x){return x[0]===c}))return;if(!(old&&wipe<=0)){if(old)drop(old);old=color}else drop(color);if(old===c){color=c;old=null;wipe=1}else{color=c;load(c,Math.floor(shown===null?4:shown)+1);wipe=0}dirty=true;
  document.querySelectorAll('.dot').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.c===c)});var nm=COL.filter(function(x){return x[0]===c})[0][1];document.querySelectorAll('.cols span').forEach(function(s){s.textContent=nm});root.style.setProperty('--body',c);front(true)}
document.addEventListener('click',function(e){var b=e.target.closest('.dot');if(b)setColor(b.dataset.c)});
new MutationObserver(function(){var v=root.style.getPropertyValue('--body').trim();if(v)setColor(v)}).observe(root,{attributes:true,attributeFilter:['style']});

/* ---------- name plate ---------- */
var fc=$('front'),fx2=fc.getContext('2d'),pc=$('passc'),px2=pc.getContext('2d'),FI={},started=false;
function fimg(c,cb){var i=FI[c];if(i&&i.ready)return cb(i);if(!i){i=FI[c]=new Image();i.src=BASE+'front/'+c+'.webp'}i.decode().catch(function(){}).then(function(){i.ready=true;cb(i)})}
function carOn(c,im,x,y,w){ /* front photo with the name, 1640 x 1220 */
  var k=w/1640;c.save();c.translate(x,y);c.scale(k,k);c.drawImage(im,0,0,1640,1220);
  text(c,[[692,764],[928,764],[692,790]],plate,1);
  c.globalCompositeOperation='lighter';[[300,515],[1322,515]].forEach(function(v){var g=c.createRadialGradient(v[0],v[1],0,v[0],v[1],210);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.12,'rgba(220,232,255,.30)');g.addColorStop(.45,'rgba(190,212,255,.06)');g.addColorStop(1,'rgba(180,205,255,0)');c.fillStyle=g;c.fillRect(v[0]-210,v[1]-210,420,420)});c.restore()}
function front(){if(!started)return;var c=color;fimg(c,function(im){if(c!==color)return;fx2.clearRect(0,0,1640,1220);carOn(fx2,im,0,0,1640);px2.clearRect(0,0,940,1175);carOn(px2,im,-30,430,1000)})}
new IntersectionObserver(function(en,o){if(en[0].isIntersecting){started=true;front();o.disconnect()}},{rootMargin:'900px'}).observe(fc);
function clean(s){return s.toUpperCase().replace(/[^A-Z0-9 .\-ÀÂÇÉÈÊËÎÏÔÛÙÜÑ]/g,'').slice(0,8)}
function setPlate(s,from){var c=clean(s);named=!!c.trim();plate=named?c.trim():'GEELY E5';if(from!=='p')$('pname').value=c;dirty=true;front()}
$('pname').addEventListener('input',function(){var c=clean(this.value);if(c!==this.value)this.value=c;setPlate(c,'p');if(!lnTouched)$('ln').value=c?c.charAt(0)+c.slice(1).toLowerCase():'';greet()});
$('pform').addEventListener('submit',function(e){e.preventDefault();card(function(b){give(b,'my-geely-e5.png')},false)});
function give(blob,name){var f;try{f=new File([blob],name,{type:'image/png'})}catch(_){}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){navigator.share({files:[f]}).catch(function(){});return}
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000);L24.toast('Picture saved')}
function card(cb,isPass){fimg(color,function(im){var c=document.createElement('canvas');c.width=1080;c.height=1350;var x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,1350);[[0,'#232c66'],[.42,'#77618f'],[.68,'#f3a383'],[.779,'#ffcf9f'],[.78,'#5a5a80'],[1,'#3b3f6c']].forEach(function(s){g.addColorStop(s[0],s[1])});x.fillStyle=g;x.fillRect(0,0,1080,1350);
  carOn(x,im,-30,500,1140);x.fillStyle='#fff';x.textBaseline='top';var l1=isPass?$('gm').textContent:(named?plate.charAt(0)+plate.slice(1).toLowerCase()+' is in line.':'Morning, Scarborough.');var z=92;do{x.font='650 '+z+'px "Mona Sans", sans-serif';z-=4}while(x.measureText(l1).width>960&&z>30);x.fillText(l1,60,78);x.font='500 36px "Mona Sans", sans-serif';x.fillText(isPass?'First-drive pass, Geely Scarborough':'The all-electric Geely E5. Geely Scarborough.',62,200);
  c.toBlob(cb,'image/png')})}

/* ---------- waiting for ---------- */
var WAIT=['Price','Range','Versions and colours','Warranty','Opening day','Test drives'];
$('wait').innerHTML=WAIT.map(function(w){return '<button type="button" class="chip" aria-pressed="false">'+w+'</button>'}).join('');
$('wait').onclick=function(e){var b=e.target.closest('.chip');if(b)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')};
function waits(){return [].filter.call($('wait').children,function(b){return b.getAttribute('aria-pressed')==='true'}).map(function(b){return b.textContent})}

/* ---------- the line ---------- */
var LG=[['English','English','Good morning','en'],['Tamil','தமிழ்','காலை வணக்கம்','ta'],['Cantonese','廣東話','早晨','zh-HK'],['Mandarin','普通话','早上好','zh-CN'],['Tagalog','Tagalog','Magandang umaga','tl'],['Hindi','हिन्दी','सुप्रभात','hi'],['Urdu','اردو','صبح بخیر','ur'],['Gujarati','ગુજરાતી','સુપ્રભાત','gu'],['French','Français','Bonjour','fr']];
$('lang').innerHTML=LG.map(function(l,i){return '<label class="chip" lang="'+l[3]+'"><input type="radio" name="lang" value="'+i+'"'+(i?'':' checked')+' aria-label="'+l[0]+'">'+l[1]+'</label>'}).join('');
$('home').innerHTML=['Yes','No','Condo or apartment','Not sure'].map(function(v){return '<label class="chip"><input type="radio" name="home" value="'+v+'">'+v+'</label>'}).join('');
var form=$('lform'),lnTouched=false;
function lang(){return LG[+form.elements.lang.value||0]}
function greet(){var l=lang(),nm=$('ln').value.trim(),g=$('gm');g.textContent=l[2]+(nm?(l[3]==='ur'?'، ':/^zh/.test(l[3])?'，':', ')+nm:'');g.lang=l[3];g.dir=l[3]==='ur'?'rtl':'ltr'}
$('ln').addEventListener('input',function(){lnTouched=true;greet();setPlate(this.value.trim().split(' ')[0])});
$('lang').addEventListener('change',greet);
form.addEventListener('submit',function(e){e.preventDefault();var n=$('ln').value.trim(),p=$('lp').value,er=$('lerr'),bad=null;$('ln').removeAttribute('aria-invalid');$('lp').removeAttribute('aria-invalid');
  if(!n){er.textContent='Add your first name.';bad=$('ln')}else if(p.replace(/\D/g,'').length<10){er.textContent='Add a 10-digit mobile number so we can reach you.';bad=$('lp')}else if(!$('lok').checked){er.textContent='Tick the box so we’re allowed to call or text you.';bad=$('lok')}
  if(bad){bad.setAttribute('aria-invalid','true');bad.focus();return}er.textContent='';
  var c=COL.filter(function(x){return x[0]===color})[0][1],w=waits(),h=form.elements.home.value;
  var rows=[['Name',n],['Mobile',p],['Language',lang()[0]],['Drives now',$('lc').value.trim()||'Not given'],['Buying',$('lt').value],['Home charging',h||'Not given'],['Colour',c],['Waiting for',w.length?w.join(', '):'Nothing picked'],['Consent','Call and text']];
  $('lcard').innerHTML='';rows.forEach(function(r){var a=document.createElement('dt'),b=document.createElement('dd');a.textContent=r[0];b.textContent=r[1];$('lcard').append(a,b)});
  $('thanks').textContent='On the live site, '+n+' would now be in line. Here’s the pass to keep or share.';$('lwrap').classList.add('sent');$('after').focus({preventScroll:true});$('line').scrollIntoView();L24.toast('Preview only: nothing was sent')});
$('again').onclick=function(){$('lwrap').classList.remove('sent');$('ln').focus()};
$('passdl').onclick=function(){card(function(b){give(b,'first-drive-pass.png')},true)};

/* calendar file for the Toronto show */
$('ics').onclick=function(){var t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Geely Scarborough//EN','BEGIN:VEVENT','UID:cias-2027@geely-scarborough','DTSTAMP:20261228T000000Z','DTSTART;VALUE=DATE:20270212','DTEND;VALUE=DATE:20270213','SUMMARY:See the Geely E5 at the Toronto auto show (opening day)','LOCATION:Metro Toronto Convention Centre\\, 255 Front St W\\, Toronto','DESCRIPTION:Check autoshow.ca for hours and tickets.','END:VEVENT','END:VCALENDAR'].join('\r\n');var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/calendar'}));a.download='toronto-auto-show.ics';a.click();L24.toast('Saved. Open it to add the date.')};

/* owner panel */
var gd=$('gain');function openG(){gd.showModal();gd.scrollTop=0;root.style.overflow='hidden'}gd.addEventListener('close',function(){root.style.overflow=''});$('gx').onclick=function(){gd.close()};$('gopen').addEventListener('click',function(){gd.close()});
function calc(){var a=+$('c1').value,b=+$('c2').value;$('o1').textContent=a;$('o2').textContent=b;$('o3').textContent=(a*b).toLocaleString('en-CA')}$('c1').oninput=$('c2').oninput=calc;
addEventListener('DOMContentLoaded',function(){var k=document.querySelector('.l24-bar .l24-keep');if(!k)return;var w=document.createElement('span');w.className='gain-w';k.parentNode.insertBefore(w,k);var b=document.createElement('button');b.type='button';b.className='gain-b';b.textContent='What you gain';b.onclick=openG;w.append(b,k)});

size();read();load('green',RM||target>.05?Math.floor(turn(target)):4);greet();
if(document.fonts&&document.fonts.load)document.fonts.load('14px Michroma').then(function(){fontsIn=1;dirty=true;front()});
requestAnimationFrame(tick);
})();
