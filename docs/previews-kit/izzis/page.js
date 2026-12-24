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
$$("[data-go]").forEach(b=>b.onclick=()=>{const t=document.getElementById("i-"+b.dataset.go);if(t)t.scrollIntoView({behavior:still?"auto":"smooth",block:t.classList.contains("sd")?"center":"start",inline:"center"})});
let g=null,pick=D.pick[0],on=null,room="",held=null;
const setRoom=c=>{if(c!==room){room=c;document.documentElement.style.setProperty("--room",c)}};
const choose=id=>{pick=D.pick.find(p=>p.id===id);$$(".pick button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.id===id));$("#pname").textContent=pick.name;if(g)g.setDrink({id,...D.look[id]});B.classList.toggle("lt",!!pick.lt)};
$$(".pick button").forEach(b=>b.onclick=()=>choose(b.dataset.id));
items.forEach(el=>{el.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")held=el});el.addEventListener("focusin",()=>held=el)});
addEventListener("scroll",()=>held=null,{passive:true});
const setItem=el=>{if(el===on)return;on?.classList.remove("on");on=el;if(!el)return;el.classList.add("on");const id=el.dataset.id,l=D.look[id];if(g){l.coat?g.setCoat(l.coat):g.setDrink({id,...l})}};
function layout(){
 const vh=innerHeight,sm=mq.matches,S=g?g.S:{},hr=hero.getBoundingClientRect(),run=hr.height-vh,p=run>0?clamp(-hr.top/run):0,mr=menu.getBoundingClientRect(),pr=pull.getBoundingClientRect(),sr=sides.getBoundingClientRect(),fr=fans.getBoundingClientRect();
 const inMenu=mr.top<vh*.6;
 {const fade=1-ss(.06,.16,p);foot.style.opacity=fade;foot.style.visibility=fade<.02?"hidden":"";
  const seg=[[.5,.56,.64,.68],[.68,.73,.8,.84],[.84,.89,1.2,1.3]];
  say.forEach((e,i)=>{const[a,b,c,d]=seg[i],o=ss(a,b,p)*(1-ss(c,d,p));e.style.opacity=o;e.style.transform=`translateY(${(1-ss(a,b,p))*50-ss(c,d,p)*50}px) scale(${.94+.06*ss(a,b,p)})`});}
 /* hero timeline: cup tips, tea floods, words, then the tea drains upward into the menu */
 if(!inMenu){
  setItem(null);setRoom(pick.room||"var(--accent)");B.classList.remove("room");
  if(g&&D.look[pick.id])g.setDrink({id:pick.id,...D.look[pick.id]});
  S.dogIn=0;S.show=1;const sh=vh<700;S.x=sm?.12:.53;S.y=sm?(sh?-.1:-.13):.0;S.h=sm?(sh?.31:.36):sh?.6:.67;
  S.pour=ss(.02,.5,p);S.flood=-.12+ss(.2,.52,p)*1.3;S.stir=p*1.5;
 }
 const ch=g?g.renderer.domElement.clientHeight:vh;S.floodBot=hr.bottom<ch?1-hr.bottom/ch:-1;
 const fl=S.flood>.93&&S.floodBot<.9;B.classList.toggle("ink",!inMenu?fl:hr.bottom>90&&fl);
 if(inMenu){
  B.classList.add("room");S.pour=0;if(S.flood<1.1)S.flood=1.18;
  if(hr.bottom<0)S.flood=-.2;
  /* which course and which line are we reading */
  const line=vh*(sm?.62:.5);let best=null,bd=1e9,c=null;
  for(const k of courses){const r=k.getBoundingClientRect();if(r.top<vh*.75&&r.bottom>vh*.3)c=k}
  if(c){for(const el of c.its||(c.its=$$(".it",c))){const r=el.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-line);if(d<bd){bd=d;best=el}
    if(!still)el.style.opacity=sm?ss(vh*.37,vh*.45,r.top+18):ss(95,185,r.top+40)}
   if(!still){const h=c.hd||(c.hd=$(".ch",c)),r=h.firstElementChild.getBoundingClientRect();h.style.opacity=sm?ss(vh*.36,vh*.44,r.top+18):ss(95,185,r.top+20)}
   if(held&&c.contains(held))best=held;setItem(best);setRoom(best.dataset.room);S.dogIn=c.dataset.kind==="dog"?1:0}else if(courses[0].getBoundingClientRect().top>0){setItem(null);setRoom(items[0].dataset.room);if(g)g.setDrink({id:"brownsugar",...D.look.brownsugar})}
  tabs.forEach(t=>{const s=document.getElementById(t.hash.slice(1)),r=s.getBoundingClientRect(),cur=r.top<vh*.5&&r.bottom>vh*.5;if(cur!==(t.getAttribute("aria-current")==="true")){t.setAttribute("aria-current",cur);if(cur){const n=t.parentNode;n.scrollTo({left:t.offsetLeft-n.clientWidth/2+t.offsetWidth/2,behavior:"smooth"})}}});
  S.x=sm?0:-.5;S.y=sm?(S.dogIn?.335:.3):-.05;S.h=sm?(S.dogIn?.262:.3):.72;
  const f=courses[0].getBoundingClientRect().top;S.show=1;if(sm&&f>vh*.35){S.y=.3-2*ss(vh*.35,vh*.9,f)}else if(!sm&&f>vh*.8){S.x=.5;S.y=-.05}
 }
 {const r=pr.height-vh,k=r>0?clamp(-pr.top/r):0,a=still?0:ss(.0,1,k);halves[0].style.transform=`scale(${1.02+a*.2}) rotate(${-a*2.2}deg)`}
 const hid=(pr.top<=0&&sr.bottom>=vh)||fr.top<=0;return!hid;
}
let ly=0;addEventListener("scroll",()=>{const y=scrollY,zone=(pull.getBoundingClientRect().top<90&&sides.getBoundingClientRect().bottom>90)||fans.getBoundingClientRect().top<90;if(Math.abs(y-ly)>6||!zone){B.classList.toggle("up-away",zone&&y>ly);ly=y}B.classList.toggle("cheese",pull.getBoundingClientRect().top<innerHeight*.6&&pull.getBoundingClientRect().bottom>160)},{passive:true});
B.classList.add("js");
const load=async s=>{const i=new Image();i.src=s;await i.decode();const c=document.createElement("canvas");c.width=1400;c.height=630;c.getContext("2d").drawImage(i,0,0,1400,630);return c};
let vis=true;
(async()=>{
 try{const[a,b]=await Promise.all([load(D.base+"/img/logo.svg"),load(D.base+"/img/logo-dark.svg")]);
  g=start({canvas:$("#gl"),logo:a,logoDark:b,small:mq.matches})}catch(e){B.classList.add("nogl")}
 choose(pick.id);vis=layout();if(g){g.setDrink({id:pick.id,...D.look[pick.id]},true);g.snap()}window.__g=g;B.classList.add("ready");
 if(!still&&g){g.cur.y=-1.9;g.cur.spin=-5}
 addEventListener("pointermove",e=>{if(g&&e.pointerType==="mouse"){g.S.px=e.clientX/innerWidth*2-1;g.S.py=e.clientY/innerHeight*2-1}},{passive:true});
 let dirty=true;["scroll","resize"].forEach(e=>addEventListener(e,()=>dirty=true,{passive:true}));
 const loop=n=>{vis=layout();if(g&&!document.hidden){if(still){if(dirty){g.snap();dirty=false}}else if(vis)g.tick(n)}requestAnimationFrame(loop)};requestAnimationFrame(loop);
})();
