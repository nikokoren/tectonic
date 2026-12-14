import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const window={},src='https://tectonic-time-machine.pages.dev/atlas/v1/render-v2.js';
runInNewContext(read('public/atlas/v1/render-v2.js'),{window,URL,document:{currentScript:{src}}});
const {atlas}=window.tectonicAtlasV2;
const code=read('src/shared.liquid');
const format=runInNewContext('('+code.slice(code.indexOf('function displayCaption('),code.indexOf('function interval('))+')');
const cities=atlas.manifest.referenceCities.map(([name,lat,lon])=>({name,lat,lon,
 path:[false,true].map(f=>new Map(atlas.journey(lat,lon,f).steps.map(p=>[p.age,p])))}));
const get=(name,age)=>cities.find(c=>c.name===name).path[+(age<0)].get(Math.abs(age));
function d(a,b,age){const p=get(a,age),q=get(b,age),rad=Math.PI/180;
return 12742*Math.asin(Math.min(1,Math.hypot(Math.sin(rad*(p.lat-q.lat)/2),Math.sqrt(Math.cos(rad*p.lat)*Math.cos(rad*q.lat))*Math.sin(rad*(p.lon-q.lon)/2))))}
const conf=read('atlas/future-stories.mjs');
// Independent checks of directions, bounds and rounded numbers after editorial changes.
const {world}=atlas.manifest.futureCaptions;
const interval=runInNewContext('('+code.slice(code.indexOf('function interval('),code.indexOf('function dayIndex('))+')');
const bounds=[2.58,23.04,66,143.1,201.4,251.902,298.9,358.86,419.62,443.1,486.85,538.8,Infinity];
const names='Quaternary Neogene Paleogene Cretaceous Jurassic Triassic Permian Carboniferous Devonian Silurian Ordovician Cambrian Ediacaran'.split(' ');
for(let t=5;t<=540;t+=5)assert.equal(({20:'Neogene',300:'Carboniferous'})[t]||interval(t,false),names[bounds.findIndex(b=>t<b)]);
assert.equal(interval(20,false),'Early Miocene');
assert.equal(interval(300,false),'Late Carboniferous');
const places=JSON.parse(code.split('const places=')[1].split(';\n')[0]);
const labels=JSON.parse(code.split('const cities=')[1].split(';\n')[0]);
assert.equal(Object.keys(places).length,115);
for(const [age,[kind,i,j,x,y]] of Object.entries(places)){
 const t=Number(age),a=labels[i],b=labels[j],p=get(a,t),q=get(b,t);
 const u=get(a,0),v=get(b,0),now=d(a,b,0),then=d(a,b,t);
 const near=(a,b,tol)=>assert.ok(Math.abs(a-b)<=tol,age+' '+a+' '+b);
 if(kind==='match'){
   near(x,p.lat,.5);near(p.lat,v.lat,1.5);
 }else if(kind==='swap'){
   assert.ok(u.lat>v.lat && q.lat>p.lat);
   near(x,p.lat,.5);near(y,q.lat,.5);
 }else if(kind==='parallel'){
   near(then,x,50);near(y,Math.abs(u.lat-v.lat),.5);assert.ok(Math.abs(p.lat-q.lat)<1);
 }else{
   near(now,x,50);near(then,y,50);
   assert.equal(kind==='near',then<now);
   if(y*2+150<x)assert.ok(then*2<now);
 }
}
assert.ok(Math.abs(d('Halifax','Casablanca',205)-300)<50);
const round=n=>100*Math.round(n/100);
const km=n=>round(n).toLocaleString('en-US')+' kilometers';
const lat=(a,t)=>Math.abs(get(a,-t).lat).toFixed(1)+'° '+(get(a,-t).lat<0?'south':'north');
let count=0;
for(const [_,t,a,b] of conf.matchAll(/^(?:pair|latitude)\((\d+),'([^']+)'(?:,'([^']+)')?/gm)){
 const {body}=format(world[t]);
 if(cities.some(c=>c.name===b)){
   const current=d(a,b,-t),previous=d(a,b,t==='125'?-100:0);
   if(t!=='185')assert.ok(body.includes(km(previous)),body);
   assert.ok(body.includes(km(t==='60'?previous-current:current)),body);
 }else if(t==='195'||t==='205')assert.ok(Math.abs(get(a,-t).lat)<1);
 else assert.ok(body.includes(lat(a,t)),body+' '+lat(a,t));
 count++;
}
assert.equal(count,22);
assert.equal(lat('Quito',100),'17.9° north');
assert.equal(lat('Rio de Janeiro',100),'1.3° south');
assert.equal(lat('Sydney',75),'0.5° north');
assert.ok(get('Dakar',-225).lat>get('Edinburgh',0).lat);
assert.ok(get('London',-150).lat>get('Edinburgh',0).lat);
console.log('108 period labels, 115 map comparisons, 22 future atlas stories and Halifax checked');

// Compare the rendered metric copy with independently recomputed scale examples.
// Regenerate docs/future.tsv from trials/future.mjs before running this file.
const rows=read('docs/future.tsv').trim().split('\n').slice(1).map(l=>l.split('\t'));
const checks=[
 [10,'How rare is a supereruption?',1e7/17000,600,0.03],
 [15,'A laser and the Moon',15*38,570],
 [20,'A scar ten times as wide',2e7/700000,30,0.05],
 [30,'A widening Atlantic',30*25,750],
 [35,'Australia on the move',35*70,2450],
 [45,'The width of a fingernail',45*10,450],
 [75,'A cosmic coin toss',100*(1-Math.exp(-75/100)),53,0.01],
 [85,'An ocean, little by little',85*20,1700],
 [105,'A Martian day on Earth',105e6/100*0.0023/60,40,0.01],
 [110,'Timing a moonbeam',110*38*2,8360],
 [120,'A clock inside a crystal',1/(1-2**(-120/704)),9,0.01,'one in nine'],
 [135,'A single degree',12742*Math.asin(Math.sin(6000/6371)*Math.sin(Math.PI/360)),90,0.01],
 [135,'Earth’s changing orbit',135e6/100000,1350],
 [160,'A slow crossing',160*50,8000],
 [160,'A thousand crossings',160e6/160000,1000,0,'a thousand'],
 [165,'A million New Years',165e6/165,1e6,0,'about a million'],
 [215,'Scars that fade',215e6/20000,10000,0.08],
 [225,'A brighter Sun',225/100,2,0.13]
];
for(const [age,title,result,shown,tolerance=0,phrase] of checks){
 const row=rows.find(([t,,name])=>Number(t)===age && name===title);
 assert.ok(row && Math.abs(result-shown)<=tolerance*shown,title);
 assert.ok(phrase?row[3].includes(phrase):row[3].match(/[0-9]+(?:,[0-9]{3})*/g).includes(shown.toLocaleString('en-US')),title);
}
assert.ok(8360/299792.458<.03);
console.log(checks.length+' numerical future examples checked');
