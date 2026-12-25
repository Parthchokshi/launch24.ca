import {start} from "./scene.js";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],D=window.IZ,B=document.body;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const still=matchMedia("(prefers-reduced-motion:reduce)").matches,mq=matchMedia("(max-width:860px)");
/* hours, always Toronto time */
(()=>{const H=[[11,21],[11,21],[11,21],[11,21],[11,21],[11,23],[11,23]],N=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
 const f=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"America/Toronto",weekday:"long",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 const d=N.indexOf(p.weekday),h=+p.hour+p.minute/60,[o,c]=H[d];const am=x=>x>12?x-12+" p.m.":x+" a.m.";
 $("#now").textContent=h>=o&&h<c?"Open now, until "+am(c):h<o?"Opens today at "+am(o):"Closed. Back tomorrow at 11 a.m.";$$("#hrs tr").forEach(r=>r.classList.toggle("t",+r.dataset.d===d))};f();setInterval(f,6e4)})();
/* sides rail: buttons and mouse drag */
{const r=$(".rail"),step=()=>r.firstElementChild.offsetWidth;$("#prev").onclick=()=>r.scrollBy({left:-step(),behavior:still?"auto":"smooth"});$("#next").onclick=()=>r.scrollBy({left:step(),behavior:still?"auto":"smooth"});
 let x0=null,s0;r.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")return;x0=e.clientX;s0=r.scrollLeft});addEventListener("pointermove",e=>{if(x0===null)return;if(Math.abs(e.clientX-x0)>4)r.classList.add("drag");r.scrollLeft=s0-(e.clientX-x0)});addEventListener("pointerup",()=>{x0=null;r.classList.remove("drag")})}
const items=$$(".it"),courses=$$(".course"),tabs=$$(".tabs a"),hero=$(".hero"),menu=$(".menu"),pull=$(".pull"),sides=$(".sides"),fans=$(".fans"),h1=$(".hero h1"),foot=$(".hfoot"),say=$$(".say>*"),halves=$$(".half");
/* jumps: aim is re-measured every frame, so toolbars, fonts and late images can't throw off the landing */
let jump=0,goal=null;
const endJump=()=>{cancelAnimationFrame(jump);jump=0;goal=null};
["wheel","touchmove","keydown"].forEach(e=>addEventListener(e,endJump,{passive:true}));addEventListener("pointerdown",e=>{if(e.pointerType==="mouse")endJump()});
/* phone toolbars can resize the page after we land: hold the spot until the visitor scrolls */
const hold=()=>{if(goal&&!jump)scrollTo({top:scrollY+aim(goal),behavior:"instant"})};addEventListener("resize",hold);window.visualViewport?.addEventListener("resize",hold);
const aim=t=>{const vh=innerHeight,sm=mq.matches,r=t.getBoundingClientRect();
 if(t.classList.contains("sd"))return(r.top+r.bottom-vh)/2;
 if(t.classList.contains("it"))return sm?r.top-vh*.52-34:(r.top+r.bottom-vh)/2;
 const h=$(".ch h3",t);if(h){const q=h.getBoundingClientRect();return sm?q.top-vh*.52-34:q.top-vh*.34}
 if(t.classList.contains("sides"))return $("h3",t).getBoundingClientRect().top-$(".tabs").getBoundingClientRect().height-(parseFloat(getComputedStyle($(".tabs")).top)||120)-22;
 if(t.id==="visit")return $(".kit",t).getBoundingClientRect().bottom-Math.max(150,vh*.24);
 return r.top};
const goTo=t=>{endJump();goal=t;const y0=scrollY,d=aim(t),ms=still?0:Math.min(1100,420+Math.abs(d)*.12);let t0=0;
 if(t.classList.contains("sd")){const r=t.parentNode;r.scrollTo({left:t.offsetLeft-r.offsetLeft-(r.clientWidth-t.offsetWidth)/2,behavior:still?"auto":"smooth"})}
 const f=n=>{t0||=n;const k=ms?Math.min(1,(n-t0)/ms):1,e=k<.5?4*k*k*k:1-(2-2*k)**3/2,y=scrollY+aim(t);scrollTo({top:y0+(y-y0)*e,behavior:"instant"});
  jump=n-t0<ms+600?requestAnimationFrame(f):0};
 jump=requestAnimationFrame(f)};
$$("[data-go]").forEach(b=>b.onclick=()=>{const t=document.getElementById("i-"+b.dataset.go);if(t)goTo(t)});
$$('a[href^="#"]:not(.skip)').forEach(a=>a.addEventListener("click",e=>{const id=a.hash.slice(1),t=document.getElementById(id);if(!t||id==="top"||e.metaKey||e.ctrlKey)return;e.preventDefault();goTo(t);t.tabIndex=-1;t.style.outline="none";t.focus({preventScroll:true})}));
let g=null,pick=D.pick[0],on=null,room="",held=null;
const setRoom=c=>{if(c!==room){room=c;document.documentElement.style.setProperty("--room",c)}};
const choose=id=>{pick=D.pick.find(p=>p.id===id);$$(".pick button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.id===id));$("#pname").textContent=pick.name;if(g)g.setDrink({id,...D.look[id]});B.classList.toggle("lt",!!pick.lt);ink();measure()};
$$(".pick button").forEach(b=>b.onclick=()=>choose(b.dataset.id));
items.forEach(el=>{el.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")held=el});el.addEventListener("focusin",()=>held=el)});
addEventListener("scroll",()=>held=null,{passive:true});
const setItem=el=>{if(el===on)return;on?.classList.remove("on");on=el;if(!el)return;el.classList.add("on");const id=el.dataset.id,l=D.look[id];if(g){l.coat?g.setCoat(l.coat):g.setDrink({id,...l})}};
let ch0=null,stuckY=165;
const soft=(el,r,y)=>{const on=r.top<y+14;el.classList.toggle("edge",on);el.classList.toggle("gone",r.bottom<y-14);if(on)el.style.setProperty("--m",(y-r.top).toFixed(1)+"px")};
/* scale and centre the cup or corndog so it never touches the text, tabs or buttons around it */
const EXT={ice:[.62,.44,.385],dome:[.7,.44,.385],dog:[.5,.57,.27]};
const fit=(S,b,kind,dy=0)=>{const e=EXT[kind],cw=ch0?ch0.clientWidth:innerWidth,ch=ch0?ch0.clientHeight:innerHeight,u=Math.max(40,Math.min((b.b-b.t)/(e[0]+e[1]),(b.r-b.l)/(2*e[2]))),cy=b.t+(b.b-b.t-u*(e[0]+e[1]))/2+u*e[0]+dy;S.h=u/ch;S.x=(b.l+b.r)/cw-1;S.y=1-cy/ch*2};
/* headline colour: cream on deep colours, dark on light ones */
const lum=c=>{const v=c.match(/\d+(\.\d+)?/g).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const probe=document.createElement("i");probe.style.cssText="position:absolute;visibility:hidden";B.append(probe);
function ink(){if(pick.lt)return B.classList.remove("dk");probe.style.color=pick.room||"var(--accent)";B.classList.toggle("dk",lum(getComputedStyle(probe).color)>.32)}
new MutationObserver(ink).observe(document.documentElement,{attributes:true,attributeFilter:["style"]});
const h1w=()=>Math.max(...$$(".l>span",h1).map(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().right}));
let heroBox=null;
function measure(){const sm=mq.matches,pin=$(".pin"),a=h1.getBoundingClientRect(),t=$(".tap").getBoundingClientRect(),top=parseFloat(getComputedStyle(pin).top)||0,k=top-pin.getBoundingClientRect().top;heroBox=sm?{l:20,r:innerWidth-20,t:a.bottom+k+4,b:t.top+k-6}:{l:h1w()+18,r:innerWidth-Math.max(24,innerWidth*.03),t:top+72,b:t.top+k-10}}
function layout(){
 if(g&&!ch0)ch0=g.renderer.domElement;
 const vh=innerHeight,sm=mq.matches,S=g?g.S:{},hr=hero.getBoundingClientRect(),run=hr.height-vh,p=run>0?clamp(-hr.top/run):0,mr=menu.getBoundingClientRect(),pr=pull.getBoundingClientRect(),sr=sides.getBoundingClientRect(),fr=fans.getBoundingClientRect();
 const inMenu=mr.top<vh*.6,edge=vh*.52;
 {const fade=1-ss(.06,.16,p);foot.style.opacity=fade;foot.style.visibility=fade<.02?"hidden":"";
  const seg=[[.5,.56,.64,.68],[.68,.73,.8,.84],[.84,.89,1.2,1.3]];
  say.forEach((e,i)=>{const[a,b,c,d]=seg[i],o=ss(a,b,p)*(1-ss(c,d,p));e.style.opacity=o;e.style.transform=`translateY(${(1-ss(a,b,p))*50-ss(c,d,p)*50}px) scale(${.94+.06*ss(a,b,p)})`});}
 /* hero timeline: cup tips, tea floods, words, then the tea drains upward into the menu */
 if(!inMenu){
  setItem(null);setRoom(pick.room||"var(--accent)");B.classList.remove("room");
  if(g&&D.look[pick.id])g.setDrink({id:pick.id,...D.look[pick.id]});
  S.dogIn=0;S.show=1;if(heroBox)fit(S,heroBox,"ice");
  S.pour=ss(.02,.5,p);S.flood=-.12+ss(.2,.52,p)*1.3;S.stir=p*1.5;
 }
 const ch=g?g.renderer.domElement.clientHeight:vh;S.floodBot=hr.bottom<ch?1-hr.bottom/ch:-1;
 const fl=S.flood>.93&&S.floodBot<.9;B.classList.toggle("ink",(fr.top<70&&fr.bottom>100)||(!inMenu?fl:hr.bottom>90&&fl));
 if(inMenu){
  B.classList.add("room");S.pour=0;if(S.flood<1.1)S.flood=1.18;
  if(hr.bottom<0)S.flood=-.2;
  /* which course and which line are we reading */
  const line=vh*(sm?.7:.5);let best=null,bd=1e9,c=null;
  for(const k of courses){const r=k.getBoundingClientRect();if(r.top<vh*.75&&r.bottom>vh*.3)c=k}
  if(c){for(const el of c.its||(c.its=$$(".it",c))){const r=el.getBoundingClientRect(),d=sm?(r.bottom>edge+60?r.top:1e8):Math.abs((r.top+r.bottom)/2-line);if(d<bd||!best){bd=d;best=el}
    soft(el,r,sm?edge+24:stuckY)}
   {const h=c.hd||(c.hd=$(".ch",c));soft(h,h.getBoundingClientRect(),sm?edge+24:stuckY)}
   if(held&&c.contains(held))best=held;setItem(best);setRoom(best.dataset.room);S.dogIn=c.dataset.kind==="dog"?1:0}else if(courses[0].getBoundingClientRect().top>0){setItem(null);setRoom(items[0].dataset.room);if(g)g.setDrink({id:"brownsugar",...D.look.brownsugar})}
  tabs.forEach(t=>{const s=document.getElementById(t.hash.slice(1)),r=s.getBoundingClientRect(),cur=r.top<vh*.5&&r.bottom>vh*.5;if(cur!==(t.getAttribute("aria-current")==="true")){t.setAttribute("aria-current",cur);if(cur){const n=t.parentNode;n.scrollTo({left:t.offsetLeft-n.clientWidth/2+t.offsetWidth/2,behavior:"smooth"})}}});
  const tb=tabs[0].parentNode,stuck=parseFloat(getComputedStyle(tb).top)||120,pad=sm?20:Math.max(24,innerWidth*.04),L=on&&D.look[on.dataset.id],
   f=courses[0].getBoundingClientRect().top;S.show=1;
  fit(S,sm?{l:pad,r:innerWidth-pad,t:stuck+tb.offsetHeight+4,b:edge}:{l:pad,r:innerWidth*.46-24,t:stuck,b:vh-22},S.dogIn?"dog":L&&L.top!=="ice"?"dome":"ice",sm?Math.max(0,tb.getBoundingClientRect().top-stuck):0);
  if(!sm&&f>vh*.8){S.x=.5;S.y=-.05;S.h=.67}
 }
 {const r=pr.height-vh,k=r>0?clamp(-pr.top/r):0,a=still?0:ss(.0,1,k);halves[0].style.transform=`scale(${1.02+a*.2}) rotate(${-a*2.2}deg)`}
 const hid=(pr.top<=0&&sr.bottom>=vh)||fr.top<=0;return!hid;
}
let ly=0;addEventListener("scroll",()=>{const y=scrollY,zone=(pull.getBoundingClientRect().top<90&&sides.getBoundingClientRect().bottom>90)||fans.getBoundingClientRect().top<90;if(Math.abs(y-ly)>6||!zone){B.classList.toggle("up-away",zone&&y>ly);ly=y}B.classList.toggle("cheese",pull.getBoundingClientRect().top<innerHeight*.6&&pull.getBoundingClientRect().bottom>160)},{passive:true});
B.classList.add("js");
/* reviews: bubbles pop in one by one, and one big burst of hearts the first time you arrive */
const hearts=()=>{
 const c=document.createElement("canvas"),W=innerWidth,H=innerHeight,q=Math.min(2,devicePixelRatio||1),x=c.getContext("2d");c.className="hearts";c.setAttribute("aria-hidden","true");c.width=W*q;c.height=H*q;B.append(c);
 const spr=["#F5537F","#E22F63","#D81E56","#FF6F97","#E22F63","#FFF4E4","#A585E8"].map(col=>{const s=document.createElement("canvas");s.width=s.height=128;const k=s.getContext("2d");k.translate(64,64);const P=new Path2D("M0 50C-16 34-54 12-54-18C-54-40-38-52-23-52C-12-52-4-46 0-37C4-46 12-52 23-52C38-52 54-40 54-18C54 12 16 34 0 50Z");k.fillStyle=col;k.fill(P);k.clip(P);const gr=k.createRadialGradient(-20,-26,4,0,0,74);gr.addColorStop(0,"#ffffff66");gr.addColorStop(.45,"#ffffff00");gr.addColorStop(1,"#7a0a3340");k.fillStyle=gr;k.fillRect(-64,-64,128,128);k.fillStyle="#ffffffb8";k.beginPath();k.ellipse(-30,-32,12,6.5,-.7,0,7);k.fill();return s});
 const n=W<861?320:460,G=H*1.5,ps=Array.from({length:n},(_,i)=>{const src=i%4,x0=src<2?W*.5:src===2?-10:W+10,up=Math.sqrt(2*G*H)*(.5+Math.random()*.6),sp=W*(W<861?.75:.5);
  return{x:x0,y:H+40,vx:src<2?(Math.random()-.5)*sp*1.5:(src===2?1:-1)*sp*(.15+Math.random()*.85),vy:-up,s:(W<861?14:18)+Math.pow(Math.random(),2.2)*(W<861?44:70),r:(Math.random()-.5)*1.2,w:(Math.random()-.5)*5,d:Math.pow(Math.random(),1.5)*.75,k:Math.random()*6.3,c:spr[Math.random()*spr.length|0]}}).sort((a,b)=>a.s-b.s);
 let t0=0;const f=now=>{t0||(t0=now);const T=(now-t0)/1e3;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);let live=0;
  for(const p of ps){const t=T-p.d;if(t<0){live=1;continue}const y=p.y+p.vy*t+.5*G*t*t;if(y>H+90&&t>.5)continue;live=1;const X=p.x+p.vx*t+Math.sin(t*4+p.k)*10,a=p.r+p.w*t*.4+Math.sin(t*5+p.k)*.2,z=p.s*Math.min(1,t*6)*q,co=Math.cos(a),si=Math.sin(a);x.setTransform(co,si,-si,co,X*q,y*q);x.drawImage(p.c,-z/2,-z/2,z,z)}
  live&&T<5?requestAnimationFrame(f):c.remove()};requestAnimationFrame(f)};
if(!still){B.classList.add("anim");let burst=false;const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);if(e.target.matches(".say2")){if(!burst){burst=true;hearts()}}e.target.classList.add("in")}),{threshold:.2,rootMargin:"0px 0px -12% 0px"});$$(".say2,.bub,.score").forEach(e=>io.observe(e))}
const load=async s=>{const i=new Image();i.src=s;await i.decode();const c=document.createElement("canvas");c.width=1400;c.height=630;c.getContext("2d").drawImage(i,0,0,1400,630);return c};
let vis=true;
(async()=>{
 try{const[a,b,o]=await Promise.all(["logo","logo-dark","logo-one"].map(n=>load(D.base+"/img/"+n+".svg")));
  g=start({canvas:$("#gl"),logo:a,logoDark:b,logoOne:o,small:mq.matches})}catch(e){B.classList.add("nogl")}
 await document.fonts.ready;measure();addEventListener("resize",measure);choose(pick.id);vis=layout();if(g){g.setDrink({id:pick.id,...D.look[pick.id]},true);g.snap()}window.__g=g;B.classList.add("ready");
 if(!still&&g){g.cur.y=-1.9;g.cur.spin=-5}
 addEventListener("pointermove",e=>{if(g&&e.pointerType==="mouse"){g.S.px=e.clientX/innerWidth*2-1;g.S.py=e.clientY/innerHeight*2-1}},{passive:true});
 let dirty=true;["scroll","resize"].forEach(e=>addEventListener(e,()=>dirty=true,{passive:true}));
 const loop=n=>{vis=layout();if(g&&!document.hidden){if(still){if(dirty){g.snap();dirty=false}}else if(vis)g.tick(n)}requestAnimationFrame(loop)};requestAnimationFrame(loop);
})();
