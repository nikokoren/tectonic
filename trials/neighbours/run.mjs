import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { decodeModel, makeRoute } from '../../atlas/model.mjs';

const file = name => new URL(name, import.meta.url);
const read = name => JSON.parse(readFileSync(file(name), 'utf8'));
const model = decodeModel(read('../../public/atlas/v1/model.json'));
const science = new Set(read('../../public/atlas/v1/stories.json').map(story => story.age));
const origins = read('origins.json');
const refs = read('cities.json');
const rad = Math.PI / 180;
function distance(a, b) {
  const h = Math.sin((b.lat-a.lat)*rad/2)**2 +
    Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lon-a.lon)*rad/2)**2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1,h)));
}
function track([name,lat,lon], future) {
  const steps = makeRoute(model,lat,lon,future)?.steps ?? [];
  return { name, lat, lon, steps, byAge: new Map(steps.map(step => [step.age,step])) };
}
function evaluate(origin, cities, future, radius) {
  const candidates = [];
  let geometric = 0;
  for (const city of cities) {
    const now = distance(origin,city);
    if (now < 3000) continue;
    const matches = [];
    for (let i=1; i<origin.steps.length-1; i++) {
      const step = origin.steps[i];
      const other = city.byAge.get(step.age);
      if (!other) continue;
      const then = distance(step,other);
      if (then <= radius && then <= now/4)
        matches.push({city:city.name, i, age:step.age, then, now});
    }
    if (!matches.length) continue;
    geometric++;
    matches.sort((a,b) => a.then-b.then);
    const peak = matches[0].i;
    candidates.push(...matches.filter(m => Math.abs(m.i-peak)<=1 && (future || !science.has(m.age))));
  }
  candidates.sort((a,b) => a.then/a.now-b.then/b.now || a.city.localeCompare(b.city));
  const shown = [];
  for (const m of candidates) {
    if (shown.every(s => s.city !== m.city && Math.abs(s.i-m.i)>=5)) shown.push(m);
  }
  assert(shown.every(m => m.i>0 && m.i<origin.steps.length-1 && (future || !science.has(m.age))));
  return {name:origin.name,geometric,shown:shown.sort((a,b)=>a.i-b.i)};
}
const report = ['# Ancient neighbours coverage trial','',
  'Run `node trials/neighbours/run.mjs` to regenerate this report from the shipped model and caption catalogue. The 34 named origins include short island journeys and concentrate on US and European use cases. Halifax is a separate positive control. Counts describe these coordinates, not the share of all installations.','',
  'Both points must have model coordinates at the same age. They must be at least 3,000 km apart today, within the trial radius then, and at most one quarter of their modern separation. Distances are great-circle distances on a sphere. A city can appear once per direction at its closest qualifying interior stop or an immediately adjacent qualifying stop. Past ages with dated science stories and each journey’s first and last screens are reserved. Competing encounters are ranked by proportional separation, with four other screens between appearances. Future encounters are projections in the shipped scenario.','',
  'City and origin rows contain name, latitude, longitude and GeoNames ID. Coordinates with IDs are from [GeoNames](https://www.geonames.org/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), via geonamescache 3.0.2. Null IDs denote project sample coordinates. The first 18 catalogue rows form the comparison baseline.',''];
for (const future of [false,true]) {
  const direction = future ? 'Future' : 'Past';
  const cities = refs.map(row=>track(row,future));
  const routes = origins.map(row=>track(row,future));
  report.push('## '+direction,'','| Catalogue | Radius | Routes with a close approach | Routes with a screen | Screens |','|---:|---:|---:|---:|---:|');
  for (const [count,radius] of [[18,750],[32,750],[refs.length,500],[refs.length,750],[refs.length,1000]]) {
    const results = routes.map(o=>evaluate(o,cities.slice(0,count),future,radius));
    report.push('| '+[count,radius,results.filter(r=>r.geometric).length,results.filter(r=>r.shown.length).length,results.flatMap(r=>r.shown).length].join(' | ')+' |');
  }
  report.push('','### All routes at 750 km','','Distances in each encounter are rounded to the nearest 10 km, reconstructed / modern. Ages are millions of years '+(future?'from now.':'ago.'),'','| Origin | City pairs passing distance rules | Scheduled encounters |','|---|---:|---|');
  for (const o of [...routes,cities[0]]) {
    const r=evaluate(o,cities,future,750);
    const rounded = n => (Math.round(n/10)*10).toLocaleString('en-US');
    const events=r.shown.map(m=>m.city+' at '+m.age+' Ma ('+rounded(m.then)+' / '+rounded(m.now)+' km)');
    report.push('| '+r.name+(o===cities[0]?' (control)':'')+' | '+r.geometric+' | '+(events.join('; ') || 'None')+' |');
  }
  report.push('');
}
writeFileSync(file('README.md'),report.join('\n')+'\n');
