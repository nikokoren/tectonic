// Rebuild the embedded data and offline text in both standalone reviewers.
const fs = require('node:fs');
const path = require('node:path');
const {selectJourney, ageLabel} = require('./narrator');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const write = (name, value) => fs.writeFileSync(path.join(__dirname, name), value);
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');

const stories = {};
const catalogue = [];
const ids = new Set();
for (const section of read('../docs/science-stories.md').split(/^## /m).slice(1)) {
  const [heading, body, references] = section.trim().split('\n\n');
  const [, age, title] = heading.match(/^(\d+) million years ago · (.+)$/);
  const marker = section.match(/^<!-- story (.+) -->$/m);
  const meta = marker ? JSON.parse(marker[1]) : {};
  const id = meta.id || 's'+age;
  const sources = [...references.matchAll(/\[([^\]]+)\]\((https:\/\/[^\s]+?)\)(?= · |$)/g)]
    .map(([, label, url]) => [label, url]);
  if (!sources.length || ids.has(id) || !/^s[0-9]+(?:-[a-z0-9-]+)?$/.test(id)) throw Error('Check story '+id);
  ids.add(id);
  catalogue.push({id,age,title,body,sources,meta});
  // The journey still uses the first story at each age. The reviewer includes every alternative.
  if (!stories[age]) stories[age] = {title,body,sources};
}

const cards = catalogue.map(({id,age,title,body,sources,meta}) => {
  const links = sources.map(([label, url]) => '<a href="'+escape(url)+'">'+escape(label)+'</a>');
  const region = meta.event_region ? '<p>Event region · '+escape(meta.event_region)+'</p>' : '';
  const sites = (meta.evidence_sites || []).map(site =>
    '<p>Evidence site · <a href="'+escape(site.coordinate_source)+'">'+escape(site.name)+'</a> · '
    +escape(site.latitude)+', '+escape(site.longitude)+(site.plate_id == null ? '' : ' · model plate '+escape(site.plate_id))+'</p>');
  return '<article id="'+id+'" data-edition="'+escape(meta.edition3 || '')+'" data-age="'+age+'"><div class="age">'+age+' million years ago</div>'
    + '<h2>'+escape(title)+'</h2><p class="caption">'+escape(body)+'</p>'
    + '<details><summary>Sources</summary>'+links.join(' · ')+region+sites.join('')+'</details>'
    + '<div class="actions" hidden><button data-action="Keep" aria-pressed="false">Keep</button>'
    + '<button data-action="Revise" aria-pressed="false">Revise</button><button data-action="Note">Add note</button></div>'
    + '<textarea hidden aria-label="Note for '+age+' million years ago" placeholder="What would you change?"></textarea></article>';
});
const review = read('science-story-review.html')
  .replace(/<article\b[\s\S]*<\/article>/, () => cards.join('\n'))
  .replace(/<option value="all">[^<]*/, '<option value="all">All '+cards.length+' stories');
write('science-story-review.html', review);

const journey = read('journey-review.html');
const routes = JSON.parse(journey.match(/^const routes=(.+);$/m)[1]);
const fallback = routes.map(route => {
  const rows = selectJourney(route, stories).map(stop => {
    const age = escape(stop.dateLabel || ageLabel(stop.age, route.future));
    const end = stop.endpoint ? ' · Final stop' : stop.nextFinal ? ' · Final stop next · '+escape(stop.nextFinal) : '';
    return '<p><b>Day '+stop.day+' · '+age+end+' · '+escape(stop.title)+'</b><br>'+escape(stop.body)+'</p>';
  });
  return '<details><summary>'+escape(route.name)+'</summary>'+rows.join('')+'</details>';
});
write('journey-review.html', journey
  .replace(/(<noscript><p>[^<]+<\/p>)[\s\S]*?<\/noscript>/, (_, intro) => intro+fallback.join('')+'</noscript>')
  .replace(/<script>\/\* Before Here\.[\s\S]*?<\/script>/, () => '<script>'+read('narrator.js')+'</script>')
  .replace(/^const storiesByAge=.+;$/m, () => 'const storiesByAge='+json(stories)+';'));

const portland = routes.find(route => route.ending?.kind === 'siletzia');
write('your-ending.html', read('your-ending.html')
  .replace(/^const portlandFinalRoute=.+;$/m, () => 'const portlandFinalRoute='+json(portland)+';')
  .replace(
  /<script>\/\* Before Here\.[\s\S]*?<\/script>/, () => '<script>'+read('narrator.js')+'</script>'));

write('coordinate-globe.html', read('coordinate-globe.html').replace(
  /<script>\/\* Before Here\.[\s\S]*?<\/script>/, () => '<script>'+read('narrator.js')+'</script>'));
