const fs=require('fs'),menu=require('./menu.js'),l=require('./mklogo.js');
const SLUG='v8ncke-izzis-bubble-tea',BASE='/p/'+SLUG,repo=require('path').join(__dirname,'../../../');
const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;'),q=s=>e(s).replace(/’/g,'<span class="q">’</span>'),money=x=>'$'+x;
const look={},name={};menu.forEach(c=>c.items.forEach(i=>{name[i[0]]=i[1];if(c.kind!=='side')look[i[0]]=i[6]}));
const logoIn=l.body('A','B').replace(/fill="A"/g,'class="a"').replace(/stroke="A"/g,'').replace(/ stroke-width="\d+"/g,'').replace(/<g fill="B">(.*?)<\/g>/s,(m,x)=>x.replace(/<circle/g,'<circle class="b"'));
// keep the hairline weight: stroke in currentFill via CSS var
const logo=`<svg viewBox="${l.vb}" aria-hidden="true">${l.body('A','B').replace(/fill="A"/g,'class="a"').replace(/stroke="A"/g,'class="s"').replace(/<g fill="B">([\s\S]*?)<\/g>/,(m,x)=>x.replace(/<circle/g,'<circle class="b"'))}</svg>`;
const price=i=>i[2]?`<span class="pr">${money(i[2])}${i[3]?`<small>large ${money(i[3])}</small>`:''}</span>`:`<span class="pr">Price on the order page</span>`;
const dot={};menu.forEach(c=>c.items.forEach(i=>dot[i[0]]=i[6]?.a||'#D9862B'));
const SC={kimcheesy:['#fb9b19','#2A0D12'],kdog:['#ef5772','#2A0D12'],flamin:['#f9cf56','#2A0D12'],garlicky:['#ffa273','#2A0D12'],garpar:['#96ad45','#1d0b0e'],tenders:['#127976','#FFF4E4'],pierogi:['#b296e1','#2A0D12'],mac:['#9a1335','#FFF4E4'],rolls:['#31120d','#FFF4E4'],fries:['#76c3dd','#2A0D12']};
const course=c=>c.kind==='side'?`
<section class="pull" aria-label="Cheese pull"><div><div class="half" role="img" aria-label="A corndog pulled apart with long strings of melted mozzarella"></div><h2 class="d">Listen for the crunch</h2></div></section>
<section class="sides" id="${c.id}"><div class="sh"><div><h3 class="d">${c.title}</h3><p>${c.intro}</p></div><div class="ar"><button id="prev" aria-label="Previous"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M15 4 7 12l8 8"/></svg></button><button id="next" aria-label="Next"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m9 4 8 8-8 8"/></svg></button></div></div>
<ul class="rail" tabindex="0" aria-label="Fries and friends, scroll sideways">${c.items.map(i=>`<li class="sd" id="i-${i[0]}" style="--c:${SC[i[0]][0]};--t:${SC[i[0]][1]}"><figure><img src="${BASE}/img/s-${i[0]}.webp" alt="${e(i[1])}" width="760" height="943" loading="lazy" draggable="false"></figure><div><h4 class="d">${q(i[1])}</h4>${price(i)}<p>${e(i[4])}</p></div></li>`).join('')}</ul></section>`:`
<section class="course up" id="${c.id}" data-kind="${c.kind}"><div><header class="ch"><h3 class="d">${c.title}</h3><p>${c.intro}</p></header><ul>${c.items.map(i=>`<li class="it" id="i-${i[0]}" data-id="${i[0]}" data-room="${i[7]}"><h4><span class="n d">${q(i[1])}</span>${price(i)}</h4><p>${e(i[4])}</p><button class="gw" data-go="${i[5]}" style="--c:${dot[i[5]]}"><i></i>Goes with<span>${e(name[i[5]])}</span></button></li>`).join('')}</ul></div></section>`;
const picks=[['brownsugar',null],['taro','#FFAA2B'],['matcha','#FF9DB8'],['mangomilk','#5B3BB0','lt'],['strawmilk','#9E1240','lt']].map(([id,room,lt])=>({id,name:name[id],room,lt:!!lt}));
const pickC={brownsugar:'#7a3213',taro:'#A184DE',matcha:'#8FAE57',mangomilk:'#FF9B1F',strawmilk:'#F593B1'};
const ORDER='https://izzispeterborough.square.site/',MAPS='https://maps.google.com/?cid=14038439455466656153';
const H5=`<svg viewBox="0 0 190 34" aria-hidden="true">${[0,1,2,3,4].map(i=>`<path transform="translate(${i*39+17} 17) scale(.31)" d="M0 50C-16 34-54 12-54-18C-54-40-38-52-23-52C-12-52-4-46 0-37C4-46 12-52 23-52C38-52 54-40 54-18C54 12 16 34 0 50Z"/>`).join('')}</svg>`;
const pic=(...a)=>`<span class="pic" aria-hidden="true">${a.map(x=>`<img src="${BASE}/img/r-${x}.webp" alt="" height="460" loading="lazy">`).join('')}</span>`;
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const layer=fs.readFileSync(repo+'docs/previews-kit/l24-layer.html','utf8');
const cfg={name:"Izzi's Bubble Tea + Corndogs",phone:'(705) 741-2990',tel:'+17057412990',address:'1135 Lansdowne St W, Unit 21, Peterborough',maps:MAPS,book:ORDER,bookName:'online ordering',added:'your full menu, prices, hours and Google reviews',
noteOpen:"This is a whole new look for Izzi's",noteRest:"with a new logo, new colours and your real menu poured in. Scroll slowly and watch the cup.",
checklist:['A new logo: one i is a straw, the other is a corndog','A 3D cup that pours and refills for 33 drinks','A corndog that changes its coating, all eight of them','51 menu items from your order page','Works on every phone'],
swatches:[{name:'Guava',dot:'#F5537F',vars:{'--accent':'#F5537F'}},{name:'Mango',dot:'#F98A1C',vars:{'--accent':'#F98A1C'}},{name:'Matcha',dot:'#93B04C',vars:{'--accent':'#93B04C'}},{name:'Taro',dot:'#A98BE6',vars:{'--accent':'#A98BE6'}}]};
let html=`<!doctype html><html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow">
<title>Izzi’s Bubble Tea + Corndogs, Peterborough</title><meta name="description" content="Bubble tea and Korean corndogs at 1135 Lansdowne St W, Peterborough. See the full menu and order for pickup."><meta name="theme-color" content="#F5537F">
<link rel="icon" type="image/svg+xml" href="${BASE}/img/icon.svg"><link rel="preload" as="font" type="font/woff2" crossorigin href="${BASE}/fonts/bodoni-i.woff2"><link rel="modulepreload" href="${BASE}/izzis.js">
<style>${fs.readFileSync(__dirname+'/style.css','utf8').replaceAll('BASE',BASE)}.logo .s{fill:inherit;stroke:var(--milk);transition:stroke .6s}.logo .a .s{fill:inherit}body.ink .head .logo .s{stroke:var(--syrup)}</style></head><body>
<a class="skip" href="#milk">Skip to the menu</a>
<header class="head"><div><a class="logo" href="#top" aria-label="Izzi’s, back to top">${logo}</a><nav aria-label="Main"><a href="#milk">Bubble tea</a><a href="#corndogs">Corndogs</a><a href="#visit">Visit</a><a class="btn sm" href="${ORDER}" target="_blank" rel="noopener">Order now</a></nav></div></header>
<canvas id="gl" aria-hidden="true"></canvas>
<main id="top">
<section class="hero"><div class="pin back"><h1 class="d"><span class="l"><span>One sip and</span></span><span class="l"><span>you<span class="q">’</span>ve left</span></span><span class="l"><span>the planet</span></span></h1></div><div class="pin front">
<div class="hfoot"><div><p data-l24-edit="Tagline">Bubble tea and Korean corndogs in Peterborough.</p><div class="acts"><a class="btn" href="${ORDER}" target="_blank" rel="noopener">Order for pickup</a><a class="btn line" href="#milk">See the menu</a></div></div>
<div class="tap"><div><span>In the cup</span><b class="d" id="pname" aria-live="polite">Brown Sugar Rush</b></div><div class="pick" role="group" aria-label="Change the drink in the cup">${picks.map((p,i)=>`<button data-id="${p.id}" aria-pressed="${!i}" aria-label="${e(p.name)}" style="--c:${pickC[p.id]}"><i></i></button>`).join('')}</div></div></div>
<div class="say"><p class="d">It smacks your lips</p><p class="d">It bursts</p><p class="d p2">Then the pearls roll in, and for a minute you live in another galaxy</p></div></div></section>
<section class="menu"><div class="mh up"><h2 class="d">The menu</h2><p>Fifty-one things worth crossing town for. Scroll, and the cup refills with whatever you’re reading. Fuzion Teas, SpecialTeas, Creme Cloud, desserts and toppings are on the <a href="${ORDER}" target="_blank" rel="noopener">order page</a>.</p></div>
<nav class="tabs" aria-label="Menu sections">${menu.map(c=>`<a href="#${c.id}">${c.title}</a>`).join('')}</nav>
${menu.map(course).join('')}</section>
<section class="fans"><div class="fh"><h2 class="d say2">Peterborough has been talking</h2><div class="score"><b class="d">4.7</b><span class="hs" role="img" aria-label="4.7 out of 5">${H5}${H5}</span>out of 5, from 234 Google reviews</div></div><ul class="bubs">
<li class="bub" style="--c:#FFF4E4;--r:-2deg">${pic('potato','matcha')}<blockquote>“The kids loved the <b class="d">potato corn/cheese dog!</b> My matcha and strawberry banana bubble tea was refreshing in this heat!”</blockquote><cite>Samantha T., Google review</cite></li>
<li class="bub" style="--c:#C5DB8A;--r:1.6deg">${pic('honeydew','original')}<blockquote>“I just got a classic Izzi’s corn dog with garlic aioli, and a honeydew drink with lychee jelly (would recommend this btw it’s <b class="d">VERY good).”</b></blockquote><cite>H. C., Google review</cite></li>
<li class="bub" style="--c:#C6AEF2;--r:-1.2deg">${pic('strawmilk','brownsugar')}<blockquote><b class="d">“Such a chill place</b> to hang out and enjoy excellent food and drinks with friends!! … So many options and ways to get creative!!!!”</blockquote><cite>Madeline C., Google review</cite></li></ul></section>
<section class="visit" id="visit"><picture><source media="(max-width:760px)" srcset="${BASE}/img/b-kit-s.webp"><img class="kit" src="${BASE}/img/b-kit.webp" alt="Izzi’s cup, corndog sleeve and paper bag with the new logo" loading="lazy" width="1600" height="893"></picture>
<div class="vg"><div><h2 class="d">Land here</h2><p class="big">Order online for pickup between 11:00 a.m. and 8:44 p.m., or walk in and point at something pink.</p><a class="btn" href="${ORDER}" target="_blank" rel="noopener">Order for pickup</a>
<p class="also">Delivery<br><a href="https://www.ubereats.com/ca/store/izzis-bubble-tea-%2B-corndogs/OVC-_9dqTvmBnAEwJzAyUw" target="_blank" rel="noopener">Uber Eats</a><a href="https://www.doordash.com/store/izzis-bubble-tea-peterborough-26337915/" target="_blank" rel="noopener">DoorDash</a><a href="https://www.skipthedishes.com/izzi-s-bubble-tea-corndogs" target="_blank" rel="noopener">SkipTheDishes</a></p></div>
<div><p class="now d" id="now">Open daily from 11 a.m.</p><table id="hrs">${days.map((d,i)=>`<tr data-d="${(i+1)%7}"><td>${d}</td><td>11 a.m. to ${i===4||i===5?'11':'9'} p.m.</td></tr>`).join('')}</table>
<p class="addr">1135 Lansdowne St W, Unit 21<br>Peterborough, ON K9J 7M2<br><a href="${MAPS}" target="_blank" rel="noopener">Get directions</a><br><a href="tel:+17057412990">(705) 741-2990</a></p></div></div></section>
</main><footer><p class="d">Have a TEAtasic day</p><div class="logo">${logo}</div><p>Menu names and prices are from Izzi’s online ordering page on December 24, 2026. Food, cup and packaging pictures are illustrations of the new look. We’ll use your own photos.</p></footer>
<script>window.IZ=${JSON.stringify({base:BASE,look,pick:picks})}</script><script type="module" src="${BASE}/izzis.js"></script>
<script>window.L24CFG=${JSON.stringify(cfg)};</script>
${layer}</body></html>`;
const out=repo+'public/p/'+SLUG;fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'/img/icon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#F5537F"/><circle cx="37" cy="15" r="8.5" fill="#2A0D12"/><path d="M27 27h12l-7 30H20z" fill="#FFF4E4"/></svg>');
fs.writeFileSync(repo+'src/previews/sites/'+SLUG+'.html',html);
require('esbuild').buildSync({entryPoints:[__dirname+'/page.js'],bundle:true,minify:true,format:'esm',outfile:out+'/izzis.js'});
{const f=out+'/izzis.js',v=require('crypto').createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0,8);html=html.replaceAll('/izzis.js"','/izzis.js?v='+v+'"');fs.writeFileSync(repo+"src/previews/sites/"+SLUG+".html",html)}
console.log(html.length,fs.statSync(out+'/izzis.js').size);
