(function(){
var $=function(i){return document.getElementById(i)},form=$('form'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var A='var(--amber)',R='var(--stop)';
// name, colour, stop now?, meaning, icon
var L=[
['Engine',A,0,'The engine computer has stored a fault. If the light is flashing, ease off and stop when it’s safe.','<path d="M8 13h4v-3h9v3h3l3 3h2v-3h3v11h-3v-3h-2l-3 4H13l-3-3H8v4H5v-9h3z"/><path d="M13 7h7"/>'],
['Oil',R,1,'Oil pressure is low. Stop when it’s safe, switch the engine off and don’t restart it.','<path d="M4 15l4-2 5 3h6l10-4-9 12H11v-7M15 16v-4M12 12h6"/><path d="M32 17c2 3 2 5 0 5s-2-2 0-5z"/>'],
['Coolant',R,1,'The engine is too hot or low on coolant. Stop when it’s safe and let it cool. Don’t open the cap.','<path d="M18 20V6h4M18 10h4M18 14h4"/><circle cx="18" cy="22" r="2.5"/><path d="M5 26c2-2 4-2 6 0s4 2 7 0 5-2 7 0 4 2 6 0M5 31c2-2 4-2 6 0s4 2 7 0 5-2 7 0 4 2 6 0"/>'],
['Brakes',R,1,'Check the parking brake is fully off. If the light stays on, stop when it’s safe and call.','<circle cx="18" cy="18" r="9.5"/><path d="M7 8a15 15 0 0 0 0 20M29 8a15 15 0 0 1 0 20M18 12v7.5M18 23.6v.1"/>'],
['Battery',R,1,'The battery may not be charging. The car could stop, so get somewhere safe before you switch it off.','<path d="M5 12h26v15H5zM9 12V9h4v3M23 12V9h4v3M9 19h5M22 19h5M24.5 16.500v5"/>'],
['Brake pads',A,0,'The pads are worn to the sensor. Book it in soon.','<circle cx="18" cy="18" r="8.500"/><path d="M7 9a14.500 14.500 0 0 0 0 18M29 9a14.500 14.500 0 0 1 0 18" stroke-dasharray="3.500 4"/>'],
['ABS',A,0,'Anti-lock braking may be off. Normal brakes usually still work, so drive gently and get it checked.','<circle cx="18" cy="18" r="10"/><path d="M6 8a16 16 0 0 0 0 20M30 8a16 16 0 0 1 0 20"/><text x="18" y="18.500" font-size="8" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle" dominant-baseline="central">ABS</text>'],
['Tires',A,0,'A tire has lost pressure. Check all four before you drive far.','<path d="M10 28C4 20 6 12 11 7M26 28c6-8 4-16-1-21M9 28h18M12 28v3M16 28v3M20 28v3M24 28v3M18 12v8M18 24v.1"/>']];
function ico(i){return '<svg viewBox="0 0 36 36" aria-hidden="true">'+L[i][4]+'</svg>'}
// dials
function dial(id,n,step,unit,red){var s='<circle cx="150" cy="150" r="142" fill="#0d1012" stroke="#394349" stroke-width="2"/>',N=n*5,a,r,i;for(i=0;i<=N;i++){a=(-130+260*i/N-90)*Math.PI/180;r=i%5?124:114;s+='<line x1="'+(150+132*Math.cos(a))+'" y1="'+(150+132*Math.sin(a))+'" x2="'+(150+r*Math.cos(a))+'" y2="'+(150+r*Math.sin(a))+'" stroke="'+(red&&i>=N*red?'#ff5247':i%5?'#67747a':'#e6ebed')+'" stroke-width="'+(i%5?1.5:3)+'"/>';if(i%5==0)s+='<text x="'+(150+94*Math.cos(a))+'" y="'+(150+94*Math.sin(a))+'">'+(i/5*step)+'</text>'}
$(id).innerHTML=s+'<text class="u" x="150" y="206">'+unit+'</text><g class="needle"><path d="M147 170L149 40h2l2 130z" fill="var(--accent)" style="filter:brightness(1.35)"/></g><circle cx="150" cy="150" r="17" fill="#252c31" stroke="#48545a"/>'}
dial('d1',8,1,'rpm × 1000',.8);dial('d2',7,40,'km/h');
var nd=[].slice.call(document.querySelectorAll('.needle')),cl=$('cluster');
function turn(a,b){nd[0].style.transform='rotate('+a+'deg)';nd[1].style.transform='rotate('+b+'deg)'}
var IDLE=[-130+260*.8/8,-130];
$('lights').innerHTML=L.map(function(l,i){return '<button type="button" aria-pressed="false" data-i="'+i+'" style="--c:'+l[1]+'">'+ico(i)+l[0]+'</button>'}).join('');
function show(i){var d=$('disp');if(i==null){d.innerHTML='<h2>Which light is on?</h2><p>Tap it to see what it means. Red means stop when it’s safe. Amber means get it checked soon.</p>';return}
d.innerHTML='<h2><span style="display:flex;color:'+L[i][1]+'">'+ico(i)+'</span>'+L[i][0]+'</h2><p>'+L[i][3]+'</p><a class="btn" href="#request">Tell Joe about this light</a>'}
var st={kind:'light',light:null,when:'',img:''};show(null);
// start-up check: needles sweep, every light comes on, then off
if(calm)turn(IDLE[0],IDLE[1]);else{cl.classList.add('test');setTimeout(function(){nd.forEach(function(n){n.style.transition='transform .85s cubic-bezier(.45,0,.3,1)'});turn(130,130);setTimeout(function(){turn(IDLE[0],IDLE[1])},920);setTimeout(function(){cl.classList.remove('test')},1700)},350)}
var K={light:'Warning light',noise:'A noise or a fault',service:'Service or oil change',inspect:'Inspection of a used car',tires:'Tire swap'};
$('kinds').innerHTML=Object.keys(K).map(function(k){return '<label><input type="radio" name="kind" value="'+k+'">'+K[k]+'</label>'}).join('');
$('whens').innerHTML=['As soon as possible','This week','Next week','I’m flexible'].map(function(w){return '<label><input type="radio" name="when" value="'+w+'">'+w+'</label>'}).join('');
function chips(n,a,lbl){return '<div class="sub"><span>'+lbl+'</span><div class="chips" role="radiogroup" aria-label="'+lbl+'">'+a.map(function(x){return '<label><input type="radio" name="'+n+'" value="'+x+'">'+x+'</label>'}).join('')+'</div></div>'}
function area(l,p){return '<label class="f sub"><span>'+l+'</span><textarea class="in" name="note" placeholder="'+p+'"></textarea></label>'}
function branch(){var k=st.kind,b='';
if(k=='light')b=chips('light',L.map(function(l){return l[0]}).concat('Not sure'),'Which light?')+area('Anything else you noticed?','It came on yesterday on the highway');
if(k=='noise')b=chips('q',['Braking','Over bumps','Turning','Cold start','Speeding up','All the time'],'When does it happen?')+area('What does it sound or feel like?','A clunk from the front left');
if(k=='service')b=chips('q',['Oil change','Brakes','Full service','Not sure'],'What’s due?')+area('Anything else to look at?','');
if(k=='inspect')b=chips('q',['Before I buy it','I just bought it'],'Have you bought it?')+area('Anything that worries you about it?','');
if(k=='tires')b=chips('q',['On rims','Not on rims'],'Are your other tires on rims?')+chips('area',['Maple','Vaughan','Richmond Hill','Somewhere else'],'Where’s the car?');
$('branch').innerHTML=b}
function val(n){var e=form.elements[n];return e?String(e.value||'').trim():''}
function setLight(i){st.light=i;[].forEach.call($('lights').children,function(b,j){b.classList.toggle('on',j===i);b.setAttribute('aria-pressed',j===i)});show(i)}
function setKind(k){st.kind=k;branch();form.elements.kind.value=k;if(k=='light'&&st.light!=null)form.elements.light.value=L[st.light][0];msg()}
function msg(){var k=st.kind,r=[],none='<i>…</i>',km=val('km').replace(/\D/g,'');
r.push('<b>'+esc(val('name')||'New customer')+'</b>'+(val('tel')?' '+esc(val('tel')):''));
var car=[val('year'),val('model')].filter(Boolean).join(' ');r.push('Car: '+(car?esc(car)+(km?', '+Number(km).toLocaleString('en-CA')+' km':''):none));
var d=k=='light'?val('light'):val('q');r.push(K[k]+': '+(d?esc(d):none));if(val('area'))r.push('Area: '+esc(val('area')));if(val('note'))r.push('“'+esc(val('note'))+'”');
r.push('When: '+(val('when')?esc(val('when')):none));
$('msg').innerHTML=r.map(function(x){return '<div>'+x+'</div>'}).join('')+(st.img?'<img alt="Photo you added" src="'+st.img+'">':'');
var w=$('warn'),s=k=='light'&&L.filter(function(l){return l[0]==val('light')&&l[2]})[0];w.hidden=!s;if(s)w.textContent=s[0]+' light: '+s[3];
$('mine').hidden=true}
setKind('light');
$('lights').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var i=+b.dataset.i;if(st.light===i){setLight(null);if(st.kind=='light')form.querySelectorAll('[name=light]').forEach(function(x){x.checked=false});msg();return}setLight(i);setKind('light')});
document.addEventListener('click',function(e){var a=e.target.closest('[data-kind]');if(a)setKind(a.dataset.kind)});
form.addEventListener('input',msg);
form.addEventListener('change',function(e){if(e.target.name=='kind')setKind(e.target.value);if(e.target.name=='light'){var i=L.findIndex(function(l){return l[0]==e.target.value});setLight(i<0?null:i)}msg()});
$('file').addEventListener('change',function(){var f=this.files[0];if(st.img)URL.revokeObjectURL(st.img);st.img=f?URL.createObjectURL(f):'';$('ph').innerHTML=f?'<span style="display:flex;gap:12px;align-items:center"><img alt="" src="'+st.img+'">Photo added. Tap to change it.</span>':'The dashboard, the tire or the part';msg()});
$('rep').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var n=val('name').split(' ')[0],h='Hi'+(n?' '+n:'')+', it’s Joe. ',m=$('mine');m.textContent=h+{time:'I can look at it Thursday at 5. Does that work?',photo:'Can you send me a photo of the dashboard with the engine running?',call:'Got your details. I’ll call you when I finish this car.'}[b.dataset.r];m.hidden=false});
form.addEventListener('submit',function(e){e.preventDefault();var bad=[];['model','name','tel'].forEach(function(n){var ok=n=='tel'?val(n).replace(/\D/g,'').length>=10:!!val(n);form.elements[n].setAttribute('aria-invalid',!ok);if(!ok)bad.push(n)});
var er=$('err');er.hidden=!bad.length;if(bad.length){er.textContent='Joe still needs: '+bad.map(function(n){return{model:'your model',name:'your name',tel:'a 10-digit mobile number'}[n]}).join(', ')+'.';form.elements[bad[0]].focus();return}
L24.toast('Preview only: on the live site this goes straight to Joe.');if(innerWidth<901)document.querySelector('.phone').scrollIntoView({behavior:calm?'auto':'smooth',block:'center'})});
// phone bar hides while the form is on screen
if('IntersectionObserver' in window)(function(){var on=new Set(),io=new IntersectionObserver(function(x){x.forEach(function(e){on[e.isIntersecting?'add':'delete'](e.target)});$('dock').classList.toggle('off',on.size>0)},{rootMargin:'-25% 0px -25% 0px'});io.observe($('cluster'));io.observe($('request'))})();
// owner panel
var bar=document.querySelector('.l24-bar'),g=document.createElement('button'),o=$('own');g.type='button';g.className='gain';g.textContent='What you gain';bar.insertBefore(g,bar.querySelector('.l24-keep'));
g.onclick=function(){$('l24-note').hidden=true;o.showModal()};$('ownx').onclick=function(){o.close()};$('ownb').addEventListener('click',function(){o.close()});o.addEventListener('click',function(e){if(e.target===o)o.close()});
function calc(){var a=+$('c1').value,b=+$('c2').value,t=a*b,h=Math.floor(t/60),m=t%60;$('o1').textContent=a;$('o2').textContent=b;$('sum').textContent=a+' × '+b+' minutes = '+[h?h+(h==1?' hour':' hours'):'',m?m+' minutes':''].filter(Boolean).join(' ')+' a week'}
$('c1').oninput=$('c2').oninput=calc;calc();
})();
