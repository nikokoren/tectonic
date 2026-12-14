// node trials/units.mjs > docs/units.tsv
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
const {world,evidence}=atlas.manifest.futureCaptions;
const pool=[...atlas.stories,...Object.values(world),...evidence];
const seen=new Set();
let edited=0,over=0,count=0;
console.log('Source\tUnits\tTitle length\tBody length\tTitle\tBody');
function check(source,story){
  const key=JSON.stringify([story.title,story.body]);
  if(seen.has(key)) return;
  seen.add(key);
  const metric=format(story,'metric'), imperial=format(story,'imperial');
  assert.deepEqual(metric,format(story));
  const changed=metric.body!==imperial.body;
  if(changed)edited++;
  for(const [system,{title,body}] of Object.entries({metric,imperial})){
    count++;
    const text=title+' '+body;
    assert.doesNotMatch(text,/undefined|NaN|\[|about about|roughly about|within about/);
    if(system==='imperial')assert.doesNotMatch(text,/\bkm\b|\b\w*metres?\b/i);
    else assert.doesNotMatch(text,/\bmiles?\b|\bfeet\b|\binch(es)?\b/i);
    if(title.length>28||body.length>140){
      over++;
      if(changed)assert.fail(text+' '+title.length+' '+body.length);
    }
    console.log([source,system,title.length,body.length,title,body].join('\t'));
  }
}
for(const story of pool)check('pool',story);
console.error({pool:pool.length,edited,over});
for(const [name,lat,lon] of [['Munich',48.1374,11.5755],['Portland',45.52,-122.68],['Reston',38.9586,-77.357],['Central Pacific',0,-140],['Graz',47.07,15.44],['Rome',41.9,12.5],['Quito',-0.18,-78.47]]){
  const routes=[false,true].map(f=>atlas.journey(lat,lon,f,name));
  const cached={...atlas,journey:(_,__,future)=>routes[+future]};
  for(const route of routes)for(const step of route.steps)check(name,step.caption);
  const cycle=2*(routes[0].steps.length+routes[1].steps.length-2);
  for(let day=0;day<=cycle;day++)check(name,frame(cached,lat,lon,'continuous',name,day).stop.caption);
}
console.error({distinct:seen.size,count,edited,over});
