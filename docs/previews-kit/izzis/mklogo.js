const g=JSON.parse(require('fs').readFileSync(__dirname+'/glyphs.json'));
// baseline y=0, italic slant via skewX(-13)
const k='transform="skewX(-13)"';
exports.body=(a,b)=>`<g fill="${a}"><g ${k}><path d="M-40-930h260V-10q0 30-30 30H-10q-30 0-30-30z"/></g>
<g stroke="${a}" stroke-width="22" stroke-linejoin="round"><path transform="translate(500 0)" d="${g.z}"/><path transform="translate(1490 0)" d="${g.z}"/></g>
<g ${k}><rect x="2590" y="-960" width="350" height="985" rx="175"/><rect x="2727" y="0" width="76" height="400" rx="38"/></g>
<path stroke="${a}" stroke-width="26" transform="translate(3080 -330) scale(.6)" d="${g['’']}"/><path stroke="${a}" stroke-width="16" transform="translate(3130 0)" d="${g.s}"/></g>
<g fill="${b}"><circle cx="372" cy="-1225" r="200"/><circle cx="3050" cy="-1225" r="200"/></g>`;
exports.vb='-90 -1480 4210 1920';
if(require.main===module){
const s=(bg,a,b)=>`<div style="background:${bg};padding:40px;display:inline-block"><svg width="560" viewBox="${exports.vb}">${exports.body(a,b)}</svg><br><svg width="120" viewBox="${exports.vb}">${exports.body(a,b)}</svg></div>`;
require('fs').writeFileSync('logo.html','<body style="margin:0">'+s('#F5537F','#FFF4E4','#2A0D12')+s('#FFF4E4','#E22F63','#2A0D12')+s('#2A0D12','#FFF4E4','#F5537F'));
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1940,height:480}});await p.goto('file://'+__dirname+'/logo.html');await p.screenshot({path:'logo.png'});await b.close()})()}
