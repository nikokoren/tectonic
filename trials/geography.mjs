// node trials/geography.mjs --write
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const window={},src='https://tectonic-time-machine.pages.dev/atlas/v1/render-v2.js';
runInNewContext(read('public/atlas/v1/render-v2.js'),{window,URL,document:{currentScript:{src}}});
const {atlas}=window.tectonicAtlasV2;
import {writeFileSync} from 'node:fs';
const rad=Math.PI/180;
const distance=(a,b)=>12742*Math.asin(Math.min(1,Math.hypot(Math.sin(rad*(a.lat-b.lat)/2),
  Math.sqrt(Math.cos(rad*a.lat)*Math.cos(rad*b.lat))*Math.sin(rad*(a.lon-b.lon)/2))));
const file='src/shared.liquid',s=read(file);
const extras=JSON.parse(s.split('const extras=')[1].split(';\n')[0]);
const records={},used=new Set();
for(const future of [false,true]){
  const cities=atlas.manifest.referenceCities.map(([name,lat,lon])=>({name,lat,lon,
    path:new Map(atlas.journey(lat,lon,future).steps.map(p=>[p.age,p]))}));
  const recent=[];
  for(let age=5;age<=(future?250:540);age+=5){
    if(!future && (extras[age]?.length||0)+atlas.stories.filter(s=>s.age===age).length>=3)continue;
    const visible=cities.filter(c=>c.path.has(age)),options=[];
    for(const a of visible)for(const b of visible){
      if(a===b)continue;
      const x=a.path.get(age),y=b.path.get(age);
      const add=(kind,key,score,...numbers)=>{
        if(used.has(key))return;
        if(recent.slice(-4).some(v=>v.includes(a.name)||v.includes(b.name)))score*=0.15;
        if(recent.slice(-2).some(v=>v[0]===kind))score*=0.2;
        options.push({score,key,item:[kind,a.name,b.name,...numbers]});
      };
      const d=distance(a,b),gap=distance(x,y),diff=gap-d;
      const round=n=>100*Math.round(n/100);
      if(Math.abs(diff)>250)add(diff>0?'far':'near',[a.name,b.name].sort().join('/'),Math.abs(diff)/Math.max(1200,d,gap)+Math.abs(diff)/18000,round(d),round(gap));
      if(Math.abs(x.lat-b.lat)<1.5 && Math.abs(a.lat-b.lat)>8)
        add('match',a.name+'='+b.name,Math.abs(a.lat-b.lat)/65+0.38,Math.round(x.lat),Math.round(b.lat));
      if(a.lat-b.lat>7 && y.lat-x.lat>7)
        add('swap',a.name+'>'+b.name,Math.min(a.lat-b.lat,y.lat-x.lat)/55+0.52,Math.round(x.lat),Math.round(y.lat));
      if(Math.abs(x.lat-y.lat)<1 && Math.abs(a.lat-b.lat)>10 && gap>2500)
        add('parallel',[a.name,b.name].sort().join('~'),Math.abs(a.lat-b.lat)/75+0.5,round(gap),Math.round(Math.abs(a.lat-b.lat)));
    }
    const best=options.sort((a,b)=>b.score-a.score)[0];
    assert.ok(best,age+' '+future);
    used.add(best.key); recent.push(best.item);records[future?-age:age]=best.item;
  }
}
// Preserve the ranked pair selection. Only ship comparisons for open slots.
const evidenceAges=JSON.parse(s.match(/const n=(\[[0-9,]+\]).indexOf\(stop.age\)/)[1]);
for(let age=5;age<=250;age+=5){
  const occupied=(extras[-age]?.length||0)+Number(!!atlas.manifest.futureCaptions.world[age])+Number(evidenceAges.includes(age));
  assert.ok([2,3].includes(occupied),String(age));
  if(occupied===3)delete records[-age];
}
assert.equal(Object.keys(records).length,115);
// Keep the names in the template so a remote atlas update cannot change the pairs.
const names=[...new Set(Object.values(records).flatMap(([,a,b])=>[a,b]))];
const compact=Object.fromEntries(Object.entries(records).map(([age,[kind,a,b,x,y]])=>
  [age,[kind,names.indexOf(a),names.indexOf(b),x,y]]));
const block='// BEGIN geography\n     const cities='+JSON.stringify(names)+';\n     const places='+JSON.stringify(compact).replaceAll('],"','],\n"')+';\n     // END geography';
const result=s.replace(/\/\/ BEGIN geography[\s\S]*?\/\/ END geography/,()=>block);
assert.ok(result.includes(block));
if(process.argv.includes('--write'))writeFileSync(file,result);
else assert.ok(s===result);
console.log(Object.values(records).reduce((r,[k])=>({...r,[k]:(r[k]||0)+1}),{}));
