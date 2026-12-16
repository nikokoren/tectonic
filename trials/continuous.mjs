import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const window = {};
const src = 'https://tectonic-time-machine.pages.dev/atlas/v1/render-v2.js';
runInNewContext(read('public/atlas/v1/render-v2.js'),{window,URL,document:{currentScript:{src}}});
const {atlas} = window.tectonicAtlasV2;
const template = read('src/shared.liquid');
assert.ok(Buffer.byteLength(template.replace(/\r?\n/g,'\r\n'))<99000,'Keep Shared below 99,000 bytes including CRLF');
new Function(template.split('<script>')[1].split('</script>')[0]);
const frame = runInNewContext('('+template.slice(template.indexOf('function journeyFrame('),template.indexOf('function texture('))+')');
function simulate(lat,lon) {
  const routes=[false,true].map(future=>atlas.journey(lat,lon,future));
  const cached={...atlas,journey:(_lat,_lon,future)=>routes[Number(future)]};
  return (day,mode='continuous')=>frame(cached,lat,lon,mode,'',day);
}
const munich=simulate(48.1374,11.5755);
for(const [day,age,future] of [[0,0,false],[108,540,false],[109,535,false],[216,0,true],[217,5,true],[266,250,true],[267,245,true],[316,0,false],[317,5,false]]) {
  assert.equal(munich(day).stop.age,age);
  assert.equal(munich(day).future,future);
}
for(let day=0;day<632;day++) {
  const current=munich(day);
  assert.equal(Math.abs(munich(day+1).index-current.index),1);
  assert.ok(current.stop.caption.body && !current.stop.caption.body.includes('recipe settings'));
  assert.equal(current.stop.age,munich(day+316).stop.age);
}
assert.ok([13,203,329].some(day=>munich(day).stop.caption.title==='The dinosaurs that survived'));
for(const days of [[0,216,316,532],[10,206,326,522]]) {
  const bodies=days.map(d=>munich(d).stop.caption.body);
  assert.equal(new Set(bodies.slice(0,3)).size,3);
  assert.equal(bodies[0],bodies[3]);
}
for(const mode of ['past','future']) assert.ok(munich(999,mode).stop.caption.endpoint);
const portland=simulate(45.52,-122.68);
assert.deepEqual([10,11,12].map(i=>portland(i).stop.age),[50,54,50]);
assert.ok(portland(11).stop.caption.body.includes('Oregon'));
assert.equal(portland(122).stop.age,0);
assert.ok(simulate(0,-140)(999).stop.caption.endpoint);
for(const futureOnly of [true,false]) {
  const one={...atlas,journey:(lat,lon,future)=>atlas.journey(...(future===futureOnly?[48,11]:[0,-140]),future)};
  const period=futureOnly?100:216;
  for(const day of [0,1,period-1,period,period+1]) {
    const current=frame(one,48,11,'continuous','',day);
    assert.equal(current.future,futureOnly);
    assert.equal(current.index,day%period===0?0:1);
  }
}
console.log('Continuous journey and one-way checks passed');

const back='We’ve traveled back to', forward='We’ve traveled forward to';
for(const [run,period] of [[munich,316],[portland,122]]) {
  for(const mode of ['continuous','past','future']) {
    let previous=0, expected='';
    for(let d=0;d<=2*period;d++) {
      const current=run(d,mode);
      const signed=current.stop.age*(current.future?1:-1);
      if(signed!==previous) expected=signed>previous?forward:back;
      assert.equal(current.phase,expected,mode+' day '+d);
      previous=signed;
    }
  }
}
assert.equal(simulate(0,-140)(999).phase,'');
console.log('Arrival labels passed for both cycles and held endpoints');
assert.equal(new Set([11,133,255].map(day=>portland(day).stop.caption.body)).size,3);
for(const future of [false,true]){
  const route=atlas.journey(48.1374,11.5755,future);
  const steps=route.steps.map(s=>s.caption.endpoint?s:{...s,caption:{id:'position'}});
  const plain={...atlas,journey:()=>({...route,steps})};
  const n=steps.length-1;
  assert.equal(n,future?50:108);
  for(let i=1;i<=n;i++){
    const days=i===n?[i,5*n,9*n,13*n]:[i,2*n-i,4*n+i,6*n-i];
    const bodies=days.map(d=>frame(plain,48,11,'continuous','',d+(future?2*n:0)).stop.caption.body);
    assert.equal(new Set(bodies.slice(0,3)).size,3);
    assert.equal(bodies[0],bodies[3]);
  }
}
console.log('Three distinct base stories at each of 158 dates, including turnarounds');
