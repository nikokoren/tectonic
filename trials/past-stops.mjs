import {readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const path=file=>new URL('../'+file,import.meta.url);
const read=file=>readFileSync(path(file),'utf8');
const window={},src='https://tectonic-time-machine.pages.dev/atlas/v1/render-v2.js';
runInNewContext(read('public/atlas/v1/render-v2.js'),{window,URL,document:{currentScript:{src}}});
const {atlas}=window.tectonicAtlasV2;
const existing=new Set(atlas.stories.map(s=>s.age)),extra={};
for(const section of read('docs/past-stops.md').split(/^## /m).slice(1)) {
  const [heading,body,refs]=section.trim().split('\n\n');
  const [,raw,title]=heading.match(/^(\d+) million years ago · (.+)$/);
  const age=Number(raw);
  assert.ok(age>0 && age<540 && age%5===0 && !existing.has(age) && !extra[age],heading);
  assert.match(refs,/\]\(https:\/\//);
  assert.ok(body && !/[–—]|<\/script|\{[%{]/.test(title+body));
  extra[age]=[title,body];
}
for(let age=5;age<=540;age+=5)assert.ok(existing.has(age)||extra[age],String(age));
const file='src/shared.liquid', template=read(file);
const block=/\/\/ BEGIN past stops[\s\S]*?\/\/ END past stops/;
assert.match(template,block);
const literal=JSON.stringify(extra).replaceAll('],"','],\n     "');
const result=template.replace(block,()=>'// BEGIN past stops (generated from docs/past-stops.md)\n   const stories='+literal+';\n   // END past stops');
if(process.argv.includes('--write'))writeFileSync(path(file),result);
else assert.ok(template===result,'Run node trials/past-stops.mjs --write');
const frame=runInNewContext('('+result.slice(result.indexOf('function journeyFrame('),result.indexOf('function texture('))+')');
const reached=new Set();
for(const [name,lat,lon] of [['Munich',48.1374,11.5755],['Portland',45.52,-122.68],['Reston',38.9586,-77.357],['Central Pacific',0,-140],['Graz',47.07,15.44],['Rome',41.9,12.5],['Quito',-0.18,-78.47],['Halifax',44.64269,-63.57688]]){
  const route=atlas.journey(lat,lon,false,name);
  const cached={...atlas,journey:()=>route};
  let changed=0;
  route.steps.forEach((s,i)=>{
    const {stop}=frame(cached,lat,lon,'past',name,i);
    if(stop.caption.id?.startsWith('supplement.')){
      assert.ok(['position','separation','shoreChange'].includes(s.caption.id));
      assert.equal(stop.caption.body,extra[s.age][1]);
      reached.add(s.age);changed++;
    }else assert.ok(i===0||s.caption.id===stop.caption.id);
    if(i>0 && !s.caption.endpoint)assert.notEqual(stop.caption.id,'position',name+' '+s.age);
  });
  console.log(name,changed,'new stories');
}
assert.equal(reached.size,Object.keys(extra).length);
console.log(existing.size,'existing dates +',reached.size,'added dates');
