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
for (const section of read('../docs/science-stories.md').split(/^## /m).slice(1)) {
  const [heading, body, references] = section.trim().split('\n\n');
  const [, age, title] = heading.match(/^(\d+) million years ago · (.+)$/);
  const sources = [...references.matchAll(/\[([^\]]+)\]\((https:\/\/[^\s]+?)\)(?= · |$)/g)]
    .map(([, label, url]) => [label, url]);
  if (!sources.length || stories[age]) throw Error('Check sources or duplicate at ' + age);
  stories[age] = {title, body, sources};
}

const cards = Object.entries(stories).map(([age, {title, body, sources}]) => {
  const links = sources.map(([label, url]) => '<a href="'+escape(url)+'">'+escape(label)+'</a>');
  return '<article id="s'+age+'" data-age="'+age+'"><div class="age">'+age+' million years ago</div>'
    + '<h2>'+escape(title)+'</h2><p class="caption">'+escape(body)+'</p>'
    + '<details><summary>Sources</summary>'+links.join(' · ')+'</details>'
    + '<div class="actions" hidden><button data-action="Keep" aria-pressed="false">Keep</button>'
    + '<button data-action="Revise" aria-pressed="false">Revise</button><button data-action="Note">Add note</button></div>'
    + '<textarea hidden aria-label="Note for '+age+' million years ago" placeholder="What would you change?"></textarea></article>';
});
const review = read('science-story-review.html')
  .replace(/<article\b[\s\S]*<\/article>/, () => cards.join('\n'))
  .replace(/<option value="all">[^<]*/, '<option value="all">All '+cards.length+' screens');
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
