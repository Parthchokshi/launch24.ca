(function(){
var $=function(i){return document.getElementById(i)},Y=2027,M='January February March April May June July August September October November December'.split(' '),RM=matchMedia('(prefers-reduced-motion:reduce)');
var F=$('set'),sel=null,all=false,items=[];
/* filing -> colour group and short label */
var KD={'Corporate tax balance':['tax','Tax'],'T2 corporate tax return':['tax','T2'],'Personal tax balance':['tax','Tax'],'T1 personal tax return':['tax','T1'],'GST/HST return and payment':['hst','HST'],'GST/HST payment':['hst','HST'],'GST/HST return':['hst','HST'],'Payroll remittance':['pay','Payroll'],'Ontario Employer Health Tax return':['pay','EHT'],'Trust reconciliation':['law','Trust'],'T4 slips and summary':['slip','T4'],'T5 slips and summary':['slip','T5'],'NR4 slips and summary':['slip','NR4'],'T5018 contract payments':['slip','T5018']};
var KN={tax:'Income tax',hst:'GST/HST',pay:'Payroll',slip:'Slips',law:'Trust'};
/* CRA public holidays 2027, excluding Quebec-only dates */
var HOL='1-1 3-26 3-29 5-24 7-1 8-2 9-6 9-30 10-11 11-11 12-27 12-28'.split(' ');
function dt(y,m,d){return new Date(Date.UTC(y,m-1,d))}
function eom(y,m){return new Date(Date.UTC(y,m,0))}
function biz(d){d=new Date(d);while(d.getUTCDay()%6===0||(d.getUTCFullYear()===Y&&HOL.indexOf((d.getUTCMonth()+1)+'-'+d.getUTCDate())>=0))d.setUTCDate(d.getUTCDate()+1);return d}
function state(){var v=new FormData(F);return{t:v.get('t'),g:v.get('g'),ye:v.get('t')==='self'?12:+$('ye').value,pay:v.has('pay'),sub:v.has('sub'),div:v.has('div'),law:v.has('law'),nr:v.has('nr')}}
function calc(s){var o=[];function add(d,t,n,raw){d=raw?d:biz(d);if(d.getUTCFullYear()===Y)o.push({d:d,t:t,n:n||'',k:KD[t][0],s:KD[t][1]})}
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
function left(d){var n=Math.round((d-new Date(today()+'T00:00:00Z'))/864e5);return n<0?'Passed':n===0?'Today':n===1?'Tomorrow':'In '+n+' days'}
function dates(n){return n+(n===1?' date':' dates')}
function list(){var td=today(),a,h,l;
 if(all){a=items;h='Every date this year';l='Dates in '+Y}else if(sel!=null){a=mon(sel);h=a.length?'Due in '+M[sel]:'Nothing due in '+M[sel];l='Dates in '+M[sel]}
 else{a=items.filter(function(x){return iso(x.d)>=td}).slice(0,3);h=a.length?'Coming up next':'Nothing left this year';l='Dates in '+Y}
 $('dh').textContent=h;var L=$('list');L.textContent='';a.forEach(function(x){var r=el('tr'),f=el('td','',x.t);f.append(el('small','',x.n));r.append(el('td','',fm(x.d)),f,el('td','',left(x.d)));L.append(r)});
 $('scr').scrollTop=0;$('scr').hidden=!a.length;$('tl').textContent=l;$('tn').textContent=sel!=null&&!all?a.length:items.length;$('all').textContent=all?'Show fewer':'See all '+items.length;$('ics').hidden=$('all').hidden=!items.length;
 [].forEach.call($('cols').children,function(b,i){b.setAttribute('aria-pressed',String(!all&&sel===i));b.setAttribute('aria-label',M[i]+', '+dates(mon(i).length))})}
/* only filings that were not there before drop in */
function board(first){var td=today();$('cols').style.setProperty('--n',Math.max.apply(0,[3].concat(M.map(function(m,i){return mon(i).length}))));[].forEach.call($('cols').children,function(b,i){var had={};[].forEach.call(b.querySelectorAll('b'),function(c){had[c.dataset.t]=1;c.remove()});
 mon(i).slice().reverse().forEach(function(x,j,A){var c=el('b','k-'+x.k+(iso(x.d)<td?' gone':''),x.s);c.dataset.t=x.t;if(!had[x.t]){c.classList.add('in');c.style.animationDelay=(first?i*38:0)+(A.length-1-j)*45+'ms'}b.insertBefore(c,b.lastChild)})});
 var K=$('key');K.textContent='';Object.keys(KN).forEach(function(k){if(items.some(function(x){return x.k===k})){var s=el('span');s.append(el('i','k-'+k),KN[k]);K.append(s)}})}
function sum(s){var g={m:'monthly',q:'quarterly',y:'yearly',n:'not registered'}[s.g],x=[s.t==='corp'?'Corporation, '+M[s.ye-1]+' year-end':'Self-employed','GST/HST '+g];if(s.pay)x.push('employees');if(s.sub)x.push('subcontractors');if(s.div)x.push('dividends');if(s.law)x.push('trust account');if(s.nr)x.push('non-residents');return x.join(', ')}
function slide(){document.querySelectorAll('.sg').forEach(function(g){var r=[].slice.call(g.querySelectorAll('input')),i=r.findIndex(function(x){return x.checked}),p=g.querySelector('i');if(!p){p=el('i');g.prepend(p)}p.style.width='calc((100% - 6px)/'+r.length+')';p.style.transform='translateX('+i*100+'%)'})}
function upd(first){var s=state();$('fye').hidden=s.t==='self';items=calc(s);slide();board(first===true);list();$('ss').textContent=sum(s);slip()}
M.forEach(function(m,i){$('ye').add(new Option(m,i+1,i===11,i===11));var b=el('button');b.type='button';b.append(el('em','',m.slice(0,3)));b.onclick=function(){sel=!all&&sel===i?null:i;all=false;list()};$('cols').append(b)});
[].forEach.call($('ck').children,function(l){l.insertAdjacentHTML('beforeend','<svg viewBox="0 0 13 12" aria-hidden="true"><path d="M1.500 6.500l3.300 3.300L11.500 2.500"/></svg>')});
F.addEventListener('change',upd);$('all').onclick=function(){all=!all;sel=null;list()};
$('chg').onclick=function(){var o=F.classList.toggle('open');this.setAttribute('aria-expanded',o);this.querySelector('u').textContent=o?'Done':'Change'};
$('ics').onclick=function(){var z=function(d){return iso(d).replace(/-/g,'')},o=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pinnacle Consultant//Tax dates//EN'];
 items.forEach(function(x,i){var e=new Date(x.d);e.setUTCDate(e.getUTCDate()+1);o.push('BEGIN:VEVENT','UID:'+z(x.d)+'-'+i+'@pinnacleconsultant.ca','DTSTAMP:'+Y+'0102T000000Z','DTSTART;VALUE=DATE:'+z(x.d),'DTEND;VALUE=DATE:'+z(e),'SUMMARY:Due: '+x.t,'DESCRIPTION:'+x.n.replace(/,/g,'\\,'),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+x.t,'TRIGGER:-P7D','END:VALARM','END:VEVENT')});o.push('END:VCALENDAR','');
 var a=el('a');a.href=URL.createObjectURL(new Blob([o.join('\r\n')],{type:'text/calendar'}));a.download='tax-dates-'+Y+'.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},9e3);L24.toast('Calendar file saved. Open it to add '+items.length+' dates, each with a reminder a week before.')};
/* engraved summit: fine stacked lines, like the security print on a cheque */
function eng(){var W=innerWidth,H=$('eng').parentNode.clientHeight,m=W<860,c=m?.84:.77,N=m?26:44,o='',n=m?190:440,k,x;
 var P=m?[[c,.17,1],[c-.24,.13,.42],[c+.2,.12,.5]]:[[c,.1,1],[c-.135,.075,.56],[c-.25,.08,.27],[c+.115,.07,.66],[c+.225,.08,.4]];
 for(k=0;k<=N;k++){var t=k/N,p='';for(x=0;x<=n;x++){var u=x/n,s=0;P.forEach(function(q){var d=(u-q[0])/q[1];s=Math.max(s,q[2]*Math.exp(-Math.pow(d*d+.012,.62)*1.25)*1.06)});
  var r=Math.abs(((u*23+t*1.1)%1)-.5)+.55*Math.abs(((u*57-t*1.7+9)%1)-.5)+.3*Math.abs(((u*121+t*2)%1)-.5)-.46,y=1.01-t*((m?.37:.78)*s+.05)+r*.075*s*t;p+=(x?'L':'M')+(u*W).toFixed(1)+' '+(y*H).toFixed(1)}
  o+='<path d="'+p+'" stroke="url(#eg)" opacity="'+(.22+.68*t*t).toFixed(2)+'"/>'}
 $('eng').setAttribute('viewBox','0 0 '+W+' '+H);$('eng').innerHTML='<defs><linearGradient id="eg" gradientUnits="userSpaceOnUse" x1="0" x2="'+W+'" y1="0" y2="0"><stop offset="'+(m?.3:.4)+'" stop-color="#bfe3d8" stop-opacity="0"/><stop offset="'+(c-.09)+'" stop-color="#bfe3d8" stop-opacity=".7"/><stop offset="'+c+'" stop-color="#f6c559"/><stop offset="'+(c+.07)+'" stop-color="#bfe3d8" stop-opacity=".7"/><stop offset="1" stop-color="#bfe3d8" stop-opacity=".35"/></linearGradient></defs>'+o}
var lw=0;function size(){if(innerWidth!==lw){lw=innerWidth;eng()}}addEventListener('resize',size);size();if(document.fonts)document.fonts.ready.then(eng);
addEventListener('scroll',function(){$('top').classList.toggle('on',scrollY>30)},{passive:true});
/* sample papers */
var tick=function(d){return '<svg class="tk" style="--d:'+d+'s" aria-hidden="true"><use href="#tk"/></svg>'};
[['Stripe payout','4,218.40'],['Card sales','1,240.00'],['Rent','(2,800.00)'],['Internet','(96.05)']].forEach(function(r,i){$('rec').insertAdjacentHTML('beforeend','<tr><td>'+r[0]+'</td><td class="num">'+r[1]+'</td><td class="num">'+r[1]+'</td><td>'+tick(.25+i*.28)+'</td></tr>')});
['Xero or QuickBooks','Dokka','Hubdoc'].forEach(function(r,i){$('apps').insertAdjacentHTML('beforeend','<li>'+tick(.2+i*.25)+'<span>'+r+'</span><span>Included</span></li>')});
var so=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('see');so.unobserve(x.target)}})},{threshold:.45});document.querySelectorAll('[data-see]').forEach(function(x){so.observe(x)});
/* cash chart */
var CD=[41,38,46,44,52,49,58,63,59,70,76,84],cs=$('cs'),px=function(i){return i*600/11},py=function(v){return 176-(v-30)*2.9};
(function(){var d='M0 '+py(CD[0]);for(var i=1;i<12;i++){var a=px(i-1),b=px(i),c=(a+b)/2;d+='C'+c+' '+py(CD[i-1])+' '+c+' '+py(CD[i])+' '+b+' '+py(CD[i])}
 var g='';for(i=0;i<4;i++)g+='<path d="M0 '+(20+i*50)+'H600" stroke="#fff" stroke-opacity=".1" vector-effect="non-scaling-stroke"/>';
 cs.innerHTML='<defs><linearGradient id="cg" x2="0" y2="1"><stop stop-color="#efab1f" stop-opacity=".34"/><stop offset="1" stop-color="#efab1f" stop-opacity="0"/></linearGradient></defs>'+g+'<path d="'+d+'V190H0z" fill="url(#cg)"/><path d="'+d+'" fill="none" stroke="#f4b93c" stroke-width="2.5" vector-effect="non-scaling-stroke"/><path id="cx" stroke="#fff" stroke-opacity=".5" vector-effect="non-scaling-stroke"/><path id="cd" stroke="#fff" stroke-width="11" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'})();
function cash(i){var x=Math.min(597,Math.max(3,px(i)));$('cm').textContent='Cash in the bank, '+M[i];$('cv').textContent='$'+CD[i]+',000';$('cx').setAttribute('d','M'+x+' 0V190');$('cd').setAttribute('d','M'+x+' '+py(CD[i])+'h.01')}
cs.onpointermove=cs.onpointerdown=function(e){var r=cs.getBoundingClientRect();cash(Math.max(0,Math.min(11,Math.round((e.clientX-r.left)/r.width*11))))};cs.onpointerleave=function(){cash(11)};cash(11);
/* services */
function jump(id){$(id).scrollIntoView({behavior:RM.matches?'auto':'smooth'})}
$('s').add(new Option('Not sure yet'));document.querySelectorAll('[data-ask]').forEach(function(b){$('s').add(new Option(b.dataset.ask));b.onclick=function(){$('s').value=b.dataset.ask;slip();jump('book')}});
/* industries: text, tool setup, accounts */
var IN=[['Construction','Holdbacks, job costing, change orders, progress billings and customer deposits all need their own treatment. Paying subcontractors usually adds a T5018 filing too.',{sub:1,pay:1},'Holdbacks receivable:Asset|Customer deposits:Liability|Progress billings:Revenue|Job costs:Expense'],
['Law firms','The Law Society of Ontario expects trust accounts to be reconciled every month. We keep the records current and can work from your office.',{law:1,pay:1},'Trust bank account:Asset|Client trust funds:Liability|Recoverable disbursements:Asset|Legal fees:Revenue'],
['Doctors and dentists','Paperwork takes time from patients. We handle the accounting and tax so you can keep seeing them.',{pay:1},'Patient billings:Revenue|Equipment:Asset|Associate fees:Expense|Clinic supplies:Expense'],
['Startups','Investors look at your books early. We set up clean records and controls that still work when you grow.',{pay:1},'Share capital:Equity|Deferred revenue:Liability|Software subscriptions:Expense|Development costs:Expense'],
['Real estate','Every purchase, sale and responsible person needs tracking before you can see what is really profitable.',{},'Properties:Asset|Mortgages payable:Liability|Rental income:Revenue|Property tax:Expense'],
['IT consulting','Tax rules for technology companies keep changing. We follow them so you can stay on client work.',{},'Unbilled work:Asset|Deferred revenue:Liability|Consulting fees:Revenue|Contractor fees:Expense'],
['Manufacturing','Inventory and the cost of goods sold have to match what is on the floor. We track both and look for gaps.',{pay:1},'Raw materials:Asset|Work in progress:Asset|Finished goods:Asset|Cost of goods sold:Expense'],
['Mortgage brokers','Commission income changes how you record revenue and plan for tax. We set clear rules for your books.',{},'Commission income:Revenue|Commissions receivable:Asset|Agent commissions:Expense|Licensing fees:Expense'],
['Call centres','High volumes of billings and small transactions have to be recorded correctly, every day.',{pay:1},'Client billings:Revenue|Accounts receivable:Asset|Wages:Expense|Phone and software:Expense'],
['Management companies','Continuous services make revenue and expenses harder to place in the right month. We sort out the timing.',{},'Management fees:Revenue|Accrued revenue:Asset|Accrued expenses:Liability|Shared wages:Expense']],ti=0,TB=$('tabs');
function mini(k){var a=calc({t:'corp',ye:12,g:'q',pay:!!k.pay,sub:!!k.sub,div:false,law:!!k.law,nr:false}),h=$('mini');h.textContent='';var q=el('p');q.append(el('span','','A typical tax year'),el('span','',dates(a.length)));h.append(q);M.forEach(function(m,i){var s=el('span');a.forEach(function(x){if(x.d.getUTCMonth()===i)s.append(el('i','k-'+x.k))});s.append(el('em','',m[0]));h.append(s)})}
function tab(i,f){ti=i;TB.querySelectorAll('button').forEach(function(b,k){b.setAttribute('aria-selected',String(k===i));b.tabIndex=k===i?0:-1;if(k===i&&f!==0){if(f)b.focus();if(TB.scrollWidth>TB.clientWidth)TB.scrollTo({left:b.offsetLeft-20,behavior:'smooth'})}});
 TB.querySelector('i').style.transform='translateY('+i*46+'px)';var p=$('pan'),v=IN[i],u=p.querySelector('ul');p.querySelector('h3').textContent=v[0];p.querySelector('.d').textContent=v[1];u.textContent='';v[3].split('|').forEach(function(a){a=a.split(':');var l=el('li','',a[0]);l.append(el('span','',a[1]));u.append(l)});p.setAttribute('aria-labelledby','tb'+i);mini(v[2],v[0]);
 if(f!==0)[].forEach.call(p.children,function(c){c.classList.remove('swap');void c.offsetWidth;c.classList.add('swap')})}
IN.forEach(function(v,i){var b=el('button','',v[0]);b.type='button';b.id='tb'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls','pan');b.onclick=function(){tab(i)};b.onkeydown=function(e){var d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();tab((i+d+IN.length)%IN.length,1)}};TB.append(b)});tab(0,0);
$('pan').querySelector('button').onclick=function(){var k=IN[ti][2];F.t.value='corp';['pay','sub','div','law','nr'].forEach(function(n){F[n].checked=!!k[n]});F.g.value='q';$('ye').value=12;sel=null;all=false;upd();jump('year')};
/* booking: the slip fills in as you answer */
function opt(id,a,d){a.forEach(function(t,i){var l=el('label'),r=el('input');r.type='radio';r.name=id;r.value=t;r.checked=i===d;l.append(r,el('span','',t));$(id).append(l)})}
opt('sw',['QuickBooks','Xero','Spreadsheet','Shoebox of receipts','Something else'],-1);opt('bh',['Yes','A few months behind','A year or more behind'],-1);opt('tm',['Any time','Morning','Afternoon','Evening'],0);
function rows(){var v=new FormData($('f')),n=$('n').value.trim(),c=$('c').value.trim(),b=v.get('bh');return[['From',[n,c].filter(Boolean).join(', ')],['Contact',$('p').value.trim()],['Call',v.get('tm')],['Needs',$('s').value],['Books',[v.get('sw'),b&&(b==='Yes'?'up to date':b.toLowerCase())].filter(Boolean).join(', ')],['Setup',sum(state())]]}
function put(h){h.textContent='';rows().forEach(function(r){var p=el('p');p.append(el('span','',r[0]),el('span',r[1]?'':'nil',r[1]||'Not answered yet'));h.append(p)})}
function slip(){put($('slip'));$('sn').textContent=items.length}
function bad(i,e,b){$(i).setAttribute('aria-invalid',String(b));$(e).hidden=!b;return b}
$('f').addEventListener('input',function(e){slip();if(e.target.id==='n')bad('n','e1',false);if(e.target.id==='p')bad('p','e2',false)});$('f').addEventListener('change',slip);
$('f').onsubmit=function(e){e.preventDefault();var p=$('p').value.trim(),a=bad('n','e1',!$('n').value.trim()),b=bad('p','e2',!(/\S+@\S+\.\S+/.test(p)||p.replace(/\D/g,'').length>=10));if(a||b){$(a?'n':'p').focus();return}
 var h=$('lead');put(h);var q=el('p'),nx=items.filter(function(x){return iso(x.d)>=today()})[0];if(nx){q.append(el('span','','Next due'),el('span','',fm(nx.d)+', '+nx.t));h.append(q)}var t=el('p','tot');t.append(el('span','','Tax dates attached'),el('span','dbl',items.length));h.append(t);
 $('f').hidden=true;$('done').hidden=false;$('done').focus({preventScroll:true});$('done').scrollIntoView({block:'center',behavior:RM.matches?'auto':'smooth'})};
$('again').onclick=function(){$('done').hidden=true;$('f').hidden=false;$('n').focus()};
/* owner panel */
var bar=document.querySelector('.l24-bar'),g=el('button','gain','What you gain'),o=$('own');g.type='button';bar.insertBefore(g,bar.querySelector('.l24-keep'));
g.onclick=function(){o.showModal();o.scrollTop=0};o.querySelector('.x').onclick=function(){o.close()};o.onclick=function(e){if(e.target===o)o.close()};
[1,2,3,5,10].forEach(function(n){$('k1').add(new Option(n,n,n===3,n===3))});[200,300,500,800,1200].forEach(function(n){$('k2').add(new Option('$'+n.toLocaleString('en-CA'),n,n===300,n===300))});
function k(){$('k3').textContent='$'+($('k1').value*$('k2').value*12).toLocaleString('en-CA')}$('k1').onchange=$('k2').onchange=k;k();
/* keep floating buttons away from the tool and form on phones */
var vis={},io=new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target.id]=e.isIntersecting});document.body.classList.toggle('busy',!!(vis.year||vis.book))},{rootMargin:'-20% 0px -20% 0px'});io.observe($('year'));io.observe($('book'));
upd(true);
})();
