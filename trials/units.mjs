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
const supplement=JSON.parse(code.split('// BEGIN past stops')[1].split('const stories=')[1].split(';\n   // END past stops')[0]);
const added=Object.entries(supplement).map(([age,[title,body]])=>({age:Number(age),title,body}));
const additions=Object.values(JSON.parse(code.split("const extras=")[1].split(";\n")[0])).flat().map(([title,body])=>({title,body}));
const pool=[...atlas.stories,...added,...additions,...Object.values(world),...evidence];
const seen=new Set();
let edited=0,count=0;
console.log('Source\tUnits\tTitle length\tBody length\tTitle\tBody');
function check(source,story){
  const key=JSON.stringify([story.title,story.body,story.turn]);
  if(seen.has(key)) return;
  seen.add(key);
  const metric=format(story,'metric'), imperial=format(story,'imperial');
  assert.deepEqual(metric,format(story));
  const changed=metric.body!==imperial.body;
  if(changed)edited++;
  for(const [system,{title,body}] of Object.entries({metric,imperial})){
    count++;
    const text=title+' '+body;
    assert.doesNotMatch(text,/\b\w*(?:metres?|colour|armour|neighbour|centre|recognis|travell|magnetised|palaeontolog|sabre|spiralling|towards)\w*\b/i);
    assert.doesNotMatch(text,/undefined|NaN|\[|about about|roughly about|within about/);
    if(system==='imperial')assert.doesNotMatch(text,/\bkm\b|\b(?:kilo|centi|milli)?met(?:re|er)s?\b/i);
    else assert.doesNotMatch(text,/\bmiles?\b|\bfeet\b|\binch(es)?\b/i);
    // Actual fit depends on wrapping, notes and framework sizes. See docs/caption-fit.md.
    assert.doesNotMatch(text,/our first jump|since our last stop|at this stop|by this stop|we’ve travelled back/i);
    console.log([source,system,title.length,body.length,title,body].join('\t'));
  }
}
for(const story of pool)check('pool',story);
console.error({pool:pool.length,edited});
for(const [name,lat,lon] of [['Munich',48.1374,11.5755],['Portland',45.52,-122.68],['Reston',38.9586,-77.357],['Central Pacific',0,-140],['Graz',47.07,15.44],['Rome',41.9,12.5],['Quito',-0.18,-78.47]]){
  const routes=[false,true].map(f=>atlas.journey(lat,lon,f,name));
  const cached={...atlas,journey:(_,__,future)=>routes[+future]};
  const cycle=2*(routes[0].steps.length+routes[1].steps.length-2);
  const byAge=new Map();
  for(const mode of ['continuous','past','future']){
    const end=mode==='continuous'?cycle*5:routes[Number(mode==='future')].steps.length;
    for(let day=0;day<=end;day++) {
      const current=frame(cached,lat,lon,mode,name,day);
      const {stop,route,index,future}=current;
      check(name,stop.caption);
      if(index===route.steps.length-1 && (stop.caption.endpoint || !stop.caption.turn))continue;
      const age=stop.age*(future?1:-1);
      const pair=['metric','imperial'].map(system=>format(stop.caption,system));
      assert.deepEqual(pair,['metric','imperial'].map(system=>format(frame(cached,lat,lon,mode,name,day).stop.caption,system)));
      if(mode==='continuous'){
        if(!byAge.has(age))byAge.set(age,[]);
        byAge.get(age).push(pair);
      }
    }
  }
  for(const [age,pairs] of byAge)for(const unit of [0,1]){
    const bodies=pairs.map(p=>p[unit].body);
    const size=new Set(bodies).size;
    assert.ok(size>=3,name+" "+age+" "+size);
    assert.equal(new Set(bodies.slice(0,size)).size,size);
    for(let i=size;i<bodies.length;i++)assert.equal(bodies[i],bodies[i-size],name+' '+age);
  }
}
console.error({distinct:seen.size,count,edited});
