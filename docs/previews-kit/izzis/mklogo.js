// Izzi's own logo (the one on the store sign, cups and packaging), redrawn as outlines from the PNG on their Square page.
// logo.json: name = "izzi's", tag = "bubble tea + corndogs". Artboard 708 x 316.
const L=JSON.parse(require('fs').readFileSync(__dirname+'/logo.json'));
exports.vb='0 0 708 316';
exports.body=(a,b)=>`<path fill="${a}" d="${L.name}"/><path fill="${b}" fill-rule="evenodd" d="${L.tag}"/>`;
exports.colours={name:'#F493A5',tag:'#8A3C50'};
// the 1400 x 630 pictures the 3D cup wears
exports.cup=(a,b)=>`<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="630" viewBox="-14 -9 736 334" preserveAspectRatio="none">${exports.body(a,b)}</svg>`;
// tab icon: the first letter
exports.icon=()=>{const p=L.name.split('Z').filter(Boolean).map(s=>s+'Z'),x=s=>+s.match(/M([\d.]+)/)[1],i=p.sort((a,b)=>x(a)-x(b)).slice(0,2).join('');return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><title>Izzi’s</title><rect width="64" height="64" rx="15" fill="#F5537F"/><path fill="#FFF4E4" transform="translate(32 32) scale(.232) translate(-38.4 -98.5)" d="${i}"/></svg>`};
