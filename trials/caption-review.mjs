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
  const routes = sites.map(([,lat,lon]) => atlas.journey(lat,lon,future));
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
    assert.equal(routes[0].steps.find(s=>s.age===5).caption.id,'position');
  }
  assert.equal(routes[2].steps.length,1);
}
const neighbours = atlas.journey(44.64269,-63.57688).steps.filter(s=>s.caption.id==='neighbour');
assert.ok(neighbours.some(s=>s.caption.title.includes('Casablanca')));
console.log(lines.join('\n'));
