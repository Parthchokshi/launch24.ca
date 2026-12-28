(function(){
'use strict';
var BASE='/p/@@SLUG/',$=function(i){return document.getElementById(i)},root=document.documentElement;
var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
var COL=[['green','Teal','#4f8a8c'],['white','White','#eef0f3'],['silver','Silver','#a9bccb'],['grey','Grey','#77797c'],['black','Black','#2c2d30']];
var color='green',plate='GEELY E5',named=false;
function clamp(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,t){return a+(b-a)*t}
function ss(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}

/* ---------- pictures: 24 photos plus the half steps between them ---------- */
var N=48,sets={};
function load(c,first){
  var s=sets[c]||(sets[c]={im:[],ok:[]});if(s.go)return s;s.go=true;
  var order=[first],k,st;
  [8,4,2,1].forEach(function(st){for(k=0;k<N;k+=st)if(order.indexOf(k)<0)order.push(k)});
  var i=0;function next(){if(i>=order.length)return;var f=order[i++],im=new Image();
    im.onload=function(){(im.decode?im.decode():Promise.resolve()).catch(function(){}).then(function(){s.ok[f]=1;dirty=true;next()})};
    im.onerror=next;im.src=BASE+'spin/'+c+'-'+(f<10?'0':'')+f+'.webp';s.im[f]=im}
  next();if(document.readyState==='complete')for(k=0;k<5;k++)next();else addEventListener('load',function(){for(var j=0;j<5;j++)next()});
  return s}
function near(s,f){for(var d=0;d<N/2;d++){var a=(f+d)%N,b=(f-d+N)%N;if(s.ok[a])return a;if(s.ok[b])return b}return -1}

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
var FS='precision highp float;uniform vec2 r;uniform float p,t,hz,gy;'+
'float h(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}'+
'float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
'float fb(vec2 v){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(v);v=v*2.03+17.1;a*=.5;}return s;}'+
'vec3 k3(vec3 a,vec3 b,vec3 c){return p<.34?mix(a,b,smoothstep(0.,.34,p)):mix(b,c,smoothstep(.34,.8,p));}'+
'vec2 sun(){float as=r.x/r.y;return vec2(as*.5-mix(.095,.20,smoothstep(.5,1.6,as)),mix(-.035,mix(.27,.60,smoothstep(.6,1.2,as)),pow(p,1.15)));}'+
'vec3 sky(vec2 q){float y=max(q.y,0.);'+
' vec3 T=k3(vec3(.075,.10,.29),vec3(.27,.38,.67),vec3(.47,.72,.93)),M=k3(vec3(.35,.29,.53),vec3(.80,.60,.70),vec3(.67,.83,.94)),H=k3(vec3(1.,.55,.36),vec3(1.,.80,.56),vec3(.94,.97,.97));'+
' vec3 c=mix(H,M,smoothstep(0.,.24,y));c=mix(c,T,smoothstep(.12,.74,y));'+
' vec2 s=sun();float d=length((q-s)*vec2(1.,(1.-hz)/.9));vec3 W=k3(vec3(1.,.50,.26),vec3(1.,.74,.42),vec3(1.,.97,.88));'+
' c+=W*(exp(-d*3.4)*.42+exp(-d*13.)*.36)*mix(1.,.45,p);'+
' float cl=smoothstep(.47,.82,fb(vec2(q.x*1.5+t*.004+3.,y*7.5+1.)))*smoothstep(.03,.2,y)*smoothstep(1.1,.4,y);'+
' c=mix(c,k3(vec3(.93,.50,.48),vec3(1.,.80,.70),vec3(1.)),cl*mix(.42,.6,p));'+
' vec2 g=floor(q*150.);float st=step(.9965,h(g))*smoothstep(.22,.75,y)*(1.-smoothstep(0.,.16,p));c+=st*(.5+.5*sin(t*1.6+h(g+3.)*40.))*.8*smoothstep(.55,.05,length(fract(q*150.)-.5));return c;}'+
'void main(){vec2 u=gl_FragCoord.xy/r;float as=r.x/r.y;vec2 q=vec2((u.x-.5)*as,(u.y-hz)/(1.-hz)*.9);vec3 amb=k3(vec3(.34,.36,.60),vec3(1.,.82,.76),vec3(1.));vec3 c;'+
' if(u.y>=hz){c=sky(q);float sd=length((q-sun())*vec2(1.,(1.-hz)/.9));c=mix(c,k3(vec3(1.,.62,.36),vec3(1.,.90,.66),vec3(1.,1.,.96)),smoothstep(.034,.031,sd));}else{float dp=(hz-u.y);float w=(n(vec2(q.x*26./(1.+dp*14.),dp*210.-t*.35))-.5);'+
'  c=sky(vec2(q.x+w*.05,dp*2.3+abs(w)*.10))*vec3(.80,.86,.92);c=mix(c,vec3(.12,.25,.36)*amb,.18+.25*smoothstep(0.,.12,dp));'+
'  vec2 s=sun();float gl=smoothstep(.62,.9,n(vec2(q.x*46.,dp*340.-t*.8)))*exp(-abs(q.x-s.x)*(9.-dp*24.));c+=k3(vec3(1.,.5,.28),vec3(1.,.78,.5),vec3(1.))*gl*1.1;}'+
/* the Bluffs: far wall, then near wall */
' float x=q.x+as*.5;for(int i=0;i<2;i++){float fi=float(i);float len=mix(.95,.40,fi)*min(as,1.45);float e=1.-x/len;float top=mix(.060,.135,fi)*pow(clamp(e,0.,1.),mix(.55,.42,fi));'+
'  float rd=abs(n(vec2(x*mix(19.,11.,fi)+fi*9.,2.))-.5)*2.;top*=.74+.34*rd+.10*n(vec2(x*60.,fi));float y=u.y-hz+fi*.012;float base=-fi*.03*clamp(e*3.,0.,1.);'+
'  float tr=.0075*(1.+fi*.7)*(.55+.6*n(vec2(x*mix(210.,120.,fi),fi))+.35*n(vec2(x*mix(420.,300.,fi),fi)))*step(.02,e);'+
'  if(e>0.&&y<top+tr&&y>base){float gy2=abs(fb(vec2(x*mix(90.,58.,fi)+y*9.,y*13.))-.47)*3.4;float str=n(vec2(x*3.,y*130.));'+
'   vec3 cl=mix(vec3(.55,.47,.40),vec3(.97,.90,.78),gy2*.72+.28*str);vec3 li=k3(vec3(.50,.36,.52),vec3(1.12,.82,.66),vec3(1.02,1.,.97));cl*=li*(.80+.32*smoothstep(0.,top,y));'+
'   float tree=smoothstep(-.004,.004,y-top);float sc=smoothstep(.45,.75,fb(vec2(x*34.,y*46.+4.)))*smoothstep(.42,.0,y/max(top,.001));cl=mix(cl,vec3(.17,.23,.21)*amb*1.05,max(tree,sc*.75));'+
'   vec3 hzc=sky(vec2(q.x,.03));c=mix(cl,hzc,mix(.40,.10,fi));}}'+
/* lookout pavement */
' float ed=gy+.0035*n(vec2(x*90.,1.))+.002*n(vec2(x*300.,4.));if(u.y<ed){float d=(gy-u.y)/gy;float pz=1./(d+.09);vec2 g=vec2(q.x*pz*1.4,pz*3.);'+
'  float s=fb(g*9.)*.5+n(g*60.)*.5*smoothstep(0.,.5,d);vec3 gr=vec3(.60,.62,.66)*(.80+.30*s);gr*=amb;vec3 rf=sky(vec2(q.x,.02+d*.5));c=mix(gr,rf,mix(.30,.14,smoothstep(0.,.7,d)));'+
'  c*=mix(.74,1.,smoothstep(0.,.05,d));c*=1.-.20*smoothstep(.5,1.,d);}'+
' c+=(h(gl_FragCoord.xy)-.5)/140.;gl_FragColor=vec4(c,1.);}';
var pin=$('pin'),sky=$('sky'),gl=null,U={};
try{gl=sky.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'})}catch(_){}
if(gl){var mk=function(k,s){var o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null}return o};
  var a=mk(gl.VERTEX_SHADER,VS),b=mk(gl.FRAGMENT_SHADER,FS);
  if(a&&b){var P=gl.createProgram();gl.attachShader(P,a);gl.attachShader(P,b);gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var l=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);['r','p','t','hz','gy'].forEach(function(k){U[k]=gl.getUniformLocation(P,k)})}else gl=null}
if(!gl)sky.style.display='none';
sky.addEventListener('webglcontextlost',function(e){e.preventDefault();gl=null;sky.style.display='none'});

/* ---------- the car ---------- */
var car=$('car'),cx=car.getContext('2d'),off=document.createElement('canvas');off.width=1200;off.height=488;var ox=off.getContext('2d');
var W=0,H=0,D=1,HZ=.45,GY=.33,dirty=true;
function size(){var b=pin.getBoundingClientRect();W=b.width;H=b.height;D=Math.min(devicePixelRatio||1,2);car.width=Math.round(W*D);car.height=Math.round(H*D);var s=W<700?Math.min(D,1.5)*.8:Math.min(1,1500/W);sky.width=Math.round(W*s);sky.height=Math.round(H*s);
  var wide=W>=900;HZ=wide?.43:.41;GY=wide?.32:.335;dirty=true}
var FR=[.44,.56,.71,.81,.89,.93,.95,.93,.88,.81,.69,.54,.44];
function frac(f){var a=f/2,k=a>12?24-a:a,i=Math.floor(k);return lerp(FR[i],FR[Math.min(12,i+1)],k-i)}
/* scroll position -> turn of the car (half steps), with a rest at every caption */
var KEY=[[0,4],[.13,4],[.235,12],[.33,12],[.43,20],[.52,20],[.62,36],[.72,36],[.80,44],[.90,44],[1,48]];
function turn(p){for(var i=1;i<KEY.length;i++)if(p<=KEY[i][0]){var a=KEY[i-1],b=KEY[i];return lerp(a[1],b[1],ss(a[0],b[0],p))}return 48}
var SK=[[0,0],[.13,.03],[.25,.17],[.35,.27],[.44,.62],[.7,.85],[1,1]];function light(p){for(var i=1;i<SK.length;i++)if(p<=SK[i][0])return lerp(SK[i-1][1],SK[i][1],(p-SK[i-1][0])/(SK[i][0]-SK[i-1][0]));return 1}
var target=0,cur=-1,drag=0,vel=0,beats=[].slice.call(document.querySelectorAll('[data-beat]')),CUT=[0,.165,.375,.565,.765,1.01];
var lampOn=RM?1:0,intro=RM?0:-5,wipe=1,old=null;
function box(f){var wide=W>=900,land=H<480&&W>=600,low=!wide&&H<660;if(land){var lw=Math.min(W*.56/frac(f),H*.6/.275);return{w:lw,h:lw*488/1200,x:W*.70-lw/2,y:H-40-lw*.9*488/1200}}var fw=Math.min(W*(wide?.9:low?.86:.95)/frac(f),(wide?.405:.37)*H/.275,1700);return{w:fw,h:fw*488/1200,x:W*.5+(wide?W*.105:0)-fw/2,y:H-(wide?64:low?122:148)-fw*.9*488/1200}}
function paint(c,s,f,p){ /* one graded frame into the off-screen canvas */
  ox.globalCompositeOperation='source-over';ox.clearRect(0,0,1200,488);ox.drawImage(s.im[f],0,0,1200,488);var q=quad(f);if(q)text(ox,q,plate);
  var n=1-ss(0,.36,p),w=ss(0,.2,p)*(1-ss(.36,.72,p));
  if(n>.01||w>.01){ox.globalCompositeOperation='source-atop';
    if(n>.01){var m=function(v){return Math.round(255-(255-v)*n)};ox.globalCompositeOperation='multiply';ox.fillStyle='rgb('+m(122)+','+m(128)+','+m(174)+')';ox.fillRect(0,0,1200,488);ox.globalCompositeOperation='destination-in';ox.drawImage(s.im[f],0,0,1200,488);ox.globalCompositeOperation='source-atop';var g=ox.createLinearGradient(0,40,0,330);g.addColorStop(0,'rgba(255,150,110,'+(.20*n)+')');g.addColorStop(1,'rgba(255,150,110,0)');ox.fillStyle=g;ox.fillRect(0,0,1200,488)}
    if(w>.01){g=ox.createLinearGradient(1200,0,0,300);g.addColorStop(0,'rgba(255,170,110,'+(.26*w)+')');g.addColorStop(1,'rgba(90,70,140,'+(.07*w)+')');ox.fillStyle=g;ox.fillRect(0,0,1200,488)}}
  ox.globalCompositeOperation='source-over'}
function draw(sp){var p=light(sp);
  var fx=turn(sp)+intro+drag,f=((Math.round(fx)%N)+N)%N,s=sets[color],k=near(s,f);cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,W,H);
  if(k<0&&old&&near(sets[old],f)>=0){s=sets[old];k=near(s,f)}if(k<0)return;
  var b=box(((fx%N)+N)%N);cx.imageSmoothingQuality='high';
  /* soft reflection on the pavement */
  function put(set,fr,clip){paint(null,set,fr,p);cx.save();if(clip!=null){cx.beginPath();var e=b.x+b.w*clip;cx.moveTo(b.x-20,-10);cx.lineTo(e+60,-10);cx.lineTo(e-60,H+10);cx.lineTo(b.x-20,H+10);cx.clip()}
    var base=b.y+b.h*.905;cx.save();cx.globalAlpha=.10;cx.translate(0,base*2);cx.scale(1,-1);cx.beginPath();cx.rect(b.x,base-b.h*.5,b.w,b.h*.49);cx.clip();cx.drawImage(off,b.x,b.y,b.w,b.h);cx.restore();cx.drawImage(off,b.x,b.y,b.w,b.h);cx.restore()}
  if(wipe<1&&old){var o=near(sets[old],f);if(o>=0)put(sets[old],o,null);cx.save();put(s,k,wipe);cx.restore()}else put(s,k,null);
  var L=lampOn*(1-ss(.16,.40,p));
  if(L>.01){var S=b.w/1200;cx.globalCompositeOperation='lighter';lamps(k).forEach(function(v){var x=b.x+v[0]*S,y=b.y+v[1]*S,r=150*S*(.8+.2*L);var g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,'+L+')');g.addColorStop(.07,'rgba(235,242,255,'+.85*L+')');g.addColorStop(.22,'rgba(190,212,255,'+.28*L+')');g.addColorStop(1,'rgba(150,180,255,0)');cx.fillStyle=g;cx.fillRect(x-r,y-r,r*2,r*2);
      cx.save();cx.translate(x,y);cx.scale(1,.014);g=cx.createRadialGradient(0,0,0,0,0,r*1.2);g.addColorStop(0,'rgba(220,232,255,'+.5*L+')');g.addColorStop(1,'rgba(160,190,255,0)');cx.fillStyle=g;cx.fillRect(-r*2.1,-r*2.1,r*4.2,r*4.2);cx.restore();
      cx.save();cx.translate(x+(v[0]-600)*S*.16,b.y+b.h*1.0);cx.scale(1,.17);g=cx.createRadialGradient(0,0,0,0,0,r*2.2);g.addColorStop(0,'rgba(225,232,255,'+.40*L+')');g.addColorStop(1,'rgba(160,190,255,0)');cx.fillStyle=g;cx.fillRect(-r*2.2,-r*2.2,r*4.4,r*4.4);cx.restore()});cx.globalCompositeOperation='source-over'}
  /* charge port marker rides on the front fender in photos 19 and 20 */
  var pt=$('port'),show=sp>.585&&sp<.755&&Math.abs(fx-37)<3.4;pt.classList.toggle('on',show);if(show){var px=lerp(990,768,(fx-34)/8);pt.style.left=(b.x+px*b.w/1200)+'px';pt.style.top=(b.y+212*b.w/1200)+'px'}
}
function beat(p){var i=0;while(p>=CUT[i+1])i++;beats.forEach(function(b,k){b.classList.toggle('on',k===i)});pin.classList.toggle('day',p>.4)}
var stage=$('stage'),top_=$('top'),last=0,tl=0;
function read(){var r=stage.getBoundingClientRect(),bar=pin.offsetTop!==undefined?parseFloat(getComputedStyle(pin).top)||44:44;target=clamp((bar-r.top)/(r.height-H),0,1);var past=r.bottom<bar+70;top_.classList.toggle('solid',past);top_.classList.toggle('day',!past&&target>.4);document.body.classList.toggle('past',past);return r.bottom>0}
var t0=performance.now();
function tick(now){requestAnimationFrame(tick);if(document.hidden)return;var vis=read();if(!vis&&cur>=0)return;
  var dt=Math.min(50,now-last)/16.7;last=now;if(cur<0||RM)cur=target;
  var d=target-cur;if(Math.abs(d)>.0002){cur+=d*(1-Math.pow(.86,dt));dirty=true}else cur=target;
  var e=now-t0;if(!RM&&e<2600){lampOn=e<500?0:e<580?.9:e<700?.15:clamp((e-700)/500,0,1);intro=-5*(1-ss(500,2500,e));dirty=true}else if(!RM&&intro!==0){intro=0;lampOn=1;dirty=true}
  if(!grab&&(Math.abs(vel)>.01||drag)){drag+=vel*dt;vel*=Math.pow(.93,dt);if(Math.abs(d)>.002)drag*=Math.pow(.9,dt);if(Math.abs(drag)<.05&&Math.abs(vel)<.02)drag=vel=0;dirty=true}
  if(!grab&&drag&&Math.abs(vel)<.02&&Math.abs(d)<.0002){var full=turn(cur)+drag,ev=Math.round(full/2)*2;if(Math.abs(ev-full)>.01){drag+=(ev-full)*.2;dirty=true}}
  if(wipe<1){wipe=Math.min(1,wipe+.03*dt);dirty=true}
  if(gl&&(dirty||(!RM&&now-tl>50))){tl=now;gl.viewport(0,0,sky.width,sky.height);gl.uniform2f(U.r,sky.width,sky.height);gl.uniform1f(U.p,light(cur));gl.uniform1f(U.t,(now-t0)/1000);gl.uniform1f(U.hz,HZ);gl.uniform1f(U.gy,GY);gl.drawArrays(gl.TRIANGLES,0,3)}
  if(dirty){dirty=false;beat(cur);draw(cur)}}
var grab=null;
car.addEventListener('pointerdown',function(e){grab={x:e.clientX,d:drag};vel=0;car.setPointerCapture(e.pointerId)});
car.addEventListener('pointermove',function(e){if(!grab)return;var n=grab.d-(e.clientX-grab.x)/(W<700?11:22);vel=(n-drag)*.6;drag=n;dirty=true});
['pointerup','pointercancel'].forEach(function(k){car.addEventListener(k,function(){grab=null})});
addEventListener('resize',size);if(window.ResizeObserver)new ResizeObserver(size).observe(pin);

/* ---------- colour ---------- */
document.querySelectorAll('.cols').forEach(function(g){g.innerHTML=COL.map(function(c){return '<button type="button" class="dot" aria-label="'+c[1]+'" aria-pressed="'+(c[0]===color)+'" data-c="'+c[0]+'"><i style="--c:'+c[2]+'"></i></button>'}).join('')+'<span>'+COL[0][1]+'</span>'});
function setColor(c){if(c===color||!COL.some(function(x){return x[0]===c}))return;old=color;color=c;load(c,((Math.round(turn(Math.max(cur,0))+drag)%N)+N)%N);wipe=RM?1:0;dirty=true;
  document.querySelectorAll('.dot').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.c===c)});var nm=COL.filter(function(x){return x[0]===c})[0][1];document.querySelectorAll('.cols span').forEach(function(s){s.textContent=nm});root.style.setProperty('--body',c);front(true)}
document.addEventListener('click',function(e){var b=e.target.closest('.dot');if(b)setColor(b.dataset.c)});
new MutationObserver(function(){var v=root.style.getPropertyValue('--body').trim();if(v)setColor(v)}).observe(root,{attributes:true,attributeFilter:['style']});

/* ---------- name plate ---------- */
var fc=$('front'),fx2=fc.getContext('2d'),pc=$('passc'),px2=pc.getContext('2d'),FI={},started=false;
function fimg(c,cb){var i=FI[c];if(i&&i.ready)return cb(i);if(!i){i=FI[c]=new Image();i.src=BASE+'front/'+c+'.webp'}i.addEventListener('load',function(){i.ready=true;cb(i)},{once:true})}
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

size();load('green',4);greet();
if(document.fonts&&document.fonts.load)document.fonts.load('14px Michroma').then(function(){dirty=true;front()});
requestAnimationFrame(tick);
})();
