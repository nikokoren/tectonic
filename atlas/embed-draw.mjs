// Run from the repository root with Terser 5.44.1 on PATH.
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';

const file = 'src/shared.liquid';
const read = path => readFileSync(path,'utf8');
const template = read(file);
const start = template.indexOf('<script>\n');
const end = template.indexOf('</script>', start);
const first = template.indexOf('function interval(');
const last = template.indexOf('function journeyFrame(');
if (!(start >= 0 && start < first && first < last && last < end)) throw Error('Check template boundaries');

function compact(input, flags=['-cm']) {
  return execFileSync('terser', flags, {input,encoding:'utf8'}).trim();
}

// Leave the generated data blocks in Shared editable by the existing trials.
// Mangle only local names so the table references survive insertion.
let journey = compact(read('atlas/journey.js'), ['-m']);
for (const name of ['past stops','rotation','geography']) {
  const marker = name.replace(' ','_')+'Table();';
  const from = template.indexOf('// BEGIN '+name);
  const to = template.indexOf('// END '+name,from);
  if (from<0 || to<0 || !journey.includes(marker)) throw Error('Missing '+name);
  const table = template.slice(from,to+('// END '+name).length);
  journey = journey.replace(marker, () => '\n'+table+'\n');
}

// Preserve function boundaries for standalone story and unit tests.
const captions = [compact(read('atlas/display-caption.js')), template.slice(first,last).trim(), journey].join('\n');
const panel = read('atlas/panel.js')
  .replace('/* DRAW */', () => read('atlas/draw.js'))
  .replace('/* CAPTIONS */', 'function journeyFrame(){}');
const minified = compact(panel, ['-m','reserved=[settings,texture,journeyFrame]']);
const code = minified.replace('function journeyFrame(){}', () => '\n'+captions+'\n');
if (code === minified || /\{[{%]|<\/script/i.test(code)) throw Error('Check Liquid boundaries');
const result = template.slice(0,start) + '<script>\n' + code + '\n' + template.slice(end);
const bytes = Buffer.byteLength(result.replace(/\r?\n/g,'\r\n'));
if (bytes >= 99000) throw Error('Shared exceeds 99,000-byte budget: '+bytes);
writeFileSync(file,result);
