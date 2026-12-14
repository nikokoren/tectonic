// node trials/future.mjs > docs/future.tsv
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const window={},src='https://tectonic-time-machine.pages.dev/atlas/v1/render-v2.js';
runInNewContext(read('public/atlas/v1/render-v2.js'),{window,URL,document:{currentScript:{src}}});
const {atlas}=window.tectonicAtlasV2;
const code=read('src/shared.liquid');
const format=runInNewContext('('+code.slice(code.indexOf('function displayCaption('),code.indexOf('function interval('))+')');
const frame=runInNewContext('('+code.slice(code.indexOf('function journeyFrame('),code.indexOf('function texture('))+')');
// Expose the complete base rotation without per-installation encounters.
const base=atlas.journey(48.1374,11.5755,true,'Munich');
const plain={...base,steps:base.steps.map(s=>s.caption.endpoint?s:{...s,caption:{id:'position'}})};
const empty={steps:[plain.steps[0]]};
const generic={...atlas,journey:(_,__,future)=>future?plain:empty};
const all=new Set();
console.log('Million years ahead\tVisit\tTitle\tMetric body\tImperial body');
for(let i=1;i<=50;i++){
  const days=i===50?[50,150,250]:[i,100-i,100+i];
  for(const [index,day] of days.entries()){
    const {stop}=frame(generic,48.1374,11.5755,'continuous','Munich',day);
    assert.equal(stop.age,i*5);
    const {title,body}=format(stop.caption,'metric');
    const imperial=format(stop.caption,'imperial');
    assert.ok(!all.has(body),title);
    all.add(body);
    console.log([stop.age,index+1,title,body,imperial.body].join('\t'));
  }
}
assert.equal(all.size,150);
const oneWay=new Set();
for(const [lat,lon] of [[48.1374,11.5755],[45.52,-122.68],[38.9586,-77.357],[-0.18,-78.47],[47.07,15.44],[-33.87,151.21]]){
  const past=atlas.journey(lat,lon,false),ahead=atlas.journey(lat,lon,true);
  const cached={...atlas,journey:(_,__,future)=>future?ahead:past};
  const get=(mode,d)=>frame(cached,lat,lon,mode,'',d).stop.caption;
  for(let i=1;i<ahead.steps.length-1;i++){
    const c=get('future',i),raw=ahead.steps[i].caption;
    assert.equal(c.body,get('continuous',2*(past.steps.length-1)+i).body);
    if(['neighbour','equator','nearHome','modernLatitude','modernLandmark'].includes(raw.id))assert.equal(c.body,raw.body);
    oneWay.add(c.body);
  }
  assert.ok(get('future',999).endpoint);
}
assert.ok(oneWay.size>100,'One-way future journeys should vary by location');
console.error(all.size,'distinct future captions and',oneWay.size,'one-way bodies across six routes');
