// Run from the repository root with Terser 5.44.1 on PATH.
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';

const file = 'src/shared.liquid';
const template = readFileSync(file, 'utf8');
const code = execFileSync('terser', ['atlas/draw.js', '-cm'], {encoding:'utf8'}).trim();
const start = template.indexOf(' function draw(');
const end = template.indexOf(' try {\n   const {atlas', start);
if (start < 0 || end < 0 || /\{[{%]|<\/script/i.test(code)) throw Error('Check Liquid boundaries');
const result = template.slice(0,start) + ' ' + code + '\n' + template.slice(end);
if (Buffer.byteLength(result) >= 100*1024) throw Error('Shared exceeds TRMNL size limit');
writeFileSync(file,result);
