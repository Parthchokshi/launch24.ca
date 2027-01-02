(function(){
var $=function(i){return document.getElementById(i)},Y=2027,M='January February March April May June July August September October November December'.split(' '),RM=matchMedia('(prefers-reduced-motion:reduce)');
var F=$('set'),sel=null,all=false,items=[],cur=new Array(12).fill(0),raf=0;
/* CRA public holidays 2027, excluding Quebec-only dates */
var HOL='1-1 3-26 3-29 5-24 7-1 8-2 9-6 9-30 10-11 11-11 12-27 12-28'.split(' ');
function dt(y,m,d){return new Date(Date.UTC(y,m-1,d))}
function eom(y,m){return new Date(Date.UTC(y,m,0))}
function biz(d){d=new Date(d);while(d.getUTCDay()%6===0||(d.getUTCFullYear()===Y&&HOL.indexOf((d.getUTCMonth()+1)+'-'+d.getUTCDate())>=0))d.setUTCDate(d.getUTCDate()+1);return d}
function state(){var v=new FormData(F);return{t:v.get('t'),g:v.get('g'),ye:v.get('t')==='self'?12:+$('ye').value,pay:v.has('pay'),sub:v.has('sub'),div:v.has('div'),law:v.has('law'),nr:v.has('nr')}}
function calc(s){var o=[];function add(d,t,n,raw){d=raw?d:biz(d);if(d.getUTCFullYear()===Y)o.push({d:d,t:t,n:n||''})}
 var i,y,e=s.ye;
 if(s.t==='corp')for(y=Y-1;y<=Y;y++){
  add(eom(y,e+2),'Corporate tax balance','Year ending '+M[e-1]+' '+y+'. Many small Canadian-controlled corporations get one more month.');
  add(eom(y,e+6),'T2 corporate tax return','Year ending '+M[e-1]+' '+y+'.');
  if(s.g==='y')add(eom(y,e+3),'GST/HST return and payment','Year ending '+M[e-1]+' '+y+'.')}
 else{add(dt(Y,4,30),'Personal tax balance','For 2026.');add(dt(Y,6,15),'T1 personal tax return','For 2026, including your business income.');
  if(s.g==='y'){add(dt(Y,4,30),'GST/HST payment','For 2026.');add(dt(Y,6,15),'GST/HST return','For 2026.')}}
 for(i=0;i<12;i++){ /* i = month the period ends; 0 = December of last year */
  var nm=M[(i+11)%12];
  if(s.g==='m')add(eom(Y,i+1),'GST/HST return and payment','For '+nm+'.');
  if(s.g==='q'&&((i-e)%3)===0)add(eom(Y,i+1),'GST/HST return and payment','For the quarter ending '+nm+'.');
  if(s.pay)add(dt(Y,i+1,15),'Payroll remittance','Tax, CPP and EI from '+nm+' pay.');
  if(s.law)add(dt(Y,i+1,25),'Trust reconciliation','Law Society of Ontario records for '+nm+'.',1)}
 if(s.pay){add(dt(Y,2,28),'T4 slips and summary','For 2026 pay.');add(dt(Y,3,15),'Ontario Employer Health Tax return','If it applies to your payroll.')}
 if(s.div)add(dt(Y,2,28),'T5 slips and summary','For 2026 dividends.');
 if(s.nr)add(dt(Y,3,31),'NR4 slips and summary','For 2026 payments to non-residents.');
 if(s.sub)add(dt(Y,6,30),'T5018 contract payments','For 2026, if you report by calendar year.');
 return o.sort(function(a,b){return a.d-b.d})}
function fm(d){return M[d.getUTCMonth()].slice(0,3)+' '+d.getUTCDate()}
function today(){return new Date().toLocaleDateString('en-CA',{timeZone:'America/Toronto'})}
function iso(d){return d.toISOString().slice(0,10)}
function mon(i){return items.filter(function(x){return x.d.getUTCMonth()===i})}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function list(){var a,h,s,td=today(),next=items.filter(function(x){return iso(x.d)>=td});
 if(all){a=items;h='All '+items.length+' dates in '+Y;s='Everything on your ridge, in order.'}
 else if(sel!=null){a=mon(sel);h=a.length?M[sel]+': '+a.length+(a.length===1?' date':' dates'):'Nothing due in '+M[sel];s=a.length?'Tap another month on the ridge to compare.':'A quiet month with this setup.'}
 else{a=next.slice(0,innerWidth<861?2:4);h=a.length?'Next on your list':'Nothing left this year';s='Tap a month on the ridge to see what is due.'}
 $('dh').textContent=h;$('ds').textContent=s;var L=$('list');L.textContent='';
 a.forEach(function(x){var l=el('li',iso(x.d)<td?'past':''),t=el('time','',fm(x.d));t.dateTime=iso(x.d);var b=el('div','',x.t);if(x.n)b.appendChild(el('small','',x.n));l.append(t,b);L.appendChild(l)});L.hidden=!a.length;L.scrollTop=0;
 $('all').textContent=all?'Show fewer':'See all '+items.length+' dates';$('all').hidden=!items.length;$('ics').hidden=!items.length;
 [].forEach.call($('cols').children,function(b,i){b.setAttribute('aria-pressed',String(!all&&sel===i));b.setAttribute('aria-label',M[i]+', '+mon(i).length+' due')})}
/* ridge: each month is a peak, its height is the number of dates */
var R=$('ridge'),svg=R.querySelector('svg'),J=[.1,-.14,.06,.16,-.1,.08,-.06,.13,-.12,.05,.1,-.08];
function pg(p,f){return '<polygon fill="'+f+'" points="'+p.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' ')+'"/>'}
function draw(){var W=R.clientWidth,H=R.clientHeight,c=W/12,mx=Math.max(4,Math.max.apply(0,cur)),base=H-46,top=34,o='',i,P=[],V=[];
 function far(k,a,f,ph){var p=[[0,H]];for(var x=0;x<=24;x++){var n=Math.sin(x*1.7+ph)*.5+Math.sin(x*3.1+ph*2)*.5;p.push([x*W/24,base-a*H-n*k*H])}p.push([W,H]);o+=pg(p,f)}
 far(.07,.34,'var(--far)',1);far(.06,.17,'var(--mid)',4);
 for(i=0;i<12;i++)P.push([(i+.5+J[i])*c,base-(.1+.9*cur[i]/mx)*(base-top)]);
 for(i=0;i<=12;i++){var l=P[i-1]||P[0],r=P[i]||P[11],lo=Math.max(l[1],r[1]);V.push([i*c,Math.min(base+4,lo+(base-lo)*.5+8)])}
 o+=pg([[0,H]].concat([].concat.apply([],P.map(function(p,i){return[V[i],p]})),[V[12],[W,H]]),'var(--accent)');
 var b=0;P.forEach(function(p,i){if(cur[i]>cur[b]+.01)b=i;var a=V[i],z=V[i+1],ft=[p[0]+c*J[(i+5)%12],base+10];
  o+=pg([a,p,[p[0]+c*.07,p[1]+(ft[1]-p[1])*.42],[p[0]-c*.06,p[1]+(ft[1]-p[1])*.66],ft,[a[0],Math.min(H,a[1]+18)]],'var(--lit)');
  var k=Math.min(.34,Math.max(0,cur[i]/mx-.3)*.6);if(k>0.01){var A=[p[0]+(a[0]-p[0])*k,p[1]+(a[1]-p[1])*k],Z=[p[0]+(z[0]-p[0])*k,p[1]+(z[1]-p[1])*k],h=Math.max(A[1],Z[1])-p[1];o+=pg([p,A,[p[0]-c*.07,p[1]+h*.72],[p[0]+c*.01,p[1]+h*1.25],[p[0]+c*.09,p[1]+h*.7],Z],'#fff')}});
 o+='<rect x="0" y="'+(H-44)+'" width="'+W+'" height="45" fill="var(--deep)"/>';
 if(items.length){var q=P[b];o+='<path d="M'+q[0]+' '+(q[1]+2)+'V'+(q[1]-26)+'" stroke="var(--ink)" stroke-width="2"/><path d="M'+q[0]+' '+(q[1]-27)+'l17 6.500-17 6.500z" fill="var(--gold)"/>'}
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.innerHTML=o}
function go(){var to=[],fr=cur.slice(),t0=performance.now(),i;for(i=0;i<12;i++)to.push(mon(i).length);cancelAnimationFrame(raf);if(RM.matches||document.hidden){cur=to;draw();return}
 (function f(t){var k=Math.min(1,Math.max(0,(t-t0)/520)),e=1-Math.pow(1-k,3);cur=fr.map(function(a,i){return a+(to[i]-a)*e});draw();if(k<1)raf=requestAnimationFrame(f)})(t0)}
function sum(s){var g={m:'monthly',q:'quarterly',y:'yearly',n:'not registered'}[s.g];var x=[s.t==='corp'?'Corporation, year ends in '+M[s.ye-1]:'Self-employed','GST/HST '+g];if(s.pay)x.push('has employees');if(s.sub)x.push('pays subcontractors');if(s.div)x.push('pays dividends');if(s.law)x.push('law firm with a trust account');if(s.nr)x.push('pays non-residents');return x.join(', ')}
function upd(){var s=state();$('fye').hidden=s.t==='self';items=calc(s);var c=M.map(function(_,i){return mon(i).length}),m=Math.max.apply(0,c),top=M.filter(function(_,i){return c[i]===m});
 var pk=$('peak');pk.textContent='';if(items.length){pk.append(el('b','',items.length+(items.length===1?' date':' dates')),top.length===1?'. '+top[0]+' is the steepest, with '+m+'.':'. Your busiest months have '+m+(m===1?' date.':' dates each.'))}
 $('att').textContent=sum(s)+'. '+items.length+(items.length===1?' date.':' dates.');list();go()}
M.forEach(function(m,i){$('ye').add(new Option(m,i+1,i===11,i===11));var b=el('button');b.type='button';b.append(el('span','',m.slice(0,3)));b.onclick=function(){sel=!all&&sel===i?null:i;all=false;list()};$('cols').appendChild(b)});
F.addEventListener('change',function(){upd()});
$('all').onclick=function(){all=!all;sel=null;list()};
new ResizeObserver(draw).observe(R);
$('ics').onclick=function(){var z=function(d){return iso(d).replace(/-/g,'')},o=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pinnacle Consultant//Tax dates//EN'];
 items.forEach(function(x,i){var e=new Date(x.d);e.setUTCDate(e.getUTCDate()+1);o.push('BEGIN:VEVENT','UID:'+z(x.d)+'-'+i+'@pinnacleconsultant.ca','DTSTAMP:'+Y+'0102T000000Z','DTSTART;VALUE=DATE:'+z(x.d),'DTEND;VALUE=DATE:'+z(e),'SUMMARY:Due: '+x.t,'DESCRIPTION:'+x.n.replace(/,/g,'\\,'),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+x.t,'TRIGGER:-P7D','END:VALARM','END:VEVENT')});o.push('END:VCALENDAR','');
 var a=el('a');a.href=URL.createObjectURL(new Blob([o.join('\r\n')],{type:'text/calendar'}));a.download='tax-dates-'+Y+'.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},9e3);L24.toast('Calendar file saved. Open it to add '+items.length+' dates, each with a reminder a week before.')};
/* services */
var SV=[['Bookkeeping','Bank and credit card reconciliation, deferred revenue and expenses, department-level books, and reporting for Stripe, PayPal, Shopify and Amazon.'],
['Tax filing','Personal T1, corporate T2 and GST/HST returns, plus T4, T4A, T5, T5018 and NR4 slips.'],
['Payroll','Every pay run, WSIB and Employer Health Tax filings, and year-end T4s, with payroll compliance support.'],
['Financial controller','Month-end closing, cash flow projections, budgets and forecasts, job costing, inventory, financial controls and audit preparation.'],
['CFO services','Cash flow planning, budgeting, variance analysis and board reports.'],
['Accounts payable','Vendor payments, foreign exchange, and cash tools such as Plooto and Wise.'],
['Law firm bookkeeping','Monthly trust reconciliations, internal reviews, and support in your office if an audit is coming.']];
function jump(id){$(id).scrollIntoView({behavior:RM.matches?'auto':'smooth'})}
SV.forEach(function(v){var l=el('li'),b=el('button','txt','Ask about this');b.type='button';b.setAttribute('aria-label','Ask about '+v[0].toLowerCase());b.onclick=function(){$('s').value=v[0];jump('book')};l.append(el('h3','',v[0]),el('p','',v[1]),b);$('svc').appendChild(l);$('s').add(new Option(v[0]))});
$('s').add(new Option('Not sure yet'),0);$('s').selectedIndex=0;
/* industries */
var IN=[['Construction','Holdbacks, job costing, change orders, progress billings and customer deposits all need their own treatment. Paying subcontractors usually adds a T5018 filing too.',{sub:1,pay:1}],
['Law firms','The Law Society of Ontario expects trust accounts to be reconciled every month. We keep the records current and can work from your office.',{law:1,pay:1}],
['Doctors and dentists','Paperwork takes time from patients. We handle the accounting and tax so you can keep seeing them.',{pay:1}],
['Startups','Investors look at your books early. We set up clean records and controls that still work when you grow.',{pay:1}],
['Real estate','Every purchase, sale and responsible person needs tracking before you can see what is really profitable.',{}],
['IT consulting','Tax rules for technology companies keep changing. We follow them so you can stay on client work.',{}],
['Manufacturing','Inventory and the cost of goods sold have to match what is on the floor. We track both and look for gaps.',{pay:1}],
['Mortgage brokers','Commission income changes how you record revenue and plan for tax. We set clear rules for your books.',{}],
['Call centres','High volumes of billings and small transactions have to be recorded correctly, every day.',{pay:1}],
['Management companies','Continuous services make revenue and expenses harder to place in the right month. We sort out the timing.',{}]],ti=0;
function tab(i,f){ti=i;[].forEach.call($('tabs').children,function(b,k){b.setAttribute('aria-selected',String(k===i));b.tabIndex=k===i?0:-1;if(f&&k===i)b.focus()});var p=$('pan'),v=IN[i];p.querySelector('h3').textContent=v[0];p.querySelector('p').textContent=v[1];p.querySelector('button').textContent='See a year like this';p.setAttribute('aria-labelledby','tb'+i)}
IN.forEach(function(v,i){var b=el('button','',v[0]);b.type='button';b.id='tb'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls','pan');b.onclick=function(){tab(i)};b.onkeydown=function(e){var d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();tab((i+d+IN.length)%IN.length,1)}};$('tabs').appendChild(b)});tab(0);
$('pan').querySelector('button').onclick=function(){var k=IN[ti][2];F.t.value='corp';['pay','sub','div','law','nr'].forEach(function(n){F[n].checked=!!k[n]});sel=null;all=false;upd();jump('year')};
/* booking */
function seg(id,a,d){a.forEach(function(t,i){var l=el('label'),r=el('input');r.type='radio';r.name=id;r.value=t;r.checked=i===d;l.append(r,el('span','',t));$(id).appendChild(l)})}
seg('sw',['QuickBooks','Xero','Spreadsheet','Shoebox of receipts','Something else'],-1);seg('bh',['Yes','A few months behind','A year or more behind'],-1);seg('tm',['Any time','Morning','Afternoon','Evening'],0);
function bad(i,e,b){$(i).setAttribute('aria-invalid',String(b));$(e).hidden=!b;return b}
$('f').onsubmit=function(e){e.preventDefault();var n=$('n').value.trim(),p=$('p').value.trim(),f=this,ok=/\S+@\S+\.\S+/.test(p)||p.replace(/\D/g,'').length>=10,a=bad('n','e1',!n),b=bad('p','e2',!ok);if(a||b){$(a?'n':'p').focus();return}
 var v=new FormData(f),c=$('c').value.trim(),td=today(),nx=items.filter(function(x){return iso(x.d)>=td}).slice(0,3);
 $('lead').textContent=['New call request',n+(c?', '+c:''),p+', '+'best time: '+v.get('tm').toLowerCase(),'','Needs: '+$('s').value,'Books: '+[v.get('sw'),v.get('bh')&&({Yes:'up to date'}[v.get('bh')]||v.get('bh').toLowerCase())].filter(Boolean).join(', ').replace(/^$/,'not answered'),'Setup: '+sum(state()),'','Next dates:'].concat(nx.map(function(x){return fm(x.d)+': '+x.t}),['','Full list of '+items.length+' dates attached']).join('\n');
 f.hidden=true;$('done').hidden=false;$('done').focus({preventScroll:true});$('done').scrollIntoView({block:'center',behavior:RM.matches?'auto':'smooth'})};
['n','p'].forEach(function(i){$(i).oninput=function(){bad(i,i==='n'?'e1':'e2',false)}});
$('again').onclick=function(){$('done').hidden=true;$('f').hidden=false;$('n').focus()};
/* owner panel */
var bar=document.querySelector('.l24-bar'),g=el('button','gain','What you gain'),o=$('own');g.type='button';bar.insertBefore(g,bar.querySelector('.l24-keep'));
g.onclick=function(){o.showModal();o.scrollTop=0};o.querySelector('.x').onclick=function(){o.close()};o.onclick=function(e){if(e.target===o)o.close()};
[1,2,3,5,10].forEach(function(n){$('k1').add(new Option(n,n,n===3,n===3))});[200,300,500,800,1200].forEach(function(n){$('k2').add(new Option('$'+n.toLocaleString('en-CA'),n,n===300,n===300))});
function k(){$('k3').textContent='$'+($('k1').value*$('k2').value*12).toLocaleString('en-CA')}$('k1').onchange=$('k2').onchange=k;k();
/* keep floating buttons away from the tool and form on phones */
var vis={};new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target.id]=e.isIntersecting});document.body.classList.toggle('busy',!!(vis.year||vis.book))},{rootMargin:'-20% 0px -20% 0px'}).observe($('year'));
var io=new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target.id]=e.isIntersecting});document.body.classList.toggle('busy',!!(vis.year||vis.book))},{rootMargin:'-20% 0px -20% 0px'});io.observe($('book'));
upd();
})();
