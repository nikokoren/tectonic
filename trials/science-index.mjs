// node trials/science-index.mjs > docs/science-review.tsv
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
// Match the actual displayed title and date to the original source metadata.
const reviewed=new Map();
function entry(t,title,urls,basis='Published background'){
 assert.ok(urls.length && urls.every(x=>x?.startsWith('https://')),title);
 const key=t+'\t'+title;
 assert.ok(!reviewed.has(key),key);
 reviewed.set(key,[basis,urls.join(' ')]);
}
const {world,evidence}=atlas.manifest.futureCaptions;
function sourced(t,s,type){entry(t,format(s,'metric').title,s.sources.map(a=>a[1]),type)}
for(const s of atlas.stories)sourced(s.age,s);
for(const [age,s] of Object.entries(world))sourced(-age,s,'Atlas');
[5,25,45,65,80,95,115,130,145,160,180,200,220,240].forEach((age,i)=>sourced(-age,evidence[i]));
for(const part of read('docs/past-stops.md').split(/^## /m).slice(1)){
 const [age,title]=part.split('\n')[0].split(' million years ago · ');
 entry(age,title,[...part.matchAll(/\]\((https:[^\n]*?)\)(?=\s|$)/g)].map(m=>m[1]));
}
const [rows,refs]=read('docs/rotation.txt').trim().split('\n\nReferences\n');
const links=Object.fromEntries(refs.split('\n').map(l=>l.split(' ')));
for(const row of rows.split('\n')){
 const [key,title,body]=row.split('|'),[age,ref]=key.split(' ');
 entry(age,format({title,body},'metric').title,[links[ref]],'Topic reference');
}
assert.equal(reviewed.size,359);
const comparisons=JSON.parse(code.split('const places=')[1].split(';\n')[0]);
console.log('Myr (+past, -future)\tTitle\tMetric body\tBasis\tReferences');
let mapCount=0;
for(const future of [false,true]){
 const route=atlas.journey(48.1374,11.5755,future,'Munich');
 const plain={...route,steps:route.steps.map(s=>({...s,caption:{id:'position'}}))};
 const fake={...atlas,journey:(_,__,f)=>future===f?plain:{steps:[plain.steps[0]]}};
 const n=plain.steps.length-1;
 assert.equal(n,future?50:108);
 for(let i=1;i<=n;i++){
  const t=(future?-5:5)*i,bodies=new Set();
  let maps=0;
  for(const day of (i===n?[n,3*n,5*n]:[i,2*n-i,2*n+i])){
   const {stop}=frame(fake,48.1374,11.5755,'continuous','Munich',day);
   assert.equal(stop.age,Math.abs(t));
   const {title,body}=format(stop.caption,'metric');
   bodies.add(body);
   const key=t+'\t'+title,info=reviewed.get(key);
   if(!info)maps++;
   else reviewed.delete(key);
   console.log([t,title,body,...(info||['Comparison','trials/science.mjs'])].join('\t'));
  }
  assert.equal(bodies.size,3);
  assert.equal(maps,Number(Boolean(comparisons[t])),String(t));
  mapCount+=maps;
 }
}
assert.equal(reviewed.size,0);
assert.equal(mapCount,115);
