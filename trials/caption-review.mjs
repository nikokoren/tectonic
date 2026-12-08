// Run from any directory. The table uses the same blocking bundle as TRMNL.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const window = {};
const src = 'https://tectonic-time-machine.pages.dev/atlas/v1/render-v2.js';
runInNewContext(readFileSync(new URL('../public/atlas/v1/render-v2.js',import.meta.url),'utf8'),
  {window, URL, document:{currentScript:{src}}});
const {atlas} = window.tectonicAtlasV2;
const sites = [['Munich',48.1374,11.575],['Portland',45.52,-122.68],['Central Pacific',0,-140]];
const lines = ['# Caption comparison','','Every stop from the shipped renderer. Central Pacific is 0° N, 140° W.',''];
for (const future of [false,true]) {
  const routes = sites.map(([name,lat,lon]) => atlas.journey(lat,lon,future,name));
  lines.push('## '+(future?'Future':'Past'),'','| Million years | Munich | Portland | Central Pacific |','|---:|---|---|---|');
  const ages = [...new Set(routes.flatMap(r=>r.steps.map(s=>s.age)))].sort((a,b)=>a-b);
  for (const age of ages) {
    const cells = routes.map(route=>{
      const stop=route.steps.find(s=>s.age===age);
      if (!stop) return '';
      const {title,body,id} = stop.caption;
      assert.ok(body && !/undefined|NaN|\{\w+\}|  kilometres/.test(body));
      if (id==='shoreChange') assert.ok(stop.map && Number.isFinite(stop.map.shore));
      if (future) assert.ok(!id.startsWith('science.'));
      return '**'+title+'** '+body;
    });
    lines.push('| '+[age,...cells].join(' | ')+' |');
  }
  lines.push('');
  if (!future) {
    assert.equal(routes[0].steps.find(s=>s.age===305).caption.id,'equator');
    assert.equal(routes[0].steps.find(s=>s.age===40).caption.id,'position');
    assert.equal(routes[1].steps.at(-1).caption.id,'endSiletzia');
  } else {
    assert.equal(routes[0].steps.find(s=>s.age===50).caption.id,'nearHome');
    for (const route of routes.slice(0,2)) {
      const captions=route.steps.map(p=>p.caption);
      assert.ok(captions.filter(c=>c.id.startsWith('world.')).length>=18);
      assert.equal(captions.filter(c=>c.id.startsWith('evidence.')).length,14);
      assert.ok(captions.filter(c=>c.id==='position').length<15);
      for (const c of captions.filter(c=>/^(evidence|world)\./.test(c.id))) assert.ok(c.sources.length);
    }
    const example=routes[0].steps.find(s=>s.age===50).caption.body;
    assert.ok(example.includes('Munich') && example.includes('Salzburg'));
    assert.ok(atlas.journey(48.1374,11.575,true,'   ').steps[10].caption.body.includes('your pin'));
  }
  assert.equal(routes[2].steps.length,1);
}
const neighbours = atlas.journey(44.64269,-63.57688).steps.filter(s=>s.caption.id==='neighbour');
assert.ok(neighbours.some(s=>s.caption.title.includes('Casablanca')));
console.log(lines.join('\n'));
